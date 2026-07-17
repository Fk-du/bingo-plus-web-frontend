# BingoPlus - Next Steps Roadmap

## Current State

The app builds and runs. All 11 phases of the production-ready prompt are implemented:
- 40+ files, full routing, Zustand stores, auth flow, all 3 role dashboards
- LiveGame with bingo engine, multi-card, TTS, sounds, confetti, chat
- 7 admin pages, 5 player pages, 3 agent pages
- PWA manifest, error boundary, offline indicator

---

## Priority 1: Critical Fixes (Do First)

### 1.1 Remove Dead Files
- Delete `src/pages/AgentDashboard.tsx`, `src/pages/LiveGame.tsx`, `src/pages/PlayerDashboard.tsx`, `src/pages/SuperAdminDashboard.tsx` (old files from original project, no longer imported)

### 1.2 Fix Lint Warnings
- Remove unused imports across admin/agent components (Clock, Gamepad2, Calendar, Tag, Hash, DollarSign, Users, MessageSquare, etc.)
- Fix any `@typescript-eslint/no-unused-vars` errors

### 1.3 Wire Up Stores Properly
- Some pages use `MOCK_*` imports directly instead of reading from Zustand stores
- PlayerDashboard, WalletPage, TransactionHistory should read from `useWalletStore` not mock data
- AgentDashboard should read claims from `useGameStore` not mock data
- SuperAdminDashboard should read users from auth store, not MOCK_USERS directly

### 1.4 Fix React Router Navigation
- Sidebar uses `NavLink` but some nav items don't have correct `to` paths
- Bottom nav items need to actually navigate via `useNavigate`
- PlayerDashboard "Join Game" should navigate to `/game/:gameId`

---

## Priority 2: Core UX Gaps

### 2.1 Pull-to-Refresh
- Add native pull-to-refresh gesture on WalletPage, TransactionHistory, PlayerDashboard
- Use `touch-action` CSS + touch event listeners
- Show a refresh spinner at top while "refreshing"

### 2.2 Skeleton Loading States
- Add skeleton loaders to all data-dependent pages (not just as a component, but actually used)
- PlayerDashboard: skeleton for game cards, stats
- WalletPage: skeleton for transaction list
- Admin pages: skeleton for data tables
- Show skeletons during initial load, then fade in real content

### 2.3 Empty States
- PlayerDashboard: "No active games right now" when all games are ended
- WalletPage: "No transactions yet. Start playing!" 
- AgentPlayersPage: "No players registered yet"
- AdminGamesPage: "No games found"
- CoinRequestsPage: "No coin requests"
- Use the EmptyState component that already exists

### 2.4 Form Validation Feedback
- All forms should show inline validation errors (red text below fields)
- Currently some forms may not display errors properly
- Test every form: Login, Register, Profile, Change Password, Create Room, Coin Request, Platform Settings

### 2.5 Toast Notifications for All Actions
- Every successful action should show a toast
- Every error should show a toast
- Missing toasts: Profile save, Settings save, Room create/delete, Player register, etc.

### 2.6 Confirmation Dialogs
- Delete actions need ConfirmDialog (admin rooms, delete account)
- Logout needs confirmation
- Some actions may be missing confirmations

---

## Priority 3: Game Engine Improvements

### 3.1 Number Calling Pool Management
- Currently numbers are generated randomly with Math.random() in LiveGame
- Should use BingoEngine75 class for proper sequential calling (no repeats)
- Wire up the engine instance to the game state

### 3.2 Win Detection Accuracy
- BingoEngine75.checkWin should be called after every number
- Auto-detect when player has winning pattern
- Highlight winning cells on the card
- Auto-enable "Claim Bingo" button when pattern detected

### 3.3 Multi-Card Grid Layout
- Test with 2, 3, 4 cards to ensure grid layout works on all screen sizes
- Cards should be properly sized so all numbers are readable
- Swipe/scroll between cards on very small screens

### 3.4 Game Timer Visual
- Add a circular countdown ring showing time since last call
- Pulse animation when new number is about to be called
- Show "Next ball in X seconds" countdown

