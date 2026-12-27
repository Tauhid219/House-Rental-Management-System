# Reminders and push: design

Last of three parts of phase 4. Done: automatic monthly bills, tenant portal with notices.

## Why

Tenants should hear about a bill or an ending lease without the office calling, and without SMS or email costs.

## Decided by the owner

- Unpaid bill: 2 days before the due date, then 3 and 10 days after it if money is still owed.
- Lease end: 60 and 30 days before, to the tenant and to the admin.
- Reminders go into the notice list of the portal, and to the phone as push if the tenant allows it. No SMS, no email.

Everything else is the author's proposal, approved by the owner on 2026-12-26.

## Not in this part

Push to staff, a notice when a new bill is made, settings pages for the days or texts, offline use.

## Reminders

A command `reminders:send` runs daily at 10:00 and writes a personal notice for each reminder that is due.

| Reminder | Sent when the date is | Condition |
|---|---|---|
| Bill, before | 2 to 0 days before the due date | money still owed |
| Bill, first | 3 to 9 days after | money still owed |
| Bill, second | 10 to 16 days after | money still owed |
| Lease, first | 60 to 31 days before the end | lease active |
| Lease, second | 30 to 0 days before the end | lease active |

- The ranges let a reminder catch up when the server was off on the exact day. Each is sent once, and only the latest stage is sent, never two together.
- Bills more than 16 days overdue get nothing. So the old unpaid bills do not set off a wave of messages on the first run.
- A renewed lease has a new end date and gets its own reminders. A lease without an end date gets none.
- Only tenants whose portal access is on get reminders; nobody else could read them. If access is turned on within a range, the reminder follows on the next run.
- The text is in Bangla, with month and due date, or flat and end date. It gives no amount, because the text is fixed when sent and would be wrong after a part payment; it points to the bill page instead. For a lease: contact the office to renew.
- A reminder leaves the tenant's list when it no longer applies: the bill is paid or deleted, the lease is closed or has another end date, or a later reminder for the same bill or lease end has been sent. Nobody should read "you owe" after paying.

Table `reminders`: `key` (unique, for example `bill:12:first` or `lease:5:2027-06-30:second`), `notice_id`, `invoice_id`, `lease_id`, `lease_end_date`, timestamps. The unique key prevents a second sending, even if staff delete the notice.

`Notice::visibleTo` leaves out reminders that no longer apply, so the list and the unread number agree.

### Staff side

- **Dashboard:** a card "Leases ending soon" lists active leases that end within 60 days or have already passed their end date, with flat, tenant, end date and a link to the lease. Needs `view leases`. This is how the admin is told: it is always current and cannot be missed like a message.
- **Notices page:** written notices and automatic reminders are separate tabs, so reminders do not bury what staff wrote.

## Push

Every notice, written or automatic, is pushed to the tenants who can see it and have allowed push.

- The account page has a "turn on notifications" button, and home offers it once until dismissed. The browser asks for permission only after a tap. It can be turned off in the same place.
- On iPhone, push works only after the portal is added to the home screen (iOS 16.4 or later). The page says so there.
- **On the lock screen:** a reminder shows only "বিলের রিমাইন্ডার" or "চুক্তির মেয়াদের রিমাইন্ডার" and "tap to see", without amounts. A written notice shows its title. Staff see a line about this next to the title field.
- Tapping opens the notice list, or the login page if logged out.
- Messages travel through the push service of the browser maker (Google, Apple, Mozilla, Microsoft), encrypted.
- Logging out ends push on that device. Turning access off or resetting the password ends it on all devices. Subscriptions that the push service reports as gone are deleted.
- The server posts to the address a browser hands in, so only HTTPS addresses of the known push services are accepted.

### Sending

- Package `laravel-notification-channels/webpush`, with keys in `.env` (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`). Without keys the button is hidden and notices work as now.
- Sending goes through the queue, so writing a notice does not wait and a failing push service does not lose the notice.
- The scheduler empties the queue every minute. Live, the one cron line for the monthly bills covers bills, reminders and push; no separate worker is needed.
- A small service worker `portal-sw.js`, limited to `/my`, shows the message and opens the page. It stores no pages.

### Needs

- Live: HTTPS, and the cron line.
- Locally: `php artisan schedule:work` running, and the environment variable `OPENSSL_CONF` pointing to `C:\xampp\php\extras\ssl\openssl.cnf`. Tested: without it XAMPP's PHP cannot create the keys that push needs. `curl.cainfo` in `php.ini` must also name a CA file (`C:\xampp\apache\bin\curl-ca-bundle.crt`), or PHP cannot reach the push services. Push works on `localhost` in a desktop browser, but not on a phone over the local network, because that has no HTTPS.

## Approaches

- **Web push through the package (chosen).** Free, no account anywhere, works with the portal as built.
- Firebase: needs a Google project and a script from Google in the portal, for no gain here.
- Portal list only: least work, but a tenant who does not open the portal is not reminded, which is the point.

For the reminders themselves:

- **Notices plus a table of what was sent (chosen).** One list for the tenant, one push path.
- Reminders worked out live when the portal is opened: nothing to store, but nothing to push or mark as read.

## Tests that must exist

- Each range at its first and last day, and the day before and after it.
- Twice on one day, a missed day, a paid, partly paid and deleted bill, a renewed, closed and open-ended lease, a tenant without access.
- A reminder disappears from list and unread number once the bill is paid, and when the next one for the same bill is sent.
- The text of a bill reminder has no amount.
- Push reaches only tenants who may see the notice, and not after logout, reset or turning access off.
- An address outside the known push services is refused.
- The lock-screen text of a reminder has no amount.
- In a real browser: allow, receive, tap, turn off.

## Order of work

1. Reminders, dashboard card, tabs.
2. Push.

Each ends with the full test suite and a migration of the local database after a backup.
