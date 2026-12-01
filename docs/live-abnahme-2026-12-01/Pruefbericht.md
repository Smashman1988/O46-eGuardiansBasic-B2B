# Produktive Abschlussabnahme · Outlet46 · 1. Dezember 2026

**Gesamtentscheidung · FREIGABE MIT EINSCHRÄNKUNGEN.** Beide öffentlichen Shops liefern die erwarteten Theme-Dateien aus. Die Einschränkungen bei den Kaufwegen und den Preisberechtigungen stehen beim jeweiligen Shop. Der laufende Cacheaufbau ist kein Freigabehindernis.

Ein einzelner Chrome-Testworker prüfte zuerst www.outlet46.de und danach b2b.outlet46.de bei 1440 × 900 CSS-Pixeln. Alle Sitzungen waren eigens angelegte Gäste ohne Vorschauparameter. Für die Kundentrennung blieben die Daten von Gast A erhalten, während ein zweiter Browserkontext Gast B darstellte. Lokale Referenzen waren B2C `685c008` und B2B `df43c2b` auf `develop`. Öffentlich prüfbar sind die ausgelieferten Bytes und das Shopverhalten. Eine serverseitige Git-ID wurde nicht ermittelt.

**Leseschlüssel für die Messwerte.** TTFB ist die Zeit vom Navigationsbeginn bis zum ersten Antwortbyte in Chrome. HTML ist die dekomprimierte Dokumentgröße. LCP und CLS wurden bis etwa eine Sekunde nach dem Ladeereignis erfasst, bei maximal acht Sekunden Wartezeit auf dieses Ereignis. Die Stichprobe enthält die erste Messung pro Seitentyp sowie bei Merkliste, Warenkorb und Kasseneinstieg den funktionalen Gastzustand. Sie liefert keine Belastungskennlinie oder Cache-Trefferquote.

¹ Anzahl der von Chrome als lokal bedient gemeldeten Ressourcen. ² Unbehandelte JavaScript-Ausnahmen / fehlgeschlagene Netzwerkabrufe / HTTP-Antworten ab 400. Ein `Miss from cloudfront` gilt für die betreffende Dokumentantwort am CDN. `X-Plenty-Cache: hit` kann gleichzeitig einen Treffer im Shop melden. `must-revalidate, no-store, private` wird als private Antwort ausgewiesen. Bei fehlendem Plenty-Header bleibt der interne ShopBooster-Status unbekannt. Die Messung erfolgte während des Cacheaufbaus ohne Löschung, erzwungenes Aufwärmen oder Lasttest.

## B2C · FREIGABE MIT EINSCHRÄNKUNGEN

- **Preisfilter.** Die zwölf sichtbaren Karten lagen beim Mindestpreis 3 EUR zwischen 3,99 und 29,99 EUR, beim Höchstpreis 20 EUR zwischen 1,49 und 9,99 EUR und im Bereich 3–20 EUR zwischen 3,99 und 9,99 EUR. Der Preisdialog übernahm beide Grenzen. Mit der Marke „accademia mugnano“ enthielt die URL weiterhin beide Preise und `facets=9262`. Beide Filter waren sichtbar.
- **Herstellerlogos.** Die tatsächlich geladenen PUMA-, romberg-, andiamo- und CLEANmaxx-Dateien hatten 150 px natürliche Breite. Beschriftung und aufgelöste Bild-URL sind pro Karte dokumentiert. Die unveränderte HTML-Ausgabe und der Rückgang der Pfadermittlungen von 52 auf eine bei 50 Kategoriekarten mit zwei Preloads sind im lokalen Twig-Vergleich belegt. [Lokaler Herstellerlogo-Nachweis](../../../../O46-B2C/GuardiansBasic/docs/B2B-OPTIMIZATION-TRANSFER.md)
- **Paginierung und SEO.** Seite 1 und 2 lieferten je zwölf Karten. Die zwölf nachgeladenen IDs stimmten positionsgenau mit dem direkten Dokument von Seite 2 überein. Alle 24 IDs waren verschieden. Zurück und Vorwärts stellten die geprüfte Folge wieder her. Seite 2 trug „– Seite 2“, `INDEX,FOLLOW` und ihren eigenen Canonical. Seite 267 war trotz der niedrigeren Schätzung noch befüllt. Seite 274 war leer und lieferte `NOINDEX,FOLLOW` mit dem Basis-Canonical. Die Preisfilterseite trug ebenfalls `NOINDEX,FOLLOW` und den Basis-Canonical.
- **Kauf und Merkliste.** Eine Solar-Lichterkette, Variante **1454825**, kam über Kategorie → Quickview mit HTTP 201 für 4,99 EUR in den Gastwarenkorb. Der gemerkte PUMA-Rucksack **1454827** kam über die Merkliste mit HTTP 201 für 9,99 EUR in den Warenkorb. Der Toast erschien. Das Warenkorbraster maß 705/705 px. Vier Angebote waren sichtbar. Der Kasseneinstieg mit Position führte zur Anmeldung.
- **Artikelbezogene Einschränkung.** Beim selben PUMA-Rucksack konnte im untersuchten PDP- und Quickview-Ablauf kein direkter Warenkorbzugang bestätigt werden. Auf der PDP trug der Kaufbutton die Sperrklasse `inBasketBtnDisabled`. Der Merklistenkauf war erfolgreich. Damit bleibt die abweichende Kaufbarkeit dieses Artikels offen. Eine neue allgemeine Kaufregression ist daraus nicht belegt. Der Badteppich 2351867 aus der früheren Abnahme lieferte inzwischen HTTP 404 und eignet sich nicht mehr als Referenzartikel.
- **Gastsitzungen und HTML.** A hatte eine Position und eine Merkung, B jeweils null. Beim erneuten Lesen blieben die Daten von A erhalten. Beide Kategoriedokumente kamen mit Plenty-Hit. Das ursprüngliche HTML enthielt einen leeren Headerzähler, keine gedrückten Herzen und keine persönlichen Zeilen. Nach der Initialisierung zeigte der Browser bei A einen Artikel und ein aktives Herz, bei B jeweils null. Zwölf Karten nutzten einen gemeinsamen Statusabruf. Auf der Merkliste erschienen die zwei gemeinsamen Abrufe für Sitzung und Liste. Der Statusendpunkt lieferte `no-store, private`.

