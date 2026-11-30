# B2B-Transferliste · Warenkorb-LiveShopping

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
