# 🏥 SSP Nursing Care Services – Appointment Booking System

A full-stack, production-ready online appointment booking system with automatic WhatsApp Business Cloud API notifications and admin dashboard.

## ✨ Features

- **Patient Booking Form** — 13-field appointment form with full validation
- **Unique Appointment IDs** — Format: `SSP-2026-XXXXX`
- **WhatsApp Notifications** — Automatic message to SSP business number via Meta WhatsApp Cloud API
- **Patient Status Updates** — Optional WhatsApp message when admin updates appointment status
- **Admin Dashboard** — View, search, filter, and update all appointments
- **Secure Admin Login** — Password-protected with HttpOnly session cookie
- **SQLite Database** — Zero-setup local database via Prisma ORM
- **Demo Mode** — Works without WhatsApp credentials (prints to console)

## 🚀 Quick Start

### 1. Clone and Install

```bash
cd nurse-appointment
npm install
```

### 2. Set Up Environment Variables

Copy the example file and fill in your values:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
DATABASE_URL="file:./dev.db"                     # SQLite file path (keep as-is)
WHATSAPP_PHONE_NUMBER_ID="your_phone_number_id"  # From Meta Developer Portal
WHATSAPP_ACCESS_TOKEN="your_access_token"        # Permanent token from Meta App
WHATSAPP_BUSINESS_NUMBER="919XXXXXXXXX"          # SSP WhatsApp number (country code + number, no +)
WHATSAPP_PATIENT_NOTIFY="true"                   # true = send status updates to patient
ADMIN_PASSWORD="your_secure_password"            # Admin dashboard password
```

### 3. Set Up Database

```bash
npx prisma db push
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the patient booking form.

Open [http://localhost:3000/admin](http://localhost:3000/admin) for the admin dashboard.

---

## 📱 WhatsApp Cloud API Setup

1. Create a [Meta Developer Account](https://developers.facebook.com/)
2. Create a new app → Add **WhatsApp** product
3. Go to **WhatsApp → Getting Started**
4. Get your **Phone Number ID** and generate a **Permanent Access Token**
5. Add these to your `.env.local` file
6. Set `WHATSAPP_BUSINESS_NUMBER` to the SSP WhatsApp business number (e.g., `919876543210`)

> **Demo Mode**: If credentials are not set, the system will log the WhatsApp message payload to the console instead of sending it. The booking still works normally.

---

## 🔑 Admin Dashboard

- URL: `http://localhost:3000/admin`
- Password: Set via `ADMIN_PASSWORD` in `.env.local` (default: `admin@ssp2024`)
- Session expires after **8 hours**

### Features:
- View all appointments with pagination
- Search by patient name, mobile, or appointment ID
- Filter by status, service, and date
- Update appointment status (6 statuses)
- Expand rows to see full patient details

---

## 📋 Appointment Statuses

| Status | Description |
|--------|-------------|
| 🟡 Pending | New request, not yet contacted |
| 🔵 Contacted | Patient has been called |
| 🩺 Confirmed | Appointment confirmed |
| 🟣 Nurse Assigned | Healthcare professional assigned |
| 🟢 Completed | Service delivered |
| 🔴 Cancelled | Appointment cancelled |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Database | SQLite + Prisma ORM v7 |
| Styling | Vanilla CSS (Dark glassmorphism theme) |
| WhatsApp | Meta WhatsApp Cloud API v21.0 |
| Validation | Zod v4 |
| HTTP Client | Axios |
| Admin Auth | Password + HttpOnly session cookie |

---

## 📁 Project Structure

```
├── app/
│   ├── page.tsx                    # Home + Booking form
│   ├── layout.tsx                  # Root layout
│   ├── globals.css                 # Design system
│   ├── booking/success/            # Success page
│   ├── admin/                      # Admin login + dashboard
│   └── api/                        # API routes
├── lib/
│   ├── prisma.ts                   # DB client
│   ├── whatsapp.ts                 # WhatsApp API helper
│   ├── appointment-id.ts           # SSP-YYYY-XXXXX generator
│   └── validations.ts              # Zod schemas
├── prisma/
│   ├── schema.prisma               # DB schema
│   └── dev.db                      # SQLite file (auto-created)
└── .env.local                      # Secrets (never commit!)
```

---

## 🔒 Security Notes

- `.env.local` is in `.gitignore` — never commit it
- All WhatsApp API calls are server-side only
- Admin uses `HttpOnly` cookies — not accessible from JavaScript
- Input validation on both client and server (Zod)
