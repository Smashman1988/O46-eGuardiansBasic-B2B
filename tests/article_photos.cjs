// Focused, offline regression for the shipped image selector and native livesearch fallback.
// The real PDP/zoom transfer measurements use the separately recorded before/after photo samples.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');
const { chromium } = require(process.env.O46_PLAYWRIGHT_MODULE || 'playwright');
const avif = Buffer.from('AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAAGGbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAACxpbG9jAAAAAEQAAAIAAQAAAAEAAAHIAAAAMwACAAAAAQAAAa4AAAAaAAAAQmlpbmYAAAAAAAIAAAAaaW5mZQIAAAAAAQAAYXYwMUNvbG9yAAAAABppbmZlAgAAAAACAABhdjAxQWxwaGEAAAAAGmlyZWYAAAAAAAAADmF1eGwAAgABAAEAAADDaXBycAAAAJ1pcGNvAAAAFGlzcGUAAAAAAAAACAAAAAYAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAAA5waXhpAAAAAAEIAAAADGF2MUOBABwAAAAAOGF1eEMAAAAAdXJuOm1wZWc6bXBlZ0I6Y2ljcDpzeXN0ZW1zOmF1eGlsaWFyeTphbHBoYQAAAAAeaXBtYQAAAAAAAAACAAEEAQKDBAACBAEFhgcAAABVbWRhdBIACgUYCL1hUDIPE4AMMUBiCm7dw7U3khvgEgAKCBgIvWiAhoNCMiUUR4eGZQGGGH5VQAAISFoGPDdizET7/78D3/7E8CeHG1vbGk2g', 'base64');
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAGCAYAAAD+Bd/7AAAAIUlEQVR4nGP8//8/Q7Rm81IGHIAxSqMJpyQIMOGTpJMCAJtsBl05oUC0AAAAAElFTkSuQmCC', 'base64');
const assets = path.resolve(__dirname, '../resources/js');

async function checkPreload(browser, mode, width = 370, dpr = 1, tier = 'middle') {
    const views = path.join(assets, '../views');
    const template = fs.readFileSync(path.join(views, 'Item/SingleItem.twig'), 'utf8');
    const layout = fs.readFileSync(path.join(views, 'PageDesign/PageDesign.twig'), 'utf8');
    const script = layout.match(/<script data-eg-article-image-format>[\s\S]*?<\/script>/)[0];
    const preload = template.match(/<link as="image" data-eg-photo-preload[^>]+>/)[0];
    const reads = [];
    const server = http.createServer((request, response) => {
        const base = 'http://' + request.headers.host;
        const original = base + '/middle.png';
        if (request.url === '/') {
            const head = preload.replace('{{ mainImg.urlMiddle }}', original)
                .replace(/{{ mainImg.url matches articlePhotoPattern [^}]*}}/, base + '/full.png');
            const mount = template.match(/<template data-eg-pdp-template[\s\S]*?<\/script>/)[0]
                .replace(/{{[^}]*}}/g, '');
            response.writeHead(200, {'Content-Type': 'text/html'});
            return response.end('<!doctype html><head>' + head + script + '</head><body>' +
                '<div class="eg-gallery-frame" style="width:' + width + 'px;height:' + width + 'px">' + mount + '</div>');
        }
        if (!/^\/(?:middle|full)\.png(?:\.avif)?$/.test(request.url)) {
            response.writeHead(204);
            return response.end();
        }
        reads.push(request.url);
        const useModern = request.url.endsWith('.avif');
        response.writeHead(mode === 'missing' && useModern ? 404 : 200, {
            'Content-Type': useModern ? 'image/avif' : 'image/png',
            'Cache-Control': 'public,max-age=3600'
        });
        if (useModern && mode === 'corrupt') return response.end('invalid AVIF');
        if (useModern && mode === 'missing') return response.end();
        response.end(useModern ? avif : png);
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const page = await browser.newPage({deviceScaleFactor: dpr});
    try {
        if (mode === 'disabled') {
            const session = await page.context().newCDPSession(page);
            await session.send('Emulation.setDisabledImageTypes', {imageTypes: ['avif']});
        }
        await page.goto('http://127.0.0.1:' + server.address().port);
        await page.waitForFunction(() => {
            const img = document.querySelector('img');
            return img.naturalWidth === 8 && document.querySelector('link[rel=preload]')?.href === img.currentSrc;
        }, null, {timeout: 5000});
        const chosen = '/' + tier + '.png';
        const expected = mode === 'supported' ? [chosen + '.avif'] :
            mode === 'disabled' ? [chosen] : [chosen + '.avif', chosen];
        assert.deepEqual(reads, expected, mode);
    } finally {
        await page.close();
        await new Promise(resolve => server.close(resolve));
    }
}

