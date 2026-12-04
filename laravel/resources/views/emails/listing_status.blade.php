<!DOCTYPE html>
<html lang="{{ ($lang ?? 'en') === 'fr' ? 'fr' : 'en' }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ ($lang ?? 'en') === 'fr' ? 'Statut de votre annonce' : 'Listing Status Update' }}</title>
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
        .badge-approved {
            display: inline-block;
            background-color: #dcfce7;
            color: #15803d;
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: bold;
            margin-bottom: 20px;
        }
        .badge-rejected {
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
        .reason-box {
            background-color: #fef2f2;
            border-left: 4px solid #dc2626;
            border-radius: 0 8px 8px 0;
            padding: 16px 20px;
            margin: 20px 0;
            color: #991b1b;
            font-size: 14px;
            line-height: 1.5;
        }
        .btn-wrapper {
            text-align: center;
            margin: 30px 0 10px;
        }
        .btn-blue {
            background-color: #2563eb;
            color: #ffffff !important;
            padding: 12px 28px;
            text-decoration: none;
            font-weight: bold;
            border-radius: 8px;
            display: inline-block;
            font-size: 15px;
        }
        .btn-dark {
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
        $date = fn ($v) => $fr ? \App\Support\BookingTime::format($v, 'j F Y', ' · H:i', 'fr') : \App\Support\BookingTime::format($v);
        // "300 MAD", cents only when there are some: same as the portal and the customer emails
        $money = fn ($v) => number_format((float) $v, fmod((float) $v, 1) ? 2 : 0, $fr ? ',' : '.', $fr ? ' ' : ',');
    @endphp
    <div class="container">
        <div class="header">
            <h1>RENTS</h1>
        </div>
        <div class="content">
            @if($status === 'active')
                <span class="badge-approved">✓ {{ $tr('Listing Approved', 'Annonce approuvée') }}</span>
                <h2>{{ $tr('Your listing is now live! 🚀', 'Votre annonce est en ligne ! 🚀') }}</h2>
                <p>{{ $tr('Hello Host,', 'Bonjour,') }}</p>
                <p>{{ $tr('Great news! Your listing', 'Bonne nouvelle ! Votre annonce') }} <strong>{{ $fr ? '« ' : '"' }}{{ $listing->title ?? $tr('Rental Item', 'Votre annonce') }}{{ $fr ? ' »' : '"' }}</strong> {{ $tr('has passed admin review and is now published on', 'a été validée et est maintenant publiée sur') }} <strong>RENTS.ma</strong>.</p>
            @else
                <span class="badge-rejected">⚠️ {{ $tr('Action Required', 'Action requise') }}</span>
                <h2>{{ $tr('Updates needed for your listing', 'Modifications nécessaires pour votre annonce') }}</h2>
                <p>{{ $tr('Hello Host,', 'Bonjour,') }}</p>
                <p>{{ $tr('Our moderation team reviewed your listing', 'Notre équipe a examiné votre annonce') }} <strong>{{ $fr ? '« ' : '"' }}{{ $listing->title ?? $tr('Rental Item', 'Votre annonce') }}{{ $fr ? ' »' : '"' }}</strong>{{ $tr(', but we need a few updates before it can go live.', ', mais quelques modifications sont nécessaires avant sa mise en ligne.') }}</p>

                @if(!empty($reason))
                    <div class="reason-box">
                        <strong>{{ $tr('Reason from Review Team:', 'Motif de notre équipe :') }}</strong><br>
                        {{ $reason }}
                    </div>
                @endif
            @endif

            <div class="details-box">
                <div class="details-row">
                    <span class="label">{{ $tr('Listing Title:', 'Titre :') }}</span>
                    <span class="value">{{ $listing->title ?? $tr('Rental Listing', 'Votre annonce') }}</span>
                </div>
                <div class="details-row">
                    <span class="label">{{ $tr('Category:', 'Catégorie :') }}</span>
                    <span class="value">{{ $fr ? ([
                        'motorcycles' => 'Scooters et motos', 'scooters' => 'Scooters', 'cars' => 'Voitures',
                        'surf' => 'Surf', 'bicycles' => 'Vélos', 'airport-taxis' => 'Taxis aéroport',
                        'transportation' => 'Transport', 'boats' => 'Bateaux', 'villas' => 'Villas',
                        'apartments' => 'Appartements', 'riads' => 'Riads', 'caravans' => 'Camping-cars',
                        'activities' => 'Activités', 'services' => 'Services', 'tours' => 'Excursions',
                        'excursions' => 'Excursions',
                    ][$listing->category] ?? ucfirst($listing->category ?? 'Général')) : ucfirst($listing->category ?? 'General') }}</span>
                </div>
                @if(isset($listing->price))
                <div class="details-row">
                    <span class="label">{{ $tr('Price per day:', 'Prix par jour :') }}</span>
                    <span class="value">{{ $money($listing->price) }} MAD</span>
                </div>
                @endif
            </div>

            <div class="btn-wrapper">
                @if($status === 'active')
                    {{-- The button promised the public page but opened the portal list. Same address rule
                         as the site's listing cards (listingPath in next/src/utils/listing-seo.js). --}}
                    @php
                        $citySlug = strtolower(preg_replace('/\s+/', '-', trim((string) $listing->city)));
                        // Excursions and jobs have no public page (as in ReviewRequestMail::reviewUrl).
                        $publicUrl = ($listing->url && $citySlug && $listing->category && !in_array($listing->category, ['excursions', 'jobs'], true))
                            ? 'https://rents.ma/' . ($fr ? 'fr' : 'en') . '/' . (in_array($listing->category, ['services', 'tours', 'activities'], true)
                                ? "{$listing->category}/{$citySlug}/{$listing->url}"
                                : "{$citySlug}/{$listing->category}/{$listing->url}")
                            : null;
                    @endphp
                    @if($publicUrl)
                        <a href="{{ $publicUrl }}" class="btn-blue">{{ $tr('View Public Listing', 'Voir l\'annonce en ligne') }}</a>
                        <p style="margin:14px 0 0; font-size:13px;"><a href="https://accounts.rents.ma/listing/all" style="color:#2563eb;">{{ $tr('Manage my listings', 'Gérer mes annonces') }}</a></p>
                    @else
                        <a href="https://accounts.rents.ma/listing/all" class="btn-blue">{{ $tr('View my listings', 'Voir mes annonces') }}</a>
                    @endif
                @else
                    <a href="https://accounts.rents.ma/listing/all" class="btn-dark">{{ $tr('Edit & Resubmit Listing', 'Modifier et renvoyer l\'annonce') }}</a>
                @endif
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} RENTS.ma. {{ $tr('All rights reserved.', 'Tous droits réservés.') }}</p>
        </div>
    </div>
</body>
</html>
