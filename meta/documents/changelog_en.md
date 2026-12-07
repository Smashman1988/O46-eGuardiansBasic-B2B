# Release Notes for eGuardiansBasic B2B

## Unreleased

- Dealer checkout now loads Vue, the native Ceres checkout bundle and its extension hooks on alternative checkout categories. Starting checkout and rebinding theme controls preserves existing Ceres and plugin listeners. The B2B page bundle uses main.min.js?v=9.

- The contact popup now displays “B2B.Outlet46.de” in its welcome message and email contact option in all five languages.

- Lazy-loaded product cards reserve their image space without briefly showing a broken-image icon or the product name when scrolling or loading more items.

- Product names such as “Amazon Fire TV” and search parameters now retain the regular page layout and JavaScript bundle. Product pages load the gallery arrows and zoom controls. Checkout-specific handling is scoped to the intended routes.

- Category and search lists remember the visible product and its distance from the top of the viewport. Returning to a cached document retains loaded cards. A rebuilt list fetches only the adjacent pages needed for the previous viewport. From list page 2 onward, history navigation briefly scrolls one pixel after restoration and returns to the same position. This is a precaution for the known white screen on iPhones. Its cause remains open.

- Product pages pass the loaded main image directly to MagicZoomPlus. WebKit uses AVIF when its decoder supports it and otherwise displays the original JPEG or PNG. Opening zoom reuses the main image. A failed Core script no longer causes a second transfer of the original.

- The product gallery accounts for fitted image size and pixel density in portrait as well as landscape. It reuses decoded Full images after rotation. Large product cards offer Full when Middle would be enlarged by more than 25% and the original has sufficient resolution. With an explicit data-saving preference, Full selection uses the CSS image size. When the browser reports 3G or slower, or an estimated bandwidth of at most 2.5 Mbit/s, cards use CSS size to decide whether to offer Full. Cards and the main product photo include a native original image for blocked or incompatible JavaScript.

- Product cards use the Preview and Middle URLs from the list result. When an AVIF fails to load or decode, the card displays the JPEG or PNG at the selected size.

- Product cards select Preview or Middle for their rendered size and pixel density. Large product views use the existing Full image for the main photo and reuse it when opening MagicZoomPlus.

- The product gallery and live search prefer AVIF. The product page preloads its selected main image. Gallery thumbnails and live search use SecondPreview. Zoom uses the selected full-size image, with the original format available if an AVIF is missing.

- The footer’s SERVICE section now lists “Subscribe to newsletter” and “Unsubscribe from newsletter” together. Both links open the corresponding category in the selected shop language.

- The red header heart and centred wishlist cards show the saved variation, dealer price, applicable quantity tier and comparable RRP. The open wishlist picks up confirmed basket changes immediately. Adding the last available unit disables the quantity input and hides the purchase button. Reducing the basket quantity makes the variation available again.
- The optional ShopBuilder class `o46-basket-layout` centres two basket columns of up to 750 px each with a 16 px gap. Existing native coupon inputs support keyboard disclosure and open when a coupon is confirmed. Payment method logos use a maximum height of 40 px.
- Search returns twelve items per page in DE, EN, FR, IT and ES.
- ShopBuilder categories use only the regular item search with twelve results per page. A full page links to the next page, and a shorter page ends the list. The estimated total may produce one extra final link.
- The French newsletter recognises its localised category on rewritten request paths. The basket language dialog fits all five choices without a scrollbar at normal screen heights.
- Tag-list product links use the current currency and purchase actions use the translated label. The one-size label and vendor path are resolved once per list. Login and newsletter content loads the facets script when filter data is present.

- The price filter accepts IO's one-sided and two-sided price ranges. Checkbox counts are still validated and options are created when their group opens.
- Product pages and Quickview now show how many more units of each variation can be added, taking confirmed basket quantities and order limits into account. For explicit IO net prices, matrix line totals follow the basket's per-unit rounding.
- The linked wishlist page uses its existing ShopBuilder heading when present and falls back to the category title.

- The minimum order indicator in the basket and checkout once again compares the confirmed net merchandise subtotal with EUR 199.00 net. The widget had displayed the webshop's gross threshold as a net amount. In all five languages, EUR 198.99 leaves EUR 0.01 to go, and the success message appears at EUR 199.00.

- A single LiveShopping widget can show up to four wholesale offers in the basket. Incomplete rows stay centred. The homepage still uses offers 1 through 6.

- Basket and checkout use the confirmed net subtotal for the order minimum and display total weight only for complete variation weights. Row RRPs and total savings follow confirmed variation prices without an additional session request.

- The matrix uses the graduated prices returned by IO for each variation. Changing a row quantity updates the displayed unit price, row subtotal and matrix total at the applicable quantity threshold.

- If a regular IO read reports a deleted guest wishlist variation again, the browser reconciles that variation and renews its removal receipt. An absence reported after 30 seconds without another rollback clears the receipt. An explicit successful re-add takes effect immediately.

- The wholesale matrix disables the quantity field when IO explicitly marks a variation as unsaleable. Numeric unit prices supplied as strings contribute to row and order estimates. Product pages with graduated prices retain both CSS classes on the price block.

- Clicking a saved heart removes the selected variation immediately. With no size selected, the heart removes all saved variations of that product. The wish list shows the result confirmed by IO.

- Product cards and Quickview share confirmed wishlist changes with product and wishlist pages. Quickview uses the available sizes and colours from the wholesale matrix. The picker can open while stock loads and enables each confirmed combination. Items saved again and subsequently removed stay removed when the same customer signs back in.

- Known multi-device limitation. If the same variation is removed and saved again on a second device, an older guest removal can delete the new account entry at the next sign-in.

- Signing in also transfers newly saved guest favourites when IO has already initialised its wishlist service for the guest.

- Confirmed wish list removals survive logout and a browser restart. When a signed-out customer removes a variation previously saved in their account, the shop applies the removal the next time they sign in to that account. This also covers confirmed out-of-stock removals.

- A wishlist write that finishes during session revalidation now refreshes the current session. The basket confirmation stays visible for three seconds after the latest confirmed addition. Legacy copies of the confirmation HTML are removed from browser storage for all five shop languages. Signing in or out immediately after a wishlist change waits for the write and its session reconciliation. Other open tabs pick up restored guest favourites.

- After sign-out, the same browser also shows the last confirmed account favourites. Signing in imports only new guest favourites. Personal entries stay in their respective customer accounts.

- The wish list picker shows sorted attribute choices and relevant pack sizes. Personal heart states are resolved in the browser. Signing out keeps personal wishlists in their respective accounts. With local storage available, guest favourites survive session expiry and merge into the current account on successful login.

- Size labels and the wishlist use saleable variations with positive net stock. Opening the wishlist removes confirmed sold-out or missing variations from the current owner’s list. Inconclusive stock checks retain saved entries.

- On narrow screens, amounts such as 179,88 € fit on one line. Longer amounts can still wrap before the currency.
- Restored the original basket icon placement and spacing beside the account and wishlist. The mobile logo retains its width, and long currency labels can wrap beneath the amount.
- The floating contact button now yields when it would cover the product gallery zoom control.
- The product-page wishlist fallback also handles a missing ID list under strict Twig.

- Personal IO pages use NOINDEX. Cookie registration describes the seven-day newsletter dismissal. Idealo and Salenti preserve special characters, and the basket dataLayer reads items once.

- The header waits for the confirmed basket. Matrix quantity checks reuse the selected row. Menus, previews, suggestions and recommendations reuse request data. Product markup omits placeholder dimensions and the artificial offer expiry.

- Cacheable headers render a session-neutral basket badge. Brand tiles read their details once. The variant matrix updates changed subtotals and reuses formatted zero within a calculation.

- Appended ShopBuilder listing pages resolve their canonical, title and browser history using the IO route template.

- Category pagination registers lazy images only on newly appended cards. Variant matrix rows are inserted into the table together.

- Product cards retain the first size group they display. The page head and basket preview reuse template and currency data. Repeated critical CSS declarations were removed. Search results display a single localized main heading.

- Removed the retired football adviser, its facet lookup and its theme resources.
- The page head resolves the B2B plugin resource path once per full page.

## Unreleased – Category pagination

- Paginated ShopBuilder lists rendered by `getItemsFromCat()` load twelve items per full page. Existing widgets can keep their second argument. Teasers rendered by `getItemsFromCatSimple()` retain their own size.

- As the mobile browser toolbar expands or collapses, the gap between the contact widget and category pagination follows the measured widget position.

- On mobile, the contact launcher and back-to-top button leave room for category pagination. Page links remain accessible while the contact panel is open.

- On mobile, the page selector stays at the bottom of the screen while browsing a category. On desktop, it appears there once the page links beside the sorting control scroll out of view. The highlight follows the visible results page.

## Unreleased – Currency selection

- The currency dialog shares the compact language picker layout. The new template for category 5638 shows the current currency, labels the native select in all five languages, and applies the choice through the existing GET form.
- “Apply currency” uses the same green and hover highlight as “Add to basket”. A dark green text outline makes the white label easier to read.

## Unreleased – Language selection

- Switching languages preserves the currency from the language link when neither the current URL nor the localized route specifies a valid currency. The language picker opens while the remaining page resources are loading.

- The language dialog is centered and capped at 540 px. The new ShopBuilder template for category 5640 displays five large language links and marks the current language with a check.

## Unreleased – Quickview

- Quickview closes once all selected quantities have been added and the basket header has updated. The confirmation appears over the product list. Quickview stays open on errors or quantity adjustments.

## Unreleased – Currency dialog

- The currency dialog shows its title in the selected shop language as soon as it opens.

## Unreleased – Sign-out

- Signing out from the account preview keeps the current public page, language, search and filters. Signing out on a personal page opens the home page in the selected language. Returning to a protected page checks the session again.

## Unreleased – Wish list (2026-11-22)

- The close button stays in place while dialog content loads. Content dialogs and the wish list picker have even side margins and a subtle outline. The header search takes its final column width immediately when switching to the desktop layout.
- Account, language and information dialogs show a loading message immediately and discard late responses. The product-page wish list button becomes available as soon as its click handler is ready.
- The product-page heart now offers a variation picker for items with multiple variations. It identifies saved and unavailable variations. Shop dialogs share a responsive layout and keyboard navigation.
- Inactive wish list entries now show the availability status and variation ID labels in Italian and Spanish.
- The empty message appears after loading when the wish list contains neither active nor inactive variations. Inactive variations remain on the list and are marked as unavailable.

## Unreleased – Mobile header search (2026-11-21)

- The mobile search field uses a font size of at least 16 px from the moment it opens so iPhone users can type without the page automatically zooming in.
- Opening the mobile header search immediately focuses the input, so it accepts the first character while the panel is sliding in.

## Unreleased – Mobile category filter and Quickview (2026-11-21)

- In the mobile filter, pressing Tab immediately after opening reaches the first filter group even while the drawer is sliding in.
- Screen readers announce the mobile search button in the selected shop language. The entire close button fits inside the green category header.
- The mobile menu close button remains reachable after returning from a submenu. Submitting the search form cancels the pending suggestion timer.
- Closing the expanded product gallery restores lost focus to its expand button. When returning to the mobile layout, focus moves from the desktop panel target back to the original mobile opener. This also covers a menu link or filter heading that already had focus when entering the desktop layout. If a background tab delivers only the return to mobile, the previously open panel closes and releases the scroll lock.