Die frühere produktive Abnahme dokumentiert die übrigen Kaufeinstiege und die Breitenprüfung des Warenkorbs. [B2C-Abnahme vom 30. November](../../../../O46-B2C/GuardiansBasic/docs/live-abnahme-2026-11-30/Pruefbericht.md)

### Produktive Auslieferung

Das öffentliche HTML verwendet Set **428**, Namensraum `guardiansbasic`. 16 von 16 geprüften Theme-Dateien stimmen bytegenau mit dem Referenzhash überein. Die Spalte HTML nennt die im Messumfang tatsächlich referenzierten Versionen. Ein Strich kennzeichnet eine separat vom produktiven Theme-Pfad geladene Referenzdatei. In den geprüften Dokumenten und geladenen Theme-Ressourcen erschienen weder fremde Theme-Namensräume noch Vorschaukennzeichen. Die vollständigen SHA-256-Werte und URLs stehen in den [Messwerten](Messwerte.json).

| Datei | Sollversion | HTML | HTTP | SHA-256 |
|---|---:|---:|---:|---|
| css/checkout.min.css | 12 | 12 | 200 | identisch |
| css/main.min.css | 9 | 9 | 200 | identisch |
| js/cat.min.js | 5 | 5 | 200 | identisch |
| js/core.min.js | 43 | 43 | 200 | identisch |
| js/facets.min.js | 3 | 3 | 200 | identisch |
| js/item.min.js | 6 | 6 | 200 | identisch |
| js/jquery-3.7.1.min.js | 1 | 1 | 200 | identisch |
| js/magiczoom.min.js | 1 | 1 | 200 | identisch |
| js/main.min.js | 4 | 4 | 200 | identisch |
| js/vue.min.js | 4 | – | 200 | identisch |
| css/main-111025.min.css | historisch | – | 200 | identisch |
| css/checkout-140525.min.css | historisch | – | 200 | identisch |
| js/cat-050525.min.js | historisch | – | 200 | identisch |
| js/item-050525.min.js | historisch | – | 200 | identisch |
| js/main-050525.min.js | historisch | – | 200 | identisch |
| js/vue-060525.min.js | historisch | – | 200 | identisch |

### Öffentliche Stichprobe

