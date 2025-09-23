<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SeoGenerator
{
    // 🔑 Put your OpenAI key here (NOT recommended for production)
    private const OPENAI_KEY = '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';

    public static function generate($title, $description, $category, $city, $country)
    {
        $prompt = "
        You are an SEO assistant for a rental marketplace.
        Generate an SEO optimized title and meta description for a rental listing.

        Requirements:
        - The SEO title must be compelling, under 60 characters, and include the category and city.
        - The SEO meta description must be clear, persuasive, under 160 characters, and encourage clicks.
        - Focus on readability and click-through value.
        - Do not add quotes around the results.

        Listing:
        - Title: $title
        - Description: $description
        - Category: $category
        - City: $city
        - Country: $country

        Return JSON in this format:
        {
          \"seo_title\": \"...\",
          \"seo_description\": \"...\"
        }";

        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . self::OPENAI_KEY,
            'Content-Type'  => 'application/json',
        ])->post('https://api.openai.com/v1/chat/completions', [
            'model'     => 'gpt-4o-mini',
            'messages'  => [
                ['role' => 'system', 'content' => 'You are an SEO assistant for rental listings.'],
                ['role' => 'user', 'content' => $prompt],
            ],
            'temperature' => 0.7,
        ]);

        // 🔹 Log the raw API response for debugging
        Log::info('OpenAI Raw Response:', $response->json());

        if ($response->failed()) {
            Log::error('OpenAI API request failed', [
                'status' => $response->status(),
                'body'   => $response->body(),
            ]);

            return [
                'seo_title'       => substr($title, 0, 60),
                'seo_description' => substr(strip_tags($description), 0, 160),
            ];
        }

        $content = $response->json('choices.0.message.content');

        Log::info('OpenAI Parsed Content:', ['content' => $content]);

        return json_decode($content, true) ?: [
            'seo_title'       => substr($title, 0, 60),
            'seo_description' => substr(strip_tags($description), 0, 160),
        ];
    }
}
