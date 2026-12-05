<?php

namespace App\Support;

/**
 * Why the off-server backup copy could not be made (see OffsiteBackup::REASONS for the codes).
 * The message is the technical detail, in English, for whoever fixes it on the server.
 */
class BackupProblem extends \RuntimeException
{
    public function __construct(public readonly string $reason, string $message)
    {
        parent::__construct($message);
    }
}
