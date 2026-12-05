<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

/** Morning summary for the RENTS.ma team (admin:daily-summary). */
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
        $subject = $fr ? "RENTS.ma - résumé du {$day}" : "RENTS.ma - summary for {$day}";
        if ($n > 0) {
            $subject .= $fr ? " ({$n} à traiter)" : " ({$n} to handle)";
        }
        if (($this->summary['system']['backup']['status'] ?? null) === 'missing') {
            $subject .= $fr ? ' - sauvegarde à vérifier' : ' - check the backup';
        }
        if (!empty($this->summary['system']['disk']['low'])) {
            $subject .= $fr ? ' - espace disque faible' : ' - low disk space';
        }
        return $this->subject($subject)->view('emails.admin-daily-summary');
    }
}