- Mobile navigation and filter controls use the selected shop language. When switching to desktop, a visible control in the previously open panel receives keyboard focus if the browser has already released it. Enter and Space activate the close button in the expanded product gallery.
- The closed mobile menu stays off screen when resizing. Opening navigation or filters closes the other panel. At 992 px, open panels and submenus reset. The controls expose their expanded state and closing with Escape, the close button or the backdrop returns focus to the opener.
- The closed filter stays off screen when a desktop window is resized to the mobile layout. Using the mobile filter control still slides the drawer open and closed.
- Quickview fades in at its final position so the close button stays under the pointer between mouse press and release.

## Unreleased – Quickview, product labels and ball adviser (2026-11-21)

- Closing the product dialog with Escape or the close button returns keyboard focus to the card that opened it.
- The manufacturer address on the product page now has a heading in all five shop languages.
- The cross-selling partial uses the recommendation heading in each shop language. All seven youth age groups have labels in the German ball adviser.
- The ball adviser preserves apostrophes and line breaks in configured text.

## Unreleased – Navigation and gallery (2026-11-20)

- When switching to the desktop layout, the filter bar and menu labels immediately take their intended size and position. The mobile filter retains its slide animation.
- The expanded product gallery uses the current shop language for its close, next and previous controls.

## Unreleased – Product cards (2026-11-20)

- Up to 991.98 px, homepage cart buttons span the inner width of their product cards. The visible gap between buttons now matches category and search results.
- Homepage product lists, LiveShopping offers and the product slider now use the category grid's card widths and gutters. At 768 px, two cards share a row with a 6 px gap. The product slider supports keyboard navigation and swiping.
- Product cards on all five language homepages now have a transparent 1 px outer border, including LiveShopping, product grids and individually embedded cards.
- Product card cart buttons now fade smoothly to their existing hover green, eliminating the white flash on pointer entry.
- Product cards in categories and search results hide their outer 1 px border on desktop and mobile, preserving card dimensions and internal dividers.

## Unreleased – Product gallery controls (2026-11-20)

- Green gallery arrows appear on translucent white circles with a subtle shadow. Mobile touch targets measure 44 × 44 px. The zoom icon now includes a plus sign. The product page supplies the controls in its critical CSS, and main stylesheet v21 drops the previous arrow rules.

## Unreleased – Product detail and filters (2026-11-19)

- The gallery counts unique valid images and reflects the current selection on mobile. Discount, wishlist and zoom controls sit over the image. The server omits the review section when the confirmed count is zero.
- Category and search filters disable the result action for invalid responses or timeouts and allow a retry.
- Quickview omits document metadata. Paginated titles preserve special characters, suggestions announce the product name once and cards with missing photos skip the image request.
- The linked basket page skips the newsletter popup and facets module.

## Unreleased – Mobile product cards (2026-11-18)

- Category and search listings use two equal columns with a 6 px gap on screens below 992 px. Photos extend to the inside edge of each card. Portrait products and printed pack sizes have more room beneath the overlays.
- Main CSS v19 and both critical CSS branches extend the green cart button to the sides and bottom inside the card border. The button retains its original 4 px radius on all four corners. It is at least 48 px tall and allows longer labels to wrap.

## Unreleased – Variation availability and pagination (2026-11-18)

- Product search keeps previously loaded results when scrolling to the next page. Search fragments now include the existing server-side robots directive for the visible URL.
- Missing, out-of-stock and pending variations have no orderable quantity. Failed reads can be retried. Shared requests preserve valid sibling rows and their quantity limits.
- Infinite Scroll applies the server's canonical, language alternatives, adjacent pages and robots directive for the visible URL. The fragment URL retains its own robots directive.
- Category and item assets move from version 6 to 7. The standalone matrix moves from version 2 to 3. [Local verification report](../../.cache/freigabefixes-6ce83c7/Pruefbericht.html)

## Unreleased – Page bundles, appended cards and inline prices (2026-11-17)

- Standard product pages load the variation matrix with the item code. Other pages retain on-demand matrix and zoom loading. Main and former Vue routes share the page bundle while retaining their respective logout behavior.
- The first two cards use the same renderer directly. Listing fragments omit the duplicate loading status; sizes, images, prices and Quickview links are preserved.
- The smaller struck-through RRP and sale price share a centered line. Star size and equal padding on all four sides follow the card width. The printed “3 PAAR” and “24ER PACK” labels stay visible in the tested photos.
- Asset versions: main CSS 16 → 17, main and item JS 5 → 6.

## Unreleased – Bottom-align names and prices, reduce row spacing (2026-11-17)

- Reduce the existing cell bottom padding from 20 to 10 px. Set shared data padding to zero and remove the mobile override; retain 8 px side margins on inner content and 8 px below buttons.
- Let the size section grow; remove the automatic price margin and name minimum height. Bottom-align one-/two-line names. Put RRP and sale price on consistent separate lines in a minimum 48 px price area that can grow. Preserve centered information and complete OneSize notices. Image/overlay rules, card Twig and production JavaScript remain unchanged.
- PASS: 28 browser states/336 cards, six critical-style comparisons, four alternative grids, two overlay-height checks; four scroll/quickview cases with 48 appended cards and four quickviews. Zero-pixel within-row offset for visible names, RRP, sale prices and buttons. Individual cards change by −27 to +8 px; rows including spacing become 2–37 px shorter. CSS/asset checks, identical repeat build and syntax/diff checks pass. Main CSS 14 → 16 (v15 local only), eleven other assets unchanged; source +181 bytes, shipped +87, local gzip compression +40, selected critical branch +90.
- [Visual report and changed files](../../.cache/card-bottom-alignment-20261117/Pruefbericht.html). Earlier candidates and a screenshot crop were corrected; final scroll checks passed normally after automatic approval review temporarily failed due to a usage limit. The separate report check initially timed out after 30 seconds on unloaded images inside closed details; report image loading was corrected. No full-suite run; native Pluginset 426 acceptance remains open. Local B2B develop only; no commit, push, deployment, sync, cache purge or B2C changes.

## Unreleased – Aligned card labels, partial overlap and centered information (2026-11-17)

- Align the discount at top left, sustainability below it and the brand at top right. Derive the photo edge from 70% of the actual maximum label-group/logo height; overlap stays at most 30%, potentially zero depending on image format/whitespace. Include sustainability in the group height. Keep proportional logos up to 50 px tall and existing rating stars as a bottom-left overlay. Center all information from available sizes through sale price; sizes remain informational.
- Card heights unchanged against v10. Twelve subjects gain 0–33.2% per axis at 390 px and 9.1–32.3% at 1440 px; measured discount/logo overlap 0–26%. No additional DOM elements, requests, image, card Twig or production JavaScript changes. Main CSS 10 → 14, eleven other assets unchanged; source +173 bytes, shipped +108, local gzip file compression +5, selected critical branch +108.
- PASS: 32 browser states/384 cards, six critical-style comparisons, four alternate grids, two height-invariance checks, six logo-format cases/24 logos; four scroll/quickview cases with 48 appended cards; CSS/asset-version checks, identical repeat build and syntax/diff checks. [Visual report](../../.cache/card-overlays-centered-20261117/Pruefbericht.html). Native Preview 426 acceptance pending; no full suite, aborted runs or timeouts, commit/push/merge/deployment/sync/purge or B2C change.

## Unreleased – Restore product image and brand logo size (2026-11-17)

- Replace blanket photo padding with content-sized rows for badges/logo, photo and existing ratings. Preserve complete images with `contain`, 2 px padding and a moderately taller image frame; retain card styling, information, the full image link and aligned buttons. Restore square logos to 50×50 px from 34×34 px on mobile; constrain other aspect ratios responsively.
- At 390 px, twelve tested subjects gain 11.4–34.8% in width/height and logos gain 47.1%; cards grow by 26.6 px (first row 6.4%). Whitespace within source files remains. No image, card Twig or JavaScript changes, additional requests or DOM elements. CSS source +235 bytes, shipped +142, local gzip file compression +54, selected critical branch +141; only main CSS advances 5 → 10 through local iterations, eleven other assets unchanged.
- PASS: 32 browser cases/384 cards, six critical-style comparisons, four alternative grids; four scroll/quickview cases with 48 appended cards; 19 CSS-build and 24 asset-version checks, repeat build and asset/diff checks. Initial scroll run blocked by localhost sandbox, retry passed; no full-suite claim. [Visual report and changed files](../../.cache/card-images-7c2f1e1-20261117/Pruefbericht.html). Native Preview 426 acceptance pending; no commit, push, merge, deployment, sync, purge, real basket actions or B2C changes.

## Unreleased – Phase 13: reference product-card design (2026-11-17)

- Replace the existing owned card styles with the approved design: subtle rounded borders, red discounts, top-right logo, dark rating pill with **stars only, no review count**, complete wrapping sizes, two-line names, larger green prices and aligned buttons. Preserve full images with `contain` and existing grid breakpoints.
- Remove obsolete size rules, restrict legacy fixed image/article heights to separate legacy cards, and synchronize all three critical-style branches. The already shared card templates, data logic and JavaScript remain byte-identical; surrounding shop structure is unchanged.
- Only main CSS advances 4 → 5; eleven other assets remain identical. Source +1,787 bytes, shipped CSS +1,844, local gzip file compression +283. Selected critical branch −1,346/+1,902/+2,244 bytes; HTML/DOM counts, backend calls and image requests remain unchanged. No new libraries or requests.
- PASS per Twig 2/3: 1,260 card contracts, 90 lists, five logo fallbacks and four isolated comparisons; 28 browser cases/336 cards in five languages, six critical-style pairs and four alternative grids; four category/search append cases with 48 cards and four quickviews; 16 bundle, 33 filter-smoke and 19 CSS-build checks. Repeat build, asset, syntax and diff checks pass. Fixture corrections, the initial 30-second quickview timeout and sandbox network restrictions are recorded in the report; no complete-suite claim.
- [HTML report](../../.cache/phase13-design-720218a-20261117/Pruefbericht.html). Actual local browser renderings use public photos with synthetic fixture data; native Pluginset 426 acceptance remains open until user deployment. No commit/push/merge/deploy/sync/purge, real cart actions or B2C changes.

## Unreleased – Phase 13: product cards and asset delivery (2026-11-16)

