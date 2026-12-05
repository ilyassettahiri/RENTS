<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Reservation;
use App\Mail\SellerReservationStatusMail;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use App\Support\BookingKind;
use Carbon\Carbon;
use App\Notifications\ReservationActivatedNotification;
use App\Notifications\ReservationEndingTodayNotification;
use App\Notifications\ReservationCompletedNotification;
use App\Notifications\ReservationOverdueNotification;

class ProcessReservationStatuses extends Command
{
    protected $signature = 'reservations:process-statuses';
    protected $description = 'Automate reservation transitions (upcoming -> active -> ending_today -> overdue) and alert sellers via email. Completed is set by the seller when the vehicle is back; activities, tours and services complete by themselves once their day is over.';

    public function handle()
    {
        $today = Carbon::today();

        // -------------------------------------------------------------
        // 1. UPCOMING -> ACTIVE (Notify Seller)
        // -------------------------------------------------------------
        $upcomingReservations = Reservation::with(['seller', 'listing', 'user'])
            ->where('status', 'upcoming')
            ->whereDate('reservationstart', '<=', $today)
            ->get();

        foreach ($upcomingReservations as $reservation) {
            $reservation->update(['status' => 'active']);

            // Activities, tours and services: one event on site, no "Rental started 🛵" email
            if (BookingKind::onSite(optional($reservation->listing)->category)) {
                continue;
            }

            if ($reservation->seller && $reservation->seller->email) {
                // Send Queued Email to Seller
                Mail::to($reservation->seller->email)->send(
                    new SellerReservationStatusMail($reservation, 'active')
                );

                // Existing Database Notification
                $reservation->seller->notify(new ReservationActivatedNotification($reservation));
            }
        }

        $this->info("Activated " . $upcomingReservations->count() . " upcoming reservations and emailed sellers.");

        // -------------------------------------------------------------
        // 2. ACTIVE -> ENDING_TODAY (Notify Seller)
        // -------------------------------------------------------------
        $endingTodayReservations = Reservation::with(['seller', 'listing', 'user'])
            ->where('status', 'active')
            ->whereDate('reservationsend', '=', $today)
            ->get();

        foreach ($endingTodayReservations as $reservation) {
            $reservation->update(['status' => 'ending_today']);

            // Nothing to bring back for activities, tours and services: no "Return today" email
            if (BookingKind::onSite(optional($reservation->listing)->category)) {
                continue;
            }

            if ($reservation->seller && $reservation->seller->email) {
                // Send Queued Email to Seller
                Mail::to($reservation->seller->email)->send(
                    new SellerReservationStatusMail($reservation, 'ending_today')
                );

                // Existing Database Notification
                $reservation->seller->notify(new ReservationEndingTodayNotification($reservation));
            }
        }

        $this->info("Updated " . $endingTodayReservations->count() . " reservations to 'ending_today' and emailed sellers.");

        // -------------------------------------------------------------
        // 3. ENDING_TODAY / ACTIVE -> OVERDUE (Notify Seller)
        // -------------------------------------------------------------
        // Before, every booking was marked "completed" the day after its return date, even when
        // the vehicle had not come back, so an unreturned vehicle silently left the active lists.
        // Now it becomes "overdue" once its return day (Morocco time) is over, and stays so until
        // the seller taps "Complete" on the booking. Overdue bookings keep blocking their dates.
        $startOfTodayMorocco = Carbon::now('Africa/Casablanca')->startOfDay()->utc();

        // -------------------------------------------------------------
        // 3a. ACTIVITIES, TOURS, SERVICES -> COMPLETED (review request to the customer)
        // -------------------------------------------------------------
        // There is nothing to return, but they became "overdue": the company got a "Location non
        // rendue" email and saw them as "not returned", and the customer was only asked for a
        // review if the company tapped "Complete". Payment is left as it is (the company records
        // it), unlike a manual "Complete", which marks the booking paid.
        // "overdue" too: the ones already stuck there before this rule
        $onSiteDone = Reservation::with(['listing', 'user', 'seller.onlinestore'])
            ->whereIn('status', ['active', 'ending_today', 'overdue'])
            ->where('reservationsend', '<', $startOfTodayMorocco->format('Y-m-d H:i:s'))
            ->whereHas('listing', fn ($q) => $q->whereIn('category', BookingKind::ON_SITE_CATEGORIES))
            ->get();

        foreach ($onSiteDone as $reservation) {
            $reservation->update(['status' => 'completed']);

            // Same rule as a manual "Complete" (ReservationController): once, and not when the
            // booking already has a review. A mail problem never stops the other bookings.
            try {
                $to = optional($reservation->user)->email ?: $reservation->email;
                if ($to && !$reservation->review()->exists()
                    && Cache::add('review_request_sent_' . $reservation->id, 1, now()->addDays(60))) {
                    Mail::to($to)->queue(new \App\Mail\ReviewRequestMail($reservation));
                }
            } catch (\Throwable $e) {
                Log::warning('Review request email not queued for reservation ' . $reservation->id . ': ' . $e->getMessage());
            }
        }

        $this->info("Completed " . $onSiteDone->count() . " finished activity / tour / service bookings and asked for reviews.");

        $overdueReservations = Reservation::with(['seller', 'listing', 'user'])
            ->whereIn('status', ['active', 'ending_today'])
            ->where('reservationsend', '<', $startOfTodayMorocco->format('Y-m-d H:i:s'))
            ->get();

        foreach ($overdueReservations as $reservation) {
            $reservation->update(['status' => 'overdue']);

            if ($reservation->seller && $reservation->seller->email) {
                Mail::to($reservation->seller->email)->send(
                    new SellerReservationStatusMail($reservation, 'overdue')
                );
                $reservation->seller->notify(new ReservationOverdueNotification($reservation));
            }
        }

        $this->info("Marked " . $overdueReservations->count() . " unreturned reservations as 'overdue' and emailed sellers.");

        return Command::SUCCESS;
    }
}
