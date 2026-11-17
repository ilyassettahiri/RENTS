<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Reservation;
use App\Mail\SellerReservationStatusMail;
use Illuminate\Support\Facades\Mail;
use Carbon\Carbon;
use App\Notifications\ReservationActivatedNotification;
use App\Notifications\ReservationEndingTodayNotification;
use App\Notifications\ReservationCompletedNotification;
use App\Notifications\ReservationOverdueNotification;

class ProcessReservationStatuses extends Command
{
    protected $signature = 'reservations:process-statuses';
    protected $description = 'Automate reservation transitions (upcoming -> active -> ending_today -> overdue) and alert sellers via email. Completed is set by the seller when the vehicle is back.';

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
