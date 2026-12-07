// node tests/checkout_compatibility.cjs <Ceres root> <asset_page_scope.json>
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const [ceres, report] = process.argv.slice(2);
const layouts = JSON.parse(fs.readFileSync(report)).cases;
const languages = ['de', 'en', 'fr', 'it', 'es'];

// Exercise the shipped Ceres modules with a local checkout store. No storefront HTTP actions.
function fixtureRuntime(bundle, entry) {
    const source = fs.readFileSync(path.join(ceres, 'resources/js/dist', bundle + '.js'), 'utf8');
    const start = 'return __webpack_require__(__webpack_require__.s = "./resources/js/src/' + entry + '.js");';
    assert.ok(source.includes(start), 'Missing Ceres entry in ' + bundle);
    return source.replace(start, 'window.fixtureRequire = __webpack_require__;' + (entry === 'checkout' ? start : ''));
}

function mountCheckout() {
    const load = window.fixtureRequire;

    const Vue = load('./node_modules/vue/dist/vue.js');
    const Vuex = load('./node_modules/vuex/dist/vuex.esm.js').default;
    const api = load('./resources/js/src/app/services/ApiService.js');
    let store = window.ceresStore;
    if (!store) {
        // The SSR client normally hydrates server state. Isolate its event bridge in this fixture.
        load('./node_modules/bootstrap/dist/js/bootstrap.js');
        load('./resources/js/src/app/jQuery.js');
        Vue.use(Vuex);
        store = new Vuex.Store({modules: {checkout: load('./resources/js/src/app/store/modules/CheckoutModule.js').default}});
        api.initListener();
    }
    window.vueEventHub = new Vue();
    window.vueApp = new Vue({el: '#vue-app', store});
    window.trace = {ceres: 0, plugin: 0, load: 0, foreignClick: 0, menu: 0, checkoutClick: 0};
    api.listen('FixtureChanged', () => store.commit('setCustomerSign', String(++trace.ceres)));
    window.firstJQuery = window.jQuery;
    jQuery(document).on('fixtureReady.probe', () => trace.plugin++);
    jQuery('#vue-app').on('load.probe', () => trace.load++);
    jQuery('#menu').on('click.probe', () => trace.foreignClick++);
    document.addEventListener('click', event => {
        if (event.target.id === 'continue' && !event.defaultPrevented) trace.checkoutClick++;
    });
    window.publishFixture = () => {
        jQuery(document).trigger('fixtureReady');
        jQuery(document).trigger('ajaxComplete', [
            {responseText: JSON.stringify({events: {FixtureChanged: {}}})}, {supressNotifications: true}
        ]);
    };
    publishFixture();
}

async function checkPage(browser, layout, runtime, delay, native) {
    const page = await browser.newPage({serviceWorkers: 'block'});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const scripts = layouts[layout].scripts;
    const tags = scripts.map(asset => '<script src="/' + asset + '"' +
        (asset.startsWith('js/jquery-') ? '' : ' defer') + '></script>');
    const appData = layouts[layout].app;
    const component = native ? '<checkout template="#vue-checkout" :initial-checkout="{shippingCountryId:1,shippingProfileList:[],paymentDataList:[]}"></checkout>' : '';
    const body = '<body id="isVueView"><div id="vue-app" data-eg-event="load" data-eg-handler="initShopData">' +
        '<button id="menu" data-eg-event="click touchend" data-eg-handler="tgClass"></button>' +
        '<button id="continue"></button>' + component + '</div><button id="totop"></button>' +
        '<script id="vue-checkout" type="text/x-template"><div id="native-checkout"></div></script>' +
        '<script>window.App=' + JSON.stringify(appData) + ';</script>' +
        '<script src="/ceres.js"></script><script>(' + mountCheckout.toString() + ')()</script>' + tags.join('') + '</body>';
    try {
        await page.route('**/*', async route => {
            const url = new URL(route.request().url());
            if (url.origin === 'https://b2b.invalid') {
                if (url.pathname === '/') return route.fulfill({contentType: 'text/html', body});
                if (url.pathname === '/ceres.js') return route.fulfill({contentType: 'text/javascript', body: runtime});
                if (/^\/rest\/io\/session\/?$/.test(url.pathname) && route.request().method() === 'GET') {
                    return route.fulfill({json:{data:{basket:{itemWishListIds:[],itemSumNet:199},basketItems:[]},events:{}}});
                }
                if (scripts.includes(url.pathname.slice(1) + url.search)) {
                    if (delay) await new Promise(resolve => setTimeout(resolve, delay));
                    return route.fulfill({contentType: 'text/javascript', path: path.join('resources', url.pathname.slice(1))});
                }
            }
            errors.push('Unexpected request ' + url.pathname);
            return route.abort();
        });
        await page.goto('https://b2b.invalid');
        const result = await page.evaluate(() => {
            eGuardians.events.initShopData = () => {};
            eGuardians.events.tgClass = () => trace.menu++;
            eGuardians.initialize();
            eGuardians.initialize();
            publishFixture();
            $('#vue-app').triggerHandler('load');
            $('#menu').trigger('click').trigger('touchend');
            document.getElementById('continue').click();
            return {...trace, sameJQuery: window.jQuery === firstJQuery,
                mounted: vueApp._isMounted && vueApp.$el === document.getElementById('vue-app'),
                nativeCheckout: Boolean(document.getElementById('native-checkout') && vueApp.$store === window.ceresStore &&
                    vueApp.$children.some(vm => vm.$options.name === 'checkout' && vm._isMounted) && vueApp.$store.state.basket.showNetPrices),
                sign: vueApp.$store.state.checkout.customerSign};
        });
        assert.deepEqual(errors, []);
        return result;
    } finally { await page.close(); }
}

(async () => {
    const browser = await chromium.launch({executablePath: process.env.O46_BROWSER_EXECUTABLE});
    const failures = [];
    let cases = 0;
    try {
        for (const [bundle, entry] of [['ceres-checkout','checkout'], ['ceres-client','entry-client']]) {
            const runtime = fixtureRuntime(bundle, entry);
            for (const language of languages) {
                for (const name of ['checkout','linked-checkout','checkout-contract/new-linked-id/ceres-base','checkout-contract/body-class/unset']) {
                    for (const delay of [0,100]) {
                        const layout = language + '/' + name;
                        const native = entry === 'checkout';
                        const actual = await checkPage(browser, layout, runtime, delay, native);
                        const expected = {ceres:2, plugin:2, load:1, foreignClick:1, menu:2, checkoutClick:1,
                            sameJQuery:true, mounted:true, nativeCheckout:native, sign:'2'};
                        try { assert.deepEqual(actual, expected); }
                        catch { failures.push({layout,bundle,delay,actual}); }
                        cases++;
                    }
                }
            }
        }
        if (failures.length) console.error(failures[0], failures.find(row => row.layout.endsWith('/linked-checkout')));
        assert.equal(failures.length, 0, failures.length + '/' + cases + ' checkout event cases failed');
        console.log(cases + ' local checkout event and Vuex cases passed');
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
