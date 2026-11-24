<?php

namespace App\Policies;

use App\Models\Listing;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;
use Illuminate\Auth\Access\Response;
use App\Policies\Concerns\ChecksOwnership;

class ListingPolicy
{
    use HandlesAuthorization;
    use ChecksOwnership;

    public function viewAny(User $user): Response|bool
    {
        return $user->can('view listings');
    }

    public function view(User $user): Response|bool
    {
        return $user->can('view listings');
    }

    public function create(User $user): Response|bool
    {
        return $user->can('create listings');
    }

    public function update(User $user, ?Listing $listing = null): Response|bool
    {
        // Owner (or super-admin) only: see ChecksOwnership.
        return $this->ownerOrAdmin($user, $listing, 'edit listings', ['user_id']);
    }

    public function delete(User $user, ?Listing $listing = null): Response|bool
    {
        // Owner (or super-admin) only: see ChecksOwnership.
        if (!$this->ownerOrAdmin($user, $listing, 'delete listings', ['user_id'])) {
            return false;
        }
        // Not while bookings still need it (same rule as ListingController::deleteListing).
        if ($listing && ($reason = $listing->deleteBlockedReason())) {
            return Response::denyWithStatus(409, $reason);
        }
        return true;
    }
}