- Replace the separate badge/logo header with compact image overlays. Preserve complete images, loading contracts, sizes, prices and quickview. Use flexible cards, two-line names and row-aligned buttons at least 44 px tall. Remove the OneSize wrapper and obsolete CSS; derive critical styles, including the previously missing PDP card base, from the existing source.
- Keep the shared card and compatible eager-loading `CategoryListItem2` adapter. Consolidate logo markup, prepare the currency link once, and remove duplicate include branches in both public category macros. InfiniteScroll no longer copies new items into jQuery, queries their descendants or schedules the redundant image-free 50 ms timer; existing requests and observer lifecycle remain.
- Build the unchanged contact-widget source into global Core, saving one script request per complete page. Keep matrix, zoom, facets and page bundles separate. Strict asset-lock schema 4 rejects migration with an old Core. Only Core 14 → 15, category 5 → 6 and main CSS 3 → 4; nine other active assets remain byte-identical.
- Local evidence: 60 cards save 7,380 HTML bytes and 140 elements. Complete pages save 3,879 JS body bytes, category/search 3,972; local gzip transfer saves 1,058/1,079 bytes. Main CSS grows by 2,246 bytes; the selected critical branch grows by 2,281/2,308/8,033 bytes. Costs are reported separately; no native timing gain claimed.
- PASS per Twig 2/3: 1,260 card, 90 list and 90 asset-page cases, five logo fallbacks, four isolated comparisons, 135 LiveShopping comparisons plus two error cases, 175 syntax/38 render cases. Browser: 140 card cases/1,680 cards, six critical-style pairs, 16 bundle, eight lazy-image, 30 scroll and six quickview cases; contact 55 scenarios/1,332 assertions, filter smoke 33 and language routes 101. Asset-version checks 24, CSS-build checks 19, repeat build, asset check and diff check pass. Initial sandbox failures and an additional facet run terminated after 180 seconds remain documented; no complete-suite claim.
- [HTML report with before/after images, resource matrix and all changed files](../../.cache/phase13-fa194e9-20261116/Pruefbericht.html). **B – locally ready to commit on `fa194e9`; native acceptance and the full current Preview 426 resource inventory remain open.** No commit/push/merge/deploy/sync/purge or content, cart, order, payment or B2C changes.

## Unreleased – Close autocomplete with Escape (2026-11-16)

- Add the missing Escape branch to the shared keyboard handler. Cancel the existing debounce and invalidate pending responses through the input version; dismiss results and selection while preserving text and focus. New input reopens normally; no extra request, navigation or global Escape suppression. A closed search field leaves the other search field intact.
- Add the previously missing combobox/listbox ARIA state for opening, selection, outside dismissal, refocusing and closing. Cover item results, suggestion-only results, header and 404 search. Preserve arrows, language-specific Enter behavior, mouse/touch and API contracts.
- Source/minified × five languages × desktop/mobile: 20 scenarios / 760 checks PASS; reproduce the old bug in 10 scenarios. Existing search checks: 8 lifecycle, 40 response-order and 15 comparison scenarios (130 render / 560 helper comparisons); 22 asset-version checks PASS. Exclude only the intentional new ARIA/ID metadata from the historical HTML comparison; assert real ARIA directly in the new test. No full Phase 12 rerun.
- Core 13 → 14; twelve other assets byte-identical. Reproducible build, asset check and diff check pass. The Spanish name for item 2326745 comes from localized PlentyONE/IO item text, not theme translation; no content change or administrative database/index comparison.
- [HTML report and exact changed-file list](../../.cache/escape-fix-bd16861-20261116/Pruefbericht.html). **B – locally ready to commit on `bd16861`; native acceptance awaits deployment by the user.** No commit, push, merge, deployment, sync, purge, production, B2C or cart changes.

## Unreleased – Phase 12: search and autocomplete (2026-11-16)

- Prepare the highlight expression once per accepted response; preserve the two-argument helper, HTML escaping and special characters. Remove API-array copies and repeated form/input/list lookups. Keep the 400 ms debounce without an argument array; retain the existing collection for keyboard selection. Response versioning and error fallbacks remain unchanged.
- Only IT/ES omit unused category aggregation through the existing normalizing adapter. Preserve the IO contract for DE/EN/FR; no production PHP changes. HTTP requests and search batches remain 1 → 1. Translate the active pagination title with the existing page label. Attribute historical jQuery warnings to the Ceres instance setter; leave libraries unchanged.
- For 25 displayed results: 25 → 1 RegExp compilations, 26 → 2 input-value reads and 5 → 1 form-action reads; remove two array wrappers/32 copied entries. Add one small highlight context per response. Net +567 production source bytes, +37 built JS bytes; only Core 12 → 13, twelve assets byte-identical. No native timing gain claimed.
- Focused source/minified, language, special-character, error, keyboard, facet, response-order, PHP/IO, Twig 2/3, bundle and version checks pass; reproducible build and asset check. The initial bundle run was blocked by the localhost sandbox; the retry passed 16/16 cases. [HTML report with exact results and the full changed-file list](../../.cache/phase12-e142914-20261116/Pruefbericht.html). Grade B: locally ready to commit; native Phase 12 and authenticated-customer acceptance remain pending. No commit, push, merge, deployment, sync, cache purge or B2C change.

## Unreleased – Phase 11: frequently used components (2026-11-16)

- Product cards prepare ratings only when displayed and resolve the manufacturer once. Facets retain a secondary name index only for selected IDs and avoid redundant array reindexing. Pagination and footer reuse identical translations and asset paths within each render.
- Search skips result-list queries and array copies for ordinary keys and removes duplicate DOM selectors. Preserve debounce, localized routes, error handling and stale-response guards. Six LiveShopping cards and 60 category items retain their order, batches and business data.
- Eight small improvements: net −256 production source bytes, −37 delivered JS body bytes, identical comparison HTML and zero removed requests. Only Core advances 11 → 12; twelve other assets stay byte-identical. No native timing gain claimed.
- Focused Twig 2/3, PHP, search, filters, pagination, Quickview, language routes, InfiniteScroll and bundle checks pass. Fix the rejected PHP construct in production code without relaxing the validator. Initial sandbox failures and the Twig-2 deprecation countercheck are documented in the [HTML report](../../.cache/phase11-cccb7bf-20261116/Pruefbericht.html). Reproducible full build and asset check. Grade B; no full-suite or native post-deployment claim. Local develop changes only; no commit, push, deployment, sync, cache purge or B2C change.

## Unreleased – Reopen Quickview after rapid dismissal (2026-11-15)

- Reproduced two Bootstrap lifecycle failures: an opening discarded during the modal transition, and old backdrop cleanup interrupting a new opening. The shared opener now reconciles the latest open/close intent after public modal completion events; canceled responses cannot insert stale content.
- Concurrent identical openings share their in-flight HTML request without permanently caching product HTML. Ready matrix/gallery assets remain reusable. Matrix and basket behavior unchanged. Only Core increases from version 10 to 11; twelve other delivery assets remain byte-identical.
- Focused source/minified tests use shipped Bootstrap, jQuery and theme assets with local service fixtures: five languages, desktop/mobile, short intervals, loading/failure cases, dynamic cards, gallery and an isolated simulated basket write. Reproducible build. [Results and timelines](../../.cache/quickview-reopen-b6ba349-20261115/Pruefbericht.html). Grade B: locally verified; native acceptance after a future deployment remains pending. No commit, push, merge, deployment, sync, cache purge or B2C change.

## Unreleased – Small matrix optimizations (2026-11-15)

- Skip redundant order-limit alias scanning when `orderMax` already exists; retain every fallback. Resolve column labels once per matrix build. At 60 variants: 360 → 6 heading queries and 75 → 45 normalizations in the mixed-limit fixture. 160 source/min comparisons across five languages produce identical row DOM.
- Matrix asset 1 → 2, +57 minified bytes for less repeated processing; twelve other assets unchanged since the first completion. Cumulative task: four small improvements, +164 production source bytes, −51 JS bytes across five changed delivery assets, zero requests/backend queries removed. No new timing gain claimed. [Updated report](../../.cache/data-flow-2606c6a-20261115/Pruefbericht.html).
- Targeted matrix, write-protection, loader, bundle, Twig 2/3 and version checks pass. Correct the historical migration fixture to its explicit initial version; production validator unchanged. Document the permanent optimization principle without minimum thresholds in README; no existing AGENTS.md found. No commit, push, deployment, sync or B2C changes.

## Unreleased – Targeted variant data processing (2026-11-15)

- Emit only variation IDs and attributes in the PDP/Quickview DOM while retaining the full Twig context. Remove the unused eager jQuery map read: one duplicate JSON parse and cached object tree disappear. Legacy selectors still read on demand; matrix prices, stock, EAN, images, order, limits and batches are unchanged.
- Local replay of saved shop data: nine PDP variants 4,232 → 2,333 attribute bytes; 18 Quickview variants 9,389 → 4,655. No backend query or HTTP request removed; no native timing gain claimed. No safe additional theme fix for Basket PUT latency. Reject gallery compaction after an unfavorable PHP prototype. [Report](../../.cache/data-flow-2606c6a-20261115/Pruefbericht.html).
- Targeted PHP/Twig 2/3/JS checks pass, including 160 before/after controller cases, 600 matrix rows, basket/session, six LiveShopping cards, 60 homepage items and five languages. Only Main/Category/Item/Vue advance 4 → 5, each 27 bytes smaller; nine other assets unchanged. Reproducible build and diff check pass; corrected test-setup interruptions documented.
- Preserve inherited local changes. **B – local PASS with limitations**; no full-suite or native customer acceptance claim. No commit, push, merge, deployment, plugin sync, cache purge, production write or B2C change.

## Unreleased – Architecture review and transport fixes (2026-11-15)

- Reviewed actual call chains and SSR/hybrid alternatives on `2606c6a`, preserving all inherited local changes. Current administration separates Preview 426 (Ceres/IO 5.0.86) from production B2B set 427 (5.0.81, theme 1.0.6). [Detailed HTML report](../../.cache/architecture-review-2606c6a-20261115/Pruefbericht.html) includes structural priorities, evidence, full file inventory and limits.
- Bound Quickview HTML GET to 30 seconds through the existing API option and product-page fallback. Preserve slow successful responses, stale-response protection and explicit later interactions; no automatic retry.
- Fix the public theme PUT wrapper calling a nonexistent method and DELETE discarding explicit response formats through bitwise coercion. Native Ceres basket PUT, validation and persistence remain unchanged. No normal-request, server-load or TTFB gain claimed.
- API baseline 9/12, fixed source/min each 12/12; Quickview 16/16; authentication each 76/76; matrix reads 16/16 and writes each 15/15; header 30/30; full bundle fixtures 16/16; asset versioning 22/22. Increment only Core 9 → 10; twelve other delivery assets remain identical. Final repeat build and asset check have no changes. Document initial sandbox browser denial, successful isolated countercheck and refreshed comment-only source hash manifest.
- Larger server changes require data-equivalence and customer-context evidence. No full-suite or native post-deployment claim. No commit, push, deployment, sync, purge, basket write, order, payment or B2C change.

## Unreleased – Basket scaling (2026-11-15)

- Preview 426 / `2606c6a`: 32 native actions at 1/5/10/20 distinct variant positions from two articles. The growing delay primarily precedes HTTP response start; PUT/DELETE have no follow-up GET. Separating IO from PlentyONE requires server profiling. [Measurements and support findings](../../.cache/basket-scaling-2606c6a/Pruefbericht.html).
- Preserve weight/RRP extra nodes and update changed text only. At 20 positions the local comparison reduces redundant removals/insertions from 40/40 to 0/0. Price, quantity, total, matching and request logic remain unchanged; no native timing gain is claimed.
- Targeted PASS results: 19 basket scenarios, 30 header checks, 15 matrix modes, 40 IO data comparisons plus 3 side-effect probes and 22 version checks. Two identical builds, no JS/CSS asset or version changes. Native candidate acceptance remains open; technical interruptions are documented.
- **B – PASS with limitations; primary latency remains unresolved.** Isolated test basket cleaned completely; original user basket unchanged. No commit, deployment, sync, purge, order, payment or B2C changes.