### 3.5 Sound System
- Replace Web Audio oscillator with actual audio files (or at least better synthesis)
- Add volume control
- Different sounds for: number called, new ball, claim, win, lose
- Respect system volume

### 3.6 Chat Improvements
- Auto-scroll to bottom on new messages
- System messages styled differently from user messages
- Input should clear after send
- Show "typing" indicator (mock)

---

## Priority 4: Missing Pages/Features

### 4.1 Game History Page
- Player should see past games: date, room, bet, result (won/lost), prize
- Show called numbers for each game
- Filter by date, result, room

### 4.2 Promotions Page
- Player view: list active promotions, claim bonuses
- Admin view: create/edit/delete promotions
- Promotion cards with banner, description, value, expiry

### 4.3 Notification Preferences
- In Profile page: toggle email notifications, push notifications, in-app notifications
- Per-type notification settings

### 4.4 Player Game Lobby
- After joining a game from GameRoomBrowser, show a waiting room
- Player count, countdown to game start
- Chat with other players
- "Ready" button

### 4.5 Agent Game Creation
- Agent should be able to create games from their dashboard
- Form: select room, set bet amount, schedule time, winning patterns
- "Create New Game" button currently exists but doesn't navigate anywhere

### 4.6 Wallet Deposit Flow
- "Buy Coins" button should open a proper deposit flow
- Show QR code for crypto deposit
- Upload screenshot form with preview
- Track deposit status

### 4.7 Withdrawal Flow
- "Withdraw" button should open withdrawal form
- Select method (USDT, Bank Transfer, Mobile Money)
- Enter amount and account details
- Show withdrawal history

---

## Priority 5: Code Quality

### 5.1 Consistent Component Structure
- Every component should follow: imports -> types -> helpers -> component -> export
- Remove any inline styles, use Tailwind classes
- Ensure all interactive elements have `aria-label`

### 5.2 Type Safety
- Fix any remaining `any` types
- Add proper return types to all functions
- Ensure all store actions are properly typed

### 5.3 Constants Over Hardcoded Values
- Move magic numbers to constants.ts
- Colors, sizes, timeouts, limits should all be constants

### 5.4 Error Handling
- Wrap all async operations in try/catch
- Show user-friendly error messages
- Log errors to console in development

### 5.5 Form Libraries Consistency
- Every form must use React Hook Form + Zod
- No manual useState for form fields
- Consistent error display pattern

---

## Priority 6: Performance

### 6.1 Bundle Analysis
- Run `npx vite-bundle-visualizer` to check bundle size
- Identify large dependencies
- Consider: recharts is 100KB+, supabase is large but unused

### 6.2 Remove Unused Dependencies
- `@dnd-kit/*` - not used anywhere
- `@types/react-router-dom` - unnecessary with react-router v7
- `cmdk` - not used
- `embla-carousel-react` - not used
- `input-otp` - not used
- `next-themes` - not used
- `react-day-picker` - not used in pages (only in validators import)
- `react-resizable-panels` - not used
- `recharts` - not used (charts are div-based)
- `supabase` - not used
- `tailwindcss-animate` - check if used
- `@shadcn/ui` - dev dependency, check if needed

### 6.3 Code Splitting Verification
- Verify all lazy-loaded routes actually lazy load
- Check network tab in dev tools for chunk sizes

### 6.4 Image Optimization
- Use WebP format for any images
- Add lazy loading to img tags
- Use placeholder blur for images

### 6.5 Memoization
- Add React.memo to heavy list components (transaction lists, game cards)
- Memoize expensive computations (filtered lists, stats calculations)

---

## Priority 7: Polish & UX

### 7.1 Animations Refinement
- Page transitions: smooth fade + slide between routes
- Card entrance: stagger animation for lists
- Button feedback: scale on press
- Loading states: shimmer effect on skeletons

### 7.2 Responsive Breakpoints
- Test at 375px (iPhone SE), 390px (iPhone 14), 414px (iPhone Plus)
- Test at 768px (iPad), 1024px (desktop)
- Ensure bottom nav doesn't overlap content
- Ensure modals work on all sizes

