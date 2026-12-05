<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Default Filesystem Disk
    |--------------------------------------------------------------------------
    |
    | Here you may specify the default filesystem disk that should be used
    | by the framework. The "local" disk, as well as a variety of cloud
    | based disks are available to your application. Just store away!
    |
    */

    'default' => env('FILESYSTEM_DISK', 'local'),

    /*
    |--------------------------------------------------------------------------
    | Filesystem Disks
    |--------------------------------------------------------------------------
    |
    | Here you may configure as many filesystem "disks" as you wish, and you
    | may even configure multiple disks of the same driver. Defaults have
    | been set up for each driver as an example of the required values.
    |
    | Supported Drivers: "local", "ftp", "sftp", "s3"
    |
    */

    // Company documents and payment receipts: the private R2 bucket when it is set (2026-12-02),
    // else the old shared disk. DOCUMENTS_DISK still overrides.
    'documents_disk' => env('DOCUMENTS_DISK', env('R2_DOCUMENTS_BUCKET') ? 'documents' : 'spaces'),

    'disks' => [



        'local' => [
            'driver' => 'local',
            'root' => storage_path('app/public'),
            'url' => env('APP_URL') . '/storage',
            'throw' => false,
        ],

        'public' => [
            'driver' => 'local',
            'root' => storage_path('app/public'),
            'url' => env('APP_URL') . '/storage',
            'visibility' => 'public',
            'throw' => false,
        ],

        's3' => [
            'driver' => 's3',
            'key' => env('AWS_ACCESS_KEY_ID'),
            'secret' => env('AWS_SECRET_ACCESS_KEY'),
            'region' => env('AWS_DEFAULT_REGION'),
            'bucket' => env('AWS_BUCKET'),
            'url' => env('AWS_URL'),
            'endpoint' => env('AWS_ENDPOINT'),
            'use_path_style_endpoint' => env('AWS_USE_PATH_STYLE_ENDPOINT', false),
            'throw' => false,
        ],


        // Public files (store photos, blog images, profile photos) on cdn.rents.ma. cdn.rents.ma is
        // a Cloudflare R2 bucket: the R2_* settings are used when present; the DO_SPACES_* ones
        // were for the old DigitalOcean Space (kept as a fallback). R2 speaks the S3 protocol.
        'spaces' => [
            'driver' => 's3',
            'key' => env('R2_ACCESS_KEY_ID', env('DO_SPACES_KEY')),
            'secret' => env('R2_SECRET_ACCESS_KEY', env('DO_SPACES_SECRET')),
            'region' => env('R2_ENDPOINT') ? env('R2_DEFAULT_REGION', 'auto') : env('DO_SPACES_REGION'),
            'bucket' => env('R2_PUBLIC_BUCKET', env('R2_BUCKET', env('DO_SPACES_BUCKET'))),
            'endpoint' => env('R2_ENDPOINT', env('DO_SPACES_ENDPOINT')),
            'use_path_style_endpoint' => (bool) env('R2_ENDPOINT'),
            'url' => env('R2_URL'), // https://cdn.rents.ma
            'visibility' => 'public', // Files should be public by default
            'throw' => false,
        ],

        // Company documents (ID card, RC, ICE…) and payment receipts: a PRIVATE R2 bucket, with no
        // public access or custom domain. R2 ignores per-file "private" settings, so these must
        // never go to the public cdn.rents.ma bucket. They are only read by the server, which
        // streams them to the company and to rents.ma admins. Failures throw (logged), so a file
        // that was not saved is never recorded as uploaded.
        'documents' => [
            'driver' => 's3',
            'key' => env('R2_ACCESS_KEY_ID'),
            'secret' => env('R2_SECRET_ACCESS_KEY'),
            'region' => 'auto',
            'bucket' => env('R2_DOCUMENTS_BUCKET'),
            'endpoint' => env('R2_ENDPOINT'),
            'use_path_style_endpoint' => true,
            'visibility' => 'private',
            'throw' => true,
        ],

        // Off-server copies of the nightly database backups (config/backup.php): their own PRIVATE
        // R2 bucket and their own key, limited to that bucket, so the key the website uses for
        // photos and documents can't touch the backups. The endpoint defaults to the other buckets'.
        'backups' => [
            'driver' => 's3',
            'key' => env('BACKUP_R2_ACCESS_KEY_ID'),
            'secret' => env('BACKUP_R2_SECRET_ACCESS_KEY'),
            'region' => 'auto',
            'bucket' => env('BACKUP_R2_BUCKET'),
            'endpoint' => env('BACKUP_R2_ENDPOINT', env('R2_ENDPOINT')),
            'use_path_style_endpoint' => true,
            'visibility' => 'private',
            'throw' => true,
        ],


    ],

    /*
    |--------------------------------------------------------------------------
    | Symbolic Links
    |--------------------------------------------------------------------------
    |
    | Here you may configure the symbolic links that will be created when the
    | `storage:link` Artisan command is executed. The array keys should be
    | the locations of the links and the values should be their targets.
    |
    */

    'links' => [
        public_path('storage') => storage_path('app/public'),
    ],

];
