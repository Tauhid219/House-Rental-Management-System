<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/** A scan or file belonging to a tenant or a lease, kept on the private disk. */
class Document extends Model
{
    use Auditable;

    public const DISK = 'local';

    /** @var array<string, string> */
    public const CATEGORIES = [
        'nid' => 'NID or passport',
        'photo' => 'Photo',
        'agreement' => 'Rental agreement',
        'police_form' => 'Police tenant form',
        'other' => 'Other',
    ];

    protected $fillable = [
        'category',
        'original_name',
        'path',
        'mime_type',
        'size',
        'uploaded_by_user_id',
    ];

    protected $hidden = ['path'];

    protected static function booted(): void
    {
        // After commit, so a rolled-back delete does not lose the file
        static::deleted(fn (Document $document) => DB::afterCommit(
            fn () => Storage::disk(self::DISK)->delete($document->path)
        ));
    }

    public function documentable(): MorphTo
    {
        return $this->morphTo();
    }

    public function uploadedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by_user_id');
    }
}