async function checkCardSlots(browser) {
    const layout = fs.readFileSync(path.join(assets, '../views/PageDesign/PageDesign.twig'), 'utf8');
    const script = layout.match(/<script data-eg-article-image-format>[\s\S]*?<\/script>/)[0];
    const page = await browser.newPage({viewport: {width: 2560, height: 900}, deviceScaleFactor: 1});
    try {
        const reads = [];
        await page.route('https://photo.test/**', route => {
            const url = new URL(route.request().url());
            reads.push(url.pathname);
            return route.fulfill({contentType: 'image/avif', body: avif});
        });
        await page.setContent(script + '<div style="width:160px"><picture data-eg-card-photo style="display:block">' +
            '<source type="image/avif" data-srcset="https://photo.test/preview.avif 300w, https://photo.test/middle.avif 560w">' +
            '<img style="display:block;width:100%;height:230px;object-fit:contain" ' +
            'data-srcset="https://photo.test/preview.png 300w, https://photo.test/middle.png 560w" data-src="https://photo.test/preview.png"></picture></div>');
        await page.evaluate(() => window.o46ActivateCard(document.querySelector('picture')));
        await page.waitForFunction(() => document.querySelector('img')?.currentSrc.endsWith('/preview.avif'));
        await page.evaluate(() => { document.querySelector('div').style.width = '410px'; });
        await page.waitForFunction(() => document.querySelector('img')?.currentSrc.endsWith('/middle.avif') && document.querySelector('img').complete);
        assert.deepEqual(reads, ['/preview.avif', '/middle.avif']);
    } finally { await page.close(); }
}

(async () => {
    const browser = await chromium.launch({executablePath: process.env.O46_BROWSER_EXECUTABLE});
    try {
        for (const host of ['cdn02.outlet46.de', 'cdn02.plentyone.com/gesikq7l45vs']) {
            for (const missing of [false, true]) {
                const page = await browser.newPage();
                const original = 'https://' + host + '/item/images/123/preview/Artikel.png';
                const modern = original.replace('/preview/', '/secondPreview/') + '.avif';
                const reads = [];
                await page.route('**/*', route => {
                    const url = route.request().url();
                    assert.equal(route.request().method(), 'GET');
                    if (![modern, original].includes(url)) return route.abort();
                    reads.push(url);
                    const useAvif = url === modern;
                    return route.fulfill({
                        status: missing && useAvif ? 404 : 200,
                        contentType: useAvif ? 'image/avif' : 'image/png',
                        body: missing && useAvif ? Buffer.alloc(0) : useAvif ? avif : png
                    });
                });
                await page.setContent('<div data-eg-search><form class="search-wrap"><input data-eg-livesearch></form></div>');
                await page.addScriptTag({path: path.join(assets, 'jquery-3.7.1.min.js')});
                await page.addScriptTag({path: path.join(assets, 'core.min.js')});
                const passthrough = await page.evaluate(original => {
                    window.activeLang = 'de';
                    window.messageServiceTranslations = {};
                    window.lookups = 0;
                    window.eGuardians = {
                        events: {}, helper: {autoCompleteReg: (_input, label) => label},
                        apiservice: {get: (_url, _params, done) => {
                            window.lookups++;
                            done({data: {suggestion: [], item: [{label: 'Artikel', url: '/artikel', image: original}]}}, 200);
                        }}
                    };
                    O46Core.initLiveSearch(document.querySelector('input'));
                    return [original + '?token=123', original.replace('cdn02.', 'extern.'), '/icons/heart.svg']
                        .every(url => O46Core.articlePhoto.preferred(url) === url);
                }, original);
                assert.ok(passthrough);
                await page.locator('input').fill('artikel');
                await page.waitForFunction(() => document.querySelector('.row-search-wrap img')?.naturalWidth === 8);
                assert.equal(await page.locator('.row-search-wrap img').evaluate(img => img.currentSrc), missing ? original : modern);
                assert.equal(await page.evaluate(() => window.lookups), 1);
                assert.deepEqual(reads, missing ? [modern, original] : [modern]);
                await page.close();
            }
        }
        for (const mode of ['supported', 'disabled', 'missing', 'corrupt']) await checkPreload(browser, mode);
        await checkPreload(browser, 'supported', 715, 1, 'full');
        await checkPreload(browser, 'supported', 545, 1, 'middle');
        await checkPreload(browser, 'supported', 545, 2, 'full');
        await checkPreload(browser, 'supported', 370, 3, 'middle');
        await checkPreload(browser, 'missing', 1012, 1, 'full');
        await checkCardSlots(browser);
        console.log('14 article-image cases PASS (4 livesearch, 9 PDP and 1 container resize on a wide viewport)');
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
