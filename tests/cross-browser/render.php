<?php
// Render the application's own Twig with storefront services replaced by deterministic inputs.
require $argv[1];
$root = dirname(__DIR__, 2);
$templates = [];
$views = $root.'/resources/views/';
foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($views)) as $file) {
    if ($file->getExtension() !== 'twig') continue;
    $name = 'GuardiansBasicB2B::'.str_replace(['/', '\\'], '.', substr($file->getPathname(), strlen($views), -5));
    $templates[$name] = $templates[$name.'.twig'] = file_get_contents($file->getPathname());
}
$twig = new Twig\Environment(new Twig\Loader\ArrayLoader($templates));
$service = new class {
    public $lang='de';
    function getCanonicalURL() { return '/scroll/'; }
    function getLanguage() { return $this->lang; }
    function getLanguageURLs() { return []; }
    function getCurrencyData() { return ['name'=>'EUR','symbol'=>'€']; }
    function shouldBeCached() { return true; }
    function getURLById($id) { return '/category-'.$id.'/'; }
    function get($id, $lang) { return ['id'=>$id,'details'=>[['name'=>'Information '.$id]]]; }
    function getURL($category) { return '/category-'.$category['id'].'/'; }
};
$labels = parse_ini_file($root.'/resources/lang/de/Template.properties', false, INI_SCANNER_RAW);
$twig->addFunction(new Twig\TwigFunction('trans', function ($key) use (&$labels) {return $labels[substr(strrchr($key,'.'),1)] ?? $key;}));
$twig->addFunction(new Twig\TwigFunction('plugin_path', fn($name) => '/plugin/'.$name));
require_once $root.'/src/Helper/SeoPage.php';
$twig->addFunction(new Twig\TwigFunction('createSeoPage', fn($template) => new GuardiansBasicB2B\Helper\SeoPage([], $template)));
$settings=[];
foreach ([1,2] as $i) {
    foreach (['ImageDesktop','ImageMobile'] as $size) $settings['GuardiansBasicB2B.homeSlider'.$size.'_'.$i]='/image/slide-'.$i.'.svg';
    $settings['GuardiansBasicB2B.homeSliderLink_'.$i]='/category-'.$i.'/';
    $settings['GuardiansBasicB2B.homeSliderLinkTxt_'.$i]='Kategorie '.$i;
}
$twig->addFunction(new Twig\TwigFunction('config', fn($key) => $settings[$key] ?? ''));
$twig->addFunction(new Twig\TwigFunction('queryString',fn($params) => '?'.http_build_query($params)));
$twig->addFilter(new Twig\TwigFilter('itemName', fn($item) => 'Laufschuh'));
$context = ['services'=>array_fill_keys(['localizationRepository','checkout','template','category'], $service),
    'lang'=>'de','pdpBasketForHeader'=>[],'vuejs'=>[],'category'=>['id'=>1],'newsletterUrl'=>'/newsletter/','consentRequired'=>false];
$twig->addGlobal('services', $context['services']);
function fragment($source, $start, $end) {
    $a=strpos($source,$start);
    $b=$a===false ? false : strpos($source,$end,$a+strlen($start));
    if ($a===false || $b===false) throw new RuntimeException('Theme fragment changed: '.$start);
    return substr($source,$a,$b-$a);
}
$result=[];
// Compile the complete production Head for each page type before extracting its style elements.
foreach (['home'=>'tpl.home','category'=>'tpl.category.item','item'=>'tpl.item'] as $kind=>$template) {
    $headContext = ['isQuickView'=>true, 'isItem'=>$kind === 'item', 'currentTemplate'=>$template,
                    'rendersItemGrid'=>true] + $context;
    $head = $twig->render('GuardiansBasicB2B::PageDesign.Partials.Head', $headContext);
    preg_match_all('~<style\b[^>]*>[\s\S]*?</style>~i', $head, $styles);
    if (count($styles[0]) < 2) throw new RuntimeException('Missing rendered header styles for '.$kind);
    $result['styles'][$kind] = implode("\n", $styles[0]);
}

foreach (['header'=>'PageDesign.Partials.Header.Header','footer'=>'PageDesign.Partials.Footer','contact'=>'PageDesign.Components.ContactWidget','newsletter'=>'PageDesign.Components.NewsletterPopup'] as $key=>$name)
    $result[$key]=$twig->render('GuardiansBasicB2B::'.$name,$context);