## Follow-up – Phase 7 on Preview 426 (2026-11-15)

- Deployed commit `2606c6a`: all 13 theme assets match Git. Native isolated guest checks cover Quickview, basket and checkout navigation. The test basket was fully cleaned; the original five lines / 23 units remain unchanged.
- **B – PASS with limitations.** The historical first-click cause remains unproven; the ineffective desktop automation action delivered no product click event. A forced early close and a successful normal close are assessed separately. Authenticated checkout and server-side minimum-order enforcement remain untested. [HTML report and evidence](../../.cache/native-phase7-followup-2606c6a/Pruefbericht.html).
- Restore only the missing matrix-loader dependency in the existing dropdown test fixture; assertions unchanged, then 160/160 PASS. Asset check reports no changes; versioning checks pass 22/22. No product-code, asset or version change; no commit, deployment, sync, purge, order, payment or B2C change.

## Unreleased – Phase 7: load resources on demand (2026-11-15)

- Preserve all inherited Phase-5 changes on `95b1636`. Capture the Preview 426 resource matrix; all twelve existing asset hashes match the starting state.
- Move the unchanged variant-matrix function into `matrix.min.js`. PDPs load its definition before their page bundle; Quickview waits for matrix, zoom and HTML. Preserve the public initializer, dynamically inserted content matrices, single-flight loading and visible failure handling. Quantity, price and order rules are unchanged.
- Use the existing grid flag to load Main instead of Category on the brands directory and omit its unused facets asset. CSS, Critical CSS and review widget remain unchanged.
- Increment only Core **8 → 9**; introduce matrix at **1**. Eleven existing assets stay byte-identical. Strict asset-lock migration 2 → 3 retains per-file numeric versions and dynamic plugin paths.
- Local evidence: **34,103 fewer initial body bytes** without a matrix; calculated brands saving **64,618 bytes / one request**. A cold PDP or the complete first-Quickview flow costs **3,236 more body bytes / one request**. Warm initial reload transfers 0 JS bytes in both cohorts. No native CPU/LCP gain claimed and no TTFB measurement.
- Loader, full-bundle, matrix/header, search/lazy-loading and version checks pass; Twig 2/3 each pass **90 cases / 815 assertions**. Technical test interruptions and acceptance boundaries are recorded in the [full report](../../.cache/phase7-95b1636/Pruefbericht.html). **B – locally prepared; native after-deployment acceptance remains open.** No commit, deployment, sync, purge, orders, payments or B2C changes.

## Unreleased – Phase 5: controlled legacy cleanup (2026-11-15)

- Based on `95b1636`, local `develop` only. Inventory covers all 2,720 tracked files; Preview 426 selection was read without changes. Full Ceres registration stays active; the configurable own `register`/`all` path is neither enabled nor removed.
- Removed only 25 proven internal remnants: twelve private JS bindings, three unused PHP imports, two unused PHP arrays and eight build imports. Nine existing files lose 955 source bytes and 25 net lines; no function or file removed. Preserve public APIs, configurable overrides, translations and dynamic resources.
- All twelve delivered assets and versions remain byte-identical. No Twig/CSS change, browser request/initialization reduction or measured performance improvement. Two reproducible full builds, second with no changes; 32 AST-helper comparisons unchanged. Terser remains a build dependency but is no longer eagerly loaded by helper-only imports.
- Added feedback contract regression: 20 cases, 40 before/after executions, 181 assertions; PHP lint 14/14. Twig 2/3, five-language contracts, authentication, variation prices, search, shop mode, Quickview/bundles, matrix/header and asset/CSS build checks pass. Technical browser aborts and one countercheck each are recorded; no full-suite or native customer-class claim.
- **B – PASS with limitations; suitable for a local commit.** Native accounts/checkout, external stored references and pre-existing legacy/language-data gaps remain open. [Full report](../../.cache/phase5-95b1636/Pruefbericht.html). No commit, push, deployment, sync, purge or B2C change.

## Unreleased – Phase 4: response handling, metadata and language routes (2026-11-14)

- Based on `aaa638f`, local `develop` changes only. Four login/logout handlers now use the existing shared user service, including Vue's cache invalidation. Missing or inconsistent replies no longer announce success or redirect; loaders finish and authentication writes are never retried automatically. Escape contact first names before HTML output. In the same 76 local cases, 28 exceptions/stuck loaders and twelve false logout confirmations fall to zero; sources and generated assets each pass 76 cases.
- Escape direct category titles before title/social metadata output, without double-encoding rendered block titles. For each Twig version, five truncated social titles and five additional script tags in 30 cases fall to zero.
- Move the existing input guard before the own autocomplete adapter's language delegation. Ten malformed requests now produce ten HTTP 400 responses instead of six exceptions and four HTTP 400 responses. Preserve valid parent paths and search data; the separate native IO endpoint is unchanged.
- Registration now receives the supplied localized IO account route as an encoded String instead of `:backlink="/mein-konto/"`. Both Twig versions cover five language routes and special characters; account creation and checkout business rules are unchanged.
- Increment only Core 7 → 8 and Main/Category/Item/Vue 3 → 4. Seven other active assets and all CSS remain unchanged. Reproducible combined build and version checks pass. The uncompressed Core plus page bundle grows by 592 bytes, or 363 bytes with Vue; no loading-time or TTFB gain is claimed.
- Targeted search/facet, Twig 2/3, SEO, data-contract, header/tab, matrix and complete-bundle/Quickview checks pass. Technical test interruptions and NOT_TESTED boundaries are documented in the [Phase 4 report](../../.cache/phase4-aaa638f/Pruefbericht.html). Grade **B**, suitable for a local commit; native accounts/customer classes/checkout and enforcement of the €199 net minimum remain open. No commit, push, merge, deployment, sync, cache purge or B2C changes.

## Unreleased – Earlier image discovery in category and search lists (2026-11-14)

- Based on `13f3d021`, local `develop` changes only. Further images in the first desktop card row waited for `window.load` and Lozad. Cards 3/4 now expose responsive AVIF/original sources from 768 px, cards 5/6 from 1200 px, with `loading="lazy"` and existing Lozad fallbacks retained. This also applies to subsequent pages and list fragments. The first two cards retain their previous mode, including delayed loading on subsequent pages; logos and cards 7 onwards are unchanged.
- The local component fixture retains 2/4/6 product-image requests at 390/768/1440 px. Image 3 starts 40.6/66.0 ms earlier in the individual tablet/desktop comparisons without holding the control probe or `window.load` until the artificially delayed image response. Synthetic images and single comparison runs do not establish a native LCP improvement. The unconditional six-image experiment was rejected because it added mobile requests.
- Twig 2/3: 150 render cases PASS across five languages, pages 1/2 and missing images; the 60-item homepage grid remains byte-identical. Prices, order, availability and completed matrix acceptance are unchanged. No CSS/JS asset changes or asset-version increments. [Report and limitations](../../.cache/global-rendering-13f3d02/Pruefbericht.html).
- Review widget: a separate candidate with an inner scroll area is prepared for category 5153 / description 2 / German, but has not been applied. The existing theme include is retained; presentation and PlentyONE content changes require separate approval. No commit, push, deployment or sync; native post-change acceptance remains `NOT_TESTED`.

## Unreleased – Variation matrix layout

- Product pages and quick views reserve space for the variation rows at the current container width. Prices and stock fill their cells without a separate visible loading message. Loading errors remain visible.
- When variation data is unavailable, shoppers can expand the error message in the totals row. Quantity fields, the basket button and the description stay in place when the error arrives.

## Unreleased – Basket, variations and rendering (2026-11-14)

- The linked basket category uses the existing quantity synchronisation. The matrix confirms additions only on a successful IO write; an ambiguous response can no longer trigger a second write.
- Matrices over 300 variations request subsequent groups through the same batch endpoint. The field set now requests the order limit, barcode metadata and image ordering. Invalid IDs, filters and sort parameters are no longer coerced to other values. Failed autocomplete responses clear the loading state.
- Cards and product pages handle missing or zero reference prices. Product pages preload the gallery image they actually show. Review JSON uses the same abbreviated author as the visible review. GB shipping addresses use their own required fields; four optional legal-page overrides now reference existing Ceres templates. End-of-list links support all five languages; the header avoids repeated service calls.
- A confirmed basket addition releases the matrix even when a header refresh is slow. Quantities are locked while the write is pending. Stock and quantity-limit messages from Plenty remain visible. Batch and single-variation reads recognise Plenty GTIN types among multiple barcodes and preserve leading zeros.
- Array-valued price filters and nested facet selections return HTTP 400. Cards and variation changes show savings only when a valid reference price exceeds the selling price. Product JSON-LD safely encodes catalog text. The first visible review produces structured data even when a hidden review precedes it.
- The core asset uses version 5. Main, category, item and Vue use version 3. [Basket checks and acceptance scope in German](warenkorb-synchronisierung.md)

## Unreleased – Basket totals and variation matrix (2026-11-14)

- Quantity changes are sent in order. Basket totals and the €199 minimum use the confirmed PlentyONE basket. The shared header cache updates other tabs after a change and avoids extra requests on subsequent pages while its data is valid. The add-to-basket confirmation uses the translated template already included in the page. [Acceptance report in German](warenkorb-synchronisierung.md)
- Product pages and quick views show the variation matrix loading state in all five shop languages. The status follows the existing batch and fallback requests and identifies partial or complete failure. Asset versions increase for the core, main, category, item and Vue bundles.

## Unreleased – Server load on variation matrices and product lists (2026-11-14)

- Product pages and quick views accept slow successful variation batch responses. The batch now passes each variation’s positive maximum order quantity from the search result to the matrix. The existing per-variation fallback handles transport failures and the 30-second timeout. The local 60-variation test uses one request, down from 61. The asset version for `core.min.js` increases to 2.
- Four tag lists batch card attribute lookups. Embedded category fragments skip one facet aggregation and the sort menu. Product pages reuse the current basket’s wishlist IDs. `restGetContent` no longer sends an outbound HTTP request with cookies.
- Native post-change TTFB remains unmeasured. [Local report with measurements and limitations](../../.cache/server-phase3-320a901/Pruefbericht.html)

## Unreleased – Separate numeric asset versions (2026-11-14)

- Based on c112d5c on develop; preserve previous local changes and plugin version 1.0.7. Replace the previously prepared content hashes in all twelve active owned asset URLs with separate numbers, initially ?v=1 each. Preserve the six cleaned filenames and all delivered JS/CSS bodies.
- Use resources/asset-versions.json as the single manually maintained version source. The existing build emits the numbers in PageDesign.twig and Head.twig automatically. Generated asset-manifest.json retains only its schema and each file's last accepted number and internal SHA-256 checksum; remove the previous algorithm/bytes fields. No manifest lookup, file I/O or hash calculation during shop requests.
- Require exactly the next version number when final bytes change. Missing increments, decreases, skipped numbers and increments without changed content fail before output writes. Identical builds and different Plenty buildHash values preserve the numbers. Keep existing minifiers, bundle selection, plugin_path(), loading order and third-party versioning.
- Numeric Chrome cache probe: ?v=1 cold 6,716 bytes, warm 0 bytes, ?v=2 another 6,716 bytes; identical correct bodies. This is not a cross-deployment measurement. Targeted PHP/Twig/build/CSS/browser results and limits: [HTML report](../../.cache/asset-numeric-c112d5c-20261114/Asset-Versionen-Pruefbericht.html). Native new URLs and a new pluginset deployment remain NOT_TESTED. No blanket performance claim, commit, push, merge, deployment, sync, cache purge or B2C/price/order changes.

