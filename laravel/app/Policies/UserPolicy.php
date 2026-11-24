<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;
use Illuminate\Auth\Access\Response;

class UserPolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user): Response|bool
    {
        return $user->can('view users');
    }

    public function view(User $user, User $requested): Response|bool
    {
        if ($user->is($requested)) {
            return true;
        }

        return $user->can('view users');
    }

    public function create(User $user): Response|bool
    {
        return $user->can('create users');
    }

    public function update(User $user, User $requested): Response|bool
    {
        if ($user->is($requested)) {
            return true;
        }

        return $user->can('edit users');
    }

    public function delete(User $user, ?User $model = null): Response|bool
    {
        if (!$user->can('delete users')) {
            return false;
        }
        // Accounts with booking history can't be deleted (the database refuses too, since phase 1):
        // the bookings, reviews and store's customer records would lose who they belong to.
        if ($model && \App\Models\Reservation::where('user_id', $model->id)->orWhere('seller_id', $model->id)->exists()) {
            return Response::denyWithStatus(409, 'This account has bookings and can\'t be deleted. Deactivate it instead.');
        }
        return true;
    }
}