$category=$templates['GuardiansBasicB2B::Category.Item.CategoryItemContent'];
$result['controls']=$twig->createTemplate(fragment($category,'<div class="row d-lg-none">','{% include'))->render($context);
$layout=$templates['GuardiansBasicB2B::PageDesign.PageDesign'];
// Include the complete nested modal body up to the matching closing div.
function divSource($source, $opening) {
    $start = strpos($source, $opening);
    if ($start === false) throw new RuntimeException($opening);
    $offset = $start;
    $depth = 0;
    do {
        if (!preg_match('~</?div\b[^>]*>~i', $source, $tag, PREG_OFFSET_CAPTURE, $offset)) {
            throw new RuntimeException('Unbalanced div in '.$opening);
        }
        [$text, $position] = $tag[0];
        $depth += str_starts_with($text, '</') ? -1 : 1;
        $offset = $position + strlen($text);
    } while ($depth > 0);
    return substr($source, $start, $offset-$start);
}
foreach (['modal-cross'=>'modal fade modal-cross','dynamicModal'=>'modal dynamicModal'] as $dialog=>$classes) {
    $source = divSource($layout, '<div class="'.$classes.'"');
    $result[$dialog] = $twig->createTemplate($source)->render($context);
}
preg_match('~<div class="eg-backdrop transition"[^>]+></div>~',$layout,$match);
$result['backdrop']=$match[0];
$pdp=$templates['GuardiansBasicB2B::Item.SingleItem'];
$gallery=fragment($pdp,'<div class="col-12 col-xl-6 pull-lg-left stickyarticle','{% endif %}' . "\n" . '           {% if isQuickView');
$images=[];
foreach (['blue','green','red'] as $color) {
    $url='/image/'.$color.'.svg';
    $images[]=array_fill_keys(['url','urlMiddle','urlSecondPreview','urlPreview'],$url);
}
$result['gallery']=$twig->createTemplate($gallery)->render(['sortedItemImages'=>$images,'mainImg'=>$images[0],'galleryCount'=>count($images),'itemData'=>[]]);
$matrix = divSource($pdp, '<div class="eg-size-matrix"');
$colors = [['id'=>1,'name'=>'Grün','imageUrl'=>'/image/green.svg'],['id'=>2,'name'=>'Rot','imageUrl'=>'/image/red.svg']];
$result['variations'] = array_map(fn($c) => ['variationId'=>100+$c['id'],'attributes'=>[['attributeId'=>9,'attributeValueId'=>$c['id']]]], $colors);
$result['wishPicker'] = $twig->render('GuardiansBasicB2B::Item.Partials.WishListPicker', [
    'itemData'=>['variation'=>['id'=>101],'filter'=>['isSalable'=>true],'stock'=>['net'=>5]],
    'variationsWithAttributes'=>$result['variations'],
    'itemAttributes'=>['attributes'=>[9=>['name'=>'Farbe','values'=>[1=>'Grün',2=>'Rot']]]]
] + $context);
$result['matrix'] = $twig->createTemplate($matrix)->render(['mode'=>'color','hasColor'=>true,'colorAttr'=>['attributeId'=>9,'values'=>$colors], 'variationsWithAttributes'=>$result['variations']]);
$result['singleGallery']=$twig->createTemplate($gallery)->render(['sortedItemImages'=>[$images[0]],'mainImg'=>$images[0],'galleryCount'=>1,'itemData'=>[]]);
$homepage=$templates['GuardiansBasicB2B::Homepage.Homepage'];
$result['slider']=$twig->createTemplate(fragment($homepage,'<section class="section-slider-wrap">','<section class="section-banner-first">'))->render($context);
$sortMenu=divSource($category,'<div class="eg-dropdown eg-dropdown-sort');
$sortOptions=['relevance'=>'Relevanz','name_desc'=>'Name Z–A'];
foreach (array_keys($sortOptions) as $sort) {
    $result['sorting'][$sort]=$twig->createTemplate($sortMenu)->render(['query'=>['sorting'=>$sort],'canonicalURL'=>'/search/',
        'searchOptions'=>['defaultSorting'=>'relevance','sorting'=>$sortOptions]]);
}
foreach (['de','en','fr','it','es'] as $lang) {
    $service->lang=$lang;
    $context['lang']=$lang;
    $labels=parse_ini_file($root.'/resources/lang/'.$lang.'/Template.properties',false,INI_SCANNER_RAW);
    $result['languages'][$lang]=[
        'languageWidget'=>$twig->createTemplate(file_get_contents(__DIR__.'/fixtures/ShopBuilder-Sprache.twig'))->render($context),
        'currencyWidget'=>$twig->createTemplate(file_get_contents(__DIR__.'/fixtures/ShopBuilder-Waehrung.twig'))->render($context),
        'header'=>$twig->render('GuardiansBasicB2B::PageDesign.Partials.Header.Header',$context),
        'controls'=>$twig->createTemplate(fragment($category,'<div class="row d-lg-none">','{% include'))->render($context)
    ];
}
// Render the production PageBody wrapper, including the native widget's unconfigured case.
$couponWrapper = fragment($layout, '{% if hasCheckoutWidgets and isVueView %}', '{% endblock %}');
// The first such condition around PageBody closes immediately after the block.
$couponWrapper = substr($couponWrapper, strrpos($couponWrapper, '{% if hasCheckoutWidgets and isVueView %}')).'{% endblock %}{% endif %}';
$twig->getLoader()->setTemplate('fixture-coupon-wrapper', $couponWrapper);
foreach (['de','en','fr','it','es'] as $language) {
    $labels = parse_ini_file($root.'/resources/lang/'.$language.'/Template.properties',false,INI_SCANNER_RAW);
    foreach (['basket'=>[true,true], 'checkout'=>[true,true], 'unconfigured'=>[true,false], 'other'=>[false,true]] as $route=>[$eligible,$widget]) {
        $child = '{% extends "fixture-coupon-wrapper" %}{% block PageBody %}'.($widget ? '<coupon></coupon>' : '<p>Content</p>').'{% endblock %}';
        $result['coupons'][$language][$route] = trim($twig->createTemplate($child)->render(['hasCheckoutWidgets'=>$eligible,'isVueView'=>true]));
    }
}
$labels = parse_ini_file($root.'/resources/lang/de/Template.properties',false,INI_SCANNER_RAW);
foreach (['suche'=>[1,2,3], 'kategorie'=>[205,206,205]] as $kind=>[$page,$before,$after]) {
    foreach (['vorher'=>$before,'nachher'=>$after] as $version=>$max) {
        $result['transferPagination'][$kind][$version] = $twig->render('GuardiansBasicB2B::Category.Item.Partials.Pagination', [
            'currentPage'=>$page,'pageMax'=>$max,'compactPagination'=>true,'services'=>['url'=>$service]
        ]);
    }
}
echo json_encode($result,JSON_THROW_ON_ERROR);