## Unreleased – Server preparation and Twig rendering (2026-11-14)

- Based on `debbeda`, local `develop` only, version 1.0.7 unchanged. Review all 13 own PHP files and 173 Twig templates. [Report](../../.cache/server-optimization-debbeda-20261114/Server-Performance-Pruefbericht.html); these changes have not been deployed or accepted natively.
- Add explicit `countsOnly=1` to the existing facet endpoint and active filter client. Request zero instead of up to 50 unused item documents while preserving facets, totals, customer/price restrictions and IT/ES DidYouMean behavior. Calls without the opt-in retain their full response. Search-call and factory counts remain unchanged; no new cache. Hit fixture: 7,899 → 125 JSON bytes, not native transfer measurement. Facet minified JS grows by 15 bytes, with the complete reproducible build and `facets4` cache suffix.
- Render cards directly in owned category/search/content list loops with explicit include contexts. Remove 60 extra macro calls/output buffers per 60 cards; preserve public macros and the eager adapter. German fixture: 7,980/7,989 fewer HTML bytes from inter-tag indentation, identical card/DOM semantics. The homepage grid stays byte-identical with 60 items, one category lookup and three attribute batches. Remove the unused child-category traversal from the brand overview.
- Targeted checks pass: PHP 13/13; each Twig 2/3 run covers 173 syntax, 38 render, 585 SEO, 50 PDP, 50 header, 20 matrix, 120 list, ten macro/standalone and 40 brand cases. Existing attribute/homepage/LiveShopping/card regressions, 758 search assertions plus 60 facet cases/276 assertions, 33 local browser cases, builds and diff check pass. Technical interruptions and historical test assumptions are documented separately; no full-suite claim.
- Native PHP/SQL/TTFB timing, authenticated customer classes and real checkout remain `NOT_TESTED`. No shared customer cache or price/order logic change. No commit, push, merge, deployment, sync, cache purge or B2C changes.

## Unreleased – Complete CSS build and safe cleanup (2026-11-13)

- Based on `6e18519`, local `develop` changes only, version 1.0.7 unchanged; preserve the preceding Phase 2 work. [CSS report](../../.cache/css-cleanup-phase2-20261113/CSS-Pruefbericht.html). Native after-deployment acceptance remains `NOT_TESTED`.
- Replace partial minified-file patches with a complete main/checkout build using pinned `clean-css 5.3.3`, consistent build copies/manifest and the existing critical-CSS derivations. `build:css` calculates every output before writing; `check:css` remains read-only. Existing matrix/facet/card entry points retain their previous JavaScript responsibilities.
- Remove proven repetition and impossible selectors: main source 310,265 → 306,941 bytes, main minified 213,013 → 211,648 bytes (−1,365); 56 duplicate/overridden declarations, 26 rule merges and four media merges. Checkout removes seven impossible selectors, 60 exact repetitions and four separately proven cross-file declarations: source 474,299 → 470,580 bytes (−3,719), minified 346,728 → 345,861 bytes (−867). Both active minified files total −2,232 bytes; this is not native transfer measurement.
- Review cross-file removal narrowly: a redundant 328-byte footer style block in the head and four checkout declarations covered by existing head/main CSS. The head falls from 137,260 to 137,184 bytes overall (−76), including regenerated supplementary blocks and cache suffixes. Retain another 56 main declarations/1,255 potential bytes because removal would introduce a new loading dependency. Preserve the loading strategy; no coverage-based purge. Dynamic Ceres, FontAwesome, flags, customer and payment states remain protected.
- Targeted tests pass: 19 build cases; each Twig 2/3 run covers 173 syntax, 38 render and 585 SEO cases; gallery 112, zoom 21, builder 8, navigation/cards 10 each; matrix 70/440/80/220; bundles 12, facets 33; 23 pairs for the three historical primary critical branches. The hash-bound final comparison covers 52 contexts: 22 exactly equal, 30 showing only the documented equivalent newsletter zero-position serialization; no unexplained property or geometry differences, five PNG pairs byte-identical. Local decision B: approval with documented limitations; native acceptance remains `NOT_TESTED`. No full-suite, native transfer, TTFB or LCP gain claim; no pricing/order/payment changes, commit, deployment, sync or cache purge.

## Unreleased – Phase 2: shared renderers and less preparation (2026-11-13)

- Based on `ac1138b`, local `develop` changes only, version 1.0.7 unchanged. [Phase 2 report](../../.cache/phase2-ac1138b-20261113/Phase2-Pruefbericht.html). Native after-deployment acceptance in plugin set 426: `NOT_TESTED`; acceptance of the baseline does not cover these changes.
- Replace 25 complete PDP property filters with one index in the existing extension: 12,500 → 500 ID reads for 500 properties, preserving first matches and output. Reuse the sorted image list and reduce translations for seven matrix columns from 28 to 14. Consolidate 17 provider registration blocks into an explicit table, preserving order, configuration and event behavior; 316 → 145 lines.
- Use one product-card renderer and a small adapter for the existing eager mode. Remove template whitespace and decorative elements while preserving visible output and geometry. The local 60-card fixture saves 65,770 uncompressed HTML bytes and 150 elements per language; this is not measured network transfer. Preserve all 60 items, six LiveShopping slots and attribute batches. The required card rule adds 146 bytes to the main minified CSS; three critical-CSS branches remain consistent.
- Centralize search implementation and register global search listeners once per document. Build the generic listing-item module from one source into the existing main/category/Vue entries only; no additional requested file, preserving the separate PDP implementation and shared-core cache. Use conservative Terser compression without unsafe options or property mangling, and asset suffix `core2`. Locally, the selected core/item/zoom files on a cold PDP fall from 267,641 to 255,919 body bytes (−11,722), still three requests. The controlled uncompressed HTTP home → category → PDP run transfers 329,190 → 319,521 bytes (−9,669) for the measured JS bundles, still five requests; later navigations transfer zero bytes on both revisions. Mixed single-run CPU results do not demonstrate a general execution-time gain; native after-deployment acceptance remains `NOT_TESTED`.
- Reject starting the lazy observer earlier after HTML parsing: in the control case, a slow additional image delays `window.load` and interaction initialization from about 123 to 1,458 ms with a 1,400 ms image delay. Preserve the existing start; no demonstrated native LCP/CLS improvement.
- Reject the quantity-only header getter because actual IO code has request-local net-price side effects. Preserve the existing full basket getter/PDP snapshot. Reject checkout-CSS removal because twelve cases changed early geometry. Pricing, tax, shipping, order and payment logic remain unchanged.
- Targeted checks pass: 13 PHP files, 58 provider comparisons; each Twig 2/3 run covers 173 templates, 585 SEO contracts, 360 card contracts and 50 PDP/50 header/60 property/20 matrix byte comparisons. Other executed regressions and technical limits are listed in the report; no full-suite or native PHP/TTFB/INP gain claim. No commit, push, merge, deployment, sync, cache purge, or changes to Plenty content, configuration, third-party plugins or B2C.

## Unreleased – Shared assets, critical CSS and navigation (2026-11-13)

- Move twelve identical JS modules into a shared core while preserving execution order, Ceres dependencies and page-specific behavior. Load MagicZoom directly on PDPs and on demand for other Quickviews. Wait for the vendor's internal ready event; handle concurrent loads, errors/timeouts and normal product navigation as fallback. Reject stale Quickview responses and normalize duplicate `quickViewItem` parameters.
- Rebuild all eight production minified JS assets completely from versioned sources with pinned dependencies, preserving vendor payloads/licenses. Existing partial build commands delegate to the full JS build. Page entries no longer carry the extracted implementations.
- Remove only proven duplicate critical-CSS declarations: 1,069–7,404 fewer HTML bytes per page. Preserve layout stabilization and external stylesheets; 23 browser comparison pairs pass.
- Share navigation markup across five language data sets, preserving all links, attributes, order and mobile interactions. Save 21,611–27,945 HTML bytes per language/page. Element counts are unchanged; whitespace text nodes decrease. Ten browser pairs pass; no PHP-time improvement claimed.
- Reuse the PDP basket snapshot in the header (two getters become one), skip 32 unnecessary Quickview translations and register the route provider once. Validate controller IDs, feedback page/count and IT/ES autocomplete parameter types before data access. Preserve dynamic footer URLs, existing attribute batches and getters with side effects.
- Local HTTP comparison: homepage/category approximately 87 KB fewer JS body bytes with one additional request; cold PDP adds 11,679 bytes and two requests. Three-page navigation transfers 875,600 → 417,023 JS bytes including local headers. No native S3/CWV/TTFB claim or Brotli extrapolation.
- [Full report with files, measurements, tests, screenshots and limitations](../../.cache/systematic-optimization-96e50ee-20261113/Pruefbericht.html). Twig 2/3 each pass 173 templates and 585 SEO cases; PHP 13 files, matrix 70 functional/440 layout cases, real asset/MagicZoom loading and targeted regressions pass. Intermediate technical failures are documented. Native after-deployment, customer-class and payment acceptance remain `NOT_TESTED`. Local `develop` only; no commit/push/merge/deployment/sync/cache purge or version increase.

## Unreleased – Global search, early layout and Quickview preparation (2026-11-13)

- Reject stale autocomplete responses after clearing or changing input; remove the full result row and loading state for short queries. Preserve debounce, API routes and all five languages. Four source/active minified bundles remain consistent through a targeted search builder and `search4` marker; +91 JS bytes per bundle, no extra requests. 40 new and 80 existing search scenarios pass; 16 baseline defects reproduced.
- Skip two unused IO getters only in the Quickview branch of `SingleItem`; retain full PDP data and external include contexts. 36 byte-identical Twig render comparisons, 120 preparation contracts and four tracking cases pass. No claimed native PHP/TTFB saving; variation, pricing, basket and order logic unchanged.
- Add 140 bytes of critical CSS for existing ShopBuilder columns configured 50/50 across tablet and desktop, from 768 px. Eight widths preserve final geometry. The native login column change is removed in an isolated HTML/CSS comparison; residual shifts remain separately documented.
- Stabilize shared footer lazy-image layout using the existing inline flow and actual logo aspect ratios. Main CSS, active minified CSS and critical output remain consistent (`footer1`). Eight paired layout checks pass with identical final content and requests; small residual movements remain. No blanket fixed heights, zero-CLS claim or byte-saving claim.
- Review all 13 own PHP files and reconcile all 172 Twig templates against existing audits and current dependency paths. Do not remove uncertain legacy paths or the facet controller; retain all 60 homepage items. 40 native baseline loads, local traces and exact limitations are documented in the [HTML report](../../.cache/global-performance-13af2e8-20261113/Pruefbericht.html).
- Local develop only; native post-deployment acceptance remains open, no production approval. No commit, push, merge, deployment, plugin sync or cache purge. B2C and external plugins unchanged.

## Unreleased – Homepage grid and shared card preparation (2026-11-13)

