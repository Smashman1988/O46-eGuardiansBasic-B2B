<?php
// The listing tests predate the accessible controls, sticky pager and search heading
// fixes. Pin the accepted surrounding page while keeping the supplied historical
// product loop, cards and loader for comparison against today's entire output.
function expectedListingTemplate($name) {
    static $source = [];
    $files = [
        'Category.Item.CategoryItem'=>'Category/Item/CategoryItem.twig',
        'Category.Item.CategoryItemContent'=>'Category/Item/CategoryItemContent.twig',
        'Category.Item.Partials.Pagination'=>'Category/Item/Partials/Pagination.twig'
    ];
    if (!isset($files[$name])) throw new RuntimeException('Unknown historical template');
    if (!isset($source[$name])) {
        $output = shell_exec('git -C '.escapeshellarg(dirname(__DIR__)).' show 5d8756b:resources/views/'.$files[$name]);
        if (!is_string($output) || trim($output)==='') throw new RuntimeException('Missing historical listing reference '.$name);
        $source[$name] = $output;
    }
    return $source[$name];
}
function prepareHistoricalListingFrame($twig, $baseline, $renderOldStatus) {
    foreach (['Category.Item.CategoryItem','Category.Item.CategoryItemContent'] as $name) {
        $old = file_get_contents($baseline.'/'.str_replace('.','/',$name).'.twig');
        $frame = expectedListingTemplate($name);
        $list = '~<div class="category-product-list row".*?\{%\s*endfor\s*%\}\s*</div>~s';
        if (!preg_match($list,$old,$historical) || preg_match_all($list,$frame)!==1)
            throw new RuntimeException('Expected one historical product list in '.$name);
        $frame = preg_replace_callback($list, function () use ($historical) { return $historical[0]; }, $frame);
        if ($renderOldStatus) {
            $condition = "{% if request.get('quickViewItem') != 'true' %}";
            if (substr_count($frame,$condition)!==1) throw new RuntimeException('Missing fragment condition');
            $frame = str_replace($condition,'{% if true %}',$frame);
        }
        $twig->getLoader()->setTemplate('GuardiansBasicB2B::'.$name,$frame);
    }
}
