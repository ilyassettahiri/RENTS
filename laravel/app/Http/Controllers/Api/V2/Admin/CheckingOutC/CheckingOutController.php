<?php

namespace App\Http\Controllers\Api\V2\Admin\CheckingOutC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Route;
use LaravelJsonApi\Core\Document\Error;
use LaravelJsonApi\Core\Responses\ErrorResponse;
use LaravelJsonApi\Core\Responses\DataResponse;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use Illuminate\Support\Facades\Storage;
use App\Enums\ItemStatus;



use App\Models\Reservation;

use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;






class CheckingOutController extends JsonApiController
{


    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // ✅ Eager-load the unified listing relationship to get title, price, and picture
        $reservations = Reservation::with('listing')
                           ->where('user_id', $user->id)
                           ->where('status', 'checking out')
                           ->orderBy('created_at', 'desc')
                           ->get();

        // Ensure JSON:API compliance
        return response()->json([
            'data' => $reservations->map(function ($reservation) use ($user) {
                // Safe-fallback using optional() if a central listing record was deleted
                $listing = $reservation->listing;

                return [
                    'type' => 'reservations',
                    'id' => $reservation->id,
                    'attributes' => [
                        'name'       => $reservation->name,
                        'email'      => $reservation->email,
                        'phone'      => $reservation->phone,
                        'status'     => $reservation->status,
                        'id'         => $reservation->id,
                        'created_at' => $reservation->created_at,

                        // 🌍 Pulling data dynamically from the unified listings table now
                        'title'      => $listing->title ?? 'N/A',
                        'price'      => $listing->price ?? 0,
                        'picture'    => $listing->picture ?? null,
                    ],
                    'relationships' => [
                        'user' => [
                            'data' => [
                                'type' => 'users',
                                'id' => $user->id,
                            ],
                        ],
                    ],
                ];
            }),
        ]);
    }













}
