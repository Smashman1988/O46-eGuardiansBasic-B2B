const assert = require('node:assert/strict');
const path = require('node:path');
const {execFileSync} = require('node:child_process');

module.exports = async function({browser, views, fixture, php, twig}) {
    const flags = process.platform === 'win32' ? ['-d','extension_dir='+path.join(path.dirname(php),'ext'),'-d','extension=mbstring'] : [];
    const fragments = JSON.parse(execFileSync(php,[...flags,'tests/cross-browser/render.php',twig],{encoding:'utf8',maxBuffer:12e6}));
    const {header, languageWidget} = fragments.languages.de;
    const widget = '<div class="mb-4 pb-4"><div class="widget widget-code widget-none"><div class="widget-inner bg-appearance">'+languageWidget+'</div></div></div>';
    let loads = 0;
    const {page,errors} = await fixture(browser, views, 'de', true, undefined, {localRoute: async route => {
        const req = route.request(), url = new URL(req.url());
        if (req.isNavigationRequest()) return route.fulfill({contentType:'text/html',body:'<!doctype html>'});
        if (req.resourceType() === 'image' || req.resourceType() === 'font') return route.fulfill({status:204});
        if (url.pathname === '/getShopBuilderContent/' && url.searchParams.get('categoryId') === '5640') {
            loads++;
            return route.fulfill({json:{data:{description1:widget}}});
        }
        return route.fulfill({status:204});
    }});
    try {
        for (const css of ['checkout','main']) await page.addStyleTag({path:'resources/css/'+css+'.min.css'});
        await page.evaluate(({header,modal}) => {
            document.body.id='isVueView';
            document.body.insertAdjacentHTML('afterbegin',header);
            document.body.insertAdjacentHTML('beforeend',modal);
            ceresRequire('./node_modules/bootstrap/dist/js/bootstrap.js');
            window.activeLang='de';
            window.messageServiceTranslations={};
        },{header,modal:fragments.dynamicModal});
        await page.addScriptTag({path:'resources/js/core.min.js'});
        await page.addScriptTag({path:'resources/js/main.min.js'});
        await page.evaluate(()=>eGuardians.initialize());
        for (const [width,height,short] of [[1440,900,false],[390,844,false],[680,320,true]]) {
            await page.setViewportSize({width,height});
            await page.locator('[data-eg-language-switch]').click();
            const body=page.locator('.dynamicModal.show .modal-body');
            await body.locator('.eg-language-choice').last().waitFor();
            const measured=await body.evaluate(el=>{
                const list=el.querySelectorAll('.eg-language-choice');
                const overflow=el.scrollHeight-el.clientHeight;
                el.scrollTop=el.scrollHeight;
                const bottom=list[list.length-1].getBoundingClientRect().bottom;
                return {rows:list.length,overflow,scroll:el.scrollTop,lastVisible:bottom<=el.getBoundingClientRect().bottom+1};
            });
            console.log(width+'x'+height,measured);
            assert.equal(measured.rows,5);
            assert.equal(measured.overflow>0,short);
            assert.equal(measured.scroll>0,short);
            assert.ok(measured.lastVisible);
            await page.keyboard.press('Escape');
            await body.waitFor({state:'hidden'});
        }
        assert.equal(loads,3);
        assert.deepEqual(errors,[]);
    } finally { await page.close(); }
};
