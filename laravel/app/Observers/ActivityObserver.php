<?php

namespace App\Observers;

use App\Models\Article;
use App\Models\Listing;
use App\Models\Onlinestore;
use App\Models\Payment;
use App\Models\Reservation;
use App\Models\Review;
use App\Models\User;
use App\Support\Activity;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

/**
 * Records changes to the main records of rents.ma in the activity history (App\Support\Activity):
 * listings, bookings, stores, reviews, subscription payments, accounts and blog articles.
 * Registered in AppServiceProvider. Changes made with bulk queries are not seen (no events).
 */
class ActivityObserver
{
    /** Changes that are only bookkeeping: not worth a line. */
    private const IGNORED = [
        Review::class => ['like'],
        Onlinestore::class => ['subscription_notice', 'subscription_notice_for'],
        User::class => ['last_login_at', 'last_login_ip', 'remember_token', 'email_verified_at'],
    ];

    public function created(Model $m): void
    {
        match (true) {
            $m instanceof Listing => Activity::log('listing.created', $this->listing($m, ['title' => $m->title, 'category' => $m->category, 'city' => $m->city])),
            $m instanceof Reservation => Activity::log('booking.created', $this->booking($m, ['status' => $m->status, 'total' => $m->total, 'start' => $this->day($m->reservationstart), 'end' => $this->day($m->reservationsend), 'listing' => $this->listingTitle($m->listing_id)])),
            $m instanceof Onlinestore => Activity::log('store.created', ['subject_type' => 'store', 'subject_id' => $m->id, 'store_id' => $m->id, 'target_user_id' => $m->user_id, 'details' => ['name' => $m->name, 'city' => $m->city]]),
            $m instanceof Review => Activity::log('review.created', $this->review($m, ['rating' => $m->rating, 'listing' => $this->listingTitle($m->listing_id)])),
            $m instanceof Payment => $m->payable_type === Onlinestore::class
                ? Activity::log('payment.recorded', ['subject_type' => 'payment', 'subject_id' => $m->id, 'store_id' => $m->onlinestore_id, 'target_user_id' => $m->seller_id, 'details' => ['amount' => (float) $m->amount, 'method' => $m->payment_method, 'reference' => $m->transaction_id]])
                : null,
            // Sign-up: the new account itself is who did it
            $m instanceof User => Activity::log('account.created', ['subject_type' => 'user', 'subject_id' => $m->id, 'target_user_id' => $m->id, 'details' => ['name' => $m->name]], auth('sanctum')->user() ?? $m),
            $m instanceof Article => Activity::log('article.created', ['subject_type' => 'article', 'subject_id' => $m->id, 'details' => ['title' => $m->title, 'url' => $m->url]]),
            default => null,
        };
    }

    public function updated(Model $m): void
    {
        $changes = Activity::changes($m);
        $changes['fields'] = array_values(array_diff($changes['fields'], self::IGNORED[get_class($m)] ?? []));
        if (empty($changes['fields']) && empty($changes['private_fields_changed'])) {
            return;
        }
        $fields = $changes['fields'];

        match (true) {
            $m instanceof Listing => Activity::log(
                in_array('admin_status', $fields, true) ? 'listing.moderated' : (in_array('status', $fields, true) ? 'listing.status_changed' : 'listing.updated'),
                $this->listing($m, $changes + ['title' => $m->title])
            ),
            $m instanceof Reservation => Activity::log(
                in_array('status', $fields, true) ? 'booking.status_changed' : 'booking.updated',
                $this->booking($m, $changes + ['listing' => $this->listingTitle($m->listing_id)])
            ),
            $m instanceof Onlinestore => Activity::log(
                in_array('admin_status', $fields, true) ? 'store.approval_changed' : (array_intersect(['subscription_status', 'subscription_ends_at'], $fields) ? 'store.subscription_changed' : 'store.updated'),
                ['subject_type' => 'store', 'subject_id' => $m->id, 'store_id' => $m->id, 'target_user_id' => $m->user_id, 'details' => $changes + ['name' => $m->name] + (in_array('admin_status', $fields, true) && $m->rejection_reason ? ['reason' => $m->rejection_reason] : [])]
            ),
            $m instanceof Review => Activity::log(in_array('status', $fields, true) ? 'review.status_changed' : 'review.updated', $this->review($m, $changes)),
            $m instanceof User => Activity::log(
                in_array('status', $fields, true) ? 'account.status_changed' : (in_array('email', $fields, true) ? 'account.email_changed' : (!empty($changes['private_fields_changed']) && empty($fields) ? 'account.password_changed' : 'account.updated')),
                ['subject_type' => 'user', 'subject_id' => $m->id, 'target_user_id' => $m->id, 'store_id' => $this->storeOfUser($m->id), 'details' => $changes]
            ),
            $m instanceof Article => Activity::log('article.updated', ['subject_type' => 'article', 'subject_id' => $m->id, 'details' => $changes + ['title' => $m->title]]),
            default => null,
        };
    }

    public function deleted(Model $m): void
    {
        match (true) {
            $m instanceof Listing => Activity::log('listing.deleted', $this->listing($m, ['title' => $m->title])),
            $m instanceof Reservation => Activity::log('booking.deleted', $this->booking($m, ['status' => $m->status])),
            $m instanceof Onlinestore => Activity::log('store.deleted', ['subject_type' => 'store', 'subject_id' => $m->id, 'store_id' => $m->id, 'target_user_id' => $m->user_id, 'details' => ['name' => $m->name]]),
            $m instanceof Review => Activity::log('review.deleted', $this->review($m, ['rating' => $m->rating])),
            $m instanceof User => Activity::log('account.deleted', ['subject_type' => 'user', 'subject_id' => $m->id, 'target_user_id' => $m->id, 'details' => ['name' => $m->name]]),
            $m instanceof Article => Activity::log('article.deleted', ['subject_type' => 'article', 'subject_id' => $m->id, 'details' => ['title' => $m->title]]),
            default => null,
        };
    }

    private function listing(Listing $m, array $details): array
    {
        return ['subject_type' => 'listing', 'subject_id' => $m->id, 'store_id' => $m->onlinestore_id, 'target_user_id' => $m->user_id, 'details' => $details];
    }

    private function booking(Reservation $m, array $details): array
    {
        $store = $m->onlinestore_id ?: DB::table('listings')->where('id', $m->listing_id)->value('onlinestore_id');
        return ['subject_type' => 'booking', 'subject_id' => $m->id, 'store_id' => $store, 'target_user_id' => $m->user_id, 'details' => $details];
    }

    private function review(Review $m, array $details): array
    {
        $store = $m->onlinestore_id ?: DB::table('listings')->where('id', $m->listing_id)->value('onlinestore_id');
        return ['subject_type' => 'review', 'subject_id' => $m->id, 'store_id' => $store, 'target_user_id' => $m->user_id, 'details' => $details];
    }

    private function listingTitle($id): ?string
    {
        return $id ? DB::table('listings')->where('id', $id)->value('title') : null;
    }

    private function storeOfUser($userId): ?int
    {
        $id = DB::table('onlinestores')->where('user_id', $userId)->value('id');
        return $id ? (int) $id : null;
    }

    private function day($v): ?string
    {
        return $v ? \Illuminate\Support\Carbon::parse($v)->toDateString() : null;
    }
}
