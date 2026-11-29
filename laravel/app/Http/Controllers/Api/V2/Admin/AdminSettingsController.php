<?php

namespace App\Http\Controllers\Api\V2\Admin;

use App\Http\Controllers\Controller;
use App\Support\SubscriptionSettings;
use Illuminate\Http\Request;

/**
 * rents.ma settings (admin dashboard > Settings):
 *   GET admin/settings   (super-admin)  current subscription terms
 *   PUT admin/settings   (super-admin)  change them; used everywhere straight away
 *   GET subscription-terms (public)     price, free month and grace days, for the partner page
 */
class AdminSettingsController extends Controller
{
    public function show(Request $request)
    {
        if (!$request->user()?->hasRole('super-admin')) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        return $this->respond();
    }

    public function update(Request $request)
    {
        if (!$request->user()?->hasRole('super-admin')) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $data = $request->validate([
            'price' => 'required|integer|min:1|max:100000',
            'trial_days' => 'required|integer|min:0|max:90',
            'grace_days' => 'required|integer|min:0|max:30',
            'payment_instructions' => 'required|array',
            'payment_instructions.fr' => 'required|string|max:2000',
            'payment_instructions.en' => 'required|string|max:2000',
            'daily_summary' => 'sometimes|boolean',
            'verification_reminders' => 'sometimes|boolean',
            // Guide rates, 1 MAD in EUR / GBP / USD (between 0.01 and 1)
            'rates' => 'sometimes|array',
            'rates.EUR' => 'required_with:rates|numeric|min:0.01|max:1',
            'rates.GBP' => 'required_with:rates|numeric|min:0.01|max:1',
            'rates.USD' => 'required_with:rates|numeric|min:0.01|max:1',
        ]);

        // Plain text (shown in emails and the store app): no HTML
        $text = fn ($v) => trim(strip_tags($v));

        SubscriptionSettings::get()->save([
            'price' => (int) $data['price'],
            'trial_days' => (int) $data['trial_days'],
            'grace_days' => (int) $data['grace_days'],
            'payment_instructions_fr' => $text($data['payment_instructions']['fr']),
            'payment_instructions_en' => $text($data['payment_instructions']['en']),
        ] + (array_key_exists('daily_summary', $data) ? ['daily_summary' => (bool) $data['daily_summary']] : [])
          + (array_key_exists('verification_reminders', $data) ? ['verification_reminders' => (bool) $data['verification_reminders']] : [])
          + (isset($data['rates']) ? ['rate_eur' => (float) $data['rates']['EUR'], 'rate_gbp' => (float) $data['rates']['GBP'], 'rate_usd' => (float) $data['rates']['USD']] : []), $request->user()->id);
        \App\Support\Activity::log('settings.updated', ['subject_type' => 'settings', 'details' => [
            'price' => (int) $data['price'], 'trial_days' => (int) $data['trial_days'], 'grace_days' => (int) $data['grace_days'],
        ]]);

        return $this->respond();
    }

    /** Public: guide rates for prices on rents.ma (1 MAD in EUR, GBP, USD). */
    public function rates()
    {
        return response()->json(['data' => ['base' => 'MAD', 'rates' => SubscriptionSettings::get()->rates()]])
            ->header('Cache-Control', 'public, max-age=3600');
    }

    public function terms()
    {
        $s = SubscriptionSettings::get();
        return response()->json(['data' => [
            'price' => $s->price(),
            'currency' => 'MAD',
            'trial_days' => $s->trialDays(),
            'grace_days' => $s->graceDays(),
        ]]);
    }

    private function respond()
    {
        $s = SubscriptionSettings::get();
        return response()->json(['data' => $s->all(), 'meta' => ['last_change' => $s->lastChange()]]);
    }
}
