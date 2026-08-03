# Gataric OS

Next.js App Router aplikacija pripremljena za produkcioni rad sa:

- Supabase (Auth + Storage)
- PostgreSQL
- Prisma ORM

UI, rute i korisnicko iskustvo ostaju nepromijenjeni dok se podaci postepeno prebacuju sa lokalnih/demo izvora na bazu.

## 1. Environment varijable

Kreirajte `.env.local` iz `.env.example` i popunite:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DATABASE_URL`
- `DIRECT_URL`
- `NEXT_PUBLIC_APP_URL`

## 2. Instalacija

```bash
npm install
```

## 3. Prisma setup

```bash
npm run prisma:format
npm run prisma:generate
npm run prisma:migrate:dev
npm run prisma:seed
```

Za produkciju:

```bash
npm run prisma:migrate:deploy
```

## 4. Supabase Storage priprema

Kreira bucket-e bez implementacije upload logike:

```bash
npm run storage:setup
```

## 5. Auth

- `/login` je ulazna stranica za prijavu
- `/logout` odjavljuje korisnika
- middleware stiti sve aplikacione rute osim javnih i statickih resursa

## 6. Pokretanje

```bash
npm run dev
```

## 7. Health check

```bash
GET /api/health
```

Vraća status konekcije prema bazi.

## 8. Plan migracije modula

Detaljan plan po fazama nalazi se u:

- `docs/supabase-prisma-migration-plan.md`
