# Tenant portal: design

Second of three parts of phase 4. Done: automatic monthly bills. After this: due and lease-expiry reminders with web push.

## Why

Tenants should see their own bills, payments and notices on their phone, without asking the office. The reminders of the next part need a place to arrive; the owner does not want SMS or email.

## Decided by the owner

- A read-only portal for tenants, with their own login, showing their own bills, payments and notices.
- It can be installed on the phone. Push notifications come in the next part.
- Tenants log in with their **mobile number and a password**.
- Tests must prove that a tenant sees only their own data.

Proposed to the owner before they chose the login, without objection: separate pages under `/my`, Bangla interface, voided payments not shown, notices to everyone or to one tenant, staff turn access on and off from the tenant's page, a tenant who has left keeps access until staff turn it off, temporary password that must be changed at first login. Everything else here is the author's call.

## Goals, non-goals, anti-goals

- **Goal:** a tenant answers "how much do I owe, by when, and did you get my payment?" within seconds of opening the page.
- **Not in this part:** online payment, complaints or maintenance requests, tenants editing their details, tenant documents, reminders, push, a service worker, offline use, self-service password reset.
- **Failure even if it works:** one tenant seeing another's data; an admin page or admin-only field reaching a tenant; staff login getting weaker.

## Approaches

Structure:

- **Own routes, controllers and pages under `/my` (chosen).** Sends only listed fields; nothing in the admin area changes.
- Reuse the admin pages with filters: less code, but one forgotten filter leaks another tenant's data, and the pages are not made for phones.
- Separate app with an API: a second codebase and token handling, for no gain at this size.

Login (the owner chose the first):

- **Mobile number and password.** Everyone knows their number. A forgotten password is reset by staff.
- Email and password: fewer changes and self-service reset, but many tenants do not use email, and it needs a mail server.
- Secret link without a password: easiest, but anyone holding the link sees everything.

## Accounts

- A portal account is a `users` row with role `tenant`, linked by `tenants.user_id`.
- `users.email` becomes nullable; new portal accounts have no email. Staff accounts still require one (validated in user management).
- New columns on `users`: `login_phone` (nullable, unique) and `must_change_password` (boolean, default false).
- `login_phone` is the normalised `tenants.phone`: Bangla digits become Latin, everything but digits is removed, a leading `00` is dropped, and `01XXXXXXXXX` becomes `8801XXXXXXXXX`. So `+880 1711-000000`, `01711000000` and `০১৭১১০০০০০০` are the same login. A valid result has 8 to 15 digits.
- Portal access is on when the linked account has role `tenant`, status `active` and a `login_phone`.
- The five demo accounts that already exist have no `login_phone`, so their access is off until staff turn it on. Turning it on reuses the linked account. If the linked account is not a tenant account, refuse with a message.
- Two tenants with the same number: access can be on for only one; the other gets a clear error naming the problem. A turned-off account keeps its number, so it can be told that it is off, but gives it up when access is turned on for another tenant with that number.
- `tenants.user_id` gets a unique index, so one login never belongs to two tenants. The migration stops with a list if duplicates exist.
- Changing a tenant's phone while an account has a `login_phone` updates it in the same transaction. If the new number is invalid or taken, the tenant form shows an error on the phone field and nothing is saved.
- Deleting a tenant (possible only without billing history) deletes their portal account.

### Staff side

A page `/admin/tenants/{tenant}/portal-access`, linked from the tenants list like Documents, shows whether access is on, the login number, and these actions:

- **Turn on** and **Reset password**: both create a random 10-character temporary password without look-alike characters, set `must_change_password`, and show the password once, with the portal address and a copy button. It is never stored in plain text or logged.
- **Turn off**: sets the account to `inactive`. The tenant is logged out on their next request.

The password comes back as a JSON response with `Cache-Control: no-store` and is kept only in the page's memory. A flash message would write it to the `sessions` table, and page props would stay in the browser history.

On the Users page, an account linked to a tenant is listed, but changing its role or status or deleting it there is refused with a pointer to the tenant's page. Otherwise a tenant could become staff with a phone login, or access could return without a new password. The server also refuses to give a staff role to any account without an email.

New permission `manage tenant logins`, for admin and manager by default.

## Logging in

