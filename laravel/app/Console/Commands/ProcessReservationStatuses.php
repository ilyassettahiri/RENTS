<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Reservation;
use Carbon\Carbon;
use App\Notifications\ReservationActivatedNotification;
use App\Notifications\ReservationEndingTodayNotification;
use App\Notifications\ReservationCompletedNotification;

class ProcessReservationStatuses extends Command
{
    protected $signature = 'reservations:process-statuses';
    protected $description = 'Automate reservation transitions (upcoming -> active -> ending_today -> completed) and alert sellers.';

    public function handle()
    {
        $today = Carbon::today();

        // -------------------------------------------------------------
        // 1. UPCOMING -> ACTIVE (Notify Seller)
        // -------------------------------------------------------------
        $upcomingReservations = Reservation::with(['seller', 'listing'])
            ->where('status', 'upcoming')
            ->whereDate('reservationstart', '<=', $today)
            ->get();

        foreach ($upcomingReservations as $reservation) {
            $reservation->update(['status' => 'active']);

            if ($reservation->seller) {
                $reservation->seller->notify(new ReservationActivatedNotification($reservation));
            }
        }

        $this->info("Activated " . $upcomingReservations->count() . " upcoming reservations and notified sellers.");

        // -------------------------------------------------------------
        // 2. ACTIVE -> ENDING_TODAY (Notify Seller)
        // -------------------------------------------------------------
        $endingTodayReservations = Reservation::with(['seller', 'listing'])
            ->where('status', 'active')
            ->whereDate('reservationsend', '=', $today)
            ->get();

        foreach ($endingTodayReservations as $reservation) {
            $reservation->update(['status' => 'ending_today']);

            if ($reservation->seller) {
                $reservation->seller->notify(new ReservationEndingTodayNotification($reservation));
            }
        }

        $this->info("Updated " . $endingTodayReservations->count() . " reservations to 'ending_today' and notified sellers.");

        // -------------------------------------------------------------
        // 3. ENDING_TODAY / ACTIVE -> COMPLETED
        // -------------------------------------------------------------
        $completedReservations = Reservation::with(['seller', 'listing'])
            ->whereIn('status', ['active', 'ending_today'])
            ->whereDate('reservationsend', '<', $today)
            ->get();

        foreach ($completedReservations as $reservation) {
            $reservation->update(['status' => 'completed']);
        }

        $this->info("Marked " . $completedReservations->count() . " past reservations as 'completed'.");

        return Command::SUCCESS;
    }
}
