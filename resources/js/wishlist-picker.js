/* The PDP supplies IO's visible variation map and translated names. The central session supplies saved IDs.
 * The matrix remains the sole owner of availability reads. */
O46Core.wishPicker = (function () {
    const initial = window.egSessionData?.basket?.itemWishListIds;
    let picker, ownerIds = Array.isArray(initial) ? new Set(initial.map(String)) : null, owner = 0;
    // Build the picker only when opened. A leaf always points to one exact IO variation.
    function choiceGroups(ids, allIds, attributes, unit, filters, labels) {
        const compare = new Intl.Collator(document.documentElement.lang || 'de', {numeric:true, sensitivity:'base'});
        function sizeRank(text) {
            const match = /^(?:(\d+)X|(X*))([SML])(?=$|[\s(/-])/i.exec(text);
            if (!match) return null;
            const n = match[1] ? Number(match[1]) : match[2].length;
            return match[3].toUpperCase() === 'S' ? -1 - n : match[3].toUpperCase() === 'L' ? 1 + n : 0;
        }
        function numberSize(text) {
            const value = text.replace(/½/g,' 1/2').replace(/⅓/g,' 1/3').replace(/⅔/g,' 2/3').trim();
            const match = /^(\d+(?:[.,]\d+)?)(?:\s+(\d+)\/(\d+))?$/.exec(value);
            return match ? Number(match[1].replace(',','.')) + (match[2] ? match[2]/match[3] : 0) : null;
        }
        function sort(a,b) {
            for (const rank of [sizeRank, numberSize]) {
                const x = rank(a), y = rank(b);
                if (x !== null || y !== null) {
                    if (x === null) return 1;
                    if (y === null) return -1;
                    if (x !== y) return x-y;
                    break;
                }
            }
            return compare.compare(a,b);
        }
        const pack = {key:'pack', name:labels.pack, text:unit};
        const dimensions = [...attributes, pack].filter(dim => new Set(ids.map(dim.text)).size > 1);
        if (!dimensions.length && ids.length === 1) {
            const meaningful = attributes.find(dim => dim.text(ids[0]));
            if (meaningful) dimensions.push(meaningful);
        }
        const groups = [];
        let choices = ids;
        for (const [index, dim] of dimensions.entries()) {
            const options = new Map();
            for (const id of choices) {
                const text = dim.text(id) || labels.unspecified;
                if (!options.has(text)) options.set(text, []);
                options.get(text).push(id);
            }
            const leaf = index === dimensions.length - 1 && [...options.values()].every(group => group.length === 1);
            groups.push({name:dim.name, options:[...options.keys()].sort(sort).map(text => ({
                text, key:leaf ? 'id' : dim.key, value:leaf ? options.get(text)[0] : text, ids:options.get(text)
            }))});
            if (leaf || !options.has(filters[dim.key])) return groups;
            choices = options.get(filters[dim.key]);
        }
        // A catalog can contain identical public attributes and packs. Use a stable,
        // product-relative letter only for those rows, including in removal mode.
        function signature(id) { return JSON.stringify([...attributes.map(dim => dim.text(id)), unit(id)]); }
        function letter(index) {
            let result = '';
            do { result = String.fromCharCode(65 + index % 26) + result; index = Math.floor(index / 26) - 1; } while (index >= 0);
            return result;
        }
        if (choices.length) {
            const peers = new Map();
            for (const id of allIds) {
                const key = signature(id);
                if (!peers.has(key)) peers.set(key, []);
                peers.get(key).push(id);
            }
            groups.push({name:labels.variant, options:choices.map(id => {
                const same = peers.get(signature(id));
                const text = same.length > 1 ? labels.variant + ' ' + letter(same.indexOf(id)) :
                    attributes.map(dim => dim.text(id)).filter(Boolean).join(' · ') || unit(id) || labels.variant;
                return {text, key:'id', value:id, ids:[id]};
            })});
        }
        return groups;
    }


    function init(heart) {
        const article = heart.closest('article[data-item]');
        const modal = document.getElementById('eg-wish-picker');
        const wrap = article.querySelector('[data-eg-variations]');
        if (!modal || !wrap) return;
        const matrix = wrap.querySelector('[data-eg-size-matrix]');
        const labels = modal.dataset;
        const available = new Set(JSON.parse(labels.available).map(String));
        const names = JSON.parse(labels.attributes);
        const units = new Map(Object.values(JSON.parse(labels.units || '[]')));
        const variations = new Map();
        for (const row of Object.values(JSON.parse(wrap.dataset.egVariations))) {
            if (/^[1-9]\d*$/.test(row.variationId)) variations.set(String(row.variationId), Object.values(row.attributes || {}));
        }
        const base = article.dataset.egActiveVariation;
        if (!variations.size && /^[1-9]\d*$/.test(base)) variations.set(base, []);
        const ids = [...variations.keys()];
        const fields = modal.querySelector('[data-wish-choices]');
        const status = modal.querySelector('[data-wish-status]');
        const notice = article.querySelector('[data-wish-notice]');
        const save = modal.querySelector('[data-wish-save]');
        let saved = new Set();
        let selected = '', error = '', pending = false, reading = false, noticeTimer;
        let filters = {};
        let stocks = new Map();
        const priority = ['color','size'].map(kind => matrix?.getAttribute('data-eg-' + kind + '-attribute-id'));
        const attributes = [...new Set([...priority, ...Object.keys(names)])].filter(key => key && names[key]).map(key => ({
            key, name:names[key].name, text:id => {
                const pair = variations.get(id).find(a => String(a.attributeId) === key);
                return pair && names[key].values?.[pair.attributeValueId] || '';
            }
        }));
        function blocked(id) {
            return stocks.has(id) ? stocks.get(id) !== 'available' : !available.has(id);
        }
        function badges(id) {
            return [(['missing','unavailable'].includes(stocks.get(id)) || (!stocks.has(id) && !available.has(id))) && labels.unavailable, !blocked(id) && saved.has(id) && labels.savedLabel].filter(Boolean).join(' · ');
        }
        function updateStatus() {
            for (const button of fields.querySelectorAll('[data-wish-id]')) {
                button.disabled = blocked(button.dataset.wishId);
                button.lastElementChild.textContent = badges(button.dataset.wishId);
            }
            status.textContent = error || (selected ? badges(selected) : '');
            const remove = saved.has(selected);
            save.disabled = !ownerIds || pending || !selected || (!remove && blocked(selected));
            save.textContent = remove ? labels.remove : labels.add;
            const title = modal.querySelector('.modal-title');
            if (title) title.textContent = save.textContent;
            modal.setAttribute('aria-busy', String(pending));
        }
        function sync(list) {
            saved = list || new Set();
            if (!list) {
                selected = '';
                pending = false;
                if (modal.classList.contains('show')) $(modal).modal('hide');
            }
            renderSaved();
            updateStatus();
        }
        function renderSaved() {
            const marked = ids.some(id => !blocked(id) && saved.has(id));
            heart.classList.toggle('item-in-wishlist', marked);
            if (ownerIds) heart.setAttribute('aria-pressed', String(marked));
            else heart.removeAttribute('aria-pressed');
        }
        function readStocks() {
            stocks = new Map();
            for (const row of matrix?.querySelectorAll('[data-eg-variation-id]') || []) {
                const state = row.dataset.egVariationState;
                stocks.set(row.dataset.egVariationId, state === 'available' && row.dataset.egWishAvailable !== 'true' ? 'unavailable' : state);
            }
            if (selected && blocked(selected)) selected = '';
            renderSaved();
            if (modal.classList.contains('show')) render();
            else updateStatus();
        }
        const observer = new MutationObserver(readStocks);
        function group(title) {
            const field = document.createElement('fieldset');
            const legend = document.createElement('legend');
            legend.textContent = title;
            field.append(legend);
            fields.append(field);
            return field;
        }
        function option(field, text, key, chosen, id, change) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'eg-wish-option';
            button.textContent = text;
            button.dataset.wishKey = key;
            button.setAttribute('aria-pressed', String(chosen));
            if (id) {
                button.dataset.wishId = id;
                button.append(document.createElement('small'));
            }
            button.addEventListener('click', () => {
                if (pending) return;
                error = '';
                change();
                render();
                [...fields.querySelectorAll('button')].find(b => b.dataset.wishKey === key)?.focus({preventScroll:true});
            });
            field.append(button);
            return button;
        }
        function render() {
            fields.replaceChildren();
            const groups = choiceGroups(ids, ids, attributes, id => units.get(id) || '', filters, labels);
            for (const {name, options} of groups) {
                const field = group(name);
                for (const {key, value, text, ids:matches} of options) {
                    const leaf = key === 'id';
                    const button = option(field, text, key + '-' + value, leaf ? selected === value : filters[key] === value,
                        leaf ? value : null, () => {
                            if (leaf) selected = value;
                            else {
                                selected = '';
                                const keys = [...attributes.map(dim => dim.key), 'pack'];
                                for (const later of keys.slice(keys.indexOf(key) + 1)) delete filters[later];
                                filters[key] = value;
                            }
                        });
                    button.disabled = matches.every(blocked);
                }
            }
            modal.classList.toggle('eg-wish-compact', ids.length <= 6);
            updateStatus();
        }
        function write(id, remove) {
            if (!ownerIds || pending || !variations.has(id) || (!remove && (saved.has(id) || blocked(id)))) return;
            pending = true;
            clearTimeout(noticeTimer);
            error = notice.textContent = '';
            heart.setAttribute('aria-busy','true');
            updateStatus();
            const ticket = owner;
            const method = remove ? 'remove' : 'add';
            eGuardians.item.watchList[method](id, (response, code) => {
                const ok = !response?.error && (remove ? code === 200 && response?.data === true :
                    code === 201 && String(response?.data?.variationId) === id);
                if (ticket !== owner) {
                    // Reconcile only the current owner when this write outlives its original view.
                    if (ok) O46Core.basketHeader.refreshAfterWrite(true);
                    return;
                }
                pending = false;
                heart.removeAttribute('aria-busy');
                if (ok) {
                    if (remove) saved.delete(id); else saved.add(id);
                    sync(saved);
                    notice.textContent = messageServiceTranslations[remove ? 'wishlistminus' : 'wishlistplus'];
                    noticeTimer = setTimeout(() => { notice.textContent = ''; }, 4000);
                    document.querySelectorAll('.wishlist-link').forEach(el => el.classList.toggle('noWishListItems', !saved.size));
                    document.querySelectorAll('.wishlist-count').forEach(el => { el.textContent = String(saved.size); });
                    O46Core.basketHeader.refreshAfterWrite(true);
                    if (modal.classList.contains('show')) $(modal).modal('hide');
                } else {
                    error = labels.error;
                    if (!modal.classList.contains('show')) notice.textContent = error;
                }
                updateStatus();
            });
        }
        save.addEventListener('click', () => write(selected, saved.has(selected)));
        if (matrix) observer.observe(matrix, {subtree:true,childList:true,attributes:true,attributeFilter:['data-eg-variation-state','data-eg-wish-available']});
        readStocks();
        if (ids.length > 1) {
            heart.setAttribute('aria-haspopup','dialog');
            heart.setAttribute('aria-controls',modal.id);
        }
        sync(ownerIds);
        return {sync, open() {
            if (pending || reading) return;
            if (!ownerIds) {
                const ticket = owner;
                reading = true;
                O46Core.basketHeader.refresh().then(ok => {
                    reading = false;
                    if (ticket !== owner) return;
                    if (ok && ownerIds) picker.open();
                    else notice.textContent = labels.error;
                });
                return;
            }
            notice.textContent = error = '';
            if (!ids.length) { notice.textContent = labels.error; return; }
            if (ids.length === 1) {
                if (blocked(ids[0])) notice.textContent = labels.unavailable;
                else write(ids[0], saved.has(ids[0]));
                return;
            }
            const direct = location.pathname.match(/(?:\/|_)([0-9]+)_([0-9]+)\/?$/);
            const linked = direct && direct[1] === article.dataset.mainitemid ? direct[2] : '';
            const active = String(article.dataset.egWishSelection || $(wrap).data('activeVariationId') || linked || '');
            selected = variations.has(active) && !blocked(active) ? active : '';
            filters = {};
            if (selected) {
                for (const dim of attributes) filters[dim.key] = dim.text(selected);
                filters.pack = units.get(selected) || '';
            }
            render();
            readStocks();
            if (modal.parentElement !== document.body) document.body.append(modal);
            $(modal).modal('show', heart);
        }};
    }
    // Matrix styling also highlights a default row. Only user interaction should
    // supersede the variation that IO selected for the PDP URL.
    function remember(event) {
        const row = event.target.closest?.('[data-eg-color-preview],[data-eg-qty]')?.closest('[data-eg-variation-id]');
        const article = row?.closest('article[data-item]');
        if (article && !article.closest('.modal')) article.dataset.egWishSelection = row.dataset.egVariationId;
    }
    document.addEventListener('click', remember, true);
    document.addEventListener('focusin', remember);
    return {
        open(heart) { picker ||= init(heart); picker?.open(); },
        sync(ids) {
            if (ids === null) owner++;
            ownerIds = ids === null ? null : new Set(ids.map(String));
            const heart = document.querySelector('article.single [data-eg-handler="watchListTrigger"]');
            if (heart) { picker ||= init(heart); picker?.sync(ownerIds); }
        }
    };
})();
