// Node tests/tracking_partials.cjs before.json after.json receipts.json
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const [beforeFile, afterFile, output] = process.argv.slice(2);
const read = file => JSON.parse(fs.readFileSync(file));
(async () => {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage({serviceWorkers:'block'});
        let body, requests, errors;
        await page.route('**/*', route => {
            const url = route.request().url();
            if (url === 'https://fixture.test/') return route.fulfill({contentType:'text/html; charset=utf-8',body});
            requests.push(url);
            if (route.request().resourceType() === 'script') return route.fulfill({contentType:'text/javascript',body:'window.receipts.push([document.currentScript.src,structuredClone(window.ADT?.Tag||window.customer||null)]);'});
            return route.fulfill({status:204,body:''});
        });
        page.on('pageerror', e => errors.push(e.message));
        async function capture(input, view) {
            requests=[]; errors=[];
            body='<meta charset="utf-8"><body><script>window.receipts=[]</script>'+input.html;
            await page.goto('https://fixture.test/',{waitUntil:'load'});
            if (view==='salenti') await page.waitForFunction(()=>window.receipts.length===1);
            const events = await page.evaluate(()=>({layer:window.dataLayer||[],partner:window.receipts,consent:[...document.scripts].map(x=>x.getAttribute('data-cookie-consent')),pixel:document.querySelector('img')?.src||null}));
            return {...events,requests:[...requests],errors:[...errors]};
        }
        const before=read(beforeFile), after=read(afterFile), pairs={};
        assert.deepEqual(Object.keys(before),Object.keys(after));
        for(const key of Object.keys(before)){
            const [view,currency,mode,choice]=key.split('-');
            const old=await capture(before[key],view), next=await capture(after[key],view);
            assert.deepEqual(next.errors,[],key);
            assert.deepEqual(old.consent,next.consent);
            if(view==='idealopixel'){
                const a=new URL(old.pixel), b=new URL(next.pixel);
                assert.equal(a.origin+a.pathname,b.origin+b.pathname);
                for(const k of ['typ','trc','ctg','sid','cid','orc','orv']) assert.equal(a.searchParams.get(k),b.searchParams.get(k));
                assert.equal(b.searchParams.get('orc'),'EUR');assert.equal(b.searchParams.get('orv'),'60.5');
                const lines=JSON.parse('['+b.searchParams.get('bsk')+']');
                const names=mode==='normal'?['SKU 0','SKU 1','SKU 2']:['Été & "Öl" + 50% / 帽子',"Crème d'été",'Leinen'];
                assert.deepEqual(lines,names.map((prn,i)=>({pid:['101','202','101'][i],prn,brn:(mode==='normal'?'Marke ':'Marque & Fils ')+[101,202,101][i],pri:['19.95','15.6','10'][i],qty:['2','1','1'][i]})));
                if(mode==='normal') assert.deepEqual([...a.searchParams],[...b.searchParams]);
                else assert.throws(()=>JSON.parse('['+a.searchParams.get('bsk')+']'),SyntaxError);
                assert.deepEqual(old.requests,[old.pixel]);assert.deepEqual(next.requests,[next.pixel]);
                assert.deepEqual(before[key].calls,[101,202,101]);assert.deepEqual(after[key].calls,[101,202]);
            }else if(view==='salenti'&&mode==='special'){
                assert(old.errors.length>0);assert.deepEqual(next.requests,old.requests);
                assert.equal(next.partner.length,1);assert.equal(next.partner[0][1].firstName,"Zoë & D'Art\n試");assert.equal(next.partner[0][1].postalCode,'00123');
                const standard=pairs['salenti-'+currency+'-normal-0'].after.partner[0][1];
                assert.deepEqual(next.partner[0][1],{...standard,firstName:"Zoë & D'Art\n試"});
            }else{
                assert.deepEqual(next,old,key);
                if(view==='googletagpushwkb'){assert.equal(before[key].basketReads,2);assert.equal(after[key].basketReads,1);assert.deepEqual(next.layer,[{wkbidlistcomma:Array.from({length:+choice},(_,i)=>[101,202,101][i%3]).join(',')}]);}
                if(view.startsWith('adtraction')){assert.equal(next.partner.length,1);assert.equal(next.partner[0][1].c,currency);assert.equal(next.partner[0][1].am,60.5);assert.equal(next.partner[0][1].ti,'42');assert.equal(next.partner[0][1].cpn,'');}
                if(view==='AdtractionReferrerTracker')assert.equal(next.partner.length,Number(+choice!==0));
            }
            pairs[key]={before:old,after:next};
        }
        fs.writeFileSync(output,JSON.stringify(pairs,null,2));
        console.log(Object.keys(pairs).length+' before/after receiver pairs; all requests intercepted locally');
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
