# Skyline Heights: User Manual

For the building owner, the manager and office staff. Section 16 is for tenants and can be handed to them on its own.

You do not need any computer training beyond using a web browser. The names of buttons, menus and boxes are in **bold**, written exactly as you see them on the screen. A star (*) next to a box means it must be filled in. The names, numbers and amounts in the pictures are made-up examples.

## 1. What this software does

It keeps the whole rental business in one place:

- which flats you have, and which are empty
- who the tenants are, with their NID, family details and papers
- each rental agreement: rent, advance, start and end date
- monthly bills, payments and printed receipts
- building expenses and repairs
- reports of who owes money, and of income against expenses
- a small website for tenants, where they see their own bills, receipts and notices

It does some work by itself:

| What | When |
|---|---|
| Makes the month's rent bills for all active leases | On the 1st of every month, 6:00 in the morning |
| Reminds tenants about unpaid bills and ending leases | Every day at 10:00 in the morning |
| Changes a flat between vacant, occupied and maintenance | As soon as a lease or repair changes |

The first two need the computer or server that runs the software to be switched on at that time, with its automatic jobs set up. If the 1st has passed and there are no bills, make them yourself (section 8.2).

### Words used on the screen

| Word | Meaning |
|---|---|
| Flat / Unit | One apartment |
| Tenant / Resident | The person who rents the flat |
| Lease | The rental agreement between you and a tenant for one flat |
| Advance / Security Deposit | Money taken at the start. In this software they are the same money |
| Invoice | A bill |
| Receipt | Proof that money was received |
| Due | Money still to be paid |
| Void | To cancel a payment that was entered by mistake. The record stays, marked as cancelled |
| Terminate | To close a lease when the tenant leaves |
| Portal | The tenants' own website |
| Lead / Inquiry | Someone who asked, through the website, to see a flat |

## 2. Signing in and finding your way

### 2.1 Sign in

1. Open the website address you were given, with `/login` at the end.
2. Type your **Email** and **Password**. The eye icon shows what you typed.
3. On your own computer you may tick **Remember Me**. Do not tick it on a shared computer.
4. Click **Sign In**.

![The sign-in page for office staff](images/login.jpg)

You cannot create an account yourself. An admin makes it for you (section 15). If you forget your password, click **I forgot my password** and follow the email. If no email comes, tell the person who looks after the software: email may not be set up yet.

### 2.2 The screen

![The dashboard, with the menu on the left](images/dashboard.jpg)

- **Menu on the left:** every part of the software. You only see the parts you are allowed to use. The three-line button at the top opens and closes it; on a phone, use this button first. This manual is near the bottom of the menu, under **HELP**, in Bangla and English.
- **Top right:** **Help** opens this manual in Bangla. **Live Website** opens the public site. The screen icon switches between light and dark colours. Your name opens a list with **Profile Settings** and **Sign Out**.
- Most lists have a search box and a **Filter** button at the top. Choose what you want, then click **Filter**.

### 2.3 The Dashboard

This is the first page after signing in. The four coloured boxes show the number of flats, how many are occupied, active tenants and new website inquiries. Click a box to open its list.

Look at **Leases ending soon** often. It lists leases that end within 60 days, and leases whose end date has already passed. Talk to those tenants, then renew the lease (section 7.4) or close it (section 12).

### 2.4 Your own name and password

Open **Profile Settings**. Change your name, email or phone and click **Save Profile Details**. To change your password, type the current one, then the new one twice, and save. Change the first password you were given on your first day.

## 3. Who can do what

| Work | Admin | Manager |
|---|---|---|
| See, add and edit flats, tenants, leases, bills, payments, expenses, repairs | Yes | Yes |
| Use advance money on a bill | Yes | Yes |
| Turn tenant portal access on or off, send notices | Yes | Yes |
| See reports | Yes | Yes |
| Delete anything | Yes | No |
| Void a payment, refund an advance | Yes | No |
| See the Audit Log | Yes | No |
| Add users, change roles | Yes | No |

