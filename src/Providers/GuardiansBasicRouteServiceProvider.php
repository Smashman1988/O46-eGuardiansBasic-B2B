<?php
namespace GuardiansBasicB2B\Providers;

use Plenty\Plugin\RouteServiceProvider;
use Plenty\Plugin\Routing\Router;
use Plenty\Plugin\Routing\ApiRouter;

class GuardiansBasicRouteServiceProvider extends RouteServiceProvider
{
    public function map(Router $router, ApiRouter $api)
    {
        $router->get('loginPreview', 'GuardiansBasicB2B\Controllers\ContentController@dynamicLogin');
        $router->get('basketPreview', 'GuardiansBasicB2B\Controllers\ContentController@dynamicBasketPreview');
        $router->get('basketPreviewSmall', 'GuardiansBasicB2B\Controllers\ContentController@dynamicBasketPreviewSmall');
        $router->get('catPreviewImages', 'GuardiansBasicB2B\Controllers\ContentController@dynamicCatPreviewImages');
        $router->get('getFeedbacks', 'GuardiansBasicB2B\Controllers\ContentController@dynamicGetFeedbacks');
        $router->get('getShopBuilderContent', 'GuardiansBasicB2B\Controllers\ContentController@getShopBuilderContent');
        $router->get('trackings', 'GuardiansBasicB2B\Controllers\ContentController@getTrackings');
        $api->version(['v1'], ['namespace' => 'GuardiansBasicB2B\Resources'], function ($api) {
            $api->resource('io/facet', 'FacetResource');
            $api->resource('io/itemWishList', 'WishListResource');
            $api->get('io/basket', 'WishListSessionResource@basket');
            $api->get('io/session', 'WishListSessionResource@index');
            $api->post('io/customer/login', 'WishListLoginResource@store');
            $api->get('guardiansbasicb2b/wishlist/basket', 'WishListSessionResource@basket');
            $api->get('guardiansbasicb2b/wishlist/session', 'WishListSessionResource@index');
            $api->post('guardiansbasicb2b/wishlist/login', 'WishListLoginResource@store');
            $api->resource('guardiansbasicb2b/wishlist/items', 'WishListResource');
            $api->post('guardiansbasicb2b/wishlist/guest', 'WishListResource@restoreGuest');
            $api->post('guardiansbasicb2b/wishlist/removals', 'WishListResource@reconcileRemovals');
            $api->post('guardiansbasic/wishlist/guest', 'WishListResource@restoreGuest');
            $api->post('guardiansbasic/wishlist/removals', 'WishListResource@reconcileRemovals');
            // Keep IO's route untouched; plugin registration order must not select the adapter.
            $api->get('guardiansbasicb2b/item/search/autocomplete', 'SearchAutocompleteResource@index');

            // NEU: Batch-Endpoint für Variationsdaten (stock/price/ean/images)
            $api->get('io/variations/batch', 'VariationBatchResource@index');
        });
    }
}