- Add `LiveShoppingGrid` for user-approved slots 1–6 using the existing normal grid. Preserve slot lookups, validity, item order and card data; reuse the existing attribute batch instead of six individual calls. Prepare seven translations and currency once; do not claim six fewer database queries because IO already caches currency within the request.
- Prioritize only the first actually rendered LiveShopping product image, retaining AVIF/fallback URLs and dimensions. Other product images and logos remain lazy; existing card callers retain their behavior. No additional JS/CSS resource or active minified-asset change.
- Prepare the vendor asset prefix once in the existing category grid and remove two unused card macro imports. Preserve the standalone fallback and byte-identical 60-item output. No change to PHP search, pricing, inventory or ordering.
- Document 60 native baseline runs and 36 isolated comparisons. Median TTFB is 5,263 ms with no observed backend attribution; no native loading-time saving claimed. Reviews add 75 requests and confirmed iframe layout shifts; a local `defer` content snippet for category 5153/description 2/de passes 20 browser cases without claiming a CLS fix.
- [Report with tests, screenshots and limitations](../../.cache/homepage-performance-25d2ca8-20261113/Pruefbericht.html). Activation later requires one full-width ShopBuilder code widget in place of the six old widgets. Plenty content unchanged; native post-change acceptance remains open. Local develop only; no commit, push, merge, deployment, sync or cache purge. B2C and variant matrix unchanged.

## Unreleased – Early desktop basket column (2026-11-13)

- Add only the existing `.col-lg-7` geometry from 992 px to the general critical CSS branch in `Head.twig`: exactly 75 bytes, with the same 58.333333% column width as the main stylesheet. No new requests; JS/CSS sources and active minified assets unchanged.
- Document the early MagicZoom close attempt: native touch input reaches a button whose ancestor is still invisible during the opening animation; the vendor guard `!ready || !expanded` rejects the call. The vendor block is identical between `1647723` and `964b6f5`. No MagicZoom fix or completed stress acceptance is claimed; a native historical comparison remains open.
- Leave the mobile Ceres loader's 120 px height change and the existing `.col-md-6` critical CSS gap at 768–991 px unchanged. Local geometry checks do not establish an overall native CLS/LCP improvement. [Report with results and limitations](../../.cache/theme-magiczoom-cls-964b6f5-20261113/Pruefbericht.html).
- No version increase; local develop only. Physical mobile-device checks and native post-deployment acceptance in 426 remain open until user deployment; no production approval. No commit, push, merge, deployment, sync or cache purge. B2C, prices, ordering, variant matrix and payment SDKs unchanged.

## Unreleased – CSS, shop-mode dialog and bounded asset replacement (2026-11-13)

- Remove invalid CSS source syntax and seven already ignored declarations while preserving the effective CSSOM. Checkout minified CSS −219 bytes; main minified CSS unchanged. Twenty local layout/pixel comparisons pass; checkout cache suffix `…-css1`.
- Fix Escape after Tab in the shop-mode dialog. Release the document handler and opening timer on close; tolerate missing dialog markup. Preserve the delay, cookie and destinations. All 280 local browser cases pass, versus 80 passes/200 failures before; 800 repeated cycles leave no handlers/timers. Each of four existing minified bundles grows by 153 bytes, suffix `…-mode1`; no additional requests. Build only the dialog region.
- Remove one unused currency getter in the active footer. Fifteen real renders each with Twig 2 and Twig 3 retain byte-identical output; no claimed database or TTFB saving.
- Bound `build-facet-assets.cjs` replacement by both CSS markers. Preserve all following rules and reject an incomplete block before writing CSS. Six isolated build checks pass; variant matrix and active facet assets unchanged.
- Document 33 native pagination pairs and separate count contexts. Upstream overlaps and platform totals remain open; no theme-side price/result/sort workaround. [Full report](../../.cache/category-rootcause-1647723-20261113/Pruefbericht.html).
- Local develop only. Native post-change acceptance in 426 required after deployment; no production approval. No commit, push, merge, deployment, sync or cache purge. B2C, pricing, ordering, variant matrix and external payment SDKs unchanged.

## Unreleased – Theme audit, card batching and lazy observers (2026-11-13)

- Remove one unused second configuration read and the overwritten first `loginSuccess` property; preserve effective configuration and translated messages.
- Reuse the existing attribute batch for up to four visible PDP recommendations. Four single calls become one batch containing four search factories; no additional item query or matrix data changes.
- Disconnect the previous Lozad observer on rebinding, observe appended images as a group and initialize InfiniteScroll only with a next-page link. Preserve `pagehide`/BFcache. Rebuild only affected owned regions with idempotent `build-lazy-assets.cjs`; append `-lazy1`, increasing minified assets by 310 or 207 bytes.
- Verify 24 bootstrap configurations, five message objects and 36 list/50 recommendation cases per Twig 2/3, 16 browser-observer cases and all 34 existing regression groups after the documented Quickview fixture update. Distinguish 76 native baseline captures, controlled replays and pending native post-change acceptance.
- Inventory all 13 owned PHP/171 Twig files, active assets and dynamic entry points. Leave unproven Homepage/tag-list templates unchanged. Legacy CSS source errors, external payment SDKs and customer/checkout contexts remain open; no unsupported LCP/server speed claim. [Audit report](../../.cache/theme-performance-final-20261113/Pruefbericht.html).
- Local develop only; preserve prior local work. No commit, push, merge, deployment, sync or cache purge. B2C, prices, inventory and order logic unchanged.

## Unreleased – InfiniteScroll lifecycle and whole-shop performance audit

- Replace the category bundle's InfiniteScroll `unload` listener with `pagehide`; preserve history and scroll state when `event.persisted` is true. Normal navigation retains normalization and cleanup. Keep source and active minified asset consistent; cache suffix `…-language1-history1`, +31 uncompressed minified bytes.
- Pass 60 local before/after history cases across five languages: BFcache restoration changes from 0/30 to 30/30 in the isolated dependency fixture. No demonstrated timing gain; native whole-shop verification remains open. All 33 executed existing check groups pass after documented fixture corrections.
- Document PageDesign loading order, LCP/CLS evidence, 28 native payment measurements, 65 language/page source checks and 64 image cases. Reject the one-eager-image alternative; retain existing CSS, facets and variant matrix.
- Payment SDK scoping remains FAIL: PayPal 6.8.0 initializes beyond the Vue/additional-scripts branch; no supported selective provider hook has been established. Basket category 5482 and checkout category 5484 confirmed. No plugin configuration changes or unsafe HTML/script filtering; support draft prepared locally only. No payment acceptance or claimed 429/CORS fix.
- [Audit report](../../.cache/shop-performance-5f83-20261112/Pruefbericht.html). Local develop only; no commit, push, merge, deployment, sync or cache purge. B2C, prices, rounding, inventory and order logic remain unchanged.

## Unreleased – Shared head routes without an additional PDP controller

- Reuse existing IO/hreflang targets in the existing modal flow across categories, search and PDPs. Preserve the configured ShopBuilder dialog; remove duplicate route JSON and the language observer from the facet controller. Preserve editorial/forced canonical SEO policy and mark the existing navigation route in the head when needed.
- Remove the facet asset and extra route JSON on PDPs. Preserve category/search facets and unapplied selections. Carry verified variant IDs through IO's registered path route; ignore Quickview context and arbitrary query parameters. Forward only explicit valid currency/shipping-country context on PDPs; no quantity, price or ordering changes.
- Rebuild only the existing modal regions in all four active bundles (`…-language1`); other bundle regions remain byte-identical. Facet asset `facets3`: 7,518 bytes. PDP net −6,721 uncompressed JS bytes and one fewer asset; category/search +797 bytes at the same asset count. Repeated local HTTP/Brotli/LCP/CPU measurements and limitations are documented; no native performance approval.
- Document five languages, 197 product/variant/modal cases and the completed facet/search/SEO/Quickview/matrix/gallery/rating/layout regressions with exact results and interrupted attempts. Local develop only; native post-change acceptance in 426 pending. No commit, push, merge, deployment, sync or cache purge. B2C unchanged.

## Unreleased – Localized filter removal URLs and product language switching

Historical local intermediate state: the additional PDP controller, route JSON and blanket parameter forwarding have been superseded by the shared head/modal approach above. The removal/reset fix remains in place.

- Fix the natively reproduced removal/reset links losing their EN/FR/IT/ES prefix. The shared facet partial now obtains the current localized IO route with `getCanonicalURL(null, true)` instead of the language-stripped request path. No hard-coded prefix assembly; editorial canonicals are not navigation targets. Preserve the existing filter/price/query parameter handling.
- Extend the existing language dialog handler to product detail pages. IO provides item/variation routes through safely encoded JSON; preserve URL parameters and fragments. Explain and disable unavailable routes. No changes to item, matrix, pricing or ordering logic.
- Synchronize `facets.js` and its active minified file, with JS identifier `facets2`. The asset grows by 390 to 9,200 uncompressed bytes and is additionally loaded with `defer` on PDPs. CSS and the four main bundles are unchanged; retain 69 initial facet elements and no additional group requests. No unproven performance gain claimed.
- Locally verify 100 URL combinations per Twig version, 162 focused browser cases including 60 product language switches, 534 existing facet browser cases, 133 facet and 585 SEO/layout cases per Twig version, plus search/matrix regressions. The report documents fixtures, corrected test doubles, interrupted attempts and limitations. Native post-change acceptance in plugin set 426 remains required; the previously failing native build is not approved. Local `develop` only; no commit, push, merge, deployment, sync or cache purge. B2C unchanged.

## Unreleased – Facet state, language switching and compact rendering

- Fix the three reproduced facet defects: price parameters receive NOINDEX while preserving existing robots restrictions; active filters and reset survive empty result buckets; the existing language dialog retains filter semantics using the actual translated IO routes.
- Build checkbox/value lists on first opening from compact existing IO data. Reuse rendered elements and refresh counts/values after changes. No group requests or additional server-side facet search; typing a price does not search until Apply. Server-rendered removal links also work without a matching checkbox. Missing metadata uses a translated notice and the selected ID.
- Add keyboard/focus support, an explicit error state instead of a false zero count, stale-response protection and idempotent initialization. Share one controller across the active category/search/list partials. One additional initial JS asset; all four existing JS bundles remain unchanged. Build the new minified asset and narrowly scoped CSS additions; cache identifiers `facets1` and `…-perf1-facets1`.
- Measure 459,255 → 16,717 facet HTML bytes and 3,059 → 69 initial facet elements for All Items locally. Its cold compressed total drops by 1,605 bytes; smaller lists transfer 1,707–2,916 more bytes. No demonstrated first-interaction improvement or native TTFB/PHP saving claimed. The report includes 120 controlled measurements, screenshots and limitations.
- Run 534 local browser cases, including 100 combinations/open-close cycles and 50 language, zero-result and price cases each; also Twig 2/3, SEO, search and matrix regressions. Five languages and eight viewport widths. Native acceptance of this version in plugin set 426 remains pending; no production approval. Matrix, pricing/rounding/orders, gallery, Quickview data and B2C unchanged. No commit, push, merge, deployment, sync or cache purge.

## Unreleased – Verified PHP cleanup from the theme audit

