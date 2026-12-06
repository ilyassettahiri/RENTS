<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ ($lang ?? 'en') === 'fr' ? 'Rappel de réservation' : 'Booking Reminder' }}</title>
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
        .badge-upcoming {
            display: inline-block;
            background-color: #eff6ff;
            color: #2563eb;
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
        .checklist {
            background-color: #fffbe2;
            border-left: 4px solid #eab308;
            padding: 15px;
            border-radius: 6px;
            margin: 20px 0;
        }
        .checklist h4 {
            margin: 0 0 8px;
            color: #854d0e;
        }
        .checklist ul {
            margin: 0;
            padding-left: 20px;
            color: #713f12;
            font-size: 13px;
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
            $money = fn ($v) => number_format((float) $v, fmod((float) $v, 1) ? 2 : 0, $fr ? ',' : '.', $fr ? ' ' : ',');
            $dateFmt = fn ($v) => $fr ? \App\Support\BookingTime::format($v, 'j F Y', ' · H:i', 'fr') : \App\Support\BookingTime::format($v);
            // the rental shop: the reminder said "contact your host" without any contact
            $listing = $reservation->listing;
            $shopUser = optional($listing)->user;
            $shop = optional($shopUser)->onlinestore;
            $shopName = optional($shop)->name ?: optional($shopUser)->name;
            $shopPhone = optional($shop)->phone ?: optional($shopUser)->phone_number;
            $waDigits = preg_replace('/\D/', '', (string) $shopPhone);
            if (str_starts_with($waDigits, '00')) { $waDigits = substr($waDigits, 2); }
            elseif (preg_match('/^0\d{9}$/', $waDigits)) { $waDigits = '212' . substr($waDigits, 1); }
            $street = trim((string) (optional($listing)->address ?: optional($shop)->address));
            $city = ucfirst(trim((string) (optional($listing)->city ?: optional($shop)->city)));
            $pickup = ($city && stripos($street, $city) === false) ? trim("{$street}, {$city}", ', ') : $street;
            $due = max(0, (float) $reservation->total - (float) $reservation->total_paid);
            // Activities, tours and services: a start and a meeting point, not a pickup
            $onSite = \App\Support\BookingKind::onSite(optional($listing)->category);
        @endphp
        <div class="content">
            <span class="badge-upcoming">{{ $onSite ? $tr('Tomorrow', 'Demain') : $tr('Pickup Tomorrow', 'Prise en charge demain') }}</span>
            <h2>{{ $onSite ? $tr('See you tomorrow! 📍', 'À demain ! 📍') : $tr('Get ready for your rental! 🔑', 'Préparez votre location ! 🔑') }}</h2>
            <p>{{ $tr('Hello', 'Bonjour') }} {{ \Illuminate\Support\Str::ucfirst((string) ($reservation->first_name ?: ($reservation->name ?: ''))) }},</p>
            <p>{!! $tr('This is a quick reminder that your booking for <strong>' . e($listing->title ?? 'your rental') . '</strong> starts tomorrow.', 'Petit rappel : votre réservation <strong>' . e($listing->title ?? 'votre location') . '</strong> commence demain.') !!}</p>

            <div class="details-box">
                <div class="details-row">
                    <span class="label">{{ $tr('Reservation ID:', 'N° de réservation :') }}</span>
                    <span class="value">#{{ $reservation->id }}</span>
                </div>
                <div class="details-row">
                    <span class="label">{{ $onSite ? $tr('Date:', 'Date :') : $tr('Pickup Date:', 'Prise en charge :') }}</span>
                    <span class="value">{{ $dateFmt($reservation->reservationstart) }}</span>
                </div>
                @unless(optional($reservation->listing)->isPerBooking())
                <div class="details-row">
                    <span class="label">{{ $onSite ? $tr('End:', 'Fin :') : $tr('Return Date:', 'Retour :') }}</span>
                    <span class="value">{{ $dateFmt($reservation->reservationsend) }}</span>
                </div>
                @endunless
                {{-- Number of people (always on site; rentals are sent as 1, so only when more) --}}
                @if((int) $reservation->persons > ($onSite ? 0 : 1))
                <div class="details-row">
                    <span class="label">{{ $tr('People:', 'Personnes :') }}</span>
                    <span class="value">{{ (int) $reservation->persons }}</span>
                </div>
                @endif
                @if($due > 0)
                <div class="details-row">
                    <span class="label">{{ $onSite ? $tr('To pay on site:', 'À payer sur place :') : $tr('To pay at pickup:', 'À payer sur place :') }}</span>
                    <span class="value">{{ $money($due) }} MAD</span>
                </div>
                @endif
                @if($pickup)
                <div class="details-row">
                    <span class="label">{{ $onSite ? $tr('Meeting point:', 'Rendez-vous :') : $tr('Pickup place:', 'Lieu :') }}</span>
                    <span class="value"><a href="https://www.google.com/maps/search/?api=1&query={{ urlencode($pickup) }}" style="color:#2563eb;">{{ $pickup }}</a></span>
                </div>
                @endif
            </div>

            <div class="checklist">
                <h4>📋 {{ $onSite ? $tr('Checklist:', 'À prévoir :') : $tr('Pickup Checklist:', 'À prévoir :') }}</h4>
                @php
                    // By what was booked (2026-12-03): everyone was told to bring a driving licence
                    // and check the fuel, also for surf boards, luggage storage or an airport taxi.
                    $kind = strtolower((string) optional($listing)->category);
                    $checklist = match (true) {
                        in_array($kind, ['cars', 'motorcycles', 'scooters'], true) => [
                            $tr("Bring your driving licence and an ID card or passport.", "Apportez votre permis de conduire et une pièce d'identité ou un passeport."),
                            $tr('Check the vehicle with the company before you leave (scratches, fuel level) and take a few photos.', 'Vérifiez le véhicule avec le loueur avant de partir (rayures, niveau de carburant) et prenez quelques photos.'),
                        ],
                        $kind === 'airport-taxis' => [
                            $tr('Send your flight number and arrival time to the company, so the driver can follow delays.', "Envoyez votre numéro de vol et votre heure d'arrivée au prestataire, pour que le chauffeur suive les retards."),
                            $tr('Keep your phone on when you land: the driver may call or message you on WhatsApp.', "Gardez votre téléphone allumé à l'atterrissage : le chauffeur peut vous appeler ou vous écrire sur WhatsApp."),
                        ],
                        in_array($kind, ['activities', 'tours', 'excursions'], true) => [
                            $tr('Arrive a few minutes before the agreed time, with an ID card or passport.', "Arrivez quelques minutes avant l'heure convenue, avec une pièce d'identité ou un passeport."),
                            $tr('Ask the company what to wear or bring if you are not sure.', 'Demandez au prestataire quoi porter ou apporter en cas de doute.'),
                        ],
                        default => [
                            $tr('Bring an ID card or passport.', "Apportez une pièce d'identité ou un passeport."),
                            $tr('Check your rental with the company before you leave.', 'Vérifiez votre location avec le loueur avant de partir.'),
                        ],
                    };
                    if (($due ?? 1) > 0) $checklist[] = $tr('Prepare the payment due (cash or as agreed with the company).', ($onSite ? 'Prévoyez le paiement (en espèces ou comme convenu avec le prestataire).' : 'Prévoyez le paiement (en espèces ou comme convenu avec le loueur).'));
                @endphp
                <ul>
                    @foreach ($checklist as $item)
                    <li>{{ $item }}</li>
                    @endforeach
                </ul>
            </div>

            @if($shopPhone)
            <p>{{ $tr('Questions about the time or the place? Contact', 'Une question sur l\'heure ou le lieu ? Contactez') }} <strong>{{ $shopName }}</strong>{{ $fr ? ' :' : ':' }} <a href="tel:{{ preg_replace('/\s/', '', $shopPhone) }}" style="color:#2563eb;">{{ $shopPhone }}</a></p>
            <div class="btn-wrapper">
                <a href="https://wa.me/{{ $waDigits }}?text={{ rawurlencode($fr ? 'Bonjour, ma réservation n°' . $reservation->id . ' sur RENTS.ma commence demain.' : 'Hello, my RENTS.ma booking #' . $reservation->id . ' starts tomorrow.') }}" class="btn" style="background-color:#25D366;">{{ $tr('Message on WhatsApp', 'Écrire sur WhatsApp') }}</a>
            </div>
            @endif

            <div class="btn-wrapper">
                <a href="https://rents.ma/{{ $fr ? 'fr' : 'en' }}/dashboard/reservation-detail/{{ $reservation->id }}" class="btn">{{ $tr('View Booking Details', 'Voir ma réservation') }}</a>
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} RENTS.ma. {{ ($lang ?? 'en') === 'fr' ? 'Tous droits réservés.' : 'All rights reserved.' }}</p>
        </div>
    </div>
</body>
</html>
