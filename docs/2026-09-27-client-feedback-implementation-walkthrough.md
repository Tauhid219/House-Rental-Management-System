# Client Feedback Implementation Walkthrough
**Date:** September 27, 2026  
**Document Reference:** `docs/2026-09-27-client-feedback-implementation-walkthrough.md`  
**Target Repository:** House Rental Management System (Skyline Heights)  
**Reference Document:** `docs/Rent Information.csv`

---

## ১. সারসংক্ষেপ (Executive Summary)

`Rent Information.csv` ফাইলের ডেটা স্ট্রাকচার ও ক্লায়েন্টের ফিডব্যাকের ওপর ভিত্তি করে প্রজেক্টটিতে ৪টি বড় মডিউল আপডেট ও নতুন ফিচার ইমপ্লিমেন্ট করা হয়েছে:

1. **ভাড়াটিয়ার পূর্ণাঙ্গ ও পারিবারিক তথ্য সংগ্রহ:** ভাড়াটিয়ার নাম, জীবনসঙ্গীর নাম ও এনআইডি, অপ্রাপ্তবয়স্ক সন্তানদের জন্ম নিবন্ধন সার্টিফিকেট নং (BRC), প্রাপ্তবয়স্ক সদস্যদের নাম, সম্পর্ক ও এনআইডি, ভাড়াটিয়ার কর্মক্ষেত্র/অফিসের নাম ও ঠিকানা, বর্তমান ও স্থায়ী ঠিকানা।
2. **এডভান্স ইনভয়েস ও মিটার সুরক্ষা গ্যারান্টি:** এডভান্স গ্রহণকালে স্বয়ংক্রিয় অফিসিয়াল ইনভয়েস তৈরি, যেখানে ফ্ল্যাটের বিদ্যুৎ মিটার নং, পানির মিটার নং ও গ্যাস মিটার নং সুস্পষ্টভাবে উল্লেখ থাকবে যাতে একজনের পানি-বিদ্যুৎ অন্যজন ব্যবহারের কোনো সুযোগ না থাকে।
3. **মাসিক ভাড়ার ইনভয়েস (Fixed Rent):** মাসিক ভাড়ার ইনভয়েসে মূল বাড়ি ভাড়া (`House Rent`) লিজ চুক্তি অনুযায়ী অপরিবর্তনীয়/ফিক্সড থাকবে, এবং বাড়িওয়ালা/ম্যানেজার সার্ভিস চার্জ, পানি, গ্যাস, বিদ্যুৎ, ইন্টারনেট ও সিকিউরিটি গার্ড বিল বসিয়ে ইনভয়েস তৈরি করবেন।
4. **বাড়ির খরচের দুটি পৃথক ইনভয়েস/স্টেটমেন্ট:** CSV-এর লাইন ৪৬-৭২ অনুযায়ী বাড়ির খরচগুলোকে দুটি পৃথক গ্রুপে বিভক্ত করে দুটি আলাদা প্রিন্টযোগ্য অফিসিয়াল স্টেটমেন্ট তৈরি করা হয়েছে:
   - **Statement #1 (Direct Expenses):** প্রত্যক্ষ পরিচালনা খরচ (কল্যাণ সমিতি, ডিশ বিল, ম্যানেজার/বুয়া বেতন, মিস্ত্রি খরচ, লিফট ও জেনারেটর সার্ভিস)।
   - **Statement #2 (Indirect Expenses):** প্রাতিষ্ঠানিক ও পরোক্ষ খরচ (ব্যাংক কিস্তি, ইমাম সাহেবের হাদিয়া/বেতন, কেয়ারটেকার, দান/সদকা, মেইন মিটার ও ফ্ল্যাট মিটার বিদ্যুৎ/পানি বিল, ইন্টারনেট, শিক্ষা ও চিকিৎসা খরচ, সিটি কর্পোরেশন ও ইনকাম ট্যাক্স)।

---

## ২. মডিউলভিত্তিক বাস্তবায়ন বিবরণ

### মডিউল ১: ভাড়াটিয়া তথ্য সংগ্রহ ও ব্যবস্থাপনা (Tenant Full Profile)

