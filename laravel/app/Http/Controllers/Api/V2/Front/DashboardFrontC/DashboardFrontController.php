<?php

namespace App\Http\Controllers\Api\V2\Front\DashboardFrontC;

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

use Carbon\Carbon;


use App\Models\Reservation;
use App\Models\Collection;




use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;






class DashboardFrontController extends JsonApiController
{



   public function index(JsonApiRoute $route, Store $store)
    {
        // ✅ Eager-load listing relation to avoid running an N+1 queries loop across all reservations
        $reservations = Reservation::with('listing')->get();

        return response()->json([
            'data' => $reservations->map(function ($reservation) {
                $listing = $reservation->listing;

                return [
                    'type' => 'reservations',
                    'id' => $reservation->id,
                    'attributes' => [
                        'name' => $reservation->name,
                        'email' => $reservation->email,
                        'status' => $reservation->status,
                        'admin_status' => $reservation->admin_status,
                        'reservationstart' => $reservation->reservationstart ? Carbon::parse($reservation->reservationstart)->toIso8601String() : null,
                        'reservationsend' => $reservation->reservationsend ? Carbon::parse($reservation->reservationsend)->toIso8601String() : null,
                        'checkout_id' => $reservation->checkout_id,
                        'id' => $reservation->id,

                        'phone' => $reservation->phone,
                        'zip' => $reservation->zip,
                        'country' => $reservation->country,
                        'address' => $reservation->address,
                        'city' => $reservation->city,
                        'total_paid' => $reservation->total_paid,
                        'total_vat' => $reservation->total_vat,
                        'adults' => $reservation->adults,
                        'children' => $reservation->children,
                        'user_id' => $reservation->user_id,
                        'onlinestore_id' => $reservation->onlinestore_id,
                        'created_at' => $reservation->created_at,
                        'updated_at' => $reservation->updated_at,

                        // 🌍 Read dynamically from the central listings table
                        'category' => $listing->category ?? 'N/A',
                        'listings_thumb' => $listing->picture ?? null,
                        'listings_title' => $listing->title ?? 'N/A',
                        'listings_price' => $listing->price ?? 0,
                        'url' => $listing->url ?? '#',
                    ],
                    'relationships' => [
                        'user' => [
                            'data' => [
                                'type' => 'users',
                                'id' => $reservation->user_id,
                            ],
                        ],
                    ],
                ];
            }),
        ]);
    }

    public function show(JsonApiRoute $route, Store $store)
    {
        $reservationId = $route->resourceId();

        // ✅ Lazy eager load the unified central listing record
        $reservation = Reservation::with('listing')->find($reservationId);

        if (!$reservation) {
            return response()->json(['error' => 'reservation not found'], 404);
        }

        $listing = $reservation->listing;

        return response()->json([
            'data' => [
                'id' => $reservation->id,
                'type' => 'reservation',
                'attributes' => [
                    'name' => $reservation->name,
                    'email' => $reservation->email,
                    'status' => $reservation->status,
                    'admin_status' => $reservation->admin_status,
                    'reservationstart' => $reservation->reservationstart ? Carbon::parse($reservation->reservationstart)->toIso8601String() : null,
                    'reservationsend' => $reservation->reservationsend ? Carbon::parse($reservation->reservationsend)->toIso8601String() : null,
                    'checkout_id' => $reservation->checkout_id,
                    'phone' => $reservation->phone,
                    'zip' => $reservation->zip,
                    'country' => $reservation->country,
                    'address' => $reservation->address,
                    'city' => $reservation->city,
                    'id' => $reservation->id,

                    'total_paid' => $reservation->total_paid,
                    'total_vat' => $reservation->total_vat,
                    'adults' => $reservation->adults,
                    'children' => $reservation->children,
                    'user_id' => $reservation->user_id,
                    'onlinestore_id' => $reservation->onlinestore_id,
                    'created_at' => $reservation->created_at,
                    'updated_at' => $reservation->updated_at,

                    // 🌍 Read dynamically from the central listings table
                    'category' => $listing->category ?? 'N/A',
                    'listings_thumb' => $listing->picture ?? null,
                    'listings_title' => $listing->title ?? 'N/A',
                    'listings_price' => $listing->price ?? 0,
                    'url' => $listing->url ?? '#',
                ],
            ],
        ]);
    }








}
