// node tests/wishlist_ceres.cjs <reference Ceres directory> <rendered PDP HTML>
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
const wishView = fs.readFileSync('resources/views/WishList/Components/WishList.twig','utf8');
const template = wishView.split('{% verbatim %}')[1].split('{% endverbatim %}')[0];
const quantityScript = wishView.match(/<script data-o46-wish-quantity>([\s\S]*?)<\/script>/)[1];
const controls = fs.readFileSync(process.argv[3] || 'resources/views/Item/Partials/WishListPicker.twig','utf8').match(/<template id="eg-wish-control">[\s\S]*?<div id="eg-wish-picker"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/)[0];
function row(id) {
    return {id,data:{variation:{id,intervalOrderQuantity:1,minimumOrderQuantity:1,maximumOrderQuantity:5,availability:{id:1,names:{name:'Available'}}},item:{id:45},properties:[],attributes:[],unit:{unitOfMeasurement:'C62',content:1},
        texts:{name1:'Fixture'},prices:{default:{currency:'EUR',isNet:true,unitPrice:{value:5}}},images:{},filter:{isSalable:true}}};
}
(async () => {
    const browser = await chromium.launch({executablePath:process.env.O46_BROWSER_EXECUTABLE});
    try {
        await checkMount(false);
        await checkMount(true);
        await checkMount(false, true);
        await checkMount(true, true);
        console.log('4 Ceres wishlist scenarios passed: last unit and reduction on the mounted card, confirmed toast, dealer limits and tier subtotal, both mount orders, HTTP errors, retry, unavailable variants, remote addition, cross-currency removal and request counts.');
    } finally { await browser.close(); }

    async function checkMount(coreFirst, afterLogout = false) {
        const page = await browser.newPage(), errors = [], writes = [];
        const listPaths = [], basketWrites = [];
        let releaseRejectedAdd;
        const rejectedAdd = new Promise(resolve=>{ releaseRejectedAdd = resolve; });
        page.setDefaultTimeout(6000);
        page.on('pageerror', e => errors.push(e.message));
        const ids = new Set(afterLogout ? [] : [101,102,103,106,1449777,999]);
        let releaseLast;
        const pendingLast = new Promise(resolve => { releaseLast = resolve; });
        let releaseReduction;
        const pendingReduction = new Promise(resolve => { releaseReduction = resolve; });
        const confirmed = quantity => ({data:true,events:{AfterBasketChanged:{
            basket:{...basket(),itemQuantity:quantity+1}, basketItems:[
                {id:71,variationId:1449777,quantity}, {id:72,variationId:102,quantity:1}
            ]
        }}});
        const recovery = [];
        const backupKey = 'o46-guest-wish-b2b-17-0';
        let accept = false, reads = 0, pruneOnRead = false, delayDelete;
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
                '<body id="isVueView" data-eg-wish-api="/rest/guardiansbasicb2b/wishlist" data-eg-wish-shop="0"><header id="page-header" data-eg-basket-currency="EUR"><div class="basket-prev-small-data"></div></header><main id="page-body" data-o46-wishlist><div id="app"><wish-list></wish-list></div></main>'+controls+'<template id="o46-basket-toast"><div id="wkb-toast" class="show">Im Warenkorb</div></template></body>'});
            if (['/rest/io/itemWishList','/rest/guardiansbasicb2b/wishlist/items'].includes(u.pathname)) {
                listPaths.push(u.pathname);
                reads++;
                const pruned = pruneOnRead && ids.delete(105);
                const documents = [...ids].filter(id=>id!==999).map(row);
                for (const item of documents) {
                    item.data.filter.isSalable = item.id !== 103;
                    item.data.stock = {net: item.id === 106 ? 0 : item.id === 1449777 ? 2 : 4};
                    item.data.prices.rrp = {currency:'EUR',isNet:true,unitPrice:{value:10}};
                    item.data.prices.graduatedPrices = [{minimumOrderQuantity:2,currency:'EUR',isNet:true,unitPrice:{value:3.3333}}];
                    if (item.id === 102) {item.data.variation.minimumOrderQuantity=2;item.data.variation.intervalOrderQuantity=2;item.data.prices.rrp.isNet=false;}
                }
                return route.fulfill({json:{data:{documents,inactiveVariationIds:ids.has(999)?[999]:[],wishListPruned:pruned}}});
            }
            if (u.pathname === '/rest/io/basket/items' && route.request().method()==='POST') {
                const fields = new URLSearchParams(route.request().postData());
                const variationId = Number(fields.get('variationId')), quantity = Number(fields.get('quantity'));
                basketWrites.push([variationId, quantity]);
                if (variationId === 1449777) {
                    await pendingLast;
                    return route.fulfill({status:201,json:confirmed(2)});
                }
                if (basketWrites.length === 1) {
                    await rejectedAdd;
                    return route.fulfill({status:400,json:{data:{exceptionCode:2,placeholder:{}}}});
                }
                return route.fulfill({status:201,json:{data:true}});
            }
            if (u.pathname === '/rest/io/basket/items/71' && route.request().method()==='PUT') {
                await pendingReduction;
                return route.fulfill({json:confirmed(1)});
            }
            if (route.request().method()==='DELETE') {
                const id = Number(u.pathname.split('/').pop()); writes.push(id);
                if (delayDelete) await delayDelete;
                if (accept) ids.delete(id);
                return route.fulfill({status:accept?200:503,json:{data:accept,error:accept ? null : {message:''}}});
            }
            if (u.pathname==='/rest/guardiansbasicb2b/wishlist/basket/') return route.fulfill({json:{data:basket()}});
            return route.fulfill({status:204});
        });
        await page.goto('https://fixture.test/');
        if (afterLogout) await page.evaluate(key=>localStorage.setItem(key,JSON.stringify({
            scope:'a'.repeat(64), ids:[], imported:[], customerIds:[202,203], restoreAfterLogin:true
        })),backupKey);
        await page.addScriptTag({content:base.replace(startup,'window.ceresRequire = __webpack_require__;')});
        await page.addScriptTag({content:chunks});
        await page.evaluate(()=>{
            window.App={language:'de',templateType:'wish-list',config:{log:{data:[]},item:{requireOrderProperties:false}}};
            ceresRequire('./resources/js/src/app/jQuery.js');
            ceresRequire('./node_modules/bootstrap/dist/js/bootstrap.js');
        });
        if (coreFirst) await page.addScriptTag({path:'resources/js/core.min.js'});
        await page.evaluate(({basket,coreFirst})=>{
            const Vue=window.Vue=ceresRequire('./node_modules/vue/dist/vue.js');
            const Vuex=ceresRequire('./node_modules/vuex/dist/vuex.esm.js').default;
            Vue.use(Vuex);
            Vue.config.errorHandler = error => { setTimeout(()=>{throw error;}); };
            Vue.prototype.$translate=(key,params)=>params?.price ? 'UVP '+params.price : key;
            Vue.prototype.$ceres={urls:{home:'/'},config:{global:{shippingCostsCategoryId:0}}};
            for(const [name,fn] of Object.entries({itemImages:()=>[],itemImage:()=>'',itemURL:()=>'/item/',itemName:()=>'Fixture',
                currency:String,numberFormat:String,hasItemDefaultPrice:()=>true})) Vue.filter(name,fn);
            Vue.component('loading-animation',{render:h=>h('span')});
            for (const [tag,file] of [['quantity-input','item/QuantityInput'],['add-to-basket','basket/AddToBasket'],['icon','pageDesign/Icon']]) {
                const component=ceresRequire('./resources/js/src/app/components/'+file+'.vue').default;
                Vue.component(tag,tag==='quantity-input' && coreFirst ? () => Promise.resolve({default:component}) : component);
            }
            const mod=name=>ceresRequire('./resources/js/src/app/store/modules/'+name+'Module.js').default;
            window.ceresStore=new Vuex.Store({modules:{basket:mod('Basket'),wishList:mod('WishList'),items:{state:{}}},
                actions:{loadComponent(){}}, mutations:{setIsAddToBasketLoading(state,id){state.items.isAddToBasketLoading=id;}}});
            ceresStore.commit('setBasket',basket);
            ceresStore.commit('setIsBasketInitiallyLoaded');
            const api=ceresRequire('./resources/js/src/app/services/ApiService.js');
            api.initListener();
            ceresRequire('./resources/js/src/app/store/index.js').initClientListeners(ceresStore);
        },{basket:basket(),coreFirst});
        await page.addScriptTag({content:quantityScript});
        await page.evaluate(template=>{
            const WishList={...ceresRequire('./resources/js/src/app/components/wishList/WishList.vue').default,...Vue.compile(template)};
            new Vue({store:ceresStore,render:h=>h(WishList)}).$mount('#app');
        },template);
        if (process.argv.includes('--duplicate-jquery')) await page.addScriptTag({path:'resources/js/jquery-3.7.1.min.js'});
        if (!coreFirst) await page.addScriptTag({path:'resources/js/core.min.js'});
        await page.addScriptTag({path:'resources/js/main.min.js'});
        await page.evaluate(()=>O46Core.basketHeader.start());
        const control=id=>page.locator('[data-wish-entry="'+id+'"] .eg-wish-heart');
        if (afterLogout) {
            await control(202).waitFor();
            await control(203).waitFor();
            assert.equal(await control(202).getAttribute('aria-pressed'),'true');
            accept=true;
            await control(202).click();
            await control(202).waitFor({state:'detached'});
            await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key))?.customerIds?.join(',')==='203',backupKey);
            assert.deepEqual([...ids],[203]);
            assert.deepEqual(await page.evaluate(()=>ceresStore.state.wishList.wishListIds),[203]);
            assert.deepEqual(writes,[202]);
            assert.deepEqual(recovery,[[202,203]]);
            assert.deepEqual(errors,[]);
            await page.close();
            return;
        }
        await control(101).waitFor();
        assert.equal(await control(103).count(),0);
        assert.equal(await control(106).count(),0);
        assert.equal(await control(999).count(),0);
        assert.equal(await control(101).getAttribute('aria-pressed'),'true');
        const row101 = page.locator('[data-wish-entry="101"]');
        const row102 = page.locator('[data-wish-entry="102"]');
        assert.equal(await row101.locator('.o46-wish-discount').innerText(),'−50%');
        assert.equal(await row102.locator('del').count(),0,'Net and gross RRP cannot be compared');
        await page.evaluate(()=>{ceresStore.state.wishList.wishListItems[0].data.prices.rrp.currency='CHF';});
        assert.equal(await row101.locator('del').count(),0,'Different currencies cannot be compared');
        await page.evaluate(()=>{ceresStore.state.wishList.wishListItems[0].data.prices.rrp.currency='EUR';});
        const qty = row101.locator('.o46-wish-quantity input');
        await qty.fill('9'); await qty.press('Tab');
        assert.equal(await qty.inputValue(),'4','Confirmed stock caps the order quantity');
        const stepped=row102.locator('.o46-wish-quantity input');
        assert.equal(await stepped.inputValue(),'2','Configured minimum');
        await stepped.fill('3'); await stepped.press('Tab');
        assert.equal(await stepped.inputValue(),'4','Order interval');
        await page.evaluate(()=>{ceresStore.state.wishList.wishListItems[0].data.variation.maximumOrderQuantity=3;});
        await qty.fill('4'); await qty.press('Tab');
        assert.equal(await qty.inputValue(),'3','Variation maximum below stock');
        await page.evaluate(()=>{ceresStore.state.wishList.wishListItems[0].data.variation.maximumOrderQuantity=5;});
        await page.evaluate(()=>ceresStore.commit('setBasketItems',[{variationId:101,quantity:4}]));
        await row101.locator('.o46-wish-buy button').waitFor({state:'detached'});
        await page.evaluate(()=>ceresStore.commit('setBasketItems',[]));
        await row101.locator('.o46-wish-buy button').waitFor();
        await qty.fill('2'); await qty.press('Tab');
        await page.waitForFunction(()=>document.querySelector('.o46-wish-discount').textContent.includes('67%'));
        assert.match(await row101.locator('.o46-wish-prices small').innerText(),/6\.66/);
        assert.match(await row102.locator('.o46-wish-buy button').innerText(),/itemShowItem/);
        await page.evaluate(()=>{
            const item=ceresStore.state.wishList.wishListItems.find(row=>row.id===102).data;
            App.config.item.requireOrderProperties=true;
            item.variation.minimumOrderQuantity=1;
            item.variation.intervalOrderQuantity=1;
            item.properties.push({property:{id:5,isOderProperty:true,isShownOnItemPage:true}});
        });
        assert.match(await row102.locator('.o46-wish-buy button').innerText(),/itemShowItem/,'Required order properties still route to the product');
        const buy = row101.locator('.o46-wish-buy button');
        const toast = page.locator('.basket-prev-small-data #wkb-toast.show');
        const post = req=>req.method()==='POST' && new URL(req.url()).pathname==='/rest/io/basket/items';
        await Promise.all([page.waitForRequest(post), buy.click()]);
        assert.equal(await toast.count(),0);
        releaseRejectedAdd();
        await page.waitForFunction(()=>!ceresStore.state.items.isAddToBasketLoading);
        assert.equal(await toast.count(),0);
        await Promise.all([page.waitForResponse(res=>post(res.request())),buy.click()]);
        await toast.waitFor();
        assert.deepEqual(basketWrites,[[101,2],[101,2]]);
        const last = page.locator('[data-wish-entry="1449777"]');
        const lastInput = last.locator('.o46-wish-quantity input');
        const lastBuy = last.locator('.o46-wish-buy button');
        const changeRequests = [];
        const trackChange = req => changeRequests.push(req.method()+' '+new URL(req.url()).pathname);
        page.on('request',trackChange);
        await page.evaluate(() => {
            ceresStore.commit('setBasketItems',[{id:71,variationId:1449777,quantity:1},{id:72,variationId:102,quantity:1}]);
        });
        await lastInput.fill('2'); await lastInput.press('Tab');
        assert.equal(await lastInput.inputValue(),'1');
        await Promise.all([page.waitForRequest(post),lastBuy.click()]);
        assert.equal(await lastInput.inputValue(),'1','Wait for the IO confirmation');
        releaseLast();
        await lastBuy.waitFor({state:'detached'});
        assert.equal(await lastInput.inputValue(),'0');
        assert.ok(await lastInput.isDisabled());
        const requested = page.waitForRequest(req=>req.method()==='PUT');
        const reduced = page.evaluate(() => ceresStore.dispatch('updateBasketItemQuantity',{id:71,variationId:1449777,quantity:1}).then(()=>true));
        await requested;
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        const stayedDisabled = await lastInput.isDisabled();
        releaseReduction();
        await reduced;
        assert.ok(stayedDisabled,'Optimistic Vuex mutation cannot release stock before IO confirms');
        await lastBuy.waitFor();
        assert.equal(await lastInput.inputValue(),'1');
        assert.ok(await lastInput.isEnabled());
        await page.evaluate(()=>ceresStore.commit('setBasketItems',[
            {id:71,variationId:"1449777",quantity:1},
            {id:73,variationId:1449777,quantity:1},
            {id:72,variationId:102,quantity:1}
        ]));
        await lastBuy.waitFor({state:'detached'});
        assert.ok(await lastInput.isDisabled(),'Split positions of the same variation share the stock limit');
        assert.ok(await row101.locator('.o46-wish-quantity input').isEnabled());
        page.off('request',trackChange);
        assert.deepEqual(changeRequests,['POST /rest/io/basket/items','PUT /rest/io/basket/items/71']);
        assert.deepEqual(basketWrites.at(-1),[1449777,1]);
        await control(101).click();
        await page.waitForFunction(()=>document.querySelector('[data-wish-entry="101"] [role=status]').textContent.length>0);
        assert.deepEqual(await page.evaluate(()=>ceresStore.state.wishList.wishListItems.map(i=>i.id)),[101,102,103,106,1449777]);
        accept=true;
        await control(101).press('Space'); await control(101).waitFor({state:'detached'});
        assert.deepEqual(writes,[101,101]);
        assert.equal(reads,1);
        ids.delete(999); ids.delete(103); ids.delete(106); ids.delete(1449777); ids.add(104);
        await page.evaluate(()=>O46Core.basketHeader.refresh());
        await control(104).waitFor();
        assert.equal(reads,2);
        assert.deepEqual(await page.evaluate(()=>ceresStore.state.wishList.wishListIds),[102,104]);
        // A peer only signals the write. The recipient reads its own current IO session.
        ids.delete(102);
        await page.evaluate(() => {
            const key='o46-wish-change-b2b-0';
            const message={kind:'wish',nonce:'peer-wish-delete'};
            dispatchEvent(new StorageEvent('storage',{key,newValue:JSON.stringify(message)}));
        });
        await control(102).waitFor({state:'detached'});
        assert.equal(await page.evaluate(()=>window.egSessionData.basket.currency),'EUR');
        assert.equal(await control(104).getAttribute('aria-pressed'),'true');
        assert.equal(reads,2);
        pruneOnRead = true;
        ids.add(105);
        await page.evaluate(()=>O46Core.basketHeader.refresh());
        await page.waitForFunction(()=>ceresStore.state.wishList.wishListIds.join(',')==='104');
        assert.deepEqual([...ids],[104]);
        assert.equal(await control(105).count(),0);
        assert.equal(reads,3);
        await Promise.all([
            page.waitForResponse(response=>new URL(response.url()).pathname==='/rest/guardiansbasicb2b/wishlist/items'),
            page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})))
        ]);
        assert.equal(reads,4);
        assert.deepEqual(errors,[]);
        assert.equal(listPaths[0],coreFirst ? '/rest/guardiansbasicb2b/wishlist/items' : '/rest/io/itemWishList');
        assert.ok(listPaths.slice(1).every(path=>path==='/rest/guardiansbasicb2b/wishlist/items'));
        // Switching back to this tab verifies the owner while the last DELETE is still in flight.
        let finishDelete;
        delayDelete = new Promise(resolve => { finishDelete = resolve; });
        await control(104).click();
        await page.waitForFunction(() => document.querySelector('[data-wish-entry="104"] button.eg-wish-heart')?.getAttribute('aria-busy') === 'true');
        await page.evaluate(() => O46Core.basketHeader.invalidate(false, false));
        finishDelete();
        await control(104).waitFor({state:'detached'});
        assert.deepEqual([...ids], []);
        assert.deepEqual(await page.evaluate(()=>ceresStore.state.wishList.wishListItems), []);
        await page.close();
    }
})().catch(error=>{console.error(error);process.exitCode=1;});
