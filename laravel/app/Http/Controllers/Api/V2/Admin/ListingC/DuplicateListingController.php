<?php

namespace App\Http\Controllers\Api\V2\Admin\ListingC;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use App\Models\Listingsimg;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * POST seller-listings/{id}/duplicate: copy one of the seller's listings (details, category
 * fields, photos) into a new listing. Sellers with many similar vehicles retyped everything.
 *
 * - The copy is created paused ("inactive"): hidden from rents.ma until the seller edits and
 *   activates it.
 * - Photos are copied to new files in Spaces. Deleting a listing deletes its photo files, so the
 *   copy must not share files with the original.
 * - Reservations, reviews and favourites are not copied.
 */
class DuplicateListingController extends Controller
{
    // Photo folders in the 'spaces' disk, per size (same as ListingController)
    private const FOLDERS = [
        'picture' => 'storage/listinglarge/',
        'picturesmall' => 'storage/listingsmall/',
        'picturesxlarge' => 'storage/listingxlarge/',
    ];

    public function store(Request $request, $id)
    {
        $user = $request->user();
        $original = Listing::with(['listable', 'listingsimg'])->find($id);
        if (!$original || ((int) $original->user_id !== (int) $user->id && !$user->hasRole('super-admin'))) {
            return response()->json(['message' => 'Listing not found in your account.'], 404);
        }

        $disk = Storage::disk('spaces');
        $copied = []; // old path => new path (so the listing thumbnail follows its photo)
        $newFiles = []; // to clean up if something fails

        $copyFile = function (?string $path, string $folder) use ($disk, &$copied, &$newFiles) {
            if (!$path) return $path;
            if (isset($copied[$folder . $path])) return $copied[$folder . $path];
            if (!$disk->exists($folder . $path)) return $path; // no file behind it: nothing to copy (or to delete later)
            $info = pathinfo($path);
            $dir = ($info['dirname'] ?? '.') !== '.' ? $info['dirname'] . '/' : '';
            $new = $dir . $info['filename'] . '-copy-' . Str::lower(Str::random(6)) . (isset($info['extension']) ? '.' . $info['extension'] : '');
            $disk->copy($folder . $path, $folder . $new);
            $newFiles[] = $folder . $new;
            return $copied[$folder . $path] = $new;
        };

        try {
            $copy = DB::transaction(function () use ($original, $copyFile, &$copied) {
                // Category-specific details (Moto, Car, Surf...)
                $listable = $original->listable ? $original->listable->replicate() : null;
                if ($listable) $listable->save();

                $listing = $original->replicate(['url']);
                $listing->title = Str::limit(trim($original->title . ' (copy)'), 250, '');
                $listing->url = $this->uniqueUrl($original->title);
                $listing->status = 'inactive';
                if ($listable) {
                    $listing->listable_id = $listable->getKey();
                    $listing->listable_type = get_class($listable);
                }
                $listing->save();

                foreach ($original->listingsimg as $img) {
                    $new = $img->replicate();
                    $new->listing_id = $listing->id;
                    foreach (self::FOLDERS as $field => $folder) {
                        $new->{$field} = $copyFile($img->{$field}, $folder);
                    }
                    $new->save();
                }

                // The thumbnail is one of the photo paths: point it at the copied file
                foreach ($copied as $oldWithFolder => $new) {
                    foreach (self::FOLDERS as $folder) {
                        if ($oldWithFolder === $folder . $original->picture) {
                            $listing->picture = $new;
                        }
                    }
                }
                $listing->save();

                return $listing;
            });
        } catch (\Throwable $e) {
            foreach ($newFiles as $f) {
                $disk->delete($f);
            }
            report($e);
            return response()->json(['message' => 'The listing could not be duplicated.'], 500);
        }

        return response()->json([
            'data' => ['type' => 'listings', 'id' => (string) $copy->id, 'attributes' => ['title' => $copy->title, 'status' => $copy->status]],
        ], 201);
    }

    private function uniqueUrl(string $title): string
    {
        $base = trim(preg_replace('/-+/', '-', preg_replace('/[^a-z0-9\p{L}]+/u', '-', mb_strtolower($title, 'UTF-8'))), '-') ?: 'listing';
        do {
            $url = $base . '-' . random_int(1000, 99999);
        } while (Listing::withTrashed()->where('url', $url)->exists()); // hidden listings keep their address
        return $url;
    }
}
