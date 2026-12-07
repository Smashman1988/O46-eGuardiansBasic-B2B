# B2B-Transferliste

## V15 · Checkout-Kompatibilität · 7. Dezember 2026

B2C-Referenz `7aea045`, B2B-Ausgangsstand `5b7c52a`. Die drei Fehler waren auch im B2B lokal reproduzierbar.

| Vorher | B2B-Korrektur |
|---|---|
| Einer nur über IO-Verknüpfung oder Body-Klasse erkannten Kasse fehlten Vue und app-data. | Die bestätigte Checkout-Route steuert das Layout, das Main-Bundle und die Auswahl des nativen Ceres-Einstiegs. Das Basisbundle und ein fehlender Name werden zu `ceres-checkout`. Eigene Bundle-Namen bleiben bestehen. Die Checkout-Hooks folgen dem nativen Asset. |
| Auf `tpl.checkout` ersetzte Theme-jQuery die aktive Ceres-Instanz. Die zweite simulierte Antwort erreichte den zuvor registrierten Listener nicht mehr. | Native Checkout-Einstiege verwenden die Ceres-Instanz. Die B2B-Merklistenausnahme, der bisherige Logout-Modus und die Matrix-Auswahl behalten ihre eigenen Bedingungen. |
| Auf Kassenkategorie 5484 blieb die Instanz stabil, aber `unbind(event)` löschte fremde Listener auf denselben Elementen. | Das aktive Main-Bundle bindet eigene Ereignisse im Namespace `.o46Theme`. Der Load-Initialisierer meldet keine Listener ab. |

**Lokaler Nachweis.** Der erweiterte Twig-Test bestand unter Twig 2.16.1 und 3.30.0 jeweils 355 Fälle. 90 Kombinationen prüfen die sechs Checkout-Kontexte in fünf Sprachen mit nativem, fehlendem oder generischem Asset-Namen. Zusätzlich ist der explizite Händler-Bundle-Name abgedeckt. Im Browser prüfen 80 Fälle die normale und verzögerte Initialisierung. 40 starten den nativen Ceres-Checkout 5.0.86 mit den gerenderten Netto-App-Daten und dem echten Checkout-Vuex-Store. Weitere 40 prüfen die Ereignisverarbeitung des SSR-Clients mit lokalem Store. Beide Pfade prüfen jQuery-Identität, Ceres- und Plugin-Ereignisse und erneutes Binden.

**Händlerfunktionen.** Die B2B-Warenkorb- und Checkout-Widgettests prüfen unter anderem 198,99 €, 199,00 € und 199,01 € netto, Staffelpreise, Mengen und die aktualisierten Summen. 84 Tracking-Renderings waren gegenüber dem B2B-Ausgangsstand bytegleich. Die Browsertests verwenden lokale HTTP-Antworten.

**Lokaler Assetstand.** `main.min.js?v=9` (vorher v8), SHA-256 `9b8b65407f1132cf1a63a634a1eb5dee47ef0cae77deb04b7f35403b3ea468bb`. Die produktive B2B-Abnahme steht aus.

## V14 · Fehlersymbol vor dem Laden von Produktkarten · 3. Dezember 2026

Beim Scrollen konnte Chromium bereits den Alternativtext des Artikelfotos zeichnen, während die responsive Karte nur `data-src` und `data-srcset` enthielt. Die bisherige CSS-Regel traf ausschließlich auf ein ausdrücklich leeres `src` zu. Die erweiterte Regel in `resources/css/main.css` versteckt das Bild im responsiven Karten-Picture, solange sowohl `src` als auch `srcset` fehlen. Die entsprechende Sichtbarkeitsregel in `PageDesign.twig` wirkt bereits vor dem asynchronen Stylesheet. `visibility: hidden` erhält die messbare Fläche für die responsive Quellenauswahl.

**Auslieferung.** `main.min.css` v46 → v47, SHA-256 `d259baea2e67c1ebc770501472847e40051043e83535ce61a4d3dc8e76d2cf6b`. Der CSS-Build führt Min-Datei, Manifest sowie reguläre und Noscript-Referenz in `Head.twig` mit.

**Lokaler Nachweis.** B2B auf `develop`, 430 × 932 CSS-Pixel. Originalkarten 2352035 und 2352034, über Infinite Scroll angehängt 2352033 und 2352032. Die Kontrollframes vor der Lazy-Aktivierung zeigen nach der Korrektur den reservierten Platz, danach das Foto. Die Vorher-/Nachher-Läufe mit normaler und gedrosselter Verbindung übertrugen je fünf Fotos. Chromium: 216.373 Byte AVIF. WebKit für Windows: 878.813 Byte an Originalbildern. Beim warmen Durchlauf jeweils null Bildbytes. Ein Listenfragment, identische Bild-URLs und 0 px Änderung der Bildbox. Chromium fiel bei AVIF-404 auf das erforderliche Middle-PNG zurück. Das WebKit-Testsystem wählte die Originale direkt. Ohne JavaScript und bei ausgefallenem Core blieben die nativen Produktfotos sichtbar. Die Browserläufe verwendeten lokal gespeicherte Shop-Karten und Originaldateien auf localhost.

**Regressionstest.** `node tests/article_photos.cjs --pending-cards` prüft mit der vorhandenen Twig-Testumgebung die Sichtbarkeit vor der Aktivierung, die reservierte Fläche, Quellenauswahl und Fallback bei vorhandenen und eingefügten Karten. Fünf von fünf Fällen bestanden.

## V13 · Checkout-Routen und Produktgalerie · 3. Dezember 2026

Das Theme prüfte `amazon` und `expressCheckoutReview` im gesamten Request-URI. Beim DUAL-Fernseher 2351973 führte der Treffer im Artikelnamen zu Vue und `main.min.js`. Die Pfeil- und Zoom-Handler der Produktgalerie liegen in `item.min.js`. Auch ein Suchbegriff oder eine Rücksprungadresse im Querystring konnte die Auswahl überschreiben.

