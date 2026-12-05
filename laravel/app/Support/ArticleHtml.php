<?php

namespace App\Support;

use DOMDocument;
use DOMElement;
use DOMNode;

/**
 * Cleans article HTML before it is saved. The public site inserts article content as raw HTML
 * (next/src/components/markdown), so whatever is stored runs on rents.ma. Only formatting tags
 * and safe attributes are kept; scripts, styles, iframes, event handlers (onclick...) and
 * javascript: links are removed. No extra package: PHP's DOM parser.
 *
 * cleanSeller(): the same for text written by companies (listing and store descriptions, tour
 * steps), which rents.ma also inserts as HTML: they were saved as sent, so any company could add a
 * script that ran for every visitor. Links and pictures are removed too (the portal forms refuse them).
 */
class ArticleHtml
{
    private const TAGS = [
        'p', 'br', 'hr', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'u', 's', 'blockquote', 'code', 'pre',
        'ul', 'ol', 'li', 'a', 'img', 'figure', 'figcaption', 'span', 'div',
        'table', 'thead', 'tbody', 'tr', 'th', 'td',
    ];
    private const ATTRS = [
        'a' => ['href', 'title', 'target', 'rel'],
        'img' => ['src', 'alt', 'title', 'width', 'height', 'loading'],
        'th' => ['colspan', 'rowspan'],
        'td' => ['colspan', 'rowspan'],
    ];
    /** Elements removed with everything inside them. */
    private const DROP = ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'textarea', 'select', 'svg', 'math', 'link', 'meta', 'base'];
    /** Company text: pictures removed, links and figures unwrapped (text kept), the editor's h5 kept */
    private const SELLER_DROP = ['img'];
    private const SELLER_UNWRAP = ['a', 'figure', 'figcaption'];
    private const SELLER_TAGS = ['h5'];

    public static function cleanSeller($html): ?string
    {
        return $html === null ? null : self::clean((string) $html, true);
    }

    public static function clean(string $html, bool $seller = false): string
    {
        $html = trim($html);
        if ($html === '') {
            return '';
        }

        $doc = new DOMDocument();
        $previous = libxml_use_internal_errors(true);
        $doc->loadHTML('<?xml encoding="utf-8"?><div id="__root">' . $html . '</div>', LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD | LIBXML_NONET);
        libxml_clear_errors();
        libxml_use_internal_errors($previous);

        $root = $doc->getElementById('__root');
        if (!$root) {
            return '';
        }
        self::walk($root, $seller);

        $out = '';
        foreach ($root->childNodes as $child) {
            $out .= $doc->saveHTML($child);
        }
        return trim($out);
    }

    private static function walk(DOMNode $node, bool $seller = false): void
    {
        // copy: the list changes while nodes are removed / unwrapped
        foreach (iterator_to_array($node->childNodes) as $child) {
            if ($child->nodeType === XML_COMMENT_NODE || $child->nodeType === XML_PI_NODE) {
                $node->removeChild($child);
                continue;
            }
            if (!$child instanceof DOMElement) {
                continue;
            }
            $tag = strtolower($child->tagName);

            if (in_array($tag, self::DROP, true) || ($seller && in_array($tag, self::SELLER_DROP, true))) {
                $node->removeChild($child);
                continue;
            }
            self::walk($child, $seller);

            $known = in_array($tag, self::TAGS, true) || ($seller && in_array($tag, self::SELLER_TAGS, true));
            if (!$known || ($seller && in_array($tag, self::SELLER_UNWRAP, true))) {
                // unknown tag (e.g. <font>, <center>): keep its text, drop the tag
                while ($child->firstChild) {
                    $node->insertBefore($child->firstChild, $child);
                }
                $node->removeChild($child);
                continue;
            }

            // class: the editor's own class names (styling only, can't run code)
            $allowed = array_merge(['class'], self::ATTRS[$tag] ?? []);
            foreach (iterator_to_array($child->attributes) as $attr) {
                $name = strtolower($attr->name);
                $value = trim($attr->value);
                $unsafeUrl = in_array($name, ['href', 'src'], true)
                    && !preg_match('#^(https?://|/|\#|mailto:|tel:)#i', $value);
                if (!in_array($name, $allowed, true) || $unsafeUrl) {
                    $child->removeAttribute($attr->name);
                }
            }
            // new-tab links: make sure the opened page can't control this one (keep the rest of rel)
            if ($tag === 'a' && $child->getAttribute('target') === '_blank') {
                $rel = trim($child->getAttribute('rel'));
                if (!preg_match('/\bnoopener\b/i', $rel)) {
                    $child->setAttribute('rel', trim($rel . ' noopener'));
                }
            }
        }
    }
}
