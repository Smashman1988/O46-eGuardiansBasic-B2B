// node tests/wishlist_ceres.cjs <reference Ceres directory>
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require(process.env.O46_PLAYWRIGHT_MODULE || 'playwright');
const dist = path.join(process.argv[2] || process.env.O46_CERES_ROOT || '.cache/test-ceres', 'resources/js/dist');
const base = fs.readFileSync(path.join(dist,'ceres-base.js'),'utf8');
const startup = 'return __webpack_require__(__webpack_require__.s = "./resources/js/src/base.js");';
assert.ok(base.includes(startup));
const chunks = fs.readdirSync(path.join(dist,'chunks')).filter(name => /^ceres-\d+\.js$/.test(name))
    .map(name => fs.readFileSync(path.join(dist,'chunks',name),'utf8')).join('\n');
const template = fs.readFileSync('resources/views/WishList/Components/WishList.twig','utf8').split('{% verbatim %}')[1].split('{% endverbatim %}')[0];
function row(id) {
    return {id,data:{variation:{id,intervalOrderQuantity:1,availability:{id:1,names:{name:'Available'}}},item:{id:45},properties:[],attributes:[],unit:{unitOfMeasurement:'C62',content:1},
        texts:{name1:'Fixture'},prices:{default:{unitPrice:{value:5}}},images:{},filter:{isSalable:true}}};
}
(async () => {
    const browser = await chromium.launch({executablePath:process.env.O46_BROWSER_EXECUTABLE});
    try {
        await checkMount(false);
        await checkMount(true);
        await checkMount(false, true);
        await checkMount(true, true);
        console.log('Both mount orders passed.');
    } finally { await browser.close(); }

    async function checkMount(coreFirst, afterLogout = false) {
        const page = await browser.newPage(), errors = [], writes = [];
        page.setDefaultTimeout(6000);
        page.on('pageerror', e => errors.push(e.message));
        const ids = new Set(afterLogout ? [] : [101,102,103,106,999]);
        const recovery = [];
        const backupKey = 'o46-guest-wish-b2b-17-0';
        let reads = 0;
        const basket = () => ({itemQuantity:0,itemSum:0,currency:'EUR',shippingCountryId:1,sessionId:'customer-session-fixture',customerId:afterLogout ? 0 : 17,
            itemWishListIds:[...ids],wishListOwner:{guest:afterLogout,shop:0,plenty:17,scope:afterLogout ? 'guest-scope' : 'customer-scope',
                ...(afterLogout ? {imported:[...ids],customerIds:[...ids]} : {})}});
        await page.route('**/*', async route => {
            const u = new URL(route.request().url());
            if (u.pathname.endsWith('/wishlist/guest')) {
                const data = route.request().postDataJSON();
                recovery.push(data.ids);
                assert.ok(afterLogout);
                assert.deepEqual(data.customerIds, [202,203]);
                assert.deepEqual(data.imported, data.customerIds);
                data.ids.forEach(id=>ids.add(id));
                return route.fulfill({json:{data:{available:[...ids]}}});
            }
            if (u.pathname === '/') return route.fulfill({contentType:'text/html',body:
                '<body id="isVueView" data-eg-wish-api="/rest/guardiansbasicb2b/wishlist" data-eg-wish-shop="0"><header id="page-header" data-eg-basket-currency="EUR"></header><main id="page-body"><div id="app"><wish-list></wish-list></div></main>' + '</body>'});
            if (['/rest/io/itemWishList','/rest/guardiansbasicb2b/wishlist/items'].includes(u.pathname)) {
                reads++;
                const documents = [...ids].filter(id=>id!==999).map(row);
                for (const item of documents) {
                    item.data.filter.isSalable = item.id !== 103;
                    item.data.stock = {net: item.id === 106 ? 0 : 2};
                }
                return route.fulfill({json:{data:{documents,inactiveVariationIds:ids.has(999)?[999]:[],wishListPruned:false}}});
            }
            if (route.request().method()==='DELETE') {
                const id = Number(u.pathname.split('/').pop()); writes.push(id);
                const deleted = ids.delete(id);
                return route.fulfill({status:deleted?200:404,json:{data:deleted}});
            }
            if (u.pathname==='/rest/guardiansbasicb2b/wishlist/basket/') return route.fulfill({json:{data:basket()}});
            return route.fulfill({status:204});
        });
        await page.goto('https://fixture.test/');
        await page.addStyleTag({path:path.resolve(dist,'../../css/ceres-base.css')});
        if (afterLogout) await page.evaluate(key=>localStorage.setItem(key,JSON.stringify({
            scope:'a'.repeat(64), ids:[], imported:[], customerIds:[202,203], restoreAfterLogin:true
        })),backupKey);
        await page.addScriptTag({content:base.replace(startup,'window.ceresRequire = __webpack_require__;')});
        await page.addScriptTag({content:chunks});
        await page.evaluate(()=>{
            window.App={language:'de',templateType:'wish-list',config:{log:{data:[]}}};
            window.$=window.jQuery=ceresRequire('./node_modules/jquery/dist/jquery.js');
            ceresRequire('./node_modules/bootstrap/dist/js/bootstrap.js');
        });
        if (coreFirst) await page.addScriptTag({path:'resources/js/core.min.js'});
        await page.evaluate(({template,basket})=>{
            const Vue=ceresRequire('./node_modules/vue/dist/vue.js');
            const Vuex=ceresRequire('./node_modules/vuex/dist/vuex.esm.js').default;
            Vue.use(Vuex);
            Vue.config.errorHandler = error => { setTimeout(()=>{throw error;}); };
            Vue.prototype.$translate=key=>key;
            Vue.prototype.$ceres={config:{global:{shippingCostsCategoryId:0}}};
            Vue.component('loading-animation',{render:h=>h('span')});
            const mod=name=>ceresRequire('./resources/js/src/app/store/modules/'+name+'Module.js').default;
            window.ceresStore=new Vuex.Store({modules:{basket:mod('Basket'),wishList:mod('WishList')}});
            ceresStore.commit('setBasket',basket);
            ceresStore.commit('setIsBasketInitiallyLoaded');
            // Keep Ceres's native list and store. The row exposes its ID and native removal action.
            const WishListItem = {
                props: ['wishListItemRaw'],
                render(h) {
                    const item = this.wishListItemRaw;
                    return h('button', {attrs:{'data-row':item.id}, on:{click:()=>this.$store.dispatch('removeWishListItem', {
                        id:item.id, wishListItem:item, index:this.$store.state.wishList.wishListItems.indexOf(item)
                    })}}, String(item.id));
                }
            };
            const component = ceresRequire('./resources/js/src/app/components/wishList/WishList.vue').default;
            const WishList = {...component, ...Vue.compile(template), components:{...component.components, WishListItem}};
            new Vue({store:ceresStore,render:h=>h(WishList)}).$mount('#app');
        },{template,basket:basket()});
        if (!coreFirst) await page.addScriptTag({path:'resources/js/core.min.js'});
        await page.addScriptTag({path:'resources/js/main.min.js'});
        await page.evaluate(()=>O46Core.basketHeader.start());
        const rowElement=id=>page.locator('[data-row="'+id+'"]');
        if (afterLogout) {
            await rowElement(202).waitFor();
            await rowElement(203).waitFor();
            await rowElement(202).click();
            await rowElement(202).waitFor({state:'detached'});
            await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key))?.customerIds?.join(',')==='203',backupKey);
            assert.deepEqual([...ids],[203]);
            assert.deepEqual(await page.evaluate(()=>ceresStore.state.wishList.wishListIds),[203]);
            assert.deepEqual(writes,[202]);
            assert.deepEqual(recovery,[[202,203]]);
            assert.deepEqual(errors,[]);
            await page.close();
            return;
        }
        await rowElement(101).waitFor();
        const first=reads;ids.delete(101);ids.add(104);
        await page.evaluate(()=>O46Core.basketHeader.refresh());
        await rowElement(104).waitFor();
        const storeIds = await page.evaluate(()=>ceresStore.state.wishList.wishListItems.map(item=>item.id));
        assert.ok(storeIds.includes(104) && !storeIds.includes(101));
        // The transition group retains the removed row until its leave animation finishes.
        await rowElement(101).waitFor({state:'detached'});
        assert.equal(reads,first+1);
        ids.delete(104);await page.evaluate(()=>O46Core.basketHeader.refresh());
        await rowElement(104).waitFor({state:'detached'});assert.equal(reads,first+1);
        const visible=await page.locator('[data-row]').evaluateAll(rows=>rows.map(r=>Number(r.dataset.row)));
        assert.deepEqual(visible,[102]);
        await rowElement(102).click();
        await page.waitForFunction(()=>!window.egSessionData?.basket?.itemWishListIds.includes(102));
        assert.deepEqual(writes,[102]);
        assert.ok(!ids.has(102));
        await rowElement(102).waitFor({state:'detached'});
        assert.equal(reads,first+1);
        assert.deepEqual(errors,[]);
        console.log('Real B2B Vue/Vuex/Ceres list mounted, coreFirst='+coreFirst+', additions and removals reconciled.');
        await page.close();
    }
})().catch(error=>{console.error(error);process.exitCode=1;});
