@php
    $fr = $lang === 'fr';
    // Activities, tours, excursions, services: booked, not rented (App\Support\BookingKind)
    $onSite = \App\Support\BookingKind::onSite(optional($reservation->listing)->category);
    $title = $reservation->listing->title ?? ($fr ? ($onSite ? 'votre réservation' : 'votre location') : ($onSite ? 'your booking' : 'your rental'));
    $store = optional(optional($reservation->seller)->onlinestore)->name;
    $email = optional($reservation->user)->email ?: $reservation->email;
@endphp
<!DOCTYPE html>
<html lang="{{ $fr ? 'fr' : 'en' }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $fr ? 'Votre avis' : 'Your review' }}</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f4f7f6; margin: 0; padding: 0; color: #333333; }
        .container { max-width: 600px; margin: 30px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
        .header { background-color: #1e90ff; padding: 25px 30px; text-align: center; }
        .header h1 { color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; }
        .content { padding: 35px 30px; }
        .stars { font-size: 36px; letter-spacing: 0; color: #f59e0b; text-align: center; margin: 10px 0 20px; }
        .btn-wrapper { text-align: center; margin: 28px 0 18px; }
        .btn { background-color: #2563eb; color: #ffffff !important; padding: 13px 30px; text-decoration: none; font-weight: bold; border-radius: 8px; display: inline-block; font-size: 15px; }
        .note { background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px; font-size: 13px; color: #475569; }
        .footer { background-color: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>RENTS</h1>
        </div>
        <div class="content">
            @if($fr)
                <h2>{{ $onSite ? "Merci d'avoir réservé avec nous" : "Merci d'avoir loué avec nous" }}&nbsp;! 🙏</h2>
                <p>Bonjour {{ \Illuminate\Support\Str::ucfirst((string) ($reservation->first_name ?: ($reservation->name ?: ''))) }},</p>
                <p>{{ $onSite ? 'Votre réservation' : 'Votre location' }} <strong>{{ $title }}</strong>@if($store) chez <strong>{{ $store }}</strong>@endif est terminée. Comment s'est-elle passée&nbsp;?</p>
                <p>Votre avis aide les autres voyageurs à choisir, et aide {{ $store ?: ($onSite ? 'la société' : 'le loueur') }} à s'améliorer. Ça prend moins d'une minute.</p>
            @else
                <h2>{{ $onSite ? 'Thanks for booking with us!' : 'Thanks for renting with us!' }} 🙏</h2>
                <p>Hello {{ \Illuminate\Support\Str::ucfirst((string) ($reservation->first_name ?: ($reservation->name ?: 'there'))) }},</p>
                <p>{{ $onSite ? 'Your booking' : 'Your rental of' }} <strong>{{ $title }}</strong>@if($store) from <strong>{{ $store }}</strong>@endif is complete. How did it go?</p>
                <p>Your review helps other travellers choose, and helps {{ $store ?: 'the company' }} get better. It takes less than a minute.</p>
            @endif

            {{-- Each star opens the review page with that rating already chosen (they were plain text). --}}
            <p style="text-align:center; color:#64748b; font-size:13px; margin:18px 0 0;">{{ $fr ? 'Touchez une étoile pour noter :' : 'Tap a star to rate:' }}</p>
            <div class="stars">
                @for ($n = 1; $n <= 5; $n++)
                    <a href="{{ $reviewUrl }}&rating={{ $n }}" title="{{ $n }} {{ $fr ? ($n === 1 ? 'étoile' : 'étoiles') : ($n === 1 ? 'star' : 'stars') }}" style="color:#f59e0b; text-decoration:none; padding:0 3px;">★</a>
                @endfor
            </div>

            <div class="btn-wrapper">
                <a href="{{ $reviewUrl }}" class="btn">{{ $fr ? 'Laisser un avis' : 'Leave a review' }}</a>
            </div>

            <div class="note">
                @if($fr)
                    Pas besoin de compte&nbsp;: le bouton ouvre directement la page de votre avis. Seuls votre prénom et l'initiale de votre nom sont affichés.
                @else
                    No account needed: the button opens your review page directly. Only your first name and last initial are shown.
                @endif
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} RENTS.ma · {{ $fr ? 'Réservation' : 'Booking' }} #{{ $reservation->id }}</p>
        </div>
    </div>
</body>
</html>
