// Offline real Twig card output, built CSS, local fonts and downloaded product photos.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.O46_PLAYWRIGHT_MODULE||'playwright');
const D=path.resolve(process.argv[2]),root=path.resolve(__dirname,'..'),rows=[];
const read=p=>fs.readFileSync(p,'utf8');
const candidate=process.argv.includes('--candidate');
const bottomReview=process.argv.includes('--bottom-align');
const head=read(D+'/before/resources/views/PageDesign/Partials/Head.twig');
const fonts=[...head.replaceAll('{{ headThemePath }}', '/theme').replaceAll("{{ plugin_path('GuardiansBasicB2B') }}",'/theme').matchAll(/@font-face\{[^}]+\}/g)].slice(0,3).map(x=>x[0]).join('');
const critical=[...read(candidate?D+'/candidate-head.twig':root+'/resources/views/PageDesign/Partials/Head.twig').replaceAll('{{ headThemePath }}', '/theme').replaceAll("{{ plugin_path('GuardiansBasicB2B') }}",'/theme').matchAll(/<style>(@font-face[\s\S]*?)<\/style>/g)].map(x=>x[1]);
const criticalRows=[];
const wrapperRows=[],overlayRows=[];
const design=process.argv.includes('--design');
const imageReview=process.argv.includes('--images');
const compactRatings=process.argv.includes('--compact-ratings');
const widths=bottomReview?[...(compactRatings?[320]:[]),360,390,430,768,1200,1440]:imageReview?[360,390,430,768,1024,1200,1440,1774]:design?[360,390,768,1200,1440,1774]:[360,390,575,576,767,768,991,992,1199,1200,1400,1401,1440,1600];
const imageBounds=imageReview?JSON.parse(read(D+'/image-bounds.json')):null;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.O46_BROWSER_EXECUTABLE});
 try{for(const lang of['de','en','fr','it','es'])for(const width of widths)for(const version of['before','after']){
    if((design||imageReview)&&lang!=='de'&&![390,1440].includes(width))continue;
    const page=await browser.newPage({viewport:{width,height:900}}),errors=[],imageRequests=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',route=>{
        const url=new URL(route.request().url()),name=path.basename(url.pathname);
        if(url.pathname.startsWith('/visual/')){imageRequests.push(url.pathname);const file=D+url.pathname.replace(/\.avif$/,'');return fs.existsSync(file)?route.fulfill({path:file}):route.abort();}
        const font=root+'/resources/documents/fonts/'+name;
        if(/\.woff2?$/.test(name)&&fs.existsSync(font))return route.fulfill({path:font});
        return route.abort();
    });
    const css=read(version==='before'?D+'/before/resources/css/main.min.css':candidate?D+'/candidate.css':root+'/resources/css/main.min.css');
    const html=read(D+`/cards-${lang}-${version}.html`);
    await page.setContent('<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="https://cards.test/"><style>'+fonts+css+'</style></head><body class="hold-transition"><main id="page-body" class="container-fluid" style="padding:12px">'+html+'</main><button id="totop" hidden>Top</button></body></html>');
    await page.evaluate(()=>document.fonts.ready);
    const initial=await page.locator('.cat-item-image').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().height));
    // Execute the real loader instead of manually hydrating data-src attributes.
    for(const file of ['jquery-3.7.1.min.js','core.min.js','cat.min.js'])await page.addScriptTag({path:root+'/resources/js/'+file});
    await page.evaluate(()=>eGuardians.initialize());
    for(const card of await page.locator('.cat-item').all()){
        await card.locator('picture img').scrollIntoViewIfNeeded();
        await card.locator('picture img').evaluate(i=>new Promise((resolve,reject)=>{if(i.complete&&i.naturalWidth)return resolve();i.addEventListener('load',resolve,{once:true});i.addEventListener('error',()=>reject(Error('Product photo failed')),{once:true});}));
    }
    await page.evaluate(()=>scrollTo(0,0));
    await page.waitForFunction(()=>[...document.images].every(e=>e.complete&&e.naturalWidth>0));
    const values=await page.locator('.cat-item').evaluateAll(cards=>cards.map(card=>{
        const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
        const image=card.querySelector('.cat-item-image'),photo=image.querySelector('picture img');
        const overlays=[...image.querySelectorAll('.cat-badges>.item-action,.cat-logo,.item-action2')];
        const parts=['.cat-item-sizes','.cat-item-name','.cat-card-price','.linkabso'].map(s=>card.querySelector(s)).filter(Boolean);
        const logo=image.querySelector('.cat-logo');
        const sizeContainer=card.querySelector('.cat-attr-sizes');
        const badge=card.querySelector('.item-action2');
        let starInsets=null;
        if(badge){const b=rect(badge),s=rect(badge.querySelector('.rating-grey'));starInsets=[s.x-b.x,b.right-s.right,s.y-b.y,b.bottom-s.bottom];}
        const name=card.querySelector('.cat-item-name'),price=card.querySelector('.cat-card-price');
        const textBottom=e=>{const r=e.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(e);return Math.max(...[...range.getClientRects()].filter(t=>t.top<r.bottom-.1).map(t=>Math.min(t.bottom,r.bottom)));};
        return {card:rect(card),image:rect(image),photo:rect(photo),fit:getComputedStyle(photo).objectFit,natural:[photo.naturalWidth,photo.naturalHeight],logo:logo?{rect:rect(logo),natural:[logo.naturalWidth,logo.naturalHeight],fit:getComputedStyle(logo).objectFit}:null,parts:parts.map(rect),button:rect(card.querySelector('button')),ratingText:card.querySelector('.item-action2')?.textContent.trim()||'',sizes:[...card.querySelectorAll('.availsize')].map(e=>({text:e.textContent,rect:rect(e),overflow:e.scrollWidth>e.clientWidth+1,interactive:e.matches('button,a,input,[role=button],[aria-selected],[aria-pressed]')})),
            content:card.querySelector('.cat-item-data').textContent.replace(/\s+/g,' ').trim(),sizeContainer:rect(sizeContainer),badgeGroup:card.querySelector('.cat-badges')?rect(card.querySelector('.cat-badges')):null,
            starInsets,priceParts:[...price.children].map(rect),name:rect(name),nameTextBottom:textBottom(name),price:rect(price),saleTextBottom:textBottom(price.querySelector('.outlet-green')),rrpTextBottom:price.querySelector('.font-12')?textBottom(price.querySelector('.font-12')):null,dataPadding:getComputedStyle(card.querySelector('.cat-item-data')).padding,cellPaddingBottom:getComputedStyle(card.parentElement).paddingBottom,
            alignment:[...card.querySelectorAll('.sizebox,.availsize,.cat-item-name,.cat-card-price,.cat-card-price>span')].map(e=>getComputedStyle(e).textAlign),
            sizesJustify:getComputedStyle(sizeContainer).justifyContent,priceJustify:getComputedStyle(card.querySelector('.cat-card-price')).justifyContent,
            overlays:overlays.map(e=>({kind:e.matches('.cat-logo')?'logo':e.matches('.item-action2')?'rating':e.matches('.i-action-sale')?'sale':'sustainability',rect:rect(e),position:getComputedStyle(e).position,pointer:getComputedStyle(e).pointerEvents,background:getComputedStyle(e).backgroundColor,clickThrough:(()=>{const r=e.getBoundingClientRect();const x=r.x+r.width/2,y=r.y+r.height/2;if(x<0||x>=innerWidth||y<0||y>=innerHeight)return null;return !!document.elementFromPoint(x,y)?.closest('a.product-list')})()}))};
    }));
    if(imageReview)values.forEach((v,i)=>{
        const painted=(rect,natural,bounds)=>{
            const scale=Math.min(rect.w/natural[0],rect.h/natural[1]);
            const x=rect.x+(rect.w-natural[0]*scale)/2,y=rect.y+(rect.h-natural[1]*scale)/2;
            return {x,y,w:natural[0]*scale,h:natural[1]*scale,scale,
                content:{x:x+bounds[0]*scale,y:y+bounds[1]*scale,w:(bounds[2]-bounds[0])*scale,h:(bounds[3]-bounds[1])*scale}};
        };
        v.painted=painted(v.photo,v.natural,imageBounds[i+'.jpg'].bounds);
        if(v.logo)v.logo.painted=painted(v.logo.rect,v.logo.natural,imageBounds[i+'-logo'].bounds);
        if(version==='after'){
            // Latest design: common top edge, at most 30% overlap, measured against contain pixels.
            const intersection=(a,b)=>({w:Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)),h:Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y))});
            const headerHeight=Math.max(v.badgeGroup?.h||0,v.logo?.rect.h||0);
            assert.ok(Math.abs(v.photo.y-v.image.y-(6+.7*headerHeight))<1,'Photo boundary derives from actual label/logo heights');
            if(v.badgeGroup){
                assert.ok(Math.abs(v.badgeGroup.y-v.image.y-4)<1,'All label groups start at the common card edge');
                const hit=intersection(v.badgeGroup,v.painted);
                assert.ok(!hit.w||hit.h/v.badgeGroup.h<=.3+1/v.badgeGroup.h,'Sustainability is included in the top label group budget');
            }
            for(const o of v.overlays.filter(o=>o.kind==='sale'||o.kind==='logo')){
                    assert.ok(Math.abs(o.rect.y-v.image.y-4)<1,'Discounts and logos share the same top offset on every card');
                    const visible=o.kind==='logo'?v.logo.painted:o.rect,hit=intersection(visible,v.painted);
                    o.photoOverlap=hit.w>0?hit.h/visible.h:0;
                    assert.ok(o.photoOverlap<=.3+1/visible.h,'At most 30% overlaps the actual product image');
            }
            for(let a=0;a<v.overlays.length;a++)for(let b=a+1;b<v.overlays.length;b++){
                const hit=intersection(v.overlays[a].rect,v.overlays[b].rect);
                assert.ok(hit.w<=1||hit.h<=1,'Labels, logo and ratings never overlap each other');
            }
            assert.ok(v.image.bottom-v.photo.bottom<=3.01,'No bottom strip reserved for ratings');
            assert.ok(v.photo.x-v.image.x<=2.01&&v.image.right-v.photo.right<=2.01,'Photo uses the full available width');
            if(compactRatings && v.starInsets)assert.ok(Math.max(...v.starInsets)-Math.min(...v.starInsets)<0.1,'Stars have equal clearance on all four sides: '+v.starInsets);
            if(compactRatings && i===5){
                // Printed “3 PAAR” rectangle in visual/5.jpg (267 × 300 source pixels).
                assert.deepEqual(v.natural,[267,300]);
                const label={x:v.painted.x+82*v.painted.scale,y:v.painted.y+274*v.painted.scale,w:103*v.painted.scale,h:26*v.painted.scale};
                const badge=v.overlays.find(o=>o.kind==='rating').rect;
                const gap=Math.hypot(Math.max(label.x-badge.right,badge.x-label.x-label.w,0),Math.max(label.y-badge.bottom,badge.y-label.y-label.h,0));
                assert.ok(gap>=3,'Rating must leave space around the printed pack label: '+width+'px, '+gap);
            }
            if(v.logo)assert.equal(v.logo.fit,'contain','Complete logo preserved');
        }
    });
    assert.deepEqual(errors,[]);assert.equal(values.length,12);
    if(version==='after'){
        const lineGroups=new Map();
        values.forEach((v,i)=>{
            assert.equal(v.image.h,initial[i],'Image hydration must preserve geometry');
            assert.equal(v.fit,'contain','Full product image preserved');
            assert.ok(v.photo.h>50&&v.photo.bottom<=v.image.bottom+1&&v.photo.y>=v.image.y-1,'Loaded photo stays in its visible frame');
            for(const size of v.sizes){assert.equal(size.overflow,false,'Complete size label wraps');assert.equal(size.interactive,false,'Informational sizes');}
            assert.ok(v.alignment.every(a=>a==='center'),'Sizes, OneSize, name, UVP and sale price centered');
            if(process.argv.includes('--inline-prices')){
                const a=v.priceParts[0], b=v.priceParts.at(-1);
                assert.ok(a===b || (a.right<=b.x+1 && Math.min(a.bottom,b.bottom)>Math.max(a.y,b.y)), 'RRP and sale on a single line');
                assert.ok(a.x>=v.price.x-1 && b.right<=v.price.right+1 && Math.abs(a.x+b.right-v.price.x-v.price.right)<2, 'Whole price group fits and is centered: '+JSON.stringify({width,price:v.price,a,b}));
            }
            assert.equal(v.sizesJustify,'center');assert.equal(v.priceJustify,'center');
            const sizeLines=new Map();for(const s of v.sizes){const y=Math.round(s.rect.y);if(!sizeLines.has(y))sizeLines.set(y,[]);sizeLines.get(y).push(s.rect);}
            for(const line of sizeLines.values())assert.ok(Math.abs((Math.min(...line.map(r=>r.x))+Math.max(...line.map(r=>r.right)))/2-(v.sizeContainer.x+v.sizeContainer.w/2))<1,'Each wrapped size row centered');
            assert.equal(v.ratingText,'','Only rating stars, no count');
            assert.ok(v.button.h>=44,'Touch target');
            for(let j=1;j<v.parts.length;j++)assert.ok(v.parts[j].y>=v.parts[j-1].bottom-1,'Card content must not overlap');
            for(const o of v.overlays){if(o.kind==='rating')assert.equal(o.position,'absolute','Ratings remain a bottom overlay');assert.equal(o.pointer,'none');assert.notEqual(o.clickThrough,false,'Overlay must retain image click');assert.ok(o.rect.x>=v.image.x-1&&o.rect.right<=v.image.right+1&&o.rect.y>=v.image.y-1&&o.rect.bottom<=v.image.bottom+1,'Overlay stays inside image');}
            const key=Math.round(v.card.y);if(!lineGroups.has(key))lineGroups.set(key,[]);lineGroups.get(key).push(v);
        });
        for(const line of lineGroups.values()){
            assert.ok(Math.max(...line.map(v=>v.button.bottom))-Math.min(...line.map(v=>v.button.bottom))<2,'Buttons align per row');
            if(bottomReview){
                for(const get of [v=>v.name.bottom,v=>v.nameTextBottom,v=>v.price.bottom,v=>v.saleTextBottom])assert.ok(Math.max(...line.map(get))-Math.min(...line.map(get))<2,'Name, actual last name line, price and sale text align at the bottom: '+JSON.stringify(line.map(v=>({name:v.name.bottom,text:v.nameTextBottom,price:v.price.bottom,sale:v.saleTextBottom}))));
                const rrps=line.map(v=>v.rrpTextBottom).filter(v=>v!==null);
                if(rrps.length>1)assert.ok(Math.max(...rrps)-Math.min(...rrps)<2,'RRP text aligns per row');
                for(const v of line){assert.equal(v.dataPadding,'0px');assert.equal(v.cellPaddingBottom,'10px');}
            }
        }
        if(width>=1200)assert.equal([...lineGroups.values()][0].length,6,'Six desktop columns');
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No viewport overflow');
        if(lang==='de'&&[390,1440].includes(width)){
            const geometry=()=>page.locator('.cat-item,.cat-item-image,.cat-item-data').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));
            const shown=await geometry();
            await page.locator('.cat-badges>.item-action,.cat-logo,.item-action2').evaluateAll(es=>es.forEach(e=>e.style.display='none'));
            assert.deepEqual(await geometry(),shown,'Overlay presence never increases the frame or card height');
            await page.locator('.cat-badges>.item-action,.cat-logo,.item-action2').evaluateAll(es=>es.forEach(e=>e.style.removeProperty('display')));
            overlayRows.push({width,status:'PASS',cards:values.length});
        }
    }
    if(lang==='de'&&(imageReview||[360,390,768,1200,1440,1774].includes(width)))await page.screenshot({path:D+`/cards-${width}-${version}.png`,fullPage:true});
    if(imageReview&&lang==='de'&&[390,1440].includes(width)){
        if(compactRatings)await page.locator('.cat-item').nth(5).screenshot({path:D+'/pack-'+width+'-'+version+'.png'});
        await page.evaluate(()=>scrollTo(0,0));
        const last=values[width===390?1:5];
        await page.screenshot({path:D+`/row-${width}-${version}.png`,clip:{x:0,y:0,width,height:Math.ceil(last.card.bottom+12)}});
    }
    if(lang==='de'&&width===1774)await page.locator('.cat-item').nth(1).screenshot({path:D+`/detail-${version}.png`});
    const initialImageRequests=[...imageRequests];
    if(lang==='de'&&version==='after'&&[390,1440].includes(width)){
        const geometry=()=>page.locator('.cat-item,.cat-item-image,.cat-item-sizes,.cat-item-name,.cat-card-price,.linkabso').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));
        const full=await geometry();
        for(let branch=0;branch<critical.length;branch++){
            await page.locator('style').evaluate((e,css)=>e.textContent=css,critical[branch]);
            const actual=await geometry();const same=JSON.stringify(actual)===JSON.stringify(full);
            criticalRows.push({width,branch,same,full:same?undefined:full,actual:same?undefined:actual});
        }
        await page.locator('style').evaluate((e,css)=>e.textContent=css,fonts+css);
        // Homepage/recommendations use div grid cells; PDP cross-selling has four desktop columns.
        const listing=page.locator('.category-product-list'),original=await listing.innerHTML();
        for(const kind of ['home','cross-selling']){
            let cells=original.replace(/<article\b/g,'<div').replace(/<\/article>/g,'</div>');
            if(kind==='cross-selling')cells=cells.replace(/col-(xl|xlg|xxlg)-2/g,'col-$1-3');
            await listing.evaluate((e,html)=>e.innerHTML=html,cells);
            const cards=await page.locator('.cat-item').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect(),b=e.querySelector('.linkabso').getBoundingClientRect();return {y:r.y,h:r.height,bottom:b.bottom,buttonHeight:b.height}}));
            const first=cards.filter(e=>Math.abs(e.y-cards[0].y)<1);
            assert.equal(first.length,width===390?2:(kind==='home'?6:4));
            assert.ok(Math.max(...first.map(e=>e.bottom))-Math.min(...first.map(e=>e.bottom))<2);
            assert.ok(cards.every(e=>e.buttonHeight>=44));
            assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
            wrapperRows.push({kind,width,status:'PASS',columns:first.length});
        }
        await listing.evaluate((e,html)=>e.innerHTML=html,original);
    }
    rows.push({lang,width,version,cards:values.length,status:'PASS',firstRowHeight:values[0].card.h,values,imageRequests:initialImageRequests,errors});
    await page.close();
 }}finally{await browser.close();fs.writeFileSync(D+'/card-layout.json',JSON.stringify({rows,criticalRows,wrapperRows,overlayRows},null,2));}
 assert.ok(criticalRows.every(r=>r.same),'Critical/full card geometry: '+criticalRows.filter(r=>!r.same).map(r=>r.width+'/'+r.branch).join(', '));
 for(const row of rows.filter(r=>r.version==='after')){
    const before=rows.find(r=>r.version==='before'&&r.lang===row.lang&&r.width===row.width);
    assert.deepEqual([...row.imageRequests].sort(),[...before.imageRequests].sort(),'Unchanged image request multiset');
    if(imageReview)row.values.forEach((v,i)=>{
        const old=before.values[i];
        assert.ok(v.painted.scale>=old.painted.scale,'No product becomes smaller');
        if(bottomReview)assert.ok(v.card.h+parseFloat(v.cellPaddingBottom)<=old.card.h+parseFloat(old.cellPaddingBottom)+1,'Total row footprint does not grow');
        else assert.ok(v.card.h<=old.card.h+1,'Cards do not grow');
        assert.equal(v.content,old.content,'All product information retained');
        if(v.logo)assert.ok(v.logo.painted.scale>=old.logo.painted.scale,'No logo becomes smaller');
        if(bottomReview){
            const relative=(part,card)=>[part.x-card.x,part.y-card.y,part.w,part.h];
            assert.deepEqual(relative(v.image,v.card),relative(old.image,old.card),'Image geometry unchanged');
            assert.deepEqual(relative(v.photo,v.card),relative(old.photo,old.card),'Photo geometry unchanged');
            v.overlays.forEach((o,j)=>{
                if(compactRatings && o.kind==='rating')assert.ok(o.rect.w<old.overlays[j].rect.w && o.rect.h<old.overlays[j].rect.h,'Stars and backdrop shrink together');
                else assert.deepEqual(relative(o.rect,v.card),relative(old.overlays[j].rect,old.card),'Overlay geometry unchanged');
            });
        }
    });
 }
 console.log(JSON.stringify({status:'PASS',cases:rows.length,cards:rows.length*12,criticalBranches:criticalRows.length,gridContexts:wrapperRows.length,overlayGeometry:overlayRows.length,widths}));
})().catch(e=>{console.error(e);process.exitCode=1});