#### ডেটাবেস ও ব্যাকএন্ড পরিবর্তন:
- `tenants` টেবিলে নতুন কলাম যুক্ত করা হয়েছে:
  - `spouse_name` (string)
  - `spouse_nid` (string)
  - `spouse_phone` (string)
  - `children` (JSON) - অপ্রাপ্তবয়স্ক সন্তানদের তালিকা (`name`, `brc_no`)
  - `adult_members` (JSON) - প্রাপ্তবয়স্ক সদস্যদের তালিকা (`name`, `relation`, `nid_no`, `phone`)
  - `workplace_name` (string) - কর্মক্ষেত্র / কোম্পানির নাম
  - `workplace_address` (text) - কর্মস্থলের ঠিকানা
  - `present_address` (text) - বর্তমান ঠিকানা

#### ফর্ম রিকোয়েস্ট ভ্যালিডেশন:
- `StoreTenantRequest.php` এবং `UpdateTenantRequest.php`-এ নতুন ফিল্ডগুলোর জন্য যথোপযুক্ত রুলস এবং অ্যারে ভ্যালিডেশন (`children.*.name`, `children.*.brc_no`, `adult_members.*.name`, `adult_members.*.nid_no` ইত্যাদি) যোগ করা হয়েছে।

#### ইউজার ইন্টারফেস (UI):
- **Create & Edit Page (`resources/js/pages/admin/tenants/create.tsx` ও `edit.tsx`):**
  - ভাড়াটিয়ার জীবনসঙ্গীর তথ্য সেকশন।
  - অপ্রাপ্তবয়স্ক সন্তান যোগ করার ডাইনামিক টেবিল (Add Child / Remove বাটন সহ নাম ও Birth Certificate No ইনপুট)।
  - প্রাপ্তবয়স্ক পরিবারের সদস্য যোগ করার ডাইনামিক টেবিল (Add Member বাটন সহ নাম, সম্পর্ক, NID ও মোবাইল ইনপুট)।
  - কর্মস্থল ও অফিশিয়াল ঠিকানার ইনপুট বক্স।
- **Index Page (`resources/js/pages/admin/tenants/index.tsx`):**
  - ভিউ মডালে সমস্ত পারিবারিক তথ্য, এনআইডি এবং বার্থ সার্টিফিকেট নম্বর গোছানো ব্যাজ ও টেবিলে দেখার ব্যবস্থা।

---

### মডিউল ২: ফ্ল্যাটের মিটারসমূহ ও এডভান্স ইনভয়েস (Advance Invoice & Meter Anti-Tampering)

#### ফ্ল্যাট মিটার ট্র্যাকিং:
- `flats` টেবিলে ৩টি মিটার ট্র্যাকিং কলাম যুক্ত করা হয়েছে:
  - `electricity_meter_no`
  - `water_meter_no`
  - `gas_meter_no`
- ফ্ল্যাট তৈরি (`flats/create.tsx`) ও এডিট (`flats/edit.tsx`) পেজে মিটার ইনপুট সেকশন যোগ করা হয়েছে।

#### নতুন এডভান্স ইনভয়েস মডিউল:
- **মাইগ্রেশন:** `create_advance_invoices_table` (ইনভয়েস নং, লিজ আইডি, ভাড়াটিয়া আইডি, ফ্ল্যাট আইডি, তারিখ, পেমেন্ট মেথড, ট্রানজেকশন আইডি, টাকার পরিমাণ, বিদ্যুৎ/পানি/গ্যাস মিটার নং, নোটস)।
- **মডেল:** `app/Models/AdvanceInvoice.php` (ইনভয়েস নম্বরের ইউনিক সিকোয়েন্স জেনারেটর এবং কথায় টাকার পরিমাণ লেখার জন্য `amount_in_words` এক্সেসর যুক্ত)।
- **কন্ট্রোলার:** `app/Http/Controllers/Admin/AdvanceInvoiceController.php`।
- **প্রিন্টযোগ্য ইনভয়েস পেজ (`resources/js/pages/admin/advance-invoices/show.tsx`):**
  - অফিসিয়াল A4 সাইজ মানি রিসিপ্ট / ইনভয়েস।
  - **ডেডিকেটেড মিটার ভেরিফিকেশন বক্স:**
    - বিদ্যুৎ মিটার নম্বর (Electricity Meter No)
    - পানির মিটার নম্বর (Water Meter No)
    - গ্যাস মিটার নম্বর (Gas Meter No)
  - **ইউটিলিটি আইসোলেশন ও সুরক্ষা ক্লজ:** স্পষ্ট শর্ত জুড়ে দেওয়া হয়েছে যেন কোনো ভাড়াটিয়ার বিদ্যুৎ বা পানির মিটার অন্য কারো সাথে ইন্টারকানেক্ট বা অদলবদল না হতে পারে।
  - বাড়িওয়ালা ও ভাড়াটিয়া উভয়ের স্বাক্ষরের জন্য ডেডিকেটেড সিগনেচার এরিয়া।

