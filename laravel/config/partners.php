<?php

return [
    // Current version of the partner terms (next: src/sections/legal/partner-terms-content.js).
    // Empty: acceptance is not asked yet (set it once the terms page is published). When the
    // text changes in a significant way, set the new version: partners are asked to accept again.
    'terms_version' => env('PARTNER_TERMS_VERSION'),
];
