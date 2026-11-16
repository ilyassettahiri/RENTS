<?php

namespace App\Policies;

use App\Models\Reservation;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;
use Illuminate\Auth\Access\Response;
use App\Policies\Concerns\ChecksOwnership;

class ReservationPolicy
{
    use HandlesAuthorization;
    use ChecksOwnership;

    public function viewAny(User $user): Response|bool
    {
        return $user->can('view reservations');
    }

    public function view(User $user): Response|bool
    {
        return $user->can('view reservations');
    }

    public function create(User $user): Response|bool
    {
        return $user->can('create reservations');
    }

    public function update(User $user, ?Reservation $reservation = null): Response|bool
    {
        // Owner (or super-admin) only: see ChecksOwnership.
        return $this->ownerOrAdmin($user, $reservation, 'edit reservations', ['seller_id']);
    }

    public function delete(User $user, ?Reservation $reservation = null): Response|bool
    {
        // Owner (or super-admin) only: see ChecksOwnership.
        return $this->ownerOrAdmin($user, $reservation, 'delete reservations', ['seller_id']);
    }
}
