<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ManualController extends Controller
{
    /** The user manual, opened in the browser. Made by docs/user-manual/build.php. */
    public function __invoke(string $language): BinaryFileResponse
    {
        $name = "user-manual-{$language}.pdf";

        return response()->file(base_path("docs/user-manual/{$name}"), [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => "inline; filename=\"{$name}\"",
        ]);
    }
}
