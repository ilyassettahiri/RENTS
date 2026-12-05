<!DOCTYPE html>
<html lang="{{ ($lang ?? 'en') === 'fr' ? 'fr' : 'en' }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ ($lang ?? 'en') === 'fr' ? 'Nouvel avis reçu' : 'New Review Received' }}</title>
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
        .badge-review {
            display: inline-block;
            background-color: #fef9c3;
            color: #a16207;
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: bold;
            margin-bottom: 20px;
        }
        .stars {
            font-size: 22px;
            color: #f59e0b;
            margin-bottom: 10px;
        }
        .review-quote {
            background-color: #f8fafc;
            border-left: 4px solid #f59e0b;
            border-radius: 0 8px 8px 0;
            padding: 16px 20px;
            margin: 20px 0;
            font-style: italic;
            color: #334155;
            font-size: 15px;
            line-height: 1.5;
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
        $date = fn ($v) => $fr ? \App\Support\BookingTime::format($v, 'j F Y', ' · H:i', 'fr') : \App\Support\BookingTime::format($v);
        // "300 MAD", cents only when there are some: same as the portal and the customer emails
        $money = fn ($v) => number_format((float) $v, fmod((float) $v, 1) ? 2 : 0, $fr ? ',' : '.', $fr ? ' ' : ',');
    @endphp
    <div class="container">
        <div class="header">
            <h1>RENTS</h1>
        </div>
        <div class="content">
            <span class="badge-review">{{ $tr('New Customer Review', 'Nouvel avis client') }}</span>
            <h2>{{ $tr('You\'ve got new feedback! ⭐', 'Vous avez reçu un nouvel avis ! ⭐') }}</h2>
            <p>{{ $tr('Hello,', 'Bonjour,') }}</p>
            <p>{{ $tr('A customer has just left a review for your listing:', 'Un client vient de laisser un avis sur votre annonce :') }} <strong>{{ $review->listing->title ?? $tr('Your listing', 'Votre annonce') }}</strong>.</p>

            <div class="stars">
                @for ($i = 1; $i <= 5; $i++)
                    @if ($i <= ($review->rating ?? 5))
                        ★
                    @else
                        ☆
                    @endif
                @endfor
                <span style="font-size: 16px; color: #0f172a; font-weight: bold; margin-left: 6px;">
                    {{ number_format((float) ($review->rating ?? 5), 1) }} / 5
                </span>
            </div>

            @if(!empty($review->description))
                <div class="review-quote">
                    "{{ $review->description }}"
                </div>
            @endif

            <div class="details-box">
                <div class="details-row">
                    <span class="label">{{ $tr('Customer name:', 'Nom du client :') }}</span>
                    <span class="value">{{ \App\Support\PersonName::display($review->user->name ?? $review->author_name) ?? $tr('Verified customer', 'Client vérifié') }}</span>
                </div>
                <div class="details-row">
                    <span class="label">{{ $tr('Listing:', 'Annonce :') }}</span>
                    <span class="value">{{ $review->listing->title ?? $tr('Listing', 'Annonce') }}</span>
                </div>
                <div class="details-row">
                    <span class="label">{{ $tr('Date:', 'Date :') }}</span>
                    <span class="value">{{ $fr ? \Carbon\Carbon::parse($review->created_at)->locale('fr')->translatedFormat('j F Y') : \Carbon\Carbon::parse($review->created_at)->format('M d, Y') }}</span>
                </div>
            </div>

            <p>{{ $tr('Maintaining high ratings increases your listing visibility and booking rates on RENTS.ma!', 'De bonnes notes rendent votre annonce plus visible et vous apportent plus de réservations sur RENTS.ma !') }}</p>

            <div class="btn-wrapper">
                <a href="https://accounts.rents.ma/review/detail-review/{{ $review->id }}" class="btn">{{ $tr('View & Reply to Review', 'Voir et répondre à l\'avis') }}</a>
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} RENTS.ma. {{ $tr('All rights reserved.', 'Tous droits réservés.') }}</p>
        </div>
    </div>
</body>
</html>
