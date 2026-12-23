# Client Ownership Registry — Missing Features Analysis

> **Project:** `client-ownership-registry` | **Company:** Emperium | **Type:** Real-Estate Client Ownership CRM
> **Stack:** Next.js 15 · React 19 · Redux Toolkit 2.2 · Tailwind CSS 3.4 · localStorage
> **Codebase analyzed:** Backup dated 2026-12-18 — 57 MB zip (335 files), ~7 000 lines of source across 55 JSX/JS files.
> **Knowledge cutoff:** January 2026.

---

## Part 1 — Audit: What the Project Instructions Claim vs. What the Code Actually Does

This section cross-references every item in the project instructions against the real source code.

### 1.1 Authentication

| Claimed | Actual |
|---|---|
| Login, logout, session restore | ✅ `src/services/authService.js` — plain-text login against seeded users, session stored as `{ userId }` in localStorage, `restore()` on load. |
| Role-based redirect | ✅ `src/config/navigation.js` — `homeForRole()` sends admin → `/admin`, others → `/dashboard`. |
| 3 roles: Admin, Company Agent, External Broker | ✅ `src/config/constants.js` — `ROLES.ADMIN/AGENT/BROKER`. Admin is hardcoded as the only management role. |
| Demo credentials | ✅ `src/config/env.js` — 5 demo users seeded, shown on login page with "Fill" buttons. |
| Demo data reset | ✅ `src/services/seedService.js` — clears all `cor_v1_*` keys, re-seeds, keeps admin session. Exposed in Admin > Settings. |

**Assessment:** Auth layer is complete for a demo. Production gaps (password hashing, real sessions, role customization) are noted under Category 10 below.

### 1.2 Check Client (Phone Search)

| Claimed | Actual |
|---|---|
| Phone search | ✅ `clientService.check()` — normalizes to 10 digits, finds active client. |
| Rate-limited | ✅ Non-admin users limited to `ENV.searchLimitPerMin` (default 10/min). `logService.recentSearches()` enforces it. |
| Limited owner reveal | ✅ Returns owner name, type ("Company Direct" / "Broker"), registration date. Only shows `clientId` if the viewer is the owner. |

**Assessment:** Fully implemented. Only searches by phone — no multi-field search (see §3.1).

### 1.3 Register Client

| Claimed | Actual |
|---|---|
| Full form (name, phone, visit date/time, property, notes) | ✅ `RegisterForm.jsx` + `clientService.register()` — validates all fields, creates client record with `status: "active"`. |
| Duplicate blocking | ✅ Checks `phoneNormalized` against existing active clients. On duplicate: logs attempt, throws `DUPLICATE` error with owner info. |
| Admin cannot register | ✅ `clientService.register()` throws `FORBIDDEN` for admins. |

**Assessment:** Core registration flow is solid. Missing: follow-up reminders, interaction history, tags, pipeline stages, property lookup.

### 1.4 My Registrations

| Claimed | Actual |
|---|---|
| User's own client list | ✅ `selectMyClients` selector filters by `registeredBy === user.id`. `MyRegistrationsList` renders them. |

**Assessment:** Implemented as a list view only. No detail page, no status management.

### 1.5 Admin Overview

| Claimed | Actual |
|---|---|
| Stat cards (total clients, active brokers, duplicates, open disputes) | ✅ `selectAdminStats` computes all 4. Rendered in `AdminHome`. |
| Recent registrations | ✅ `RecentRegistrations` component (lazy-loaded). |
| Recent activity | ✅ `RecentActivity` component (lazy-loaded). |

**Assessment:** Matches the description. No charts, no time-series, no drill-down (see §4.1).

### 1.6 Admin Clients

| Claimed | Actual |
|---|---|
| Full table | ✅ `ClientsTable.jsx` — seq, name, phone, owner, source, registered date, action buttons. |
| Search | ✅ Debounced `SearchInput`, filters by name or phone. |
| Filter (broker/source/date) | ✅ `ClientFilters.jsx` + `makeSelectFilteredClients` selector. |
| View/edit/transfer | ✅ `ClientDetailModal` (view), `ClientEditModal` (admin edits with mandatory reason), `OwnershipTransferModal` (transfer with mandatory reason). |
| CSV export | ✅ `ExportCsvButton.jsx` — exports currently filtered rows. |

