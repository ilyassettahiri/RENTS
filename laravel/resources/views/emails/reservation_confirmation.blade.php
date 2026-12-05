<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ ($lang ?? 'en') === 'fr' ? 'Confirmation de réservation' : 'Booking Confirmation' }}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #F8FAFC;
            color: #0F172A;
            margin: 0;
            padding: 0;
        }
        .container {
            max-width: 600px;
            margin: 20px auto;
            background: #FFFFFF;
            border-radius: 12px;
            border: 1px solid #E2E8F0;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }
        .header {
            background-color: #1e90ff;
            color: #FFFFFF;
            padding: 24px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 22px;
            font-weight: 600;
        }
        .content {
            padding: 28px;
        }
        .notice-box {
            background-color: #F0F9FF;
            border-left: 4px solid #0284C7;
            padding: 16px;
            border-radius: 6px;
            margin-bottom: 24px;
        }
        .notice-box p {
            margin: 0;
            color: #0369A1;
            font-size: 14px;
            line-height: 1.5;
        }
        .details-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 24px;
        }
        .details-table td {
            padding: 10px 0;
            border-bottom: 1px solid #F1F5F9;
            font-size: 14px;
        }
        .details-table td.label {
            color: #64748B;
            width: 40%;
        }
        .details-table td.value {
            font-weight: 600;
            color: #0F172A;
            text-align: right;
        }
        .footer {
            background-color: #F8FAFC;
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #94A3B8;
            border-top: 1px solid #E2E8F0;
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            @php
                // The rental shop and its contact (the email had none: "we will contact you"
                // with no way to reach anyone), and the customer's booking page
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
                $fr = ($lang ?? 'en') === 'fr';
                $tr = fn ($en, $frText) => $fr ? $frText : $en;
                // Activities, tours and services: a meeting point and a start, not a pickup
                $onSite = \App\Support\BookingKind::onSite(optional($listing)->category);
                $paymentLabels = $fr
                    ? ['ondelivery' => $onSite ? 'Paiement au prestataire, sur place' : 'Paiement au loueur, à la prise en charge', 'bank_transfer' => 'Virement bancaire', 'creditcard' => 'Carte', 'cmi' => 'Carte (CMI)']
                    : ['ondelivery' => $onSite ? 'Pay the provider on site' : 'Pay the company at pickup', 'bank_transfer' => 'Bank transfer', 'creditcard' => 'Card', 'cmi' => 'Card (CMI)'];
                $dateFmt = fn ($v) => $fr ? \App\Support\BookingTime::format($v, 'j F Y', ' · H:i', 'fr') : \App\Support\BookingTime::format($v);
            @endphp
            <h1>{{ $tr('Booking Confirmed!', 'Réservation confirmée !') }}</h1>
        </div>

        <!-- Content -->
        <div class="content">
            <p>{{ $tr('Hello', 'Bonjour') }} <strong>{{ \Illuminate\Support\Str::ucfirst((string) $reservation->first_name) }}</strong>,</p>
            <p>{!! $tr('Thank you for your reservation with <strong>RENTS.ma</strong>. Your booking has been successfully recorded.', 'Merci pour votre réservation sur <strong>RENTS.ma</strong>. Elle a bien été enregistrée.') !!}</p>

            <!-- WhatsApp / Contact Info Box -->
            <div class="notice-box">
                @if($fr)
                <p>📲 <strong>Et maintenant&nbsp;:</strong> {{ $shopName ?: ($onSite ? 'Le prestataire' : 'Le loueur') }} vous contactera très vite par <strong>WhatsApp</strong> ou <strong>e-mail</strong> pour confirmer l'heure et le lieu {{ $onSite ? 'de rendez-vous' : 'de prise en charge' }}.</p>
                @else
                <p>📲 <strong>Next Steps:</strong> {{ $shopName ?: ($onSite ? 'The provider' : 'The rental company') }} will contact you shortly via <strong>WhatsApp</strong> or <strong>Email</strong> to confirm {{ $onSite ? 'the exact time and meeting point' : 'your exact pickup time and details' }}.</p>
                @endif
            </div>

            @if($shopPhone)
            <h3 style="font-size: 16px; margin-bottom: 12px; color: #0F172A;">{{ $onSite ? $tr('Your provider', 'Votre prestataire') : $tr('Your rental company', 'Votre loueur') }}</h3>
            <table class="details-table">
                <tr>
                    <td class="label">{{ $onSite ? $tr('Provider', 'Prestataire') : $tr('Company', 'Loueur') }}</td>
                    <td class="value">{{ $shopName }}</td>
                </tr>
                <tr>
                    <td class="label">{{ $tr('Phone', 'Téléphone') }}</td>
                    <td class="value"><a href="tel:{{ preg_replace('/\s/', '', $shopPhone) }}" style="color:#0284C7;">{{ $shopPhone }}</a></td>
                </tr>
                @if($pickup)
                <tr>
                    <td class="label">{{ $onSite ? $tr('Meeting point', 'Rendez-vous') : $tr('Pickup', 'Prise en charge') }}</td>
                    <td class="value"><a href="https://www.google.com/maps/search/?api=1&query={{ urlencode($pickup) }}" style="color:#0284C7;">{{ $pickup }}</a></td>
                </tr>
                @endif
            </table>
            <p style="text-align:center; margin: 0 0 24px;">
                <a href="https://wa.me/{{ $waDigits }}?text={{ rawurlencode($fr ? 'Bonjour, j\'ai réservé « ' . ($listing->title ?? 'votre annonce') . ' » sur RENTS.ma (réservation n°' . $reservation->id . ').' : 'Hello, I booked "' . ($listing->title ?? 'your listing') . '" on RENTS.ma (booking #' . $reservation->id . ').') }}"
                   style="display:inline-block; background:#25D366; color:#ffffff; padding:12px 24px; border-radius:8px; text-decoration:none; font-weight:bold;">{{ $tr('Message on WhatsApp', 'Écrire sur WhatsApp') }}</a>
            </p>
            @endif

            <!-- Booking Summary -->
            <h3 style="font-size: 16px; margin-bottom: 12px; color: #0F172A;">{{ $tr('Reservation Summary', 'Récapitulatif') }}</h3>
            <table class="details-table">
                <tr>
                    <td class="label">{{ $tr('Booking ID', 'N° de réservation') }}</td>
                    <td class="value">#{{ $reservation->id }}</td>
                </tr>
                <tr>
                    <td class="label">{{ $onSite ? $tr('Booked', 'Prestation') : $tr('Rental', 'Location') }}</td>
                    <td class="value">{{ $listing->title ?? $listing->name ?? 'Listing' }}</td>
                </tr>
                @php($oneDate = $listing && method_exists($listing, 'isPerBooking') && $listing->isPerBooking())
                <tr>
                    <td class="label">{{ $oneDate ? $tr('Date', 'Date') : $tr('Start Date', 'Début') }}</td>
                    <td class="value">{{ $dateFmt($reservation->reservationstart) }}</td>
                </tr>
                {{-- One-date bookings (transfers, rides) are stored as date -> next day: no end date --}}
                @unless($oneDate)
                <tr>
                    <td class="label">{{ $tr('End Date', 'Fin') }}</td>
                    <td class="value">{{ $dateFmt($reservation->reservationsend) }}</td>
                </tr>
                @endunless
                {{-- Number of people (always on site; rentals are sent as 1, so only when more) --}}
                @if((int) $reservation->persons > ($onSite ? 0 : 1))
                <tr>
                    <td class="label">{{ $tr('People', 'Personnes') }}</td>
                    <td class="value">{{ (int) $reservation->persons }}</td>
                </tr>
                @endif
                <tr>
                    <td class="label">{{ $tr('Payment Method', 'Paiement') }}</td>
                    <td class="value">{{ $paymentLabels[$reservation->payment_method] ?? $reservation->payment_method }}</td>
                </tr>
                <tr>
                    <td class="label">{{ $tr('Total Amount', 'Montant total') }}</td>
                    <td class="value" style="color: #0284C7; font-size: 16px;">{{ number_format((float) $reservation->total, fmod((float) $reservation->total, 1) ? 2 : 0, $fr ? ',' : '.', $fr ? ' ' : ',') }} MAD</td>
                </tr>
            </table>

            <!-- Reassurance: how cancelling works -->
            <p style="font-size: 14px; color: #0F5132; background: #ECFDF3; border: 1px solid #B7EBC9; border-radius: 8px; padding: 10px 14px; margin: 0 0 16px;">✅ {{ $onSite
                ? $tr('Free cancellation up to 24 hours before the start, from your booking page. Nothing to pay online: you pay the provider on site.', "Annulation gratuite jusqu'à 24 heures avant le début, depuis la page de votre réservation. Rien à payer en ligne : vous payez le prestataire sur place.")
                : $tr('Free cancellation up to 24 hours before pickup, from your booking page. Nothing to pay online: you pay the company at pickup.', "Annulation gratuite jusqu'à 24 heures avant la prise en charge, depuis la page de votre réservation. Rien à payer en ligne : vous payez le loueur à la prise en charge.") }}</p>

            <p style="text-align:center; margin: 8px 0 20px;">
                <a href="https://rents.ma/{{ $fr ? 'fr' : 'en' }}/dashboard/reservation-detail/{{ $reservation->id }}"
                   style="display:inline-block; background:#0284C7; color:#ffffff; padding:12px 24px; border-radius:8px; text-decoration:none; font-weight:bold;">{{ $tr('View my booking', 'Voir ma réservation') }}</a>
            </p>
            <p style="font-size: 13px; color: #64748B; text-align:center;">{{ $tr('To open your booking, sign in with this email. First time? Use “Forgot password?” to set your password.', 'Pour ouvrir votre réservation, connectez-vous avec cet e-mail. Première fois ? Utilisez « Mot de passe oublié ? » pour créer votre mot de passe.') }}</p>
        </div>

        <!-- Footer -->
        <div class="footer">
            &copy; {{ date('Y') }} RENTS.ma. {{ $tr('All rights reserved.', 'Tous droits réservés.') }}
        </div>
    </div>
</body>
</html>
