# 🏥 SSP Nursing Care Services – Appointment Booking System

A full-stack, production-ready online appointment booking system with automated Twilio SMS notifications and an admin dashboard.

## ✨ Features

- **Patient Booking Form** — 13-field appointment form with full validation
- **Unique Appointment IDs** — Format: `SSP-2026-XXXXX`
- **Twilio SMS Notifications** — Automatic standard SMS alert to SSP business number and confirmation SMS to patient upon booking
- **Patient Status Updates** — Automatic SMS message when admin updates appointment status
- **Admin Dashboard** — View, search, filter, and update all appointments
- **Secure Admin Login** — Password-protected with HttpOnly session cookie
- **SQLite Database** — Zero-setup local database via Prisma ORM
- **Demo Mode** — Works without Twilio credentials (clean console logs)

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

# Twilio SMS Configuration
TWILIO_ACCOUNT_SID="your_twilio_account_sid"     # From Twilio Console (AC...)
TWILIO_AUTH_TOKEN="your_twilio_auth_token"       # From Twilio Console
TWILIO_PHONE_NUMBER="+1XXXXXXXXXX"               # Twilio active phone number
TWILIO_ADMIN_PHONE_NUMBER="+919XXXXXXXXX"        # Phone number to receive booking alerts
TWILIO_PATIENT_NOTIFY="true"                     # Send confirmation SMS to patient

# Admin Dashboard
ADMIN_PASSWORD="your_secure_password"            # Admin dashboard password
NEXT_PUBLIC_APP_URL="http://localhost:3000"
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

## 💬 Twilio SMS Setup

1. Sign up or log in to your [Twilio Console](https://console.twilio.com/).
2. Copy your **Account SID** and **Auth Token** from the Twilio Console dashboard.
3. Get a Twilio phone number with SMS capabilities (e.g. `+1234567890`).
4. Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_PHONE_NUMBER` in `.env.local`.
5. Set `TWILIO_ADMIN_PHONE_NUMBER` to the phone number (with country code, e.g. `+916384248520`) where new appointment SMS alerts should be delivered.
6. Optional: Set `TWILIO_PATIENT_NOTIFY="true"` to also send an instant SMS booking confirmation to the patient.

> **Demo Mode**: If Twilio credentials are left blank, the system automatically logs formatted SMS payloads to the console during bookings.

---

## 🔑 Admin Dashboard

- URL: `http://localhost:3000/admin`
- Password: Set via `ADMIN_PASSWORD` in `.env.local` (default: `admin@ssp2024`)
- Session expires after **8 hours**

### Features:
- View all appointments with pagination
- Search by patient name, mobile, or appointment ID
- Filter by status, service, and date
- Update appointment status (6 statuses) with automatic patient notification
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
| SMS Notifications | Twilio SDK |
| Styling | Vanilla CSS (Dark glassmorphism theme) |
| Validation | Zod v4 |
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
│   ├── twilio.ts                   # Twilio SMS API helper
│   ├── appointment-id.ts           # SSP-YYYY-XXXXX generator
│   └── validations.ts              # Zod schemas
├── prisma/
│   ├── schema.prisma               # DB schema
│   └── dev.db                      # SQLite file (auto-created)
└── .env.local                      # Secrets (never commit!)
```
