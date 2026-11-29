<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

/** Morning summary for the rents.ma team (admin:daily-summary). */
class AdminDailySummaryMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(public array $summary, public string $lang = 'fr')
    {
    }

    public function build()
    {
        $fr = $this->lang === 'fr';
        $n = count($this->summary['action']['documents'] ?? []) + count($this->summary['action']['receipts'] ?? []) + count($this->summary['action']['pending']) + count($this->summary['action']['overdue']) + count($this->summary['action']['hidden']) + count($this->summary['action']['low_reviews']);
        $day = \Illuminate\Support\Carbon::parse($this->summary['day'])->locale($fr ? 'fr' : 'en')->translatedFormat('j F');
        $subject = $fr ? "Rents.ma - résumé du {$day}" : "Rents.ma - summary for {$day}";
        if ($n > 0) {
            $subject .= $fr ? " ({$n} à traiter)" : " ({$n} to handle)";
        }
        return $this->subject($subject)->view('emails.admin-daily-summary');
    }
}
