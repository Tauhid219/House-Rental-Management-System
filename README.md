# House Rental Management System

[![Tests](https://github.com/Tauhid219/House-Rental-Management-System/actions/workflows/tests.yml/badge.svg)](https://github.com/Tauhid219/House-Rental-Management-System/actions/workflows/tests.yml)
![Laravel 12](https://img.shields.io/badge/Laravel-12-FF2D20?logo=laravel&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![PHP 8.2+](https://img.shields.io/badge/PHP-8.2+-777BB4?logo=php&logoColor=white)

A web application for running a residential rental building in Bangladesh. It combines a public website that advertises vacant flats with a management portal for tenants, leases, monthly rent bills, payments, maintenance and expenses.

"Skyline Heights" is the demo building used throughout the interface.

> **Status:** in active development and not yet running in production. See [Known limitations](#known-limitations) before using it with real accounts.

![Rent invoices in the management portal](docs/screenshots/invoices.jpg)

| Public website | Role permissions |
|---|---|
| ![Public home page](docs/screenshots/public-home.jpg) | ![Editing a role's permissions](docs/screenshots/role-permissions.jpg) |

*Screenshots use generated demo data.*

## Features

**Public website**
- Lists vacant flats, with search and filters for bedrooms, floor and rent
- Flat detail pages, plus a form for booking a visit
- Rate-limited contact and newsletter forms

**Property and tenants**
- Flats with utility meter and card numbers. Occupancy status follows leases and open maintenance tickets automatically
- Tenant profiles with family members, workplace and emergency contact
- Leases with their own default monthly charges, and a guard against two active leases on one flat
- Lease editing and renewal. A renewal keeps the advance and unpaid bills, and applies a new rent from the month you choose
- Private document storage for tenants and leases: NID scans, photos, agreements and police forms (PDF or image, up to 2 MB; large photos are shrunk in the browser before upload)

**Billing**
- Monthly invoices covering rent, water, service charge, gas, electricity, internet, guard bill, discounts and advance adjustment
- Invoices for every active lease created automatically on the 1st of the month, or with one click
- Automatic reminders in the tenant portal about unpaid bills and ending leases, also as phone notifications
- Side-by-side tenant and office copies on one A4 page, with the total written in words
- Full or partial payments by cash, bank, bKash or Nagad (recorded manually), with printable receipts
- Advance payment receipts that record the flat's meter numbers
- Advance (security deposit) settlement per lease: use the balance on invoices, refund it, or both. An invoice or refund cannot take more than the balance
- A mistaken payment or refund is voided with a reason instead of deleted, and the balance is corrected

**Operations and reports**
- Maintenance tickets with costs
- Direct and indirect building expenses, with privately stored vouchers
- Collection, outstanding dues, and income vs. expense reports. An advance counts as income on the day it is used on a bill, not when it is received

**Access control**
- Every management route checks a permission; the interface hides what a user cannot do
- Admins create roles and choose their permissions
- An audit log records who created, changed, voided or deleted a record, with the old and new values. Identity numbers and passwords are left out
- No public registration: an admin creates staff accounts

The portal works on phones, supports light and dark themes, and can be installed to the home screen.

## Tech stack

| Layer | Technology |
|---|---|
| Backend | PHP 8.2+, Laravel 12 |
| Frontend | React 19, TypeScript, Inertia.js 2 |
| Styling | Tailwind CSS 4, Radix UI, an AdminLTE 3 inspired layout |
| Permissions | spatie/laravel-permission |
| Database | MySQL or MariaDB; SQLite for tests |
| Tooling | Vite 6, Pest, Vitest, Pint, ESLint, Prettier |

## Getting started

You need PHP 8.2 or newer, Composer 2, Node.js 22.22 or newer, and MySQL or MariaDB. XAMPP works.

```bash
git clone https://github.com/Tauhid219/House-Rental-Management-System.git
cd House-Rental-Management-System

composer install
npm install

cp .env.example .env
php artisan key:generate
```

Create an empty database, then set these values in `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=house_rental_db
DB_USERNAME=root
DB_PASSWORD=

# Password for the demo accounts
DEMO_USER_PASSWORD=choose-a-local-password
```

Create the tables and demo data, then start the application:

```bash
php artisan migrate --seed
composer run dev
```

Open <http://localhost:8000>. The portal is at `/login`.

### Demo accounts

| Role | Email | Access |
|---|---|---|
| Admin | `admin@rental.com` | Everything, including users and roles |
| Manager | `manager@rental.com` | View, create and edit; no deletions, refunds, voiding or audit log by default |

Both use `DEMO_USER_PASSWORD`. If you leave it empty, the seeder generates a password and prints it once.

Tenants have a portal of their own at `/my`, in Bangla. Staff turn it on from the tenants list (key icon), which shows a temporary password once. The tenant logs in with their mobile number and chooses their own password. The portal shows their own bills, payments, receipts, lease and notices, and can be added to a phone's home screen (on a live server this needs HTTPS).

## Tests and code style

```bash
php artisan test          # Runs on in-memory SQLite; your database is not touched
npm test                  # Frontend tests, in tests/Frontend
vendor/bin/pint --test    # PHP style
npm run types             # TypeScript
npm run lint:check        # JavaScript and TypeScript lint
npm run format:check      # Frontend formatting
```

On Windows, start the frontend tests from a folder path with a capital drive letter (`C:\`, not `c:\`), or Vitest stops with "failed to find the runner".

GitHub Actions runs the tests, these checks, `composer audit` and `npm audit` on every push and pull request to `main`. It reports problems and does not fix them.

## Deployment

1. Set `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL`, and your database and mail settings in `.env`.
   When `APP_URL` starts with `https://`, plain http requests are redirected to https and session cookies are sent over https only. `FORCE_HTTPS=false` turns the redirect off.
2. Point the web server at the `public/` directory.
3. Run:

```bash
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan db:seed --class=RolesAndPermissionsSeeder --force
php artisan admin:create
php artisan optimize
```

`admin:create` asks for the first administrator's name, email and password (at least 12 characters, like every staff password). Demo accounts and demo data are never created in production.

Tenant and lease documents may be up to 2 MB, which PHP's default `upload_max_filesize` allows. Expense vouchers may be up to 5 MB, which needs `upload_max_filesize` of 5 MB and `post_max_size` of 6 MB.

Rent invoices for the month are created on the 1st at 06:00 by Laravel's scheduler, which needs one cron entry on the server:

```cron
* * * * * cd /path/to/project && php artisan schedule:run >> /dev/null 2>&1
```

Locally, keep `php artisan schedule:work` running instead. If the server was down at that time, use **Batch Generate Monthly Invoices** on the invoices page. Leases with billed (postpaid) gas or electricity are skipped, because they need a meter reading; the page names those flats, and the scheduled run writes them to the log.

The same cron entry sends reminders at 10:00 every day to tenants whose portal access is on: about an unpaid bill 2 days before its due date and 3 and 10 days after it, and about a lease 60 and 30 days before it ends. They appear among the notices in the tenant portal and disappear once the bill is paid or the lease is renewed. A day the server was down is made up for on the next run.

### Phone notifications

Tenants can turn on notifications on their account page. A notice or reminder then shows its title on the phone, and tapping it opens the portal. Messages go through the push service of the browser maker, encrypted; no account with them is needed. To set it up:

1. Run `php artisan webpush:vapid` once. It writes `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` to `.env`. Keep them: with new keys every tenant has to turn notifications on again. Without keys the feature is hidden.
2. Serve the site over HTTPS and set `APP_URL` to that address. `localhost` works without HTTPS, a phone on the local network does not.
3. Keep the cron entry above. It also sends the queued notifications, every minute.

On iPhone, notifications work only after the portal is added to the home screen (iOS 16.4 or later). Failed deliveries are written to the log.

XAMPP on Windows needs two settings before PHP can send them:

- the environment variable `OPENSSL_CONF` set to `C:\xampp\php\extras\ssl\openssl.cnf`
- in `php.ini`, `curl.cainfo = "C:\xampp\apache\bin\curl-ca-bundle.crt"`

Compiled assets are committed in `public/build`, so shared hosting such as cPanel does not need Node.js. Run `npm run build` and commit the result after changing the frontend.

### Upgrading

Back up the database, then run `php artisan migrate --force`. The migration stops with a list if a lease has two invoices for the same month; remove the extra one and run it again.

Dates use the `Asia/Dhaka` time zone unless `APP_TIMEZONE` in `.env` says otherwise.

## Project structure

```text
app/
├── Console/Commands/      admin:create, invoices:generate-monthly, reminders:send
├── Http/Controllers/      Admin portal, public site, authentication
├── Http/Requests/         Validation rules
├── Models/                Flat, Tenant, Lease, RentInvoice, Payment, ...
└── Support/               Permission catalogue, document numbering, monthly billing, reminders, push
database/                  Migrations, factories and seeders
resources/js/
├── components/            Shared UI
├── layouts/               Portal, public site and auth layouts
└── pages/                 One file per screen
routes/web.php             Public and admin routes, with their permissions
routes/portal.php          Tenant portal (/my)
tests/Feature/             Feature tests
docs/                      Development notes, some in Bangla
docs/user-manual/          User manual in Bangla and English (Markdown and PDF)
```

To add a permission, list it in `app/Support/Permissions.php`, add a migration for existing installations, and attach it to the route. A test fails if a portal route has no permission or role check.

## Handling real tenant data

This repository is public. Do not commit tenant names, phone numbers, national ID numbers or client spreadsheets. `storage/app/private/` is ignored by Git and is where private import files, vouchers and tenant documents are kept. Back it up together with the database.

## Known limitations

- Payments are recorded by hand; there is no online payment gateway.
- Tenants are reached through the portal and phone notifications only; no SMS or email is sent.
- The building name and address are written in the code and support a single building.

Next: preparing for production.

## License

Released under the [MIT License](LICENSE).
