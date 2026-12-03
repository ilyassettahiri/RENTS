<!DOCTYPE html>
<html lang="{{ ($lang ?? 'en') === 'fr' ? 'fr' : 'en' }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Rents.ma</title>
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
        .badge-ok { display:inline-block; background:#dcfce7; color:#15803d; padding:6px 14px; border-radius:20px; font-size:13px; font-weight:bold; margin-bottom:20px; }
        .badge-bad { display:inline-block; background:#fef2f2; color:#dc2626; padding:6px 14px; border-radius:20px; font-size:13px; font-weight:bold; margin-bottom:20px; }
        .reason-box { background:#fef2f2; border-left:4px solid #dc2626; border-radius:0 8px 8px 0; padding:16px 20px; margin:20px 0; color:#991b1b; font-size:14px; line-height:1.5; }
    </style>
</head>
<body>
    @php
        $fr = ($lang ?? 'en') === 'fr';
        $tr = fn ($en, $frText) => $fr ? $frText : $en;
        $day = fn ($v) => $v ? \Illuminate\Support\Carbon::parse($v)->locale($fr ? 'fr' : 'en')->translatedFormat('j F Y') : '';
        $name = $store->name ?: $tr('your store', 'votre boutique');
        $terms = \App\Support\SubscriptionSettings::get();
        $price = $terms->price();
        $howToPay = $terms->paymentInstructions($fr ? 'fr' : 'en');
        $trial = $store->subscription_status === 'trial';
        $hiddenFrom = $store->hiddenFrom();
    @endphp
    <div class="container">
        <div class="header"><h1>RENTS</h1></div>
        <div class="content">
        @if($event === 'paid')
            <span class="badge-ok">{{ $tr('Payment received', 'Paiement reçu') }}</span>
            <h2>{{ $tr('Thank you!', 'Merci !') }}</h2>
            <p>{{ $tr('Hello,', 'Bonjour,') }}</p>
            <p>{{ $tr('We have received your payment for', 'Nous avons bien reçu votre paiement pour') }} <strong>{{ $name }}</strong>. {{ $tr('Your listings stay online on rents.ma.', 'Vos annonces restent en ligne sur rents.ma.') }}</p>
            <div class="details-box">
                @if($payment)
                <div class="details-row"><span class="label">{{ $tr('Amount:', 'Montant :') }}</span><span class="value">{{ number_format((float) $payment->amount, fmod((float) $payment->amount, 1) ? 2 : 0, $fr ? ',' : '.', $fr ? ' ' : ',') }} MAD</span></div>
                <div class="details-row"><span class="label">{{ $tr('Method:', 'Mode :') }}</span><span class="value">{{ $payment->payment_method === 'cash' ? $tr('Cash', 'Espèces') : $tr('Bank transfer', 'Virement bancaire') }}</span></div>
                @if($payment->transaction_id)
                <div class="details-row"><span class="label">{{ $tr('Reference:', 'Référence :') }}</span><span class="value">{{ $payment->transaction_id }}</span></div>
                @endif
                @endif
                <div class="details-row"><span class="label">{{ $tr('Paid until:', 'Payé jusqu\'au :') }}</span><span class="value">{{ $day($store->subscription_ends_at) }}</span></div>
            </div>
        @else
            @if($event === 'hidden')
                <span class="badge-bad">{{ $tr('Listings hidden', 'Annonces masquées') }}</span>
                <h2>{{ $tr('Your listings are no longer visible on rents.ma', 'Vos annonces ne sont plus visibles sur rents.ma') }}</h2>
            @elseif($event === 'overdue')
                <span class="badge-bad">{{ $tr('Payment due', 'Paiement en attente') }}</span>
                <h2>{{ $trial ? $tr('Your free month has ended', 'Votre mois offert est terminé') : $tr('Your subscription has ended', 'Votre abonnement est terminé') }}</h2>
            @else
                <span class="badge-new">{{ $tr('Reminder', 'Rappel') }}</span>
                <h2>{{ $event === 'remind_1'
                    ? $tr('Last day of your', 'Dernier jour de votre') . ' ' . ($trial ? $tr('free month', 'mois offert') : $tr('subscription', 'abonnement'))
                    : ($event === 'remind'
                        ? ($trial ? $tr('Your free month ends on', 'Votre mois offert se termine le') : $tr('Your subscription ends on', 'Votre abonnement se termine le')) . ' ' . $day($store->subscription_ends_at)
                        : ($trial ? $tr('Your free month ends in 7 days', 'Votre mois offert se termine dans 7 jours') : $tr('Your subscription ends in 7 days', 'Votre abonnement se termine dans 7 jours'))) }}</h2>
            @endif
            <p>{{ $tr('Hello,', 'Bonjour,') }}</p>
            <p>
                @if($event === 'hidden')
                    {{ $tr('We have not received the payment for', 'Nous n\'avons pas reçu le paiement pour') }} <strong>{{ $name }}</strong>. {{ $tr('Travellers can no longer find or book your listings. Bookings already made are kept: please honour them. Your listings come back online as soon as your payment is recorded.', 'Les voyageurs ne peuvent plus trouver ni réserver vos annonces. Les réservations déjà faites sont conservées : merci de les honorer. Vos annonces reviennent en ligne dès l\'enregistrement de votre paiement.') }}
                @elseif($event === 'overdue')
                    {{ $tr('To keep the listings of', 'Pour garder les annonces de') }} <strong>{{ $name }}</strong> {{ $tr('online, please pay your subscription. Without payment they will be hidden on', 'en ligne, merci de régler votre abonnement. Sans paiement, elles seront masquées le') }} <strong>{{ $day($hiddenFrom) }}</strong>.
                @else
                    {{ $tr('To keep the listings of', 'Pour garder les annonces de') }} <strong>{{ $name }}</strong> {{ $tr('online after', 'en ligne après le') }} <strong>{{ $day($store->subscription_ends_at) }}</strong>, {{ $tr('please renew your subscription.', 'merci de renouveler votre abonnement.') }}
                @endif
            </p>
            <div class="details-box">
                <div class="details-row"><span class="label">{{ $tr('Subscription:', 'Abonnement :') }}</span><span class="value">{{ $price }} {{ $tr('DH / month', 'DH / mois') }}</span></div>
                <div class="details-row"><span class="label">{{ $tr('How to pay:', 'Comment payer :') }}</span><span class="value">{!! nl2br(e($howToPay)) !!}</span></div>
            </div>
        @endif
            <div class="btn-wrapper"><a href="https://accounts.rents.ma/listing/all" class="btn">{{ $tr('Open my store', 'Ouvrir ma boutique') }}</a></div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Rents.ma. {{ $tr('All rights reserved.', 'Tous droits réservés.') }}</p>
        </div>
    </div>
</body>
</html>