- Remove the unused category getter from `getItemsFromCatSimple`. Preserve search options, price filters, item cards and the routed category. Save one getter and service resolution per invocation; do not equate this with a database query because IO already uses an in-memory cache.
- Remove the unused second feedback repository resolution and import from `dynamicGetFeedbacks`. Preserve the actual feedback query and JSON/HTML output.
- Compare real PHP/Twig paths using explicit service fixtures under Twig 2/3 and independent existing regressions. Document native baseline measurements, separate public Lighthouse references, the inventory and untested contexts in README and the audit report.
- Local `develop` changes only; native acceptance of the new PHP changes in pluginset 426 remains pending. Preserve the variation matrix, pricing/ordering logic and all frontend assets. No commit, push, deployment, sync or cache purge.

## Unreleased – Contact collision protection, early zoom geometry and data-loading audit

- Extend existing contact-widget collision protection to desktop and tablet. Hide the closed launcher only on actual overlap; preserve open panels. No additional global scroll handlers; active script suffix `contact3`.
- Generate five existing MagicZoom geometry rules into the existing early PDP style, scoped to `#ItemImgZoom`. No fixed gallery height, additional full vendor stylesheet or second rule source. Active minified bundles remain unchanged.
- Remove two unused preparation calls shared by PDP and quickview (`getVariationList` and `getBasePriceList`). Preserve consumed variation, price, stock and basket data; no price cache.
- Compare direct matrix data against the available IO VariationList with SingleItem result fields: five languages, guest contexts, PDP/quickview, leading EAN zeros and an additional 60 real variations. Preserve the compact custom endpoint until customer-context, filtering and direct Twig equivalence are fully demonstrated. Document 60-row fixtures, Twig 2/3, browser regressions and separate local/native evidence in README/report.
- No deployment, plugin sync or cache invalidation. Native acceptance of the local changes in pluginset 426 remains pending.

## Unreleased – Layout stability and shop-wide performance audit

- Keep all five PDP and quickview rating stars on one row, including desktop: both layers share an intrinsic-width grid cell instead of the undersized 105px area. Percentage fill is relative to the stars; preserve the translated review link. Verify 300 language/width/rating cases.
- Constrain the existing 1000×600 company video proportionally to its container and let the basket link account for its configured side margins. Remove existing horizontal overflow without changing content, destinations or ordering logic.
- Reserve the initial full-table matrix body using the already available variation map and existing row geometry. Populated rows retain natural height; no additional service request.
- Stabilize gallery thumbnail frames before and during MagicZoomPlus initialization while preserving image proportions; include their geometry in PDP critical CSS. Preserve mobile expansion and gallery switching.
- Deliver existing footer, grid and responsive visibility rules before the asynchronous main stylesheet, scoped to the footer and following the active minified cascade. Prevent large column rearrangements on short pages while preserving header and product grids.
- Reserve space for the existing company banner, four company images and five payment logos using their measured intrinsic dimensions. Make the existing payment grid available early only inside its known widget; preserve other embedded lists. No new images, libraries or API calls.
- Synchronize minified/critical CSS through the existing build; use CSS suffix `nl3-matrix4-logo1-gallery3-perf1`. All production JavaScript and minified bundles, pricing and ordering logic remain byte-identical.
- Document native preview 426, public production 427, controlled local comparisons and Lighthouse separately. Both PageSpeed API and UI return HTTP 429; no preview tokens or shop sessions sent to PageSpeed Insights. See README/performance report for exact tests and pending native acceptance. No deployment.

## Unreleased – EAN display without copy buttons

- Remove EAN copy buttons, icon, clipboard/fallback logic, copy feedback, hidden status output, dedicated CSS and JS translations from PDP and quickview. Preserve shared variation-image handlers and other consumers.
- Preserve exact per-variation EAN values, leading zeros, selectable text and manual copying. No ordering logic changes or additional API calls. Desktop retains seven columns; the mobile EAN/subtotal row has no empty button space or additional height.
- Synchronize all four active minified JS bundles and minified/critical CSS. New suffixes: `gallery2-matrix3` (JS), `nl3-matrix4-logo1-gallery3` (CSS). Remove obsolete copy-function tests/mocks from the shared matrix suite and retain/extend plain-text EAN checks.
- Native baseline check confirms preview set 426 and five loaded assets matching `718ad95`. The removal is tested locally only, including 100 quickview cycles, 200 rapid desktop color switches, 20 gallery swipes and 100 post-change layouts in five languages. README/report document the complete targeted test matrix and external preview/native acceptance limits. No deployment performed.

## Unreleased – final fixes after gallery2-matrix2 acceptance

- Temporarily hide the closed contact widget below 992 px only when its actual footprint overlaps a matrix or basket item. Keep open contact panels and desktop behavior intact; observe dynamic quickviews without another scroll handler.
- Fix the cause of the 70 px PDP jump: in the stacked layout, thumbnails scroll within the height established by the main image instead of determining the gallery height. No new fixed height or image aspect ratio change.
- Execute item tracking once on full PDPs only. AJAX quickviews no longer register window load handlers that can never execute. Tracking data and previously executed events remain intact; growing PlentyONE preview listeners are documented as an external limitation.
- Synchronize active minified/critical CSS (`nl3-matrix3-logo1-gallery3`) and version widget assets with `contact2`. Gallery/matrix JavaScript and its minified files remain unchanged. No additional service requests or business logic changes.
- Local regressions passed, including 100 quickview cycles, 200 rapid desktop switches and portrait/landscape changes. Native post-change acceptance in plugin set 426 is pending. README/report distinguish the already accepted gallery2 baseline from these local changes. No deployment performed.

## Unreleased – mobile image tap in the variation matrix

- On mobile, tapping a matrix image or magnifier opens the existing MagicZoomPlus expanded view for that variation. Quantities and the active variation are retained. Desktop clicks continue to update only the gallery on the left.
- Quickview initializes one native instance on demand from the same cached image data and disposes it on dismissal/removal. No additional visible gallery, service requests or synthetic image-link clicks.
- Expansion waits for the selected large image to become ready; rapid taps are coalesced until then. This prevents stale images and the vendor lifecycle race found in the first local implementation. Sources/minified files and the `gallery2-matrix2` JS suffix are synchronized.
- Native acceptance of previously deployed commit `245e2a8` in plugin set 426 and local tests of the new change are documented separately in README/the report. The new change has not been deployed.

## Unreleased – variation groups, header logo and newsletter channel

- Mobile variations, including the EAN/subtotal row, receive a stronger full-width lower boundary in `#969696` without additional height. Active shading, side bar, desktop columns and narrow cards remain; no new selection symbols.
- The existing header logo scales at its original 1114:226 ratio within the available column. Conflicting fixed heights are removed; matching main/critical CSS and image dimensions reserve its size before download completion.
- The existing newsletter popup offers email and the official WhatsApp channel with the requested copy in five languages. Localized newsletter routes, scroll trigger, consent, cookie duration and dismissal are retained. WhatsApp opens only after a click in a new tab with `noopener noreferrer`.
- Synchronized active CSS and critical rules with the `nl3-matrix3-logo1` CSS suffix. No additional JavaScript, tracking or API requests; JS files and business logic unchanged. README and the report document local tests and pending native acceptance. No deployment performed.

## Unreleased – focused variation matrix follow-up

- Clearer, consistent grey cell, row and EAN/subtotal boundaries without taller rows; alternating row backgrounds retained.
- Full translated column names whenever they fit the actual cell. Existing abbreviations are used only when necessary; PDP and quickview share the measurement.
- A wrapper bounds the existing sticky heading to the header and variation body, before the totals/basket footer. No scroll handlers.
- The active variation retains its green side bar and gains a subtle light green background (`#e6f1d9`), with no checkmark or additional selection icon.
- Synchronized source and active minified assets, critical PDP CSS and the `matrix2` cache suffix. No additional API requests or changes to price, stock or ordering logic. README and the report document local tests and pending native acceptance. The confirmed contact-widget obstruction is documented separately; the widget is unchanged.

## Unreleased – responsive variation matrix

- Product pages and quickviews retain their shared variation matrix. Wide containers show the complete table; narrower containers use a compact table with a visible EAN/subtotal row, and only very narrow containers switch to compact cards.
- Column headings stay visible while scrolling below the shop or modal header. Quickviews use available width and height more efficiently, with a scrolling content area and an accessible close button.
- Mobile EAN copying in DE/EN/FR/IT/ES preserves the exact variation mapping, leading zeros and missing values from the existing batch. No additional variation/EAN requests or changes to quantity, price, totals, basket and gallery logic.
- The same matrix CSS source also supplies the PDP's existing critical-style path. This prevents unformatted headings before the asynchronous main stylesheet loads; a small reserved space limits the initial footer movement when rows are inserted.
- Updated affected CSS/JS minified assets and cache suffixes (`matrix1`), preserving unrelated bundle contents. Local functional, layout and regression checks and separate before/after measurements are documented in README and the test report. Native acceptance awaits a separate deployment to test plugin set 426.

## Unreleased – preview images in IT/ES autocomplete

- The English-index adapter selects autocomplete mode before constructing the native `SearchItems` factory. It no longer replaces the result fields of a regular item search afterwards; the matching IO image pipeline continues to use `urlPreview`.
- The existing default-image extension is retained. No additional image queries or changes to DE/EN/FR, shared image templates or frontend bundles.
- Regressions now use the actual IO image filter and cover preview/product association, variation priority and placeholders. Fixed locally; native acceptance in plugin set 426 remains pending. See README.

## Unreleased – IT/ES autocomplete route and gallery changes

- Italian and Spanish autocomplete call the existing English-index adapter through the unique GET path `guardiansbasicb2b/item/search/autocomplete`. The IO route is no longer overridden; DE/EN/FR keep using IO. No global service binding, extra search request or storefront language change.
- Enter on a keyboard-selected product opens its localized product URL in IT/ES. Editing the query clears the previous selection. Text suggestions and ordinary Enter retain the form action.
- Color previews rebuild only the affected MagicZoom instance without synthesizing an image-link click. Delayed restarts and global refresh timers are removed; late responses for detached variation tables are ignored.
- All four JS sources and minified bundles are synchronized with the `search3-gallery1` cache suffix. Prepared locally only; native search acceptance and delivery verification in plugin set 426 remain pending. CLS diagnosis does not change CSS. See README and the test report.

## Unreleased – theme bootstrap after search integration

- Autocomplete resolves its service through the existing GET route and `pluginApp`. The global native service binding failed in plugin set 426 with `class IO\Services\ItemSearchAutocompleteService not found`, aborting theme startup and causing the standard Ceres layout to render.
- A bootstrap regression covers theme and route registration. Search tests exercise the corrected API entry point in DE, EN, FR, IT and ES. Native acceptance of the local fix in 426 is pending.

## Unreleased – Italian and Spanish storefront search

- Italian and Spanish text searches use the English index. Product lists and facets share the text filter and price range. Product URLs, display data and customer prices use the current storefront context.
- Autocomplete requests products and English text completions in one batch. IO formats the localized links. Live acceptance in test plugin set 426 is pending.

## Unreleased – brand directory layout and sizes on product cards

- The desktop brand directory reserves space for its alphabet and tiles before the first paint. First-row brand logos load directly. Product lists and product pages also reserve the final desktop header logo height.
- Category, search and embedded product lists batch their existing size lookups for each render. Cards retain the available sizes across variations and their display order.

## Unreleased – search suggestions and numeric search filters

