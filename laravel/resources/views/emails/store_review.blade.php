<!DOCTYPE html>
<html lang="{{ ($lang ?? 'en') === 'fr' ? 'fr' : 'en' }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>RENTS.ma</title>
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
        // Store owner's language (User::sellerLocale), or the admin's for "admin_new".
        $fr = ($lang ?? 'en') === 'fr';
        $tr = fn ($en, $frText) => $fr ? $frText : $en;
        $day = fn ($v) => $v ? \Illuminate\Support\Carbon::parse($v)->locale($fr ? 'fr' : 'en')->translatedFormat('j F Y') : '';
        $name = $store->name ?: $tr('your store', 'votre boutique');
    @endphp
    <div class="container">
        <div class="header"><h1>RENTS</h1></div>
        <div class="content">
        @if($event === 'admin_new')
            <span class="badge-new">{{ $resubmitted ? $tr('Updated application', 'Demande mise à jour') : $tr('New store application', 'Nouvelle demande de boutique') }}</span>
            <h2>{{ $store->name ?: $tr('New store', 'Nouvelle boutique') }}</h2>
            <p>{{ $tr('A company is waiting for your review. Its listings stay off RENTS.ma until you approve it.', 'Une entreprise attend votre validation. Ses annonces restent invisibles sur RENTS.ma tant que vous ne l\'avez pas approuvée.') }}</p>
            <div class="details-box">
                <div class="details-row"><span class="label">{{ $tr('City:', 'Ville :') }}</span><span class="value">{{ ucfirst((string) $store->city) ?: '—' }}</span></div>
                <div class="details-row"><span class="label">{{ $tr('Category:', 'Catégorie :') }}</span><span class="value">{{ $store->category ?: '—' }}</span></div>
                <div class="details-row"><span class="label">{{ $tr('Phone:', 'Téléphone :') }}</span><span class="value">{{ $store->phone ?: '—' }}</span></div>
                <div class="details-row"><span class="label">{{ $tr('Patente / ICE:', 'Patente / ICE :') }}</span><span class="value">{{ ($store->patente_number || $store->legal_document) ? $tr('provided', 'renseigné') : $tr('missing', 'manquant') }}</span></div>
                <div class="details-row"><span class="label">{{ $tr('CIN / passport:', 'CIN / passeport :') }}</span><span class="value">{{ $store->cin_passport ? $tr('provided', 'renseigné') : $tr('missing', 'manquant') }}</span></div>
            </div>
            <div class="btn-wrapper"><a href="https://accounts.rents.ma/store/applications" class="btn">{{ $tr('Review the application', 'Examiner la demande') }}</a></div>
        @elseif($event === 'received')
            <span class="badge-new">{{ $tr('Application received', 'Demande reçue') }}</span>
            <h2>{{ $tr('Thank you, your store is under review', 'Merci, votre boutique est en cours de validation') }}</h2>
            <p>{{ $tr('Hello,', 'Bonjour,') }}</p>
            <p>{{ $tr('We have received the details of', 'Nous avons bien reçu les informations de') }} <strong>{{ $name }}</strong>. {{ $tr('Our team checks every company before its listings appear on RENTS.ma, usually within 24 hours.', 'Notre équipe vérifie chaque entreprise avant la mise en ligne de ses annonces sur RENTS.ma, généralement sous 24 heures.') }}</p>
            <p>{{ $tr('Meanwhile you can already add your listings and photos: they will go live as soon as your store is approved. Your first month is free.', 'En attendant, vous pouvez déjà ajouter vos annonces et vos photos : elles seront en ligne dès la validation de votre boutique. Le premier mois est offert.') }}</p>
            <div class="btn-wrapper"><a href="https://accounts.rents.ma/listing/all" class="btn">{{ $tr('Add my listings', 'Ajouter mes annonces') }}</a></div>
        @elseif($event === 'approved')
            <span class="badge-ok">{{ $tr('Store approved', 'Boutique approuvée') }}</span>
            <h2>{{ $tr('Welcome to RENTS.ma! 🎉', 'Bienvenue sur RENTS.ma ! 🎉') }}</h2>
            <p>{{ $tr('Hello,', 'Bonjour,') }}</p>
            <p><strong>{{ $name }}</strong> {{ $tr('is approved. Your active listings are now visible to travellers on RENTS.ma and can be booked.', 'est approuvée. Vos annonces actives sont maintenant visibles par les voyageurs sur RENTS.ma et peuvent être réservées.') }}</p>
            @if($store->subscription_status === 'trial' && $store->subscription_ends_at)
            <div class="details-box">
                <div class="details-row"><span class="label">{{ $tr('Free month until:', 'Mois offert jusqu\'au :') }}</span><span class="value">{{ $day($store->subscription_ends_at) }}</span></div>
                {{-- the price set in admin.rents.ma > Settings (it was written here as 200 DH) --}}
                @php($monthly = \App\Support\SubscriptionSettings::get()->price())
                <div class="details-row"><span class="label">{{ $tr('Then:', 'Ensuite :') }}</span><span class="value">{{ $tr($monthly . ' DH / month', $monthly . ' DH / mois') }}</span></div>
            </div>
            @endif
            <p>💡 {{ $tr('Tip: listings with several clear photos (front, side, details) and a precise description get many more bookings.', 'Conseil : les annonces avec plusieurs photos nettes (face, côté, détails) et une description précise reçoivent beaucoup plus de réservations.') }}</p>
            <div class="btn-wrapper"><a href="https://accounts.rents.ma/listing/all" class="btn">{{ $tr('Open my store', 'Ouvrir ma boutique') }}</a></div>
            @if($store->url)
            <p style="text-align:center; font-size:13px;"><a href="https://rents.ma/{{ $fr ? 'fr' : 'en' }}/store/{{ $store->url }}" style="color:#2563eb;">{{ $tr('See my store page on RENTS.ma', 'Voir ma page boutique sur RENTS.ma') }}</a></p>
            @endif
        @else
            <span class="badge-bad">{{ $event === 'suspended' ? $tr('Store suspended', 'Boutique suspendue') : $tr('Changes needed', 'Modifications nécessaires') }}</span>
            <h2>{{ $event === 'suspended' ? $tr('Your listings are no longer visible on RENTS.ma', 'Vos annonces ne sont plus visibles sur RENTS.ma') : $tr('Your store could not be approved yet', 'Votre boutique n\'a pas encore pu être approuvée') }}</h2>
            <p>{{ $tr('Hello,', 'Bonjour,') }}</p>
            <p>{{ $event === 'suspended'
                ? $tr('Your store has been suspended. Bookings already made are kept; please honour them.', 'Votre boutique a été suspendue. Les réservations déjà effectuées sont conservées : merci de les honorer.')
                : $tr('We reviewed the details of', 'Nous avons examiné les informations de') . ' ' . $name . '.' }}</p>
            @if($store->rejection_reason)
            <div class="reason-box"><strong>{{ $tr('Reason:', 'Motif :') }}</strong> {{ $store->rejection_reason }}</div>
            @endif
            @if($event === 'rejected')
            <p>{{ $tr('Update your store details and we will review them again.', 'Mettez à jour les informations de votre boutique et nous les examinerons à nouveau.') }}</p>
            <div class="btn-wrapper"><a href="https://accounts.rents.ma/store/detail-store" class="btn">{{ $tr('Update my store', 'Modifier ma boutique') }}</a></div>
            @else
            <p>{{ $tr('Reply to this email or contact us if you have any questions.', 'Répondez à cet e-mail ou contactez-nous pour toute question.') }}</p>
            @endif
        @endif
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} RENTS.ma. {{ $tr('All rights reserved.', 'Tous droits réservés.') }}</p>
        </div>
    </div>
</body>
</html>