This is how the software starts. An admin can change what each role may do (section 15). If a button in this manual is missing on your screen, your role does not have that permission.

## 4. First-time setup

Follow this order. Each step needs the one before it.

1. **Add every flat** (section 5).
2. **Register each tenant** (section 6) and upload their papers.
3. **Create a lease** joining one tenant to one flat (section 7).
4. **Record the advance** the tenant paid (section 7.2).
5. **Turn on portal access** for the tenant, if they will use it (section 6.4).
6. **Make the first bill** (section 8). From the next month, bills are made automatically.

### Your monthly routine

| When | What to do |
|---|---|
| 1st | Open **Rent Invoices** and check that every tenant has this month's bill. Make by hand the bills of tenants with metered gas or electricity |
| 1st to 7th | Print or hand over the bills |
| Whenever money comes in | Record the payment the same day and give the receipt |
| After the 7th | Open the due list (section 11) and call those who have not paid |
| Whenever money goes out | Enter the expense and attach the voucher |
| End of the month | Check **Income vs. Expense Statement**, and **Leases ending soon** on the dashboard |

## 5. Flats

Menu: **Flats & Units**

![The list of flats](images/flats.jpg)

### 5.1 Add a flat

1. Click **Add New Flat**.
2. Fill in **Flat / Unit Number**, **Floor Level**, **Size (Sq Ft)**, bedrooms and bathrooms.
3. Set **Initial Status**: vacant, or under maintenance if it cannot be rented yet.
4. Write the electricity, water and gas meter numbers. You can skip this now, but the advance receipt asks for the electricity and water meter numbers later.
5. Write the **Monthly Rent Cost**. This is the usual rent; you can agree a different rent in the lease.
6. Tick the facilities the flat has.
7. Click **Register Flat**.

![The form for a new flat](images/flat-new.jpg)

A vacant flat appears on the public website, so people can ask to see it. Your own photos of the flat cannot be added yet; the site shows a standard picture.

### 5.2 Flat status

You do not have to change the status yourself:

- **Occupied:** the flat has an active lease.
- **Maintenance:** no lease, but a repair is still open.
- **Vacant:** neither.

### 5.3 Edit or delete

Use the pencil icon to edit and the bin icon to delete. A flat with a lease, bill or other history cannot be deleted, because the old accounts need it. Changing the rent here does not change the rent of a running lease; use **Renew** for that.

## 6. Tenants

Menu: **Tenants**

![The list of tenants](images/tenants.jpg)

The icons at the end of each row, from left to right: view details, documents, portal access (key), edit (pencil), remove (bin).

### 6.1 Register a tenant

1. Click **Register New Tenant**.
2. Fill in the full name, NID or passport number, and mobile number. These three are required.
3. Write the mobile number in full, for example 01712345678. The tenant will sign in to the portal with it, so check it twice.
4. Add the emergency contact, husband or wife, job and addresses if you have them.
5. For each child click **Add Child** and write the birth certificate number. For each other adult click **Add Adult Member** and write the NID.
6. Click **Register Complete Profile**.

![The top part of the tenant form](images/tenant-new.jpg)

### 6.2 Upload papers

1. In the tenant's row, click the document icon.
2. Choose the **Type**: NID or passport, photo, rental agreement, police tenant form, or other.
3. Choose the **File** and click **Upload**.

