<?php

use Illuminate\Support\Facades\Route;

// API-only application: no HTML pages are served.
Route::get('/', fn () => response()->json(['name' => config('app.name').' API', 'version' => 'v1']));
