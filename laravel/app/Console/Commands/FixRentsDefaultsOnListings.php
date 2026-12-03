<?php

namespace App\Console\Commands;

use App\Models\Listing;
use Illuminate\Console\Command;

/**
 * Applies Listing::replaceRentsDefaults to listings already saved with rents.ma's phone or the old
 * Tamraght default address (the portal's create form filled them in until 2026-12-03). Shows what
 * would change; nothing is saved without --fix. rents.ma's own free stores are left alone.
 */
class FixRentsDefaultsOnListings extends Command
{
    protected $signature = 'listings:fix-rents-defaults {--fix : save the changes (otherwise only list them)}';

    protected $description = "List (or with --fix, correct) company listings that carry rents.ma's phone or the old Tamraght default address";

    public function handle(): int
    {
        $fix = (bool) $this->option('fix');
        $rows = [];
        $skipped = 0;

        Listing::withoutGlobalScopes()
            ->where(fn ($q) => $q->where('phone', 'like', '%' . Listing::RENTS_PHONE_DIGITS . '%')
                ->orWhere('phone', 'like', '%673 044 836%')
                ->orWhere('address', Listing::OLD_DEFAULT_ADDRESS))
            ->orderBy('id')
            ->each(function (Listing $listing) use ($fix, &$rows, &$skipped) {
                $before = ['phone' => $listing->phone, 'address' => $listing->address];
                $changed = $listing->replaceRentsDefaults();
                if (!$changed) {
                    $skipped++; // rents.ma's own store, or no company details to use

                    return;
                }
                $rows[] = [
                    $listing->id, $listing->onlinestore_id, implode(', ', $changed),
                    "{$before['phone']} → {$listing->phone}",
                    in_array('address', $changed, true) ? "{$before['address']} → {$listing->address}" : '',
                ];
                if ($fix) {
                    $listing->saveQuietly(); // already replaced above; no second pass or log line
                }
            });

        if ($rows) {
            $this->table(['listing', 'store', 'fields', 'phone', 'address'], $rows);
        }
        $this->info(($fix ? 'Corrected' : 'Would correct') . ': ' . count($rows) . " listing(s). Left as they are (rents.ma's own stores or nothing to use): {$skipped}.");
        if (!$fix && $rows) {
            $this->line('Run again with --fix to save these changes.');
        }

        return self::SUCCESS;
    }
}
