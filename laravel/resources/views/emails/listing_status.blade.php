<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Listing Status Update</title>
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
        .badge-approved {
            display: inline-block;
            background-color: #dcfce7;
            color: #15803d;
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: bold;
            margin-bottom: 20px;
        }
        .badge-rejected {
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
        .reason-box {
            background-color: #fef2f2;
            border-left: 4px solid #dc2626;
            border-radius: 0 8px 8px 0;
            padding: 16px 20px;
            margin: 20px 0;
            color: #991b1b;
            font-size: 14px;
            line-height: 1.5;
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
        .btn-dark {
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
            @if($status === 'approved')
                <span class="badge-approved">✓ Listing Approved</span>
                <h2>Your listing is now live! 🚀</h2>
                <p>Hello Host,</p>
                <p>Great news! Your listing <strong>"{{ $listing->title ?? 'Rental Item' }}"</strong> has passed admin review and is now published on <strong>Rents.ma</strong>.</p>
            @else
                <span class="badge-rejected">⚠️ Action Required</span>
                <h2>Updates needed for your listing</h2>
                <p>Hello Host,</p>
                <p>Our moderation team reviewed your listing <strong>"{{ $listing->title ?? 'Rental Item' }}"</strong>, but we need a few updates before it can go live.</p>

                @if(!empty($reason))
                    <div class="reason-box">
                        <strong>Reason from Review Team:</strong><br>
                        {{ $reason }}
                    </div>
                @endif
            @endif

            <div class="details-box">
                <div class="details-row">
                    <span class="label">Listing Title:</span>
                    <span class="value">{{ $listing->title ?? 'Rental Listing' }}</span>
                </div>
                <div class="details-row">
                    <span class="label">Category:</span>
                    <span class="value">{{ ucfirst($listing->category ?? 'General') }}</span>
                </div>
                @if(isset($listing->price))
                <div class="details-row">
                    <span class="label">Price per day:</span>
                    <span class="value">{{ number_format($listing->price, 2) }} MAD</span>
                </div>
                @endif
            </div>

            <div class="btn-wrapper">
                @if($status === 'approved')
                    <a href="https://accounts.rents.ma/listing/all" class="btn-blue">View Public Listing</a>
                @else
                    <a href="https://accounts.rents.ma/listing/all" class="btn-dark">Edit & Resubmit Listing</a>
                @endif
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Rents.ma. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
