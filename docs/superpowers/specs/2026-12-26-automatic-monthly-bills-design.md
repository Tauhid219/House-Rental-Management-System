# Automatic monthly bills: design and plan

Approved 2026-12-26. First of three parts of phase 4 (then: tenant login and portal, then reminders and push).

**Goal:** the month's rent invoices exist on the 1st without anyone pressing a button.

## Behaviour

- On the 1st at 06:00 (application time zone), invoices are created for the current month, due on the 7th.
- The scheduler and the "Batch Generate" button use the same class, so the amounts and the leases they skip are the same.
- Skipped: a lease that already has an invoice for the month, and a lease that starts after the month ends.
- Skipped and reported: a lease with billed (postpaid) gas or electricity. Its amount comes from the meter and cannot be added to an invoice later, so the invoice is made by hand.
- An active lease past its end date is still billed, because the tenant is still there.
- It runs once a month. A daily run would recreate invoices that staff deleted on purpose. If the server is down on the 1st, use the button.

## Approaches

- **Shared class called by the button and a scheduled command (chosen).** One place for the amounts.
- Command that calls the controller: ties a background job to HTTP requests and redirects.
- Daily catch-up run: recovers from downtime, but brings deleted invoices back.

## Plan

1. `App\Support\MonthlyBilling::generate(string $billingMonth, string $dueDate, ?float $serviceCharge = null, float $otherCharges = 0): array{created: int, metered: list<string>}`; `metered` holds the skipped flat numbers. `RentInvoiceController@generateBatch` uses it and names the skipped flats.
2. Command `invoices:generate-monthly` calls it, logs the result, and is scheduled in `routes/console.php`.
3. README: cron on the server, `schedule:work` locally.

Tests: `tests/Feature/MonthlyBillingTest.php`.
