<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\Notice;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class NoticeController extends Controller
{
    /** Opening the list marks its notices as read. */
    public function __invoke(Request $request): Response
    {
        $tenant = $request->user()->tenant;
        $notices = Notice::visibleTo($tenant)->latest('id')->limit(100)->get();
        $unread = Notice::unreadBy($tenant)->pluck('id');

        // Ignoring duplicates, because the list may be opened twice at the same moment
        DB::table('notice_reads')->insertOrIgnore($unread->map(fn (int $id) => [
            'notice_id' => $id,
            'tenant_id' => $tenant->id,
            'read_at' => now(),
        ])->all());

        return Inertia::render('portal/notices', [
            'notices' => $notices->map(fn (Notice $notice) => [
                'id' => $notice->id,
                'title' => $notice->title,
                'body' => $notice->body,
                'date' => $notice->created_at->toDateString(),
                'personal' => $notice->tenant_id !== null,
                'unread' => $unread->contains($notice->id),
            ]),
        ]);
    }
}
