<?php

namespace App\Policies;

use App\Models\Customer;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;
use Illuminate\Auth\Access\Response;
use App\Policies\Concerns\ChecksOwnership;

class CustomerPolicy
{
    use HandlesAuthorization;
    use ChecksOwnership;

    public function viewAny(User $user): Response|bool
    {
        return $user->can('view customers');
    }

    public function view(User $user): Response|bool
    {
        return $user->can('view customers');
    }

    public function create(User $user): Response|bool
    {
        return $user->can('create customers');
    }

    public function update(User $user, ?Customer $customer = null): Response|bool
    {
        // Owner (or super-admin) only: see ChecksOwnership.
        return $this->ownerOrAdmin($user, $customer, 'edit customers', ['seller_id']);
    }

    public function delete(User $user, ?Customer $customer = null): Response|bool
    {
        // Owner (or super-admin) only: see ChecksOwnership.
        return $this->ownerOrAdmin($user, $customer, 'delete customers', ['seller_id']);
    }
}
