<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to Rents.ma</title>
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
            letter-spacing: 0.5px;
        }
        .header h1 span {
            color: #2563eb;
        }
        .content {
            padding: 35px 30px;
        }
        .content h2 {
            font-size: 20px;
            margin-top: 0;
            color: #0f172a;
        }
        .content p {
            font-size: 15px;
            line-height: 1.6;
            color: #4b5563;
        }
        .features {
            margin: 25px 0;
            padding: 20px;
            background-color: #f8fafc;
            border-radius: 8px;
            border-left: 4px solid #2563eb;
        }
        .features ul {
            margin: 0;
            padding-left: 20px;
        }
        .features li {
            font-size: 14px;
            color: #374151;
            margin-bottom: 8px;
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
            <h2>Welcome aboard, {{ $user->name ?? 'Renter' }}! 👋</h2>
            <p>Thank you for joining <strong>Rents.ma</strong>, your go-to rental marketplace in Morocco. Whether you need a scooter with a surf rack, a car, or gear for your next trip, we've got you covered.</p>

            <div class="features">
                <ul>
                    <li>🛵 <strong>Wide Selection:</strong> Scooters, cars, bikes, and specialized rental gear across Morocco.</li>
                    <li>⚡ <strong>Fast & Easy Booking:</strong> Reserve directly from verified local owners and vendors.</li>
                    <li>🛡️ <strong>Direct Communication:</strong> Stay connected with hosts for hassle-free pick-ups.</li>
                </ul>
            </div>

            <p>Ready to start your journey?</p>

            <div class="btn-wrapper">
                <a href="https://rents.ma/en" class="btn">Explore Available Rentals</a>
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Rents.ma. All rights reserved.</p>
            <p>Morocco's leading rental marketplace.</p>
        </div>
    </div>
</body>
</html>
