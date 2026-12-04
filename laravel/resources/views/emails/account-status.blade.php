<!DOCTYPE html>
<html lang="{{ ($lang ?? 'fr') === 'fr' ? 'fr' : 'en' }}">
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
        $fr = ($lang ?? 'fr') === 'fr';
        $tr = fn ($en, $frText) => $fr ? $frText : $en;
    @endphp
    <div class="container">
        <div class="header"><h1>RENTS</h1></div>
        <div class="content">
        @if($event === 'suspended')
            <span class="badge-bad">{{ $tr('Account suspended', 'Compte suspendu') }}</span>
            <p>{{ $tr('Hello,', 'Bonjour,') }}</p>
            <p>{{ $tr('Your RENTS.ma account has been suspended by the RENTS.ma team. You can no longer sign in.', "Votre compte RENTS.ma a été suspendu par l'équipe RENTS.ma. Vous ne pouvez plus vous connecter.") }}</p>
            @if($reason)
            <div class="reason-box">{!! nl2br(e($reason)) !!}</div>
            @endif
            <p>{{ $tr('If you think this is a mistake, reply to this email.', 'Si vous pensez que c\'est une erreur, répondez à cet e-mail.') }}</p>
        @else
            <span class="badge-ok">{{ $tr('Account active', 'Compte actif') }}</span>
            <p>{{ $tr('Hello,', 'Bonjour,') }}</p>
            <p>{{ $tr('Your RENTS.ma account is active again. You can sign in as before.', 'Votre compte RENTS.ma est de nouveau actif. Vous pouvez vous connecter comme avant.') }}</p>
        @endif
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} RENTS.ma. {{ $tr('All rights reserved.', 'Tous droits réservés.') }}</p>
        </div>
    </div>
</body>
</html>