**Assessment:** All claimed features exist. "View" is a modal, not a dedicated profile page.

### 1.7 Admin Brokers

| Claimed | Actual |
|---|---|
| Add broker/agent | ✅ `BrokerForm.jsx` + `userService.add()` — creates user with role. |
| Enable/disable | ✅ `userService.setStatus()` — sets `active` or `disabled`. Login blocked if disabled. |
| Reset password | ✅ `ResetPasswordModal.jsx` + `userService.resetPassword()` — minimum 6 chars. |

**Assessment:** Fully implemented. No profile page, no performance stats (see §2.1, §2.2).

### 1.8 Admin Disputes

| Claimed | Actual |
|---|---|
| List disputes | ✅ `DisputesTable.jsx`. |
| Create from duplicate attempts | ✅ `CreateDisputeDialog.jsx` — picks client + claimant + optional note. |
| Resolve (keep/transfer) | ✅ `ResolveDisputeDialog.jsx` — "Keep" leaves ownership, "Transfer" calls `clientService.transferOwnership()`. |

**Assessment:** Implemented. Dispute model is simple (no commission tracking, no priority, no SLA).

### 1.9 Admin Duplicate Attempts

| Claimed | Actual |
|---|---|
| Log with create-dispute action | ✅ `AttemptsTable.jsx` + `CreateDisputeDialog` reachable from it. |

**Assessment:** Matches. Logs are capped at 2000 entries.

### 1.10 Admin Search Log

| Claimed | Actual |
|---|---|
| Filterable search history | ✅ `SearchLogTable.jsx` — phone, who searched, found/unfound, timestamp. |

**Assessment:** Implemented. No global search, no fuzzy matching.

### 1.11 Admin Audit Log

| Claimed | Actual |
|---|---|
| Every action logged, filterable | ✅ `AuditTable.jsx` + `makeSelectFilteredAudit` — filter by user, action type, date range. 20+ action types in `AUDIT_ACTIONS`. |

**Assessment:** Fully implemented. Capped at 2000, no export, no per-client drill-down.

### 1.12 Settings

| Claimed | Actual |
|---|---|
| Reset demo data | ✅ `ResetDemoCard.jsx` — admin-only, wipes all data, reseeds, keeps session. |
| GHL Integration card | ⚠️ EXISTS as a placeholder ("Coming soon"). No actual API integration. |

### 1.13 UX

| Claimed | Actual |
|---|---|
| Pagination | ✅ `Pagination.jsx` + `usePagination` hook. |
| Skeleton loaders | ✅ `Skeleton.jsx` + `ListSkeleton`. |
| Debounced search | ✅ `useDebounce` hook + `SearchInput`. |
| Toast notifications | ✅ `react-hot-toast`. |
| Tab sync | ✅ `tabSync.js` — syncs Redux across tabs via `storage` events. |

**Assessment:** All present and working.

---

## Part 2 — Verified Missing Features (Gap Analysis)

Below is the complete gap analysis organized by the 10 categories from the project instructions. Each feature notes: **Status** (Not Started / Partial / Missing), **What exists**, and **What needs to be built**.

---

### CATEGORY 1 — Advanced Client Management

#### 1.1 Client Profile Page (Detailed View)
- **Status:** Partial (modal only)
- **What exists:** `ClientDetailModal.jsx` shows client info in a popup. No dedicated route.
- **What's needed:** A `/admin/clients/[id]` page (and `/dashboard/clients/[id]` for agents) with full property details, visit history, registration timeline, associated disputes, activity logs for that client, tags/labels. Replace or supplement the modal.

