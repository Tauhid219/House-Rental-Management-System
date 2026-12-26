<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Notice;
use App\Models\Tenant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NoticeController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('admin/notices/index', [
            'notices' => Notice::with(['tenant:id,name', 'createdBy:id,name'])->withCount('reads')->latest('id')->paginate(15),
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

        Notice::create($data + ['created_by_user_id' => $request->user()->id]);

        return back()->with('success', 'Notice sent.');
    }

    public function destroy(Notice $notice): RedirectResponse
    {
        $notice->delete();

        return back()->with('success', "Notice '{$notice->title}' deleted.");
    }
}
