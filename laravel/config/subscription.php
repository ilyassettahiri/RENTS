<?php

// Phase 3B - company subscription to list on rents.ma (paid by hand, recorded by the super-admin).
// Change the texts below to your real payment details; they appear in the reminder emails and in
// the store app. After editing on the server: php artisan config:clear (or optimize:clear).

return [
    // Monthly price, in MAD (DH)
    'price' => 200,

    // Free month given when a store is approved (see Onlinestore::TRIAL_DAYS)
    'trial_days' => 30,

    // Days a store's listings stay online after the paid month ends, before they are hidden
    'grace_days' => 7,

    // How to pay: shown to companies (emails, store app) unless admin.rents.ma → Settings has its
    // own text (Settings wins). Company account RENTS SARL AU at Attijariwafa bank (2026-12-03).
    // The account numbers are read from the server .env (SUBSCRIPTION_RIB, SUBSCRIPTION_IBAN) so
    // they are kept in one place; without them, companies are asked to contact us for the details.
    'payment_instructions' => (function () {
        $rib = trim((string) env('SUBSCRIPTION_RIB', ''));
        $iban = trim((string) env('SUBSCRIPTION_IBAN', ''));

        if ($rib === '' && $iban === '') {
            return [
                'fr' => "Payez l'abonnement de 200 DH TTC par virement bancaire ou en espèces. Contactez-nous pour recevoir nos coordonnées bancaires (RENTS SARL AU, Attijariwafa bank), puis envoyez-nous le reçu depuis cette page.",
                'en' => 'Pay the 200 DH subscription (including VAT) by bank transfer or in cash. Contact us to receive our bank details (RENTS SARL AU, Attijariwafa bank), then upload the receipt on this page.',
            ];
        }

        $line = fn (string $label, string $value) => $value !== '' ? "\n{$label} : {$value}" : '';
        $lineEn = fn (string $label, string $value) => $value !== '' ? "\n{$label}: {$value}" : '';

        return [
            'fr' => "Payez l'abonnement de 200 DH TTC par virement bancaire ou en espèces.\n\n"
                . "Virement bancaire :\nTitulaire : RENTS SARL AU\nBanque : Attijariwafa bank – Agadir Hay Essalam"
                . $line('RIB', $rib) . $line('IBAN', $iban) . "\nSWIFT : BCMAMAMC\n\n"
                . "Indiquez le nom de votre agence dans le motif du virement, puis envoyez-nous le reçu depuis cette page. Votre compte est activé dès que nous avons vérifié le paiement.",
            'en' => "Pay the 200 DH subscription (including VAT) by bank transfer or in cash.\n\n"
                . "Bank transfer:\nAccount holder: RENTS SARL AU\nBank: Attijariwafa bank – Agadir Hay Essalam"
                . $lineEn('RIB', $rib) . $lineEn('IBAN', $iban) . "\nSWIFT: BCMAMAMC\n\n"
                . "Put your company name in the transfer reference, then upload the receipt on this page. Your account is activated as soon as we have checked the payment.",
        ];
    })(),
];