#### 1.2 Client Import (Bulk Upload)
- **Status:** Not Started
- **What exists:** CSV export only. No import.
- **What's needed:** CSV/Excel parser (SheetJS is already available as an artifact library), validation layer (duplicate phone detection, format checks), preview-before-commit, error report for failed rows.

#### 1.3 Client Status Management
- **Status:** Partial (data field exists, no UI)
- **What exists:** `status: "active"` is set on creation. Constants file has `USER_STATUS` but no `CLIENT_STATUS` enum.
- **What's needed:** Status enum (`active`, `inactive`, `converted`, `cold_lead`, `dead_lead`), UI dropdown in edit modal, status-based filtering in client lists, status change audit log entries.

#### 1.4 Client Follow-up / Reminder System
- **Status:** Not Started
- **What exists:** `visitDateTime` is a single field on the client record. No follow-up tracking.
- **What's needed:** `nextFollowUp` date field, reminder list/tab, in-app notification when a follow-up is due, optional email/SMS reminder.

#### 1.5 Client Notes / Interaction History
- **Status:** Partial (single notes field)
- **What exists:** One `notes` text field on the client record. Client `history` array stores edit/transfer entries only (not free-form notes).
- **What's needed:** Separate interaction log (type: call/meeting/visit/note), add-note UI, chronological timeline view on client profile.

#### 1.6 Client Tags / Labels / Source Detail
- **Status:** Not Started
- **What exists:** `source` is a simple `"Broker"` / `"Direct"` string. `property` is free text.
- **What's needed:** Tag system (add/remove tags per client), lead source sub-categories (Website, Referral, Walk-in, etc.), property type classification.

#### 1.7 Client Duplicate Detection (Beyond Phone)
- **Status:** Not Started
- **What exists:** Exact phone match only.
- **What's needed:** Fuzzy matching on name + address, warning when same name is registered with different phones, "possible duplicate" flag.

#### 1.8 Client Deactivation / Soft Delete
- **Status:** Partial (status field exists but not used)
- **What exists:** `status` and `expiresAt` fields on client record. No UI to change status.
- **What's needed:** Deactivate action in client menu, deactivated clients hidden from default lists but visible in audit, bulk deactivate option.

---

### CATEGORY 2 — Broker / Agent Management Enhancements

#### 2.1 Agent / Broker Profile Page
- **Status:** Not Started
- **What exists:** `BrokersTable.jsx` — table only. No profile page.
- **What's needed:** `/admin/brokers/[id]` page with their registrations, performance stats, login history, disputes, activity feed.

#### 2.2 Agent Performance Tracking
- **Status:** Not Started
- **What exists:** `selectMyStats` gives per-user counts (registrations, searches today, duplicates blocked). No conversion rate, no rankings.
- **What's needed:** Per-agent dashboard: registrations/day, conversion rate, dispute win/loss, avg registration time, leaderboard.

#### 2.3 Broker Commission Configuration
- **Status:** Not Started
- **What exists:** Nothing. No commission model at all.
- **What's needed:** Commission rules (percentage per broker, per property type, per deal), configuration UI, commission calculator.

#### 2.4 Commission Dispute / Payout Tracking
- **Status:** Not Started
- **What exists:** Current dispute system is about client ownership, not money.
- **What's needed:** Once ownership is decided, calculate commission, track payout status, payment history ledger.

#### 2.5 Team / Group Management
- **Status:** Not Started
- **What exists:** Flat role structure. All brokers are equal.
- **What's needed:** Team/group entities, senior/junior broker roles, team leader assignment, team-level reporting.

#### 2.6 Broker Activity Feed
- **Status:** Not Started
- **What exists:** Admin can view all audit logs filtered by user. No per-broker activity page.
- **What's needed:** Dedicated per-broker activity view: searches, registrations, attempts, disputes.

---

### CATEGORY 3 — Advanced Search & Discovery

#### 3.1 Advanced Client Search (Multi-field)
- **Status:** Partial (name + phone only)
- **What exists:** `makeSelectFilteredClients` filters by name, phone, broker, source, date range. Available in admin clients page.
- **What's needed:** Search by property name, notes content, status, visit date range, combined filters saved as templates.