| Seite | TTFB ms | LCP ms | CLS | HTML Byte | DOM | Req. | Browsercache¹ | JS/Netz/HTTP² | HTML-Cache |
|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| Startseite | 89 | 808 | 0,1642 | 470391 | 3380 | 158 | 0 | 0/0/0 | Hit |
| Kategorie | 33 | 224 | 0,0023 | 301690 | 1739 | 57 | 22 | 0/0/0 | Hit |
| Kategorie, Preisbereich | 1516 | 1644 | 0,0001 | 301167 | 1741 | 55 | 32 | 0/0/0 | privat |
| Artikeldetailseite | 1495 | 1708 | 0 | 275529 | 1540 | 48 | 23 | 0/0/0 | privat |
| Suche | 1654 | 1728 | 0 | 306317 | 1859 | 64 | 25 | 0/0/0 | privat |
| Einzelmarke | 1740 | 1828 | 0 | 325511 | 1946 | 61 | 25 | 0/0/0 | privat |
| Merkliste | 40 | 668 | 0,0799 | 348768 | 2061 | 59 | 32 | 0/0/0 | Hit |
| Warenkorb | 1720 | 2492 | 0,1095 | 380976 | 2529 | 83 | 41 | 1/0/1 | privat |
| Kasseneinstieg → /login/ | 1582 | 1692 | 0,0707 | 338569 | 2064 | 56 | 27 | 0/0/0 | privat |

Die Messungen ergaben für `X-Plenty-Cache`, `Cache-Control` und `X-Cache` folgende Kombinationen. `hit · no-cache · Miss from cloudfront`, `– · must-revalidate, no-store, private · Miss from cloudfront`.

Im Messfenster beobachtete Fehlerereignisse waren `Warenkorb · JS · paypal_plenty_sdk.Googlepay is not a function`, `Warenkorb · HTTP 422 · https://www.paypal.com`.

## B2B · FREIGABE MIT EINSCHRÄNKUNGEN

- **Händlermatrix und Mehrvariantenkauf.** Die öffentliche Nitro-PDP zeigte für Variante **1449777** die EAN 7630221840838, Bestand zwei und 117,65 EUR netto. Ein Stück ging über die PDP in den Warenkorb. In der Quickview des etnies-Sneakers wurden die Größen 27.5 und 29 gemeinsam gekauft. Im Warenkorb standen die ausgewählten Varianten **1450795** und **1450794** mit je einem Stück zu 5,99 EUR. Die Matrix hatte für die Größen maximal 47 bzw. 54 Stück ausgewiesen.
- **Korrigierte Merklisten-Restmenge.** Bei einem Nitro im Warenkorb erlaubte die gespeicherte Variante ein weiteres Stück. Nach dem Merklistenkauf erschienen der Toast und die zweite Einheit im Warenkorb. Auf derselben geöffneten Liste wechselte die Restmenge auf null, das Mengenfeld war gesperrt und der Kaufbutton verschwand. Nach der Reduzierung auf ein Stück im Warenkorb waren bei Rückkehr zur Merkliste Menge eins und Kaufbutton wieder verfügbar.
- **Mindestwert, Gewicht und Ersparnis.** Die Schwelle betrug **199,00 EUR netto**. Zwei Nitro ergaben 235,30 EUR Positionsbetrag, 235,29 EUR Netto-Warenwert in der Summenbox, 2,002 kg Positions- und Gesamtgewicht sowie 1.024,60 EUR Ersparnis. Der Mindestwert war erreicht. Nach Reduzierung ohne Reload standen 117,65 EUR netto, 81,35 EUR Fehlbetrag, 1,001 kg und 512,30 EUR Ersparnis. Die UVP betrug 629,95 EUR pro Stück. Nach Löschen des Nitro blieben zwei Sneakerpositionen zu je 0,88 kg. Die Summen aktualisierten sich auf 11,98 EUR netto, 1,76 kg, 108,00 EUR Ersparnis und 187,02 EUR Fehlbetrag. Die Cent-Differenz beim doppelten Nitro war bereits auf 427 dokumentiert.
- **Warenkorb und Dialog.** Beide Warenkorbspalten maßen 705 px. Vier LiveShopping-Karten waren sichtbar. Im geöffneten Sprachdialog betrugen Innenhöhe und Inhaltshöhe jeweils 350 px. Die fünf Sprachen sowie die mobilen und sehr niedrigen Ansichten sind zusätzlich im vorherigen nativen Bericht für 427 dokumentiert. Der öffentliche Kasseneinstieg mit erreichtem Mindestwert führte den Gast zur Anmeldung. Die Identität gespeicherter ShopBuilder-Slots lässt sich aus den Karten nicht bestimmen.
- **Listen und SEO.** Die Suche nach „adidas“ lieferte zwölf Artikel im ersten Dokument. Auf der regulären Kategorie stimmten die zwölf nachgeladenen IDs positionsgenau mit den zwölf direkt ausgelieferten IDs von Seite 2 überein. Alle 24 IDs waren verschieden. Zurück/Vorwärts stellte Kategorie und Seite 2 wieder her. Titelzusatz „– Seite 2“, eigener Canonical und `INDEX,FOLLOW` waren vorhanden. Die leere Seite 226 lieferte `NOINDEX,FOLLOW` und den Basis-Canonical. Die Kombination aus 3–20 EUR und adidas behielt Preisbereich und Facette 4. Bei aufsteigender Preissortierung lagen die zwölf sichtbaren Preise von 3,00 bis 3,25 EUR in aufsteigender Folge, mit `NOINDEX,FOLLOW` und Kategorie-Canonical.
- **Französischer Newsletter.** Auf `/fr/content/Bulletin/` wurden null kompakte Filterwidgets und null Ressourcenabrufe für `facets.min.js` gemessen.
- **Gastsitzungen und Preisberechtigungen.** A hatte zwei Stück der gemerkten Variante, B null Stück und null Merkungen. Beide Kategoriedokumente kamen mit Plenty-Hit und leerem HTML-Headerzähler. Erst im Browser zeigte A zwei Stück, B null. Eine Zwölferliste nutzte einen gemeinsamen Statusabruf; bei der Merkliste gab es die gemeinsamen Abrufe für Sitzung und Liste. Der Statusendpunkt und der befüllte Warenkorb lieferten `no-store, private`. Eine Aussage über die Auslieferung zwischen zwei angemeldeten Händlerpreisgruppen erfordert zwei entsprechend berechtigte Konten. Dieser Nachweis bleibt offen. Der lokale Staffelpreisvergleich und der frühere Test mit einem Händlerkonto ergänzen den Gastnachweis. [Native Abnahme 427](../native-abnahme-427/Pruefbericht.md)

