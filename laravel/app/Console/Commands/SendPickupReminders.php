<?php

namespace App\Console\Commands;

use App\Models\Reservation;
use App\Mail\PickupReminderMail;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;
use Carbon\Carbon;

class SendPickupReminders extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'reservations:send-pickup-reminders';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send pickup reminder emails to customers whose bookings start tomorrow';

    /**
     * Execute the console command.
     */
    public function handle()
    {
                // Bookings that start tomorrow, Morocco time (dates are stored in UTC). This used to
        // filter on a "start_date" column that doesn't exist, so the job crashed every morning
        // and no customer ever got a pickup reminder.
        $tz = 'Africa/Casablanca';
        $tomorrow = Carbon::now($tz)->addDay()->startOfDay();
        $from = $tomorrow->copy()->utc();
        $to = $tomorrow->copy()->endOfDay()->utc();

        $reservations = Reservation::with(['user', 'listing'])
            ->whereBetween('reservationstart', [$from, $to])
            ->whereIn('status', ['pending', 'upcoming', 'starting_today'])
            ->get();

        $count = 0;
        foreach ($reservations as $reservation) {
            // The booking's own email first (what the customer typed), else their account's
            $email = $reservation->email ?: optional($reservation->user)->email;
            if ($email) {
                Mail::to($email)->send(new PickupReminderMail($reservation));
                $count++;
            }
        }
        $tomorrow = $tomorrow->toDateString();

        $this->info("Successfully queued {$count} pickup reminder emails for {$tomorrow}.");
    }
}