`PageDesign.twig` verwendet dieselbe Routenentscheidung für Vue und das Seitenbundle. Die Prüfung verwendet den normalisierten Pfad mit optionalem Shop-Sprachpräfix. Eine Inhaltskategorie benötigt zusätzlich eine Checkout-Zuordnung durch IO. Die vorgesehenen Amazon-Pfade berücksichtigen auch die frühere Integration. Ein auf einen IO-Checkout geroutetes `expressCheckoutReview` bleibt unterstützt. Die heute verwendeten Rückleitungen führen auf den von IO konfigurierten Checkout. [Routen des Amazon-Pay-Checkout-v2-Plugins](https://github.com/AlkimMedia/AmazonPay_Plenty_CV2/blob/main/src/Providers/RouteServiceProvider.php) · [Checkout-Ziel des Plugins](https://github.com/AlkimMedia/AmazonPay_Plenty_CV2/blob/main/src/Helpers/ConfigHelper.php)

Regression in `tests/fixtures/checkout_routes.php` mit 30 Kombinationen aus URI und IO-Kontext, darunter beide Original-Artikelpfade, Suchbegriffe, verschachtelte Kategorien, Queryparameter, lokalisierte Checkouts und Kollisionen mit reservierten Pfaden. Für diese Twig-Änderung werden die vorhandenen JS- und CSS-Assets weiterverwendet.

Der B2B-Newsletter-Ausschluss verwendet ebenfalls die Checkout-Routenentscheidung. Die lokale Browser-Testumgebung registriert das bereits verwendete Kartenpartial `TagListCards` und beantwortet die bestehende GET-Abfrage für die Positionen des leeren Gastwarenkorbs mit einer leeren Liste. Beide Ergänzungen betreffen ausschließlich die Testumgebung.

**Lokale Abnahme.** Unter Twig 2.16.1 und 3.30.0 bestanden jeweils 260 Seitenfälle, darunter 30 Routenfälle in fünf Sprachen. Die 16 Browserprüfungen für die Pfade von DUAL und Kappa bestanden mit dem vom Twig-Layout gewählten Bundle auf Desktop und Mobil in Chromium und WebKit. Geprüft wurden Pfeile, sichtbare Miniaturen, Vergrößerung und B2B-Farbvarianten mit lokalen Katalogdaten. Ein Vorlauf im Android-Profil lief beim Antippen des Zoom-Buttons in ein Timeout. Seine Testseite platzierte den Artikeltitel oberhalb der Galerie. Mit der Spaltenstruktur und Titelposition aus `SingleItem.twig` bestanden beide Artikel. Der vorhandene Kontakt- und Newsletter-Test bestand in allen 60 Seiten-/Sprachfällen. Die Prüfung umfasst die Theme-Ausgabe der Checkout-Routen, keine Zahlung.

## V12 · Mobiler Kartenanker und Repaint bei Rückkehr · 3. Dezember 2026

Lokaler Stand B2B auf `develop` ab `bbaa722`. `cat.min.js` v14 → v15, SHA-256 `6e683dbcb912c3b5d95cc4ea1ef3649e6bc59497b8d8fd5077b1f0148d35812d`.

Der alte Prüfpunkt lag bei 430 CSS-px im Spalt zwischen zwei jeweils 207 px breiten Karten. Ohne Kartenanker konnte eine neu aufgebaute Seite weder Artikel noch Abstand wiederherstellen. Der normale Infinite-Scroll-Schwellwert war bei der Rückkehr aktiv und konnte weitere Seiten anfordern. Im lokalen Vorher-Test mit dem bisherigen Bundle verfehlte WebKit die Karte auf Seite 2 um 1.096,125 px.

Das Theme ermittelt die sichtbaren Karten aus ihren Rechtecken unterhalb der fixierten Kopfzeile. Es speichert Artikel-ID, Quellseite, Abstand zur Viewport-Oberkante und die Zahl der angrenzenden Seiten im sichtbaren Ausschnitt. Bei einem Neuaufbau darf die bestehende Paginierung nur die noch benötigten Fragmente dieses Ausschnitts ergänzen. Ein fehlender Artikel startet keine automatische Seitensuche. Bei einem BFCache-Treffer bleibt das vorhandene Dokument erhalten. Nur wenn eine andere Viewportbreite den Artikel ganz aus dem Sichtfeld verschoben hat, richtet das Theme die Karte wieder aus.

Zum Schutz gegen das auf dem physischen iPhone beobachtete Weißbild bewegt sich die Seite kurz. Bei einer Verlaufsrückkehr ab gespeicherter Listenseite 2 bewegt sich das wiederhergestellte Dokument einmal um genau einen CSS-Pixel. Im nächsten Renderframe kehrt es zur selben Koordinate zurück. Der Ladeschwellwert ist dabei gesperrt. Eigene Eingabe beendet die Korrektur. Direktaufruf, Neuladen und Rückkehr zu Seite 1 bleiben ohne Impuls. Bei einem fehlgeschlagenen kalten Aufbau entfällt er ebenfalls. Die Ursache des iPhone-Renderingfehlers und die Schutzwirkung auf dem physischen Gerät sind weiterhin offen.

**Gezielte lokale Abnahme für B2B.** Eigene gerenderte Kartenfixture, Twig-Wrapper für Vollseite und Listenfragment, Kategorie-CSS und ausgelieferte JS-Bundles. Geprüft wurden 320, 360, 375, 390, 414, 430, 440, 768, 1.024 und 1.440 CSS-px, ein- und mehrspaltige Raster, zusätzlicher Kartenabstand, Listenquellseiten 1 bis 6, Kategorie, Suche, Filter, Sortierung, erneutes Vorwärts/Zurück, Drehung, verspätete Bilder, nachträglich um 39 px verschobener Listenanfang und entfallene Artikel. Die mobilen Größen verwenden Geräteprofile.

- Im Rastertest gab es 136 Rückkehrmessungen, je 34 in Chromium mit freigegebenem und gesperrtem BFCache sowie in Windows-WebKit und Linux-WPE ohne gespeichertes Dokument. In Chromium mit freigegebenem Cache meldeten 17 Rückkehrvorgänge tatsächlich `pageshow.persisted`. Der maximale Versatz der geöffneten Karte bei gleicher Geometrie betrug 0,875 CSS-px. Bei 430 px betrug die Abweichung im kalten Test maximal 0,875 px. Bei Drehung blieb die Karte im neuen Sichtfeld.
- Der Netzwerkvergleich umfasste 16 gepaarte Messungen bei 430 und 1.440 px auf den Listenseiten 2 und 6. Mit und ohne physische Pixelbewegung trafen dieselben Bild-URLs gleich oft und dieselben Listenfragmente beim lokalen Server ein. Null zusätzliche REST-/Suchservice-Abrufe während der Rückkehr im Rastertest. Bei BFCache null Listenfragmente. Beim Neuaufbau maximal 2 benötigte Folgefragmente pro Rückkehr.
- Der ergänzende Navigationstest umfasste 22 WebKit-Rückkehrvorgänge einschließlich Sortierbedienung und Wechsel in eine neue Kategorie. Die bestehende History-/SEO-Prüfung umfasste 21 Szenarien und 182 Einzelvergleiche.

**WebKitGTK-Langlauf.** Ein echter WebKitGTK-Browser lief im lokalen virtuellen Display mit 430 × 932 px. Vom sechsten Artikel an wurden 100 verschiedene Produkte nacheinander geöffnet. Einschließlich zusätzlicher Vorwärts-/Zurück-Wechsel kamen 111/111 Listen aus dem BFCache. Davon 100 mit einem reversiblen Impuls, übrige ohne. Maximaler Kartenversatz 0 CSS-px. Alle 222 Bildschirmstichproben auf Listen und Produktseiten enthielten sichtbaren Inhalt. Keine erfassten JavaScript-Fehler.

In einer getrennten Kontrollreihe blieben bei den letzten 20 Rückkehrvorgängen 48 Karten im Dokument. Der proportionale Prozessspeicher (PSS) der WebKit-Prozesse betrug dabei 324–340 MiB, nach 0/15/30 Sekunden Ruhe 340/329/315 MiB. Diese Werte betreffen den lokalen Linux-Port. Eine Aussage über einen möglichen Leak im Safari-Grafikprozess auf iOS lässt sich daraus nicht ableiten.

Ein erster WSL-Teststart hing und wurde beendet. Die abschließenden Linux-Läufe wurden vollständig wiederholt. Beim Bildvergleich führten unterschiedliche zuvor besuchte Listenseiten zu unterschiedlich warmen Browser-Caches. Die gepaarten Kontrollläufe verwenden daher denselben direkten Einstieg und warten auf das Ende der laufenden Übertragungen.

**Transfer und Wiederholung.** `resources/js/cat.js`, `resources/js/cat.min.js`, `resources/asset-versions.json`, `resources/asset-manifest.json`, Kategorie-Assetreferenz in `resources/views/PageDesign/PageDesign.twig`, `tests/list_history_navigation.cjs`, `tests/list_history_grid.cjs`, `tests/fixtures/list_history_card.html` sowie beide Release Notes und diese Transferliste. Rasterprüfung im jeweiligen Checkout mit `node tests/list_history_navigation.cjs chromium grid` und `node tests/list_history_navigation.cjs webkit grid`. Für den Kaltlauf `O46_HISTORY_COLD=1` setzen. Die Prüfung verwendet einen lokalen HTTP-Server und installierte Browser. Keine Produktivabnahme dieses Bundles.

### Erster sichtbarer Frame ohne BFCache · 3. Dezember 2026

Beim kalten Zurückgehen von einer PDP in einen nachgeladenen Listenabschnitt kann der erste sichtbare Frame den Footer zeigen. Im lokalen B2B-Vergleich auf `develop` (2e474b8, `cat.min.js` v15) übernahm der Browser zunächst die absolute Position aus der längeren Ursprungsliste. Das neu gelieferte Dokument begann mit Seite 2. Der bestehende Kartenanker stellte anschließend die richtige Karte wieder her.

Im lokalen Prototyp stellte ein Inline-Skript im Kopf nur bei einer Verlaufsnavigation mit gültigem Anker für die aktuelle paginierte Liste auf `history.scrollRestoration = "manual"` um. Direkt nach dem servergerenderten Raster richtete ein zweiter Eingriff die Zielkarte aus. Eine Variante setzte den Modus bereits beim Verlassen des betreffenden Listeneintrags und gab die native Wiederherstellung beim BFCache-Treffer wieder frei. Beide Varianten ließen Direktaufrufe und den bestehenden Repaint-Code unangetastet.

| Browser | Normale Übertragung, Ausgangsstand | Normale Übertragung, früher Eingriff | Gestaffeltes HTML, erster Paint | Gestaffeltes HTML, Karte ausgerichtet |
|---|---|---|---:|---:|
| Chromium | Footer | Zielkarte | 468 ms | 749 ms |
| WebKit | Footer | Zielkarte | 25 ms | 610 ms |

Die Zeiten laufen ab Navigationsbeginn. Bei vollständig angekommenem Raster zeigte die frühe Ausrichtung sofort die Zielkarte. Im gestaffelten Test malten beide Browser bereits den Listenanfang mit Testartikel 13, während die gespeicherte Karte 17 im DOM fehlte. Nach ihrer Ankunft verschob sich der sichtbare Ausschnitt. Auch das Umschalten beim Verlassen des Listeneintrags löste diesen Fall nicht. Ein früherer Listener kann die Abmessungen einer noch nicht gelieferten Karte nicht ermitteln.

Je Theme wurden 18 kalte Rückkehrvorgänge mit dem eigenen Kategoriebundle, den Twig-Listenwrappern, der gerenderten Kartenfixture und Browser-Filmaufnahmen verglichen. Getestet wurden der Ausgangsstand und beide Prototypen bei regulärer Antwort, verzögerter Skriptlieferung und 600 ms Pause im HTML vor der Zielkarte. Chromium lief in den langsamen Profilen mit sechsfacher CPU-Drosselung, 150 ms Latenz und 190 KiB/s Download. WebKit lief mit verzögerter lokaler Lieferung ohne CPU-Emulation. Die Einzelzeiten sind Messwerte der lokalen Geräteprofile, keine Produktiv-Ladezeiten.

In allen 18 Kaltläufen blieb der Endversatz unter einem CSS-Pixel. Der einmalige Repaint kehrte zur selben Position zurück. Auf dem geprüften Weg innerhalb von Seite 2 wurden keine Listenfragmente oder REST-/Suchservice-Aufrufe zur Wiederherstellung benötigt. Im nativen WebKitGTK-BFCache des beibehaltenen Stands ergaben 16/16 Rückkehrvorgänge 0 px Endversatz. Chromium bestätigte einen nativen Cachetreffer mit 0 px für den Ausgangsstand und einen weiteren für den Versuch mit Umstellung beim Verlassen.

**Entscheidung für B2B.** Der bestehende Theme-Code bleibt auf v15. Die untersuchten schlanken Eingriffe erfüllen die Anforderung einer sprungfreien ersten Darstellung bei unvollständigem HTML nicht zuverlässig. Die Einschränkung bleibt offen. Der gesonderte Weißbildbefund auf dem physischen iPhone bleibt ebenfalls offen.

## V11 · Scrollposition und Browser-Verlauf · 3. Dezember 2026

Lokaler Stand auf develop ab 9675ece, Kategoriebundle v13 → v14. Betroffen sind das Kategoriebundle, die zwei Kategorie-Twigs und die generierte Asset-Referenz in PageDesign. Der Regressionstest liegt in tests/list_history_navigation.cjs.

Der pauschale Reload bei einer BFCache-Rückkehr und der 1-Pixel-Scroll auf paginierten Listen entfallen. Bereits geladene Karten und Pager bleiben im nativen Cache. Bei einer Verdrängung richtet der Browser das neu gelieferte Dokument an der vorher sichtbaren Karte aus. Die per Tab auf 24 Einträge begrenzte Positionssicherung enthält Artikelkennung und Geometrie. Nur ein tatsächlich fehlender sichtbarer Seitenteil wird über die bestehende HTML-Paginierung ergänzt.

Lokaler Gastlauf mit 300 aufeinanderfolgenden Artikelzielen (6 bis 305). WebKitGTK stellte 300 von 300 Listen aus dem BFCache mit 0 px Abweichung wieder her. WebKit mit iPhone-15-Pro-Max-Profil und neu aufgebautem Dokument lag maximal 0,72 CSS-px daneben. Chromium und WebKit wurden auf Desktop und Mobil sowie mit Suche, Filter, Sortierung, nachgeladenen Karten und Vorwärtsnavigation geprüft. 21 bestehende SEO-Browserwege und 182 Head-Vergleiche bestanden.

Der produktiv vom Nutzer gemeldete weiße Bildschirm in Safari auf iOS 27.2.1 war lokal nicht reproduzierbar. Speicherwachstum trat auch beim alten Bundle auf. Ein Speicherleck und die Behebung des iOS-Renderingfehlers bleiben unbestätigt.

## V10 · WebKit und Übergabe des Hauptbilds an MagicZoomPlus · 3. Dezember 2026

Lokaler Vergleich auf `develop` ab `c902394`, Core **v60 → v61**. Gemessen wurden HTTP-Antworten am lokalen Server mit den Kappa-Originaldateien (Artikel 2352009). Die Zahlen bezeichnen Bildinhalt ohne Header pro Aufruf der Produktseite.

| Browser und Einstieg | Vorher | Nachher |
|---|---:|---:|
| Windows-WebKit 26.5, Full-JPG | 2 × 810.610 B | 1 × 810.610 B |
| Linux-WebKit 26.5 und Chromium, Full-AVIF | 1 × 149.367 B | 1 × 149.367 B |
| Linux-WebKit und Chromium, Core blockiert | 149.367 B AVIF + 810.610 B JPG | 1 × 149.367 B AVIF |
| Windows-WebKit, Core blockiert | 2 × 810.610 B JPG | 1 × 810.610 B JPG |

Die alte Übergabe löste das geladene `img` aus seinem `picture`. Das neue Template setzt das Bild vor der Quellzuweisung direkt in den Zoom-Link ein. Der bestehende Format-Test dekodiert einmal pro Dokument ein eingebettetes AVIF. Dies benötigt keinen HTTP-Aufruf. Das Bild startet sofort mit hoher Priorität. Im nächsten Renderframe erhält der Preload dieselbe noch ausgewählte URL. So lässt sich das Full-Bild auch beim ersten Öffnen der Galerie in WebKit wiederverwenden. Der native Ersatz bleibt für gesperrtes oder inkompatibles JavaScript im HTML.

**Gezielte lokale Prüfung.** iPhone-15-Pro-Max-Profil (430 × 932 und 932 × 430, DPR 3), Drehung in beide Richtungen, Wechsel auf 2.560 px sowie DPR 1 → 3 bei gleicher CSS-Breite. Kappa bleibt mit Full bei 1.800 × 1.600 Pixeln. Datensparen in Chromium verwendet hochkant Middle mit 560 × 498 Pixeln und 34.279 B. Auf identischem zwischengespeichertem HTML wählte das kleine DPR-1-Profil Middle. Private Seitenantwort und simulierter Servercache-Treffer wurden getrennt geprüft. Die produktive ShopBooster-Abnahme dieser Version und ein physisches iPhone stehen aus.

**Fehlerfälle und Interaktion.** Bei AVIF-404 erschien das Original derselben Stufe (Kappa-JPG und LA-Gear-PNG). Ohne JavaScript war das native Bild sichtbar. Auch beim gleichzeitigen Ausfall von Core und AVIF blieb das Original sichtbar. MagicZoomPlus startete nach erfolgreichem Bildladen und nach seinem Bereitschaftssignal. Langsame Auslieferung, Öffnen der Galerie, Bildwechsel und Schließen waren Teil der Messungen. B2B-Farbzoom auf PDP und Quickview verwendete die vorliegenden Variantendaten mit null neuen Serviceaufrufen.

**Dauerhafte Regression.** `node tests/article_photos.cjs` prüft Chromium, `node tests/article_photos.cjs --webkit-handoff` prüft den installierten WebKit-Port. Beide zählen die vom Server gelieferten Bilddateien und vergleichen die gewählte Quelle mit dem Initial-Preload. Verifiziert auf dem Windows-WebKit ohne AVIF-Decoder und auf dem AVIF-fähigen Linux-WebKit. Ein erster WebKit-Dialogversuch löste den Bildwechsel während des Öffnens aus und erreichte das Zeitlimit. Nach dem Öffnen funktionierten Miniaturauswahl und Schließen per Touch.

## V09 · Gerätepixeldichte, Verbindungsqualität und native Ersatzbilder · 3. Dezember 2026

Lokaler Vergleich auf `develop` ab `41861fd`. Die untere 480-px-Grenze der PDP entfällt. Karten können bei entsprechend großer eingepasster Bildfläche Full wählen. Bei Datensparwunsch oder gemeldeter langsamer Verbindung bleibt die Kartenliste sparsamer. Das Hauptbild wird direkt in der benötigten Stufe geladen. JPG-/PNG-Originale sind auch bei blockiertem oder inkompatiblem JavaScript im HTML verfügbar. Core-Asset `v60`.

B2B-Farbmatrix und Quickview folgen den eigenen Galeriepfaden. Der produktive Ausgangsstand in Pluginset 427 lieferte auf dem iPhone-Profil hochkant Middle und quer Full. Gerätevergleich, Screenshots, langsame Verbindungen, Fallbacks und Prüfgrenzen stehen im [Messbericht für B2B](Artikelbildqualitaet-2026-12-03.html).

## V08 · Produktkarten und AVIF-Fehler · 2. Dezember 2026

### Befund aus Pluginset 427

Die öffentliche Liste und die private Suche lieferten für alle zwölf geprüften Karten das Preview-Markup der gemeinsamen Teilvorlage `CategoryListItem.twig`. Bei der Kappa-Karte 2352009 fehlten Middle-Kandidat, `sizes` und `data-eg-card-photo`. Der bisherige Fehlerhandler verlangte genau dieses Attribut. Der Browser blieb beim defekten AVIF, obwohl das Original im IMG-Element stand.

Die Listenprojektion enthielt `images.all.urlPreview`, Pfad, Position und Abmessungen. Ein archiviertes natives Listenergebnis (2351456) bestätigt diese Datenform ohne `urlMiddle`. Die frühere Twig-Weiche schaltete die responsive Teilvorlage nur für einen exakt passenden absoluten CDN-URL-Text frei. Der alte Code konnte bei passender URL Middle aus Preview ableiten. Die im Kappa-HTML bereits ausgegebene HTTPS-URL passt lokal auf den alten Ausdruck. Der damalige Twig-Eingangswert und der serverseitig kompilierte Stand sind nicht archiviert. Das fehlende Feld allein erklärt den produktiven Zweig daher nicht.

### Übertragung

- `resources/views/ResultFields/ListItem.fields.json` ergänzt ausschließlich `images.all.urlMiddle` im bestehenden Listenergebnis.
- `resources/views/Category/Item/Partials/CategoryListItem.twig` und `resources/views/Item/Partials/CrossSelling.twig` erkennen Artikelbilder an der gelieferten Bildstufe, dem Plenty-Speicherpfad oder dem Artikelbildpfad. `ResponsiveCardPhoto.twig` bevorzugt die gelieferte Middle-URL. Fehlt sie in älteren Ergebnissen, kann die Teilvorlage die benachbarte Stufe bei einem erkennbaren Plenty-Bildpfad ableiten. Signierte URLs werden nicht umgeschrieben.
- `resources/views/Category/Item/CategoryItem.twig` und `resources/views/Category/Content/CategoryContent.twig` überlassen die Auswahl des Kartenbilds dem Browser. Ein vorgezogener Preview-Abruf würde diese Auswahl umgehen.
- `resources/views/PageDesign/PageDesign.twig` behandelt Bildfehler auch im aufgezeichneten Preview-Markup. Das Entfernen der AVIF-Quelle erhält die Größenwahl des Originalbilds. Ohne JavaScript verwendet die Karte direkt die responsiven Originale.
- `tests/article_photos.cjs`, `tests/card_image_loading.php` und `tests/fixtures/ResponsiveCardCases.php` gehören zusammen. Der Test verwendet PHP mit Twig sowie Playwright/Chrome. Über `O46_PHP` und `O46_TWIG_AUTOLOAD` können der lokale PHP-Interpreter und der Twig-Autoloader angegeben werden.

### Lokale Abnahme

88 gezielte Kartenfälle und 14 bestehende Bildfälle pro Theme. Die Kartenfälle rendern Kategorie, Suche, Startseitenkarten, LiveShopping, Empfehlungen und Infinite-Scroll-Fragment mit den Theme-Templates. Sie prüfen fünf Fensterbreiten und DPR 1, 2 und 3, die unveränderte explizite Middle-URL sowie ältere Daten ohne diese Stufe. Bei regulärer Auslieferung ergab sich genau ein GET pro Karte. Fehlversuche umfassten HTTP 404/500, unlesbare Daten und einen abgeschnittenen AVIF-Container. Bei einem ebenfalls defekten Original endete der Ablauf nach zwei Versuchen. Die Prüfläufe kamen ohne weitere REST- oder Suchanfrage aus.

## V07 · Responsive Produktbilder · 2. Dezember 2026

Auf beiden develop-Arbeitsständen wird die eingepasste Bildbreite der Artikelkarte gemessen. Der Browser wählt Preview oder Middle anhand der Pixeldichte. Weiter unten liegende Karten behalten den vorhandenen Lazy-Observer. Die ersten Karten werden beim Layout aktiviert. Ein fester Preview-Preload entfällt für diese Bilder. Ohne JavaScript stehen native Bildquellen zur Verfügung.

Die PDP verwendet Middle auf Flächen unter 480 CSS-px Breite. Darüber entscheidet die benötigte Langkante aus Fläche, Motivproportion und DPR. Bis 616 benötigte Bildpixel bleibt es bei Middle, danach kann das vorhandene Full die Hauptquelle übernehmen. Ursprungsbilder bis 560 px bleiben bei Middle. Preload, Galerie und Varianten verwenden dieselbe Auswahl. Der Zoomdialog behält SecondPreview als Miniaturquelle. Die vier PlentyONE-Stufen werden weiterverwendet.

## V06 · Artikelgalerie und Livesuche · 2. Dezember 2026

Lokal in beiden Develop-Arbeitsständen umgesetzt, ausgehend von B2C `685c008` und B2B `c2e3029`. Die Bildstufen bleiben bei 300, 200 und 560 px sowie 1800 × 1600 px für Full. PDP und Preload verwenden Middle, beide Vorschaureihen und die Livesuche SecondPreview. MagicZoomPlus lädt Full bei Interaktion. Der geschlossene und der geöffnete Zustand verwenden dieselbe native Instanz. Beim Schließen übernimmt die PDP das im Dialog gewählte Foto.

Die Bildlogik erkennt die beiden geprüften CDN-Pfade. Bei einem fehlenden Derivat können noch ungeprüfte Fotos derselben Galeriestufe auf ihr Original wechseln. Bereits erfolgreich dekodierte AVIFs bleiben verwendbar. Die Livesuche behält die genaue ursprüngliche Antwort-URL als Fallback. PDP und Quickview nutzen die native Formatauswahl des Browsers mit einem lokalen Datenbild. Der Preload folgt auch bei einem Lade- oder Dekodierfehler des Hauptbilds dem gewählten Original. Für die Formatwahl entstehen keine zusätzlichen HTTP-Prüfabrufe, REST-, Such- oder Datenbankabfragen.

B2B verwendet den vorhandenen Matrix-Cache für den Farbzoom. In der Quickview fordert die verborgene Vorschauleiste beim Farbwechsel keine eigenen Bilder an. Die Suche, die Core- und Artikel-Bundles, die PDP-Twig-Ausgabe und der kritische Galeriestil gehören in beiden Themes zusammen. B2B enthält zusätzlich das Matrix-Bundle. Karten, Merkliste und Warenkorb behalten ihre Bildlogik.

## Lokale Nachprüfung vom 1. Dezember 2026

Ausgangspunkt ist der nativ geprüfte B2B-Commit `8a847a0` auf Pluginset 427. Die folgenden Werte stammen aus lokalen Tests mit den B2B-Templates, den Ceres-Komponenten und kontrollierten IO-Antworten.

| Bereich | Ursache und Ergebnis |
|---|---|
| Merkliste | Ceres registriert seinen IO-Listener auf der beim Start verwendeten jQuery-Instanz. Eine später geladene zweite Instanz übernimmt die Ajax-Ereignishandler nicht. Der Kontrolllauf mit zwei Instanzen ließ den Kaufbutton für 1449777 nach dem zweiten Stück stehen. Direkte und verknüpfte Merklisten verwenden jetzt die Ceres-Instanz. Das Mengenfeld summiert bestätigte Positionsmengen derselben Variante, wie die Händlermatrix. Das ist auch beim Verringern nötig, weil Ceres die Positionsmenge bereits vor der PUT-Antwort ändert. Erst die bestätigte Antwort gibt die Karte wieder frei. Der Browser erfasste für Hinzufügen und Verringern zusammen genau einen POST und einen PUT. |
| Französischer Newsletter | Der archivierte französische Shop-HTML-Stand zeigt die Inhaltskategorie „Bulletin“, den Frontendtyp `category` und die Sprachroute `/fr/content/Bulletin/`. Der bisherige Twig-Zweig verlangte gleichzeitig `tpl.category.content` und einen vollständigen Sprachpfad. Ein lokal vorliegender französischer Pfad `/content/Bulletin/` fiel durch, während `/content/newsletter/` bereits dem deutschen Eintrag entsprach. Die Prüfung deckt beide Pfadformen sowie die von IO aufgelöste französische Kategorie-URL ab. Head verwendet denselben bereits gelesenen Routenwert. Der interne PHP-Anfragewert des nativen Aufrufs vom 1. Dezember ist im HTML nicht protokolliert. Ohne Filterdaten blieb der Browser bei null Skriptabrufen. |
| Sprachdialog im Warenkorb | Das Checkout-Stylesheet gab dem Sprachwidget unter den fünf Zeilen 2 rem Außenabstand. Bei 1440 × 900 entsprach das 30 px unnötigem Überlauf. Mit `checkout.min.css?v=5` beträgt der Überlauf bei 1440 × 900 und 390 × 844 jeweils 0 px. Bei 680 × 320 lassen sich 129 px bis zur fünften Sprache scrollen. |

### Kategorie „Alle Artikel“

Verbindliche Performance-Entscheidung vom 1. Dezember 2026 für B2B `develop`. Je gerenderter ShopBuilder-Kategorieliste ist genau ein regulärer Suchservice-Aufruf vorgesehen. Die gewöhnliche Seite bündelt Artikel und Facetten, das Infinite-Scroll-Fragment fordert nur Artikel an. Für die letzte Seite sind zusätzliche ID-, COUNT-, REST- oder Hintergrundabfragen und separat gespeicherte oder gecachte Grenzen ausgeschlossen.

Die nummerierte Navigation verwendet die gruppierte Trefferschätzung und die zwölf regulären Karten. Eine volle Seite erlaubt das Weiterblättern auch jenseits der Schätzung. Eine kürzere, befüllte Seite belegt das Ende. Eine leere Folgeseite beendet den Abruf und erhält Basis-Canonical und NOINDEX unter Beibehaltung strengerer Robots-Vorgaben. Ein überzähliger letzter Link ist akzeptiert. Maßgeblich sind die im jeweiligen Sprach-, Kunden-, Preis-, Sortier- und Bestandskontext tatsächlich gelieferten Treffer.

Lokaler Vorher-/Nachher-Vergleich am Listen-Einstiegspunkt mit kontrolliertem Suchservice, 2.580 geschätzten und 2.563 verfügbaren Treffern. Die Zahlen gelten je einzeln gerenderter Liste.

| Seite | Artikel | Reguläre Aufrufe vorher → nachher | Grenzabfragen vorher → nachher |
|---|---:|---:|---:|
| 1, 2, 10, 50, 100, jeweils | 12 | 1 → 1 | 1 → 0 |
| 213 | 12 | 1 → 1 | 1 → 0 |
| 214 | 7 | 1 → 1 | 0 → 0 |
| 215 | 0 | 1 → 1 | 1 → 0 |

Bei einer Schätzung von 300 für 1.200 Treffer sank die Zahl der Zusatzabfragen auf Seite 1 von zwei auf null. Auf einer vollen letzten Seite mit exakt zwölf Artikeln kann „Weiter“ einmal auf eine leere Seite führen. In den lokalen Filter-, Sortier- und Fragmentfällen blieb ebenfalls jeweils nur der reguläre Aufruf. Produktive Laufzeiten und ShopBooster-Trefferquoten wurden nicht gemessen.

Gezielte lokale Nachprüfung auf B2B `develop` bei `8a847a0` mit den bereits vorhandenen Arbeitsbaumänderungen. Twig 2.16.1 und 3.30.0 bestanden jeweils 680 SEO- und Paginierungsfälle sowie 133 Facettenfälle. Chrome bestand 21 Browserverläufe mit 182 Vergleichen der Head-Daten. Darunter war eine volle letzte Seite mit leerem Folgefragment, 24 lückenlosen Artikel-IDs über zwei Seiten und funktionierender Zurück-/Vorwärtsnavigation. Der PlentyONE-stable7-Prüfer bestand mit 18 produktiven PHP-Dateien und neun Kontrollfällen. Der Asset-Abgleich im Prüfmodus meldete null abweichende Dateien.

### Gezielte lokale Tests der vorangegangenen Korrekturrunde

| Prüfung | Ergebnis |
|---|---|
| Twig 2.16.1 und 3.30.0 | Je 180 produktive Templates geparst und 38 von 38 Renderfällen mit der Referenz verglichen. |
| Seitenspezifische Assets | Je Engine 110 von 110 Fällen und 1.465 Assertions bestanden, einschließlich der zehn Startseitenfälle. |
| Paginierung und SEO | Je Engine 678 von 678 Fällen bestanden. Lokaler Chrome prüfte bei 20 Browserfällen 177 Vergleiche der Head-Daten für Navigation und History. |
| Facetten | Je Engine 27 Routenfälle in den fünf Shopsprachen. Im Browser null Abrufe ohne Widget, je ein Abruf in den vier Szenarien mit Filterdaten. |
| Merkliste und Warenkorbdialog | Vier Ceres-Merklistenszenarien, die serverseitige Verfügbarkeitsprüfung und drei Dialoggrößen bestanden. |
| Auslieferungsdateien und PHP | Der Asset-Check meldete identische Build-Ergebnisse. 25 Versionsprüfungen, 18 produktive PHP-Dateien und neun PlentyONE-stable7-Kontrollfälle bestanden. |

## Lokaler B2C-Abgleich vom 30. November 2026

Referenz ist B2C `develop` bei `2d998ed1` mit der lokalen Preisfacettenkorrektur. Der B2B-Ausgangspunkt ist `ce322286`. Der Abgleich umfasst die Arbeitsdateien beider Themes, Commitfolgen, beide Changelog-Sprachen, die bisherigen Transferlisten sowie Build- und Testinventare. Die vollständige Übersicht mit Referenzcommit, Pfad, Ausgangsbefund, Änderung, Test und Einschränkung liegt als übernahmefertiger Nachtrag **hier im B2B-Repository**. [Vollständige Transfermatrix und B2C-Nachtrag](B2C-Transferlisten-Nachtrag.md)

| Übertrag | Ergebnis auf B2B develop |
|---|---|
| Header und Merkliste | Rotes 35-px-Herz mit identischen Koordinaten vor und nach der Änderung. Bis 1100 px breite Merklistenansicht mit einer H1, Varianteninformationen, Mengenwahl, Händlerstaffel, vergleichbarer UVP und Toast nach erfolgreichem Ceres-Kauf. |
| Warenkorb, Gutschein und Zahlungsartenlogos | Optionales 50/50-Raster mit zweimal maximal 750 px und 16 px Abstand. Native Gutscheineingabe unterstützt alle fünf Sprachen. CSS begrenzt das native Logo auf 40 px. |
| Suche und Kategorien | Zwölf Suchartikel je Seite in DE, EN, FR, IT und ES. Die frühere Prüfung der Folgeseite wurde durch die oben dokumentierte Entscheidung abgelöst. |
| Taglisten und Facetten | Beschriftete Kaufaktionen, Produkt- und Quickview-Links mit aktiver Währung. Bei 50 Karten sinken OneSize-Übersetzungen und Herstellerpfad-Aufrufe jeweils von 50 auf einen. Login-/Newsletter-Inhalte ohne Filter sparen einen Skriptabruf. |
| Build und Abnahme | `main.min.css` v46, `checkout.min.css` v4 und `core.min.js` v56. Ergebnisse beziehen sich auf lokale Fixtures. Die frühere native Abnahme weiter unten bezieht sich auf den vorher bereitgestellten Stand. |

**ShopBuilder.** Für das neue Raster im vorhandenen 50/50-Warenkorbgrid die zusätzliche CSS-Klasse `o46-basket-layout` eintragen. Das Code-Widget mit dem Reservierungshinweis muss unmittelbar davor stehen. Es wurden weder gespeicherte Inhalte bearbeitet noch Gutscheinwidgets hinzugefügt.

### Lokale Vorher-/Nachher-Bilder

| Oberfläche | Desktop | Mobil |
|---|---|---|
| Header und gefüllte Merkliste | [Vorher](transfer-ui/merkliste-desktop-vorher.png) · [Nachher](transfer-ui/merkliste-desktop-nachher.png) | [Vorher](transfer-ui/merkliste-mobil-vorher.png) · [Nachher](transfer-ui/merkliste-mobil-nachher.png) |
| Leere Merkliste | [Vorher](transfer-ui/merkliste-desktop-vorher-leer.png) · [Nachher](transfer-ui/merkliste-desktop-nachher-leer.png) | [Vorher](transfer-ui/merkliste-mobil-vorher-leer.png) · [Nachher](transfer-ui/merkliste-mobil-nachher-leer.png) |
| Warenkorb, Gutschein und Musterlogo | [Vorher](transfer-ui/warenkorb-desktop-vorher.png) · [Nachher](transfer-ui/warenkorb-desktop-nachher.png) · [Geöffnet](transfer-ui/warenkorb-desktop-nachher-gutschein.png) | [Vorher](transfer-ui/warenkorb-mobil-vorher.png) · [Nachher](transfer-ui/warenkorb-mobil-nachher.png) · [Geöffnet](transfer-ui/warenkorb-mobil-nachher-gutschein.png) |
| Tag-/Aktionskarten | [Vorher](transfer-ui/tagliste-desktop-vorher.png) · [Nachher](transfer-ui/tagliste-desktop-nachher.png) | [Vorher](transfer-ui/tagliste-mobil-vorher.png) · [Nachher](transfer-ui/tagliste-mobil-nachher.png) |

Die Seitennavigation ist als Ausschnitt bei 720 px dokumentiert. [Suche vorher](transfer-ui/suche-seitennavigation-vorher.png) · [Suche nachher](transfer-ui/suche-seitennavigation-nachher.png) · [Kategorie vorher](transfer-ui/kategorie-seitennavigation-vorher.png) · [Kategorie nachher](transfer-ui/kategorie-seitennavigation-nachher.png) · [Geometriemessungen](transfer-ui/messwerte.json)

### Testinventar für diesen Transfer

Der abschließende Lauf bestand mit 838 Suchprüfungen, 669 SEO-Fällen je Twig-Version, 20 Browser-Historienszenarien mit 177 Head-Vergleichen und je 128 Karten-/Empfehlungs-/Taglistenvergleichen. Hinzu kamen die vier direkten Taglisten-A/B-Vergleiche je Engine, 14 Facettenrouten je Engine und fünf Ladetests im Browser. Der lokale Merklisten-Override bestand 10/10 Darstellungsfälle und acht SSR-/Hydrationsfälle. Der gezielte Asset-Versionierungstest bestand 25 Prüfungen, der PlentyONE-Kompatibilitätstest 18 produktive PHP-Dateien und neun Kontrollfälle. Der abschließende Asset-Abgleich meldete null Abweichungen. `git diff --check` war ohne Befund.

- `tests/search_index.php`, `tests/seo_pagination.php` und `tests/seo_scroll_history.cjs` prüfen Suchkontexte, Daten der nächsten Kategorieseite sowie Navigation und SEO im Browser. Die optionale Vergleichssuite gegen eine ältere SEO-Implementierung war nicht Teil des gezielten Laufs.
- `tests/wishlist_ceres.cjs`, `tests/wish_list_template.cjs` und `tests/wish_list_layout.php` prüfen die native Ceres-Komponente, Sitzungsdaten als Fixture, SSR, Mengen, Staffelpreis, Kaufweg und Kaufbestätigung.
- `tests/card_attributes.php` vergleicht zusätzlich die vier alten Taglisten-Aufrufer mit den neuen. Für die Zählung den Verzeichnisnamen mit den vier Twig-Dateien aus `ce322286` als viertes Argument hinter dem Baseline-Argument `-` übergeben. `O46_TAG_PREVIEW_DIR` exportiert die Karten für die Screenshots.
- `tests/facet_delivery.php` rendert die Routen-Fixture. `npm run test:facet-delivery -- <Fixture-JSON> <Ergebnis-JSON>` misst anschließend die Anfragen.
- `tests/cross-browser/render.php` rendert die Theme- und Gutschein-Fixtures. `npm run test:transfer-ui -- <Ceres-Verzeichnis> <Render-JSON> <lokales Katalogbild-Verzeichnis> <Ausgabeverzeichnis> ce322286` erzeugt die Oberflächenbelege mit einem lokalen Chromium-Browser. Ein Verkäuferkonto oder Shopzugang ist dafür nicht erforderlich.

## Native B2B-Abnahme vom 30. November 2026

Der geöffnete Händler-Shop lieferte **Pluginset 427 „Outlet46de - B2B_dev“ im Vorschaumodus**. Die Erstabnahme bezog sich auf `5641815`. Bei der gezielten Nachabnahme zu `ce32228` wurden Facetten v3, Matrix v14 und Artikel v30 auf 427 geladen. [Prüfbericht einschließlich Nachabnahme](native-abnahme-427/Pruefbericht.md) · [Messwerte der Erstabnahme](native-abnahme-427/Messungen.json) · [Screenshots der Erstabnahme](native-abnahme-427/Bilduebersicht.jpg)

| Transferbereich | Nachweis in B2B 427 | Offener Punkt |
|---|---|---|
| Händler-Matrix, B01–B03 | Bei 1449777 stimmten Matrix und Warenkorb mit 2 × 117,65 EUR = 235,30 EUR netto überein. Bei zwei Stück im Warenkorb war die weitere Auswahl auf PDP und Quickview gesperrt. Nach Verringerung auf ein Stück war auf beiden wieder ein Stück verfügbar. | Ein echter Staffelwechsel und eine zweite Händlerpreisgruppe bleiben außerhalb dieser Nachabnahme. |
| Kauf, Header und Checkout-Widgets, u. a. T02 und T38 | Kategorie, Startseitenlisten, Suche, PDP, Empfehlung, Merkliste und angehängte Karten führten zu bestätigten Warenkorbpositionen. Die EUR-Anzeige nutzt den festen Nettogrenzwert 199 mit `itemSumNet`. Bei 7,45 EUR fehlen 191,55 EUR. Bei 242,74 EUR zeigt auch die Kasse in allen fünf Sprachen Erfolg. Menge, Gewichte, Ersparnis und Header aktualisierten sich. In CHF blieb der EUR-Meter verborgen. | Exakte Centgrenzen, ungültige Gewichte und Bundle-Sonderfälle lokal. Endgültige Bestellvalidierung ohne Bestellabschluss offen. |
| Startseiten- und Warenkorb-LiveShopping | Nach der ShopBuilder-Umstellung auf 427 ein gemeinsames Grid für die IDs 7–10. Vier Karten am Desktop, zwei je Mobilreihe. Merken, Entfernen, Quickview, Matrixkauf und alle fünf Warenkorbanzeigen bestätigt. | Alle vier Angebote waren aktiv. Die Zentrierung bei weniger Angeboten ist lokal geprüft. |
| Gast- und Kontomerkliste | Farbpicker, Kauf, Reload, Zweitab-Abgleich, direktes Entfernen einer Farbe und Sammelentfernung beider Farben bestätigt. Nach Logout und Wiederanmeldung blieben die Gastlöschung und der neue Gastartikel korrekt zugeordnet. Die Nachabnahme zeigte auf Desktop und Mobil jeweils genau eine sichtbare ShopBuilder-H1. | Ein Testkonto. Konto- und Cachetrennung gegenüber einem zweiten Konto offen. |
| Facetten, Suche, Navigation, u. a. T04, T14, T34 und T37 | Facetten v3 übernahm 3–20 EUR mit 1.131 Treffern und mit OneSize 225. Einseitige Grenzen, Entfernen, Sortierung, Seitenwechsel, Infinite Scroll und Browserhistorie bestanden. Die Größengruppe behielt beim Wiederöffnen ihre 198 Checkboxen. | Die native Ressourcenansicht zählt unterschiedliche URLs. Die exakte Anzahl wiederholter Abrufe derselben URL ist lokal geprüft. |
| SEO, Tracking, Assets und Cache, u. a. T03, T05, T06, T09, T15, T21 und K01 | Metadaten und Product/Offer im Browser-DOM geprüft. Produkt-ID-Push auf der PDP bestätigt. Alle drei Manifest-CSS-Dateien stimmen bytegenau. Acht weitere JS-Pfade hatten die erwartete Version. | JS-Hashes, öffentliche ShopBooster-Antworten, externe Trackingaktivierung und Servermesswerte offen. Die Vorschau liefert dafür keinen öffentlichen Betriebsnachweis. |

## Entscheidung vom 30. November 2026

**Lokal in B2B develop umgesetzt und geprüft.** Der bisherige Warenkorb benötigte vier einzelne Code-Widgets. Das Händler-Theme verwendet jetzt seinen vorhandenen Listenrenderer auch für die Angebots-IDs 7 bis 10. Die Startseite verwendet weiterhin die IDs 1 bis 6 und priorisiert ihr erstes Produktbild. Bei den Warenkorbangeboten bleiben alle Produktbilder und Herstellerlogos im Lazy Loading. Dieser Eintrag führt die bisher im B2C-Repository gepflegte Transferliste für diesen Transfer auf Händlerseite fort.

| Übernommener Teil | Umsetzung im B2B-Theme |
| --- | --- |
| ID-Liste und Zeitprüfung | `LiveShoppingGrid.twig` holt jede angeforderte gültige ID einmal, prüft die Angebote gegen einen gemeinsamen Zeitstempel und erhält die Reihenfolge. Fehlende und abgelaufene Angebote erzeugen keine Kartenspalte. `LiveShoppingItem.twig` bleibt für Einzelwidgets verfügbar. |
| Raster | `CategoryGridOnly.twig` nutzt die B2B-Produktkarte und den vorhandenen Attribut-Batch. Checkout-CSS v3 gestaltet ausschließlich das neue Angebotsraster. Vier Karten passen auf breiten Bildschirmen nebeneinander, zwei auf Mobilgeräten. Unvollständige Reihen sind mittig ausgerichtet. UVP und Händlerpreis können innerhalb der Karte umbrechen. |
| Händlerfunktionen | Nettopreise und UVP kommen aus den bestehenden Preisfeldern, Staffelpreise, Verkäuflichkeit und Mengenregeln aus der vorhandenen Matrix. Ein bestätigter IO-Schreibvorgang aktualisiert über Ceres die Positionen und die bereits vorhandenen Gewichts-, Ersparnis- und Mindestbestellwertanzeigen. |

## Lokaler Funktionsnachweis

- Mit Twig 2.16.1 und 3.30.0 bestanden **je 135 Startseitenvergleiche, 175 Warenkorbvergleiche, vier Eingabeprüfungen, ein zusätzlicher Händlerpreisvergleich und zwei Prüfungen der Fehlerweitergabe**. Für den Warenkorb wurden DE, EN, FR, IT und ES mit EUR, USD, CHF, AED und HKD kombiniert. Vier aktive Angebote, Lücken an verschiedenen Positionen, ein bis drei aktive sowie komplett abgelaufene oder fehlende Angebote waren abgedeckt.
- Die Kartenausgabe der Einzeltemplates und des Warenkorbrasters war nach Normalisierung von Zwischenraum identisch. Auch ein abweichender vom Dienst gelieferter Händlerpreis von 12,50 EUR erschien auf allen vier Karten. Die Zuordnung realer Kunden zu Preisgruppen durch PlentyONE wurde lokal simuliert. Die 60 vorhandenen Prüfungen der Variationspreisverarbeitung bestanden.
- Chrome prüfte zwölf Kombinationen aus 390, 820 und 1440 px und je einem, zwei, drei oder vier Angeboten. Alle Reihen waren zentriert, behielten ihre Kartenbreite und ließen beide Preisangaben innerhalb der Karte. Eine erste lokale Aufnahme zeigte eine abgeschnittene UVP im mobilen Zweispaltenraster. Der Preisumbruch ist dafür im finalen Browserlauf geprüft.
- Der lokale Vergleich verwendete in beiden Fällen die kompilierten Ceres-Komponenten, die produktiven B2B-Bundles und abgefangene IO-Antworten. Über das Kartenherz ließ sich Variante 100080 merken und wieder entfernen. Die Quickview öffnete die Händlermatrix. Eine als unverkäuflich gemeldete Variante blieb gesperrt. Bei der kaufbaren Variante wurde eine Eingabe von drei Stück auf zwei begrenzt. Der Stückpreis wechselte von 17 € auf den Staffelpreis von 16 € netto.
- Ein Batch-POST fügte die ausgewählte Variante 100071 mit Menge zwei hinzu. Die Positionen betrugen 170 € und 32 €, der Warenwert stieg von 170 € auf 202 € netto. Damit wechselte der 199-€-Mindestbestellwert von 29 € Restbetrag auf erreicht. Positionsgewichte waren 1,00 und 0,70 kg, Gesamtgewicht 1,70 kg, Positions-UVP des Neuzugangs 74 € und Gesamtersparnis 52 €. Der Header zeigte drei Stück und die im Test gelieferten 240,38 € aus dem Feld `itemSum`. Die Quickview schloss sich und der Warenkorb blieb geöffnet.

## Aufwand bei vier aktiven Angeboten

Die Serveraufrufe wurden beim Rendern der B2B-Twig-Templates mit expliziten Dienstdaten gezählt. HTML-Größen sind unkomprimiert, in DE und EUR. Die Widget-Hüllen sind lokal nachgebildet.

| Messwert | Vier Einzelwidgets | Gemeinsames Grid |
| --- | ---: | ---: |
| Übersetzungsaufrufe | 28 | 5 |
| Währungsgetter | 4 | 1 |
| Währungsaufbereitung hinter dem Getter im Test | 1 | 1 |
| LiveShopping-Serviceaufrufe | 4 | 4 |
| Attribut-Serviceaufrufe | 4 einzelne | 1 Sammelaufruf mit 4 Suchfabriken |
| Auflösungen des Herstellerlogo-Pfads | 4 | 1 |
| HTML der Templates | 12.460 Byte | 12.483 Byte |
| HTML einschließlich lokaler Widget-Hüllen | 12.842 Byte | 12.553 Byte |
| Kartenbilder vor dem Scrollen | 0 | 0 |
| Bilder beim Einblenden | 5 | 5 |
| Gezählt über den lokalen Bedienablauf | 17 Requests | 17 Requests |

Im Requestvergleich wurden vier Theme-Skripte, vier Produktbilder, ein gemeinsames Herstellerlogo sowie acht Aufrufe für Merklistenschreiben, Sitzungsabgleich, Quickview, Variantenbatch, Bestandsabgleich im Korb und Warenkorbschreiben gezählt. Der Vergleich erfasst diese Ressourcen ab dem Theme-Start. Das Testdokument, Stylesheets und Schriften gehören nicht zu dieser Summe. Die Messung erlaubt keine Aussage über die Laufzeit der produktiven Datenbank.

## Lokale Screenshots

Die Aufnahmen zeigen die gerenderten B2B-Karten mit lokal gespeicherten B2B-Katalogbildern und Titeln. Preise, Bestände und Merkliste sind Testdaten. Tablet und Mobil wurden mit Chrome-Fensterbreiten emuliert.

[Desktop, vier Angebote](warenkorb-liveshopping/Desktop-vier.png) · [Desktop, ein Angebot](warenkorb-liveshopping/Desktop-eins.png) · [Tablet, drei Angebote](warenkorb-liveshopping/Tablet-drei.png) · [Mobil, drei Angebote](warenkorb-liveshopping/Mobil-drei.png) · [Mobil, zwei Angebote](warenkorb-liveshopping/Mobil-zwei.png)

## ShopBuilder

**Startseite**

```twig
{% include "GuardiansBasicB2B::Category.Item.Partials.LiveShoppingGrid" %}
```

**Warenkorb, ein vollbreites Code-Widget für die vier bisherigen Einzelwidgets**

```twig
{% include "GuardiansBasicB2B::Category.Item.Partials.LiveShoppingGrid" with {
    'liveShoppingIds': [7, 8, 9, 10],
    'prioritizeFirstCardImage': false
} %}
```

Der lokale Asset-Abgleich und `git diff --check` bestanden. Beim ersten Twig-Bericht war das temporäre Ausgabeverzeichnis eines vorherigen Prozesses abgelaufen. Beide Twig-Versionen schlossen im B2B-Testcache erfolgreich ab. Kein nativer B2B-Aufruf, kein ShopBuilder-Eingriff und keine Bereitstellung durch Codex.