#### 3.2 Global Search Bar
- **Status:** Not Started
- **What exists:** No header search bar. Each page has its own local search.
- **What's needed:** `Ctrl+K` / `Cmd+K` triggered search in the header, searches across clients, brokers, disputes simultaneously.

#### 3.3 Saved Searches / Search Templates
- **Status:** Not Started
- **What exists:** Filter state is ephemeral — lost on navigation.
- **What's needed:** Save current filter set as a named template, one-click reapply, share templates across admin users.

#### 3.4 Client Matching / "Find Similar"
- **Status:** Not Started
- **What exists:** Exact phone match only. No auto-complete, no fuzzy search.
- **What's needed:** Type-ahead as user enters phone, show matching clients inline, fuzzy name search for "did you mean".

---

### CATEGORY 4 — Reporting & Analytics Dashboard

#### 4.1 Analytics Dashboard
- **Status:** Not Started
- **What exists:** 4 stat cards on admin overview. No charts.
- **What's needed:** Charts (registrations over time, broker performance, dispute trends, conversion funnel). A charting library (Chart.js or Recharts) would need to be added.

#### 4.2 Registration Trends / Growth Charts
- **Status:** Not Started
- **What's needed:** Time-series chart of daily/weekly/monthly registrations, filterable by broker or source.

#### 4.3 Broker Performance Leaderboard
- **Status:** Not Started
- **What's needed:** Ranked view of brokers by registrations, success rate, or commission. Visual leaderboard with medals/rankings.

#### 4.4 Dispute Analytics
- **Status:** Not Started
- **What's needed:** Disputes per month, resolution rate, average resolution time, per-broker dispute count, pattern detection.

#### 4.5 Export to PDF Reports
- **Status:** Not Started
- **What exists:** CSV export only.
- **What's needed:** PDF generation for client lists, dispute records, analytics snapshots. Libraries like `jspdf` or `@react-pdf/renderer` would be needed.

#### 4.6 Date Range Reports
- **Status:** Partial (filters exist)
- **What exists:** Date-range filter in clients page and audit log. No "generate report" action with summary.
- **What's needed:** Report generator that takes a date range and produces a summary (total registrations, top brokers, disputes, searches) with export option.

---

### CATEGORY 5 — Notifications & Communication

#### 5.1 In-App Notification System
- **Status:** Not Started
- **What exists:** Toast notifications for immediate feedback only. No notification center or persistent alerts.
- **What's needed:** Notification bell in header, notification list (dispute resolved, client transferred, duplicate blocked), mark-as-read, unread count badge.

#### 5.2 Email Notifications
- **Status:** Not Started
- **What's needed:** Email service integration (Nodemailer backend, or transactional email API like SendGrid/Resend), templates for: registration confirmation, dispute resolution, password reset, ownership transfer.

#### 5.3 SMS Notifications (for Client Verification)
- **Status:** Not Started
- **What's needed:** OTP generation on registration, SMS gateway integration (Twilio, MSG91, etc.), phone verification status on client record.

#### 5.4 Browser Push Notifications
- **Status:** Not Started
- **What's needed:** Service Worker setup, push subscription, server-side push trigger for real-time alerts.

---

### CATEGORY 6 — Data Management & Integrity

#### 6.1 Data Backup / Export All
- **Status:** Not Started
- **What exists:** Per-table CSV export. No full backup.
- **What's needed:** "Export everything" as JSON (all localStorage keys), backup file download, restore from backup UI, automatic periodic backup prompt.

#### 6.2 Data Import Validation
- **Status:** Not Started (depends on 1.2)
- **What's needed:** Pre-import validation (duplicate detection, phone format, required fields), preview with error highlighting, rollback on failure.

#### 6.3 Activity Heatmap / Peak Hours
- **Status:** Not Started
- **What's needed:** Visualization of registrations/searches per hour-of-day and day-of-week. Helps understand broker activity patterns.

