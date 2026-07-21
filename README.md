# Bank tariflari monitoringi — AI agent (Backend)

Markaziy bank huzuridagi **Moliyaviy xizmatlar isteʼmolchilari huquqlarini himoya qilish
xizmati** uchun AI-agent backendi.

Agent O'zbekistondagi **35 ta tijorat bankining ochiq maʼlumotlarini avtomatik yig'adi**,
ularni davriy ravishda skanerlaydi va **aynan o'zgargan nuqtalarni** (tarif/stavka/komissiya)
mutaxassisga ko'rsatadi.

> AI hech qanday **xulosa chiqarmaydi** — faqat maʼlumotni yig'adi, oldingi holat bilan
> taqqoslaydi va farqni (qo'shilgan / o'chirilgan / o'zgargan yozuvlar) ko'rsatadi.

## Kuzatiladigan bo'limlar (kategoriyalar)

| key         | Nomi             |
| ----------- | ---------------- |
| `credits`   | Kreditlar        |
| `deposits`  | Omonatlar        |
| `tariffs`   | Tariflar         |
| `transfers` | Pul o'tkazmalari |

## Texnologiyalar

- **Node.js + Express 5 + TypeScript**
- **MongoDB (Mongoose)**
- **axios + cheerio** — HTML sahifalarni o'qish/parslash
- **pdf-parse** — PDF tariflarni o'qish
- **node-cron** — davriy avtomatik skaner

## Arxitektura

```
Bank sahifasi (HTML/PDF)
        │  fetch (http-client)
        ▼
   Adapter (nbu / generic)  ──► parser (html/pdf) ──► normalize ──► ScrapedItem[]
        │
        ▼
   Scan service:  yangi natija  vs  oxirgi Snapshot
        │            (contentHash taqqoslash)
        ├── o'zgarish yo'q → hech narsa yozilmaydi
        └── o'zgargan → yangi Snapshot + Change (diff: added/removed/modified)
                                   │
                                   ▼
                        Mutaxassis: GET /api/changes  →  PATCH review
```

### Maʼlumot modellari

- **Bank** — 35 bank. Har birida `sources[]`: qaysi URL, qaysi kategoriya, qaysi adapter kuzatiladi.
- **Snapshot** — bank+kategoriya maʼlumotining muayyan vaqtdagi holati (yozuvlar + hash).
- **Change** — ikki snapshot orasidagi farq — mutaxassisga ko'rsatiladigan asosiy obyekt.
- **ScanRun** — har bir skanerlash sikli auditi.

## Ishga tushirish

```bash
yarn install

# .env faylini sozlang (MONGODB_URI, PORT, SCAN_CRON ...)

# 1) 35 bankni bazaga yozish
yarn seed

# 2) qo'lda bir marta skanerlash (ixtiyoriy)
yarn scan                       # barcha banklar
yarn scan -- --bank=nbu         # faqat NBU
yarn scan -- --category=tariffs # faqat tariflar

# 3) serverni ishga tushirish (cron avtomatik skaner bilan)
yarn dev        # development (nodemon)
yarn build && yarn start   # production
```

## Muhit o'zgaruvchilari (.env)

| O'zgaruvchi        | Izoh                                 | Default                      |
| ------------------ | ------------------------------------ | ---------------------------- |
| `MONGODB_URI`      | MongoDB ulanish manzili              | —                            |
| `PORT`             | Server porti                         | `8091`                       |
| `SCAN_CRON`        | Avtomatik skaner jadvali (cron)      | `0 */6 * * *` (har 6 soatda) |
| `SCAN_ON_STARTUP`  | Server ishga tushganda darhol skaner | `false`                      |
| `SCAN_CONCURRENCY` | Parallel skaner soni                 | `4`                          |
| `HTTP_TIMEOUT`     | HTTP so'rov timeout (ms)             | `30000`                      |

## API (auth talab qilinmaydi)

| Metod | Yo'l                       | Vazifasi                                                 |
| ----- | -------------------------- | -------------------------------------------------------- |
| GET   | `/api/dashboard`           | Umumiy ko'rsatkichlar (hammasi bir joyda)                |
| GET   | `/api/categories`          | 4 ta bo'lim                                              |
| GET   | `/api/banks`               | Banklar ro'yxati (`?q=`, `?active=`)                     |
| GET   | `/api/banks/:slug`         | Bitta bank                                               |
| PUT   | `/api/banks/:slug/sources` | Kuzatiladigan manbalarni sozlash                         |
| GET   | `/api/snapshots`           | Snapshotlar (`?bankSlug=&category=&latest=true`)         |
| GET   | `/api/snapshots/latest`    | Oxirgi holat (`?bankSlug=&category=`)                    |
| GET   | `/api/snapshots/:id`       | Bitta snapshot (to'liq yozuvlar)                         |
| GET   | `/api/changes`             | **O'zgarishlar feed'i** (`?status=&bankSlug=&category=`) |
| GET   | `/api/changes/:id`         | Bitta o'zgarish (eski/yangi snapshot bilan)              |
| PATCH | `/api/changes/:id/review`  | `{ status: reviewed\|dismissed\|pending, note? }`        |
| POST  | `/api/scan`                | Qo'lda skaner (`{ bankSlug?, category? }`)               |
| GET   | `/api/scan/runs`           | Skanerlash tarixi                                        |
| GET   | `/api/scan/runs/:id`       | Bitta skanerlash tafsiloti                               |

## Yangi bank manbasini qo'shish

Har bir bankning tarif sahifasi turlicha. Manba qo'shish uchun:

```bash
curl -X PUT http://localhost:8091/api/banks/hamkorbank/sources \
  -H "Content-Type: application/json" \
  -d '{"sources":[
        {"category":"tariffs","url":"https://hamkorbank.uz/.../tariflar","adapter":"generic"},
        {"category":"deposits","url":"https://hamkorbank.uz/.../omonatlar.pdf","sourceType":"pdf"}
      ]}'
```

- `adapter`: `generic` (jadval/PDF/ro'yxatlarni avtomatik o'qiydi) yoki bankka maxsus
  yozilgan adapter (masalan `nbu`).
- Murakkab sahifa uchun `src/scraper/adapters/` ga yangi adapter qo'shib,
  `registry.ts` da ro'yxatga oling.

> Namuna sifatida **NBU tariflar** manbasi ulangan va ishlaydi (187 ta yozuv).
> Qolgan banklar uchun URL'lar yuqoridagi endpoint orqali qo'shiladi.
