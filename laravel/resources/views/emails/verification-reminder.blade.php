<!DOCTYPE html>
<html lang="{{ ($lang ?? 'fr') === 'fr' ? 'fr' : 'en' }}">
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
        $fr = ($lang ?? 'fr') === 'fr';
        $tr = fn ($en, $frText) => $fr ? $frText : $en;
        $name = $store->name ?: $tr('your store', 'votre boutique');
    @endphp
    <div class="container">
        <div class="header"><h1>RENTS</h1></div>
        <div class="content">
            <p>{{ $tr('Hello,', 'Bonjour,') }}</p>
            @if($state === 'ready')
                <p>{{ $tr('Your company details and documents for', 'Les informations et documents de votre société pour') }} <strong>{{ $name }}</strong> {{ $tr('are complete. One click is left: send them to Rents.ma so we can check them and publish your store.', 'sont complets. Il ne reste qu\'un clic : envoyez-les à Rents.ma pour que nous les vérifiions et publiions votre boutique.') }}</p>
            @else
                <p>{{ $tr('Rents.ma only works with registered rental companies, so travellers can book with confidence. To publish', 'Rents.ma travaille uniquement avec des sociétés de location enregistrées, pour que les voyageurs réservent en toute confiance. Pour publier') }} <strong>{{ $name }}</strong>{{ $tr(', we still need:', ', il nous manque encore :') }}</p>
                <div class="details-box">
                    @foreach($missing as $item)
                        <div style="font-size:14px;padding:4px 0;">• {{ $item }}</div>
                    @endforeach
                </div>
            @endif
            <p class="muted" style="color:#64748b;font-size:13px;">{{ $tr('It takes about 5 minutes. Your documents stay private: only you and the Rents.ma team can see them.', 'Cela prend environ 5 minutes. Vos documents restent privés : seuls vous et l\'équipe Rents.ma pouvez les voir.') }}</p>
            <div class="btn-wrapper"><a href="https://accounts.rents.ma/store/verification" class="btn">{{ $tr('Verify my company', 'Vérifier ma société') }}</a></div>
        </div>
        <div class="footer">
            <p>{{ $tr('Questions? Reply to this email.', 'Une question ? Répondez à cet e-mail.') }}</p>
            <p>&copy; {{ date('Y') }} Rents.ma</p>
        </div>
    </div>
</body>
</html>
