<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reservation Status Update</title>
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
        .badge {
            display: inline-block;
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: bold;
            margin-bottom: 20px;
            text-transform: uppercase;
        }
        .badge-active { background-color: #dcfce7; color: #15803d; }
        .badge-ending_today { background-color: #fef9c3; color: #a16207; }
        .badge-completed { background-color: #e0f2fe; color: #0369a1; }
        .badge-overdue { background-color: #fee2e2; color: #b91c1c; }
        .badge-default { background-color: #f1f5f9; color: #475569; }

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
            <span class="badge badge-{{ $status }}">
                {{ str_replace('_', ' ', $status) }}
            </span>

            @if($status === 'active')
                <h2>Rental Started! 🛵</h2>
                <p>Hello Host,</p>
                <p>Booking <strong>#{{ $reservation->id }}</strong> for <strong>{{ $reservation->listing->title ?? 'your vehicle' }}</strong> is now marked as <strong>Active</strong>. The customer has picked up the vehicle.</p>

            @elseif($status === 'ending_today')
                <h2>Return Scheduled Today ⌛</h2>
                <p>Hello Host,</p>
                <p>Reminder: Booking <strong>#{{ $reservation->id }}</strong> for <strong>{{ $reservation->listing->title ?? 'your vehicle' }}</strong> is scheduled to end today. Please inspect the vehicle upon return.</p>

            @elseif($status === 'overdue')
                <h2>Vehicle Not Returned ⚠️</h2>
                <p>Hello Host,</p>
                <p>Booking <strong>#{{ $reservation->id }}</strong> for <strong>{{ $reservation->listing->title ?? 'your vehicle' }}</strong> was due back on <strong>{{ \Carbon\Carbon::parse($reservation->reservationsend, 'UTC')->setTimezone('Africa/Casablanca')->format('d/m/Y H:i') }}</strong> and is not marked as returned.</p>
                <p>Please contact the customer{{ $reservation->phone ? ' (' . $reservation->phone . ')' : '' }}. When the vehicle is back, open the booking in your dashboard and tap <strong>Complete</strong>. If you agreed on an extension, edit the booking's return date instead.</p>
                <p><a href="https://accounts.rents.ma/reservation/detail-reservation/{{ $reservation->id }}">Open booking #{{ $reservation->id }}</a></p>

            @elseif($status === 'completed')
                <h2>Rental Completed 🎉</h2>
                <p>Hello Host,</p>
                <p>Booking <strong>#{{ $reservation->id }}</strong> is successfully completed! Thank you for hosting on Rents.ma.</p>

            @else
                <h2>Booking Status Updated</h2>
                <p>Hello Host,</p>
                <p>The status for booking <strong>#{{ $reservation->id }}</strong> has been updated to <strong>{{ $status }}</strong>.</p>
            @endif


            <div class="details-box">
                <div class="details-row">
                    <span class="label">Customer Name:</span>
                    <span class="value">{{ $reservation->name ?? 'Customer' }}</span>
                </div>
                <div class="details-row">
                    <span class="label">Customer Phone:</span>
                    <span class="value">{{ $reservation->phone ?? 'N/A' }}</span>
                </div>
                <div class="details-row">
                    <span class="label">Start Date:</span>
                    <span class="value">{{ \Carbon\Carbon::parse($reservation->reservationstart, 'UTC')->timezone('Africa/Casablanca')->format('M d, Y · H:i') }}</span>
                </div>
                <div class="details-row">
                    <span class="label">End Date:</span>
                    <span class="value">{{ \Carbon\Carbon::parse($reservation->reservationsend, 'UTC')->timezone('Africa/Casablanca')->format('M d, Y · H:i') }}</span>
                </div>
            </div>

            <div class="btn-wrapper">
                <a href="https://accounts.rents.ma/dashboard" class="btn">View Reservation Dashboard</a>
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Rents.ma. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
