// Real B2B Twig, Ceres subscribers and production bundles. All browser requests end in local fixtures.
const assert = require('node:assert/strict');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {expect} = require('@playwright/test');

const origin = 'https://storefront.test';
const wishApi = '/rest/guardiansbasicb2b/wishlist';
const images = '<svg xmlns="http://www.w3.org/2000/svg" width="225" height="300"></svg>';
const shell = html => '<div class="widget widget-code"><div class="widget-inner">'+html+'</div></div>';

function offerBlock(html, legacy) {
    if (!legacy) return shell(html);
    const cards = html.trim().split(/(?=<div class="cat-item has-rrp has-variations")/);
    assert.equal(cards.length,4);
    return '<div class="row">'+cards.map(card=>'<div class="col-6 col-md-3">'+shell(card)+'</div>').join('')+'</div>';
}

async function checkRows(page) {
    const grid = page.locator('.o46-live-grid-four');
    for (const width of [390,820,1440]) {
        await page.setViewportSize({width,height:880});
        const cases = await grid.evaluate(grid=>{
            const children = [...grid.children], cases = [];
            for (let count=1; count<=children.length; count++) {
                grid.replaceChildren(...children.slice(0,count));
                const outer = grid.getBoundingClientRect();
                cases.push({
                    left:outer.left,right:outer.right,width:outer.width,
                    boxes:[...grid.children].map(c=>c.getBoundingClientRect().toJSON()),
                    overflow:document.documentElement.scrollWidth>innerWidth ||
                        [...grid.querySelectorAll('.cat-card-price > span')].some(price=>{
                            const label=price.getBoundingClientRect(), card=price.closest('.cat-item').getBoundingClientRect();
                            return label.left<card.left || label.right>card.right;
                        })
                });
            }
            return cases;
        });
        const capacity = width===390 ? 2 : 4;
        assert.equal(cases.length,4);
        for (const {left,right,width:available,boxes,overflow} of cases) {
            assert.equal(overflow,false);
            assert.equal(boxes.filter(b=>b.top===boxes[0].top).length,Math.min(capacity,boxes.length));
            assert.ok(boxes.every(b=>Math.abs(b.width-available/capacity)<1));
            for (const top of new Set(boxes.map(b=>b.top))) {
                const row = boxes.filter(b=>b.top===top);
                assert.ok(Math.abs(row[0].left-left-(right-row.at(-1).right))<1);
            }
        }
    }
}

function basketStates(snapshot) {
    const end = snapshot(1,2,202,[170,16]);
    Object.assign(end.basket,{shippingCountryId:1,customerId:17});
    const offer = end.basketItems[1];
    Object.assign(offer,{itemId:10007,variationId:100071});
    offer.variation.id = offer.variationId;
    for (const [index,item] of end.basketItems.entries()) {
        Object.assign(item.variation.data.variation,{id:item.variationId,itemId:item.itemId,weightG:index===0 ? 1000 : 350});
        item.variation.data.prices.rrp = {currency:'EUR',isNet:true,unitPrice:{value:index===0 ? 180 : 37}};
    }
    const start = structuredClone(end);
    start.basketItems.pop();
    Object.assign(start.basket,{itemQuantity:1,itemSumNet:170,itemSum:202.30});
    return {start,end,offer};
}