---

### মডিউল ৩: ফিক্সড রেন্ট ইনভয়েস (Fixed Rent + Custom Utilities)

- **ভাড়া অপরিবর্তনীয় (Readonly / Locked):**
  - `resources/js/pages/admin/invoices/create.tsx` পেজে ফ্ল্যাট ও ভাড়াটিয়া নির্বাচন করলে তাদের লিজ চুক্তির মূল ভাড়াটি স্বয়ংক্রিয়ভাবে ইনপুট হয়ে যাবে এবং ইনপুট ফিল্ডটি **Readonly (Fixed)** থাকবে যাতে ভুলবশত মূল ভাড়া পরিবর্তিত না হয়।
- **নতুন ইউটিলিটি বিল যোগ:**
  - CSV ফাইল অনুযায়ী মাসিক ভাড়ার ইনভয়েসে **Internet Bill** এবং **Guard Bill** নতুনভাবে যোগ করা হয়েছে (`rent_invoices` টেবিল এবং `leases` টেবিলে)।
  - পানি বিল, গ্যাস বিল, বিদ্যুৎ বিল, ইন্টারনেট বিল, গার্ড বিল, অন্যান্য সার্ভিস চার্জ, এডভান্স সমন্বয় ও ছাড় যোগ করে মোট প্রদেয় টাকা রিয়েল-টাইমে ক্যালকুলেট হয়।
- **প্রিন্ট বিল স্লিপ (`resources/js/pages/admin/invoices/show.tsx`):**
  - ভাড়ার অফিসিয়াল ইনভয়েস এবং বিল স্লিপে ইন্টারনেট ও গার্ড বিল অন্তর্ভুক্ত করা হয়েছে এবং রেফারেন্স হিসেবে ফ্ল্যাটের সংশ্লিষ্ট বিদ্যুৎ ও পানি মিটার নম্বর প্রিন্ট হচ্ছে।

---

### মডিউল ৪: বাড়ির খরচের দুটি আলাদা ইনভয়েস (Dual Expense Statements)

CSV ফাইলের খরচগুলোকে সুস্পষ্টভাবে দুটি ক্যাটাগরিতে বিভক্ত করা হয়েছে:

#### ১. Statement #1: Direct Expenses Invoice (`/admin/expenses/direct-invoice`)
- **ফাইল:** `resources/js/pages/admin/expenses/direct-invoice.tsx`
- **অন্তর্ভুক্ত খরচসমূহ:**
  - কল্যাণ সমিতি (Kallan Samity)
  - ডিশ বিল (Dish Bill)
  - ম্যানেজার বেতন (Manager Salary)
  - বুয়া বেতন (Bua Salary)
  - স্যানিটারি মিস্ত্রি (Sanitary Mistori)
  - ইলেকট্রিক মিস্ত্রি (Electric Mistori)
  - লিফট সার্ভিসিং (Lift Service)
  - জেনারেটর সার্ভিসিং (Generator Service)

