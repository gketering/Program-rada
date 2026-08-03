# Plan migracije na Supabase + Prisma

## Cilj

Obezbijediti stabilnu produkcionu infrastrukturu bez izmjene postojećeg UI, UX i ruta.

## Faza 1 - Infrastruktura (zavrseno u ovom koraku)

- Supabase klijenti (browser, server, admin)
- Auth middleware i zasticene rute
- Login/logout tok
- Prisma schema za sve glavne domene
- Prisma seed sa inicijalnim klasifikacijama
- Storage bucket priprema (bez upload funkcionalnosti)
- `.env.example` sa svim potrebnim varijablama

## Faza 2 - Postepena migracija podataka po modulima

Redoslijed migracije:

1. Artikli
2. Dobavljaci
3. Zaposleni
4. Nabavka
5. Klijenti
6. Dogadjaji
7. Ponude
8. Fakture
9. Recepture i jelovnici
10. Firme (obroci)
11. Inventar

Za svaki modul:

- zamijeniti lokalni store/referencu sa repository/API slojem
- validirati CRUD tokove
- ukloniti seed fallback za produkcioni rezim

## Faza 3 - Hardening za produkciju

- RLS politike po tabelama
- audit log i soft-delete strategija
- opservabilnost (health checks + query error logging)
- backup i restore procedura
- verifikacija migracija na staging okruzenju

## Faza 4 - Go-live

- migracije na produkciju
- seed klasifikacija
- storage bucket setup
- smoke test kriticnih tokova

## Napomena

Dok se ne zavrsi puna migracija svakog modula, moguc je privremeni koegzistencijski rezim sa lokalnim podacima u dijelovima aplikacije koji jos nisu prebaceni.