module.exports = async function({browser,views,fixture,snapshot,php,twig}) {
    const phpArgs = process.platform==='win32' ? ['-d','extension_dir='+path.join(path.dirname(php),'ext'),'-d','extension=mbstring'] : [];
    const render = (file,...args)=>execFileSync(php,[...phpArgs,file,twig,...args],{encoding:'utf8',maxBuffer:12000000});
    const fragments = JSON.parse(render('tests/cross-browser/render.php'));
    const data = basketStates(snapshot);
    const variants = fragments.variations.map((row,i)=>({...row,variationId:100071+i}));
    const matrix = '<article class="single" data-item><div data-item-variation data-eg-variations=\''+
        JSON.stringify(variants)+'\'>'+fragments.matrix+'</div></article>';
    const results = [];

    for (const legacy of [true,false]) {
        const block = offerBlock(render('tests/live_shopping_grid.php',legacy?'--render-basket-before':'--render-basket'),legacy);
        const calls = [], unknown = [], saved = new Set();
        let basket = data.start;
        const router = async route=>{
            const req = route.request(), url = new URL(req.url()), p = url.pathname;
            const json = value=>route.fulfill({json:{data:value}});
            if (req.isNavigationRequest() && req.url()===origin+'/warenkorb/') return route.fulfill({contentType:'text/html',body:'<!doctype html>'});
            if (req.resourceType()==='image') {
                if (url.hostname==='images.example.test' || p.includes('/images/vendors/')) calls.push('image '+p);
                return route.fulfill({contentType:'image/svg+xml',body:images});
            }
            if (req.resourceType()==='font') return route.fulfill({path:path.resolve('resources/documents/fonts',path.basename(p))});
            calls.push(req.method()+' '+p);
            if (url.origin!==origin) {unknown.push(req.url());return route.abort();}
            if (/^\/assets\/(core|main|matrix|magiczoom)\.min\.js$/.test(p)) return route.fulfill({path:path.resolve('resources/js',path.basename(p))});
            if (p===wishApi+'/basket/') return json({...basket.basket,itemWishListIds:[...saved]});
            if (p===wishApi+'/items/' && req.method()==='POST') {
                const id=Number(new URLSearchParams(req.postData()).get('variationId'));
                assert.equal(id,100080); saved.add(id);
                return route.fulfill({status:201,json:{data:{variationId:id,contactId:17}}});
            }
            if (p===wishApi+'/items/100080' && req.method()==='DELETE') {
                assert.ok(saved.delete(100080));return json(true);
            }
            if (p==='/product-10007/' && url.searchParams.get('quickViewItem')==='true') return route.fulfill({contentType:'text/html',body:matrix});
            if (p==='/rest/io/variations/batch') {
                assert.deepEqual(url.searchParams.get('ids').split(',').sort(),['100071','100072']);
                return json({items:{100071:{price:17,stock:8,isSalable:true,orderMax:2,graduatedPrices:[{minimumOrderQuantity:2,unitPrice:{value:16}}]},
                    100072:{price:19,stock:9,isSalable:false}}});
            }
            if (p==='/rest/io/basket/items/' && req.method()==='GET') return json(basket.basketItems);
            if (p==='/rest/io/basket/items/' && req.method()==='POST') {
                assert.deepEqual(Object.fromEntries(new URLSearchParams(req.postData())),{'basketItems[0][variationId]':'100071','basketItems[0][quantity]':'2'});
                basket=data.end;
                return route.fulfill({status:201,json:{data:true,events:{AfterBasketChanged:basket,AfterBasketItemAdd:{basketItems:[data.offer]}}}});
            }
            unknown.push(req.method()+' '+req.url());return route.abort();
        };
        const {page,errors}=await fixture(browser,views,'de',true,data.start,{localRoute:router});
        try {
            await page.setViewportSize({width:1440,height:880});
            for (const asset of ['checkout','main']) await page.addStyleTag({path:'resources/css/'+asset+'.min.css'});
            await page.evaluate(({html,fragments,wishApi})=>{
                document.body.id='isVueView';
                document.body.dataset.egWishApi=wishApi;
                document.body.dataset.egWishShop='1';
                document.body.insertAdjacentHTML('beforeend',fragments['modal-cross']+fragments.wishPicker+
                    '<button id="totop">Top</button><header id="page-header"><span data-eg-basket-quantity></span><span data-basket-sum></span></header>');
                document.querySelector('#page-body').insertAdjacentHTML('beforeend','<section id="offers" style="margin-top:2400px">'+html+'</section>');
                ceresRequire('./node_modules/bootstrap/dist/js/bootstrap.js');
            },{html:block.replaceAll('https://b2b.outlet46.de',origin),fragments:{'modal-cross':fragments['modal-cross'],wishPicker:fragments.wishPicker},wishApi});
            await page.evaluate(()=>new Promise((resolve,reject)=>{
                const s=document.createElement('script');
                s.src='/assets/core.min.js';s.dataset.egMatrixSrc='/assets/matrix.min.js';s.dataset.egMagiczoomSrc='/assets/magiczoom.min.js';
                s.onload=resolve;s.onerror=reject;document.head.append(s);
            }));
            await page.addScriptTag({url:origin+'/assets/main.min.js'});
            await page.evaluate(()=>{eGuardians.initialize(); O46Core.basketHeader.start();});
            await expect(page.locator('[data-eg-basket-quantity]')).toHaveText('1');
            await expect(page.locator('#o46-min-order .o46-remaining')).toContainText('29,00');
            assert.equal(calls.filter(c=>c.startsWith('image ')).length,0);
            if (!legacy) await checkRows(page);
            const cards=page.locator('#offers .cat-item');
            await cards.last().scrollIntoViewIfNeeded();
            await expect.poll(()=>calls.filter(c=>c.startsWith('image ')).length).toBe(5);
            const heart=cards.nth(1).locator('.eg-card-wish button');
            await heart.click();await expect(heart).toHaveAttribute('aria-pressed','true');
            await heart.click();await expect(heart).toHaveAttribute('aria-pressed','false');
            await cards.first().locator('.linkabso').click();
            const modal=page.locator('.modal-cross'), row=modal.locator('[data-eg-variation-id="100071"]');
            const qty=row.locator('[data-eg-qty]');
            await expect(qty).toBeEditable();
            await expect(modal.locator('[data-eg-variation-id="100072"] [data-eg-qty]')).toBeDisabled();
            await qty.fill('1');
            await expect(row.locator('[data-eg-price]')).toHaveAttribute('data-eg-price-value','17');
            await qty.fill('3');
            await qty.dispatchEvent('change');
            await expect(qty).toHaveValue('2');
            await expect(row.locator('[data-eg-price]')).toHaveAttribute('data-eg-price-value','16');
            await expect(modal.locator('[data-eg-total-sum]')).toContainText('32,00');
            await modal.locator('[data-eg-matrix-add]').click();
            await expect(page.locator('.basket-list-item')).toHaveCount(2);
            await expect(page.locator('.item-total-price')).toHaveText(['170','32']);
            await expect(page.locator('.cmp-totals dd').first()).toHaveText('202');
            await expect(page.locator('[data-o46-total-weight]')).toHaveText('1,70 kg');
            await expect(page.locator('.o46-weight-line')).toHaveText(['Gewicht: 1,00 kg','Gewicht: 0,70 kg']);
            await expect(page.locator('.you-save-total')).toContainText('52,00');
            await expect(page.locator('.o46-rrp-line').last()).toContainText('74,00');
            await expect(page.locator('#o46-min-order')).toHaveClass(/o46-free-ship--done/);
            await expect(page.locator('[data-eg-basket-quantity]')).toHaveText('3');
            await expect(page.locator('[data-basket-sum]')).toHaveText('240,38');
            await expect(modal).toBeHidden();
            assert.equal(page.url(),origin+'/warenkorb/');
            for(const call of ['GET /product-10007/','GET /rest/io/variations/batch','GET /rest/io/basket/items/','POST /rest/io/basket/items/']) {
                assert.equal(calls.filter(c=>c===call).length,1,call);
            }
            assert.deepEqual(unknown,[]);
            assert.deepEqual(errors,[]);
            results.push({stage:legacy?'before':'after',htmlBytes:Buffer.byteLength(block),requests:calls.slice().sort()});
        } finally {await page.close();}
    }
    assert.deepEqual(results[1].requests,results[0].requests);
    console.log(JSON.stringify(results));
};
