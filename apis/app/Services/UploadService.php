<?php

namespace App\Services;

use App\Exceptions\BusinessException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Safe image storage used by avatars and course thumbnails.
 *
 * - The client file name and extension are ignored (path traversal / double
 *   extension tricks); the extension comes from the sniffed MIME type.
 * - The image is decoded and re-encoded with GD when available, which drops
 *   EXIF/GPS metadata and any payload appended to a polyglot file.
 */
class UploadService
{
    private const MIME_EXTENSIONS = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];

    public function replaceImage(UploadedFile $file, string $folder, ?string $oldPath = null): string
    {
        $mime = $file->getMimeType();
        $extension = self::MIME_EXTENSIONS[$mime] ?? throw BusinessException::make('invalid_image', 'Only JPG, PNG or WEBP images are allowed.');

        $disk = Storage::disk(config('edutech.uploads.disk'));
        $path = $folder.'/'.now()->format('Y/m').'/'.Str::random(40).'.'.$extension;

        $disk->put($path, $this->sanitisedBytes($file, $mime), ['visibility' => 'public']);

        if ($oldPath) {
            $disk->delete($oldPath);
        }

        return $path;
    }

    public static function url(?string $path): ?string
    {
        return $path ? Storage::disk(config('edutech.uploads.disk'))->url($path) : null;
    }

    private function sanitisedBytes(UploadedFile $file, string $mime): string
    {
        $raw = (string) file_get_contents($file->getRealPath());

        if (! function_exists('imagecreatefromstring') || ($mime === 'image/webp' && ! function_exists('imagewebp'))) {
            return $raw;
        }

        $image = @imagecreatefromstring($raw);
        if ($image === false) {
            throw BusinessException::make('invalid_image', 'The uploaded file is not a valid image.');
        }

        imagesavealpha($image, true);

        ob_start();
        match ($mime) {
            'image/png' => imagepng($image, null, 6),
            'image/webp' => imagewebp($image, null, 85),
            default => imagejpeg($image, null, 85),
        };
        imagedestroy($image);

        return (string) ob_get_clean();
    }
}
