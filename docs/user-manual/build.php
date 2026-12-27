<?php

// Makes the PDFs from the Markdown files, with Chrome:  php docs/user-manual/build.php
// Set CHROME to the browser's path if it is not in the usual place.

require __DIR__.'/../../vendor/autoload.php';

use Illuminate\Filesystem\Filesystem;
use League\CommonMark\GithubFlavoredMarkdownConverter;

$chrome = getenv('CHROME') ?: 'C:/Program Files/Google/Chrome/Application/chrome.exe';
$css = <<<'CSS'
@page { size: A4; margin: 16mm 16mm 18mm; @bottom-center { content: counter(page); font: 9pt "Segoe UI", sans-serif; color: #64748b; } }
body { font: 10.5pt/1.6 "Segoe UI", "Nirmala UI", "Noto Sans Bengali", sans-serif; color: #1e293b; }
h1 { font-size: 24pt; line-height: 1.3; color: #0f172a; border-bottom: 3px solid #155dfc; padding-bottom: 4mm; }
h2 { font-size: 16pt; color: #0f172a; margin-top: 10mm; border-bottom: 1px solid #cbd5e1; padding-bottom: 1.5mm; }
h3 { font-size: 12.5pt; color: #1d4ed8; margin-top: 7mm; }
h2, h3, p:has(+ p > img) { break-after: avoid; }
/* The tenants' section can be handed out on its own */
#s16, #s17 { break-before: page; }
[lang=bn] ol { list-style-type: bengali; }
p, li { orphans: 3; widows: 3; }
li { margin: 1mm 0; }
img { display: block; max-width: 100%; max-height: 135mm; margin: 3mm auto; border: 1px solid #cbd5e1; border-radius: 4px; }
p:has(> img) { break-inside: avoid; text-align: center; }
p:has(> img + img) img { display: inline-block; margin: 3mm 4mm; }
img[src*="portal-"]:not([src*="portal-access"]) { max-height: 110mm; }
img[src*="login"], img[src*="renew"], img[src*="batch"] { max-height: 85mm; }
table { border-collapse: collapse; width: 100%; margin: 4mm 0; }
th, td { border: 1px solid #cbd5e1; padding: 1.8mm 2.5mm; text-align: left; vertical-align: top; }
th { background: #eef2ff; }
tr { break-inside: avoid; }
blockquote { margin: 4mm 0; padding: 1mm 4mm; background: #fffbeb; border-left: 4px solid #f59e0b; break-inside: avoid; }
code { font-family: Consolas, monospace; background: #f1f5f9; padding: 0 1mm; }
nav { break-after: page; }
nav p { font-weight: bold; font-size: 14pt; margin: 8mm 0 3mm; }
nav a { display: block; color: #1e293b; text-decoration: none; padding: 1.1mm 0; border-bottom: 1px dotted #cbd5e1; }
CSS;

foreach (['en' => 'Contents', 'bn' => 'সূচিপত্র'] as $lang => $contents) {
    $base = __DIR__."/user-manual-$lang";
    $html = (string) (new GithubFlavoredMarkdownConverter)->convert(file_get_contents("$base.md"));

    $links = '';
    $number = 0;
    $html = preg_replace_callback('~<h2>(.*?)</h2>~u', function (array $m) use (&$links, &$number) {
        $id = 's'.++$number;
        $links .= "<a href=\"#$id\">$m[1]</a>";

        return "<h2 id=\"$id\">$m[1]</h2>";
    }, $html);
    // The contents go after the introduction, before the first section
    $html = preg_replace('~<h2 ~', "<nav><p>$contents</p>$links</nav><h2 ", $html, 1);
    preg_match('~<h1>(.*?)</h1>~u', $html, $title);

    file_put_contents("$base.html", "<!doctype html><html lang=\"$lang\"><meta charset=\"utf-8\"><title>$title[1]</title><style>$css</style>$html</html>");
    $profile = sys_get_temp_dir().'/manual-chrome-'.getmypid();
    exec(implode(' ', array_map('escapeshellarg', [
        $chrome, '--headless=new', '--disable-gpu', "--user-data-dir=$profile", '--no-pdf-header-footer',
        '--generate-pdf-document-outline', "--print-to-pdf=$base.pdf", 'file:///'.str_replace('\\', '/', "$base.html"),
    ])).' 2>&1', $output, $code);
    unlink("$base.html");
    (new Filesystem)->deleteDirectory($profile);

    if ($code !== 0 || ! is_file("$base.pdf")) {
        fwrite(STDERR, implode("\n", $output)."\n");
        exit(1);
    }
    echo "$base.pdf\n";
}
