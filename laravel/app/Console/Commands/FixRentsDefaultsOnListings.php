<?php

namespace App\Console\Commands;

use App\Models\Listing;
use App\Models\Onlinestore;
use App\Support\StoreVerification;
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
        $own = 0;        // rents.ma's own free stores: their listings rightly use rents.ma's details
        $stuck = [];     // company listings with no phone/address of their own to use, per store

        Listing::withoutGlobalScopes()
            ->where(fn ($q) => $q->where('phone', 'like', '%' . Listing::RENTS_PHONE_DIGITS . '%')
                ->orWhere('phone', 'like', '%673 044 836%')
                ->orWhere('address', Listing::OLD_DEFAULT_ADDRESS))
            ->orderBy('id')
            ->each(function (Listing $listing) use ($fix, &$rows, &$own, &$stuck) {
                $before = ['phone' => $listing->phone, 'address' => $listing->address];
                $changed = $listing->replaceRentsDefaults();
                if (!$changed) {
                    $store = $listing->onlinestore_id ? Onlinestore::withoutGlobalScopes()->find($listing->onlinestore_id) : null;
                    if ($store && StoreVerification::exempt($store)) {
                        $own++;
                    } else {
                        $key = $store ? "#{$store->id} {$store->name}" : "no store (user #{$listing->user_id})";
                        $stuck[$key] = ($stuck[$key] ?? 0) + 1;
                    }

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
        $this->info(($fix ? 'Corrected' : 'Would correct') . ': ' . count($rows) . ' listing(s).');
        $this->line("rents.ma's own stores (left as they are, correctly): {$own} listing(s).");
        if ($stuck) {
            $this->warn('Company listings still showing rents.ma\'s details, because the company has no phone or address of its own on file: ' . array_sum($stuck) . '. Add them to the store, then run this again:');
            $this->table(['store', 'listings'], collect($stuck)->map(fn ($n, $k) => [$k, $n])->values()->all());
        }
        if (!$fix && $rows) {
            $this->line('Run again with --fix to save these changes.');
        }

        return self::SUCCESS;
    }
}
