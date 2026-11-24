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

    public function view(User $user, ?Reservation $reservation = null): Response|bool
    {
        // Security: only the permission was checked, which every seller has, so any seller (and
        // the reservationupcomings / actives / endingtodays routes) could read any booking by ID:
        // guest name, email and confirmation code. Now: super-admin, the store that owns the
        // booking, or the guest who made it.
        if ($this->isSuperAdmin($user)) {
            return true;
        }
        if (!$reservation || !$user->can('view reservations')) {
            return false;
        }
        return (int) $reservation->seller_id === (int) $user->id
            || (int) $reservation->user_id === (int) $user->id;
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
