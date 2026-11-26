<?php
// Resolve the actual labels used by the PDP and recommendation partial.
$root = dirname(__DIR__);
$template = file_get_contents($root . '/resources/views/Item/SingleItem.twig');
$pattern = '~\{\{\s*trans\(["\']GuardiansBasicB2B::Template\.([\w]+)["\']\)\s*\}\}\s*<div><span[^>]*>\{\{\s*itemData\.item\.manufacturer\.name\s*\}\}~';
if (!preg_match($pattern, $template, $match)) {
    throw new RuntimeException('Manufacturer heading missing before the name');
}
$recommendations = file_get_contents($root . '/resources/views/Item/Partials/CrossSelling.twig');
if (!preg_match('~<h3[^>]*>\s*\{\{\s*trans\("GuardiansBasicB2B::Template\.([\w.]+)"\)~', $recommendations, $heading)) {
    throw new RuntimeException('Recommendation heading missing');
}
foreach (['de', 'en', 'fr', 'it', 'es'] as $language) {
    $text = file_get_contents($root . '/resources/lang/' . $language . '/Template.properties');
    foreach ([$match[1], $heading[1]] as $key) {
        if (preg_match_all('/^' . preg_quote($key, '/') . '[ \t]*=[ \t]*\S[^\r\n]*\r?$/m', $text) !== 1) {
            throw new RuntimeException("Missing, malformed or duplicate label $language/$key");
        }
    }
}
echo "10 storefront label lookups passed.\n";
