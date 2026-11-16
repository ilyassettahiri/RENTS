<?php

namespace App\Policies;

use App\Models\Discount;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;
use Illuminate\Auth\Access\Response;
use App\Policies\Concerns\ChecksOwnership;

class DiscountPolicy
{
    use HandlesAuthorization;
    use ChecksOwnership;

    public function viewAny(User $user): Response|bool
    {
        return $user->can('view discounts');
    }

    public function view(User $user): Response|bool
    {
        return $user->can('view discounts');
    }

    public function create(User $user): Response|bool
    {
        return $user->can('create discounts');
    }

    public function update(User $user, ?Discount $discount = null): Response|bool
    {
        // Owner (or super-admin) only: see ChecksOwnership.
        return $this->ownerOrAdmin($user, $discount, 'edit discounts', ['seller_id', 'user_id']);
    }

    public function delete(User $user, ?Discount $discount = null): Response|bool
    {
        // Owner (or super-admin) only: see ChecksOwnership.
        return $this->ownerOrAdmin($user, $discount, 'delete discounts', ['seller_id', 'user_id']);
    }
}