In den geprüften Händlerabläufen wurde kein neuer Funktionsfehler bestätigt. Bei der Navigation zum Kasseneinstieg meldete Chrome einen abgebrochenen Abruf von `/getShopBuilderContent/`. Die Anmeldung wurde mit HTTP 200 dargestellt.

### Produktive Auslieferung

Das öffentliche HTML verwendet Set **427**, Namensraum `guardiansbasicb2b`. 12 von 12 geprüften Theme-Dateien stimmen bytegenau mit dem Referenzhash überein. Die Spalte HTML nennt die im Messumfang tatsächlich referenzierten Versionen. Ein Strich kennzeichnet eine separat vom produktiven Theme-Pfad geladene Referenzdatei. In den geprüften Dokumenten und geladenen Theme-Ressourcen erschienen weder fremde Theme-Namensräume noch Vorschaukennzeichen. Die vollständigen SHA-256-Werte und URLs stehen in den [Messwerten](Messwerte.json).

| Datei | Sollversion | HTML | HTTP | SHA-256 |
|---|---:|---:|---:|---|
| css/checkout.min.css | 5 | 5 | 200 | identisch |
| css/contact-widget.css | 3 | 3 | 200 | identisch |
| css/main.min.css | 46 | 46 | 200 | identisch |
| js/cat.min.js | 13 | 13 | 200 | identisch |
| js/core.min.js | 56 | 56 | 200 | identisch |
| js/facets.min.js | 3 | 3 | 200 | identisch |
| js/item.min.js | 30 | 30 | 200 | identisch |
| js/jquery-3.7.1.min.js | 1 | 1 | 200 | identisch |
| js/magiczoom.min.js | 1 | 1 | 200 | identisch |
| js/main.min.js | 8 | 8 | 200 | identisch |
| js/matrix.min.js | 14 | 14 | 200 | identisch |
| js/vue.min.js | 6 | – | 200 | identisch |

### Öffentliche Stichprobe

| Seite | TTFB ms | LCP ms | CLS | HTML Byte | DOM | Req. | Browsercache¹ | JS/Netz/HTTP² | HTML-Cache |
|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| Startseite | 129 | 808 | 0,1642 | 441158 | 3272 | 155 | 0 | 0/0/0 | Hit |
| Kategorie | 37 | 132 | 0,0021 | 266598 | 1619 | 58 | 22 | 0/0/0 | Hit |
| Kategorie, Preisbereich | 1350 | 1416 | 0,0001 | 265001 | 1627 | 59 | 32 | 0/0/0 | privat |
| Artikeldetailseite | 1368 | 1540 | 0 | 244017 | 1448 | 50 | 22 | 0/0/0 | privat |
| Suche | 1554 | 1708 | 0,0069 | 266288 | 1763 | 62 | 23 | 0/0/0 | privat |
| Einzelmarke | 66 | 224 | 0 | 265558 | 1749 | 57 | 34 | 0/0/0 | Hit |
| Merkliste | 1351 | 1492 | 0,0882 | 321213 | 1969 | 55 | 23 | 0/0/0 | privat |
| Warenkorb | 1353 | 1520 | 0,1439 | 345371 | 2398 | 66 | 30 | 0/0/0 | privat |
| Kasseneinstieg → /login/ | 1640 | 1712 | 0,0512 | 306290 | 1934 | 55 | 28 | 0/1/0 | privat |

