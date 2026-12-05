<!DOCTYPE html>
<html lang="{{ ($lang ?? 'en') === 'fr' ? 'fr' : 'en' }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ ($lang ?? 'en') === 'fr' ? 'Nouvelle réservation' : 'New Booking Request' }}</title>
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
        .badge-new {
            display: inline-block;
            background-color: #dcfce7;
            color: #15803d;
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
    @php
        // Store owner's language (set by the mail class: User::sellerLocale). These emails were English only.
        $fr = ($lang ?? 'en') === 'fr';
        $tr = fn ($en, $frText) => $fr ? $frText : $en;
        // Activities, tours and services: a start and a meeting point, not a pickup
        $onSite = \App\Support\BookingKind::onSite(optional($reservation->listing)->category);
        $date = fn ($v) => $fr ? \App\Support\BookingTime::format($v, 'j F Y', ' · H:i', 'fr') : \App\Support\BookingTime::format($v);
        // "300 MAD", cents only when there are some: same as the portal and the customer emails
        $money = fn ($v) => number_format((float) $v, fmod((float) $v, 1) ? 2 : 0, $fr ? ',' : '.', $fr ? ' ' : ',');
        // WhatsApp to the customer, with a ready greeting from the store (companies here reach
        // customers by WhatsApp first; the phone was plain text)
        $storeId = $reservation->onlinestore_id ?: optional($reservation->listing)->onlinestore_id;
        $storeName = $storeId ? optional(\App\Models\Onlinestore::withoutGlobalScopes()->find($storeId))->name : null;
        $waDigits = preg_replace('/\D+/', '', (string) $reservation->phone);
        $waText = $fr
            ? 'Bonjour ' . (\App\Support\PersonName::display($reservation->first_name) ?: '') . ', ici ' . ($storeName ? $storeName . ' (RENTS.ma)' : 'RENTS.ma') . ' au sujet de votre réservation n°' . $reservation->id . ' : ' . ($reservation->listing->title ?? '') . '.'
            : 'Hello ' . (\App\Support\PersonName::display($reservation->first_name) ?: '') . ', this is ' . ($storeName ? $storeName . ' (RENTS.ma)' : 'RENTS.ma') . ' about your booking #' . $reservation->id . ': ' . ($reservation->listing->title ?? '') . '.';
        $waLink = strlen($waDigits) >= 8 ? 'https://wa.me/' . $waDigits . '?text=' . rawurlencode($waText) : null;
        $toCollect = max(0, (float) ($reservation->total ?? 0) - (float) ($reservation->total_paid ?? 0));
    @endphp
    <div class="container">
        <div class="header">
            <h1>RENTS</h1>
        </div>
        <div class="content">
            <span class="badge-new">{{ $tr('New Reservation', 'Nouvelle réservation') }}</span>
            <h2>{{ $tr('You got a new booking! 🎉', 'Vous avez une nouvelle réservation ! 🎉') }}</h2>
            <p>{{ $tr('Hello,', 'Bonjour,') }}</p>
            <p>{{ $tr('A customer has just booked your listing:', 'Un client vient de réserver votre annonce :') }} <strong>{{ $reservation->listing->title ?? $tr('Your listing', 'Votre annonce') }}</strong>.</p>

            <div class="details-box">
                <div class="details-row">
                    <span class="label">{{ $tr('Reservation ID:', 'N° de réservation :') }}</span>
                    <span class="value">#{{ $reservation->id }}</span>
                </div>
                <div class="details-row">
                    <span class="label">{{ $tr('Customer name:', 'Nom du client :') }}</span>
                    <span class="value">{{ \App\Support\PersonName::display($reservation->name) ?? $tr('Customer', 'Client') }}</span>
                </div>
                <div class="details-row">
                    <span class="label">{{ $tr('Phone / WhatsApp:', 'Téléphone / WhatsApp :') }}</span>
                    <span class="value">{{ $reservation->phone ?? $tr('N/A', 'Non renseigné') }}</span>
                </div>
                @php($oneDate = optional($reservation->listing)->isPerBooking())
                <div class="details-row">
                    <span class="label">{{ $oneDate ? $tr('Date:', 'Date :') : $tr('Start Date:', 'Début :') }}</span>
                    <span class="value">{{ $date($reservation->reservationstart) }}</span>
                </div>
                @unless($oneDate)
                <div class="details-row">
                    <span class="label">{{ $tr('End Date:', 'Fin :') }}</span>
                    <span class="value">{{ $date($reservation->reservationsend) }}</span>
                </div>
                @endunless
                {{-- Number of people: always on site; rentals are booked as 1, so only when more --}}
                @if((int) $reservation->persons > ($onSite ? 0 : 1))
                <div class="details-row">
                    <span class="label">{{ $tr('Persons:', 'Personnes :') }}</span>
                    <span class="value">{{ $reservation->persons }}</span>
                </div>
                @endif
                @if(!empty($reservation->address))
                <div class="details-row">
                    <span class="label">{{ $tr('Accommodation / address:', 'Hébergement / adresse :') }}</span>
                    <span class="value">{{ $reservation->address }}{{ $reservation->city ? ', ' . $reservation->city : '' }}</span>
                </div>
                @endif
                @if(!empty($reservation->nationality))
                <div class="details-row">
                    <span class="label">{{ $tr('Nationality:', 'Nationalité :') }}</span>
                    {{-- Country name instead of the code ("FR" -> "France"); the code if PHP has no intl --}}
                    <span class="value">{{ (class_exists('Locale') && preg_match('/^[A-Za-z]{2}$/', (string) $reservation->nationality)) ? (\Locale::getDisplayRegion('-' . strtoupper($reservation->nationality), $fr ? 'fr' : 'en') ?: $reservation->nationality) : $reservation->nationality }}</span>
                </div>
                @endif
                @if(isset($reservation->total))
                <div class="details-row">
                    <span class="label">{{ $tr('Total Amount:', 'Montant total :') }}</span>
                    <span class="value" style="white-space:nowrap;">{{ $money($reservation->total) }} MAD</span>
                </div>
                <div class="details-row">
                    <span class="label">{{ $onSite ? $tr('To collect on site:', 'À encaisser sur place :') : $tr('To collect at pickup:', 'À encaisser à la prise en charge :') }}</span>
                    <span class="value" style="color:#b45309; white-space:nowrap;">{{ $money($toCollect) }} MAD</span>
                </div>
                @endif
            </div>

            <p>{{ $onSite ? $tr('Please review the booking and contact the customer to confirm the time and meeting point.', 'Vérifiez la réservation et contactez le client pour confirmer l\'heure et le lieu de rendez-vous.') : $tr('Please review the booking and get in touch with the customer if coordination for vehicle pickup is required.', 'Vérifiez la réservation et contactez le client si la prise en charge doit être organisée.') }}</p>

            <div class="btn-wrapper">
                @if($waLink)
                <a href="{{ $waLink }}" class="btn" style="background-color:#25D366; margin: 0 6px 10px;">{{ $tr('Message on WhatsApp', 'Écrire sur WhatsApp') }}</a>
                @endif
                <a href="https://accounts.rents.ma/reservation/detail-reservation/{{ $reservation->id }}" class="btn" style="margin: 0 6px 10px;">{{ $tr('Manage Booking', 'Gérer la réservation') }}</a>
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} RENTS.ma. {{ $tr('All rights reserved.', 'Tous droits réservés.') }}</p>
        </div>
    </div>
</body>
</html>
