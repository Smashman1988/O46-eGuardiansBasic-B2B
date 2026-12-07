const { readAsset, sharedModule } = require('./theme_assets.cjs');
// Local DOM/ordering contract tests. All service fixtures are explicit; no shop writes.
// node tests/variant_matrix.cjs <rendered-Twig.json> <report.json>
const fs=require('node:fs'),assert=require('node:assert/strict'),acorn=require('acorn');
const {chromium}=require(process.env.O46_PLAYWRIGHT_MODULE||'playwright');
const templates=JSON.parse(readAsset(process.argv[2]));
const baselineCss=process.env.O46_MATRIX_BASELINE_CSS?readAsset(process.env.O46_MATRIX_BASELINE_CSS,'utf8'):null;
function moduleCode(file) {
    const source = fs.readFileSync(file, 'utf8');
    // Product pages can ship the matrix inline. Other page bundles call the shared module.
    if (!source.includes('window.__egSizeMatrixLoaded')) {
        const matrix = sharedModule(file, 'matrix');
        assert.ok(matrix, 'Matrix dependency for ' + file);
        return matrix;
    }
    const matches = [];
    function visit(node) {
        if (!node?.type) return;
        if (node.type === 'CallExpression' && node.callee.type === 'FunctionExpression' &&
            source.slice(node.start, node.end).includes('window.__egSizeMatrixLoaded')) matches.push(node);
        for (const value of Object.values(node)) {
            if (Array.isArray(value)) value.forEach(visit);
            else if (value?.type) visit(value);
        }
    }
    visit(acorn.parse(source, {ecmaVersion:'latest'}));
    assert.equal(matches.length, 1, 'Embedded matrix in ' + file);
    return '(' + source.slice(matches[0].start, matches[0].end) + ')';
}
const sizesPerColor=process.env.O46_MATRIX_LARGE?30:12;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;');
function fixture(mode){let attrs=[];if(mode==='none')attrs=[{}];if(mode==='size')attrs=Array.from({length:5},(_,i)=>({1:i+1}));if(mode==='color')attrs=[{2:101},{2:102}];if(mode==='size_color')attrs=Array.from({length:sizesPerColor*2},(_,i)=>({1:i%sizesPerColor+1,2:i<sizesPerColor?101:102}));const items={},variations=attrs.map((a,i)=>{const id=1001+i;items[id]={id,stock:i===1?0:50,price:i===0?3.49:i===2?1.25:8.99,ean:i===3?null:i===4?'00123456':i===5?'001234567890123456':'001234567'+String(id),images:[{url:'https://matrix.test/image-'+id+'.svg',urlMiddle:'https://matrix.test/image-'+id+'.svg',urlPreview:'https://matrix.test/image-'+id+'.svg'}]};return {variationId:id,attributes:Object.entries(a).map(([attributeId,valueId])=>({attributeId:Number(attributeId),attributeValueId:valueId}))}});return {items,variations}}
function matrixGeometry(page) {
    return page.locator('[data-eg-size-matrix]').evaluate(matrix => {
        const bounds = selector => matrix.querySelector(selector).getBoundingClientRect();
        return {height:bounds('.eg-size-matrix-body').height, status:bounds('[data-eg-matrix-status]').height,
            footer:bounds('.eg-size-matrix-footer').top - matrix.getBoundingClientRect().top};
    });
}
// The matrix accepts writes only from the currently rendered Quickview. Open the
// original Twig content through the shipped loader and Bootstrap before testing it.
async function openTestQuickview(page) {
    await page.addScriptTag({path:'resources/js/jquery-3.7.1.min.js'});
    await page.evaluate(() => {
        window.tseElem = null;
        O46Core.vendors.call(window);
        const modal = document.querySelector('.modal-cross');
        const body = modal.querySelector('.modal-body');
        const article = body.innerHTML;
        body.replaceChildren();
        modal.classList.remove('show');
        modal.style.display = 'none';
        const trigger = document.createElement('button');
        trigger.dataset.href = 'https://matrix.test/product/';
        trigger.dataset.testMatrixOpen = '';
        document.body.prepend(trigger);
        const get = eGuardians.apiservice.get;
        eGuardians.apiservice.get = function(url, args, reply, ...options) {
            if (new URL(url, 'https://matrix.test').searchParams.has('quickViewItem')) return reply(article);
            return get(url, args, reply, ...options);
        };
        eGuardians.events = {bindEvents() {}};
        O46Core.openQuickview(trigger, 0);
    });
    await page.waitForFunction(() => O46Core.quickview?.phase === 'shown' && O46Core.quickview.current?.rendered);
}
async function pageCase(b,asset,l,mode,kind){const p=await b.newPage({viewport:{width:mode==='size_color'||mode==='none'?390:1440,height:800},hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="44" height="36"><rect width="44" height="36" fill="grey"/></svg>'}));
const data=fixture(mode),matrix=templates[l][mode].html;
const html=`<html lang="${l}"><head><style>${readAsset('resources/css/main.min.css','utf8')}</style></head><body><header class="stickyhead" style="height:50px;background:white">Shop</header><div class="${kind==='quickview'?'modal modal-cross show':''}" style="${kind==='quickview'?'display:block':''}"><div class="${kind==='quickview'?'modal-dialog':''}"><div class="${kind==='quickview'?'modal-content':''}">${kind==='quickview'?'<div class="modal-header"><span>Product</span><button class="close">×</button></div>':''}<div class="${kind==='quickview'?'modal-body':''}"><article class="single"><h1>Long product title / Abbigliamento da lavoro / Chaussures de sécurité / Ropa de trabajo</h1><div class="single-prev-images"></div><a id="${kind==='quickview'?'ItemImgZoom2':'ItemImgZoom'}" class="MagicZoom" href="https://matrix.test/old.svg"><img></a><div data-item-variation data-eg-variations="${esc(JSON.stringify(data.variations))}"><div class="attribute-box" data-item-variation-select>${matrix}</div></div></article></div></div></div></div></body></html>`;
await p.setContent(html);const reserved=await matrixGeometry(p);await p.evaluate(data=>{window.fixtureData=data;window.observedMatrixHeads=new Set();const NativeObserver=ResizeObserver;window.ResizeObserver=class extends NativeObserver{observe(e,options){if(e.matches('.eg-size-matrix-head'))observedMatrixHeads.add(e);super.observe(e,options)}unobserve(e){observedMatrixHeads.delete(e);super.unobserve(e)}};window.calls={get:[],post:[],zoom:[]};window.basket=[];window.eGuardians={apiservice:{get(u,args,cb){calls.get.push(u);queueMicrotask(()=>cb({data:u.includes('/variations/batch')?{items:fixtureData.items}:u.includes('/basket/items')?basket:{basket:{quantity:0,itemSum:0,currency:'EUR'}}}))},post(u,payload,cb){calls.post.push({u,payload});basket=payload.basketItems.map(x=>({...x}));queueMicrotask(()=>cb({data:true,events:{AfterBasketChanged:{basket:{itemQuantity:basket.reduce((sum,row)=>sum+row.quantity,0),itemSum:0,currency:'EUR',shippingCountryId:1,itemWishListIds:[]}}}},201))}}};window.zoomCallbacks={};window.MagicZoom={stop:id=>calls.zoom.push(['stop',id]),start:id=>{calls.zoom.push(['start',id]);if(zoomCallbacks.onZoomReady)queueMicrotask(()=>zoomCallbacks.onZoomReady(id))},expand:node=>calls.zoom.push(['expand',node.id]),registerCallback:(name,fn)=>{const previous=zoomCallbacks[name];zoomCallbacks[name]=previous?id=>{previous(id);fn(id)}:fn}};},data);
await p.addScriptTag({path:'resources/js/'+(asset.includes('.min.')?'core.min.js':'core.js')});
if(!asset.includes('.min.'))await p.addScriptTag({path:'resources/js/zoom-loader.js'});
await p.addScriptTag({path:'resources/js/'+(asset.includes('.min.')?'matrix.min.js':'matrix.js')});
if(kind==='quickview')await openTestQuickview(p);
await p.addScriptTag({content:moduleCode('resources/js/'+asset)});await p.evaluate(()=>egInitSizeMatrices(document));await p.waitForFunction(()=>document.querySelector('[data-eg-price-value]')?.dataset.egPriceValue!=='0');
const m=p.locator('[data-eg-size-matrix]');const loaded=await matrixGeometry(p),initialized=loaded.height;
assert.equal(reserved.status,0,'Normal initialization starts with no occupied status line');
assert.equal(loaded.status,0,'No status line after success');
assert.ok(Math.abs(reserved.height-initialized)<=1 && Math.abs(reserved.footer-loaded.footer)<=1,
    'SSR and initialized matrix geometry: '+JSON.stringify({l,mode,kind,reserved,loaded}));
await p.setViewportSize({width:390,height:800});const rows=await m.locator('.eg-row').evaluateAll(es=>es.map(e=>({id:e.dataset.egVariationId,ean:e.querySelector('[data-eg-ean]').textContent,qty:e.querySelectorAll('[data-eg-qty]').length,sub:e.querySelectorAll('[data-eg-subtotal]').length})));
for(const r of rows){assert.equal(r.qty,1);assert.equal(r.sub,1);assert.equal(r.ean,data.items[r.id].ean||'–')}
await p.evaluate(()=>{egInitSizeMatrices(document);egInitSizeMatrices(document)});assert.equal((await p.evaluate(()=>calls.get.filter(x=>x.includes('/variations/')).length)),1,'one existing batch');
return {p,m,errors,data,rows,firstPaint:{reserved,initialized}};}
async function functional(x){const {p,m,data,rows}=x;
await m.evaluate(e=>{window.savedMatrixParent=e.parentElement;window.savedMatrix=e;e.remove()});await p.waitForTimeout(30);assert.equal(await p.evaluate(()=>observedMatrixHeads.size),0);await p.evaluate(()=>{savedMatrixParent.append(savedMatrix);egInitSizeMatrices(document)});await p.waitForTimeout(30);assert.equal(await p.evaluate(()=>observedMatrixHeads.size),1);
const first=rows[0].id,other=rows.find(r=>r.id!==first&&data.items[r.id].stock>0)?.id;
async function set(id,value){await m.locator('[data-eg-variation-id="'+id+'"] [data-eg-qty]').fill(String(value));await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))}
await set(first,3);assert.equal(await m.locator('.eg-active').getAttribute('data-eg-variation-id'),first);assert.equal(await m.locator('[data-eg-qty]:focus').evaluate(e=>getComputedStyle(e).outlineWidth),'2px');assert.equal(await m.locator('[data-eg-total-qty]').textContent(),'3');await set(first,1);assert.equal(await m.locator('[data-eg-total-qty]').textContent(),'1');await set(first,0);assert.equal(await m.locator('[data-eg-total-qty]').textContent(),'0');
if(other){await set(other,2);await set(first,3);assert.equal(await m.locator('[data-eg-total-qty]').textContent(),'5');const expected=3*data.items[first].price+2*data.items[other].price;const shown=await m.locator('[data-eg-total-sum]').textContent();assert.ok(shown.includes(expected.toFixed(2).replace('.',','))||shown.includes(expected.toFixed(2)),shown)}else await set(first,3);
const zero=rows.find(r=>data.items[r.id].stock===0);if(zero){const field=m.locator('[data-eg-variation-id="'+zero.id+'"] [data-eg-qty]');assert.equal(await field.isDisabled(),true);assert.equal(await field.getAttribute("max"),"0");assert.equal(await m.locator('[data-eg-variation-id="'+zero.id+'"] [data-eg-qty]').inputValue(),'0')}
// EAN remains selectable plain text with exact variant values, including leading zeros.
assert.equal(await m.locator('[data-eg-copy-ean], [data-eg-copy-status], .eg-copy-ean').count(),0);
for(const row of rows){const value=m.locator('[data-eg-variation-id="'+row.id+'"] [data-eg-ean]');const expected=data.items[row.id].ean||'–';assert.equal(await value.textContent(),expected);assert.equal(await value.evaluate(e=>getComputedStyle(e).userSelect),'text');const selected=await value.evaluate(e=>{const r=document.createRange();r.selectNodeContents(e);const s=getSelection();s.removeAllRanges();s.addRange(r);return s.toString()});assert.equal(selected,expected)}await p.evaluate(()=>getSelection().removeAllRanges());
const colors=m.locator('[data-eg-color-preview]');if(await colors.count()){await colors.last().click();await p.waitForTimeout(20);assert.equal(await m.getAttribute('data-eg-preview-vid'),rows.at(-1).id);assert.equal(await p.evaluate(()=>calls.get.filter(x=>x.includes('/variations/')).length),1)}
await p.evaluate(() => {
    window.readActiveRows = () => (es=>es.map(e=>({bg:getComputedStyle(e).backgroundColor,bar:getComputedStyle(e).boxShadow,border:getComputedStyle(e).borderBottomColor,before:getComputedStyle(e,'::before').content,after:getComputedStyle(e,'::after').content})))([...document.querySelectorAll('[data-eg-size-matrix] .eg-active')]);
    if (window.jQuery) window.jQuery('.modal-cross').one('hide.bs.modal', () => { window.matrixActiveBeforeClose = window.readActiveRows(); });
});
await m.locator('[data-eg-matrix-add]').evaluate(e=>e.click());await p.waitForFunction(()=>calls.post.length===1&&document.querySelector('[data-eg-total-qty]').textContent==='0');const posted=await p.evaluate(()=>calls.post[0].payload.basketItems);assert.deepEqual(posted,[{variationId:Number(first),quantity:3},...(other?[{variationId:Number(other),quantity:2}]:[])]);if(await m.locator('xpath=ancestor::div[contains(@class,"modal-cross")]').count()){
    await p.waitForFunction(()=>O46Core.quickview.phase==='hidden');
    // A subsequent layout check uses a newly opened and fully rendered article.
    await p.evaluate(()=>O46Core.openQuickview(document.querySelector('[data-test-matrix-open]'), 0));
    await p.waitForFunction(()=>O46Core.quickview.phase==='shown' && document.querySelector('[data-eg-size-matrix] .eg-row'));
}
await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
const active=await p.evaluate(()=>window.matrixActiveBeforeClose || window.readActiveRows());assert.equal(active.length,1);assert.equal(active[0].bg,'rgb(230, 241, 217)');assert.ok(active[0].bar.includes('inset'));assert.equal(active[0].border,'rgb(150, 150, 150)');assert.equal(active[0].before,'none');assert.equal(active[0].after,'none');assert.deepEqual(x.errors,[]);return {variants:rows.length,oneBatch:true,basketPost:posted,firstPaint:x.firstPaint};}
async function layout(x,w,kind){const {p,m}=x;await p.setViewportSize({width:w,height:800});await p.waitForTimeout(25);return m.evaluate((e,kind)=>{const b=e.getBoundingClientRect(),head=e.querySelector('.eg-size-matrix-head'),rect=n=>n.getBoundingClientRect();return {width:b.width,viewport:innerWidth,body:document.body.scrollWidth,layout:getComputedStyle(e.querySelector('.eg-row')).gridTemplateAreas,headTop:getComputedStyle(head).top,headVisible:!!rect(head).width,labels:[...head.querySelectorAll('[data-eg-col]')].filter(c=>c.clientWidth&&rect(head).width).map(c=>{const f=c.querySelector('.eg-label-full'),short=c.classList.contains('eg-use-short-label'),shown=c.querySelector(short?'.eg-label-short':'.eg-label-full'),style=getComputedStyle(c),padding=parseFloat(style.paddingLeft)+parseFloat(style.paddingRight),outer=parseFloat(style.width)+(style.boxSizing==='border-box'?0:padding+parseFloat(style.borderLeftWidth)+parseFloat(style.borderRightWidth)),scale=rect(c).width/outer;return {col:c.dataset.egCol,full:f.textContent,short,fullWidth:rect(f).width,available:(c.clientWidth-padding)*scale,shownWidth:rect(shown).width,text:shown.textContent,scale}}),heights:[...e.querySelectorAll('.eg-row')].map(r=>rect(r).height),bad:[...e.querySelectorAll('.eg-row')].flatMap(r=>[...r.querySelectorAll('[data-eg-col],input[data-eg-qty]')].filter(c=>c.scrollWidth>c.clientWidth+1||rect(c).right>b.right+1||rect(c).left<b.left-1).map(c=>({id:r.dataset.egVariationId,col:c.dataset.egCol||'input',width:rect(c).width,scroll:c.scrollWidth}))),hidden:[...e.querySelectorAll('[data-eg-ean],[data-eg-subtotal],input[data-eg-qty]')].filter(c=>!rect(c).width).length,close:kind==='quickview'?rect(document.querySelector('.close')).toJSON():null}},kind)}
function verifyHeadings(v) {
 for(const label of v.labels){assert.equal(label.short,label.fullWidth>label.available+.25*label.scale,JSON.stringify(label));assert.ok(label.shownWidth<=label.available+.6*label.scale,JSON.stringify(label));}
}
async function verifyVariantSeparators(x) {
 const result=await x.m.evaluate(e=>[...e.querySelectorAll('.eg-row')].map(r=>{const d=r.querySelector('.eg-row-details'),s=getComputedStyle(d),row=getComputedStyle(r),a=r.getBoundingClientRect(),b=d.getBoundingClientRect();return {compact:s.display!=='contents',zoom:parseFloat(getComputedStyle(document.body).zoom)||1,border:row.borderBottomWidth,color:row.borderBottomColor,shadow:row.boxShadow,rowWidth:a.width,detailsWidth:b.width,left:a.left,detailsLeft:b.left,bg:s.backgroundColor}}));
 for(const r of result){if(r.zoom===1)assert.equal(r.border,'1px');else assert.ok(parseFloat(r.border)>0);if(r.compact){assert.equal(r.color,'rgb(150, 150, 150)');assert.ok(r.shadow.includes('rgb(150, 150, 150) 0px -1px'));assert.equal(r.bg,'rgba(0, 0, 0, 0)')}else{assert.equal(r.color,'rgb(184, 184, 184)');assert.ok(!r.shadow.includes('rgb(150, 150, 150)'))}}
 if(baselineCss){const shapes=await x.p.evaluate(baseline=>{const style=document.querySelector('head style'),current=style.textContent,measure=()=>[...document.querySelectorAll('.eg-row')].map(r=>({height:r.getBoundingClientRect().height,width:r.getBoundingClientRect().width,border:getComputedStyle(r).borderBottomWidth,inputWidth:r.querySelector('[data-eg-qty]').getBoundingClientRect().width})),after=measure();style.textContent=baseline;const before=measure();style.textContent=current;return {before,after}},baselineCss);assert.deepEqual(shapes.after,shapes.before,'Row and input geometry unchanged')}
 return {rows:result.length,baselineCompared:!!baselineCss};
}
async function stickyStages(x,w,kind) {
 const {p,m}=x;await p.setViewportSize({width:w,height:500});
 await p.locator('article.single').evaluate(e=>{if(!e.nextElementSibling?.hasAttribute('data-matrix-test-space')){const space=document.createElement('div');space.setAttribute('data-matrix-test-space','');space.style.height='1100px';e.after(space)}});
 await p.waitForTimeout(30);
 const head=m.locator('.eg-size-matrix-head');if(!await head.isVisible())return {cards:true};
 const out=[];
 for(const stage of ['entry','middle','last','exit']){
  await m.evaluate((e,{kind,stage})=>{const table=e.querySelector('.eg-size-matrix-table'),head=table.querySelector('.eg-size-matrix-head'),rows=table.querySelectorAll('.eg-row'),scroller=kind==='quickview'?e.closest('.modal-body'):document.scrollingElement;const offset=parseFloat(getComputedStyle(head).top)+(kind==='quickview'?scroller.getBoundingClientRect().top+parseFloat(getComputedStyle(scroller).paddingTop):0);const rect=table.getBoundingClientRect(),h=head.getBoundingClientRect().height,last=rows[rows.length-1].getBoundingClientRect().height,distance={entry:-10,middle:rect.height/2,last:rect.height-h-last,exit:rect.height+1}[stage];scroller.scrollTo({top:scroller.scrollTop+rect.top-offset+distance,behavior:'instant'});},{kind,stage});
  await p.waitForTimeout(20);
  const v=await m.evaluate((e,kind)=>{const head=e.querySelector('.eg-size-matrix-head'),table=head.parentElement,footer=e.querySelector('.eg-size-matrix-footer'),r=head.getBoundingClientRect(),t=table.getBoundingClientRect(),f=footer.getBoundingClientRect(),body=e.closest('.modal-body'),offset=parseFloat(getComputedStyle(head).top)+(kind==='quickview'?body.getBoundingClientRect().top+parseFloat(getComputedStyle(body).paddingTop):0),last=e.querySelector('.eg-row:last-child'),q=last.querySelector('[data-eg-qty]').getBoundingClientRect(),ean=last.querySelector('[data-eg-ean]').getBoundingClientRect();return {headTop:r.top,headBottom:r.bottom,expected:Math.min(Math.max(t.top,offset),t.bottom-r.height),tableBottom:t.bottom,footerTop:f.top,qtyTop:q.top,eanTop:ean.top,offset}},kind);
  assert.ok(Math.abs(v.headTop-v.expected)<1,JSON.stringify({w,kind,stage,v}));assert.ok(v.headBottom<=v.footerTop+1);
  if(stage==='last'){assert.ok(v.headBottom<=v.qtyTop+1);assert.ok(v.headBottom<=v.eanTop+1)}
  if(stage==='exit')assert.ok(v.headBottom<=v.offset+1);
  out.push({stage,...v});
 }
 return {stages:out};
}
(async()=>{const b=await chromium.launch({executablePath:process.env.O46_BROWSER_EXECUTABLE}),report={mode:'LOCAL_FIXTURES',functional:[],layout:[],extra:[],sticky:[]};try{
for(const l of ['de','en','fr','it','es'])for(const mode of ['none','size','color','size_color'])for(const kind of ['pdp','quickview']){const asset=kind==='pdp'?'item.min.js':'cat.min.js',x=await pageCase(b,asset,l,mode,kind);try{const f=await functional(x);report.functional.push({asset,l,mode,kind,...f,result:'PASS'});for(const w of [320,360,375,390,414,430,480,768,1024,1440,1920]){const v=await layout(x,w,kind);verifyHeadings(v);v.separators=await verifyVariantSeparators(x);assert.equal(v.hidden,0);assert.deepEqual(v.bad,[],JSON.stringify({l,mode,kind,w,bad:v.bad}));assert.ok(v.body<=w+1);if(v.close)assert.ok(v.close.y>=0&&v.close.bottom<=800);report.layout.push({l,mode,kind,w,...v,result:'PASS'});if(mode==='size'||mode==='size_color')report.sticky.push({l,mode,kind,w,...await stickyStages(x,w,kind),result:'PASS'})}
if(mode==='size_color'){await x.p.setViewportSize({width:768,height:800});for(const width of [280,340,580]){await x.p.locator('.attribute-box').evaluate((e,w)=>{e.style.width=w+'px';e.style.maxWidth='100%'},width);const v=await layout(x,768,kind);verifyHeadings(v);assert.deepEqual(v.bad,[]);report.extra.push({l,kind,container:width,...v})}await x.p.locator('.attribute-box').evaluate(e=>e.style.removeProperty('width'));for(const zoom of [.8,1.25,1.5,2]){await x.p.evaluate(z=>document.body.style.zoom=String(z),zoom);const v=await layout(x,768,kind);verifyHeadings(v);assert.deepEqual(v.bad,[]);await verifyVariantSeparators(x);report.extra.push({l,kind,zoom,...v})}await x.p.evaluate(()=>{document.body.style.zoom='';document.documentElement.style.fontSize='20px'});const large=await layout(x,390,kind);verifyHeadings(large);assert.deepEqual(large.bad,[]);assert.equal(large.hidden,0);assert.ok(large.body<=391);report.extra.push({l,kind,rootFontSize:20,...large});}
}finally{await x.p.close()}}
for(const name of ['cat.js','item.js','main.js','vue.js','main.min.js','vue.min.js'])for(const l of ['de','en','fr','it','es']){const x=await pageCase(b,name,l,'size_color','pdp');try{report.functional.push({asset:name,l,mode:'size_color',kind:'pdp',...await functional(x),result:'PASS'})}finally{await x.p.close()}}
console.log(report.functional.length+' functional cases, '+report.layout.length+' layouts, '+report.extra.length+' container/zoom cases; '+report.sticky.length+' sticky scenarios PASS');
}catch(e){report.error=e.stack;console.error(e);process.exitCode=1}finally{await b.close();fs.writeFileSync(process.argv[3],JSON.stringify(report,null,2))}})();