#### 6.4 Data Retention Policy
- **Status:** Partial (hardcoded cap)
- **What exists:** `LOG_LIMIT = 2000` in constants. Logs are silently trimmed.
- **What's needed:** Configurable retention period, archival of old logs, purge UI, warning before deletion.

---

### CATEGORY 7 — User Experience & Productivity

#### 7.1 Dark Mode / Theme Switcher
- **Status:** Not Started
- **What exists:** Single light theme with black/gold palette defined in Tailwind config.
- **What's needed:** Dark mode color tokens, theme toggle in settings, preference persisted to localStorage.

#### 7.2 Keyboard Shortcuts
- **Status:** Not Started
- **What's needed:** `Ctrl+K` for search, `Ctrl+N` for new registration, navigation shortcuts, shortcut cheat sheet.

#### 7.3 Dashboard Customization
- **Status:** Not Started
- **What's needed:** Drag-and-drop widget arrangement, widget show/hide preferences, per-user dashboard layout saved to localStorage.

#### 7.4 Print-Friendly Views
- **Status:** Not Started
- **What's needed:** `@media print` styles, print-specific layouts for client lists, registration proofs, dispute records.

#### 7.5 Mobile App / Responsive Optimization
- **Status:** Partial (responsive layout exists)
- **What exists:** Tailwind responsive classes, `MobileDrawer.jsx` for sidebar.
- **What's needed:** Mobile-first optimization, PWA manifest + service worker, offline support, touch-friendly targets.

#### 7.6 Multi-language Support (i18n)
- **Status:** Not Started
- **What's needed:** i18n framework (e.g., `next-intl`), translation files for English + regional languages (Hindi, Tamil, etc.), language switcher.

#### 7.7 Onboarding / Help Center
- **Status:** Not Started
- **What's needed:** Onboarding tour (first login), contextual tooltips, FAQ page, help documentation.

---

### CATEGORY 8 — Advanced CRM Features

#### 8.1 Lead Scoring / Qualification
- **Status:** Not Started
- **What's needed:** Scoring model (budget, timeline, interest level), score display on client record, priority ranking.

#### 8.2 Property Inventory Management
- **Status:** Not Started
- **What exists:** `property` is a free-text field on the client record.
- **What's needed:** Property catalog (name, type, price, size, status, images), property detail page, match clients to available properties.

#### 8.3 Site Visit Scheduling
- **Status:** Partial (date/time field only)
- **What exists:** `visitDateTime` stored on client, shown in forms.
- **What's needed:** Calendar view, visit status tracking (scheduled → completed → feedback), reminder notifications, rescheduling.

#### 8.4 Document Management
- **Status:** Not Started
- **What's needed:** Document upload per client (ID proof, PAN, agreements), file storage (IndexedDB or backend), document list on client profile, preview/download.

#### 8.5 SMS/WhatsApp Communication Log
- **Status:** Not Started
- **What's needed:** Communication type field (call/SMS/WhatsApp/email), log per client, timestamp + summary + outcome.

#### 8.6 Pipeline / Deal Stages
- **Status:** Not Started
- **What's needed:** Deal stage model (Lead → Interested → Site Visit → Offer → Booked → Sold), stage transition UI, pipeline board view, stage change audit.

#### 8.7 Referral Tracking
- **Status:** Not Started
- **What exists:** `source` is binary (Broker/Direct). No referral attribution.
- **What's needed:** Referral chain tracking, referral commission rules, referral source categorization.

---

### CATEGORY 9 — GoHighLevel (GHL) Integration

#### 9.1 GHL Contact Sync (Create/Update)
- **Status:** Not Started (placeholder exists)
- **What exists:** `IntegrationCard.jsx` shows "Coming soon" with no configuration.
- **What's needed:** GHL API connection (location ID + API key), auto-create/update contact on client registration, field mapping (name, phone, property, broker), error handling + retry.

#### 9.2 GHL Custom Fields Mapping
- **Status:** Not Started
- **What's needed:** Configuration UI to map client fields to GHL custom fields, per-field toggle, mapping persistence.

