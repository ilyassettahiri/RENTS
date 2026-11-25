<?php

namespace App\Http\Controllers\Api\V2\Admin\OnlinestoreC;

use App\Http\Controllers\Controller;
use App\Models\Onlinestore;
use Illuminate\Http\Request;

/**
 * GET /api/v2/my-subscription: the signed-in company's own subscription, for the store app's
 * "Subscription" page (status, paid until, price, how to pay, payment history). A company only
 * ever sees its own store; there is no ID in the address.
 */
class MySubscriptionController extends Controller
{
    public function show(Request $request)
    {
        $store = $request->user()?->onlinestore()->first();
        if (!$store) {
            return response()->json(['message' => 'You have no store yet.'], 404);
        }

        $free = $store->subscription_status === Onlinestore::FREE;
        $lang = $request->user()->sellerLocale() === 'fr' ? 'fr' : 'en';

        return response()->json(['data' => [
            'type' => 'subscriptions',
            'id' => (string) $store->id,
            'attributes' => [
                'store_name' => $store->name,
                'admin_status' => $store->admin_status,
                'subscription_status' => $store->subscription_status,   // free | trial | active | past_due
                'subscription_ends_at' => $free ? null : $store->subscription_ends_at?->toIso8601String(),
                'stage' => $store->subscriptionStage(),                  // none | remind_7 | remind_1 | overdue | hidden
                'hidden_from' => $free ? null : $store->hiddenFrom()?->toIso8601String(),
                'listings_visible' => $store->isApproved() && $store->isSubscriptionLive(),
                'price' => $free ? null : \App\Support\SubscriptionSettings::get()->price(),
                'grace_days' => Onlinestore::graceDays(),
                'payment_instructions' => $free ? null : \App\Support\SubscriptionSettings::get()->paymentInstructions($lang),
                'payments' => $store->payments()->latest()->get()->map(fn ($p) => [
                    'id' => (string) $p->id,
                    'amount' => (float) $p->amount,
                    'currency' => $p->currency ?: 'MAD',
                    'method' => $p->payment_method,
                    'reference' => $p->transaction_id,
                    'date' => $p->created_at?->toIso8601String(),
                ])->values(),
            ],
        ]]);
    }
}