### 7.3 Dark Mode Only (Decision)
- Currently dark theme only (slate-950 background)
- Either commit to dark-only or add light theme toggle
- If dark-only: remove CSS variables for light theme, simplify

### 7.4 Haptic Feedback
- On mobile: vibrate on claim, win, error
- `navigator.vibrate()` API

### 7.5 Share Functionality
- Share game results
- Share referral link with Web Share API
- Share profile

---

## Priority 8: Testing

### 8.1 Unit Tests (Vitest)
- `bingoEngine.ts`: test all winning patterns, number generation, card generation
- `utils.ts`: test formatCurrency, timeAgo, getBingoLetter, shuffleArray
- `validators.ts`: test all Zod schemas with valid/invalid data
- Store actions: test auth login/logout, wallet add/deduct, game state changes

### 8.2 Component Tests (React Testing Library)
- LoginPage: form submission, validation errors, demo buttons
- RegisterPage: form validation, password mismatch
- PlayerDashboard: renders game cards, buy coins button
- LiveGame: card rendering, number marking, claim flow

### 8.3 Integration Tests
- Full login -> dashboard -> join game -> play -> claim flow
- Agent: create game -> players join -> approve claims

---

## Priority 9: Deployment Prep

### 9.1 Environment Variables
- Create `.env.example` with all expected env vars
- `VITE_API_URL`, `VITE_WS_URL` (for future backend)
- Move any hardcoded URLs to env vars

### 9.2 Docker
- Create `Dockerfile` for multi-stage build (node build -> nginx serve)
- Create `docker-compose.yml` with nginx config
- Create `.dockerignore`

### 9.3 CI/CD
- GitHub Actions workflow:
  - On push: lint, typecheck, test, build
  - On PR: same checks
  - On main: build + deploy

### 9.4 Lighthouse Audit
- Run Lighthouse on localhost:3000
- Target: Performance 90+, Accessibility 90+, Best Practices 90+, SEO 90+
- Fix any issues found

### 9.5 SEO Meta Tags
- Dynamic title per page
- Open Graph images
- Structured data for game pages

---

## Priority 10: Future Features (After Backend)

### 10.1 Real-Time Multiplayer
- WebSocket/SignalR integration for live game updates
- Real player count, real number calling from server
- Real-time chat between players

### 10.2 Backend API Integration
- Replace all mock data with API calls
- Use TanStack Query for data fetching
- Proper JWT authentication flow
- Refresh token rotation

### 10.3 Push Notifications
- Service worker for PWA push notifications
- Firebase Cloud Messaging or Web Push API
- Notify on game start, win, deposit approval

### 10.4 Analytics
- Page views, button clicks, game participation
- User engagement metrics
- Revenue tracking

### 10.5 Internationalization (i18n)
- Support multiple languages
- RTL support for Arabic
- Currency localization

---

## Recommended Execution Order

```
Phase A (1 day):  1.1, 1.2, 1.3, 1.4 - Fix critical issues
Phase B (1 day):  2.1, 2.2, 2.3 - UX polish (skeletons, empty states, pull-to-refresh)
Phase C (1 day):  2.4, 2.5, 2.6 - Forms and feedback
Phase D (1 day):  3.1, 3.2, 3.3 - Game engine fixes
Phase E (1 day):  3.4, 3.5, 3.6 - Game polish (timer, sounds, chat)
Phase F (1 day):  4.1, 4.2, 4.3 - Missing pages
Phase G (1 day):  4.4, 4.5, 4.6, 4.7 - Missing flows
Phase H (1 day):  5.1-5.5 - Code quality cleanup
Phase I (1 day):  6.1-6.5 - Performance optimization
Phase J (1 day):  7.1-7.5 - Final polish
Phase K (2 days): 8.1-8.3 - Testing
Phase L (1 day):  9.1-9.5 - Deployment prep
```

**Total: ~13 working days to full production-ready frontend**
