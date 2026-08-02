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
        $tomorrow = Carbon::tomorrow()->toDateString();

        // Find all active/upcoming reservations starting tomorrow
        $reservations = Reservation::with(['user', 'listing'])
            ->whereDate('start_date', $tomorrow)
            ->whereIn('status', ['confirmed', 'upcoming', 'pending'])
            ->get();

        $count = 0;

        foreach ($reservations as $reservation) {
            if ($reservation->user && $reservation->user->email) {
                // Dispatch queued email to customer
                Mail::to($reservation->user->email)->send(
                    new PickupReminderMail($reservation)
                );
                $count++;
            }
        }

        $this->info("Successfully queued {$count} pickup reminder emails for {$tomorrow}.");
    }
}
