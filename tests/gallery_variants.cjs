const { readAsset } = require('./theme_assets.cjs');
// Local regression for delayed responses and synthetic image-link navigation.
// The four production sources run against real DOMs; the native zoom API is a recorder.
const fs=require('node:fs'),assert=require('node:assert/strict'),acorn=require('acorn');
const {chromium}=require(process.env.O46_PLAYWRIGHT_MODULE||'playwright');
const names=['toInt','getZoomContextFromMatrix','escapeHtml','getProductTitleForGallery','normalizeThumbUrl','ensureZoomAnchor','setMainImageNow','initMatrixZoomCallbacks','releaseMatrixZoom','ensureQuickviewZoom','updateMagicZoomWithGallery','previewVariationFromRow'];
function functions(source){const found={};function walk(n){if(!n?.type)return;if(n.type==='FunctionDeclaration'&&names.includes(n.id.name)){assert.ok(!found[n.id.name],n.id.name);found[n.id.name]=source.slice(n.start,n.end)}for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(walk);else if(v?.type)walk(v)}}walk(acorn.parse(source,{ecmaVersion:'latest'}));assert.equal(Object.keys(found).length,names.length);return Object.values(found).join('\n')}
(async()=>{const b=await chromium.launch({executablePath:process.env.O46_BROWSER_EXECUTABLE}),results=[];try{
 for(const name of ['cat','item','main','vue'])for(const modal of [false,true]){
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'}));
 const id=modal?'ItemImgZoom2':'ItemImgZoom';
 await p.setContent(`<h1>Gallery</h1><div class="${modal?'modal-cross show':''}"><article><div class="single-prev-images"><a href="https://gallery-fixture.invalid/old">old</a></div><a id="${id}" class="MagicZoom" href="https://gallery-fixture.invalid/old"><img></a><div id="matrix" data-eg-size-matrix><div data-eg-variation-id="1"></div><div data-eg-variation-id="2"></div></div></article></div>`);
 await p.evaluate(()=>{window.O46Core={};});
 await p.addScriptTag({path:'resources/js/zoom-loader.js'});
 await p.addScriptTag({content:`window.calls=[];window.pending=[];window.linkClicks=0;var matrixZoomCallbacksReady=false;window.vCache={};window.zoomCallbacks={};window.registered={};document.addEventListener('click',e=>{if(e.target.closest('a'))linkClicks++});
 window.MagicZoom={stop:id=>calls.push(['stop',id]),start:id=>calls.push(['start',id]),update:id=>calls.push(['update',id]),refresh:id=>calls.push(['refresh',id]),expand:node=>calls.push(['expand',node.id]),registerCallback:(name,fn)=>{const list=registered[name]||(registered[name]=[]);if(list.includes(fn))throw Error('duplicate callback');list.push(fn);zoomCallbacks[name]=id=>list.forEach(cb=>cb(id))}};
 function fetchVariationDetails(id,cb){pending.push({id,cb})}function fetchVariationDetailsSingle(id,cb){pending.push({id,cb})}
 ${functions(readAsset('resources/js/'+name+'.js','utf8'))}`});
 const outcome=await p.evaluate(async id=>{
 const matrix=document.getElementById('matrix'),rows=[...matrix.children];
 const result=n=>({images:[{url:'https://gallery-fixture.invalid/'+n+'-large',urlMiddle:'https://gallery-fixture.invalid/'+n+'-middle',urlPreview:'https://gallery-fixture.invalid/'+n+'-thumb'}]});
 vCache[1]=result(0);vCache[2]=result(1);
 for(let i=0;i<50;i++) previewVariationFromRow(matrix,rows[i%2],true);
 assertNoRequests();
 function assertNoRequests(){if(pending.length)throw new Error('Cached preview made a network request');}
 const rapid={clicks:linkClicks,href:document.getElementById(id).href,calls:calls.slice()};
 calls.length=0;delete vCache[1];rows[0].dataset.egVariationState='loading';
 previewVariationFromRow(matrix,rows[0],true);
 vCache[2]=result('new');previewVariationFromRow(matrix,rows[1],true);
 vCache[1]=result('stale');
 if(matrix._egPendingPreview===rows[0]) previewVariationFromRow(matrix,rows[0],true);
 const late={href:document.getElementById(id).href,calls:calls.slice()};
 calls.length=0;matrix.remove();previewVariationFromRow(matrix,rows[0],true);assertNoRequests();
 return {rapid,late,detachedCalls:calls,href:document.getElementById(id).href};
 },id);
 assert.equal(outcome.rapid.clicks,0,'no synthesized image link click');
 assert.equal(outcome.rapid.href,'https://gallery-fixture.invalid/1-large');
 assert.deepEqual(outcome.rapid.calls,Array.from({length:50},()=>[['stop',id],['start',id]]).flat());
 assert.equal(outcome.late.href,'https://gallery-fixture.invalid/new-large');assert.deepEqual(outcome.late.calls,[['stop',id],['start',id]]);
 assert.deepEqual(outcome.detachedCalls,[]);assert.equal(outcome.href,outcome.late.href);assert.deepEqual(errors,[]);
 // A pending mobile expansion is coalesced until the native readiness callback.
 // The newest request wins without fetching details or synthesizing an image click.
 const mobile=await p.evaluate(id=>{
 const article=document.querySelector('article'),matrix=document.createElement('div');matrix.setAttribute('data-eg-size-matrix','');matrix.innerHTML='<div data-eg-variation-id="1"></div><div data-eg-variation-id="2"></div><div data-eg-variation-id="3"></div>';article.append(matrix);const rows=[...matrix.children];
 vCache={1:{images:[{url:'https://gallery-fixture.invalid/red-full',urlMiddle:'https://gallery-fixture.invalid/red-small'}]},2:{images:[{url:'https://gallery-fixture.invalid/blue-full',urlMiddle:'https://gallery-fixture.invalid/blue-small'}]},3:{images:[]}};calls.length=0;const requests=pending.length;
 for(let i=0;i<200;i++)previewVariationFromRow(matrix,rows[i%2],true,true);
 const whileLoading=calls.slice();zoomCallbacks.onZoomReady(id);const afterFirstReady=calls.slice();zoomCallbacks.onZoomReady(id);
 const latest=document.getElementById(id).href;previewVariationFromRow(matrix,rows[0],true,true);const expanded=calls.slice();zoomCallbacks.onExpandClose(id);
 previewVariationFromRow(matrix,rows[2],true,true);const missing=calls.slice();
 previewVariationFromRow(matrix,rows[0],true,true);releaseMatrixZoom(matrix);zoomCallbacks.onZoomReady(id);
 return {whileLoading,afterFirstReady,latest,expanded,missing,afterRelease:calls.map(x=>[x[0],typeof x[1]==='string'?x[1]:x[1].id]),requests:pending.length-requests,linkClicks};
 },id);
 assert.deepEqual(mobile.whileLoading,[['stop',id],['start',id]]);
 assert.deepEqual(mobile.afterFirstReady,[['stop',id],['start',id],['stop',id],['start',id]]);
 assert.deepEqual(mobile.expanded,[...mobile.afterFirstReady,['expand',id]]);
 assert.deepEqual(mobile.missing,mobile.expanded);assert.equal(mobile.latest,'https://gallery-fixture.invalid/blue-full');assert.equal(mobile.requests,0);assert.equal(mobile.linkClicks,0);
 assert.equal(mobile.afterRelease.filter(x=>x[0]==='expand').length,1);assert.deepEqual(errors,[]);
 results.push({source:name,modal,rapidSwitches:50,status:'PASS'});await p.close();
 }
 console.log('8 gallery scenarios PASS; 400 desktop and 1600 mobile rapid switches, stale responses, teardown, missing images and no extra requests');
 if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(results,null,2));
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
