<?php

namespace App\Http\Requests\Api\V2\Auth;

use Illuminate\Foundation\Http\FormRequest;

class ForgotPasswordRequest extends FormRequest
{
       /**
     * Determine if the user is authorized to make this request.
     *
     * @return bool
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array
     */
    public function rules(): array
    {
        return [
            // The emailed reset link is built from this address, with the secret token in it. Any URL
            // was accepted, so a request with someone else's email and a foreign site would send them
            // a genuine reset email whose link hands the token to that site (account takeover).
            // Only our own sites (and localhost while developing) are allowed.
            'redirect_url' => ['required', 'url', function ($attribute, $value, $fail) {
                $host = strtolower((string) parse_url($value, PHP_URL_HOST));
                $scheme = strtolower((string) parse_url($value, PHP_URL_SCHEME));
                $allowed = in_array($host, ['rents.ma', 'www.rents.ma', 'accounts.rents.ma'], true) && $scheme === 'https';
                if (!$allowed && app()->environment('local')) {
                    $allowed = in_array($host, ['localhost', '127.0.0.1'], true);
                }
                if (!$allowed) {
                    $fail('This reset link address is not allowed.');
                }
            }],
            'email' => ['required', 'email', 'exists:users,email'],
        ];
    }
}