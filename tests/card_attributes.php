<?php
// php tests/card_attributes.php <Twig autoloader> <report.json> [before-tag-template-dir]
namespace Plenty\Plugin\Templates\Extensions { class Twig_Extension {} }
namespace Plenty\Modules\Webshop\ItemSearch\SearchPresets {
    class VariationAttributeMap {
        public static function getSearchFactory($options) {
            if (array_keys($options) !== ['itemId','afterKey'] || ($options['afterKey'] !== null && !is_array($options['afterKey']))) {
                throw new \RuntimeException('Changed attribute search options');
            }
            return $options;
        }
    }
}
namespace {
// Twig 2 on PHP 8.4 cannot compile a closure name as a PHP expression.
class CardCallback {
    private $fn;
    public function __construct($fn) { $this->fn = $fn; }
    public function invoke(...$args) { return ($this->fn)(...$args); }
}
function callback($fn) { return [new CardCallback($fn),'invoke']; }
require $argv[1];
require __DIR__ . '/../src/Extensions/Base_Extension.php';
function check($ok, $msg) { if (!$ok) { throw new \RuntimeException($msg); } }
function pluginApp($class, $params = []) {
    global $service;
    if ($class === \GuardiansBasicB2B\Services\WishListAvailability::class) {
        require_once __DIR__.'/fixtures/WishStock.php';
        return fixtureWishStock($class);
    }
    if ($class === \UnexpectedValueException::class) { return new \UnexpectedValueException($params['message']); }
    check($class === \Plenty\Modules\Webshop\ItemSearch\Services\ItemSearchService::class, $class);
    return $service;
}
class AttributeService {
    public $batches = [], $singles = [], $omit = false, $lang = 'de';
    private function result($id) {
        $values = [['attributeValueId'=>10,'position'=>2,'name'=>$this->lang . '-L-' . $id], ['attributeValueId'=>11,'position'=>1,'name'=>$this->lang . '-M-' . $id]];
        $attributes = [['type'=>'image','values'=>[['position'=>1,'name'=>'blue']]]];
        if ($id % 3 === 1) { $attributes[] = ['attributeId'=>1,'name'=>'Größe','type'=>'box','values'=>$values]; }
        if ($id % 3 === 2) { $attributes = []; }
        $rows = [];
        foreach ($values as $i => $value) {
            $rows[] = ['variationId'=>$id * 10 + $i, 'isSalable'=>true, 'attributes'=>[['attributeId'=>1,'attributeValueId'=>10+$i]]];
        }
        return ['attributes'=>$attributes, 'variations'=>$rows, 'documents'=>[['id'=>$id]]];
    }
    public function getResult($factory) {
        $this->singles[] = $factory['itemId'];
        return $this->result($factory['itemId']);
    }
    public function getResults($factories) {
        $ids = array_column($factories,'itemId');
        $this->batches[] = $ids;
        $results = [];
        // The documented contract keys results by factory name, independently of order.
        foreach (array_reverse($factories, true) as $key=>$factory) {
            if (!$this->omit) { $results[$key] = $this->result($factory['itemId']); }
        }
        return $results;
    }
}
$service = new AttributeService();
$ext = (new \ReflectionClass(\GuardiansBasicB2B\Extensions\Base_Extension::class))->newInstanceWithoutConstructor();
$view = dirname(__DIR__) . '/resources/views/Category/Item/';
$prefix = 'GuardiansBasicB2B::Category.Item.Partials.';
$templates = ['layout'=>'{% block PageBody %}{% endblock %}', 'category'=>file_get_contents($view.'CategoryItem.twig'),
    'content'=>file_get_contents($view.'CategoryItemContent.twig'), 'simple'=>file_get_contents($view.'Partials/CategoryGridOnly.twig')];
foreach (['CategoryListItem','CategoryListItem2','CategoryAttributes','AllItemsLink','TagListCards'] as $name) {
    $templates[$prefix.$name] = file_get_contents($view.'Partials/'.$name.'.twig');
}
foreach (['Ceres::PageDesign.Macros.LayoutContainer','Ceres::PageDesign.Macros.ItemName',
    'GuardiansBasicB2B::Category.Macros.render-rating',$prefix.'Pagination',$prefix.'FacetFilter2',$prefix.'FacetFilter3'] as $name) {
    $templates[$name] = '';
}
$twig = new \Twig\Environment(new \Twig\Loader\ArrayLoader($templates));
foreach (['config','queryString','createSeoPage'] as $name) {
    $twig->addFunction(new \Twig\TwigFunction($name, callback(function () { return ''; })));
}
$twig->addFunction(new \Twig\TwigFunction('getPartial', callback(function () { return 'layout'; })));
$translationCalls = [];
$pathCalls = 0;
$twig->addFunction(new \Twig\TwigFunction('plugin_path', callback(function ($theme) use (&$pathCalls) { $pathCalls++; return ''; })));
$twig->addFunction(new \Twig\TwigFunction('trans', callback(function ($key) use (&$translationCalls) {
    $translationCalls[$key] = ($translationCalls[$key] ?? 0) + 1;
    return $key;
})));
$twig->addFunction(new \Twig\TwigFunction('getAttributesWithImages', [$ext,'getAttributesWithImages']));
$batch = false;
$twig->addFunction(new \Twig\TwigFunction('getCardAttributeMaps', callback(function ($ids, $firstBoxOnly = false) use ($ext,&$batch) {
    check($firstBoxOnly, 'Card templates must request the first box');
    return $batch ? $ext->getCardAttributeMaps($ids, $firstBoxOnly) : [];
})));
$twig->addFilter(new \Twig\TwigFilter('itemURL', callback(function ($data) { return '/product/'.($data['variation']['itemId'] ?? ''); })));
$twig->addFilter(new \Twig\TwigFilter('itemName', callback(function ($data) { return 'Product '.($data['variation']['itemId'] ?? ''); })));
$twig->addFilter(new \Twig\TwigFilter('orderByKey', callback(function ($rows,$key) {
    usort($rows,function ($a,$b) use ($key) { return $a[$key] <=> $b[$key]; }); return $rows;
})));
if (getenv('O46_WISH_CACHE_FIXTURES')) {
    $picker = file_get_contents(dirname(__DIR__).'/resources/views/Item/Partials/WishListPicker.twig');
    file_put_contents(getenv('O46_WISH_CACHE_FIXTURES').'/controls.html', $twig->createTemplate($picker)->render([]));
}
$report = [];
foreach (['category','content','simple'] as $template) {
    foreach ([1,2] as $page) {
        foreach ([0,1,12,24,48,66,100,500,'duplicates'] as $n) {
            $ids = $n === 'duplicates' ? [100,101,102,100] : ($n ? range(100,99+$n) : []);
            $items = [];
            foreach ($ids as $id) {
                $items[] = ['data'=>['variation'=>['id'=>10000+$id,'itemId'=>$id],'item'=>['id'=>$id],
                    'images'=>['all'=>[]], 'prices'=>['default'=>['unitPrice'=>['value'=>5,'formatted'=>'5 EUR']]]]];
            }
            $ctx = ['itemList'=>$items,'currentPage'=>$page,'itemCountTotal'=>count($ids),'category'=>['id'=>100]];
            foreach ([false,true] as $batch) {
                $service->batches = $service->singles = [];
                $html = $twig->render($template,$ctx);
                if (!$batch) {
                    check($service->singles === $ids && !$service->batches,'Single-card reference');
                    $reference = $html;
                    continue;
                }
                check($html === $reference,'Different markup in '.$template);
                check(substr_count($html,'data-eg-item="') === count($ids),'Rendered card count');
                if ($ids) {
                    check(strpos($html,'>de-M-100<') < strpos($html,'>de-L-100<') && strpos($html,'>de-M-100<') !== false,'Size order');
                    check(strpos($html,'5 EUR') !== false && strpos($html,'/product/100') !== false,'Price or product link');
                }
                if (count($ids) > 1) {
                    check(strpos($html,'Template.availsizeonesize') !== false,'Missing translated one-size fallback');
                    check(strpos($html,'>blue</span>') === false,'Image or color attribute displayed as a size');
                }
                check(!$service->singles && $service->batches === array_chunk(array_unique($ids),24),'Unexpected calls');
                if ($template === 'category' && $page === 1 && in_array($n,[12,24,66,100,500],true)) {
                    $forbidden = new class {
                        public function __call($name, $args) { throw new \RuntimeException('Personal service called on category: '.$name); }
                    };
                    foreach ([[],[1000,1030,1090],range(1000,5999)] as $savedIds) {
                        $visitor = ['services'=>['wishList'=>$forbidden,'basket'=>$forbidden],
                            'savedWishIds'=>$savedIds,'basketItems'=>['itemWishListIds'=>$savedIds]];
                        check($html === $twig->render($template,$visitor + $ctx),'Personal category HTML for '.$n.' cards');
                    }
                    $directory = getenv('O46_WISH_CACHE_FIXTURES');
                    if ($directory) file_put_contents($directory.'/cards-'.$n.'.html',$html);
                }
                $report[] = ['template'=>$template,'page'=>$page,'cards'=>count($ids),'before'=>count($ids),
                    'after'=>count($service->batches),'factories'=>count(array_unique($ids)),'sha256'=>hash('sha256',$html)];
            }
        }
    }
}
// Exercise the actual recommendation selection and card include, without the
// unrelated product/matrix data loaders. Compare to each card's existing fallback.
$single = file_get_contents(dirname(__DIR__).'/resources/views/Item/SingleItem.twig');
check(preg_match('/\{% set currentCategory =.*?(?=\n\s*<\/div>\n\s*(?:<div class="container">|\{% if pdpFeedbackCount is null))/s', $single, $match) === 1, 'Recommendation region');
$twig->getLoader()->setTemplate('recommendations', '{% if isQuickView %}'.$match[0].'{% endif %}');
$recommendations = [];
foreach (['de','en','fr','it','es'] as $language) {
    $service->lang = $language;
    foreach ([[],[100],[100,101,102,103,104],[101,102,103,104,105],[101,101,102,103,104]] as $ids) {
        foreach ([false,true] as $fullPage) {
            $documents = array_map(function ($id) { return ['data'=>['item'=>['id'=>$id],
                'variation'=>['id'=>10000+$id,'itemId'=>$id], 'images'=>['all'=>[]],
                'prices'=>['default'=>['unitPrice'=>['value'=>5,'formatted'=>'5 EUR']]]]]; }, $ids);
            $list = new class($documents) {
                public $calls = [], $documents;
                function __construct($documents) { $this->documents=$documents; }
                function getItemList(...$args) { $this->calls[]=$args; return ['documents'=>$this->documents]; }
            };
            $categoryService = new class { function getCurrentCategory() { return ['id'=>55]; } };
            $urlService = new class($language) {
                public $lang;
                function __construct($lang) { $this->lang=$lang; }
                function getCategoryURL($id) { check($id===55,'Category ID'); return $this; }
                function toAbsoluteUrl($prefix) { return 'https://example.test/'.($prefix?$this->lang.'/':'').'category/'; }
            };
            $context = ['isQuickView'=>$fullPage,'lang'=>$language,'itemData'=>['item'=>['id'=>100]],
                'services'=>['category'=>$categoryService,'itemList'=>$list,'url'=>$urlService]];
            $visible = $fullPage ? array_slice(array_values(array_filter($ids,function($id){return $id!==100;})),0,4) : [];
            foreach ([false,true] as $batch) {
                $service->batches=$service->singles=$list->calls=[];
                $html=preg_replace('/>\s+</','><',trim($twig->render('recommendations',$context)));
                check(count($list->calls)===($fullPage?1:0),'Recommendation query count');
                if ($fullPage) check($list->calls[0]===['category',55,'variation.position_desc',5],'Recommendation query changed');
                if (!$batch) { $reference=$html; check($service->singles===$visible,'Reference visible cards'); continue; }
                check($html===$reference,'Recommendation markup changed');
                check(!$service->singles,'Unexpected per-card attribute call');
                check($service->batches===($visible?[array_values(array_unique($visible))]:[]),'Batch must cover only visible unique cards');
                check(substr_count($html,'data-eg-item="')===count($visible),'Recommendation count');
                $recommendations[]=['lang'=>$language,'fullPage'=>$fullPage,'input'=>$ids,'visible'=>$visible,
                    'beforeCalls'=>count($visible),'afterCalls'=>count($service->batches),'sha256'=>hash('sha256',$html)];
            }
        }
    }
}
$service->lang = 'it';
check($ext->getCardAttributeMaps([100])[100]['attributes'][1]['values'][0]['name'] === 'it-L-100','Leaked another render language');
$tagLists = [];
foreach (['Homepage/Homepage'=>['12',15], 'StaticPages/Topseller'=>['8',50],
          'StaticPages/Neuheiten'=>['7',50], 'StaticPages/Abverkauf'=>['9',50]] as $path => [$tag, $limit]) {
    $source = file_get_contents(dirname(__DIR__).'/resources/views/'.$path.'.twig');
    $beforeTagSource = isset($argv[3]) && $argv[3] !== '-' ? file_get_contents($argv[3].'/'.basename($path).'.twig') : $source;
    $twig->getLoader()->setTemplate($path, $source);
    $twig->getLoader()->setTemplate($path.'.before', $beforeTagSource);
    foreach ([[], range(100, 99+$limit), [100,101,100]] as $ids) {
        $list = new class {
            public $documents = [], $calls = [];
            function getItemList(...$arguments) {
                $this->calls[] = $arguments;
                return ['documents' => $this->documents];
            }
        };
        foreach ($ids as $id) {
            $list->documents[] = ['data'=>['variation'=>['itemId'=>$id], 'item'=>['id'=>$id],
                'prices'=>['default'=>['unitPrice'=>['value'=>5,'formatted'=>'5 EUR']]]]];
        }
        foreach ([false, true] as $inherited) {
            $context = ['services'=>['itemList'=>$list]];
            if ($inherited) {
                $context['cardAttributeMap'] = ['attributes'=>[['type'=>'box',
                    'values'=>[['position'=>1, 'name'=>'Supplied size']]]]];
            }
            foreach ([false, true] as $batch) {
                $list->calls = $service->batches = $service->singles = [];
                $html = $twig->render($batch ? $path : $path.'.before', $context);
                check($list->calls === [['tag_list',$tag,'sorting.price.avg_asc',$limit]], 'Tag query changed');
                check(substr_count($html, 'data-eg-item="') === count($ids), 'Tag card count changed');
                if (!$batch) {
                    $reference = $html;
                    check($service->singles === ($inherited ? [] : $ids), 'Tag card fallback changed');
                    continue;
                }
                $expectedBatches = $inherited ? [] : array_chunk(array_unique($ids), 24);
                check($html === $reference && $service->batches === $expectedBatches && !$service->singles,
                    'Tag batching changed cards or search calls for '.$path);
                $tagLists[] = ['template'=>$path, 'cards'=>count($ids), 'inheritedMap'=>$inherited,
                    'callsBefore'=>$inherited ? 0 : count($ids), 'callsAfter'=>count($expectedBatches),
                    'sha256'=>hash('sha256',$html)];
            }
        }
    }
}
$tagContext = [];
if (isset($argv[4])) {
    foreach (['Homepage/Homepage'=>15,'StaticPages/Abverkauf'=>50,'StaticPages/Neuheiten'=>50,'StaticPages/Topseller'=>50] as $path=>$count) {
        $twig->getLoader()->setTemplate('prior',file_get_contents($argv[4].'/'.basename($path).'.twig'));
        $list = new class {
            public $documents;
            function getItemList(...$args) {return ['documents'=>$this->documents];}
        };
        $checkout = new class {
            public $reads;
            function getCurrencyData() {$this->reads++; return ['name'=>'CHF'];}
        };
        $list->documents = array_map(function ($id) {
            return ['data'=>['variation'=>['id'=>$id,'itemId'=>$id],'item'=>['manufacturer'=>['logo'=>'https://cdn02.outlet46.de/frontend/vendor/sample.jpg']],
                'images'=>['all'=>[['urlPreview'=>'/photo/'.($id % 2)]]],
                'prices'=>['default'=>['unitPrice'=>['value'=>5,'formatted'=>'5 CHF']]]]];
        },range(100,99+$count));
        $ctx = ['services'=>['itemList'=>$list,'checkout'=>$checkout],'cardAttributeMap'=>['attributes'=>[],'availableSizes'=>['any'=>true]]];
        foreach (['prior',$path] as $version) {
            $translationCalls=[]; $pathCalls=$checkout->reads=0;
            $html=$twig->render($version,$ctx);
            $after=$version !== 'prior';
            if ($path === 'StaticPages/Topseller' && getenv('O46_TAG_PREVIEW_DIR')) {
                file_put_contents(getenv('O46_TAG_PREVIEW_DIR').'/tags-'.($after?'after':'before').'.html',$html);
            }
            $onesize=$translationCalls['GuardiansBasicB2B::Template.availsizeonesize'] ?? 0;
            check($onesize===($after?1:$count),'One-size translation count '.$version);
            check(substr_count($html,'/images/vendors/sample.jpg')===$count,'Vendor logos '.$version);
            check(substr_count($html,'?currency=CHF')===($after?3*$count:0),'Currency links '.$version);
            check(substr_count(html_entity_decode($html),'currency=CHF&quickViewItem=true')===($after?$count:0),'Quickview currency '.$version);
            check(substr_count($html,'>GuardiansBasicB2B::Template.inbasket</button>')===($after?$count:0),'Button labels '.$version);
            $tagContext[$path][$after?'after':'before']=['oneSize'=>$onesize,'pluginPath'=>$pathCalls,'currency'=>$checkout->reads,'cards'=>$count];
        }
        $stats=$tagContext[$path];
        check($stats['before']['pluginPath']-$stats['after']['pluginPath']===$count-1,'Vendor path saving '.$path);
        check($stats['after']['currency']-$stats['before']['currency']===1,'One list-wide currency lookup '.$path);
    }
}
$service->omit = true;
try { $ext->getCardAttributeMaps([100]); throw new \RuntimeException('Missing map silently accepted'); }
catch (\UnexpectedValueException $expected) { check(strpos($expected->getMessage(),'100') !== false,'Wrong missing key'); }
// A continuation can add the only saved or salable ID. Preserve its labels and
// never resolve a truncated map to the first variant.
$service = new class {
    public $calls = [];
    function getResults($factories) {
        $this->calls[] = array_values($factories);
        $result = [];
        foreach ($factories as $key => $options) {
            $page = $options['afterKey']['page'] ?? 1;
            $id = $options['itemId'] * 10 + $page;
            $result[$key] = ['attributes'=>[['attributeId'=>9,'name'=>'Größe','type'=>'box',
                'values'=>[['attributeValueId'=>$page,'name'=>$page===1?'Grün':'Rot']]]],
                'variations'=>[['variationId'=>$id,'isSalable'=>$page===2,'unitName'=>'Paar',
                    'attributes'=>[['attributeId'=>9,'attributeValueId'=>$page]]]]];
            if ($page === 1) $result[$key]['afterKey'] = ['page'=>2];
        }
        return $result;
    }
};
require_once __DIR__.'/fixtures/WishStock.php';
$stock = fixtureWishStock(\GuardiansBasicB2B\Services\WishListAvailability::class);
$stock->groups = [];
$stock->blocked = [212];
$maps = $ext->getCardAttributeMaps([20,21,20],true);
check($stock->groups === [[202,212]], 'Both cards must share one availability check');
check(array_map('count',$service->calls) === [2,2], 'Continuation must batch distinct items');
foreach ([20,21] as $itemId) {
    $choice = $maps[$itemId]['wishChoices'];
    check(array_column($maps[$itemId]['attributes'][0]['values'], 'attributeValueId') === [1,2], 'Card size from the continuation is missing');
    check($maps[$itemId]['availableSizes']['any'] === ($itemId===20), 'Card sizes must use picker availability');
    check($choice['rows'] === [$itemId*10+1=>[false,[9=>1],'Paar'],$itemId*10+2=>[$itemId===20,[9=>2],'Paar']], 'Incomplete stock flags or variant IDs');
    check($choice['names'][9]['values'] === [1=>'Grün',2=>'Rot'] && !isset($choice['afterKey']), 'Incomplete labels or cursor');
}
file_put_contents($argv[2],json_encode(['renders'=>$report,'recommendations'=>$recommendations,'tagLists'=>$tagLists,'tagContext'=>$tagContext,'contextIsolation'=>true,'missingResult'=>true],JSON_PRETTY_PRINT));
echo count($report)." list, ".count($recommendations)." recommendation and ".count($tagLists)." tag-list matching renders, language isolation and missing-result check passed.\n";
}
