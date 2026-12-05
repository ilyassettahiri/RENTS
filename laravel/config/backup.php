<?php

/*
|--------------------------------------------------------------------------
| Off-server database backups (App\Console\Commands\BackupOffsite)
|--------------------------------------------------------------------------
|
| The server backs up the database every night at 03:30 (UTC) with
| /usr/local/bin/rents-db-backup.sh (root's crontab), into local_dir. At 04:15 the
| backup:offsite command copies the newest one to a private Cloudflare R2 bucket (the
| "backups" disk in config/filesystems.php, settings BACKUP_R2_*), so the backups survive
| if the server is lost. local_dir must be readable by www-data, the scheduler's user.
|
*/

return [

    'local_dir' => env('BACKUP_LOCAL_DIR', '/var/backups/rents-db'),

    // Backup files made by rents-db-backup.sh: rents-YYYY-MM-DD-HHMM.sql.gz
    'pattern' => 'rents-*.sql.gz',

    // Folder inside the bucket
    'remote_dir' => 'rents-db',

    // Copies kept in the bucket: this many days, but never fewer than keep_min copies (so the
    // last ones are kept even if the nightly backups stop)
    'keep_days' => 30,
    'keep_min' => 10,

    // The newest backup on the server must be at most this many hours old to be copied
    'max_age_hours' => 26,

];
