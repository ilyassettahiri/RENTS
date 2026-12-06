<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ ($lang ?? 'en') === 'fr' ? 'Bienvenue sur RENTS.ma' : 'Welcome to RENTS.ma' }}</title>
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
            letter-spacing: 0.5px;
        }
        .header h1 span {
            color: #2563eb;
        }
        .content {
            padding: 35px 30px;
        }
        .content h2 {
            font-size: 20px;
            margin-top: 0;
            color: #0f172a;
        }
        .content p {
            font-size: 15px;
            line-height: 1.6;
            color: #4b5563;
        }
        .features {
            margin: 25px 0;
            padding: 20px;
            background-color: #f8fafc;
            border-radius: 8px;
            border-left: 4px solid #2563eb;
        }
        .features ul {
            margin: 0;
            padding-left: 20px;
        }
        .features li {
            font-size: 14px;
            color: #374151;
            margin-bottom: 8px;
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
            $site = 'https://rents.ma/' . ($fr ? 'fr' : 'en');
        @endphp
        <div class="content">
            <h2>{{ $tr('Welcome aboard', 'Bienvenue') }}, {{ \Illuminate\Support\Str::ucfirst((string) ($user->first_name ?: ($user->name ?: ''))) }}{{ $fr ? ' !' : '!' }} 👋</h2>
            <p>{!! $tr('Thank you for joining <strong>RENTS.ma</strong>, the rental marketplace for Morocco: scooters with surf racks, cars, surf gear and activities from verified local companies.', 'Merci de votre inscription sur <strong>RENTS.ma</strong>, la place de marché de la location au Maroc : scooters avec porte-planche, voitures, matériel de surf et activités, auprès de sociétés locales vérifiées.') !!}</p>

            <div class="features">
                <ul>
                    <li>🛵 {!! $tr('<strong>Book in a minute:</strong> choose your dates, nothing to pay online.', '<strong>Réservez en une minute :</strong> choisissez vos dates, rien à payer en ligne.') !!}</li>
                    <li>🚚 {!! $tr('<strong>Delivered to your stay:</strong> many companies bring your rental to your hotel or riad.', '<strong>Livré à votre hébergement :</strong> beaucoup de loueurs apportent votre location à votre hôtel ou riad.') !!}</li>
                    <li>💬 {!! $tr('<strong>Talk to the provider:</strong> by WhatsApp or phone, before and during your rental or activity.', '<strong>Échangez avec le prestataire :</strong> par WhatsApp ou par téléphone, avant et pendant votre location ou activité.') !!}</li>
                </ul>
            </div>

            <div class="btn-wrapper">
                <a href="{{ $site }}" class="btn">{{ $tr('Explore rentals and activities', 'Voir les locations et activités') }}</a>
            </div>
            <p style="text-align:center; font-size:13px;">
                <a href="{{ $site }}/dashboard/reservations">{{ $tr('My reservations', 'Mes réservations') }}</a> ·
                <a href="{{ $site }}/dashboard/wishlist">{{ $tr('My wishlist', 'Mes favoris') }}</a>
            </p>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} RENTS.ma. {{ ($lang ?? 'en') === 'fr' ? 'Tous droits réservés.' : 'All rights reserved.' }}</p>
            <p>{{ ($lang ?? 'en') === 'fr' ? 'La location au Maroc, simplement.' : 'Rentals in Morocco, made simple.' }}</p>
        </div>
    </div>
</body>
</html>
