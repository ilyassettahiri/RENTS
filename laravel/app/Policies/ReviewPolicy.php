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

    // Reviews are written by customers after a completed booking (POST reviews/{category}/{url},
    // which checks the booking) and moderated by rents.ma only (admin.rents.ma > Reviews).
    // The reviewed company can reply, but not write, edit, hide or delete reviews: it could hide
    // or rewrite its bad reviews. So the generic JSON:API create / update / delete are super-admin only.
    public function create(User $user): Response|bool
    {
        return $this->isSuperAdmin($user);
    }

    public function update(User $user, ?Review $review = null): Response|bool
    {
        return $this->isSuperAdmin($user);
    }

    public function delete(User $user, ?Review $review = null): Response|bool
    {
        return $this->isSuperAdmin($user);
    }
}
