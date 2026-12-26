<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreDocumentRequest;
use App\Models\Document;
use App\Models\Lease;
use App\Models\Tenant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Documents are reached through their tenant or lease, whose permissions apply. The routes
 * use scoped bindings, so a document of another owner is not found.
 */
class DocumentController extends Controller
{
    public function tenantIndex(Tenant $tenant): Response
    {
        return Inertia::render('admin/tenants/documents', [
            'tenant' => $tenant->only(['id', 'name', 'phone']),
            'documents' => $tenant->documents()->with('uploadedBy:id,name')->get(),
            'documentOptions' => self::formOptions(),
        ]);
    }

    public function storeForTenant(StoreDocumentRequest $request, Tenant $tenant): RedirectResponse
    {
        return $this->store($request, $tenant);
    }

    public function showForTenant(Tenant $tenant, Document $document): StreamedResponse
    {
        return $this->stream($document);
    }

    public function destroyForTenant(Tenant $tenant, Document $document): RedirectResponse
    {
        return $this->destroy($document);
    }

    public function storeForLease(StoreDocumentRequest $request, Lease $lease): RedirectResponse
    {
        return $this->store($request, $lease);
    }

    public function showForLease(Lease $lease, Document $document): StreamedResponse
    {
        return $this->stream($document);
    }

    public function destroyForLease(Lease $lease, Document $document): RedirectResponse
    {
        return $this->destroy($document);
    }

    /** @return array{categories: array<string, string>, max_mb: float} */
    public static function formOptions(): array
    {
        return ['categories' => Document::CATEGORIES, 'max_mb' => StoreDocumentRequest::maxMegabytes()];
    }

    private function store(StoreDocumentRequest $request, Tenant|Lease $owner): RedirectResponse
    {
        $file = $request->file('file');

        $owner->documents()->create([
            'category' => $request->validated('category'),
            'original_name' => mb_substr($file->getClientOriginalName(), -255),
            'path' => $file->store('documents', Document::DISK),
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
            'uploaded_by_user_id' => $request->user()->id,
        ]);

        return back()->with('success', 'Document uploaded.');
    }

    private function stream(Document $document): StreamedResponse
    {
        $disk = Storage::disk(Document::DISK);

        abort_unless($disk->exists($document->path), 404);

        return $disk->response($document->path, $document->original_name, [
            'Content-Type' => $document->mime_type,
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    private function destroy(Document $document): RedirectResponse
    {
        $document->delete();

        return back()->with('success', "Document '{$document->original_name}' deleted.");
    }
}
