<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Jezik korisničkog interfejsa

Sav tekst koji korisnik vidi mora biti na srpskom jeziku, latinicom. Ovo obuhvata
naslove, dugmad, oznake, navigaciju, statuse, pomoćni tekst, dijaloge, poruke
potvrde, prazna stanja, validacione poruke i dokumente za štampu. Datumi moraju
koristiti srpske nazive meseci.

Nazivi datoteka, komponente, promenljive, TypeScript identifikatori i ostali
izvorni identifikatori ostaju na engleskom jeziku.

## Zamrznuta navigaciona arhitektura

Ne dodavati nove module, navigacione stavke ni rute osim ako korisnik izričito
ukine ovo pravilo. Postojeća struktura navigacije je zamrznuta.

Nove funkcionalnosti treba ugrađivati u postojeće module i stranice. Prednost
imaju povezivanje postojećih tokova, prikaz relevantnih informacija na mestu
rada, smanjenje broja klikova i jednostavniji operativni postupci. Interfejs
mora ostati čist, jednostavan i brz za korišćenje.