![Uploading a tenant's papers](images/documents.jpg)

Files can be PDF, JPG, PNG or WebP, up to 2 MB. Large photos are made smaller for you. After uploading, open the picture once and make sure you can read it. A deleted document cannot be brought back.

### 6.3 Active and past tenants

When a tenant has left and everything is settled, edit the tenant and set the status to **Past**. Do not delete them. A tenant with any lease or payment history cannot be deleted anyway.

### 6.4 Give a tenant portal access

1. In the tenant's row, click the key icon.
2. Click **Turn on access**.
3. A temporary password appears. It is shown **only once**.
4. Click **Copy with address and number**. This copies the website address, mobile number and password together. Send it to that tenant only.

![A temporary password after turning on access](images/portal-access.jpg)

- **Reset password** gives a new temporary password if the tenant forgets theirs. The old password stops working and their phones are signed out.
- **Turn off access** stops the tenant from signing in. Do this when they leave.
- One mobile number can be used for only one tenant's portal. If the number changes, edit it in the tenant's profile, then check this page again.

## 7. Leases

Menu: **Lease Agreements**

A lease joins one tenant to one flat. Without it, no monthly bill can be made.

![The list of leases](images/leases.jpg)

### 7.1 Create a lease

1. Click **Create Lease Agreement**.
2. Choose the flat. Only vacant flats are listed.
3. Choose the tenant. If you cannot find them, register them first.
4. Set the start date. The end date is optional, but without it there is no reminder before the lease ends.
5. Write the **Agreed Monthly Rent**.
6. Write the advance, or leave it at 0. Read 7.2 first.
7. Under **Monthly charges**, write the fixed water, service, internet and guard charges. They are added to every monthly bill.
8. For gas and electricity choose **Prepaid by tenant** if the tenant tops up their own meter or card, or **Billed monthly** if you collect the money.
9. Click **Execute Agreement**. The flat becomes occupied.

![The form for a new lease](images/lease-new.jpg)

> **If you choose Billed monthly:** the amount changes every month, so the automatic bill skips this lease. You must make its bill by hand each month (section 8.3).

### 7.2 Record the advance

Use **one** of these two ways, never both, or the advance will be counted twice.

**Way A, with a printed receipt (recommended).** Leave the advance at 0 in the lease. Then:

1. Open **Advance Invoices** and click **Issue Advance Invoice**.
2. In **Select from Active Lease Agreement**, choose the lease. The tenant and flat fill in by themselves. Do not skip this, or the money will not be added to the lease.
3. Check the amount, method and date. Write the cheque or transaction number if there is one.
4. Fill in the electricity and water meter numbers.
5. Click **Generate Advance Invoice & Receipt**, then **Print Official Receipt**.

![The advance receipt form](images/advance-new.jpg)

**Way B, without a receipt.** Write the amount in **Advance / Security Deposit Received** while creating the lease. This suits old tenants who paid long ago.

An advance is not income when you receive it. It becomes income only when you use it to pay a bill.

### 7.3 The lease page

Click **View** in the list to see the term, the advance, the bills and the documents of one lease.

![One lease, with its advance and bills](images/lease.jpg)

Use **Edit** only to correct a mistake. Bills already made do not change.

### 7.4 Renew a lease or raise the rent

1. Open the lease and click **Renew**.
2. Set the **New end date**. It must be later than the present one. Leave it empty for a lease without an end date.
3. Write the new **Monthly rent**.
4. In **Rent applies from**, choose the first month of the new rent. A month that already has a bill cannot be chosen.
5. Click **Renew lease**.

![Renewing a lease](images/renew.jpg)

The advance and any unpaid bills carry on. Bills before the chosen month keep the old rent.

## 8. Monthly bills

Menu: **Rent Invoices**

![The list of bills](images/invoices.jpg)

Each lease can have one bill per month.

| Status | Meaning |
|---|---|
| Unpaid | Nothing has been paid |
| Partially Paid | Some money has been paid |
| Paid | Nothing is due |

### 8.1 Automatic bills

On the 1st, a bill is made for every active lease, with the rent and the fixed charges from the lease. The last date to pay is the 7th. Leases with **Billed monthly** gas or electricity are left out.

### 8.2 Make all bills yourself

Use this if the automatic bills were not made.

1. Click **Batch Generate Monthly Invoices**.
2. Check the month and the due date.
3. Leave **Other Charges for Every Bill** at 0, unless everyone pays something extra this month.
4. Click **Generate Invoices**.

![Making all bills of a month at once](images/batch.jpg)

The rent, service charge and other fixed charges on each bill come from that tenant's lease. An amount in **Other Charges for Every Bill** is added to all the bills, so leave it at 0 unless everyone must pay something extra this month.

A lease that already has a bill for the month is skipped, so pressing the button twice does no harm. If a lease was skipped because of metered gas or electricity, the message names it.

### 8.3 Make one bill

1. Click **Create Single Invoice**.
2. Choose the flat and tenant, the month and the last date to pay.
3. The rent comes from the lease and cannot be changed here.
4. Fill in service charge, water, internet and guard.
5. For gas or electricity that you collect, remove the **Prepaid** tick and write the amount.
6. Add anything else under **Other Charges**, with a short description.
7. **Advance Adjustment** uses the tenant's advance to pay part of this bill. **Discount / Waiver** reduces the bill. Leave both at 0 normally.
8. Check the total at the bottom and click **Issue Rent Invoice**.

![Making a single bill](images/invoice-new.jpg)

### 8.4 Print a bill

1. Click **View** next to the bill.
2. Choose **Dual Slip** (tenant copy and office copy on one page) or **Formal Invoice**.
3. Click **Print / Save PDF**. To save a file instead of printing, choose "Save as PDF" as the printer.

![A bill with tenant and office copies](images/invoice.jpg)

### 8.5 A bill is wrong

A bill cannot be edited. If no payment has been recorded, an admin deletes it with the bin icon and you make it again. If a payment has been recorded, an admin must void the payment first (section 9.3).

## 9. Payments and receipts

Menu: **Payments & Receipts**

![The list of payments](images/payments.jpg)

### 9.1 Record a payment

1. Click **Collect** next to the bill, or **Record Payment Collection** and choose the bill.
2. Check the tenant's name and the amount due.
3. Write the amount you received. **Pay Full Due** fills in the whole amount. It can be less than the due, but not more.
4. Set the date the money was received.
5. Choose the method: cash, bank, bKash, Nagad or other.
6. For anything except cash, write the transaction number.
7. Click **Record Payment Receipt**.

![Recording a payment](images/payment-new.jpg)

If a tenant pays two months together, record it twice, once for each bill.

### 9.2 Print the receipt

The receipt opens after saving. Click **Print Money Receipt**. It has a tenant copy and an office copy. To print it again later, click **Receipt** in the payments list.

![A payment receipt](images/receipt.jpg)

### 9.3 A payment was entered by mistake

An admin clicks **Void** next to the payment and writes the reason. The amount becomes due again on the bill. Then record the correct payment. The cancelled one stays in the list, so the accounts can always be checked.

## 10. Repairs and expenses

### 10.1 Repairs inside a flat

Menu: **Maintenance**

1. Click **Log Repair Ticket**.
2. Choose the flat, write what is wrong, and set the status and date.
3. Write the cost when you know it.
4. Click **Save Work Order**.
5. When the work is finished, edit it: set the status to completed and write the finish date and final cost.

![The list of repairs](images/maintenance.jpg)

The cost is counted as an expense in the reports. Do not enter the same cost again under **Building Expenses**.

### 10.2 Building expenses

Menu: **Building Expenses**

1. Click **Record New Expense**.
2. Choose the kind:
   - **Direct Expense:** day-to-day running, such as samity, dish bill, manager, cleaner, mechanic, lift, generator.
   - **Indirect Expense:** such as bank instalment, imam, caretaker, donation, meter bill, tax.
3. Click a ready-made item, or write your own title.
4. Choose the category and date, and write the amount.
5. Attach a picture or PDF of the voucher (up to 5 MB) if you have it.
6. Click **Record Expense**.

![Entering an expense](images/expense-new.jpg)

**Direct Invoice #1** and **Indirect Invoice #2** open a printable monthly list of each kind.

![The expense list](images/expenses.jpg)

## 11. Reports

Menu: **Financial Reports**

![The reports page](images/reports.jpg)

| Report | What it answers |
|---|---|
| **Rent Collection Report** | How much was collected, when and by which method |
| **Tenant Due List Report** | Who owes how much |
| **Income vs. Expense Statement** | How much is left after expenses |

Open a report, choose the dates or a ready-made range, and click the filter button. The buttons at the top print it, or save it for Excel with **Export CSV**.

![Tenants who still owe money](images/dues.jpg)

![Income and expenses for a period](images/income-expense.jpg)

- Income is the rent collected plus any advance used on bills.
- Money received as an advance is not income.
- Voided payments are not counted.
- Expenses include building expenses and repair costs.

## 12. When a tenant leaves

Do these in order.

1. **Make the last bill**, if it has not been made.
2. **Agree with the tenant** what happens to the advance: use it on unpaid bills, give it back, or some of each.
3. **Use the advance on a bill:** open the lease. Under **Use advance on invoices**, write the amount next to the bill and click **Save**.
4. **Give back the rest:** under **Refund to tenant**, write the amount, method and date, and click **Record refund**. Only an admin can do this. If you made a mistake, void the refund and enter it again.
5. **Check** that **Balance left** is 0 and no bill is due.
6. **Close the lease:** in the lease list click **Terminate**. The lease ends today and the flat becomes vacant.
7. **Turn off portal access** (section 6.4), after the tenant has saved any receipts they want.
8. **Set the tenant to Past** (section 6.3).

> **Terminate cannot be undone.** A closed lease cannot be opened or changed again. Settle the money first.

**Example.** The advance is ৳35,000. One bill of ৳18,000 is due. You use ৳18,000 of the advance on the bill and refund ৳17,000. The balance is 0. The reports show ৳18,000 as income, not ৳35,000.

## 13. Notices and reminders

Menu: **Tenant Notices**

![Writing a notice](images/notices.jpg)

### 13.1 Send a notice

1. In **To**, choose **All current tenants** or one tenant.
2. Write a short **Title** and the **Text**.
3. Read it again. A sent notice cannot be edited.
4. Click **Send notice**.

Tenants see it in the portal. Those who turned on notifications also get it on their phone. The title may show on a locked phone, so do not put private matters in it. The list shows how many have read it.

A tenant without portal access will not see notices. Call them.

### 13.2 Automatic reminders

The software writes these to tenants who have portal access:

| About | When |
|---|---|
| A bill that is not fully paid | 2 days before the last date, then 3 days and 10 days after it |
| A lease that is ending | 60 days and 30 days before the end date |

See them in the **Automatic reminders** tab, with whether each has been read. A reminder disappears from the tenant's portal when the bill is paid or the lease is renewed. No SMS or email is sent.

## 14. Inquiries and the audit log

### 14.1 People who want to see a flat

Menu: **Tour Inquiries / Leads**

Requests from the public website come here, with the person's phone number and preferred date. Call them, then change the status from new to contacted, and to closed when finished.

![Requests from the public website](images/leads.jpg)

### 14.2 Who changed what

Menu: **Audit Log** (admin)

It shows who created, changed, voided or deleted something, and when. For a change it shows the old and the new value. Use it when a figure looks wrong. Entries by "System" were made by the software itself.

![The audit log](images/audit-log.jpg)

## 15. Staff accounts and roles (admin)

### 15.1 Add a staff member

1. Open **System Users** and click **Add New User**.
2. Write the name, email and a first password of at least 12 characters.
3. Choose the role, normally **manager**.
4. Save, and tell them the password in person. Ask them to change it.

![Staff accounts](images/users.jpg)

Give each person their own account. Shared accounts make the audit log useless.

When someone leaves the job, click **Active** in their row to make the account inactive. They cannot sign in, and their old records stay. Staff accounts cannot be deleted, and you cannot turn off your own. Tenants also appear in this list, but manage them from **Portal access**.

### 15.2 Change what a role may do

Open **Roles & Permissions**, click **Configure** next to the role, tick or untick, and save. **Create New Role** makes a new one, for example an accountant who can only see reports. The change applies to everyone with that role.

![Roles](images/roles.jpg)

## 16. For tenants: using the portal

The portal is in Bangla. In this section the Bangla words from the screen are followed by their meaning.

### 16.1 First sign-in

1. Open the address the office sent you.
2. Type your mobile number (**মোবাইল নম্বর**) and the temporary password (**পাসওয়ার্ড**).
3. On your own phone, keep **এই ফোনে লগইন রাখুন** (stay signed in) ticked.
4. Press **লগইন** (sign in).
5. Choose your own password, at least 8 characters. Do not share it.

If you forget your password, call the office. They will give you a new temporary one.

![Portal sign-in](images/portal-login.jpg) ![Portal home](images/portal-home.jpg)

### 16.2 The five buttons at the bottom

| Button | What you see |
|---|---|
| **হোম** (Home) | Total due, recent bills, new notices |
| **বিল** (Bills) | Every bill. Press one to see rent, charges, paid and due |
| **পেমেন্ট** (Payments) | Every payment. Press one for its receipt, then **প্রিন্ট বা PDF** to print or save it |
| **নোটিশ** (Notices) | Notices from the office, and reminders |
| **অ্যাকাউন্ট** (Account) | Your lease and advance, notifications, password, sign out |

![A bill in the portal](images/portal-bill.jpg) ![Notices in the portal](images/portal-notices.jpg)

You cannot pay through the portal. Pay the office as usual; the payment shows here after the office records it. If you paid and it does not show, call the office.

### 16.3 Keep it on your phone like an app

- **Android:** in Chrome, open the menu (⋮) and choose "Add to Home screen".
- **iPhone:** in Safari, press the Share button and choose "Add to Home Screen".

### 16.4 Get notifications

Open **অ্যাকাউন্ট** and press **নোটিফিকেশন চালু করুন** (turn on notifications), then allow it when the phone asks. It can take a few seconds.

On an iPhone, first add the portal to the home screen, open it from there, and then turn on notifications. It needs iOS 16.4 or newer.

![Account page in the portal](images/portal-account.jpg)

## 17. Common problems

| Problem | What to do |
|---|---|
| A button in this manual is not on my screen | Your role does not have that permission. Ask an admin |
| I cannot sign in | Check the email and Caps Lock. An admin can check that your account is active |
| This month's bills were not made | Make them with **Batch Generate Monthly Invoices** or one by one (section 8) |
| One tenant has no bill | Is the lease active? If gas or electricity is **Billed monthly**, make the bill by hand |
| It says the month already has a bill | Search for the tenant in **Rent Invoices**; the bill is there |
| A flat is missing when I create a lease | Only vacant flats are listed. Close the old lease or finish the open repair |
| I cannot delete a flat or tenant | It has history. Set the tenant to **Past** instead |
| I cannot delete a bill | A payment is recorded on it. An admin must void the payment first |
| The payment amount is refused | It is more than the due. Record the rest on another bill |
| I issued an advance receipt but the lease shows no advance | The lease was not chosen on the form. An admin deletes the receipt and you make it again (section 7.2) |
| The advance is shown twice | It was entered in the lease and also as a receipt. Correct the lease with **Edit** |
| The temporary password was lost | Click **Reset password** for a new one |
| A tenant cannot sign in to the portal | Check that access is on and the mobile number is right, then reset the password |
| A tenant gets no notifications | They must turn them on in **অ্যাকাউন্ট**. On an iPhone the portal must be on the home screen |
| A file will not upload | Papers can be up to 2 MB, vouchers up to 5 MB |

## 18. Good habits

- Enter money on the day it is received or spent.
- Check the tenant's name and the amount before saving.
- Always give a receipt.
- Sign out on a shared computer.
- Never send one tenant's password or papers to anyone else.
- Ask the person who looks after the software to keep a regular backup of the data.
