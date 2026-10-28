<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Booking\CancelBookingRequest;
use App\Http\Requests\ListRequest;
use App\Http\Resources\BookingResource;
use App\Http\Resources\OrderResource;
use App\Models\CourseBatch;
use App\Models\SeatBooking;
use App\Services\BookingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class BookingController extends Controller
{
    public function __construct(private readonly BookingService $bookings) {}

    /** Both roles: scoped to the viewer inside the service. */
    public function index(ListRequest $request): AnonymousResourceCollection
    {
        return BookingResource::collection($this->bookings->paginate($request->validated(), $request->user()));
    }

    public function show(SeatBooking $booking): BookingResource
    {
        Gate::authorize('view', $booking);

        return new BookingResource($booking->load(['course', 'batch', 'order', 'user']));
    }

    /** Student books a seat: returns the order to pay. */
    public function store(Request $request, CourseBatch $batch): JsonResponse
    {
        return (new OrderResource($this->bookings->hold($request->user(), $batch)))
            ->response()
            ->setStatusCode(201);
    }

    public function cancel(CancelBookingRequest $request, SeatBooking $booking): BookingResource
    {
        Gate::authorize('cancel', $booking);

        return new BookingResource($this->bookings->cancel($booking, $request->user(), $request->validated('reason')));
    }
}
