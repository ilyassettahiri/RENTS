<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Booking Confirmation</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #F8FAFC;
            color: #0F172A;
            margin: 0;
            padding: 0;
        }
        .container {
            max-width: 600px;
            margin: 20px auto;
            background: #FFFFFF;
            border-radius: 12px;
            border: 1px solid #E2E8F0;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }
        .header {
            background-color: #1e90ff;
            color: #FFFFFF;
            padding: 24px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 22px;
            font-weight: 600;
        }
        .content {
            padding: 28px;
        }
        .notice-box {
            background-color: #F0F9FF;
            border-left: 4px solid #0284C7;
            padding: 16px;
            border-radius: 6px;
            margin-bottom: 24px;
        }
        .notice-box p {
            margin: 0;
            color: #0369A1;
            font-size: 14px;
            line-height: 1.5;
        }
        .details-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 24px;
        }
        .details-table td {
            padding: 10px 0;
            border-bottom: 1px solid #F1F5F9;
            font-size: 14px;
        }
        .details-table td.label {
            color: #64748B;
            width: 40%;
        }
        .details-table td.value {
            font-weight: 600;
            color: #0F172A;
            text-align: right;
        }
        .footer {
            background-color: #F8FAFC;
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #94A3B8;
            border-top: 1px solid #E2E8F0;
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <h1>Booking Confirmed!</h1>
        </div>

        <!-- Content -->
        <div class="content">
            <p>Hello <strong>{{ $reservation->first_name }}</strong>,</p>
            <p>Thank you for your reservation with <strong>Rents.ma</strong>. Your booking has been successfully recorded.</p>

            <!-- WhatsApp / Contact Info Box -->
            <div class="notice-box">
                <p>📲 <strong>Next Steps:</strong> We will contact you shortly via <strong>WhatsApp</strong> or <strong>Email</strong> to confirm your exact pickup time and details.</p>
            </div>

            <!-- Booking Summary -->
            <h3 style="font-size: 16px; margin-bottom: 12px; color: #0F172A;">Reservation Summary</h3>
            <table class="details-table">
                <tr>
                    <td class="label">Booking ID</td>
                    <td class="value">#{{ $reservation->id }}</td>
                </tr>
                <tr>
                    <td class="label">Vehicle / Listing</td>
                    <td class="value">{{ $listing->title ?? $listing->name ?? 'Listing' }}</td>
                </tr>
                <tr>
                    <td class="label">Start Date</td>
                    <td class="value">{{ \Carbon\Carbon::parse($reservation->reservationstart)->format('M d, Y - H:i') }}</td>
                </tr>
                <tr>
                    <td class="label">End Date</td>
                    <td class="value">{{ \Carbon\Carbon::parse($reservation->reservationsend)->format('M d, Y - H:i') }}</td>
                </tr>
                <tr>
                    <td class="label">Payment Method</td>
                    <td class="value" style="text-transform: uppercase;">{{ $reservation->payment_method }}</td>
                </tr>
                <tr>
                    <td class="label">Total Amount</td>
                    <td class="value" style="color: #0284C7; font-size: 16px;">{{ number_format($reservation->total, 2) }} MAD</td>
                </tr>
            </table>

            <p style="font-size: 14px; color: #64748B;">If you have any immediate questions, feel free to reply directly to this email or reach out to our team.</p>
        </div>

        <!-- Footer -->
        <div class="footer">
            &copy; {{ date('Y') }} Rents.ma. All rights reserved.
        </div>
    </div>
</body>
</html>
