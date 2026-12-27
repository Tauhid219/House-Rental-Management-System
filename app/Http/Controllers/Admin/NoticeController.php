<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Notice;
use App\Models\Tenant;
use App\Support\NoticePush;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NoticeController extends Controller
{
    public function index(Request $request): Response
    {
        $tab = $request->query('tab') === 'reminders' ? 'reminders' : 'written';
        $notices = Notice::with(['tenant:id,name', 'createdBy:id,name'])
            ->withCount('reads')
            ->withExists(['reminder as still_shown' => fn (Builder $query) => $query->current()])
            ->has('reminder', $tab === 'reminders' ? '>=' : '<', 1)
            ->latest('id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/notices/index', [
            'tab' => $tab,
            'notices' => $notices,
            'tenants' => $request->user()->can('create notices') ? Tenant::orderBy('name')->get(['id', 'name', 'phone']) : [],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'body' => ['required', 'string', 'max:5000'],
            'tenant_id' => ['nullable', 'integer', 'exists:tenants,id'],
        ]);

        NoticePush::send(Notice::create($data + ['created_by_user_id' => $request->user()->id]));

        return back()->with('success', 'Notice sent.');
    }

    public function destroy(Notice $notice): RedirectResponse
    {
        $notice->delete();

        return back()->with('success', "Notice '{$notice->title}' deleted.");
    }
}
