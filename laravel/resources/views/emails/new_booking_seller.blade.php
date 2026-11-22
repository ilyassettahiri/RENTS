<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Booking Request</title>
    <style>
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            background-color: #f4f7f6;
            margin: 0;
            padding: 0;
            color: #333333;
        }
        .container {
            max-width: 600px;
            margin: 30px auto;
            background: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 15px rgba(0,0,0,0.05);
        }
        .header {
            background-color: #1e90ff;
            padding: 25px 30px;
            text-align: center;
        }
        .header h1 {
            color: #ffffff;
            margin: 0;
            font-size: 24px;
            font-weight: 700;
        }
        .header h1 span {
            color: #2563eb;
        }
        .content {
            padding: 35px 30px;
        }
        .badge-new {
            display: inline-block;
            background-color: #dcfce7;
            color: #15803d;
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: bold;
            margin-bottom: 20px;
        }
        .details-box {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
        }
        .details-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            font-size: 14px;
        }
        .details-row:last-child {
            margin-bottom: 0;
        }
        .label {
            color: #64748b;
            font-weight: 500;
        }
        .value {
            color: #0f172a;
            font-weight: 600;
        }
        .btn-wrapper {
            text-align: center;
            margin: 30px 0 10px;
        }
        .btn {
            background-color: #2563eb;
            color: #ffffff !important;
            padding: 12px 28px;
            text-decoration: none;
            font-weight: bold;
            border-radius: 8px;
            display: inline-block;
            font-size: 15px;
        }
        .footer {
            background-color: #f8fafc;
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #9ca3af;
            border-top: 1px solid #e5e7eb;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>RENTS</h1>
        </div>
        <div class="content">
            <span class="badge-new">New Reservation</span>
            <h2>You got a new booking! 🎉</h2>
            <p>Hello Host,</p>
            <p>A customer has just booked your listing: <strong>{{ $reservation->listing->title ?? 'Rental Listing' }}</strong>.</p>

            <div class="details-box">
                <div class="details-row">
                    <span class="label">Reservation ID:</span>
                    <span class="value">#{{ $reservation->id }}</span>
                </div>
                <div class="details-row">
                    <span class="label">Renter Name:</span>
                    <span class="value">{{ $reservation->name ?? 'Customer' }}</span>
                </div>
                <div class="details-row">
                    <span class="label">Phone / WhatsApp:</span>
                    <span class="value">{{ $reservation->phone ?? 'N/A' }}</span>
                </div>
                @php($oneDate = optional($reservation->listing)->isPerBooking())
                <div class="details-row">
                    <span class="label">{{ $oneDate ? 'Date:' : 'Start Date:' }}</span>
                    <span class="value">{{ \App\Support\BookingTime::format($reservation->reservationstart) }}</span>
                </div>
                @unless($oneDate)
                <div class="details-row">
                    <span class="label">End Date:</span>
                    <span class="value">{{ \App\Support\BookingTime::format($reservation->reservationsend) }}</span>
                </div>
                @endunless
                @if(isset($reservation->total))
                <div class="details-row">
                    <span class="label">Total Amount:</span>
                    <span class="value">{{ number_format($reservation->total, 2) }} MAD</span>
                </div>
                @endif
            </div>

            <p>Please review the booking and get in touch with the customer if coordination for vehicle pickup is required.</p>

            <div class="btn-wrapper">
                <a href="https://accounts.rents.ma/reservation/detail-reservation/{{ $reservation->id }}" class="btn">Manage Booking</a>
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Rents.ma. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