#### 9.3 GHL Tag Automation
- **Status:** Not Started
- **What's needed:** Auto-apply tags in GHL on events: "Registered", "Duplicate Attempt", "Dispute Created", "Ownership Transferred", status changes.

#### 9.4 GHL Pipeline Sync
- **Status:** Not Started
- **What's needed:** Sync client pipeline stages to GHL opportunity pipeline, two-way stage sync.

#### 9.5 GHL Two-Way Sync Status
- **Status:** Not Started
- **What's needed:** Per-client sync indicator (synced/pending/failed), sync history log, manual retry button.

#### 9.6 GHL Connection Settings
- **Status:** Not Started (placeholder UI exists)
- **What exists:** `IntegrationCard.jsx` — "Coming soon" placeholder, no input fields.
- **What's needed:** Settings form for GHL API key, location ID, sub-account ID. Connection test button. Secure storage.

---

### CATEGORY 10 — Admin & System Features

#### 10.1 Admin Activity Dashboard per User
- **Status:** Not Started
- **What's needed:** Drill-down page for individual broker: their registrations, searches, attempts, disputes, performance trends.

#### 10.2 System Health / Storage Monitor
- **Status:** Not Started
- **What's needed:** localStorage usage meter, warning when approaching 5 MB limit, cleanup tools, storage breakdown by key.

#### 10.3 Login History / Session Management
- **Status:** Partial (audit log has LOGIN/LOGOUT)
- **What exists:** Login/logout events in audit log.
- **What's needed:** Dedicated login history page (IP, timestamp, device), active sessions list, force logout capability.

#### 10.4 Role Permissions Customization
- **Status:** Not Started
- **What exists:** Hardcoded role checks in services (`user.role === ROLES.ADMIN`). Guards in components.
- **What's needed:** Permission matrix per role, custom role creation, granular permissions (e.g., "view-only broker"), role editor UI.

#### 10.5 System-wide Announcements
- **Status:** Not Started
- **What's needed:** Announcement banner (top of page), admin can compose and broadcast, dismissible by users, timestamp + expiry.

#### 10.6 API Keys / Webhook Configuration
- **Status:** Not Started
- **What's needed:** Webhook URL registration, event selection (client registered, dispute resolved, etc.), webhook delivery log, retry logic. (Backend required for reliable delivery.)

---

## Part 3 — Implementation Priority (Revised Based on Code Analysis)

### Phase 1 — Must Have (makes the demo feel production-ready)

| # | Feature | Category | Effort | Dependencies |
|---|---|---|---|---|
| 1 | **Client Profile Page** | 1.1 | Medium | None — reuse existing modals as page components |
| 2 | **Client Status Management** | 1.3 | Small | Add status enum, extend edit modal |
| 3 | **Client Follow-up / Reminders** | 1.4 | Medium | New fields, new tab, notification infra |
| 4 | **Advanced Multi-field Search** | 3.1 | Small | Already partially implemented in admin clients |
| 5 | **Global Search Bar (Ctrl+K)** | 3.2 | Medium | New component, search across all entities |
| 6 | **Full Data Backup/Export** | 6.1 | Small | Serialize all localStorage keys to JSON |
| 7 | **GHL Settings + Contact Sync** | 9.1 + 9.6 | Large | API integration, field mapping, error handling |

### Phase 2 — CRM Essentials

| # | Feature | Category | Effort | Dependencies |
|---|---|---|---|---|
| 8 | **Client Notes / Interaction History** | 1.5 | Medium | New interaction model, timeline component |
| 9 | **Analytics Dashboard (Charts)** | 4.1 + 4.2 | Medium | Add chart library (Recharts), compute time-series |
| 10 | **In-App Notification Center** | 5.1 | Medium | Notification store, bell component, list panel |
| 11 | **Property Inventory** | 8.2 | Large | New entity model, CRUD, client-property linking |
| 12 | **Site Visit Scheduling** | 8.3 | Medium | Calendar component, status tracking |
| 13 | **Document Management** | 8.4 | Large | File upload, IndexedDB or base64 in localStorage |
| 14 | **Pipeline / Deal Stages** | 8.6 | Medium | Stage model, kanban board component |
| 15 | **Agent Performance Tracking** | 2.2 | Medium | Stats computation, leaderboard view |

