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

    // How to pay: shown to companies (emails, store app). Placeholder until the owner fills it in.
    'payment_instructions' => [
        'fr' => 'Paiement par virement bancaire ou en espèces. Contactez-nous pour recevoir nos coordonnées bancaires, puis envoyez-nous le reçu en indiquant le nom de votre boutique.',
        'en' => 'Pay by bank transfer or in cash. Contact us to receive our bank details, then send us the receipt with your store name.',
    ],
];
