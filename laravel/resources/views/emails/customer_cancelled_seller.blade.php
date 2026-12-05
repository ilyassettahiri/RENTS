<!DOCTYPE html>
<html lang="{{ ($lang ?? 'en') === 'fr' ? 'fr' : 'en' }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ ($lang ?? 'en') === 'fr' ? 'Réservation annulée' : 'Booking Cancelled' }}</title>
    <style>
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            background-color: #f4f7f6;
            margin: 0;
            padding: 0;
            color: #333333;
        }
        .container {
            max-width: 600px;
            margin: 30px auto;
            background: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 15px rgba(0,0,0,0.05);
        }
        .header {
            background-color: #1e90ff;
            padding: 25px 30px;
            text-align: center;
        }
        .header h1 {
            color: #ffffff;
            margin: 0;
            font-size: 24px;
            font-weight: 700;
        }
        .header h1 span {
            color: #2563eb;
        }
        .content {
            padding: 35px 30px;
        }
        .badge-cancelled {
            display: inline-block;
            background-color: #fef2f2;
            color: #dc2626;
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: bold;
            margin-bottom: 20px;
        }
        .details-box {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
        }
        .details-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            font-size: 14px;
        }
        .details-row:last-child {
            margin-bottom: 0;
        }
        .label {
            color: #64748b;
            font-weight: 500;
        }
        .value {
            color: #0f172a;
            font-weight: 600;
        }
        .info-alert {
            background-color: #eff6ff;
            border-left: 4px solid #2563eb;
            padding: 12px 16px;
            font-size: 13px;
            color: #1e40af;
            border-radius: 4px;
            margin-top: 20px;
        }
        .btn-wrapper {
            text-align: center;
            margin: 30px 0 10px;
        }
        .btn {
            background-color: #0f172a;
            color: #ffffff !important;
            padding: 12px 28px;
            text-decoration: none;
            font-weight: bold;
            border-radius: 8px;
            display: inline-block;
            font-size: 15px;
        }
        .footer {
            background-color: #f8fafc;
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #9ca3af;
            border-top: 1px solid #e5e7eb;
        }
    </style>
</head>
<body>
    @php
        // Store owner's language (set by the mail class: User::sellerLocale). These emails were English only.
        $fr = ($lang ?? 'en') === 'fr';
        $tr = fn ($en, $frText) => $fr ? $frText : $en;
        // Activities, tours, services (App\Support\BookingKind): several bookings per date, no dates to free
        $onSite = \App\Support\BookingKind::onSite(optional($reservation->listing)->category);
        $date = fn ($v) => $fr ? \App\Support\BookingTime::format($v, 'j F Y', ' · H:i', 'fr') : \App\Support\BookingTime::format($v);
        // "300 MAD", cents only when there are some: same as the portal and the customer emails
        $money = fn ($v) => number_format((float) $v, fmod((float) $v, 1) ? 2 : 0, $fr ? ',' : '.', $fr ? ' ' : ',');
    @endphp
    <div class="container">
        <div class="header">
            <h1>RENTS</h1>
        </div>
        <div class="content">
            <span class="badge-cancelled">{{ $tr('Cancellation Notice', 'Annulation') }}</span>
            <h2>{{ $tr('Reservation #' . $reservation->id . ' has been cancelled', 'La réservation n°' . $reservation->id . ' a été annulée') }}</h2>
            <p>{{ $tr('Hello,', 'Bonjour,') }}</p>
            <p>{{ $tr('The customer', 'Le client') }} <strong>{{ \App\Support\PersonName::display($reservation->name) ?? $tr('Customer', 'Client') }}</strong> {{ $tr('has cancelled their reservation for:', 'a annulé sa réservation pour :') }} <strong>{{ $reservation->listing->title ?? $tr('Your listing', 'Votre annonce') }}</strong>.</p>

            <div class="details-box">
                <div class="details-row">
                    <span class="label">{{ $tr('Reservation ID:', 'N° de réservation :') }}</span>
                    <span class="value">#{{ $reservation->id }}</span>
                </div>
                <div class="details-row">
                    <span class="label">{{ $tr('Original Start Date:', 'Début prévu :') }}</span>
                    <span class="value">{{ $date($reservation->reservationstart) }}</span>
                </div>
                <div class="details-row">
                    <span class="label">{{ $tr('Original End Date:', 'Fin prévue :') }}</span>
                    <span class="value">{{ $date($reservation->reservationsend) }}</span>
                </div>
                @if(!empty($cancelReason))
                <div class="details-row">
                    <span class="label">{{ $tr('Reason Provided:', 'Motif indiqué :') }}</span>
                    <span class="value">{{ $cancelReason }}</span>
                </div>
                @endif
            </div>

            {{-- Not for activities, tours, services: their dates were never blocked --}}
            @unless($onSite)
            <div class="info-alert">
                💡 <strong>{{ $tr('Calendar Unlocked:', 'Calendrier libéré :') }}</strong> {{ $tr('Your calendar dates for this listing have been freed up automatically so other customers can book them.', 'les dates de cette annonce ont été libérées automatiquement : d\'autres clients peuvent les réserver.') }}
            </div>
            @endunless

            <div class="btn-wrapper">
                <a href="https://accounts.rents.ma/reservation/detail-reservation/{{ $reservation->id }}" class="btn">{{ $tr('View Reservation Details', 'Voir la réservation') }}</a>
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} RENTS.ma. {{ $tr('All rights reserved.', 'Tous droits réservés.') }}</p>
        </div>
    </div>
</body>
</html>
