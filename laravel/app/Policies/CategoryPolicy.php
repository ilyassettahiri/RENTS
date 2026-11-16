<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;
use Illuminate\Auth\Access\Response;
use App\Policies\Concerns\ChecksOwnership;

class CategoryPolicy
{
    use HandlesAuthorization;
    use ChecksOwnership;

    public function viewAny(User $user): Response|bool
    {
        return $user->can('view categories');
    }

    public function view(User $user): Response|bool
    {
        return $user->can('view categories');
    }

    public function create(User $user): Response|bool
    {
        return $user->can('create categories');
    }

    public function update(User $user): Response|bool
    {
        // Shared by all sellers: only super-admins may change it (see ChecksOwnership).
        return $this->isSuperAdmin($user);
    }

    public function delete(User $user): Response|bool
    {
        // Shared by all sellers: only super-admins may delete it (see ChecksOwnership).
        return $this->isSuperAdmin($user);
    }
}
