<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Review Received</title>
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
        .badge-review {
            display: inline-block;
            background-color: #fef9c3;
            color: #a16207;
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: bold;
            margin-bottom: 20px;
        }
        .stars {
            font-size: 22px;
            color: #f59e0b;
            margin-bottom: 10px;
        }
        .review-quote {
            background-color: #f8fafc;
            border-left: 4px solid #f59e0b;
            border-radius: 0 8px 8px 0;
            padding: 16px 20px;
            margin: 20px 0;
            font-style: italic;
            color: #334155;
            font-size: 15px;
            line-height: 1.5;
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
            <span class="badge-review">New Customer Review</span>
            <h2>You've got new feedback! ⭐</h2>
            <p>Hello Host,</p>
            <p>A customer has just left a review for your listing: <strong>{{ $review->listing->title ?? 'Rental Item' }}</strong>.</p>

            <div class="stars">
                @for ($i = 1; $i <= 5; $i++)
                    @if ($i <= ($review->rating ?? 5))
                        ★
                    @else
                        ☆
                    @endif
                @endfor
                <span style="font-size: 16px; color: #0f172a; font-weight: bold; margin-left: 6px;">
                    {{ number_format((float) ($review->rating ?? 5), 1) }} / 5
                </span>
            </div>

            @if(!empty($review->description))
                <div class="review-quote">
                    "{{ $review->description }}"
                </div>
            @endif

            <div class="details-box">
                <div class="details-row">
                    <span class="label">Renter Name:</span>
                    <span class="value">{{ $review->user->name ?? $review->author_name ?? 'Verified Renter' }}</span>
                </div>
                <div class="details-row">
                    <span class="label">Listing:</span>
                    <span class="value">{{ $review->listing->title ?? 'Listing' }}</span>
                </div>
                <div class="details-row">
                    <span class="label">Date:</span>
                    <span class="value">{{ \Carbon\Carbon::parse($review->created_at)->format('M d, Y') }}</span>
                </div>
            </div>

            <p>Maintaining high ratings increases your listing visibility and booking rates on Rents.ma!</p>

            <div class="btn-wrapper">
                <a href="https://accounts.rents.ma/review/detail-review/{{ $review->id }}" class="btn">View & Reply to Review</a>
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Rents.ma. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
