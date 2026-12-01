<?php

namespace App\Support;

use App\Models\Listing;
use App\Models\Onlinestore;

/**
 * Who a review reply is shown as. A reply written by the listing's company is shown under the
 * company (store) name and logo: it showed the account holder's personal name ("ilyass ettahiri")
 * on the public listing page. Replies by the reviewer or rents.ma keep the name they were saved with.
 */
class ReplyAuthor
{
    /** The company store of the listing when the reply comes from its owner, else null. */
    public static function storeFor($reply, $review): ?Onlinestore
    {
        if (!$reply || !$review || !$reply->user_id) {
            return null;
        }
        $ownerId = $review->seller_id ?: optional(Listing::withoutGlobalScopes()->find($review->listing_id))->user_id;
        if (!$ownerId || (int) $reply->user_id !== (int) $ownerId) {
            return null;
        }

        // One lookup per company for the rest of this request (a page lists several replies)
        $memo = request()->attributes;
        $key = 'rents.reply_store.' . $ownerId;
        if ($memo->has($key)) {
            return $memo->get($key);
        }
        $store = Onlinestore::withoutGlobalScopes()->where('user_id', $ownerId)->first(['id', 'name', 'profile_picture']);
        $memo->set($key, $store);

        return $store;
    }

    public static function name($reply, $review): ?string
    {
        return self::storeFor($reply, $review)?->name ?: $reply->name;
    }

    public static function picture($reply, $review): ?string
    {
        $store = self::storeFor($reply, $review);
        return $store ? ($store->profile_picture ?: $reply->picture) : $reply->picture;
    }
}
