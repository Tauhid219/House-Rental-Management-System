<?php

namespace App\Http\Requests\Admin;

use App\Models\Document;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Rule;

class StoreDocumentRequest extends FormRequest
{
    /** PHP's default upload limit. The form shrinks photos before sending them, so this mostly concerns PDFs. */
    private const MAX_KILOBYTES = 2048;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'category' => ['required', Rule::in(array_keys(Document::CATEGORIES))],
            'file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png,webp', 'max:'.self::MAX_KILOBYTES],
        ];
    }

    public function messages(): array
    {
        $limit = self::maxMegabytes();

        return [
            'file.uploaded' => "The file could not be uploaded. The largest file this server accepts is {$limit} MB.",
            'file.max' => "The file may not be larger than {$limit} MB.",
            'file.mimes' => 'Choose a PDF, JPG, PNG or WebP file.',
        ];
    }

    /** The smaller of our limit and PHP's own upload limit. */
    public static function maxMegabytes(): float
    {
        return round(min(self::MAX_KILOBYTES * 1024, UploadedFile::getMaxFilesize()) / 1048576, 1);
    }
}
