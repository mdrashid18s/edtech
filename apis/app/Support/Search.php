<?php

namespace App\Support;

/**
 * Normalises free-text search input before it reaches a query.
 */
final class Search
{
    /** Escape LIKE wildcards so "%" or "_" typed by a user match literally. */
    public static function like(string $term): string
    {
        return '%'.addcslashes(self::clean($term), '%_\\').'%';
    }

    /**
     * Boolean-mode FULLTEXT expression with operator characters stripped.
     * Returns '' when no word reaches InnoDB's minimum token size (3), so the
     * caller can fall back to LIKE.
     */
    public static function fullText(string $term): string
    {
        $words = preg_split('/\s+/', preg_replace('/[+\-><()~*"@]+/', ' ', self::clean($term)), -1, PREG_SPLIT_NO_EMPTY);
        $words = array_filter($words, fn (string $w) => mb_strlen($w) >= 3);

        return implode(' ', array_map(fn (string $w) => '+'.$w.'*', array_slice($words, 0, 8)));
    }

    public static function clean(string $term): string
    {
        return mb_substr(trim(strip_tags($term)), 0, 100);
    }
}
