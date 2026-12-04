<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reservation Ending Today</title>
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
        .content {
            padding: 35px 30px;
        }
        .badge-warning {
            display: inline-block;
            background-color: #fef3c7;
            color: #b45309;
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
            margin-bottom: 12px;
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
            text-align: right;
        }
        .btn-wrapper {
            text-align: center;
            margin: 30px 0 10px;
        }
        .btn-blue {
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
            <span class="badge-warning">⏰ Checkout Today</span>
            <h2>Reservation #{{ $reservation->id }} ends today!</h2>
            <p>Hello {{ $notifiable->name ?? 'Host' }},</p>
            <p>Reservation <strong>#{{ $reservation->id }}</strong> for <strong>"{{ $listingTitle }}"</strong> with customer <strong>{{ $customerName }}</strong> ends today.</p>
            <p>Please coordinate return inspection and check-out with the customer.</p>

            <div class="details-box">
                <div class="details-row">
                    <span class="label">Reservation ID:</span>
                    <span class="value">#{{ $reservation->id }}</span>
                </div>
                <div class="details-row">
                    <span class="label">Booked Listing:</span>
                    <span class="value">{{ $listingTitle }}</span>
                </div>
                <div class="details-row">
                    <span class="label">Customer Name:</span>
                    <span class="value">{{ $customerName }}</span>
                </div>
                @if(isset($reservation->reservationstart))
                <div class="details-row">
                    <span class="label">Check-In:</span>
                    <span class="value">{{ \App\Support\BookingTime::format($reservation->reservationstart, 'M d, Y', '') }}</span>
                </div>
                @endif
                @if(isset($reservation->reservationsend))
                <div class="details-row">
                    <span class="label">Check-Out (Today):</span>
                    <span class="value">{{ \App\Support\BookingTime::format($reservation->reservationsend, 'M d, Y', '') }}</span>
                </div>
                @endif
            </div>

            <div class="btn-wrapper">
                <a href="{{ $actionUrl }}" class="btn-blue">View Reservation Details</a>
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} RENTS.ma. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
