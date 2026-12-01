# GuardiansBasic B2B · Freigabeprüfung für Pluginset 427

## 1. Dezember 2026 · Native Nachprüfung nach Deployment · FREIGABE

Die Empfehlung gilt für den in Chrome geprüften Stand von **Outlet46de - B2B_dev, Pluginset 427**. Die Vorschau war aktiv, „Plugins aus dem gewählten Set laden“ eingeschaltet und „Inaktive/unverkäufliche Varianten anzeigen“ ausgeschaltet. Lokale Referenz war der vor der Prüfung saubere B2B-Branch `develop` bei `df43c2b`. Die vier zuletzt korrigierten Funktionen bestanden den gezielten Nachtest.

### Auslieferung

Alle elf auf den geprüften Seiten referenzierten Theme-Ressourcen kamen aus dem B2B-Pfad des Sets 427. Alle elf Versionsparameter entsprachen dem lokalen Manifest. Die drei aus dem Warenkorb über die Chrome-Erweiterung exportierten Stylesheets stimmten zusätzlich per SHA-256 bytegenau überein. [Lokales Asset-Manifest](../../resources/asset-manifest.json)

| Dateien | Versionen in Chrome und Manifest | Nachweis |
|---|---|---|
| main.min.css, checkout.min.css, contact-widget.css | 46, 5, 3 | URL und SHA-256 |
| core.min.js, cat.min.js, facets.min.js, main.min.js | 56, 13, 3, 8 | URL und Version |
| item.min.js, matrix.min.js, magiczoom.min.js, jquery-3.7.1.min.js | 30, 14, 1, 1 | URL und Version |

### Kategorie, Infinite Scroll und SEO

| Prüfung | Beobachtung |
|---|---|
| Reguläre Seiten und Historie | Seite 1 und 2 hatten je zwölf Artikel. Zurück und Vorwärts stellten die jeweilige ID-Folge wieder her. Infinite Scroll lieferte 36 verschiedene Artikel in genau derselben Reihenfolge wie die drei direkt geöffneten Seiten. Beim Scrollen wechselte die URL auf Seite 2. |
| Preis und Sortierung | 3 bis 20 EUR ergaben eine Anzeige von 1.115 Treffern. „Niedrigster Preis“ setzte `sorting.price.avg_asc`. Seite 2 behielt beide Preisgrenzen und die Sortierung. Beide Seiten enthielten zusammen 24 verschiedene Artikel und hatten `NOINDEX,FOLLOW`. Der Canonical zeigte auf die ungefilterte Kategorie bzw. deren Seite 2. |
| Letzte befüllte Seite | Seite 1 zeigte zunächst die Schätzung 2.600 und verlinkte auf 217. Tatsächlich endete die Liste auf 216. Beim ersten Direktaufruf waren dort vier Artikel sichtbar, beim späteren Nachladen fünf. Der unmittelbar anschließende Direktaufruf bestätigte dieselben fünf IDs in derselben Reihenfolge. Die zwölf Artikel von Seite 215 und diese fünf ergaben 17 verschiedene IDs. Das Inventar zeigte nur das Folgefragment 216. Die kurze Seite hatte keinen weiteren Nachladelink. |
| Canonical, Robots und Titel | Seite 1 sowie die befüllten Seiten 2 und 216 hatten einen selbstreferenziellen Canonical und `INDEX,FOLLOW`. Auf 2 und 216 enthielt der Titel die jeweilige Seitennummer. Die zweimal direkt geprüfte Seite 217 war leer, hatte Basis-Canonical, Basistitel ohne Seitensuffix, `NOINDEX,FOLLOW` und keinen Nachladelink. |

### Merklisten-Restmenge und Händlerwarenkorb

Ausgangszustand war der Wurfgleiter 2351889 mit fünf Stück im Warenkorb und einem vorhandenen Merklisteneintrag. Der Nitro Cannon war über den Produktnamen auffindbar. Die PDP-Matrix identifizierte die Variante 1449777, EAN 7630221840838, Bestand zwei und 117,65 EUR netto pro Stück. Die Quickview-Matrix zeigte denselben Bestand, dieselbe EAN und denselben Preis. Eine ausgewählte Einheit ergab dort 117,65 EUR.

1. Ein Stück über die PDP in den Warenkorb gelegt. Auf der Merkliste stand beim Nitro die Menge eins mit aktivem Kaufbutton. Der Header zeigte sechs Stück und 145,89 EUR.
2. Zweites Stück auf der Merkliste hinzugefügt. Nach Bestätigung zeigte der Header sieben Stück und 283,09 EUR. Auf derselben geöffneten Merkliste sprang das Eingabefeld auf null, war deaktiviert und der Kaufbutton verschwand. Die weiterhin sichtbare Plus-Taste änderte die Null nicht.
3. Im Warenkorb ausschließlich die Nitro-Zeile von zwei auf eins reduziert. Mindestwert, Gewicht, Ersparnis und Summen aktualisierten sich ohne manuellen Reload. Nach „Zurück“ zur Merkliste waren Menge eins und Kaufbutton wieder verfügbar. Der erneute Kauf zeigte „Dein Artikel wurde in den Warenkorb gelegt.“ und sperrte die Karte erneut.
4. Bei einer und zwei gemerkten Positionen zeigte das Chrome-Ressourceninventar dieselben gemeinsamen Merklistenpfade für Sitzung und Liste. Beim Hinzufügen erschien zusätzlich der reguläre Warenkorbpfad. Ein eigener Abfragepfad je Variante war nicht sichtbar.

| Zustand mit unveränderter Wurfgleiter-Zeile | Nitro-Zeilensumme netto | Zwischensumme netto nach Warenwertrabatt, vor Versand | Mindestwert 199 EUR netto | Gesamtgewicht | Angezeigte Ersparnis |
|---|---:|---:|---|---:|---:|
| Zwei Nitro | 235,30 EUR | 237,89 EUR | Erreicht | 2,102 kg | 1.047,10 EUR |
| Ein Nitro | 117,65 EUR | 122,60 EUR | Noch 76,40 EUR | 1,101 kg | 534,80 EUR |
| Nach Bereinigung | – | 7,30 EUR | Noch 191,70 EUR | 0,10 kg | 22,50 EUR |

Bei zwei Nitro betrug der angezeigte Nettowarenwert vor Rabatt 242,74 EUR. Die gerundeten Positionsanzeigen summierten sich auf 242,75 EUR. Die Matrix lieferte einen ungerundeten Einzelpreis von 117,64705882353 EUR. Die Centdifferenz ist mit der Rundung auf unterschiedlichen Ebenen vereinbar.

### Französischer Newsletter und Warenkorbdialoge

- **Newsletter bestanden.** Die französische Route `/fr/content/Bulletin/` zeigte „BULLETIN“, Dokumentsprache Französisch und kein kompaktes Filterwidget. Weder die Skriptreferenzen noch das nach dem Laden erneut geprüfte Ressourceninventar enthielten `facets.min.js`.
- **Sprachdialog bestanden.** Bei 1440 × 900 betrugen sichtbare Höhe und Inhaltshöhe des Dialogkörpers jeweils 350 px, bei 390 × 844 jeweils 330 px. Alle fünf Sprachen waren ohne Scrollen sichtbar. Bei 680 × 320 standen 215 px für 343 px Inhalt zur Verfügung. Per Tastatur war „Español“ erreichbar und nach dem Scrollen vollständig innerhalb des Dialogkörpers sichtbar.
- **Währungsdialog bestanden.** Er öffnete im Warenkorb mit EUR als aktueller Währung, 13 Auswahlmöglichkeiten und der Übernahme-Schaltfläche und ließ sich schließen. Die Prüfung behielt EUR bei.

### Bekannte Einschränkungen

Die nummerierte Navigation darf auf eine geschätzte, leere letzte Seite führen. Das trat auf Seite 217 wie vorgesehen auf. Die Zahl verfügbarer Artikel auf Seite 216 änderte sich während der Prüfung. Die Reihenfolgevergleiche beziehen sich auf die dokumentierten Stichproben.

### Fehlende native Nachweise

