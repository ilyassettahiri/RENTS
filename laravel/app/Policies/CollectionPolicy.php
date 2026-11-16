<?php

namespace App\Policies;

use App\Models\Collection;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;
use Illuminate\Auth\Access\Response;
use App\Policies\Concerns\ChecksOwnership;

class CollectionPolicy
{
    use HandlesAuthorization;
    use ChecksOwnership;

    public function viewAny(User $user): Response|bool
    {
        return $user->can('view collections');
    }

    public function view(User $user): Response|bool
    {
        return $user->can('view collections');
    }

    public function create(User $user): Response|bool
    {
        return $user->can('create collections');
    }

    public function update(User $user, ?Collection $collection = null): Response|bool
    {
        // Owner (or super-admin) only: see ChecksOwnership.
        return $this->ownerOrAdmin($user, $collection, 'edit collections', ['seller_id', 'user_id']);
    }

    public function delete(User $user, ?Collection $collection = null): Response|bool
    {
        // Owner (or super-admin) only: see ChecksOwnership.
        return $this->ownerOrAdmin($user, $collection, 'delete collections', ['seller_id', 'user_id']);
    }
}
