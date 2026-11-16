<?php

namespace App\Policies;

use App\Models\Review;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;
use Illuminate\Auth\Access\Response;
use App\Policies\Concerns\ChecksOwnership;

class ReviewPolicy
{
    use HandlesAuthorization;
    use ChecksOwnership;

    public function viewAny(User $user): Response|bool
    {
        return $user->can('view reviews');
    }

    public function view(User $user): Response|bool
    {
        return $user->can('view reviews');
    }

    public function create(User $user): Response|bool
    {
        return $user->can('create reviews');
    }

    public function update(User $user, ?Review $review = null): Response|bool
    {
        // Owner (or super-admin) only: see ChecksOwnership.
        return $this->ownerOrAdmin($user, $review, 'edit reviews', ['seller_id']);
    }

    public function delete(User $user, ?Review $review = null): Response|bool
    {
        // Owner (or super-admin) only: see ChecksOwnership.
        return $this->ownerOrAdmin($user, $review, 'delete reviews', ['seller_id']);
    }
}