- `/my/login`, in Bangla: mobile number, password, "remember me" (on by default, since the phone is the tenant's own). A line says to contact the office for a forgotten password. The public site links to it.
- `/login` stays as it is for staff and still refuses tenant accounts. `/my/login` accepts only accounts whose portal access is on. A wrong number, a wrong password and a staff account all give the same message; an account that is turned off is told so only after the correct password.
- `/forgot-password` sends nothing to tenant accounts, and answers the same as for an unknown email.
- At most 5 failed attempts a minute per number and IP, and 30 an hour per number.
- Guests who open a `/my` page go to `/my/login`; guests elsewhere go to `/login` as now. Logging out of the portal returns to `/my/login`.
- A logged-in staff member who opens `/my` goes to `/dashboard`. A tenant who opens an admin page still gets 403.
- While `must_change_password` is set, every `/my` page leads to the change-password page. The new password needs at least 8 characters, confirmed, and must differ from the temporary one. Changing it later also asks for the current password.
- Changing or resetting a password ends that account's other sessions (Laravel's `auth.session` middleware on the `/my` routes) and remember-me logins.

## What a tenant sees

Bottom navigation: Home, Bills, Payments, Notices. The account page is reached from the header.

- **Home:** flat, total due over all their invoices, the earliest due date among unpaid ones (marked when overdue), the last three bills, and the number of unread notices.
- **Bills:** newest month first, with month, total, amount due and status. The bill page shows each non-zero line, discount, advance adjustment, total, paid, due, due date, and its payments.
- **Payments:** rent payments and advance receipts in one list, newest first, with date, amount, method, and the bill month or "advance". An advance recorded without a lease is listed too. Each opens a receipt page that can be printed. Voided payments are left out of the lists, and their receipt is not found.
- **Notices:** newest first. Opening the list marks them read.
- **Account:** name, flat, lease start and end, current rent, advance received / adjusted / refunded / balance, change password, log out. With several leases, the active one is shown first and closed ones below it.

A tenant without a lease or bills sees friendly empty states.

Exact fields beyond those above:

- Bill: number, flat, lines, and the staff's description of "other charges", because the tenant is asked to pay them.
- Payment receipt: number, date, tenant name, flat, bill number and month, amount, method, transaction ID. Amounts still due are on the bill, not the receipt.
- Advance receipt: number, date, tenant name, flat, amount, method, transaction ID.

Bangla labels, Bangla digits and month names, `৳` amounts. Invoice and payment numbers stay as printed on paper. Built for a 360 px wide phone first.

## Keeping data apart

- Every query starts from the logged-in user's tenant: `$tenant->invoices()`; payments through invoices of that tenant (the `payments` table has no `tenant_id`). Someone else's record gives 404, never 403.
- No route takes a tenant id.
- Controllers send named fields, not whole models. Never sent: staff names, payment and advance notes, void reasons, audit data, NID numbers.
- The portal has only GET routes, apart from login, logout and changing one's own password. (Opening the notice list records it as read.)
- The shared page data (`HandleInertiaRequests`) sends the whole user and permission list today. On `/my` it sends only the tenant's name.
- A `portal` middleware checks on every request: role `tenant`, active, `login_phone` set, linked tenant exists. Otherwise the user is logged out.

## Notices

- Table `notices`: `title`, `body` (plain text, line breaks kept), `tenant_id` (null means everyone), `created_by_user_id`, timestamps. Audited.
- Table `notice_reads`: `notice_id`, `tenant_id`, `read_at`, unique together.
- Admin page `/admin/notices`: list, write, delete. No editing: delete and write again. The list shows how many tenants have read each notice.
- Permissions `view notices`, `create notices`, `delete notices`; managers get the first two by default.
- Notices for everyone are shown to tenants with status `active`, from the day the tenant was registered, so a new tenant does not start with a pile of old ones. Personal notices stay visible to their tenant. Deleting a tenant deletes their personal notices.

The next part adds automatic reminders to this same list.

## Installing on the phone

A second manifest (name "Skyline Heights", start URL and scope `/my`) is served on `/my` pages; other pages keep the admin one. Existing icons are reused.

## Tests that must exist

- Another tenant's bill, payment and personal notice: 404 and absent from every list and total.
- A guest, staff, a turned-off account, a tenant account without a tenant, and a tenant with a temporary password, on every `/my` route.
- The props of each portal page contain only the listed fields.
- Phone normalisation, a duplicate number, a changed number, rate limits, and staff login unchanged.
- The temporary password is not in the session, the audit log or the page props.
- The Users page cannot change, re-enable or delete a tenant's account.
- A password reset ends an existing session.
- Migrations on a database with existing accounts.

## Left to the builder

File layout, component split, exact Bangla wording, visual details within the existing Tailwind setup.
