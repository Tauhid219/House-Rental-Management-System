# Reminders Implementation Plan (part 1)

> Executed natively in one session. Commits wait for the owner's permission.

**Goal:** Daily bill and lease reminders in the tenant portal, a dashboard list of ending leases, and tabs on the notices page.

**Architecture:** `App\Support\Reminders` picks the due reminders and writes one `Notice` plus one `Reminder` row each. Whether a reminder still applies is worked out by `Reminder::scopeCurrent`, which `Notice::visibleTo` uses, so nothing has to clean up after a payment.

**Spec:** docs/superpowers/specs/2026-12-26-reminders-and-push-design.md (the push section is part 2)

## Global constraints

- Days: bill 2 to 0 before, 3 to 9 after, 10 to 16 after. Lease 60 to 31 and 30 to 0 before the end. Dhaka time, daily at 10:00.
- No amount in any reminder text. Text in Bangla, true on any later day it is read.
- Only tenants with `User::hasPortalAccess()`.

## Decisions

- `reminders.notice_id`, `invoice_id` and `lease_id` are set to null on delete, not cascaded. With a cascade, deleting a bill would drop the reminder row and turn its notice into an ordinary, permanent one.
- A reminder is superseded when a later row exists for the same invoice, or the same lease and end date.
- Paid means `rent_invoices.status = 'paid'`, the column every payment, void and adjustment keeps up to date.

## Review focus (each has a test)

- Staff delete a reminder: it is not sent again, and the older one does not come back.
- A payment is voided: the bill is owed again and its reminder shows again.
- Part payment: the reminder stays, and its text is still true.
- A bill is deleted: its reminder does not stay behind as an ordinary notice.
- Reminders do not reach another tenant.

## Tasks

- [x] 1. `create_reminders_table` migration, `Reminder` model (`scopeCurrent`), `Notice::reminder()`, `Notice::visibleTo`, `App\Support\Reminders::send(): int`, `App\Support\BanglaDate::{month,full}`, command `reminders:send`, schedule. Test: tests/Feature/ReminderTest.php
- [x] 2. Dashboard prop `endingLeases` (`id, flat, tenant, end_date, days_left`), empty without `view leases`, and its card. Test: DashboardTest.php
- [x] 3. `/admin/notices?tab=reminders`, prop `tab`, `still_shown` per notice, and the tab links. Test: NoticeTest.php
- [x] 4. README, build, full suite, migration on a temporary MySQL copy with rollback, backup, local migration, look at the pages in a browser.