Die Messungen ergaben für `X-Plenty-Cache`, `Cache-Control` und `X-Cache` folgende Kombinationen. `hit · no-cache · Miss from cloudfront`, `– · must-revalidate, no-store, private · Miss from cloudfront`.

Im Messfenster beobachtete Fehlerereignisse waren `Kasseneinstieg · Netzabbruch · https://b2b.outlet46.de · net::ERR_ABORTED`.

## Gemeinsame Grenzen und Abschlusszustand

| Kategorie-Serviceaufrufe je gerenderter Liste | Beide Themes vorher | Beide Themes nachher |
|---|---:|---:|
| Reguläre Suche auf Seite 1, 2, 10, 50, 100 sowie Seite 213, 214 und 215 | je 1 | **je 1** |
| Zusätzliche Grenzabfrage auf den vollen Seiten 1, 2, 10, 50, 100 und 213 | je 1 | **je 0** |
| Zusätzliche Grenzabfrage auf der kurzen letzten Seite 214 mit sieben Treffern | 0 | **0** |
| Zusätzliche Grenzabfrage auf der leeren Folgeseite 215 | 1 | **0** |

Die Tabelle stammt aus dem vorhandenen lokalen Suchservice-Vergleich mit 2.563 verfügbaren Treffern. Öffentliche Browsermessungen können serverinterne Aufrufe und deren Laufzeit nicht zählen. Die reguläre Facettensuche bei Filterbedienung bleibt fachlich erforderlich. Ein einzelner zusätzlicher Seitenlink bei ungenauer Trefferschätzung ist ausdrücklich akzeptiert. [Messnachweis B2B](../B2B-OPTIMIZATION-TRANSFER.md) · [Messnachweis B2C](../../../../O46-B2C/GuardiansBasic/docs/B2B-OPTIMIZATION-TRANSFER.md)

Auf beiden Startseiten lag der frühe CLS bei 0,1642. Beim B2C-Warenkorb traten die bereits früher dokumentierte externe JavaScript-Ausnahme und ein externer HTTP 422 erneut auf. Sie wurden ausschließlich passiv erfasst. Eine Auswirkung auf eine Zahlung wurde nicht geprüft. Einzelne private PDP-, Filter- und Suchantworten belegen weder ein Cacheproblem noch die langfristige Shopperformance. In den ausgewählten HTML-Messungen gab es Plenty-Hits und private Antworten, aber keinen ausgewiesenen CloudFront-Hit. Standortübergreifende CDN-Konsistenz, Backend-Artefakte, der authentifizierte Checkout und die Trennung zweier realer Händlerpreisgruppen bleiben außerhalb dieses öffentlichen Gastnachweises.

Einzelne Prüfschritte erreichten ihre Wartefrist, unter anderem vor der verzögerten Consent- bzw. Händlerauswahl, bei der Identifikation eines Merklistenbuttons und bei inzwischen fehlenden Referenzartikeln. Für die Funktionsbewertung wurden die bestätigten Endzustände herangezogen. Die artikelbezogene offene B2C-Beobachtung ist oben ausgewiesen. Nach Bereinigung wurden in sämtlichen abgeschlossenen Testkontexten null eigene Warenkorbpositionen und null eigene Merklisteneinträge kontrolliert. Alle gestarteten Worker und Testbrowser wurden beendet.

Geändert wurden ausschließlich dieser Bericht und die zugehörigen Messdaten als Abnahmebelege. Beide Deployments erfolgten laut Betreiber vor der Prüfung. Codex hat keine Bestellung aufgegeben, keine Zahlung getestet, keine Trackingkonfiguration verändert und keinen Commit, Push, Merge, Sync oder Deployment ausgeführt.

## Nachtrag · Kaufbarkeit bei Verfügbarkeitsstatus 5

