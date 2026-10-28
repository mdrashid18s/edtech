<?php

use App\Services\BookingService;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('bookings:release-expired', function (BookingService $bookings) {
    $this->info('Released '.$bookings->releaseExpired().' expired seat hold(s).');
})->purpose('Free seats whose payment window has passed');

// Run with: php artisan schedule:work (dev) or a cron calling schedule:run every minute.
Schedule::command('bookings:release-expired')->everyMinute()->withoutOverlapping();
Schedule::command('sanctum:prune-expired --hours=24')->daily();
Schedule::command('auth:clear-resets')->everyFifteenMinutes();
