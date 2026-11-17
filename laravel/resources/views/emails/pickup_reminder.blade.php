<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pickup Reminder</title>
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
        .badge-upcoming {
            display: inline-block;
            background-color: #eff6ff;
            color: #2563eb;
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
        .checklist {
            background-color: #fffbe2;
            border-left: 4px solid #eab308;
            padding: 15px;
            border-radius: 6px;
            margin: 20px 0;
        }
        .checklist h4 {
            margin: 0 0 8px;
            color: #854d0e;
        }
        .checklist ul {
            margin: 0;
            padding-left: 20px;
            color: #713f12;
            font-size: 13px;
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
            <span class="badge-upcoming">Pickup Tomorrow</span>
            <h2>Get ready for your rental! 🔑</h2>
            <p>Hello {{ $reservation->name ?? 'Renter' }},</p>
            <p>This is a quick reminder that your booking for <strong>{{ $reservation->listing->title ?? 'Rental Vehicle' }}</strong> starts tomorrow.</p>

            <div class="details-box">
                <div class="details-row">
                    <span class="label">Reservation ID:</span>
                    <span class="value">#{{ $reservation->id }}</span>
                </div>
                <div class="details-row">
                    <span class="label">Pickup Date:</span>
                    <span class="value">{{ \Carbon\Carbon::parse($reservation->reservationstart, 'UTC')->timezone('Africa/Casablanca')->format('M d, Y · H:i') }}</span>
                </div>
                <div class="details-row">
                    <span class="label">Return Date:</span>
                    <span class="value">{{ \Carbon\Carbon::parse($reservation->reservationsend, 'UTC')->timezone('Africa/Casablanca')->format('M d, Y · H:i') }}</span>
                </div>
            </div>

            <div class="checklist">
                <h4>📋 Pickup Checklist:</h4>
                <ul>
                    <li>Bring a valid Driver's License and ID/Passport.</li>
                    <li>Prepare any required cash deposit or balance payment.</li>
                    <li>Inspect the vehicle and verify fuel level before riding off.</li>
                </ul>
            </div>

            <p>Need to coordinate pickup location or contact your host?</p>

            <div class="btn-wrapper">
                <a href="https://rents.ma/en" class="btn">View Booking Details</a>
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Rents.ma. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
