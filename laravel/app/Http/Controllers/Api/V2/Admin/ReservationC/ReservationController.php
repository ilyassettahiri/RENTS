<?php

namespace App\Http\Controllers\Api\V2\Admin\ReservationC;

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

use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;






class ReservationController extends JsonApiController
{



   public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // ✅ Eager-load the unified listing relationship to handle title, price, and picture dynamically
        $reservations = Reservation::with('listing')
                           ->where('user_id', $user->id)
                           ->orderBy('created_at', 'desc')
                           ->get();

        // Ensure JSON:API compliance
        return response()->json([
            'data' => $reservations->map(function ($reservation) use ($user) {
                $listing = $reservation->listing;

                return [
                    'type' => 'reservations',
                    'id' => $reservation->id,
                    'attributes' => [
                        'name'             => $reservation->name,
                        'email'            => $reservation->email,
                        'phone'            => $reservation->phone,
                        'status'           => $reservation->status,
                        'id'               => $reservation->id,
                        'created_at'       => $reservation->created_at,
                        'reservationstart' => Carbon::parse($reservation->reservationstart)->toIso8601String(),
                        'reservationsend'   => Carbon::parse($reservation->reservationsend)->toIso8601String(),

                        // 🌍 Read directly from the unified central listings table
                        'title'            => $listing->title ?? 'N/A',
                        'price'            => $listing->price ?? 0,
                        'picture'          => $listing->picture ?? null,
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

    public function show(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $id = $route->model()->id;

        // ✅ Lazy eager load the listing table for this individual reservation record
        $reservation = Reservation::with('listing')->where('user_id', $user->id)->findOrFail($id);
        $listing = $reservation->listing;

        return response()->json([
            'data' => [
                'type' => 'reservations',
                'id' => $reservation->id,
                'attributes' => [
                    'name'             => $reservation->name,
                    'reservationstart' => Carbon::parse($reservation->reservationstart)->toIso8601String(),
                    'reservationsend'   => Carbon::parse($reservation->reservationsend)->toIso8601String(),
                    'status'           => $reservation->status,
                    'created_at'       => $reservation->created_at->toIso8601String(),
                    'email'            => $reservation->email,
                    'address'          => $reservation->address,
                    'city'             => $reservation->city,
                    'zip'              => $reservation->zip,
                    'country'          => $reservation->country,
                    'phone'            => $reservation->phone,

                    // 🌍 Pull global metrics dynamically from the central listings table
                    'title'            => $listing->title ?? 'N/A',
                    'price'            => $listing->price ?? 0,
                    'picture'          => $listing->picture ?? null,
                ],
                'relationships' => [
                    'user' => [
                        'data' => [
                            'type' => 'users',
                            'id' => $user->id,
                        ],
                    ],
                ],
            ],
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $reservation = Reservation::where('user_id', Auth::id())->findOrFail($id);
        $status = $request->input('status');

        if (in_array($status, ['active', 'pending'])) {
            $reservation->status = $status;
            $reservation->save();
        }

        return response()->json([
            'data' => [
                'type' => 'reservations',
                'id' => $reservation->id,
                'attributes' => [
                    'status' => $reservation->status,
                ],
            ],
        ]);
    }

    public function delete(JsonApiRoute $route, Store $store)
    {
        $id = $route->resourceId();

        // ✅ Contextual variable renaming from $listing to $reservation to avoid developer confusion
        $reservation = Reservation::find($id);

        if ($reservation) {
            $reservation->delete();
            return response()->json(['message' => 'Reservation deleted successfully'], 200);
        }

        return response()->json(['message' => 'Reservation not found'], 404);
    }


}
