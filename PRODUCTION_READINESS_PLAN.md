# BingoPlus — Production Readiness Plan

> **Generated:** 2026-07-17
> **Current Status:** Prototype (15/100)
> **Estimated Effort:** 14–16 working days
> **Tech Stack:** React 19, Vite, TypeScript, Tailwind CSS 4, shadcn/ui, Zustand, Supabase

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Phase 0 — Fix Runtime Crashes](#2-phase-0--fix-runtime-crashes)
3. [Phase 1 — Backend Foundation (Supabase)](#3-phase-1--backend-foundation-supabase)
4. [Phase 2 — Store Migration & Data Layer](#4-phase-2--store-migration--data-layer)
5. [Phase 3 — Component Fixes & Mock Removal](#5-phase-3--component-fixes--mock-removal)
6. [Phase 4 — Missing Features & Flows](#6-phase-4--missing-features--flows)
7. [Phase 5 — Security & Code Quality](#7-phase-5--security--code-quality)
8. [Phase 6 — Testing](#8-phase-6--testing)
9. [Phase 7 — Performance Optimization](#9-phase-7--performance-optimization)
10. [Phase 8 — Deployment & CI/CD](#10-phase-8--deployment--cicd)
11. [Phase 9 — Polish & Final Audit](#11-phase-9--polish--final-audit)
12. [Appendix A — Full Bug Inventory](#12-appendix-a--full-bug-inventory)
13. [Appendix B — Unused Dependencies](#13-appendix-b--unused-dependencies)
14. [Appendix C — Security Concerns](#14-appendix-c--security-concerns)
15. [Appendix D — File Inventory](#15-appendix-d--file-inventory)

---

## 1. Executive Summary

The app is a **client-side-only prototype** with a polished UI shell. It has 4 critical runtime bugs, 100% mock data (zero backend calls), and multiple non-functional features. The bingo engine, type system, and Zod validators are well-built. Reaching production requires: fixing crashes, wiring up Supabase, replacing all mock data, and standardizing the codebase.

**Strengths:**
- Complete 75-ball bingo engine (`bingoEngine.ts`) with all winning patterns
- Comprehensive Zod validation schemas
- Rich game UI (TTS, sounds, confetti, multi-card, auto-mark, chat, emoji reactions)
- Good code splitting (lazy routes) and error boundary
- 54 shadcn/ui components available

**Critical Weaknesses:**
- 4 P0 bugs that crash the app immediately
- 12 unused production dependencies bloating the bundle
- All data is hardcoded mock data — zero API calls
- No authentication (any password works)
- Wallet/auth balance desync between two stores
- Dead files, inconsistent styling, broken navigation

---

## 2. Phase 0 — Fix Runtime Crashes

**Duration:** Day 1
**Goal:** App runs without crashing on any user action

### 2.1 Fix Missing `Navigate` Import in LoginPage

**File:** `src/components/auth/LoginPage.tsx:39`
**Bug:** Uses `<Navigate to={...}>` but only imports `{ Link, useNavigate }` from react-router-dom. `Navigate` is never imported.
**Fix:** Add `Navigate` to the import statement.

```diff
- import { Link, useNavigate } from 'react-router-dom';
+ import { Link, Navigate, useNavigate } from 'react-router-dom';
```

### 2.2 Fix PlayerDashboard Missing Required Prop

**File:** `src/components/player/PlayerDashboard.tsx`
**Bug:** Declares `interface PlayerDashboardProps { onJoinGame: (gameId: string) => void }` as required, but `App.tsx:103` renders `<PlayerDashboard />` with zero props. Clicking "Join Game" crashes.
**Fix:** Either:
- (A) Make `onJoinGame` optional and use `useNavigate` internally to navigate to `/game/${gameId}`, or
- (B) Remove the prop and handle navigation entirely inside the component via React Router.

Recommended: Option B — the component is a routed page, navigation should be internal.

### 2.3 Fix LiveGame Missing Required Props

**File:** `src/components/game/LiveGame.tsx:120`
**Bug:** Declares `interface LiveGameProps { gameId: string; onBack: () => void }` but `App.tsx:126` renders `<LiveGame />` with zero props. Shows "Game not found" immediately; "Back" button crashes.
**Fix:** Read `gameId` from route params (`useParams`), derive `onBack` from `useNavigate`.

```tsx
const { gameId } = useParams<{ gameId: string }>();
const navigate = useNavigate();
// Remove all prop dependencies
```

### 2.4 Fix Sidebar Navigation Paths

**File:** `src/components/layout/Sidebar.tsx:33-55`
**Bug:** All `NAV_ITEMS` use un-prefixed paths (`/dashboard`, `/wallet`, `/players`, `/games`). Actual routes are role-prefixed (`/player`, `/player/wallet`, `/agent/players`, `/admin/games`). Every sidebar link leads to 404.
**Fix:** Prefix all paths based on the user's role. Read role from `useAuthStore` and construct paths dynamically.

### 2.5 Fix BottomNav Navigation

**File:** `src/components/layout/AppLayout.tsx:44`
**Bug:** `BottomNav` receives `onNavigate={() => {}}` — a no-op function. All nav buttons are inert.
**Fix:** Wire `onNavigate` to `useNavigate` with correct role-prefixed paths.

### 2.6 Delete Dead Files

Remove these old skeleton files (no longer imported anywhere):
- `src/pages/AgentDashboard.tsx`
- `src/pages/LiveGame.tsx`
- `src/pages/PlayerDashboard.tsx`
- `src/pages/SuperAdminDashboard.tsx`

---

## 3. Phase 1 — Backend Foundation (Supabase)

**Duration:** Days 2–3
**Goal:** Supabase project, schema, auth, and API service layer

### 3.1 Create Supabase Project & Schema

**Tables:**

| Table | Key Columns | Notes |
|-------|-------------|-------|
| `users` | id, email, phone, name, role (PLAYER/AGENT/SUPER_ADMIN), balance, referral_code, referred_by, avatar_url, created_at | RLS enabled |
| `rooms` | id, name, description, min_players, max_players, entry_fee, is_active, created_by | — |
| `games` | id, room_id, agent_id, status (WAITING/IN_PROGRESS/FINISHED/CANCELLED), bet_amount, called_numbers, winning_pattern, winner_id, started_at, ended_at | Realtime enabled |
| `game_cards` | id, game_id, player_id, card_number, numbers, marked_numbers, purchased_at | — |
| `transactions` | id, user_id, type (DEPOSIT/WITHDRAWAL/BET/PAYOUT/REFERRAL_BONUS), amount, status (PENDING/APPROVED/REJECTED), proof_url, notes, created_at | — |
| `claims` | id, game_id, player_id, pattern, status (PENDING/APPROVED/REJECTED), called_numbers_snapshot, created_at | — |
| `referrals` | id, referrer_id, referred_id, status, created_at | — |
| `promotions` | id, title, description, bonus_amount, min_deposit, expires_at, is_active, created_by | — |
| `notifications` | id, user_id, title, message, type, read, created_at | — |
| `game_chat` | id, game_id, user_id, message, type (USER/SYSTEM/EMOJI), created_at | Realtime enabled |

**Row Level Security (RLS) Policies:**
- Players can only see their own data + public game data
- Agents can manage their own games and view their assigned players
- Super admins have full access
- All tables have RLS enabled

### 3.2 Environment Variables

Create `.env` and `.env.example`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_APP_URL=http://localhost:5173
```

### 3.3 Create Supabase Client

**File:** `src/lib/supabase.ts`

```ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

### 3.4 Create API Service Layer

**Directory:** `src/services/`

| Service | File | Responsibility |
|---------|------|----------------|
| Auth | `src/services/authService.ts` | Login, register, logout, session refresh, role check |
| Games | `src/services/gameService.ts` | CRUD games, join/leave, start/end, call numbers |
| Wallet | `src/services/walletService.ts` | Balance, deposit, withdraw, transactions |
| Players | `src/services/playerService.ts` | Profile, referral tracking, game history |
| Agents | `src/services/agentService.ts` | Manage players, coin requests, game creation |
| Admin | `src/services/adminService.ts` | Users, rooms, games, reports, settings |
| Realtime | `src/services/realtimeService.ts` | Supabase Realtime subscriptions for live games |

### 3.5 Replace Auth with Supabase Auth

**File:** `src/stores/authStore.ts`

- Replace hardcoded `DEMO_USERS` with `supabase.auth.signInWithPassword()`
- Add `supabase.auth.signUp()` for registration
- Implement session refresh with `supabase.auth.onAuthStateChange()`
- Store Supabase session (not mock JWT)
- Remove `password` from User type

### 3.6 Security: Remove Password from Client

- Remove `password?: string` from `User` type in `src/types/index.ts`
- Never store passwords client-side
- Use Supabase's built-in password hashing (bcrypt)

---

## 4. Phase 2 — Store Migration & Data Layer

**Duration:** Days 4–5
**Goal:** All stores read from Supabase, not mock data

### 4.1 Migrate `authStore`

| Before | After |
|--------|-------|
| Hardcoded `DEMO_USERS` | `supabase.auth.signInWithPassword()` |
| Mock JWT `mock_jwt_<random>` | Real Supabase JWT |
| Password in localStorage | No password stored |
| No token refresh | `onAuthStateChange` listener |

### 4.2 Migrate `walletStore`

| Before | After |
|--------|-------|
| `balance: 500` in localStorage | `supabase.from('users').select('balance')` |
| Independent of authStore.balance | Single source of truth via Supabase |
| Local-only mutations | API calls with optimistic updates |

**Fix the balance desync:** `walletStore.balance` and `authStore.user.balance` are completely independent. After migration, both read from the same Supabase `users.balance` column.

### 4.3 Migrate `gameStore`

| Before | After |
|--------|-------|
| `MOCK_GAMES` imported directly | `supabase.from('games').select()` |
| Local `currentGame` state | Realtime subscription on `games` table |
| `MOCK_GAME_CHAT_MESSAGES` | Realtime subscription on `game_chat` table |
| Partial persistence (gameHistory only) | Full server-backed state |

### 4.4 Migrate `notificationStore`

| Before | After |
|--------|-------|
| Mock notifications | `supabase.from('notifications').select()` |
| No push capability | Ready for future Web Push integration |

### 4.5 Create Data Access Layer

**Directory:** `src/services/` (extends Phase 1)

Every component should call a service function, never import MOCK_* data. Pattern:

```tsx
// Before (BAD)
import { MOCK_GAMES } from '@/lib/mockData';

// After (GOOD)
import { gameService } from '@/services/gameService';
const { data: games, isLoading } = useQuery(['games'], gameService.listActive);
```

### 4.6 Add Loading/Error State Pattern to All Stores

```ts
interface StoreState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  fetch: () => Promise<void>;
}
```

---

## 5. Phase 3 — Component Fixes & Mock Removal

**Duration:** Days 6–7
**Goal:** All components use real data, proper loading/empty states

### 5.1 Remove All MOCK_* Imports

**Files to update (13 components):**

| Component | Mock Imports to Remove |
|-----------|----------------------|
| `PlayerDashboard.tsx` | `MOCK_GAMES`, `MOCK_PROMOTIONS` |
| `AgentDashboard.tsx` | `MOCK_USERS`, `MOCK_CLAIMS`, `MOCK_COIN_REQUESTS`, `MOCK_GAMES` |
| `AgentPlayersPage.tsx` | `MOCK_USERS` |
| `CoinRequestsPage.tsx` | `MOCK_COIN_REQUESTS` |
| `SuperAdminDashboard.tsx` | `MOCK_USERS`, `MOCK_GAMES` |
| `AdminAgentsPage.tsx` | `MOCK_USERS` |
| `AdminPlayersPage.tsx` | `MOCK_USERS` |
| `AdminGamesPage.tsx` | `MOCK_GAMES`, `MOCK_CLAIMS` |
| `AdminRoomsPage.tsx` | `MOCK_ROOMS` |
| `AdminReportsPage.tsx` | `MOCK_USERS`, `MOCK_TRANSACTIONS`, `MOCK_GAMES` |
| `LiveGame.tsx` | `MOCK_GAMES`, `MOCK_GAME_CHAT_MESSAGES` |
| `GameRoomBrowser.tsx` | `MOCK_ROOMS` |
| `ReferralsPage.tsx` | `MOCK_REFERRALS` |

### 5.2 Add Skeleton Loading States

Every data-dependent page needs a skeleton loader:

- `PlayerDashboard`: skeleton for game cards grid, stats bar
- `WalletPage`: skeleton for balance card, transaction list
- `TransactionHistory`: skeleton for table rows
- `AgentDashboard`: skeleton for stats, player list
- `AdminGamesPage`: skeleton for data table
- `AdminPlayersPage`: skeleton for data table
- `GameRoomBrowser`: skeleton for room cards
- All admin pages with tables

Use the existing `Skeleton` component from shadcn/ui.

### 5.3 Add Empty States

Use the existing `EmptyState` component for:

- PlayerDashboard: "No active games right now"
- WalletPage: "No transactions yet. Start playing!"
- AgentPlayersPage: "No players registered yet"
- AdminGamesPage: "No games found"
- CoinRequestsPage: "No pending coin requests"
- ReferralsPage: "No referrals yet. Share your code!"
- GameRoomBrowser: "No rooms available"

### 5.4 Fix Hardcoded Stats

| File | Issue | Fix |
|------|-------|-----|
| `AgentDashboard.tsx:250` | `Math.floor(Math.random() * 50) + 5` on every render (causes flicker) | Use actual player count from store |
| `PlayerDashboard.tsx` | Stats from mock data | Read from walletStore/authStore |
| `SuperAdminDashboard.tsx:35-38` | Module-scope filter of MOCK_USERS | Move to component with useMemo |

### 5.5 Fix Styling Inconsistencies

| File | Issue | Fix |
|------|-------|-----|
| `PlayerDashboard.tsx` | Wraps in its own `min-h-screen bg-slate-950` (conflicts with AppLayout) | Remove outer wrapper, let AppLayout handle layout |
| `AgentDashboard.tsx` | Uses `bg-gradient-to-br from-gray-950 via-gray-900` (gray, not slate) | Change to `slate` for consistency |
| `SuperAdminDashboard.tsx` | Uses `from-slate-950 via-slate-900` | Consistent with design system |

### 5.6 Fix Hardcoded Player ID in LiveGame

**File:** `src/components/game/LiveGame.tsx:244,270`
**Bug:** Player ID hardcoded as `'u1'`.
**Fix:** Read from `useAuthStore().user.id`.

### 5.7 Fix Module-Scope Data Computations

**Files:** `SuperAdminDashboard.tsx:35-38`, `AdminAgentsPage.tsx:25-26`, `AdminPlayersPage.tsx:21-22`
**Bug:** Data filtered at module scope (outside component). Never updates.
**Fix:** Move filtering inside component body with `useMemo`.

---

## 6. Phase 4 — Missing Features & Flows

**Duration:** Days 8–10
**Goal:** All user flows are complete and functional

### 6.1 Wallet Deposit Flow

- "Buy Coins" button opens deposit modal/page
- Show payment method selection (USDT, bank transfer, mobile money)
- QR code display for crypto payments
- Screenshot/proof upload with preview
- Track deposit status (pending → approved/rejected)
- Admin panel to approve/reject deposits

### 6.2 Withdrawal Flow

- "Withdraw" button opens withdrawal form
- Method selection (USDT, bank transfer, mobile money)
- Amount input with balance validation
- Account details form
- Withdrawal history with status tracking
- Admin panel to process withdrawals

### 6.3 Game History Page

- Player sees past games: date, room, bet, result (won/lost), prize
- Called numbers for each game
- Filter by date, result, room
- Route: `/player/history`

### 6.4 Promotions System

- Player view: list active promotions, claim bonuses
- Admin view: CRUD promotions with banner, description, value, expiry
- Routes: `/player/promotions`, `/admin/promotions`

### 6.5 Agent Game Creation

- "Create New Game" button navigates to creation form
- Form: select room, set bet amount, schedule time, winning patterns
- Game appears in GameRoomBrowser after creation
- Route: `/agent/games/new`

### 6.6 Player Game Lobby

- After joining a game, show waiting room
- Player count, countdown to game start
- Chat with other waiting players
- "Ready" button
- Auto-start when minimum players reached

### 6.7 Notification Preferences

- In Profile page: toggles for email, push, in-app notifications
- Per-type notification settings (game, transaction, promotion)

### 6.8 Pull-to-Refresh

- Add native pull-to-refresh on mobile for:
  - WalletPage
  - TransactionHistory
  - PlayerDashboard
- Use `touch-action` CSS + touch event listeners

---

## 7. Phase 5 — Security & Code Quality

**Duration:** Days 11–12
**Goal:** Production-grade security and clean codebase

### 7.1 Security Fixes

| Issue | Severity | Fix |
|-------|----------|-----|
| Plaintext password in User type | High | Remove `password` from type, never store client-side |
| No password verification | High | Use Supabase Auth (`signInWithPassword`) |
| `generateId()` uses `Math.random()` | Medium | Replace with `crypto.randomUUID()` |
| `generateReferralCode()` uses `Math.random()` | Medium | Use crypto-random generation or server-side |
| Mock JWT in localStorage | Medium | Replace with real Supabase JWT |
| No rate limiting | Medium | Add Supabase RLS + edge function rate limiting |
| No input sanitization | Medium | Add DOMPurify for any user-generated content |

### 7.2 Code Quality Fixes

- Remove all unused imports across admin/agent components
- Fix any `@typescript-eslint/no-unused-vars` errors
- Remove 12 unused production dependencies (see Appendix B)
- Fix `tsconfig.json` to include `src/components/ui/` in type checking
- Add `aria-label` to all interactive elements
- Fix color contrast (text-slate-500 on slate-950 is below 4.5:1)
- Wrap all async operations in try/catch with user-friendly error messages
- Move magic numbers to `src/lib/constants.ts`
- Ensure every form uses React Hook Form + Zod consistently
- Add proper return types to all functions

### 7.3 Remove Unused Dependencies

See Appendix B for the full list of 12 unused packages to remove.

### 7.4 Add Error Boundaries Per Route

- Wrap each lazy-loaded route in its own error boundary
- Add error reporting (Sentry or similar)
- Show user-friendly fallback UI with retry button

---

## 8. Phase 6 — Testing

**Duration:** Days 13–14
**Goal:** Core logic tested, critical paths covered

### 8.1 Unit Tests (Vitest)

| Module | Test Cases |
|--------|------------|
| `bingoEngine.ts` | Card generation (5x5, correct ranges per column), all 7 winning patterns, free space, number calling (no repeats), edge cases (full house, blackout) |
| `validators.ts` | All Zod schemas with valid/invalid data, password strength, email format, phone format, amount limits |
| `utils.ts` | `formatCurrency`, `timeAgo`, `getBingoLetter`, `shuffleArray`, `cn` |
| Store actions | Auth login/logout, wallet add/deduct, game state transitions |

### 8.2 Component Tests (React Testing Library)

| Component | Test Cases |
|-----------|------------|
| `LoginPage` | Form submission, validation errors, demo role buttons, redirect when authenticated |
| `RegisterPage` | Form validation, password mismatch, successful registration |
| `PlayerDashboard` | Renders game cards, buy coins button, navigation |
| `LiveGame` | Card rendering, number marking, claim flow, timer |
| `ProtectedRoute` | Redirects unauthenticated users, shows correct role access |

### 8.3 Integration Tests

- Login → Dashboard → Join Game → Play → Claim flow
- Agent: Create Game → Players Join → Approve Claims
- Admin: View Reports → Manage Rooms → Toggle Games

### 8.4 Setup

- Install: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`
- Config: `vitest.config.ts` with path alias resolution
- Scripts: `npm run test`, `npm run test:coverage`

---

## 9. Phase 7 — Performance Optimization

**Duration:** Part of Day 14
**Goal:** Bundle < 250KB gzipped, Lighthouse 90+

### 9.1 Bundle Analysis

- Run `npx vite-bundle-visualizer` to identify large chunks
- Target: main bundle < 200KB gzipped

### 9.2 Code Splitting Verification

- Verify all lazy-loaded routes actually code-split (check Network tab)
- Add dynamic imports for heavy features (recharts if used, supabase client)

### 9.3 Memoization

- `React.memo` on heavy list components (transaction rows, game cards, player tables)
- `useMemo` for filtered/sorted data computations
- `useCallback` for event handlers passed to child components

### 9.4 Image Optimization

- WebP format for all images
- Lazy loading on `img` tags
- Placeholder blur for above-the-fold images

### 9.5 Font Loading

- Preload critical fonts
- Use `font-display: swap` to prevent FOIT

---

## 10. Phase 8 — Deployment & CI/CD

**Duration:** Day 15
**Goal:** Automated pipeline, containerized deployment

### 10.1 Docker Setup

**Dockerfile** (multi-stage):

```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Serve
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

**docker-compose.yml:**
```yaml
services:
  web:
    build: .
    ports:
      - "80:80"
    environment:
      - VITE_SUPABASE_URL=${VITE_SUPABASE_URL}
      - VITE_SUPABASE_ANON_KEY=${VITE_SUPABASE_ANON_KEY}
```

**.dockerignore:**
```
node_modules
dist
.git
*.md
.env
```

### 10.2 CI/CD Pipeline (GitHub Actions)

```yaml
name: CI/CD
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test
      - run: npm run build

  deploy:
    needs: quality
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t bingo-agent .
      - run: docker push ${{ secrets.REGISTRY }}/bingo-agent:${{ github.sha }}
```

### 10.3 Environment Variables

- Create `.env.example` with all expected variables
- Move all hardcoded URLs to env vars
- Never commit `.env` files

### 10.4 Nginx Config

- SPA fallback (`try_files $uri $uri/ /index.html`)
- Gzip compression
- Cache headers for static assets
- Security headers (CSP, X-Frame-Options, etc.)

---

## 11. Phase 9 — Polish & Final Audit

**Duration:** Day 16
**Goal:** Ship-ready quality

### 11.1 Lighthouse Audit

Target scores:
- Performance: 90+
- Accessibility: 90+
- Best Practices: 90+
- SEO: 90+

### 11.2 Accessibility Audit

- Add `aria-label` to all buttons, links, and interactive elements
- Ensure all form inputs have associated labels
- Test keyboard navigation through all flows
- Verify focus indicators are visible
- Fix color contrast issues

### 11.3 Responsive Design Testing

Test at these breakpoints:
- 375px (iPhone SE)
- 390px (iPhone 14)
- 414px (iPhone Plus)
- 768px (iPad)
- 1024px (desktop)

Verify: bottom nav doesn't overlap content, modals work, game cards readable, tables scroll horizontally.

### 11.4 SEO & Meta Tags

- Dynamic `<title>` per page
- Open Graph meta tags for social sharing
- Structured data for game pages
- `robots.txt` (already exists, verify it's correct)

### 11.5 Final Code Review Checklist

- [ ] Zero `any` types
- [ ] Zero unused imports
- [ ] Zero `console.log` in production code
- [ ] Zero hardcoded URLs/keys
- [ ] All async operations wrapped in try/catch
- [ ] All forms use React Hook Form + Zod
- [ ] All interactive elements have `aria-label`
- [ ] Bundle size < 250KB gzipped
- [ ] Lighthouse scores all 90+
- [ ] All tests passing
- [ ] CI pipeline green

---

## 12. Appendix A — Full Bug Inventory

### P0 — Runtime Crashes

| # | File | Line | Bug | Impact |
|---|------|------|-----|--------|
| 1 | `LoginPage.tsx` | 39 | `Navigate` not imported from react-router-dom | App crashes when authenticated user visits `/login` |
| 2 | `PlayerDashboard.tsx` | 39 | Required `onJoinGame` prop never provided by App.tsx | Clicking "Join Game" crashes |
| 3 | `LiveGame.tsx` | 120 | Required `gameId` and `onBack` props never provided | Component shows "Game not found", Back button crashes |
| 4 | `Sidebar.tsx` | 33-55 | All nav paths are un-prefixed, don't match routes | Every sidebar link goes to 404 |

### P1 — Non-Functional Features

| # | Feature | File | Issue |
|---|---------|------|-------|
| 5 | BottomNav | `AppLayout.tsx:44` | `onNavigate` is a no-op `() => {}` |
| 6 | Auth | `authStore.ts` | No password verification, any password works |
| 7 | Buy Coins | `WalletPage.tsx` | Shows `toast.info('coming soon')`, no flow |
| 8 | Withdraw | `PlayerDashboard.tsx` | Shows `toast.info('coming soon')`, no flow |
| 9 | Create Game | `AgentDashboard.tsx` | Button exists but has no handler/navigation |
| 10 | Broadcast | `AgentDashboard.tsx` | Button exists but has no handler |
| 11 | Admin Quick Actions | `SuperAdminDashboard.tsx` | All 3 buttons just show `toast.success()` |
| 12 | Multiplayer | Entire app | No WebSocket/server, all local |

### P2 — Data Integrity

| # | Issue | File | Detail |
|---|-------|------|--------|
| 13 | Balance desync | `walletStore.ts` + `authStore.ts` | Two independent balance values in localStorage |
| 14 | Hardcoded player ID | `LiveGame.tsx:244,270` | Always uses `'u1'` instead of actual user |
| 15 | Module-scope filter | `SuperAdminDashboard.tsx:35-38` | Data computed at import time, never updates |
| 16 | Random render values | `AgentDashboard.tsx:250` | `Math.random()` in render causes flicker |
| 17 | Partial persistence | `gameStore.ts` | `currentGame` and `playerCards` lost on refresh |

### P3 — Styling

| # | Issue | File | Detail |
|---|-------|------|--------|
| 18 | Duplicate bg | `PlayerDashboard.tsx` | Own `min-h-screen bg-slate-950` conflicts with AppLayout |
| 19 | Inconsistent colors | `AgentDashboard.tsx` | Uses `gray` instead of `slate` |

---

## 13. Appendix B — Unused Dependencies

| Package | Why Unused | Action |
|---------|-----------|--------|
| `@dnd-kit/core` | No drag-and-drop in any component | Remove |
| `@dnd-kit/sortable` | No drag-and-drop | Remove |
| `@dnd-kit/utilities` | No drag-and-drop | Remove |
| `@types/react-router-dom` | Unnecessary with react-router v7 (types bundled) | Remove |
| `cmdk` | No command palette component | Remove |
| `embla-carousel-react` | No carousel component | Remove |
| `input-otp` | No OTP input component | Remove |
| `next-themes` | Dark-only theme, no theme toggle | Remove |
| `react-day-picker` | Not used in any page | Remove |
| `react-resizable-panels` | No resizable panels | Remove |
| `recharts` | Charts are div-based, not using recharts | Remove (or implement real charts) |
| `supabase` | Not imported anywhere | Keep (needed for Phase 1+) |

**Total: 12 packages to remove** (11 remove + 1 keep for future use)

After removal, run `npm run build` and verify no import errors.

---

## 14. Appendix C — Security Concerns

| # | Issue | Severity | Location | Fix |
|---|-------|----------|----------|-----|
| 1 | `User.password?: string` stored in type | High | `src/types/index.ts:35` | Remove from type |
| 2 | Password in localStorage via Zustand persist | High | `src/stores/authStore.ts` | Never store client-side |
| 3 | No password verification on login | High | `src/stores/authStore.ts:70` | Use Supabase Auth |
| 4 | `generateId()` uses `Math.random()` | Medium | `src/lib/utils.ts:8-9` | Use `crypto.randomUUID()` |
| 5 | `generateReferralCode()` uses `Math.random()` | Medium | `src/lib/utils.ts:12-18` | Crypto-random or server-side |
| 6 | Mock JWT token in localStorage | Medium | `src/stores/authStore.ts` | Real Supabase JWT |
| 7 | No rate limiting | Medium | No server | Supabase RLS + edge functions |
| 8 | Vite config allows all hosts | Low | `vite.config.ts` | Restrict in production |
| 9 | No CSP headers | Medium | No server config | Add via nginx |

---

## 15. Appendix D — File Inventory

### Source Files

| Directory | Files | Purpose |
|-----------|-------|---------|
| `src/components/admin/` | 7 files | Admin dashboard, agents, players, games, rooms, reports, settings |
| `src/components/agent/` | 3 files | Agent dashboard, players, coin requests |
| `src/components/auth/` | 3 files | Login, Register, ProtectedRoute |
| `src/components/game/` | 2 files | GameRoomBrowser, LiveGame |
| `src/components/layout/` | 2 files | AppLayout, Sidebar |
| `src/components/player/` | 5 files | Dashboard, Wallet, Transactions, Profile, Referrals |
| `src/components/shared/` | 2 files | ErrorBoundary, OfflineIndicator |
| `src/components/ui/` | 54 files | shadcn/ui components |
| `src/stores/` | 5 files | Zustand stores |
| `src/hooks/` | 1 file | use-mobile |
| `src/types/` | 1 file | TypeScript types |
| `src/lib/` | 3 files | utils, mockData, bingoEngine |
| `src/pages/` | 5 files | 4 dead + NotFound |

### Key Files to Modify Per Phase

| Phase | Files Modified |
|-------|---------------|
| 0 | `LoginPage.tsx`, `PlayerDashboard.tsx`, `LiveGame.tsx`, `Sidebar.tsx`, `AppLayout.tsx` |
| 1 | New: `src/lib/supabase.ts`, `src/services/*.ts`, `.env` |
| 2 | `authStore.ts`, `walletStore.ts`, `gameStore.ts`, `notificationStore.ts` |
| 3 | All 13 components with MOCK_* imports, `AppLayout.tsx` |
| 4 | New pages/components for deposits, withdrawals, history, promotions, lobby |
| 5 | `types/index.ts`, `utils.ts`, `tsconfig.json`, `package.json` |
| 6 | New: `*.test.ts`, `*.test.tsx`, `vitest.config.ts` |
| 7 | `vite.config.ts`, nginx config |
| 8 | New: `Dockerfile`, `docker-compose.yml`, `.github/workflows/ci.yml` |

---

## Timeline Summary

```
Day  1  │ Phase 0 — Fix 4 runtime crashes, delete dead files
Day  2  │ Phase 1 — Supabase project, schema, env setup
Day  3  │ Phase 1 — Auth integration, service layer
Day  4  │ Phase 2 — Migrate authStore, walletStore to Supabase
Day  5  │ Phase 2 — Migrate gameStore, notificationStore, data access layer
Day  6  │ Phase 3 — Remove mock data from 13 components, add skeletons
Day  7  │ Phase 3 — Empty states, fix hardcoded stats, fix styling
Day  8  │ Phase 4 — Deposit flow, withdrawal flow
Day  9  │ Phase 4 — Game history, promotions, agent game creation
Day 10  │ Phase 4 — Game lobby, notification preferences, pull-to-refresh
Day 11  │ Phase 5 — Security fixes, remove unused deps, error handling
Day 12  │ Phase 5 — Code quality, accessibility, constants extraction
Day 13  │ Phase 6 — Unit tests (bingo engine, validators, utils, stores)
Day 14  │ Phase 6 — Component tests, integration tests + Phase 7 performance
Day 15  │ Phase 8 — Docker, CI/CD, nginx, env vars
Day 16  │ Phase 9 — Lighthouse audit, responsive testing, final checklist
```

**Total: 16 working days to production-ready**
