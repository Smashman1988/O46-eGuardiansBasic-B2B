<?php
// php tests/tracking_partials.php <twig autoload> <reference root> <output>
require $argv[1];
class PartnerFixture {
    public $brands = [], $basketReads = 0, $items = [], $ref = '', $brand = 'Marke ';
    function getVariation($id) {
        $this->brands[] = $id;
        return ['documents'=>[['data'=>['item'=>['manufacturer'=>['externalName'=>$this->brand.$id]]]]]];
    }
    function getBasketItemsForTemplate() { ++$this->basketReads; return $this->items; }
    function get($key) { return $key === 'ReferrerID' ? $this->ref : ''; }
}
$views = ['idealopixel','salenti','AdtractionReferrerTracker','adtractionCOM','adtractionFR','adtractionIT','adtractionES','googletagpushwkb'];
$twig = new Twig\Environment(new Twig\Loader\FilesystemLoader($argv[2].'/resources/views/PageDesign/Components'), ['autoescape'=>'html']);
$svc = new PartnerFixture;
$out = [];
foreach (['EUR','CHF','USD'] as $currency) foreach (['normal','special'] as $mode) {
    $special = $mode === 'special';
    $svc->brand = $special ? 'Marque & Fils ' : 'Marke ';
    $order = ['id'=>42, 'billingAddress'=>['name2'=>$special ? "Zoë & D'Art\n試" : 'Anna', 'name3'=>'Muster','address1'=>'Testweg','address2'=>'7','postalCode'=>'00123','town'=>'Köln'],
        'amounts'=>[['currency'=>$currency,'orderId'=>'T-42','grossTotal'=>65.45,'netTotal'=>56.46,'shippingCostsGross'=>4.95]],'orderItems'=>[]];
    foreach ([101,202,101,0] as $i=>$id) {
        $order['orderItems'][] = ['typeId'=>[1,2,1,4][$i],'itemVariationId'=>$id,'quantity'=>[2,1,1,1][$i],
            'orderItemName'=>$special ? ['Été & "Öl" + 50% / 帽子',"Crème d'été",'Leinen','Gutschein'][$i] : 'SKU '.$i,
            'amounts'=>[['priceGross'=>[19.95,15.60,10,-5][$i],'priceNet'=>[16.76,14.58,8.4,-4.2][$i]]]];
    }
    foreach ($views as $view) {
        $choices = $view === 'AdtractionReferrerTracker' ? [0,34,46,47,48] : ($view === 'googletagpushwkb' ? [0,1,1000] : [0]);
        foreach ($choices as $choice) {
            $svc->basketReads=0; $svc->brands=[]; $svc->ref=(string)$choice; $svc->items=[];
            for ($i=0; $i<$choice && $view === 'googletagpushwkb'; $i++) $svc->items[]=['variationId'=>[101,202,101][$i%3]];
            $html=$twig->render($view.'.twig',['data'=>['order'=>$order],'services'=>['basket'=>$svc,'item'=>$svc],'request'=>$svc]);
            $out[$view.'-'.$currency.'-'.$mode.'-'.$choice]=['html'=>$html,'basketReads'=>$svc->basketReads,'calls'=>$svc->brands];
        }
    }
}
file_put_contents($argv[3],json_encode($out,JSON_THROW_ON_ERROR));
echo count($out)." partial renders, Twig ".Twig\Environment::VERSION.PHP_EOL;
