<?php

namespace App\Models\Concerns;

use App\Models\Document;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphMany;

trait HasDocuments
{
    protected static function bootHasDocuments(): void
    {
        // One by one, so each file is removed too
        static::deleting(fn (Model $model) => $model->documents()->get()->each->delete());
    }

    public function documents(): MorphMany
    {
        return $this->morphMany(Document::class, 'documentable')->latest('id');
    }
}
