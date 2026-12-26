<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = array_filter($request->only(['search', 'user_id', 'type', 'action', 'from', 'to']), fn ($value) => is_string($value) && $value !== '');

        $logs = AuditLog::query()
            ->when($filters['search'] ?? null, fn ($query, $search) => $query->where('subject_label', 'like', "%{$search}%"))
            ->when($filters['user_id'] ?? null, fn ($query, $id) => $query->where('user_id', $id))
            ->when($filters['type'] ?? null, fn ($query, $type) => $query->where('subject_type', $type))
            ->when($filters['action'] ?? null, fn ($query, $action) => $query->where('action', $action))
            ->when($this->date($filters['from'] ?? null), fn ($query, $from) => $query->where('created_at', '>=', $from->startOfDay()))
            ->when($this->date($filters['to'] ?? null), fn ($query, $to) => $query->where('created_at', '<=', $to->endOfDay()))
            ->latest('id')
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('admin/audit-logs/index', [
            'logs' => $logs,
            'filters' => (object) $filters,
            'users' => User::orderBy('name')->get(['id', 'name']),
            'types' => AuditLog::distinct()->orderBy('subject_type')->pluck('subject_type'),
        ]);
    }

    private function date(?string $value): ?\DateTimeInterface
    {
        return $value !== null && Date::hasFormat($value, 'Y-m-d') ? Date::createFromFormat('Y-m-d', $value) : null;
    }
}
