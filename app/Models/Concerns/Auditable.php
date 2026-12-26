<?php

namespace App\Models\Concerns;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;

/**
 * Writes an audit entry whenever the model is created, changed or deleted. Query-builder
 * updates such as Model::where(...)->update() fire no events and are not logged.
 */
trait Auditable
{
    protected static function bootAuditable(): void
    {
        static::created(fn (Model $model) => AuditLog::record('created', $model, $model->auditLabel()));

        static::updated(function (Model $model) {
            $changes = $model->auditValues(array_keys($model->getChanges()), withNew: true);

            if ($changes !== []) {
                AuditLog::record(isset($changes['voided_at']) ? 'voided' : 'updated', $model, $model->auditLabel(), $changes);
            }
        });

        // Keeps the last values, because the record itself is gone
        static::deleted(function (Model $model) {
            $filled = array_filter($model->getRawOriginal(), fn ($value) => $value !== null);
            AuditLog::record('deleted', $model, $model->auditLabel(), $model->auditValues(array_keys($filled), withNew: false));
        });
    }

    /** Attributes whose change is logged but whose value is not. */
    protected function auditHidden(): array
    {
        return [];
    }

    public function auditLabel(): string
    {
        foreach (['invoice_no', 'payment_no', 'advance_no', 'refund_no', 'flat_number', 'original_name', 'title', 'name'] as $attribute) {
            if (filled($this->getAttributes()[$attribute] ?? null)) {
                return (string) $this->getAttributes()[$attribute];
            }
        }

        return '#'.$this->getKey();
    }

    /**
     * @param  list<string>  $attributes
     * @return array<string, array{old: mixed, new: mixed}>
     */
    private function auditValues(array $attributes, bool $withNew): array
    {
        $skip = ['id', 'created_at', 'updated_at', 'remember_token', 'email_verified_at', 'path'];
        $values = [];

        foreach (array_diff($attributes, $skip) as $attribute) {
            $hidden = in_array($attribute, $this->auditHidden(), true);
            $values[$attribute] = [
                'old' => $hidden ? '[hidden]' : $this->auditValue($this->getRawOriginal($attribute)),
                'new' => match (true) {
                    ! $withNew => null,
                    $hidden => '[hidden]',
                    default => $this->auditValue($this->getAttributes()[$attribute] ?? null),
                },
            ];
        }

        return $values;
    }

    /** Dates are set with a midnight time that date columns do not keep. */
    private function auditValue(mixed $value): mixed
    {
        // A date object would be written in UTC, a day early for Bangladesh
        if ($value instanceof \DateTimeInterface) {
            $value = $value->format('Y-m-d H:i:s');
        }

        return is_string($value) ? preg_replace('/^(\d{4}-\d{2}-\d{2}) 00:00:00$/', '$1', $value) : $value;
    }
}