#### ২. Statement #2: Indirect Expenses Invoice (`/admin/expenses/indirect-invoice`)
- **ফাইল:** `resources/js/pages/admin/expenses/indirect-invoice.tsx`
- **অন্তর্ভুক্ত খরচসমূহ:**
  - ব্যাংক কিস্তি (Bank Installment)
  - দান / সদকা (Donation)
  - ইমাম সাহেবের হাদিয়া / বেতন (Salary for Imam)
  - কেয়ারটেকার বেতন (Caretaker)
  - পানি বিল (Water Bill)
  - মেইন মিটার বিদ্যুৎ বিল (Electric Main Meter)
  - ফ্ল্যাটভিত্তিক মিটার বিদ্যুৎ বিল (Liton / Titu Flat Meter)
  - ইন্টারনেট বিল (Internet Bill)
  - শিক্ষা খরচ (Education Expenses)
  - সিটি কর্পোরেশন ট্যাক্স (City Corporation Tax)
  - ইনকাম ট্যাক্স (Income Tax)
  - চিকিৎসা খরচ (Treatment Expenses)

#### ইউআই ও লেজার ফিচারসমূহ (`expenses/index.tsx`, `create.tsx`, `edit.tsx`):
- খরচ এন্ট্রির সময় **Direct** নাকি **Indirect** তা রেডিও বাটনে সিলেক্ট করা যাবে।
- CSV থেকে সরাসরি ক্লিক করে খরচ এন্ট্রি করার জন্য **Quick Preset Chips** যুক্ত করা হয়েছে।
- ইনডেক্স পেজে মাসভিত্তিক ফিল্টার এবং একটি ক্লিকেই **Statement #1** ও **Statement #2** প্রিন্ট করার শর্টকাট বোতাম দেওয়া হয়েছে।

---

## ৩. ডেটাবেস মাইগ্রেশনের তালিকা

নিম্নলিখিত ৪টি মাইগ্রেশন ফাইল তৈরি করা হয়েছে:
1. `database/migrations/2026_09_27_000001_add_family_and_job_fields_to_tenants_and_flats_table.php`
2. `database/migrations/2026_09_27_000002_add_internet_and_guard_bill_to_rent_invoices_table.php`
3. `database/migrations/2026_09_27_000003_create_advance_invoices_table.php`
4. `database/migrations/2026_09_27_000004_add_expense_type_to_expenses_table.php`

> **লোকাল রান করার কমান্ড:**
> ```bash
> php artisan migrate
> ```

---

## ৪. cPanel হোস্টিং ও প্রোডাকশন বিল্ড গাইডলাইন

### গিটহাব ও cPanel আর্কিটেকচার:
- প্রজেক্টের `.gitignore` ফাইলে `/public/build` ফোল্ডারটিকে ইগনোর করা নেই।
- লোকাল পিসিতে `npm run build` রান করার মাধ্যমে React/Inertia কোড কম্পাইল হয়ে সম্পূর্ণ স্ট্যাটিক এসেট হিসেবে `public/build/` ফোল্ডারে সংরক্ষিত হয়েছে।
- ফলে গিটহাবে পুশ করার পর cPanel-এ `git pull` দিলেই কোনো প্রকার Node.js ছাড়াই ব্রাউজার সরাসরি এই বিল্ড ফাইলগুলো পেয়ে যাবে।

### ডিপ্লয়মেন্ট ধাপসমূহ:
1. **লোকাল কমিট ও পুশ:**
   ```bash
   npm run build
   git add .
   git commit -m "Implement client feedback: tenant details, advance invoice with meters, fixed rent, and dual expense statements"
   git push origin main
   ```
2. **cPanel-এ রান:**
   ```bash
   git pull origin main
   php artisan migrate --force
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

---

## ৫. টেস্ট ও বিল্ড ভেরিফিকেশন স্ট্যাটাস

- **Vite Production Compilation:** `npm run build` সফলভাবে সম্পন্ন হয়েছে (সবকটি পেজ এরর-মুক্তভাবে বান্ডল হয়েছে)।
- **TypeScript & Linting:** কোনো কম্পাইলেশন বা সিনট্যাক্স এরর নেই।
- **Print Optimization:** সবকটি ইনভয়েস পেজে (`@media print`) কনফিগার করা আছে যাতে প্রিন্ট দিলে সাইডবার, হেডার ও নেভিগেশন হাইড হয়ে অফিশিয়াল A4 শিট আকারে প্রিন্ট হয়।
