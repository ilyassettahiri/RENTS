<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Booking Cancelled</title>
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
        .badge-cancelled {
            display: inline-block;
            background-color: #fef2f2;
            color: #dc2626;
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
        .info-alert {
            background-color: #eff6ff;
            border-left: 4px solid #2563eb;
            padding: 12px 16px;
            font-size: 13px;
            color: #1e40af;
            border-radius: 4px;
            margin-top: 20px;
        }
        .btn-wrapper {
            text-align: center;
            margin: 30px 0 10px;
        }
        .btn {
            background-color: #0f172a;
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
            <span class="badge-cancelled">Cancellation Notice</span>
            <h2>Reservation #{{ $reservation->id }} has been cancelled</h2>
            <p>Hello Host,</p>
            <p>The customer <strong>{{ $reservation->name ?? 'Renter' }}</strong> has cancelled their reservation for: <strong>{{ $reservation->listing->title ?? 'Rental Listing' }}</strong>.</p>

            <div class="details-box">
                <div class="details-row">
                    <span class="label">Reservation ID:</span>
                    <span class="value">#{{ $reservation->id }}</span>
                </div>
                <div class="details-row">
                    <span class="label">Original Start Date:</span>
                    <span class="value">{{ \Carbon\Carbon::parse($reservation->reservationstart, 'UTC')->timezone('Africa/Casablanca')->format('M d, Y · H:i') }}</span>
                </div>
                <div class="details-row">
                    <span class="label">Original End Date:</span>
                    <span class="value">{{ \Carbon\Carbon::parse($reservation->reservationsend, 'UTC')->timezone('Africa/Casablanca')->format('M d, Y · H:i') }}</span>
                </div>
                @if(!empty($cancelReason))
                <div class="details-row">
                    <span class="label">Reason Provided:</span>
                    <span class="value">{{ $cancelReason }}</span>
                </div>
                @endif
            </div>

            <div class="info-alert">
                💡 <strong>Calendar Unlocked:</strong> Your calendar dates for this listing have been freed up automatically so other customers can book them.
            </div>

            <div class="btn-wrapper">
                <a href="https://accounts.rents.ma/dashboard" class="btn">View Reservation Details</a>
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Rents.ma. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
