<?php

namespace App\Policies;

use App\Models\Onlinestore;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;
use Illuminate\Auth\Access\Response;
use App\Policies\Concerns\ChecksOwnership;

class OnlinestorePolicy
{
    use HandlesAuthorization;
    use ChecksOwnership;

    public function viewAny(User $user): Response|bool
    {
        return $user->can('view onlinestores');
    }

    public function view(User $user): Response|bool
    {
        return $user->can('view onlinestores');
    }

    public function create(User $user): Response|bool
    {
        return $user->can('create onlinestores');
    }

    public function update(User $user, ?Onlinestore $onlinestore = null): Response|bool
    {
        // Owner (or super-admin) only: see ChecksOwnership.
        return $this->ownerOrAdmin($user, $onlinestore, 'edit onlinestores', ['user_id']);
    }

    public function delete(User $user, ?Onlinestore $onlinestore = null): Response|bool
    {
        // Owner (or super-admin) only: see ChecksOwnership.
        return $this->ownerOrAdmin($user, $onlinestore, 'delete onlinestores', ['user_id']);
    }
}