### Phase 3 — Advanced Features

| # | Feature | Category | Effort | Dependencies |
|---|---|---|---|---|
| 16 | **Bulk Import (CSV/Excel)** | 1.2 | Large | SheetJS, validation, preview flow |
| 17 | **Commission Tracking** | 2.3 + 2.4 | Large | Commission model, calculation engine, payout ledger |
| 18 | **Lead Scoring** | 8.1 | Medium | Scoring algorithm, display in client profile |
| 19 | **Dark Mode** | 7.1 | Small | Tailwind dark variant, toggle + persistence |
| 20 | **Mobile / PWA** | 7.5 | Medium | PWA config, service worker, offline support |
| 21 | **Multi-language (i18n)** | 7.6 | Large | next-intl setup, translation files |
| 22 | **Referral Tracking** | 8.7 | Medium | Referral model, attribution, commission link |
| 23 | **Saved Searches** | 3.3 | Small | Save filter state to localStorage |

### Phase 4 — Backend-Dependent (Post-MVP)

| # | Feature | Category | Effort | Dependencies |
|---|---|---|---|---|
| 24 | **Email Notifications** | 5.2 | Large | Email service (SendGrid/Resend) + backend |
| 25 | **SMS / OTP Verification** | 5.3 | Large | SMS gateway + backend |
| 26 | **GHL Advanced** | 9.2–9.5 | Medium | 9.1 must be done first |
| 27 | **Team / Group Management** | 2.5 | Medium | New entity model |
| 28 | **Custom Roles** | 10.4 | Large | Permission framework rewrite |
| 29 | **Webhooks** | 10.6 | Large | Backend endpoint + delivery service |
| 30 | **Push Notifications** | 5.4 | Large | Service Worker + push service |

---

## Part 4 — Key Technical Observations

### Architecture Strengths
- **Clean separation:** Services → Thunks → Components. Components never touch storage directly.
- **Fresh-read pattern:** Every service method re-reads from storage, avoiding stale Redux state bugs.
- **Hydrate pattern:** `hydrateStore` thunk refreshes all data after every mutation, keeping UI consistent.
- **Audit everything:** Every mutation goes through `logService.audit()` with before/after data.
- **Versioned storage keys:** `cor_v1_` prefix allows future migrations.

### Technical Debt / Limitations to Address
1. **Plain-text passwords:** `authService.js` compares passwords directly. Need bcrypt/argon2 hashing before any backend.
2. **No input sanitization beyond trim:** XSS risk if client names contain HTML. Consider DOMPurify.
3. **localStorage is synchronous:** Bulk operations (import) will block the UI. Consider async storage (IndexedDB via Dexie.js).
4. **No error boundaries:** A JSX error in one lazy-loaded chunk crashes the whole app shell.
5. **`next/dynamic` everywhere:** 13 dynamic imports — good for code splitting but each has its own loading skeleton.
6. **Hardcoded constants:** `LOG_LIMIT`, `PAGE_SIZE`, role checks scattered in services. Centralize in constants.
7. **No type safety:** Pure JS — migrating to TypeScript would catch many bugs before runtime.
8. **Client `history` is write-only:** Edits and transfers append entries, but nothing reads them for display.

### Recommended Tech Additions (for production)
- **IndexedDB** (via Dexie.js) — replaces localStorage for larger datasets and async access
- **Chart.js or Recharts** — for the analytics dashboard
- **SheetJS (xlsx)** — for bulk import/export (already available in artifact libraries)
- **next-intl** — for i18n
- **Zod** — for runtime schema validation (import validation, API contracts)
- **date-fns** — already partially used, expand for date-range utilities

---

*Analysis generated from backup dated 2026-12-18. Source: 55 JSX/JS files, ~7 000 lines. All claims verified against actual code.*
