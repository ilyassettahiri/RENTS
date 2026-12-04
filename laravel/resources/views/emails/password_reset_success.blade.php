@php
    $fr = ($lang ?? 'en') === 'fr';
    $firstName = \Illuminate\Support\Str::ucfirst(trim(explode(' ', (string) ($user->name ?? ''))[0] ?? ''));
    $loginUrl = 'https://rents.ma/' . ($fr ? 'fr' : 'en') . '/auth/login';
@endphp
<!DOCTYPE html>
<html lang="{{ $fr ? 'fr' : 'en' }}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $fr ? 'Mot de passe modifié' : 'Password changed' }}</title>
</head>
<body style="margin:0;padding:24px;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#212b36;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:28px;line-height:1.6;">
        @if ($fr)
            <p>Bonjour{{ $firstName ? ' ' . $firstName : '' }},</p>
            <p>Le mot de passe de votre compte RENTS.ma a bien été modifié. Vous pouvez maintenant vous connecter pour voir et gérer vos réservations.</p>
            <p style="margin:24px 0;"><a href="{{ $loginUrl }}" style="background:#1e90ff;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:bold;display:inline-block;">Se connecter</a></p>
            <p>Si vous n'êtes pas à l'origine de cette modification, contactez-nous immédiatement à <a href="mailto:contact@rents.ma">contact@rents.ma</a>.</p>
            <p>Merci,<br>L'équipe RENTS.ma</p>
        @else
            <p>Hello{{ $firstName ? ' ' . $firstName : '' }},</p>
            <p>The password for your RENTS.ma account has been changed. You can now sign in to see and manage your bookings.</p>
            <p style="margin:24px 0;"><a href="{{ $loginUrl }}" style="background:#1e90ff;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:bold;display:inline-block;">Sign in</a></p>
            <p>If you didn't make this change, contact us immediately at <a href="mailto:contact@rents.ma">contact@rents.ma</a>.</p>
            <p>Thank you,<br>The RENTS.ma Team</p>
        @endif
    </div>
</body>
</html>
