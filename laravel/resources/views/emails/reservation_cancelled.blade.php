<!DOCTYPE html>
<html>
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
        .btn-wrapper {
            text-align: center;
            margin: 30px 0 10px;
        }
        .btn {
            background-color: #2563eb;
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
    <div class="container">
        <div class="header">
            <h1>RENTS</h1>
        </div>
        @php
            $fr = ($lang ?? 'en') === 'fr';
            $tr = fn ($en, $frText) => $fr ? $frText : $en;
            // Activities, tours, excursions, services (App\Support\BookingKind): a company, not a rental agency
            $onSite = \App\Support\BookingKind::onSite(optional($reservation->listing)->category);
            $money = fn ($v) => number_format((float) $v, fmod((float) $v, 1) ? 2 : 0, $fr ? ',' : '.', $fr ? ' ' : ',');
            $dateFmt = fn ($v) => $fr ? \App\Support\BookingTime::format($v, 'j F Y', ' · H:i', 'fr') : \App\Support\BookingTime::format($v);
            // the dashboard's default reasons in French; a reason typed by the seller is shown as written
            $reasonText = $fr
                ? (['Booking canceled by vendor' => 'Réservation annulée par ' . ($onSite ? 'la société' : 'le loueur'), 'Booking rejected by vendor' => 'Réservation refusée par ' . ($onSite ? 'la société' : 'le loueur'), 'Cancelled as requested' => 'Annulée à votre demande'][$reason] ?? $reason)
                : $reason;
            // "Find another rental": the same kind of rental in the same city (it opened the home page)
            $listing = $reservation->listing;
            $singular = [
                'motorcycles' => 'motorcycle', 'cars' => 'car', 'surf' => 'surf', 'scooters' => 'scooter', 'bicycles' => 'bicycle',
                'boats' => 'boat', 'villas' => 'villa', 'apartments' => 'apartment', 'riads' => 'riad', 'caravans' => 'caravan',
            ][optional($listing)->category] ?? null;
            $langPath = $fr ? 'fr' : 'en';
            // Activities, tours, excursions, services: their own section pages (excursions are on tours)
            $section = ['activities' => 'activities', 'tours' => 'tours', 'excursions' => 'tours', 'services' => 'services'][optional($listing)->category] ?? null;
            $citySlug = strtolower(str_replace(' ', '-', trim((string) optional($listing)->city)));
            if ($section) {
                $searchUrl = "https://rents.ma/{$langPath}/{$section}" . ($citySlug !== '' ? "/{$citySlug}" : '');
            } else {
                $searchUrl = (optional($listing)->city && $singular)
                    ? "https://rents.ma/{$langPath}/{$listing->city}/{$singular}-rentals"
                    : "https://rents.ma/{$langPath}";
            }
            $company = $onSite ? 'la société' : 'le loueur';
        @endphp
        <div class="content">
            <span class="badge-cancelled">{{ $tr('Booking Cancelled', 'Réservation annulée') }}</span>
            <h2>{{ $tr('Reservation', 'Réservation') }} #{{ $reservation->id }}</h2>
            <p>{{ $tr('Hello', 'Bonjour') }} {{ \Illuminate\Support\Str::ucfirst((string) ($reservation->first_name ?: ($reservation->name ?: ''))) }},</p>
            <p>{!! $tr('Your booking for <strong>' . e($listing->title ?? ($onSite ? 'your booking' : 'your rental')) . '</strong> has been cancelled.', 'Votre réservation <strong>' . e($listing->title ?? ($onSite ? 'votre réservation' : 'votre location')) . '</strong> a été annulée.') !!}</p>

            <div class="details-box">
                <div class="details-row">
                    <span class="label">{{ $tr('Reason:', 'Motif :') }}</span>
                    <span class="value">{{ $reasonText }}</span>
                </div>
                <div class="details-row">
                    <span class="label">{{ $tr('Start Date:', 'Début :') }}</span>
                    <span class="value">{{ $dateFmt($reservation->reservationstart) }}</span>
                </div>
                <div class="details-row">
                    <span class="label">{{ $tr('End Date:', 'Fin :') }}</span>
                    <span class="value">{{ $dateFmt($reservation->reservationsend) }}</span>
                </div>
            </div>

            @if((float) $reservation->total_paid > 0)
            @php
                $shop = optional(optional($listing)->user)->onlinestore;
                $shopName = optional($shop)->name ?: optional(optional($listing)->user)->name;
                $shopPhone = optional($shop)->phone ?: optional(optional($listing)->user)->phone_number;
            @endphp
            <p>{{ $tr('You already paid', 'Vous avez déjà payé') }} <strong>{{ $money($reservation->total_paid) }} MAD</strong>{{ $tr(': please contact the company about it.', ' : contactez ' . $company . ' à ce sujet.') }}
            @if($shopPhone)
                <br><strong>{{ $shopName }}</strong> · <a href="tel:{{ preg_replace('/\s/', '', $shopPhone) }}">{{ $shopPhone }}</a>
            @endif
            </p>
            @else
            <p>{{ $tr('You have nothing to pay for this booking.', "Vous n'avez rien à payer pour cette réservation.") }}</p>
            @endif
            <p>{{ $tr('Other companies may still have something free for your dates:', $onSite ? "D'autres sociétés ont peut-être encore des disponibilités à vos dates\u{a0}:" : "D'autres loueurs ont peut-être encore des disponibilités à vos dates :") }}</p>

            <div class="btn-wrapper">
                <a href="{{ $searchUrl }}" class="btn">{{ $onSite ? $tr('See other offers', "Voir d'autres offres") : $tr('Find Another Rental', 'Trouver une autre location') }}</a>
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} RENTS.ma. {{ ($lang ?? 'en') === 'fr' ? 'Tous droits réservés.' : 'All rights reserved.' }}</p>
        </div>
    </div>
</body>
</html>
