<?php
// php tests/provider_overrides.php <before-provider.php> <report.json>
namespace Plenty\Plugin {
    class ServiceProvider { function getApplication(){return $GLOBALS['providerApp'];} }
    class ConfigRepository { public $value; function __construct($v){$this->value=$v;} function get($key){return $this->value;} }
}
namespace Plenty\Plugin\Templates { class Twig { public $extensions=[]; function addExtension($x){$this->extensions[]=$x;} } }
namespace Plenty\Plugin\Events { class Dispatcher { public $listeners=[]; function listen($e,$f,$p=0){$this->listeners[]=[$e,$f,$p];} } }
namespace IO\Helper { class TemplateContainer { public $data=[]; function setTemplate($x){$this->data['template']=$x;} function setContext($x){$this->data['context']=$x;} } }
namespace IO\Extensions\Functions { class Partial { public $data=[]; function set($k,$v){$this->data[] = [$k,$v];} } }
namespace Plenty\Modules\Webshop\Contracts {
    class SessionStorageRepositoryContract {
        const GUEST_WISHLIST_MIGRATION='migration';
        public $values=['migration'=>true];
        function getSessionValue($key){return $this->values[$key];}
        function setSessionValue($key,$value){$this->values[$key]=$value;}
    }
}
namespace GuardiansBasicB2B\Services {
    class WishListMigration { public $contacts=[]; function beforeNativeMigration($id){$this->contacts[]=$id;} }
}
namespace GuardiansBasicB2B\Services { class EnglishTextSearch { public static $active=false; static function applies(){return self::$active;} } }
namespace Plenty\Modules\Webshop\Consent\Contracts { class ConsentRepositoryContract { public $calls=[]; function registerConsent(...$x){$this->calls[]=$x;} } }
namespace Plenty\Modules\Webshop\ItemSearch\Helpers { class ResultFieldTemplate {
    const TEMPLATE_LIST_ITEM=1,TEMPLATE_SINGLE_ITEM=2,TEMPLATE_BASKET_ITEM=3,TEMPLATE_AUTOCOMPLETE_ITEM_LIST=4,TEMPLATE_CATEGORY_TREE=5,TEMPLATE_VARIATION_ATTRIBUTE_MAP=6;
    public $data=[]; function setTemplates($x){$this->data=$x;}
} }
namespace {
function pluginApp($class){return $GLOBALS['providerServices'][$class]??($GLOBALS['providerServices'][$class]=new $class());}
require dirname(__DIR__).'/src/Providers/GuardiansBasicServiceProvider.php';
$old=file_get_contents($argv[1]);
$old=str_replace('class GuardiansBasicServiceProvider extends','class BeforeProvider extends',$old);
eval(substr($old,5));
$keys=['head','header','page_design','footer','homepage','category_content','category_item','basket','checkout','order_confirmation','login','register','item','category_view','my_account','cancellation_rights','legal_disclosure','privacy_policy','terms_conditions','item_not_found','page_not_found'];
$configs=array_merge(['','all','unknown','all, item','item, head, header','item,head','all, all',implode(', ',$keys)],$keys);
$legalTemplates = [
    'IO.tpl.cancellation-rights' => 'StaticPages.CancellationRights',
    'IO.tpl.legal-disclosure' => 'StaticPages.LegalDisclosure',
    'IO.tpl.privacy-policy' => 'StaticPages.PrivacyPolicy',
    'IO.tpl.terms-conditions' => 'StaticPages.TermsAndConditions',
];
$cases=[];
foreach($configs as $config)foreach([false,true]as$search){$pair=[];foreach(['before'=>'BeforeProvider','after'=>'GuardiansBasicServiceProvider']as$v=>$class){
    $GLOBALS['providerApp']=new class {public $calls=[];function register($x){$this->calls[]=$x;}};
    $GLOBALS['providerServices']=[];
    \GuardiansBasicB2B\Services\EnglishTextSearch::$active=$search;
    $fq='GuardiansBasicB2B\\Providers\\'.$class;$p=new $fq();$p->register();$t=new \Plenty\Plugin\Templates\Twig();$d=new \Plenty\Plugin\Events\Dispatcher();$p->boot($t,$d,new \Plenty\Plugin\ConfigRepository($config));
    $authHooks=[];
    $events=[];foreach($d->listeners as[$event,$fn,$priority]){
        if ($event===\Plenty\Modules\Authentication\Events\AfterAccountContactLogout::class) {
            $fn();
            if (pluginApp(\Plenty\Modules\Webshop\Contracts\SessionStorageRepositoryContract::class)->values['migration']!==false) throw new \RuntimeException('Logout did not stop the pending account migration');
            $authHooks[]=[$event,$priority];continue;
        }
        if ($event===\Plenty\Modules\Authentication\Events\AfterAccountAuthentication::class) {
            $auth=new class {public $ok=false;function isSuccessful(){return $this->ok;}function getAccountContact(){return (object)['id'=>42];}};
            $fn($auth);$auth->ok=true;$fn($auth);
            if (pluginApp(\GuardiansBasicB2B\Services\WishListMigration::class)->contacts!==[42]) throw new \RuntimeException('Only successful authentication may prepare the receiving account');
            $authHooks[]=[$event,$priority];continue;
        }
        $c=$event==='IO.init.templates'?new \IO\Extensions\Functions\Partial():new \IO\Helper\TemplateContainer();$ret=$fn($c);$events[]=['event'=>$event,'priority'=>$priority,'return'=>$ret,'data'=>$c->data];}
    $expectedHooks=$v==='after' ? [[\Plenty\Modules\Authentication\Events\AfterAccountContactLogout::class,100],
        [\Plenty\Modules\Authentication\Events\AfterAccountAuthentication::class,100]] : [];
    if ($authHooks!==$expectedHooks) throw new \RuntimeException('Unexpected native authentication listener or priority');
    $pair[$v]=['registration'=>$GLOBALS['providerApp']->calls,'extensions'=>$t->extensions,'events'=>$events,'consents'=>$GLOBALS['providerServices'][\Plenty\Modules\Webshop\Consent\Contracts\ConsentRepositoryContract::class]->calls,'resultFields'=>$GLOBALS['providerServices'][\Plenty\Modules\Webshop\ItemSearch\Helpers\ResultFieldTemplate::class]->data];
}
foreach ($pair['before']['events'] as &$event) {
    $legalTemplate = $legalTemplates[$event['event']] ?? null;
    if ($legalTemplate !== null && $event['data']['template'] === 'GuardiansBasicB2B::' . $legalTemplate) {
        // Only the four previously non-existent targets have a replacement.
        $event['data']['template'] = 'Ceres::' . $legalTemplate;
    }
}
unset($event);
// 5d8756b adds one purpose between the existing two consent registrations.
array_splice($pair['before']['consents'],1,0,[['B2B Newsletter','B2B Newsletter',[
        'description'=>'GuardiansBasicB2B::Template.newsletterCookiePurpose','provider'=>'Outlet46.de GmbH',
        'lifespan'=>'GuardiansBasicB2B::Template.newsletterCookieLifespan','policyUrl'=>'https://b2b.outlet46.de/datenschutz/',
        'group'=>'necessary','necessary'=>true,'isOptOut'=>false,'cookieNames'=>['o46_b2b_newsletter_dismissed']
    ]]]);
if($pair['before']!==$pair['after'])throw new \RuntimeException('Changed or missing configured provider target: '.$config);$cases[]=['config'=>$config,'searchAdapter'=>$search,'listeners'=>count($pair['after']['events']),'status'=>'PASS'];}
file_put_contents($argv[2],json_encode(['status'=>'PASS','cases'=>$cases],JSON_PRETTY_PRINT));echo count($cases)." provider configuration/event-order comparisons PASS\n";
}
