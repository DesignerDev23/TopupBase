# TopupBase

**Powering VTU agents** — A production-ready VTU agent mobile app for resellers, POS owners, and shop operators.

## Stack

- **React Native** (Expo)
- **Expo Router** (file-based navigation)
- **TypeScript**
- **Axios** (API client with Bearer token & 401 refresh)
- **Expo Secure Store** (tokens)
- **React Native Toast Message**
- **Expo Print** & **Expo Sharing** (receipts)

## Branding

- **Primary:** Orange `#FF7A00`
- **Secondary:** Black `#111111`
- **Accent:** Gold `#FFC857`
- **Background:** `#F8F9FB`
- **Font:** Outfit

## Backend

- **Base URL:** `https://nurain-data.onrender.com/api/v1`
- All requests use `Authorization: Bearer <token>` when logged in.
- Token refresh on 401 (if `/auth/refresh` is available).
- Idempotency keys sent on VTU purchase requests.

## Features

- **Auth:** Splash → Login / Register / Forgot password
- **Dashboard:** Wallet balance, today/week/month profit, quick sell, low balance alert, recent transactions
- **Sell:** Airtime, Data, Electricity, Cable, Exam pins (UI), Bulk SMS
- **Wallet:** Balance, fund via Paystack, wallet history
- **Transactions:** List with filters (today / week / month), tap to open receipt
- **Receipt:** POS-style receipt with Download & Share (WhatsApp)
- **Profile:** User info, Business analytics, Sub-agents, Fund wallet, Logout
- **Analytics:** Profit overview, daily transaction chart, most sold service
- **Sub-agents:** Add sub-agent (name, phone, commission %) — UI ready for backend

## Run

```bash
npm install
npx expo start
```

Then press **a** for Android, **i** for iOS, or scan the QR code with Expo Go.

## Project structure

```
app/
  _layout.tsx          # Root: fonts, AuthProvider, Toast, Stack
  index.tsx            # Redirect to (tabs) or (auth)/splash
  (auth)/              # Splash, Login, Register, Forgot password
  (tabs)/              # Dashboard, Sell, Transactions, Wallet, Profile
  receipt.tsx          # Receipt modal (download/share)
  fund-wallet.tsx      # Fund via Paystack
  analytics.tsx        # Business analytics
  sub-agents.tsx       # Sub-agent list & add form
lib/
  api.ts               # Axios instance, interceptors, API methods
  auth-context.tsx     # Auth state, login, register, logout
  storage.ts           # Secure store wrapper
  idempotency.ts       # Idempotency key generator
constants/
  theme.ts             # Colors, spacing, typography
types/
  api.ts               # User, Transaction, Wallet, ReceiptData, etc.
components/
  LowBalanceBanner.tsx
  receipt/ReceiptView.tsx
  ui/Card.tsx
  ui/Skeleton.tsx
```

## Environment

No env file required by default. To override API base URL, you can add a config module and point `lib/api.ts` at it.