**Geschäftsregel vor einer Umsetzung.** Im B2C-Import `0b81f55` sperrt der Status 5 den direkten Kauf. Auf `main` und auf `develop` ist diese Abfrage explizit. Seit `433f379` verlangt ein Regressionstest die Sperre selbst bei einer korrekt vorausgewählten verkaufbaren Größe und Farbe. Das belegt eine bewusst erhaltene technische Regel für PDP und Quickview. In den untersuchten Theme-Unterlagen, Changelogs und der zugehörigen Commitbeschreibung findet sich keine fachliche Anweisung, die damit eine zusätzliche Händlersperre für alle Kaufwege festlegt. Die Dokumentation zu Karten und Merkliste nennt Verkaufbarkeit und positiven Nettobestand. Für die B2B-Matrix ist die Sperre bei ausdrücklicher IO-Ablehnung dokumentiert. [B2C-Regel](../../../../O46-B2C/GuardiansBasic/resources/views/Item/SingleItem.twig#L469) · [B2C-Regression](../../../../O46-B2C/GuardiansBasic/tests/pdp_render_contract.php#L229) · [B2B-Matrix](../../README.md#L108)

**Produktiver Referenzbefund aus der vorangegangenen B2C-Einzelprüfung.** Artikel 2351927, schwarze Variante 1454824, kostete 9,99 EUR. IO meldete `isSalable=true`, `isSalableAndActive=true`, Nettobestand 1 und Verfügbarkeits-ID 5 „Ausverkauft“. Es gab keine Variantenattribute oder Pflichtoptionen. Der Klick auf der gecachten PDP und der privaten Quickview erzeugte jeweils null Warenkorb-POSTs. Über die Merkliste bestätigte IO ein Stück für 9,99 EUR mit HTTP 201. Dieser produktive Nachweis betrifft B2C. Der Vergleich der aktuellen Arbeitsstände B2C `685c008` und B2B `df43c2b` unten erfolgt lokal.

### Kaufentscheidung je Einstieg

| Einstieg | B2C | B2B |
|---|---|---|
| Erster Aufruf von PDP und Quickview | Beide verwenden `SingleItem.twig`. ID 5 setzt `inBasketBtnDisabled` unabhängig von IO, Preis und Bestand. Eine unvollständige Attributauswahl sperrt den Button ebenfalls. Der Klickhandler bricht vor dem Warenkorb-POST ab. Für eine attributlose Variante mit Status 1 prüft diese initiale Bedingung auch eine explizite IO-Ablehnung nicht. | Beide verwenden die Händlermatrix mit `data-eg-matrix-add`. Der reguläre Kaufbutton der B2C-PDP wird hier nicht gerendert. Der bestehende Variantenabruf liefert u. a. Verkaufbarkeit, Nettobestand, Bestellobergrenze, Händlerpreis und Staffeln. Die numerische Verfügbarkeits-ID entscheidet in der Matrix nicht über den Kauf. |
| Variantenwechsel | Die gültigen Größen- und Farbkombinationen sind vorgefiltert. Nach der Wahl schaltet der IO-Erfolgscallback in `item.js` beziehungsweise `listing-item.js` den Button mit einer zweiten Regel: IDs ab 7 sperren, ID 5 gibt frei. Der letzte Schritt berücksichtigt weder eine zwischenzeitliche IO-Ablehnung noch Nettobestand null. | Die gleiche Schwelle ab 7 steht in den klassischen JS-Handlern und deren Bundles. Die ausgelieferte Matrix verwendet eigene Mengenfelder und einen eigenen Kaufbutton. Der klassische Handler für `[data-eg-attributes] [data-eg-value]` bestimmt die Kaufbarkeit der Matrixzeile nicht. |
| Produktkarten und Merklisten-Picker | Der Kaufbutton der regulären Karte öffnet die Quickview. Größenanzeige und Picker verwenden die vorhandenen Varianten- und Bestandsdaten. Der Merklisten-Service unterscheidet bestätigt verfügbar, nicht verfügbar und unbekannt. Keine explizite Sperre für ID 5 gefunden. | Die reguläre Karte öffnet ebenfalls die Quickview. Im Matrix-Picker braucht die Zeile ausdrücklich positive IO-Verkaufbarkeit und positiven Nettobestand. Der Picker und die Mengenwahl reagieren bei fehlendem Verkaufsflag unterschiedlich. |
| Merkliste | Ceres verwendet die gespeicherte Varianten-ID, Verkaufbarkeit, Kinder, Preis, Bestellmenge, Set und Pflichtoptionen. Der Listenfilter entfernt beim Rendern explizit unverkaufbare Varianten und bekannte Nullbestände. Die ID 5 ist kein Ausschlussgrund. | Die Liste verwendet die IO-Felder sowie Mindestmenge, Obergrenze, Intervall und bereits im Warenkorb befindliche Menge. Der bestehende Ceres-Einstieg berücksichtigt Pflichtoptionen, der Händlerpreisblock die zur Menge passende Staffel. Keine explizite Status-5-Sperre. |
| Sichtbare Verfügbarkeit | Beim Referenzartikel stand „Nur noch 1 vorhanden!“, während beide Direktbuttons gesperrt waren. Ein lokaler Einzelvariantenfall mit Nettobestand null rendert den Knappheitstext sogar mit der Zahl 0. Die Merkliste kann je nach Feldkonfiguration zusätzlich den gelieferten Namen „Ausverkauft“ zeigen. | Bei Nettobestand 1 und `isSalable=false` zeigt die Matrix im Test Bestand 1 und sperrt das Mengenfeld. Eine angezeigte Lagermenge allein belegt keine bestellbare Menge. Die Merkliste kann den Verfügbarkeitsnamen ebenfalls anzeigen. |

Die Quellen der Wechselhandler fließen in die veröffentlichten JS-Bundles ein. Beide Themes enthalten außerdem ein separates Produkt-Metadatenpartial mit einer Einteilung nach IDs 1–3. Dieser Ausdruck erzeugt Schema.org-Text und bedient keinen Kaufbutton. [B2C-Variantenwechsel](../../../../O46-B2C/GuardiansBasic/resources/js/item.js#L353) · [B2C-Quickview-Handler](../../../../O46-B2C/GuardiansBasic/resources/js/listing-item.js#L139) · [B2C-Merkliste](../../../../O46-B2C/GuardiansBasic/resources/views/WishList/Components/WishList.twig#L59) · [B2B-Matrix](../../resources/js/matrix.js#L1959) · [B2B-Datenprojektion](../../src/Resources/VariationBatchResource.php#L167) · [B2B-Merkliste](../../resources/views/WishList/Components/WishList.twig#L79)

### Gezielte lokale Ergebnisse

| Eingabefall | B2C-Direktbutton beim Rendern, ohne Attribute | B2C-Direktbutton nach gültiger Auswahl und IO-Antwort | B2B-Mengenwahl, PDP und Quickview | B2B-Matrix-Picker |
|---|---|---|---|---|
| Status 1, IO wahr, Bestand 1, Preis vorhanden | frei | frei | frei | frei |
| Status 5, IO wahr, Bestand 1, Preis vorhanden | **gesperrt** | **frei** | frei | frei |
| Status 5, IO falsch, Bestand 1 | gesperrt | **frei** | gesperrt | gesperrt |
| Status 5, IO falsch, Bestand 0 | gesperrt | **frei** | gesperrt | gesperrt |
| Status 5, IO wahr, Bestand 0 | durch ID 5 gesperrt | nicht separat gemessen | gesperrt | gesperrt |
| Status 5, IO-Flag fehlt bzw. ist null, Bestand 1 | gesperrt | nicht separat gemessen | **frei** | **gesperrt** |
| Status 5, IO wahr, Bestand 1, Preis fehlt | nicht separat gemessen | nicht separat gemessen | **Mengenfeld frei, Preis „–“** | Merkfunktion frei |

„Frei“ beschreibt den Zustand des jeweiligen Bedienelements. Beim Variantenwechsel wurden die echten Erfolgscallbacks mit kontrollierten IO-Antworten ausgeführt. Eine bereits vorgefilterte Auswahl kann eine gesperrte Variante zuvor ausschließen. Für simulierte Grenzfälle wird keine erfolgreiche serverseitige Warenkorbaufnahme behauptet. In der B2B-Matrix sperren ein fehlendes Variantendokument, ein Ladefehler, eine ausdrückliche IO-Ablehnung und ein bekannter Nullbestand. Ein Dokument ohne positives Verkaufsflag ist davon zu unterscheiden. Ein ausdrücklich gelieferter Nullpreis ist im bestehenden Matrixtest ein zulässiger Preis und muss vom fehlenden Preis unterschieden werden.

| Lokaler Nachweis | Ergebnis |
|---|---|
| B2C-PDP und Quickview, Twig 2.16.1 und 3.30.0 | Je Engine 20 bestehende Renderfälle und 16 zusätzliche Ist-Vergleiche mit dem tatsächlichen Template bestanden. Die Fälle umfassen attributlose Varianten und Artikel mit zwei Größen und zwei Farben. Der bestehende Direktlinktest überprüft die zusammengehörige Vorauswahl und die Status-5-Sperre. |
| Variantenwechsel und Preise, beide Themes | Je Theme fünf Status-/Bestandsantworten gegen sechs Quell- und Bundle-Callbacks geprüft, je 30 Vergleiche bestätigt. Zusätzlich bestanden je Theme sechs Callbackvarianten mit zehn vorhandenen IO-Preisantworten. |
| Merklisten, beide Themes | Je vier lokale Ceres-Szenarien mit Status 1 und 5 in den Eingabedaten bestanden. Die Tests umfassen bestätigtes Hinzufügen, abgelehnte Aufnahme, nicht verkaufbare Varianten, Nullbestand und Mengenregeln. In B2B zusätzlich Wiederfreigabe nach Mengenänderung und Händlerstaffel. Der PHP-Service-Test für Bestandsprüfung, Speichern und Bereinigung bestand in beiden Themes. |
| B2B-Matrix | 14 Zeilenzustände und 14 Pickerkennzeichen bestätigt. Acht funktionale Browserfälle deckten PDP und Quickview jeweils ohne Attribute, mit Größen, Farben und mit 24 Größen-/Farbkombinationen ab. Jeder Fall verwendete einen Varianten-Sammelabruf in der Fixture. Je Twig-Engine bestanden außerdem 20 Matrix-Renderfälle und fünf Beschriftungsfälle. Der Batch-Regressionslauf bestand mit acht Projektionen, einer Multisuche, acht SingleItem-Factories und sechs Eingabefällen. |

### Vorbereitete Korrekturentscheidung

1. **B2C zuerst.** Falls ID 5 keine zusätzliche geschäftliche Sperre sein soll, ist für die schwarze Referenzvariante die bestätigte IO-Verkaufbarkeit maßgeblich. Den initialen Button und die beiden Wechselhandler mit denselben Kaufvoraussetzungen für die tatsächlich aktive bzw. ausgewählte ID steuern. Die vorhandene Variantenwahl muss vollständig sein. Eine falsche, fehlende oder überholte IO-Freigabe darf keinen zuvor gesperrten Kauf freischalten. Der bestehende Status-5-Test muss bei dieser fachlichen Änderung gezielt in einen erlaubten und einen gesperrten Fall aufgeteilt werden.
2. **Bestellbarkeit vollständig prüfen.** Vorhandene Verkaufs-, Aktivitäts-, Preis- und Pflichtoptionsdaten sowie die Bestandsbeschränkung der Variante verwenden. Mindestmenge, Obergrenze, Intervall und bereits belegte Menge bleiben verbindlich. Weder der Statustext noch ein positiver Bestand noch ein Merklisten-Pickerflag reichen allein. Die Warenkorbprüfung von IO bleibt maßgeblich. Andere Lieferstatus, insbesondere die bestehende Behandlung ab ID 7, nicht nebenbei umdeuten.
3. **B2B gezielt abgrenzen.** Eine numerische Ausnahmeregel für Status 5 ist in der Händlermatrix unnötig. Für eine künftig zwingende positive IO-Freigabe sind die heutigen Fälle „Verkaufsflag fehlt“ und „Preis fehlt“ getrennt zu behandeln. Die Batch-Projektion übergibt die Bestellobergrenze, aber keinen vollständigen Satz aus Aktivkennzeichen, Pflichtoptionen, Mindestmenge und Bestellintervall. Die Matrix kann diese Regeln deshalb aus dem Zeilenstatus allein nicht nachweisen. Beim Händlerkonto müssen dessen eigener Netto-/Staffelpreis, Bestandsbeschränkung und Warenkorbkontext erhalten bleiben.
4. **Ohne weitere Abfragen.** Das vorhandene SingleItem-Dokument, die ohnehin geladene Antwort beim Variantenwechsel und den vorhandenen Matrix-Batch verwenden. Falls ein erforderliches Feld fehlt, zuerst die bestehende Projektion und ihre serverseitige Semantik prüfen. Keine neue Suche, Einzelabfrage, Hintergrundaktualisierung oder kartenweise Statusprüfung einführen. Bestellbare Menge und Verfügbarkeitsanzeige in PDP, Quickview und Merkliste aus dem gleichen fachlichen Ergebnis ableiten, ohne aus einer unbekannten Lieferzeit ein Lieferdatum zu machen.

Der Vergleich dokumentiert den Istzustand und bereitet die lokale Korrektur vor. Als dauerhafter Projektinhalt wurde nur dieser Bericht ergänzt. Es gab in dieser Untersuchung keine produktiven Abrufe, Testkäufe, Laufzeitcodeänderungen, Einstellungsänderungen oder Git-Übertragung.