- Autocomplete now displays numeric labels such as `9885396` and preserves leading zeros in text labels. It skips empty or missing labels and highlights the literal search term.
- Pressing Enter after choosing a suggestion with the arrow keys uses the current shop language’s search form, just like the search button. Text suggestions use the same destination; product suggestions keep their product links.
- Applying filters preserves numeric queries, including leading zeros. The filter button uses the destination from a successful facet response and stays disabled when the request fails.

## Unreleased – item Quickview and A–Z brand directory

- Opening item Quickviews repeatedly now leaves one global dropdown handler per document. The four page bundles use the additional cache key `-qv1`.
- The unpaginated brand directory keeps its configured robots directives on the base URL and `?page=1`. Other page numbers and invalid values get `NOINDEX`, the base canonical and no page suffix. An explicit `NOFOLLOW` is preserved.

## Unreleased – populated pages beyond the reported end of embedded item lists (2026-11-10)

- A requested page containing items keeps its own pagination metadata and configured robots directives even when the search reports fewer pages. Empty follow-up pages retain their indexing restrictions. Both decisions use the existing search result.
- A full page whose contents exceed the reported total offers one more navigation link. Infinite Scroll updates the title and description for an additional page confirmed by the appended response. The category bundle uses the new cache key `-nl1-seo2`.
- Embedded lists show the effective sort order after a sorting change. The SEO acceptance report in the README records preview observations and local regression results.

## Unreleased – localized SEO page suffixes (2026-11-09)

- Titles and meta descriptions on valid subsequent pages use the active shop language in the server-rendered HTML. Regional language codes and an empty Twig `locale` are covered.
- The README documents why HTTP 404 responses inherit the sold-out category metadata and proposes a correction. All 31 empty-category regression cases pass under both Twig versions.

## Unreleased – first page of empty item categories (2026-11-09)

- Following the user's explicit rule, unfiltered empty item categories retain eligibility for their configured indexing directives on the base URL and `page=1`. Zero items no longer force `NOINDEX` there; explicit `NOINDEX`, `NOFOLLOW` and `forceNoIndex` remain preserved.
- Empty price-filter results, hard filter/search parameters, invalid page inputs and follow-up pages remain restricted. This exception applies to regular item categories; existing treatment of empty embedded content lists is unchanged. No change to item counts, bounds, canonicals or queries, and no URL/category-ID special cases.
- Added 31 targeted safeguards and updated the previous empty-category first-page expectation. Each Twig 2/3 passed 295/295 SEO cases, 171/171 syntax checks, 38/38 regressions and 60/60 layout cases; JavaScript 111/111 plus 22/22 local Chrome cases, widget browser 55/55 with 1,332 assertions, PHP lint 12/12 passed. No PlentyONE validator/build or deployment of this new PHP fix.
- Full recheck of preview plugin set 426 still has no overall approval: count/tail-page inconsistencies and the real 404 metadata route remain unresolved; the new first-page exception has not been deployed there. See README for exact evidence and limits.

## Unreleased – SEO JavaScript delivery asset (2026-11-09)

- Transferred the corrected metadata block from `cat.js` into the actually referenced `cat-020726.min.js` using the existing Terser 5.44.0 installation. Every byte outside that block remains unchanged. No active historical JavaScript build process exists in the current checkout.
- Only the category bundle receives `?v={{ buildHash }}-nl1-seo1`. Existing bundle selection, `defer` and all other asset URLs are preserved. Metadata regressions can now target the minified asset explicitly; Twig/layout tests verify its inclusion and exact cache version.
- Local checks: minified asset 111/111 metadata cases and 22/22 Chrome cases; each Twig 2/3 passed 264/264 SEO cases, 171/171 syntax checks, 38/38 regressions and 60/60 layout cases. All previous 261 SEO results remain identical. Existing preview still serves the old file; no deployment, cache invalidation or B2C change. See README for evidence and build limits.

## Unreleased – JavaScript page numbering and tail-page investigation (2026-11-09)

- Category JavaScript now consumes existing `SeoPage` data instead of trusting URL page numbers. Invalid, empty, ambiguous or unproven follow-up pages receive no artificial title/description suffix. Valid numbering, including Infinite Scroll and History, remains supported; robots and canonical are untouched.
- `PageMetadata.twig` only exposes existing pagination state as HTML metadata. No change to PHP queries, item counting or server-side SEO decisions, and no additional query. Ordinary content and simple widgets gain no artificial pagination.
- Investigated men's/women's tail pages in shared sessions, new HTTP sessions and reverse order: 36/36 HTTP 200, stable IDs, no duplicates within or across the last three nonempty pages of each list. The count discrepancy persists; no specific aggregation/cache cause has been proven. See README for evidence, proposed investigation and acceptance limits.
- Reran regressions: each Twig 2/3 passed 261/261 SEO cases, 171/171 syntax checks, 38/38 existing regressions and 60/60 layout cases; all previous 250 results remain identical. JavaScript: 111/111 VM cases and 22/22 local Chrome cases; existing widget browser suite 55/55 with 1,332 assertions. PHP lint 12/12 passed. No PlentyONE build/live acceptance of the local fix, deployment or cache invalidation; B2C unchanged.

## Unreleased – PlentyONE validation of SEO code (2026-11-09)

- Corrected all four reported PHP validation locations: create `SeoPage` via `pluginApp()` instead of direct `new`, replace `is_finite()` with bounded integer validation, and replace both dynamic `$parse()` calls with a named private method.
- Create the invalid-pagination exception via `pluginApp()` too. Preserve validation, exception type/message, routed category context, the single item query and SEO behavior.
- Checked introduced native functions against the official allowlist and added a targeted source regression guard. Each of Twig 2/3 passed 250/250 cases including 190/190 identical before-fix results, 171/171 syntax checks, 38/38 existing regressions and 60/60 layout cases. Browser: 55 scenarios/1,332 assertions passed; PHP lint 12/12 and diff check passed.
- The actual PlentyONE validator/build has not been run after this fix; local tests do not replace it. Local develop changes only, with no version change, commit, push, merge, deployment or synchronization; B2C unchanged. See README for evidence and acceptance limits.

## Unreleased – SEO phase 1 (2026-11-09)

- Preserve existing robots restrictions, including `NOINDEX`, `NOFOLLOW` and forced noindex, on subsequent pages. Query rules now inspect actual parameter names instead of URL substrings.
- Use proven page limits for regular categories and unambiguous embedded main lists. Invalid or unproven follow-up URLs receive noindex and a base canonical; HTTP status handling remains unchanged in phase 1.
- Render content ShopBuilder once before the head and reuse its HTML in the body. The same filtered item query supplies list and SEO data without another count query. Source categories no longer overwrite the routed page context, including in simple widgets.
- Derive page numbers and sizes from validated search options. Respect explicit canonicals and avoid artificial page canonicals on content without a list and on product pages.
- Passed 190 SEO cases, 171 template syntax checks, 38 existing regressions and 60 layout cases on each of Twig 2 and 3. Covered individual ShopBuilder calls including `(60, 24, [727])`, different page sizes, filtered totals and content with no list call. Compared valid-page list HTML against the previous PHP method; passed the existing widget browser test with 55 scenarios and 1,332 assertions. Actual PlentyONE, cache and shop acceptance remains NOT_RUN; see README for steps and limitations.
- Local changes on develop only; no version change, commit, push, deployment, synchronization or cache invalidation.

## Unreleased – newsletter prompt (2026-11-09)

- Added a compact B2B newsletter card with five localized messages and signup links. It appears after 2,000 px of scrolling and stays hidden on newsletter signup pages.
- A grey-green border helps the newsletter card stand out against the page.
- The card waits for a response from the consent manager. Dismissing it with the close button saves that choice for seven days in a dedicated, host-only B2B cookie.

## Unreleased – category navigation (2026-11-09)

- Home & Living replaces “Last size” in the B2B category navigation for DE, EN, FR, IT, and ES. The existing localized subcategories are available again.
- The previously hidden price tiers under “Everything under X euros” are available again in all five languages.
- The “Free article” entry under “Everything under X euros” is hidden in all five languages.

## Unreleased – contact widget (2026-11-03)

- Subtle borders help the white contact label, green chat bubble and open contact panel stand out against the page.
- Added a persistent B2B contact launcher with Outlet46 styling, a responsive contact panel, local CSS/vanilla JavaScript and inline SVGs. Only the panel can be closed; no persistent dismissal state or additional service.
- The contact widget offers a direct WhatsApp chat with +49 176 85450807 in a new tab with `noopener noreferrer`, and `mailto:b2b@outlet46.de`.
- Included once through the existing B2B page layout using dynamic `GuardiansBasicB2B` plugin paths, outside Vue and omitted from Quickviews. Existing configuration is preserved.
- Added keyboard controls, focus handling, safe-area spacing, bounded panel height and nine dedicated translation keys in DE/EN/FR/IT/ES. Adjusted the existing back-to-top control's spacing on widget pages.
- Local validation: 169/169 Twig templates and 50/50 layout cases per Twig 2/3 version, existing 38/38 regressions with baseline comparison, and 55 browser scenarios with 1332 assertions. Actual PlentyONE/storefront/device acceptance remains NOT_RUN; details and reproduction steps are in the README.
- Local uncommitted changes on `develop` only; no version change, push, merge, deployment, sync or PlentyONE modification.

## v1.0.7 (2026-11-03)

### Changed

- Reviewed Twig compatibility: moved ten legacy loop conditions in six templates into their respective loop bodies, preserving state-dependent stopping conditions and iteration order.
- Replaced the conditionally declared order-confirmation title block with a valid block definition. Preserved the confirmation title that was already unconditional in actual Twig 2 execution; introduced no change to category-title selection.
- All 168 Twig files parse under Twig 2.16.1 and 3.30.0; added 38 targeted regression tests including comparison with the baseline. PlentyONE acceptance and separate pre-existing issues remain open; individual findings and test limitations are documented in the README.

- Independent B2B plugin identity `GuardiansBasicB2B`, including PHP namespaces, service/data providers, Twig templates, translations and configuration references. Existing class names are retained.
- The existing B2B path commit is retained as the baseline on `develop`: 74 replaced source lines in eleven files, containing 105 fixed URL occurrences. Own resources, Ceres and AmazonPayCheckout use dynamic paths instead of fixed plugin set IDs. Transfer to `main` follows only after acceptance.
- Own `plugin_path()` calls use `GuardiansBasicB2B`; manufacturer-logo replacements and fallbacks are preserved.
- Eight manifest icons use relative paths. B2B manifest content, JavaScript/CSS files, loading conditions and B2B functionality are preserved.
- Documented versioning, branch workflow and manual setup of the new plugin identity. Existing PlentyONE configurations and container mappings must be checked and, where needed, transferred manually in the B2B test plugin set.

### Acceptance status

- Prepared locally; detailed validation results and pre-existing issues are recorded in the README. PlentyONE installation, deployment and storefront acceptance remain pending.
- Planned after manual commit/push: `v1.0.7`, “GuardiansBasic B2B – Baseline v1.0.7”, initially a pre-release until PlentyONE acceptance. No tag, release, commit, push or sync was performed as part of this preparation.

## v0.0.1 (2017-08-02)

### Added

- Initial plugin files.
- Functionality for overriding CSS, templates and partials by activating the respective template in the plugin config.
