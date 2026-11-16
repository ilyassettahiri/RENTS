<?php

namespace App\Policies\Concerns;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * Edit / delete rules for seller data.
 *
 * Security: the policies used to check only the permission ("edit listings", "delete
 * reservations"...), which every seller has, and not who owns the row. Through the
 * JSON:API routes (PATCH / DELETE /api/v2/{type}/{id}) any seller account, including a
 * newly registered one, could edit or delete other sellers' listings, stores,
 * reservations, customers, discounts, collections and reviews, and global tags/categories.
 */
trait ChecksOwnership
{
    protected function isSuperAdmin(User $user): bool
    {
        return $user->hasRole('super-admin');
    }

    /**
     * Super-admins, or a user with the permission who owns the row.
     * $columns: owner columns to try in order; the first one that is set on the row decides.
     */
    protected function ownerOrAdmin(User $user, ?Model $model, string $permission, array $columns): bool
    {
        if ($this->isSuperAdmin($user)) {
            return true;
        }
        if (!$model || !$user->can($permission)) {
            return false;
        }
        foreach ($columns as $column) {
            $owner = $model->getAttribute($column);
            if ($owner !== null) {
                return (int) $owner === (int) $user->id;
            }
        }
        return false;
    }
}
