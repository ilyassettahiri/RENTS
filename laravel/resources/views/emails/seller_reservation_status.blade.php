<!DOCTYPE html>
<html lang="{{ ($lang ?? 'en') === 'fr' ? 'fr' : 'en' }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ ($lang ?? 'en') === 'fr' ? 'Mise à jour de la réservation' : 'Reservation Status Update' }}</title>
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
        .badge {
            display: inline-block;
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: bold;
            margin-bottom: 20px;
            text-transform: uppercase;
        }
        .badge-active { background-color: #dcfce7; color: #15803d; }
        .badge-ending_today { background-color: #fef9c3; color: #a16207; }
        .badge-completed { background-color: #e0f2fe; color: #0369a1; }
        .badge-overdue { background-color: #fee2e2; color: #b91c1c; }
        .badge-default { background-color: #f1f5f9; color: #475569; }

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
        $date = fn ($v) => $fr ? \App\Support\BookingTime::format($v, 'j F Y', ' · H:i', 'fr') : \App\Support\BookingTime::format($v);
        // "300 MAD", cents only when there are some: same as the portal and the customer emails
        $money = fn ($v) => number_format((float) $v, fmod((float) $v, 1) ? 2 : 0, $fr ? ',' : '.', $fr ? ' ' : ',');
    @endphp
    <div class="container">
        <div class="header">
            <h1>RENTS</h1>
        </div>
        <div class="content">
            <span class="badge badge-{{ $status }}">
                {{ $fr ? (['active' => 'en cours', 'ending_today' => 'retour aujourd\'hui', 'overdue' => 'en retard', 'completed' => 'terminée', 'upcoming' => 'à venir'][$status] ?? str_replace('_', ' ', $status)) : str_replace('_', ' ', $status) }}
            </span>

            @if($status === 'active')
                <h2>{{ $tr('Rental Started! 🛵', 'Location commencée ! 🛵') }}</h2>
                <p>{{ $tr('Hello Host,', 'Bonjour,') }}</p>
                <p>{{ $tr('Booking', 'La réservation') }} <strong>{{ $tr('#', 'n°') }}{{ $reservation->id }}</strong> {{ $tr('for', 'pour') }} <strong>{{ $reservation->listing->title ?? $tr('your vehicle', 'votre location') }}</strong> {{ $tr('is now marked as', 'est maintenant') }} <strong>{{ $tr('Active', 'en cours') }}</strong>. {{ $tr('The customer has picked up the vehicle.', 'Le client a récupéré la location.') }}</p>

            @elseif($status === 'ending_today')
                <h2>{{ $tr('Return Scheduled Today ⌛', 'Retour prévu aujourd\'hui ⌛') }}</h2>
                <p>{{ $tr('Hello Host,', 'Bonjour,') }}</p>
                <p>{{ $tr('Reminder: Booking', 'Rappel : la réservation') }} <strong>{{ $tr('#', 'n°') }}{{ $reservation->id }}</strong> {{ $tr('for', 'pour') }} <strong>{{ $reservation->listing->title ?? $tr('your vehicle', 'votre location') }}</strong> {{ $tr('is scheduled to end today. Please inspect the vehicle upon return.', 'se termine aujourd\'hui. Pensez à vérifier la location à son retour.') }}</p>

            @elseif($status === 'overdue')
                <h2>{{ $tr('Vehicle Not Returned ⚠️', 'Location non rendue ⚠️') }}</h2>
                <p>{{ $tr('Hello Host,', 'Bonjour,') }}</p>
                <p>{{ $tr('Booking', 'La réservation') }} <strong>{{ $tr('#', 'n°') }}{{ $reservation->id }}</strong> {{ $tr('for', 'pour') }} <strong>{{ $reservation->listing->title ?? $tr('your vehicle', 'votre location') }}</strong> {{ $tr('was due back on', 'devait être rendue le') }} <strong>{{ \App\Support\BookingTime::format($reservation->reservationsend, 'd/m/Y', ' H:i') }}</strong> {{ $tr('and is not marked as returned.', 'et n\'est pas marquée comme rendue.') }}</p>
                <p>{{ $tr('Please contact the customer', 'Contactez le client') }}{{ $reservation->phone ? ' (' . $reservation->phone . ')' : '' }}. {{ $tr('When the vehicle is back, open the booking in your dashboard and tap', 'Quand la location est rendue, ouvrez la réservation dans votre tableau de bord et appuyez sur') }} <strong>{{ $tr('Complete', 'Terminer') }}</strong>. {{ $tr('If you agreed on an extension, edit the booking\'s return date instead.', 'Si vous avez convenu d\'une prolongation, modifiez plutôt la date de retour de la réservation.') }}</p>
                <p><a href="https://accounts.rents.ma/reservation/detail-reservation/{{ $reservation->id }}">{{ $tr('Open booking #', 'Ouvrir la réservation n°') }}{{ $reservation->id }}</a></p>

            @elseif($status === 'completed')
                <h2>{{ $tr('Rental Completed 🎉', 'Location terminée 🎉') }}</h2>
                <p>{{ $tr('Hello Host,', 'Bonjour,') }}</p>
                <p>{{ $tr('Booking', 'La réservation') }} <strong>{{ $tr('#', 'n°') }}{{ $reservation->id }}</strong> {{ $tr('is successfully completed! Thank you for hosting on RENTS.ma.', 'est terminée ! Merci de proposer vos locations sur RENTS.ma.') }}</p>

            @else
                <h2>{{ $tr('Booking Status Updated', 'Statut de la réservation mis à jour') }}</h2>
                <p>{{ $tr('Hello Host,', 'Bonjour,') }}</p>
                <p>{{ $tr('The status for booking', 'Le statut de la réservation') }} <strong>{{ $tr('#', 'n°') }}{{ $reservation->id }}</strong> {{ $tr('has been updated to', 'est maintenant') }} <strong>{{ $status }}</strong>.</p>
            @endif


            <div class="details-box">
                <div class="details-row">
                    <span class="label">{{ $tr('Customer Name:', 'Nom du client :') }}</span>
                    <span class="value">{{ \App\Support\PersonName::display($reservation->name) ?? $tr('Customer', 'Client') }}</span>
                </div>
                <div class="details-row">
                    <span class="label">{{ $tr('Customer Phone:', 'Téléphone du client :') }}</span>
                    <span class="value">{{ $reservation->phone ?? $tr('N/A', 'Non renseigné') }}</span>
                </div>
                <div class="details-row">
                    <span class="label">{{ $tr('Start Date:', 'Début :') }}</span>
                    <span class="value">{{ $date($reservation->reservationstart) }}</span>
                </div>
                <div class="details-row">
                    <span class="label">{{ $tr('End Date:', 'Fin :') }}</span>
                    <span class="value">{{ $date($reservation->reservationsend) }}</span>
                </div>
            </div>

            <div class="btn-wrapper">
                <a href="https://accounts.rents.ma/reservation/detail-reservation/{{ $reservation->id }}" class="btn">{{ $tr('Open booking #', 'Ouvrir la réservation n°') }}{{ $reservation->id }}</a>
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} RENTS.ma. {{ $tr('All rights reserved.', 'Tous droits réservés.') }}</p>
        </div>
    </div>
</body>
</html>
