// node tests/transfer_surfaces.cjs <Ceres root> <cross-browser/render.php JSON> <catalog photo fixture dir> <output dir> <baseline commit>
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {chromium} = require('playwright-core');
const [ceres, viewsFile, catalog, out, baseline] = process.argv.slice(2);
const read = f=>fs.readFileSync(f,'utf8');
const views = JSON.parse(read(viewsFile));
const photos = JSON.parse(read(path.join(catalog,'visual-selected.json')));
const theme = (file,before)=>before ? execFileSync('git',['show',baseline+':'+file],{encoding:'utf8',maxBuffer:6e6}) : read(file);
const dist = path.join(ceres,'resources/js/dist');
const boot = read(path.join(dist,'ceres-base.js')).replace('return __webpack_require__(__webpack_require__.s = "./resources/js/src/base.js");','window.ceresRequire = __webpack_require__;');
const chunks = fs.readdirSync(path.join(dist,'chunks')).filter(n=>/^ceres-\d+\.js$/.test(n)).map(n=>read(path.join(dist,'chunks',n))).join('\n');
const dict = (lang)=>Object.fromEntries(read(path.join(ceres,'resources/lang',lang,'Template.properties')).split(/\r?\n/).filter(l=>l.includes('=')).map(l=>{
    const i=l.indexOf('='); return [l.slice(0,i).trim(),l.slice(i+1).trim().replace(/^"|"$/g,'')];
}));
const translation = dict('de');
const template = name=>'resources/views/'+name+'.twig';
const layout = theme(template('PageDesign/PageDesign'));
const directive = layout.match(/Vue\.directive\('o46-active-coupon'[\s\S]*?\n\s*\}\);/)[0];
const heartBefore = theme(template('PageDesign/Partials/Header/Header'),true).match(/<span class="icon-heart1 fs35"><\/span>/)[0];
const embed = s=>s.replace(/url\((['"]?)(?:\.\.|\/plugin\/GuardiansBasicB2B)\/documents\/fonts\/([^'")]+)\1\)/gi,(_all,_q,file)=>{
    const font=path.join('resources/documents/fonts',file); return fs.existsSync(font)?'url("data:font/woff2;base64,'+fs.readFileSync(font).toString('base64')+'")':_all;
});
const payment = '<div class="payment-method-select"><div class="cmp cmp-method-list"><ul class="method-list"><li class="method-list-item"><input type="radio" checked><label class="provider-select-label"><div class="icon"><img alt="" src="/example.svg"></div><div class="content">Zahlungsart</div></label></li></ul></div></div>';
const basket = '<main id="page-body"><h1>Warenkorb</h1><div class="widget-code"><div class="widget-inner"><div style="padding-left:10px">Reservierung Ihrer Artikel</div></div></div><div class="row widget-grid o46-basket-layout"><div class="widget-inner col-12 col-md-6"><div class="border p-3"><h2>Artikel</h2><p>'+photos[0].name+'</p><strong>117,65 € netto</strong></div></div><div class="widget-inner col-12 col-md-6"><div><h2>Zusammenfassung</h2><p>Artikelwert netto · 117,65 €</p><div id="mount"></div>'+payment+'</div></div></div></main>';
const wishlist='<main id="page-body" data-o46-wishlist><div class="wishlist"><h1>Merkliste</h1><hr><div id="mount"></div></div></main>';
const couponHeading = lang => read('resources/lang/'+lang+'/Template.properties').match(/^checkoutCouponHeading\s*=\s*(.+)$/m)[1].trim();
const couponLabels = {
    de: translation, en: dict('en'), fr: dict('fr'),
    it: {couponEnterCoupon:'Inserisci il codice coupon',couponRedeem:'Riscattare'},
    es: {couponEnterCoupon:'Introduce el código de cupón',couponRedeem:'Redimir'}
};
async function run(){
    fs.mkdirSync(out,{recursive:true});
    const browser = await chromium.launch({executablePath:process.env.O46_BROWSER_EXECUTABLE});
    const metrics=[],errors=[];
    try {
        for(const before of [true,false]){
            const header=before?views.header.replace(/<svg class="fs35"[\s\S]*?<\/svg>/,heartBefore):views.header;
            for(const width of [390,1920]){
                for(const kind of ['merkliste','warenkorb']){
                    const page=await browser.newPage({viewport:{width,height:width===390?844:980},deviceScaleFactor:1});
                    page.on('pageerror',err=>errors.push(err.message));
                    const calls=[];
                    await page.route('**/*',async r=>{
                        const u=new URL(r.request().url()), uri=decodeURIComponent(u.pathname);
                        if(uri==='/') return r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="de"><head><meta charset="utf-8">'+views.styles.category+'</head><body>'+header+(kind==='merkliste'?wishlist:basket)+views.wishPicker+'</body></html>'});
                        if(uri==='/example.svg')return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="160" height="80" viewBox="0 0 160 80"><rect width="160" height="80" rx="8" fill="#435065"/><path d="M22 30h116v8H22zm0 17h60v6H22z" fill="#fff"/></svg>'});
                        if(/^\/photo\/[01]$/.test(uri))return r.fulfill({path:path.join(catalog,'visual',uri.slice(-1)+'.jpg')});
                        const pluginFile=uri.match(/^\/plugin\/(GuardiansBasicB2B|Ceres)\/(.+)$/i);
                        if(pluginFile){const f=path.join(pluginFile[1]==='Ceres'?path.join(ceres,'resources'):'resources',pluginFile[2]);if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f});}
                        if(uri.includes('/rest/'))calls.push(uri);
                        return r.fulfill({status:204});
                    });
                    await page.goto('https://fixture.test/');
                    for(const sheet of ['checkout','main'])await page.addStyleTag({content:embed(theme('resources/css/'+sheet+'.min.css',before))});
                    if(!before && kind==='merkliste')await page.addStyleTag({content:read(template('WishList/Components/Style')).replace(/<\/?style>/g,'')});
                    await page.addScriptTag({content:boot}); await page.addScriptTag({content:chunks});
                    await page.evaluate(({kind,before,translation,photos,listTpl,couponTpl,directive})=>{
                        const req=window.ceresRequire;
                        const Vue=window.Vue=req('./node_modules/vue/dist/vue.js'), Vuex=req('./node_modules/vuex/dist/vuex.esm.js').default;
                        Vue.use(Vuex);
                        window.App=Vue.prototype.$ceres={urls:{home:'/'},language:'de',config:{item:{},global:{shippingCostsCategoryId:0},log:{data:['print_errors']}}};
                        const translations=document.createElement('script');
                        translations.type='application/json'; translations.dataset.translation='Ceres::Template'; translations.textContent=JSON.stringify(translation);
                        document.head.append(translations);
                        Vue.prototype.$translate=(key,args)=>{const label=translation[key.split('.').pop()]||key.split('.').pop();return args?.price?label.replace(':price',args.price):label;};
                        const c=(n)=>req('./resources/js/src/app/components/'+n+'.vue').default;
                        for(const [name,component] of [['coupon','basket/Coupon'],['icon','pageDesign/Icon'],['quantity-input','item/QuantityInput'],['add-to-basket','basket/AddToBasket']]) Vue.component(name,c(component));
                        Vue.component('lazy-img',{props:['imageUrl','alt'],template:'<picture><img :src="imageUrl" :alt="alt"></picture>'});
                        Vue.component('loading-animation',{render:h=>h('span')});
                        Object.entries({itemImages:(images,key)=>key==='names'?{name:images.name,alternate:images.name}:images.url,itemImage:x=>x,itemURL:()=>'/produkt/',itemName:item=>item.texts.name1,currency:v=>Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(v),hasItemDefaultPrice:()=>true,numberFormat:String}).forEach(([n,f])=>Vue.filter(n,f));
                        const rows=photos.map(({name},i)=>({id:101+i,data:{variation:{id:101+i,minimumOrderQuantity:1,maximumOrderQuantity:5,intervalOrderQuantity:1,availability:{id:1,names:{name:'Sofort lieferbar'}}},stock:{net:5},filter:{isSalable:true},item:{id:11+i},images:{name,url:'/photo/'+i},texts:{name1:name},attributes:[{attribute:{names:{name:'Größe'}},value:{names:{name:i?'Einheitsgröße':'39'}}}],properties:[],unit:{unitOfMeasurement:'C62',content:1},prices:{default:{currency:'EUR',isNet:true,unitPrice:{value:i?12.5:117.65}},rrp:{currency:'EUR',isNet:true,unitPrice:{value:i?25:199}}}}}));
                        window.couponAttempts=[];
                        const store=window.ceresStore=new Vuex.Store({state:{wishList:{wishListItems:rows,wishListIds:[101,102],isLoading:false,inactiveVariationIds:[]},basket:{data:{couponCode:null},showNetPrices:true},checkout:{readOnly:false},items:{}},actions:{initWishListItems(){},loadComponent(){},
                            redeemCouponCode(context,code){window.couponAttempts.push(code);return Promise.reject({warn:{code:0}});}
                        }});
                        if(!before && kind==='warenkorb')Function('Vue',directive)(Vue);
                        const definition=kind==='merkliste'?{...c('wishList/WishList'),...Vue.compile(listTpl)}:Vue.compile(couponTpl);
                        new Vue({store,render:h=>h(definition)}).$mount('#mount');
                    },{before,kind,photos:photos.slice(0,2),translation,directive,listTpl:theme(template('WishList/Components/WishList'),before).split('{% verbatim %}')[1].split('{% endverbatim %}')[0],couponTpl:before?'<coupon></coupon>':views.coupons.de.basket});
                    if(kind==='merkliste'){
                        await page.addScriptTag({content:theme('resources/js/core.min.js',before)});
                        await page.addScriptTag({content:theme('resources/js/main.min.js',before)});
                        await page.locator('[data-wish-entry="101"] img').first().waitFor();
                        // The fixture owns the same confirmed saved IDs as the local Ceres list.
                        await page.evaluate(()=>O46Core.wishPicker.sync(ceresStore.state.wishList.wishListIds));
                        const savedHeart=page.locator('[data-wish-entry="101"] .eg-wish-heart[aria-pressed="true"] svg');
                        await savedHeart.waitFor();
                        assert.equal(await savedHeart.evaluate(el=>getComputedStyle(el).fill),'rgb(222, 68, 58)');
                    }
                    await page.evaluate(()=>document.fonts.ready);
                    const rect=sel=>page.locator(sel).first().boundingBox();
                    const m={kind,width,before,header:await rect('#page-header'),link:await rect('#page-header .wishlist-link'),heart:await rect('.wishlist-link .fs35'),logo:await rect('.o-logo'),account:await rect('.btn-login-open'),overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)};
                    if(kind==='warenkorb'){
                        const cols=page.locator('.o46-basket-layout > .widget-inner > div');
                        const a=await cols.nth(0).boundingBox(),b=await cols.nth(1).boundingBox();Object.assign(m,{left:a.x,right:b.x,colWidths:[a.width,b.width],gap:b.x-a.x-a.width,stack:b.y>=a.y+a.height,paymentLogo:await rect('.payment-method-select img')});
                    }
                    const name=kind+'-'+(width===390?'mobil':'desktop')+'-'+(before?'vorher':'nachher');
                    await page.screenshot({path:path.join(out,name+'.png')});
                    if(!before){
                        const link=page.locator('#page-header .wishlist-link');
                        await page.keyboard.press('Tab'); await link.focus();
                        assert.ok(await link.evaluate(el=>el.matches(':focus-visible') && parseFloat(getComputedStyle(el).outlineWidth)>=2));
                        await link.blur();
                    }
                    if(!before && kind==='warenkorb'){
                        const summary=page.locator('details summary'),input=page.locator('[data-testing=coupon-input]');
                        assert.equal(await input.isVisible(),false);await summary.focus();await summary.press('Enter');assert.ok(await input.isVisible());
                        const field=await input.boundingBox(),label=await summary.boundingBox();
                        m.couponInline=Math.abs(field.y+field.height/2-label.y-label.height/2)<20;
                        await page.screenshot({path:path.join(out,name+'-gutschein.png')});
                        await input.fill('INVALID'); await input.press('Enter');
                        await page.waitForFunction(msg=>ceresRequire('./resources/js/src/app/services/NotificationService.js').getNotifications().all().some(n=>n.context==='danger' && n.message===msg),translation.couponRedeemFailure);
                        assert.deepEqual(await page.evaluate(()=>window.couponAttempts),['INVALID']);
                        await summary.press('Enter');await page.evaluate(()=>{ceresStore.state.basket.data.couponCode='LOCAL7';});await page.locator('[data-testing=coupon-remove]').waitFor();assert.ok(await input.isVisible());assert.deepEqual(calls,[]);
                        for(const [lang,labels] of Object.entries(couponLabels)){
                            const snippets=views.coupons[lang];
                            for(const route of ['basket','checkout'])assert.ok(snippets[route].includes(couponHeading(lang)));
                            assert.equal(snippets.other,'<coupon></coupon>');assert.doesNotMatch(snippets.unconfigured,/coupon|details/);
                            await page.evaluate(({lang,labels,snippet})=>{
                                document.documentElement.lang=lang;
                                window.languagePanel?.$destroy(); document.querySelector('#local-language')?.remove();
                                const target=document.createElement('div');document.querySelector('.o46-basket-layout > .widget-inner:last-child > div').append(target);
                                ceresStore.state.basket.data.couponCode=null;
                                Vue.prototype.$translate=k=>labels[k.split('.').pop()]||k;
                                window.languagePanel=new Vue({store:ceresStore,...Vue.compile(snippet)}).$mount(target);
                                languagePanel.$el.id='local-language';
                            },{lang,labels,snippet:snippets.checkout});
                            const panel=page.locator('#local-language');
                            await panel.locator('summary').press('Enter');
                            const input=panel.locator('input'), rect=await panel.boundingBox(),field=await input.boundingBox(),button=await panel.locator('button').boundingBox();
                            assert.equal(await input.getAttribute('placeholder'),labels.couponEnterCoupon);
                            assert.ok(field.width>90 && button.x+button.width<=rect.x+rect.width+1,lang+' controls fit');
                            const summaryBounds=await panel.locator('summary').boundingBox();
                            assert.equal(Math.abs(field.y+field.height/2-summaryBounds.y-summaryBounds.height/2)<20,width===1920,lang+' column layout');
                        }
                        assert.deepEqual(calls,[]);
                    }
                    if(kind==='merkliste' && !before){
                        const cards=page.locator('.o46-wish-card');assert.equal(await cards.count(),2);assert.equal(await page.locator('h1:visible').count(),1);assert.ok((await cards.first().boundingBox()).width<=1100);
                        await page.evaluate(()=>{ceresStore.state.wishList.wishListItems=[];}); await page.locator('.o46-wish-empty').waitFor();
                        await page.screenshot({path:path.join(out,name+'-leer.png')});
                    } else if (kind==='merkliste'){
                        await page.evaluate(()=>{ceresStore.state.wishList.wishListItems=[];});await page.locator('p.text-muted.text-center').waitFor();await page.screenshot({path:path.join(out,name+'-leer.png')});
                    }
                    metrics.push(m); await page.close();
                }
            }
        }
        if (process.env.O46_TAG_PREVIEW_DIR) {
            const labels=Object.fromEntries(read('resources/lang/de/Template.properties').split(/\r?\n/).filter(l=>l.includes('=')).map(l=>{
                const i=l.indexOf('=');return [l.slice(0,i).trim(),l.slice(i+1).trim()];
            }));
            for(const before of [true,false])for(const width of [390,1280]){
                const markup=read(path.join(process.env.O46_TAG_PREVIEW_DIR,'tags-'+(before?'before':'after')+'.html'))
                    .replace(/GuardiansBasicB2B::Template\.(\w+)/g,(_,key)=>labels[key]||key);
                const page=await browser.newPage({viewport:{width,height:800}});
                await page.route('**/*',r=>r.fulfill({status:204}));
                await page.setContent('<html lang="de"><head>'+views.styles.category+'</head><body><main class="container"><h1>Topseller</h1>'+markup+'</main></body></html>');
                await page.addStyleTag({content:embed(theme('resources/css/main.min.css',before))});
                const pictures=photos.slice(0,2).map((photo,i)=>({name:photo.name,src:'data:image/jpeg;base64,'+fs.readFileSync(path.join(catalog,'visual',i+'.jpg')).toString('base64')}));
                await page.evaluate(pictures=>{
                    const cards=[...document.querySelectorAll('.cat-item')];
                    for(const card of cards.slice(2))card.parentElement.remove();
                    cards.slice(0,2).forEach((card,i)=>{
                        card.querySelectorAll('source, .cat-logo').forEach(el=>el.remove());
                        card.querySelector('picture img').src=pictures[i].src;
                        card.querySelector('.cat-item-name').textContent=pictures[i].name;
                    });
                },pictures);
                assert.equal((await page.locator('.cat-item button').first().innerText()).trim(),before?'':labels.inbasket);
                await page.locator('main').screenshot({path:path.join(out,'tagliste-'+(width===390?'mobil':'desktop')+'-'+(before?'vorher':'nachher')+'.png')});
                await page.close();
            }
        }
        fs.writeFileSync(path.join(out,'messwerte.json'),JSON.stringify(metrics,null,2)+'\n');
        for(const [kind,versions] of Object.entries(views.transferPagination)){
            for(const [version,markup] of Object.entries(versions)){
                const page=await browser.newPage({viewport:{width:720,height:250}});
                await page.route('**/*',r=>r.fulfill({status:204}));
                await page.setContent('<html lang="de"><head>'+views.styles.category+'</head><body><main class="container py-3"><h1>'+(kind==='suche'?'Suche':'Kategorie')+'</h1>'+markup+'</main></body></html>');
                await page.addStyleTag({content:embed(theme('resources/css/main.min.css',version==='vorher'))});
                const pageLinks=await page.locator('.pagination').innerText();
                if(kind==='suche')assert.equal(/\b3\b/.test(pageLinks),version==='nachher');
                else assert.equal(/\b206\b/.test(pageLinks),version==='vorher');
                await page.locator('main').screenshot({path:path.join(out,kind+'-seitennavigation-'+version+'.png')});
                await page.close();
            }
        }
        assert.deepEqual(errors,[]);
        for(const row of metrics.filter(x=>!x.before)){
            const old=metrics.find(x=>x.before && x.kind===row.kind && x.width===row.width);
            for(const key of ['header','link','heart','logo','account'])assert.deepEqual(row[key],old[key],key+' '+row.width);
            assert.equal(row.overflow,false);
            if(row.kind==='warenkorb'){
                assert.ok(row.paymentLogo.height<=40);
                assert.equal(row.couponInline,row.width>767);
                if(row.width>767){assert.deepEqual(row.colWidths,[750,750]);assert.equal(row.gap,16);assert.equal(row.left,1920-row.right-750);}
                else assert.ok(row.stack);
            }
        }
        console.log('8 header/wishlist/basket renders passed. Verified keyboard focus, basket geometry, CSS logo cap, coupon error and 5 languages at both widths.');
    } finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