Die Chrome-Erweiterung zeigt die aktiven Skript-URLs, exportiert jedoch keine JavaScript-Dateien für einen Hashvergleich. Für den zwölften Manifesteintrag `vue.min.js?v=6` gab es auf den geprüften Seiten keine aktive Referenz. Eine serverseitige Git-ID, Suchservice-Aufrufzahlen, Serverlaufzeiten und ShopBooster-Trefferquoten lassen sich aus diesen Browserbelegen nicht bestimmen. Der vorhandene lokale Nachweis ergibt je gerenderter Liste eine reguläre Suche und null Grenzabfragen. Das Ressourceninventar fasst identische URLs zusammen und belegt daher keine exakte Anzahl wiederholter Merklistenrequests. Die Wiederfreigabe nach Mengenreduzierung wurde bei Rückkehr aus dem Warenkorb geprüft. [Lokale Messwerte](../B2B-OPTIMIZATION-TRANSFER.md#kategorie-alle-artikel)

### Bereinigung und Prüfstatus

Die Nitro-Variante wurde vollständig aus Warenkorb und Merkliste entfernt. Wiederhergestellt und geprüft wurden fünf Wurfgleiter, 7,45 EUR Nettowarenwert, die rabattierte Header-Summe von 8,69 EUR und genau der ursprüngliche Merklisteneintrag. Abschließend stand derselbe Chrome-Tab ohne Größenüberschreibung auf `/alle-artikel/`, Deutsch, EUR, Set 427. Zwei Bedienaufrufe meldeten beim Scrollen eine Wartefrist, obwohl die Folgeartikel schon geladen waren. Gemessen wurden anschließend die tatsächlichen IDs im DOM. Die Variantennummer ergab in der Shopsuche keinen Treffer, der Produktname führte zur per Matrix bestätigten Variante. Es gab keine Bestellung, Code- oder Einstellungsänderung. B2C wurde nicht geöffnet. Die einzige Arbeitsbaumänderung dieser Prüfung ist dieses Protokoll.

## 1. Dezember 2026 · Vorherige Prüfung vor den letzten Korrekturen · FREIGABE MIT EINSCHRÄNKUNGEN

Die letzte native Nachabnahme gilt für `ce32228`. Bis zum geprüften B2B-Stand `8a847a00c4eb26cd24a5fb30614113b44932bcfa` folgte ein Commit mit 69 geänderten Dateien. Der Arbeitsbaum war zu Beginn sauber, der lokale Verweis `origin/develop` stand auf demselben Commit. Beide Changelog-Sprachen, die [Transferliste](../B2B-OPTIMIZATION-TRANSFER.md), ihr [Nachtrag](../B2C-Transferlisten-Nachtrag.md) und die tatsächliche Dateidifferenz decken Header-Herz, Merklistenlayout und Händlerkauf, erweiterte IO-Positionsfelder, Warenkorbraster, Gutschein und Logodarstellung, Suchseitengröße, Kategorieende, Taglistenkarten und verzögertes Facettenladen ab. Eine gesonderte Sprachdialogkorrektur ist in dieser Commitdifferenz nicht enthalten.

**Entscheidung.** Die Vorschau „Outlet46de - B2B_dev“ auf Pluginset 427 übernahm die gewählten Varianten, Mengen und Preise. Die 199-EUR-Nettoanzeige reagierte in beide Richtungen. Drei bestätigte Abweichungen betreffen die Restmengenanzeige der Merkliste, den letzten Kategorielink und einen unnötigen Skriptabruf. Beim erneuten Kaufversuch mit ausgeschöpftem Bestand blieb der Warenkorb bei zwei Stück.

**Auslieferung.** Nach der Auswahl der Vorschau durch den Betreiber zeigten die Werkzeugleiste und die Ressourcenpfade übereinstimmend Pluginset 427. Alle elf im Theme aktiv referenzierten CSS-/JS-Dateien wurden mit der zum Kandidaten passenden Versionsnummer unter `427/guardiansbasicb2b/` beobachtet. Die drei über die Chrome-Erweiterung exportierten Stylesheets stimmten bytegenau mit den SHA-256-Werten im [Manifest](../../resources/asset-manifest.json) überein. Für die acht aktiven Skripte liefert die Erweiterung das URL-Inventar, jedoch keinen Dateiexport. `vue.min.js` v6 ist der zwölfte lokale Manifesteintrag und hat laut [Builder](../../scripts/asset-versioning.cjs) keine aktive Twig-Referenz. In den geprüften Theme-Ressourcen erschien kein B2C-Namensraum. Der Befund belegt die beobachteten Artefakte und Funktionen. Eine serverseitige Git-Commit-ID ist im Shop nicht sichtbar.

### Drei native Befunde

| Befund | Auswirkung, Ursache und Nachweis |
|---|---|
| **Merkliste zeigt nach dem letzten verfügbaren Stück weiter einen Kaufbutton.** | Nitro Cannon, Variante 1449777, Bestand zwei. Bei einem Stück im Korb ließ die frisch aufgerufene Merkliste genau ein weiteres zu. Nach diesem bestätigten Kauf und nach Ausblenden des Toasts zeigte der Header zwei Stück und 280,00 EUR brutto. Die Karte bot weiterhin Menge eins und „In den Warenkorb“ an. Ein erneuter Klick beließ die gespeicherte Menge bei zwei. Beim erneuten Aufruf stellte die Karte auf Menge null um und blendete den Kaufbutton aus. Die PDP begrenzte dieselbe Variante ebenfalls auf null. Die Karte nutzt Ceres’ Positionsliste für die Restmenge. Der bestätigte Kauf aktualisierte den Header, die bereits montierte Karte übernahm die neue Grenze nicht. Welche Ereignis- oder Zustandsübergabe ausbleibt, ist serverseitig nicht belegt. [Bild](Dezember-Merkliste-Restmenge.jpg) |
| **„Alle Artikel“ verlinkt auf die leere Seite 215.** | Seite 1 meldete 2.580 Artikel und bot Seite 215 an. Seite 213 hatte zwölf Artikel und Links auf 214 und 215. Seite 214 hatte sieben Artikel, korrigierte die Gesamtzahl auf 2.563, zeigte den Seitentitel mit „Seite 214“, selbstreferenziellen Canonical und `INDEX,FOLLOW`. Seite 215 hatte null Artikel, Basis-Canonical, Basistitel und `NOINDEX,FOLLOW`. Der damals geprüfte Stand untersuchte nur volle Seiten nahe der Schätzung. Seite 213 lag außerhalb des Prüfbereichs. Das auf Seite 214 erkannte Ende stand den früheren Seiten nicht zur Verfügung. Der Betreiber akzeptiert den möglichen letzten Leerlink zugunsten einer einzigen regulären Artikelsuche je Liste. [Spätere lokale Entscheidung und Messung](../B2B-OPTIMIZATION-TRANSFER.md#kategorie-alle-artikel) · [Letzte befüllte Seite](Dezember-Kategorie-Grenze.jpg) · [Leeres Linkziel](Dezember-Kategorie-leere-Seite-215.jpg) |
| **Französischer Newsletter lädt das Facettenmodul ohne Filter.** | Auf der per Sprachalternative verlinkten Seite `/fr/content/Bulletin/` waren null Filterwidget-Knoten vorhanden. Zweimal erschien `facets.min.js?v=3`, im gerenderten HTML als direktes `script src` mit `defer`. Die deutsche Referenz lieferte den bedingten Loader mit `data-facets-src`. DE, EN, IT und ES sowie alle fünf Loginseiten blieben ohne Facettenskriptabruf. Die französische Seite erreicht den direkten Ladezweig. Das Template normalisiert die Großschreibung bereits. Welcher native Template- oder Requestwert vom Fixture abweicht, bleibt offen. [Ladebedingung](../../resources/views/PageDesign/PageDesign.twig) |

### Lokale Abschlusskontrolle des Kandidaten

| Prüfung | Ergebnis |
|---|---|
| Manifest und Build | SHA-256 und Versionskonfiguration stimmen bei 12/12 Dateien. Der kombinierte JS-/CSS-Build meldete im Prüfmodus null Abweichungen. 25/25 isolierte Asset-Versionierungsprüfungen bestanden. |
| Sollversionen | CSS: Checkout 4, Kontakt 3, Main 46. JS: Cat 13, Core 56, Facets 3, Item 30, jQuery 1, MagicZoom 1, Main 8, Matrix 14 und Vue 6. Die vollständigen Soll-Prüfsummen stehen im [Manifest](../../resources/asset-manifest.json). |
| PlentyONE und Twig | Der Offline-Prüfer bestand mit 18 produktiven PHP-Dateien und neun Kontrollfällen. Der separate Syntaxlauf erfasste alle 180 versionierten Twig-Templates. Unter Twig 2.16.1 und 3.30.0 traten jeweils null Parserfehler auf. |
| Suche, Paginierung und Filter | 838 Assertions in 35 Sprach-/Suchkombinationen. Je Twig-Engine 669 SEO-Fälle mit null Fehlern und 14 bestandene Facettenrouten. Die Grenzfall-Fixtures prüfen beide Schätzrichtungen, den Erhalt der Schätzung bei Fehler und den Verzicht auf die Zusatzsuche auf gewöhnlichen und kurzen Seiten. |
| Karten | Je Engine 54 Listen-, 50 Empfehlungs- und 24 Taglistenvergleiche sowie vier Aufrufer im A/B-Vergleich. Der erste Twig-2-Lauf brach beim Markupvergleich ab. PHP 8.4 gab Deprecation-Meldungen der alten Twig-Bibliothek im Render-Stream aus. Mit Umleitung dieser Diagnoseausgabe nach stderr bestand derselbe unveränderte Test. |
| Matrix, Preise und Verfügbarkeit | 20 Matrix-Renderfälle und fünf Fälle mit langen Beschriftungen unter Twig 3. Acht Variantenprojektionen über eine Sammelsuche, acht eindeutige SingleItem-Factories und sechs Eingabefälle bestanden. Sechs Quell-/Bundle-Callbacks bestanden je zehn IO-Preisantworten. Die lokale Merklisten-Verfügbarkeitsprüfung einschließlich erneuter Kaufprüfung und partiellem Fehler bestand. |
| LiveShopping | Unter Twig 3 bestanden 135 Startseiten- und 175 Warenkorbvergleiche, vier Eingabeprüfungen, ein Händlerpreisvergleich und zwei Fehlerfälle. |
| Testinventar | Der Transfer ändert elf Dateien unter `tests/`. Der bestehende [Twig-Runner](../../tests/twig_regression.php) bricht mit beiden Engines vor allen regulären Fällen ab. Er erwartet 176 Templates, bei der vorherigen Abnahme waren bereits 178 versioniert. `TagListCards.twig` und der Merklistenstil erhöhen die Zahl auf 180. Der separate Parserlauf prüft nur die Syntax. |
| Seitenspezifische Assets | Der [Test](../../tests/asset_page_scope.php) meldete unter Twig 3 90 bestandene und zehn fehlgeschlagene Fälle. Beide Startseitenformen in fünf Sprachen scheitern am bytegenauen Vergleich des öffnenden Tags. Die neue optionale Merklistenmarkierung hinterlässt außerhalb der Merkliste zwei Leerzeichen vor `class="isHome"`. Der separate Rendernachweis bestätigt die korrekte Klasse und ihre Abwesenheit auf der gewöhnlichen Kategorie. Die späteren Assertions dieser zehn Fälle wurden übersprungen. |
| Git und Lieferumfang | `git diff --check` für den anfänglich sauberen Arbeitsbaum blieb ohne Ausgabe. `git diff --check ce32228..8a847a0` meldete eine zusätzliche Leerzeile am Dateiende im Transfernachtrag, Zeile 55. Die 69 geänderten Pfade enthalten keine temporären Testausgaben. Die versionierten PNGs und Messdaten sind die dokumentierten Transferbelege. |

### Weitere native Ergebnisse auf 427

| Bereich | Ergebnis |
|---|---|
| Merkliste | Desktop und Mobil hatten genau eine sichtbare H1. Die Karten waren auf beiden Seiten bis auf Subpixel symmetrisch eingerückt, die Bilder luden und die Seitenbreite blieb ohne Überlauf. Der Kaffeefilter 1454803 zeigte 2,10 EUR, UVP 7,99 EUR und 74 % Ersparnis. Menge zwei ergab 4,20 EUR Positionsbetrag. Beim Schal wurde ausdrücklich Grau/Schwarz gewählt. Merkliste und Warenkorb bestätigten diese Farbe für 1454790 bei 1,99 EUR. Beide Varianten ließen sich einzeln direkt entfernen. Der native Leerzustand bestand auch nach Reload. Bei einer und bei zwei Positionen zeigte das Inventar den gemeinsamen Listen- und Sitzungspfad. Zusätzliche Artikel-, Preis- oder Bestandspfade je Position erschienen nicht. Identische URLs fasst die Erweiterung zusammen. |
| Kaufbestätigung und Grenzen | Beim Nitro-Artikel ergaben 2 × 117,65 EUR netto eine Merklisten- und Warenkorbzeile von 235,30 EUR. Die Auswahl war bei zwei begrenzt. Vor dem Kauf war der Toast geschlossen. Nach Erfolg erschien „Dein Artikel wurde in den Warenkorb gelegt.“ Die lokale Ceres-Gegenprobe umfasst die abgelehnte und die akzeptierte Antwort. Der native Restmengenfehler nach diesem Erfolg steht oben. |
| Warenkorb und Checkout | Bei Nitro bestätigte der sichtbare Netto-Warenwert 235,29 EUR und der Mindestwert war erreicht. Nach Reduktion auf ein Stück fehlten bei 117,65 EUR noch 81,35 EUR. Beim Kaffeefilter wechselten der Netto-Warenwert 4,19 ↔ 2,10 EUR, der Fehlbetrag 194,81 ↔ 196,90 EUR, die Gewichte 0,208 ↔ 0,104 kg und die Ersparnis 11,78 ↔ 5,89 EUR ohne manuellen Reload. Die Nitro-Einzelposition zeigte eine UVP von 629,95 EUR. Der für die Schwelle verwendete Serverwarenwert kann rundungsbedingt vom Produkt aus gerundetem Nettostückpreis und Menge abweichen. Mit befülltem Gastkorb führte der Kasseneinstieg zur Anmeldung. Die früher nativ geprüfte angemeldete Kasse ist weiter unten dokumentiert. |
| Warenkorbraster und Logos | Je genau ein `o46-basket-layout` in DE, EN, FR, IT und ES, jeweils mit übersetztem Reservierungshinweis unmittelbar davor. Bei 1.908 CSS-Pixeln Dokumentbreite maßen beide Inhaltsspalten 750 px, die Mitte 16 px und die Außenränder rund 196 px. Die Textkante des Hinweises lag bei 195,87 px. Bei 388 CSS-Pixeln waren beide Spalten gestapelt, je rund 378 px breit und links wie der Hinweis um 5 px eingerückt. Kein horizontaler Überlauf. Die sichtbaren Zahlungsartenlogos im Footer standen lesbar in zwei Reihen. In keinem der fünf geprüften Warenkörbe gab es ein aufklappbares Gutscheinpanel. Ein Checkout-Logo im angemeldeten Händlerkontext wurde in diesem Lauf nicht beurteilt. |
| Suche, Filter und Historie | „Nike“ lieferte in DE, EN, FR, IT und ES je 29 Treffer. Direkte Seiten 1/2/3 zeigten in jeder Sprache 12/12/5 eindeutige Karten mit den gleichen Seitenanfängen. Alle Suchseiten trugen `NOINDEX,FOLLOW` und den Canonical ihrer Sprach-Suchbasis. Zurück/Vorwärts stellte 2350060 bzw. 2326621 als ersten Artikel wieder her. Infinite Scroll erweiterte die deutsche Liste von zwölf auf 29 eindeutige Artikel. Aufsteigender Preis und 1–50 EUR ergaben 27 Treffer. Mit NIKE und XS ergaben sich zwölf Treffer und zwölf Karten. Die URL behielt Preisgrenzen, Sortierung und beide Facetten-IDs 155 und 631. |
| Startseite, Aktionskarten und Matrix | Die englische Startseite zeigte in USD Listen mit sechs und 60 Karten, LIMITED-DEALS zwölf Karten. Die Stichproben zeigten Herstellerlogo, Größen, „Add to shopping cart“ und beschriftete Merklistenherzen. Produktlink und Quickview des Schals führten `currency=USD`. In der Quickview ergaben zwei Stück Grau/Schwarz zu 2,17 USD eine Zeile von 4,34 USD. Der Warenkorb übernahm dieselbe Farbe und Menge, der ausgewiesene Netto-Warenwert betrug 4,33 USD. Die PDP-Referenz Nitro zeigte 117,65 EUR und vor dem Kauf maximal zwei. Im deutschen Warenkorb waren vier Angebotspreise aus dem Empfehlungsbereich sichtbar. Die tatsächlich eingesetzten gespeicherten Templates und Slot-IDs lassen sich aus diesen ähnlichen Karten allein nicht eindeutig ableiten. |
| Header und Dialoge | Das ausgefüllte Herz maß auf Desktop und Mobil je 35 × 35 px, Farbe `rgb(222,68,58)`. Headerhöhe 64 bzw. 61 px, passend zum lokalen Vorher-/Nachher-Vergleich. Der Sprachdialog zeigte alle fünf Sprachen. Bei normaler Höhe entsprachen Scroll- und Innenhöhe auf Desktop 350/350 px und auf Mobil 330/330 px. Bei 296 px Dokumenthöhe standen 345 px Inhalt in einem 188-px-Bereich. Tab fokussierte Español und scrollte es sichtbar. Öffnen per Enter und Schließen per Escape funktionierten. Der Währungsdialog übernahm USD. Der Wechsel zu English per Tastatur behielt USD in URL und Header bei. |

### Grenzen, Bereinigung und Belege

- **Ausschließlich lokal geprüft.** Echter Wechsel zwischen zwei Händlerstaffeln ist weiter offen. Die Ceres-Fixture deckt den Wechsel von 5,00 auf 3,3333 EUR netto ab zwei Stück (Zeile 6,66 EUR), abweichende Mindestmengen und Bestellintervalle sowie das Ausblenden einer UVP mit anderer Preisbasis ab. Für Taglisten gelten die gemessenen Übersetzungs- und Herstellerpfadaufrufe von 15 auf einen bzw. 50 auf einen je Liste. Die Transferliste dokumentiert den separaten lokalen Vergleich der Kategorie-Serviceaufrufe. Millisekunden- oder Datenbankgewinne wurden nicht gemessen.
- **Externe Einschränkungen und fehlende native Nachweise.** Die Sitzung war ein Gast im Händler-Shop. Ein Vergleich derselben Variante zwischen zwei Händlerpreisgruppen, ein angemeldeter Checkout des aktuellen Kandidaten und ein nativer Kauf mit besonderem Mindest-/Intervallwert sind offen. Die endgültige Bestellvalidierung erfordert einen Abschluss, öffentliche ShopBooster-Hits und die kundensichere Cacheauslieferung einen geeigneten Produktionsnachweis. Ein Gutscheinwidget war in den Warenkörben nicht vorhanden. Die bereits bestehenden B2B-Trackingverträge wurden mit dem Commit nicht geändert. Eine echte Conversion, eine Zustellmessung und ein vollständiger Test sämtlicher gespeicherter ShopBuilder-Aufrufer gehörten nicht zu diesem Lauf.
- **Bewusste B2B-Logik.** Für den Mindestbestellwert zählen 199 EUR **netto** und die bestätigte Warenkorb-Nettosumme. Positionsrundung, Händler-Matrixkauf, Bestellintervalle und Prüfung der Vergleichbarkeit einer UVP sind Bestandteil des B2B-Kaufwegs.
- **Testbetrieb.** Die Startseite erreichte einmal die Wartefrist der Erweiterung und ließ sich danach auslesen. Beim Wechsel von der Nitro-PDP zur Merkliste wurde die Browserverbindung unterbrochen. Der wiederhergestellte Vorschautab war auf derselben PDP. Pluginset und Bestand wurden erneut geprüft, die Tests fortgesetzt und sämtliche eigenen Positionen entfernt. Der Warenkorb bestätigte seinen Leerzustand, die Merkliste nach Reload null Einträge. Zuletzt stand der Tab wieder auf der deutschen Ausgangskategorie in EUR mit „Outlet46de - B2B_dev“. Viewport und Vorschauwerkzeugleiste wurden zurückgestellt. Es liefen keine zusätzlichen Testbrowser oder Testworker.
- **Änderungen und Auslieferung.** Dieser Bericht und 15 native Screenshots sind die einzigen Änderungen im versionierbaren B2B-Arbeitsbaum. Alle lokalen Testprozesse sind beendet. Es gab keinen Eingriff in ShopBuilder-Inhalte, keine Bestands- oder Preisänderung und keine Bestellung. Kein Commit, Push, Merge, Sync, Deployment oder Live-Schalten durch Codex.

| Dezember-Aufnahmen | Desktop | Mobil oder Detail |
|---|---|---|
| Merkliste | [Gefüllt](Dezember-Merkliste-Desktop.jpg) · [Leer](Dezember-Merkliste-leer.jpg) | [Gefüllt](Dezember-Merkliste-Mobil.jpg) · [Leer](Dezember-Merkliste-leer-Mobil.jpg) · [Restmengenfehler](Dezember-Merkliste-Restmenge.jpg) |
| Warenkorb | [Zwei Spalten](Dezember-Warenkorb-Desktop.jpg) | [Gestapelt](Dezember-Warenkorb-Mobil.jpg) |
| Sprache und Währung | [Sprachauswahl](Dezember-Sprachdialog-Desktop.jpg) · [Währung](Dezember-Waehrungsdialog.jpg) | [Mobile Sprachauswahl](Dezember-Sprachdialog-Mobil.jpg) |
| Suche und Kategorie | [Kombinierte Filter](Dezember-Suche-kombiniert.jpg) | [Seite 214](Dezember-Kategorie-Grenze.jpg) · [Seite 215](Dezember-Kategorie-leere-Seite-215.jpg) |
| Aktionsliste und Quickview | [LIMITED-DEALS in USD](Dezember-Limited-Deals-USD.jpg) | [Matrix mit Auswahl](Dezember-Quickview-Matrix-USD.jpg) |

## Historische Abnahme vom 30. November 2026

**Stand der gezielten Nachabnahme vom 30. November 2026.** Die über die Chrome-Erweiterung geprüfte B2B-Vorschau „Outlet46de - B2B_dev“ auf Pluginset 427 liefert die Korrekturen an Preisfilter, Händlermatrix und Merklistenüberschrift aus. Vergleichsstand ist B2B `develop` bei `ce32228`. Die älteren Abschnitte dokumentieren die Erstabnahme und die anschließende lokale Korrektur.

[Bildübersicht](Bilduebersicht.jpg) · [Native Einzelmessungen](Messungen.json) · [Abgeglichener Commit- und Dateiverlauf](Git-Verlauf.txt) · [B2B-Transferliste](../B2B-OPTIMIZATION-TRANSFER.md)

## Gezielte Nachabnahme nach Bereitstellung auf 427

| Prüfpunkt | Beobachtung im deutschen B2B-Shop |
|---|---|
| Auslieferung | Die Chrome-Erweiterung zeigte geladene Ressourcen unter `427/guardiansbasicb2b/js/`. Die Kategorie verwendete `facets.min.js?v=3`, die Nitro-Artikelseite `item.min.js?v=30` und die Quickview `matrix.min.js?v=14`. |
| Preisfilter | Bei 3–20 EUR zeigte die Liste 1.131 Treffer, bei nur 3 EUR Mindestpreis 1.248, bei nur 20 EUR Höchstpreis 2.456. Die Übernahme führte jeweils zur gefilterten URL. Mit „OneSize“ (`3118`) und 3–20 EUR ergaben der sichtbare Trefferstand und der IO-Abruf jeweils 225. IO lieferte `id: "price"` mit beiden Grenzen. Die Oberfläche übernahm diese Antwort ohne Fehlermeldung. |
| Zurücksetzen und Navigation | Beide Grenzen ließen sich einzeln über den Filterchip entfernen. Zurücksetzen entfernte Preis und Größe und erhielt die Sortierung. Bei aufsteigendem Preis, OneSize und 3–20 EUR zeigten die ersten beiden Seiten je zwölf eindeutige Artikel, mit den ersten IDs 2349967 und 2349972. Zurück und Vorwärts stellten die jeweilige Liste wieder her. Beim Scrollen wuchs die Liste auf 36 eindeutige Artikel. |
| Verzögerter Aufbau und Abrufe | Vor dem Öffnen enthielt die Größengruppe null Checkboxen, beim ersten Öffnen 198 und nach erneutem Öffnen weiterhin 198. Beim Tippen und Öffnen erschien keine Zählanfrage. Zur Kombination erschien eine Facetten-URL mit `facets=3118`, beiden Preisgrenzen, `categoryId=60` und `countsOnly=1`. Die Erweiterung fasst identische URLs zusammen. Die exakte Häufigkeit je identischer URL ist deshalb nur im lokalen Browserfixture belegt. |
| Variante 1449777 | Auf der PDP hatte das Nitro Cannon 203 cm Bestand 2, Variantenmaximum 1.000 und einen Nettorohpreis von 117,64705882353 EUR. Aus 117,65 EUR Stückpreis ergaben sich bei Menge zwei 235,30 EUR in Zeile und Matrixsumme. IO bestätigte Menge 2 und Stückpreis 117,65 EUR. Die Warenkorbposition zeigte 235,30 EUR. |
| Verfügbare Menge | Mit zwei Stück im Warenkorb waren PDP und Quickview bei Maximum 0 gesperrt. Nach Verringerung auf ein Stück zeigten beide wieder Maximum 1 und eine aktive Auswahl. Bei einem zweiten Artikel mit zwei Matrixzeilen enthielt ein gemeinsamer Batch die Varianten 1454789 und 1454790. Ein eigener Einzelabruf je Zeile erschien nicht. Eine engere Grenze durch das Variantenmaximum wurde zusätzlich im lokalen Matrixfixture geprüft. |
| Merkliste | Desktop und mobile Chrome-Ansicht zeigten jeweils genau eine H1 im DOM und genau eine sichtbare H1 „Merkliste“. Sie stammte aus dem vorhandenen ShopBuilder-Textwidget. |

Nach Entfernen der Testvariante war ausschließlich die ursprüngliche Position 2351889 mit fünf Stück und insgesamt 7,45 EUR netto im Warenkorb. Eine zusätzliche Wiederholung der mobilen Ansicht brach wegen einer Zeitüberschreitung der Erweiterung ab. Der letzte sichtbare Tabstand war die Merkliste. Die Rückkehr zur Kategorie und der letzte Viewport-Reset ließen sich anschließend nicht bestätigen.

## Frühere Nachprüfung auf 427 und lokale Korrekturen

### Preisfilter

Der deutsche Gast-Tab mit EUR blieb nach „Anwenden“ und „Erneut versuchen“ auf der ungefilterten Kategorie 60. Die Erweiterung zeigte die Anfrage `GET /rest/io/facet/?query=&facets=&priceMin=3&priceMax=20&categoryId=60&countsOnly=1`. Der direkte Abruf derselben Ressource im selben Vorschautab lieferte `data.itemList.total = 1131` und `data.facets`. Die Preisfacette hatte `id: 8`, `type: "price"` und `values: [{"id":"price","priceMax":20,"priceMin":3}]`. Nur Mindestpreis 3 lieferte 1.250 Treffer und nur das Feld `priceMin`. Nur Höchstpreis 20 lieferte 2.457 Treffer und nur `priceMax`. Die Checkbox-Facetten enthielten numerische Wert-IDs, Namen und Trefferzahlen.

Die Route `io/facet` führt zu `FacetResource::index`. Sie reicht beide Grenzen an die Facetten- und Listensuche weiter. Bei Kategorien verwendet sie `CategoryItems`, bei Textsuchen `SearchItems` beziehungsweise den vorhandenen englischen Suchpfad für IT/ES. Die Zählanfrage setzt die Listengröße auf null und bündelt die Suchaufträge. Der Erfolgspfad liefert `ResponseCode::OK` (HTTP 200). Der numerische Transportstatus des ursprünglichen XHR war über die Erweiterung nicht einsehbar.

Bereits im ursprünglichen B2B-Import `9fd71bc` gingen beide Grenzen an dieselben Suchfactories. Die IO-Referenz berücksichtigt die verfügbaren Verkaufspreise des Kunden über `hasPriceForCustomer` und rechnet Preisgrenzen für den Index über `CurrencyConverter` und `VatConverter` um. Die numerische Kundenklasse war im Storefront-Test nicht sichtbar. Der lokale B2C-Client und der heutige B2B-`main` enthalten ebenfalls die pauschale Checkbox-Prüfung. In B2B ist sie seit `fc5a52a` nachweisbar. Der Fehler ließ sich mit der gültigen Antwort vor jeder weiteren Suche erklären. Lokal validiert der Client Preisintervalle anhand ihrer Grenzen. Für Checkboxen gelten weiter die bisherigen ID-, Namens- und Zählprüfungen. Eingabeverzögerung, DOM-Aufbau beim Öffnen, Requestzahl und Suchfactory bleiben erhalten. [Client](../../resources/js/facets.js) · [PHP-Ressource](../../src/Resources/FacetResource.php)

### Händlermatrix

Die alte Eingabegrenze kannte Bestand und Variantenmaximum. Die vorhandene Warenkorbmenge wurde erst vor dem POST gelesen. Lokal verwenden PDP und Quickview für Anzeige, Eingabegrenze und Schreibprüfung dieselbe Restmengenregel. Bestätigte Warenkorbzeilen werden je Variations-ID summiert. Eine ausgeschöpfte Zeile zeigt null und sperrt die Eingabe. Ceres-Initialdaten, die zentrale Warenkorbsynchronisierung und die IO-Änderungsantwort liefern die Mengen. Fehlen bestätigte Zeilen bei einem möglicherweise gefüllten Warenkorb, teilen sich die geöffneten Matrizen einen Positionsabruf. Bis zur Bestätigung ist die Mengenauswahl gesperrt. Die frische Prüfung vor dem Batch-POST und die serverseitigen Grenzen bleiben aktiv. [Matrix](../../resources/js/matrix.js)

Variante **1449777**, Nitro Cannon 203 cm, lieferte im nativen Batch **117.64705882353 EUR** bei Bestand zwei. Die IO-Einzelprojektion bestätigt `prices.default.isNet = true`, den formatierten Stückpreis von 117,65 EUR und Kundenklassen- und Kategorierabatt von null. Die einzige gelieferte Staffel beginnt bei einem Stück und hat denselben Preis. Die alte Matrix multiplizierte den Rohwert und formatierte 235,29411764706 zu 235,29 EUR. IO rundet beim Aufbau der Netto-Warenkorbposition den umgerechneten Stückpreis auf zwei Stellen. Ceres multipliziert diesen Positionsstückpreis mit der Menge. Die lokale Matrix erhält das Netto-Kennzeichen aus derselben IO-Preisprojektion und ergibt **2 × 117,65 = 235,30 EUR**. Die Rundung gilt auch für den gewählten Nettostaffelpreis. Der bestätigte Warenkorbwert `itemSumNet` bleibt eine eigenständige Servergröße. Rabatte oder Bundle-Aufschläge, die IO erst bei der Buchung bestimmt, sind vorher nicht verbindlich vorhersagbar. [Batch-Projektion](../../src/Resources/VariationBatchResource.php) · [Regressionstest](../../tests/matrix_availability.cjs)

Für das hinterlegte Händlerkonto ergab die erste Stichprobe keinen Artikel mit einer zweiten Preisstufe. Bei der Nachprüfung ergab auch die Katalogsuche nach „Staffelpreis“ null Treffer. Das belegt keine Sortimentsvollständigkeit. Der Vergleich von gespeichertem Stückpreis, Position und Gesamtersparnis unterhalb, bei und oberhalb einer **echten** Staffelgrenze bleibt offen.

Zur Gegenprobe wurden die zwei Snowboards im Vorschaukorb erneut gebucht. Der beobachtete IO-Endpunkt `GET /rest/io/basket/items/` lieferte für genau diese Testposition `variationId = 1449777`, `quantity = 2` und `price = 117.65`. Die sichtbare Position betrug 235,30 EUR. Anschließend wurde ausschließlich diese Position entfernt. Der ursprüngliche Korb zeigte wieder 7,45 EUR netto und 191,55 EUR Restbetrag.

### Merkliste und LiveShopping

Auf der verknüpften Inhaltskategorie gaben das Theme und das gespeicherte ShopBuilder-Widget je eine H1 aus. Die Ceres-Merklistenkomponente erzeugt diese Titel nicht. Lokal verwendet die verknüpfte Seite die vorhandene ShopBuilder-H1. Fehlt diese, gibt das Theme den Kategorietitel aus. Der redaktionelle Inhalt bleibt erhalten. Für die beobachtete Widget-Konfiguration ist keine Änderung im Builder erforderlich. [Kategorie-Template](../../resources/views/Category/Content/CategoryContent.twig)

Beide Titel waren nativ sichtbar. Der erste stand in `h1.category-title.center.content-title`, der zweite im gespeicherten Textwidget unter `.widget.widget-text .widget-inner > h1`.

Nach der Umstellung lieferte der geöffnete Warenkorb **ein** gemeinsames Grid mit vier Angeboten in der Reihenfolge 2351189, 2350137, 2350090 und 2351260. Desktop lagen vier Karten mit rund 332 CSS-Pixeln Breite in einer Reihe, mobil zwei mit je 185 Pixeln. Alle vier Plätze waren aktiv. Die Zentrierung einer unvollständigen Reihe ist daher nur lokal belegt. Merken und Entfernen, Quickview und Matrixkauf funktionierten. Ein Stück der Testvariante 1450877 änderte den Nettowert von 7,45 auf 9,44 EUR, die Ersparnis von 22,50 auf 35,50 EUR, das Gewicht von 0,100 auf 0,675 kg, den Restbetrag von 191,55 auf 189,56 EUR und die Kopfzeile von fünf auf sechs Stück. Nach Entfernen der eigenen Position waren die Ausgangswerte wiederhergestellt.

### Auslieferung und Prüfumfang

Der Skriptexport der Chrome-Erweiterung lehnte den Ressourcentyp ab. Auch der direkte Aufruf des beobachteten CDN-Skripts wurde im Vorschautab blockiert. Die nativen JS-Hashes bleiben offen. Die drei CSS-Hashes der ersten Abnahme sind bestätigt. Lokal wurden die gebauten Skripte und ihre Manifest-Hashes abgeglichen. Die neuen Versionen sind Facetten v3, Matrix v14 und Artikel v30. Die Vorschau verwendete beim Test Facetten v2, Matrix v13 und Artikel v29.

| Gezielte lokale Prüfung | Ergebnis |
|---|---|
| Preisfilter, Facetten und Navigation | 44 Browserfälle bestanden, 0 Fehler, 35 simulierte Zählanfragen. Für jede Preisübernahme genau eine Anfrage. Die Stichproben decken DE, EN, FR, IT, ES und die 13 im Vorschau-Währungsmenü angebotenen Währungen ab. Nur Mindestpreis, nur Höchstpreis, Bereich, Kombination, Entfernen, Sortierung und Seitenrücksetzung geprüft. |
| Facettenantwort und Seitenhistorie | Quelle und Min-Datei akzeptierten gültige Intervalle und lehnten ungültige Daten ab. Retry, Abbruch und verspätete Antwort bestanden. Zurück/Vorwärts mit aktivem Preisbereich bestanden. Zusätzlich 30/30 lokale Infinite-Scroll-Fälle mit Wiederherstellung aus dem Browsercache. |
| Suchressource | 798 bestehende Assertions über 35 Sprach- und Abfragekombinationen sowie 117 Facettenfälle mit 333 weiteren Assertions bestanden. Die lokale Suchausführung verwendet Fixtures. |
| Matrix | Restmengen, nachträglich eintreffende Daten, Wiederfreigabe nach Entnahme, Preisstaffeln 1 → 2 → 3 → 1, Nettorundung und Brutto-Gegenprobe bestanden. 360 Matrixfälle über fünf Sprachen und neun Variantenzahlen, 16 Abrufszenarien, 15 Schreib-/Währungsszenarien und 24 Quickview-/PDP-Szenarien bestanden. |
| Warenkorb und PHP | 21 Warenkorb-Synchronisationsfälle bestanden. Batch-Projektion mit acht Varianten, einer Multi-Suche und sechs Eingabefällen bestanden. PlentyONE-stable7-Prüfung mit 18 PHP-Dateien und neun Kontrollen bestanden. |
| Überschriften, Assets und Diff | Je acht Überschriftenkonstellationen unter Twig 2.16.1 und Twig 3.30.0 bestanden, einschließlich Beschreibung, fehlender Builder-H1 und normaler Kategorie. Asset-Prüfung ohne Abweichung. `git diff --check` bestanden. |

Die Änderungen liegen ausschließlich im lokalen Arbeitsbaum. Die native Abnahme der neuen Versionen setzt deren spätere Auslieferung durch den Betreiber voraus.

## Auslieferung und Prüfgrundlage

| Prüfpunkt | Ergebnis |
|---|---|
| Aktives Set und Modus | Vorschauleiste mit ausgewähltem B2B-Dev-Set. Beobachtete Theme-URLs auf Kategorie, PDP, Warenkorb und Kasse verwenden `/plugin/427/guardiansbasicb2b/`. Der ältere öffentliche Test betraf Set 426. |
| Branch, Version und Kompilierung | Lokal stimmen `develop` und der vorhandene Ref `origin/develop` auf `564181565da2410f24e907490684cec0a29456b8` überein. Das Pluginmanifest nennt 1.0.7. CSS und ausgeliefertes Widget passen zum Stand. Der genaue serverseitige Git-Ref und die PlentyONE-Buildmeldung waren im Storefront-Tab nicht sichtbar. |
| CSS | Alle drei nativen Dateien über die Erweiterung exportiert und bytegenau per SHA-256 bestätigt. `main.min.css` v45, `checkout.min.css` v3, `contact-widget.css` v3. Die vollständigen Hashes stehen in den Einzelmessungen. |
| JavaScript | Acht manifestierte JS-Pfade mit passender Version beobachtet. Core v55, Kategorie v13, Artikel v29, Matrix v13, Main v8, Facetten v2, jQuery v1 und MagicZoom v1. Der Assetexport der Erweiterung unterstützt keine Skriptdateien. Für `vue.min.js` v6 fehlt auch ein nativer Abruf. Der aktuelle Selektor in `PageDesign.twig` verwendet für die geprüften Ceres-Seiten Main. |
| Vollständigkeit | 12/12 lokale Dateien passen zum Manifest. Nativ sind 11/12 versionierte Pfade und 3/12 Datei-Hashes nachgewiesen. Historische CDN-Pfade, HTTP-Status jeder einzelnen Ressource und ein vollständiger Fehlerfreiheitstest bleiben offen. |
| Historie | Vom ursprünglichen Import `9fd71bc` bis zum Prüfstand 128 Folgecommits, 340 netto geänderte Dateien. Seit dem gemeinsamen Vorfahren von heutigem `main` und `develop`, `1f154b9`, sind es 19 Develop-Commits und 181 netto geänderte Dateien. Der beigefügte Verlauf enthält die Dateibewegungen pro Commit. |

Für den Abgleich wurden die beiden B2B-Changelogs, die Transferlisten in beiden Repositories, die früheren Paketberichte und die vorhandenen Testprogramme herangezogen. Der öffentliche B2B-Smoke-Test vom 23. November galt für `1f154b9`. Der B2C-Bericht vom 29. November belegt B2C-Set 428. Dessen Ergebnissen wurden keine nativen B2B-Prüfpunkte gutgeschrieben. [Manifest](../../resources/asset-manifest.json) · [Changelog DE](../../meta/documents/changelog_de.md) · [Changelog EN](../../meta/documents/changelog_en.md)

## Festgestellte Fehler und Abweichungen

| Priorität | Bedienablauf, Erwartung und tatsächliches Ergebnis | Ursache und empfohlene Korrektur |
|---|---|---|
| **P2 · Preisfilter blockiert** | DE → Alle Artikel → Preis → 3 bis 20 EUR → Anwenden. Erwartet waren eine Trefferzahl und eine gefilterte Liste. Die URL blieb unverändert. „– Produkte anzeigen“ blieb deaktiviert. „Erneut versuchen“ führte erneut zu „Filter konnten nicht aktualisiert werden“. Größenfilter waren im selben Tab erfolgreich. [Screenshot](Preisfilter-Fehler.jpg) | Das Theme schaltet im Fehlerpfad die Übernahme ab. Der Browser beobachtete `/rest/io/facet/`. Ohne Status und Antwortkörper bleibt die Ursache zwischen Transport, Server und Antwortvalidierung offen. Den realen Preisfilter-Response mit dem erfolgreichen Größenfilter vergleichen und die Ursache vor der Validierung korrigieren. [Client](../../resources/js/facets.js) · [Ressource](../../src/Resources/FacetResource.php) |
| **P2 · ShopBuilder verwendet das neue Warenkorbraster noch nicht** | Im Warenkorb standen vier Karten in vier separaten `.widget-code`-Hüllen und vier Bootstrap-Spalten. Keine Karte lag in `.o46-live-grid-four`. Erwartet war eine gemeinsame Liste. Desktop zeigte vier Karten à 312 CSS-Pixel, Mobil zwei Karten à 185 CSS-Pixel pro Reihe. [Desktop](Warenkorb-Einzelwidgets.jpg) · [Mobil](Warenkorb-Einzelwidgets-mobil.jpg) | Das bereitgestellte Markup entspricht den bisherigen Einzelwidgets. Für die Umstellung die vier Einzelwidgets im ShopBuilder durch das eine vollbreite Code-Widget mit den IDs 7–10 aus der Transferliste ersetzen. Die neue Zentrierung und der gemeinsame Attributabruf sind erst damit nativ abnehmbar. [Ausgabe des Grids](../../resources/views/Category/Item/Partials/CategoryGridOnly.twig) |
| **P3 · Matrix zeigt vor dem Hinzufügen zu viel Restmenge an** | Variante 1449777 hat Bestand zwei. Die direkte Eingabe drei wurde auf zwei begrenzt. Nach zwei tatsächlich gespeicherten Stück akzeptierte die erneut geöffnete PDP noch ein weiteres Stück als Auswahl und zeigte 117,65 EUR an. Beim Klick auf „In den Warenkorb“ sprang die Auswahl auf null. Im Warenkorb blieben zwei Stück. [Matrix vor dem Klick](PDP-Restmenge.jpg) | Die Eingabegrenze verwendet den Variantenbestand. Erst unmittelbar vor dem Schreiben zieht `preClampItemsAgainstBasket` die vorhandene Korbmenge ab. Für die Anzeige den bereits bestätigten Korbstand berücksichtigen, die Prüfung vor dem Schreiben beibehalten. [Matrix](../../resources/js/matrix.js) |
| **P3 · Ein Cent Unterschied zwischen Matrix- und Warenkorbzeile** | Dieselbe Variante kostet sichtbar 117,65 EUR pro Stück. Für zwei Stück zeigte die Matrix 235,29 EUR, die gespeicherte Warenkorbzeile 235,30 EUR. Mit der Ausgangsposition von 7,45 EUR betrug der bestätigte Netto-Warenwert 242,74 EUR. [Warenkorb](Warenkorb-erreicht.jpg) | Die Matrix multipliziert den numerischen Variantenpreis vor der Währungsformatierung. Die Ceres-Zeile multipliziert den Positionsstückpreis. Die angezeigten Werte belegen unterschiedliche Rundungsergebnisse. Vor einer Änderung die Präzision der gelieferten IO-Felder abgleichen und eine einheitliche Darstellung der bestätigten Positionssumme festlegen. [Matrixberechnung](../../resources/js/matrix.js) |
| **P3 · Doppelte Hauptüberschrift der Merkliste** | `/merkliste/` zeigt „MERKLISTE“ und „Merkliste“ als zwei sichtbare H1, auch bei leerer Liste. Die Seite ist `NOINDEX,FOLLOW`. [Screenshot](Merkliste-doppelte-H1.jpg) | Eine H1 stammt aus dem Kategorietitel, die zweite liegt im ShopBuilder-Widget. Einen der Titel als nachgeordnete Überschrift ausgeben. Die konkrete Builder-Zuweisung wurde nicht geöffnet. [Kategorie-Template](../../resources/views/Category/Content/CategoryContent.twig) |

## Händlermatrix und Kaufeinstiege

Die Ausgangsposition im Gastkorb war Artikel 2351889 mit fünf Stück und 7,45 EUR netto. Sie blieb während der Abnahme erhalten. Die Tabellen nennen die im DOM der Matrix ausgewählten Varianten-IDs. Menge, Farbe beziehungsweise Größe und Beträge wurden anschließend im regulären Warenkorb abgelesen. Als technische Belege liegen das gerenderte Ergebnis der Ceres-Verarbeitung und die beobachteten IO-Ressourcenpfade vor. Die verwendete Erweiterung stellte die ursprünglichen POST-Antwortkörper und HTTP-Header nicht bereit. Eine unabhängige Verifizierung aller numerischen IDs **im Antwortkörper** steht aus.

| Kaufaktion | Variante und Bestätigung | Netto-Warenwert nach Hinzufügen |
|---|---|---:|
| Kategorie → Quickview → Matrix-Mehrfachkauf | Lakeville 1454789 Dunkellila/Rosa und 1454790 Grau/Schwarz, je ein Stück zu 1,99 EUR. Zwei getrennte Positionen, Header sieben Stück und 13,60 EUR brutto. | 11,43 EUR |
| Suchkarte → Quickview | NIKE 1441155, S/Schwarz, ein Stück zu 7,50 EUR. Header sechs Stück und 17,79 EUR brutto. | 14,95 EUR |
| Startseiten-LiveShopping | 1443440, ein Stück zu 0,42 EUR. Header sechs Stück und 9,37 EUR brutto. | 7,87 EUR |
| Reguläre Startseitenliste | 1454714, ein Stück zu 1,50 EUR. Header sechs Stück und 10,65 EUR brutto. | 8,95 EUR |
| PDP → Händlermatrix | Nitro 1449777 zuerst ein Stück, dann ein weiteres Stück. Eine Position mit Menge zwei. | 125,10 → 242,74 EUR |
| PDP-Empfehlung | 1378097, XS, ein Stück zu 3,50 EUR. Header sechs Stück und 13,03 EUR brutto. | 10,95 EUR |
| Merkliste | Eigene gemerkte Variante Grau/Schwarz, ein Stück zu 1,99 EUR, anschließend regulär entfernt. | 9,44 EUR |
| Durch Infinite Scroll angehängte Karte | 1454733, ein Stück zu 7,50 EUR. Header sechs Stück und 17,78 EUR brutto. | 14,95 EUR |
| Angebotskarte im bereits geöffneten Warenkorb | Zeller 1450877, ein Stück zu 1,99 EUR. Position, Meter, UVP, Gewicht und Ersparnis erschienen ohne Seitenwechsel. | 9,44 EUR |

Der Etnies-Schuh 2350549 hatte zwölf unterscheidbare Größenzeilen und Obergrenzen von 16 bis 58 Stück. NIKE 2348298 hatte drei bestellbare Größen-/Farbkombinationen mit Grenzen von 9, 27 und 68 Stück. Die Lakeville-Zeile 1454783 mit Bestand null war gesperrt und erschien nicht im Merklistenpicker. Ein absichtlich unverkäuflicher Artikel mit **positivem** Bestand und die zugrunde liegenden Datentypen sind nur lokal belegt. Die sichtbaren Preise und die Batch-Ressource wurden nativ bestätigt.

Für das freigegebene Konto zeigte keiner der gezielt untersuchten Artikel eine zweite ausgewiesene Preisstufe. Der Betreiber konnte keinen aktuellen Referenzartikel nennen. Ein nativer Preiswechsel über eine Staffelgrenze sowie ein Vergleich derselben Variante zwischen zwei Händlerpreisgruppen bleiben offen. Lokale Vorwärts- und Rückwärtstests für Preisstaffeln, numerische Preisstrings und Verkäuflichkeit bestehen als separate Nachweise. Für die kurzlebige Erfolgsmeldung fehlt für mehrere Kaufeinstiege eine eigene Textaufnahme. [Batch-Ressource](../../src/Resources/VariationBatchResource.php) · [Lokaler Matrixtest](../../tests/matrix_availability.cjs) · [Einzelmessungen](Messungen.json)

## Mindestwert und Checkout-Widgets

Das im Tab ausgelieferte Inline-Skript verwendet `const limit = 199` und `basket.itemSumNet`. Es enthält keinen eigenen Fetch, XHR, Web-Storage-Cache oder Timer. Das bestätigt auch die Twig-Korrektur aus `5641815`, die sich über die statischen Assetversionen allein nicht erkennen lässt. [Widget](../../resources/views/Basket/Partials/CheckoutWidgets.twig)

| Beobachtung | Netto-Warenwert | Mindestwertanzeige | Gesamtgewicht | Ersparnis |
|---|---:|---|---:|---:|
| Deutscher Ausgangskorb | 7,45 EUR | 191,55 EUR fehlen, 3,74 % | 0,100 kg | 22,50 EUR |
| Zwei verschiedene Schalfarben ergänzt | 11,43 EUR | 187,57 EUR fehlen, 5,74 % | 2,102 kg | 38,42 EUR |
| Grau/Schwarz von eins auf zwei erhöht | 13,42 EUR | 185,58 EUR fehlen, 6,74 % | 3,103 kg | 46,38 EUR |
| Nur eine Warenkorb-Angebotskarte ergänzt | 9,44 EUR | 189,56 EUR fehlen, 4,74 % | 0,675 kg | 35,50 EUR |
| Zwei Snowboards ergänzt | 242,74 EUR | Erreicht, 100 % | 2,102 kg | 1.047,10 EUR |
| Von zwei Snowboards auf eins reduziert | 125,10 EUR | 73,90 EUR fehlen, 62,86 % | 1,101 kg | 534,80 EUR |
| Eigene Positionen entfernt | 7,45 EUR | 191,55 EUR fehlen, 3,74 % | 0,100 kg | 22,50 EUR |

Eine Schalposition mit zwei Stück zeigte 2,002 kg und 19,90 EUR Zeilen-UVP, die andere 1,001 kg und 9,95 EUR. Im CHF-Warenkorb blieb der EUR-Meter verborgen. Nettowarenwert 6,82 CHF, UVP 27,42 CHF, Ersparnis 20,62 CHF, Gewicht 0,10 kg. Nach Rückwechsel erschien wieder der erwartete EUR-Meter.

| Sprache | Restbetrag im Warenkorb bei gleicher Ausgangsposition | Kasse oberhalb der Grenze |
|---|---:|---|
| DE | 191,55 EUR | Mindestbestellwert erreicht. |
| EN | 191,55 EUR | Minimum order value reached. |
| FR | 191,61 EUR | Minimum de commande atteint. |
| IT | 191,73 EUR | Minimo d’ordine raggiunto. |
| ES | 191,67 EUR | Has alcanzado el pedido mínimo. |

Alle fünf Sprachversionen zeigten 199,00 EUR. Die beobachteten Restbeträge variierten mit dem Shopkontext. Die serverseitige Ursache der unterschiedlichen Landesbeträge wurde nicht bestimmt. Im angemeldeten deutschen Konto blieb die Kasse auch bei 7,45 EUR netto erreichbar und zeigte korrekt den Fehlbetrag. Damit ist das Öffnen der Kasse erlaubt. Über die endgültige PlentyONE-Bestellvalidierung lässt sich daraus keine Aussage ableiten. Es wurde keine Bestellung abgeschickt.

Die exakten Centgrenzen 198,99 / 199,00 / 199,01 EUR, Fremdwährungen über CHF hinaus, vollständige Bundle-Sonderfälle, fehlende Gewichte, null Ersparnis und ein allein platziertes Gewichts-Widget sind lokal geprüft. Für diese Fälle lag keine entsprechende native Warenkorbkonstellation vor. [Lokale Widgetfälle](../../tests/checkout_widget_cases.cjs)

## Merkliste und Kundentrennung

- Gastkarte öffnete den Picker mit genau den zwei kaufbaren Schalfarben. Nach Merken von Grau/Schwarz wechselte das Herz auf Entfernen. Seitenwechsel und Reload erhielten die Variante. Der Kauf aus der Merkliste buchte Grau/Schwarz.
- Ein zweiter Tab desselben Chrome-Browsers erkannte den gemerkten Artikel. Das Kartenherz entfernte ihn ohne Popup. Der erste Tab verlor den Eintrag, auch nach Reload blieb die Gastmerkliste leer.
- Im freigegebenen gespeicherten Konto wurde eine eigene Schalfarbe gemerkt. Sie überstand den Reload und war nach Logout als Gast vorhanden. Der Gast entfernte sie und merkte stattdessen das Mistral-Kissen. Nach Reload und erneuter, über die Schaltfläche „Ausloggen“ bestätigter Anmeldung war nur der neue Eintrag vorhanden. Er wurde entfernt.
- Mit zwei gemerkten Farben entfernte das PDP-Herz nach Auswahl von Grau/Schwarz nur diese Farbe. Dunkellila/Rosa blieb erhalten. Nach erneutem Hinzufügen über die Quickview entfernte das aggregierte Kartenherz beide Farben auf einmal, ohne Dialog.
- Es gab ein freigegebenes Konto. Zweites Konto, andere Preisgruppe und eine kundenübergreifende Kontrolle gemeinsam genutzter HTML-Antworten bleiben offen.

## LiveShopping, Navigation, Sprache und SEO

Die erste Startseitenliste enthielt sechs Angebote, die zweite 60 Karten. Beim ersten Bild der Angebotsliste war `loading=eager` gesetzt. Sechs Produktbilder waren geladen. Die lokale ID-Vorgabe 1–6 und die Warenkorbvorgabe 7–10 stehen im Twig. Die gerenderten Produkt-IDs sind von den internen LiveShopping-Slot-IDs zu unterscheiden. Exakte aktive Slotreihenfolge, abgelaufene Angebote und die Zentrierung unvollständiger Reihen ließen sich im bereitgestellten Inhalt nicht vollständig beobachten. Das neue Warenkorb-Include steht in der [Transferliste](../B2B-OPTIMIZATION-TRANSFER.md).

| Bereich | Native Beobachtung |
|---|---|
| Kategorie und Facetten | „Alle Artikel“ initial zwölf Karten. Vor Öffnen der Größenfacette sieben Checkboxen im gesamten Dokument, davon keine sichtbar. Nach erstem Öffnen 205 insgesamt, 198 sichtbar. Schließen machte sie unsichtbar, Wiederöffnen ergab erneut 205. Im Inventar erschien beim Öffnen kein neuer Facetten-Endpunkt. Andere Hintergrundressourcen wurden beobachtet. Wiederholungen derselben Request-URL sind so nicht zählbar. |
| Filter, Sortierung und Historie | OneSize allein und OneSize plus XS lieferten aktive Filter und gefilterte Treffer. „Alle Filter zurücksetzen“ stellte die Ausgangsliste her. Höchster Preis sortierte die Treffer und setzte `sorting.price.avg_desc`. Sortierte und gefilterte Kategorie waren `NOINDEX,FOLLOW` mit Canonical auf die Kategorienbasis. Der Preisfilter scheiterte wie oben beschrieben. |
| Paginierung und zusätzliche Karten | Direkte Kategorieseite 2 hatte zwölf Karten und einen selbstreferenziellen Canonical. „Zurück“ stellte Seite 1 mit dem ursprünglichen ersten Artikel her. Scrollen zur letzten Karte hängte zwölf weitere an. Danach 24 unterschiedliche Artikel-IDs. |
| Suche | „Nike“ lieferte in DE, EN, FR, IT und ES jeweils 31 Treffer, 24 Karten auf der ersten und sieben auf der zweiten Seite. In IT und ES waren vor Absenden Suchvorschläge sichtbar. Lokalisierte Such-H1, DE `NOINDEX,FOLLOW` und Canonical auf `/search/`. Die deutsche Suchseite hatte im geprüften DOM keine Description. Die Kategorie-Seitengröße von zwölf gilt hier nicht. |
| Weitere Navigation | Marken A–Z → NIKE zeigte acht Karten. Herren als eigener Kategorieeinstieg aufgerufen. Der Sprachdialog bot fünf Sprachen. Die Auswahl „Italienisch“ öffnete `/it/tutti-gli-articoli/` mit `lang=it`. Ein vollständiger Durchlauf aller Unterkategorien und ihrer Sprachziele liegt nicht vor. |
| SEO und strukturierte Daten | Die Stichprobe umfasste Startseite, Kategorie, Filter, Sortierung, Suche, Marke, PDP, Login, Merkliste, Warenkorb und Kasse. Canonical und die fünf Sprachalternativen waren vorhanden. Beim geprüften Lakeville-Angebot standen EUR 1.99 und `InStock` im JSON-LD. Kein Preisablaufdatum und keine Höhe/Breite/Tiefe bei diesem Product. Private Seiten hatten NOINDEX. Doppelte H1 auf der Merkliste, keine sichtbare H1 auf der geprüften Kasse. Erfasst wurde der Browser-DOM. Ein vollständiger Vergleich mit dem ursprünglichen HTTP-HTML ist offen. |

## Tracking, ShopBooster und Performance

Beim Produkt 2351891 enthält das ausgelieferte Inline-Skript den Produkt-ID-Push in den dataLayer. Auf der geprüften Warenkorbseite fand sich kein Inline-Push mit dem projektspezifischen Empfängerfeld `wkbidlistcomma`. In der DOM- und Ressourcenstichprobe gelang kein positiver Aktivierungsnachweis für idealo, Adtraction, Salenti, Google-Ads-Kaufereignisse oder Newsletter2Go-Bestelltracking. Der separate GET-Endpunkt `/trackings` ist im Projekt registriert. Sein Abruf als Folge eines echten Bestellabschlusses und die externe Zustellung wurden nicht ausgelöst. Die früheren lokalen Vergleiche umfassen je Twig-Engine 84 Partner-Empfangspaare, zwölf Google-Ads-/Newsletter2Go-Paare und neun Endpunktfälle. Ein Consent-Wechsel für externe Übertragungen wurde nicht vorgenommen. [Produkt-Push](../../resources/views/Item/SingleItem.twig) · [Warenkorb-Push](../../resources/views/PageDesign/Components/googletagpushwkb.twig) · [Endpunkt-Template](../../resources/views/PageDesign/Components/Trackings.twig)

Das Preview erlaubt keinen belastbaren Nachweis öffentlicher ShopBooster-Hits, gemeinsamer Cache-Keys, neutraler ausgelieferter HTML-Bytes oder der Händlerpreistrennung im öffentlichen Cache. Das Assetinventar zeigte private Merklistenressourcen, einschließlich eines gemeinsamen Basket-Pfads im Listing. Ohne vollständiges Netzwerkprotokoll ist die genaue Zahl mehrfacher Requests je URL offen.

Die folgende **einmalige Messfahrt** erfasst die Dauer vom Navigationsauftrag der Chrome-Erweiterung bis zum sichtbaren Prüfziel. Darin steckt auch die Laufzeit der Erweiterung. Die Skript-/CSS-Zahlen sind Einträge im Assetinventar. Die Zeichenanzahl bezieht sich auf den serialisierten, bereits gerenderten DOM. TTFB, LCP, CLS, übertragene HTML-Bytes, tatsächliche HTTP-Requestzahl und Server-/Datenbankzeiten waren über den zugelassenen Zugriff nicht messbar.

| Prüfziel | Zeit bis zum Prüfziel | DOM-Elemente | DOM-Zeichen | Skripte / CSS |
|---|---:|---:|---:|---:|
| Startseite | 4.761 ms | 3.336 | 504.659 | 11 / 2 |
| Alle Artikel | 2.037 ms | 1.669 | 295.363 | 10 / 2 |
| Gefilterte Kategorie | 1.883 ms | 1.679 | 293.227 | 10 / 2 |
| Suche | 2.304 ms | 2.139 | 335.451 | 10 / 2 |
| PDP mit aktiver Matrix | 3.246 ms | 1.674 | 306.159 | 12 / 2 |
| Marken A–Z | 1.973 ms | 3.274 | 546.679 | 11 / 2 |
| Merkliste | 1.592 ms | 1.956 | 419.335 | 13 / 3 |
| Warenkorb | 3.050 ms | 2.454 | 506.541 | 20 / 4 |
| Kasse | 3.271 ms | 3.152 | 720.595 | 25 / 5 |
| Quickview / aktive Matrix | 1.622 / 3.808 ms ab Kartenklick | 2.154 | — | 14 / 2 |

In der Quickview wurde ein Pfad für den Variantenbatch und der private Basket-Pfad beobachtet. Das begrenzte Konsolenfenster am Schluss enthielt nach Ausklammern der ausgeschlossenen Anbieter 27 sonstige Warnungen und keine als JavaScript-Ausnahme identifizierte Meldung. Das ist keine lückenlose Fehlerhistorie.

## Visuelle Nachweise

Ein Chrome-Browser mit emulierten Fenstergrößen. Für die Kasse wurde ausschließlich das Mindestwert-Widget ausgeschnitten. In der Kategorie und im Warenkorb entsprachen Dokumentbreite und Scrollbreite bei den geprüften schmalen Ansichten einander. Das Konto- und Zahlungsumfeld ist von den Kassenbildern ausgespart. Die Vorschau-Werkzeugleiste ist auf den Ganzseitenansichten sichtbar. Mobile Touchgesten auf physischen Geräten, alle Sticky-Zustände und Firefox-Layoutverschiebungen sind offen.

| Oberfläche | Desktop | Tablet | Mobil |
|---|---|---|---|
| Startseite | [Bild](Startseite-desktop.jpg) | [Bild](Startseite-tablet.jpg) | [Bild](Startseite-mobil.jpg) |
| Kategorie | [Bild](Kategorie-desktop.jpg) | [Bild](Kategorie-tablet.jpg) | [Bild](Kategorie-mobil.jpg) |
| PDP mit Händlermatrix | [Bild](PDP-Matrix-desktop.jpg) | [Bild](PDP-Matrix-tablet.jpg) | [Bild](PDP-Matrix-mobil.jpg) |
| Quickview mit Händlermatrix | [Bild](Quickview-Matrix-desktop.jpg) | [Bild](Quickview-Matrix-tablet.jpg) | [Bild](Quickview-Matrix-mobil.jpg) |
| Merkliste mit eigener Variante | [Bild](Merkliste-desktop.jpg) | [Bild](Merkliste-tablet.jpg) | [Bild](Merkliste-mobil.jpg) |
| Warenkorb | [Bild](Warenkorb-desktop.jpg) | [Bild](Warenkorb-tablet.jpg) | [Bild](Warenkorb-mobil.jpg) |
| Kasse, Mindestwert-Widget | [Bild](Kasse-Widget-desktop.jpg) | [Bild](Kasse-Widget-tablet.jpg) | [Bild](Kasse-Widget-mobil.jpg) |

Die Kontakt-Bubble wechselte auf `aria-expanded=true`, zeigte das Kontaktpanel und ließ sich schließen. Auf der PDP erschien die erweiterte MagicZoom-Ansicht und der Bildwechsel änderte das sichtbare Galerieproduktbild. Die Newsletter-Komponente war auf der Startseite vorhanden und in dieser Sitzung verborgen. Eine erzwungene Anzeige, Anmeldung und externe Kontaktaufnahme gehörten nicht zur Prüfung.

## Grenzen und Wiederherstellung

- Die Chrome-Erweiterung war der einzige Zugriff auf den Shop. Während des Zweitabtests lief ein zweiter Tab im selben Browser. Den Vergleich der drei CSS-Exporte und die Sichtkontrolle der Bilder führte Codex lokal durch.
- Einzelne Browseraktionen erreichten ihre Wartefrist, darunter Tastaturbedienung, Kontodialog und ein H1-Selektor. Die betroffenen Abläufe wurden über sichtbare Steuerelemente wiederholt und ihr Endzustand geprüft. Der erste Kassenbildausschnitt war durch die Skalierung versetzt. Alle drei Bilder wurden ersetzt und visuell kontrolliert.
- Nach Abschluss war der ursprüngliche Gast-Tab wieder auf `/alle-artikel/`, auf Deutsch mit EUR. Die Betreiberposition 2351889 stand bei fünf Stück, 7,45 EUR netto und 8,87 EUR im Header. Gast- und Testkonto-Merkliste entsprachen wieder dem Ausgangszustand. Der zweite Tab wurde geschlossen und die Fenstergrößen-Überschreibung zurückgesetzt.
- Ausschließlich Dokumentation und Prüfbelege im B2B-Arbeitsbaum. Es gab keine Bestellung, keine Zahlungsanbieterprüfung, keine Tracking-Testconversion, keinen ShopBuilder-Eingriff und keine Änderung von Preisen, Bestand oder Cache. B2C diente ausschließlich als lokale Lesequelle. Keine vollständige lokale Regression und kein Commit, Push, Merge, Sync oder Deployment durch Codex.
