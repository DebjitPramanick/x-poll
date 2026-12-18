# AGENTS.md

## Project Overview

This repository contains the **X-Poll** application. The current
frontend is a Next.js application using the App Router, React,
TypeScript, Tailwind CSS, and shadcn/ui components.

The repository currently has a single application directory at `client/`:

``` text
client/
├── app/
│   ├── (home)/
│   │   └── page.tsx
│   ├── admin/
│   │   └── seed/
│   │       └── page.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── app-shell.tsx
│   │   │   ├── collapsible-section.tsx
│   │   │   ├── header.tsx
│   │   │   ├── index.ts
│   │   │   ├── pagelayout.tsx
│   │   │   ├── page-header.tsx
│   │   │   ├── pager-loader.tsx
│   │   │   └── sidebar.tsx
│   │   ├── typography/
│   │   │   └── index.tsx
│   │   └── ui/
│   ├── create-poll/
│   ├── database/
│   │   └── index.ts
│   ├── features/
│   │   ├── admin/
│   │   │   ├── components/
│   │   │   ├── data/
│   │   │   ├── services/
│   │   │   └── types/
│   │   ├── polls/
│   │   │   ├── components/
│   │   │   │   ├── create-poll-form.tsx
│   │   │   │   └── poll-viewer/
│   │   │   │       ├── index.ts
│   │   │   │       ├── poll-details.tsx
│   │   │   │       ├── poll-meta.tsx
│   │   │   │       ├── poll-option-item.tsx
│   │   │   │       ├── poll-results.tsx
│   │   │   │       └── poll-voting-card.tsx
│   │   │   ├── hooks/
│   │   │   ├── redux/
│   │   │   ├── repositories/
│   │   │   ├── services/
│   │   │   ├── schemas/
│   │   │   ├── types/
│   │   │   └── utils/
│   │   └── users/
│   │       ├── components/
│   │       ├── constants/
│   │       ├── repositories/
│   │       ├── redux/
│   │       ├── services/
│   │       └── types/
│   ├── lib/
│   │   ├── date.ts
│   │   └── utils.ts
│   ├── login/
│   │   └── page.tsx
│   ├── providers.tsx
│   ├── my-polls/
│   │   ├── components/
│   │   │   └── stat-card.tsx
│   │   └── page.tsx
│   ├── polls/
│   │   └── [pollId]/
│   │       ├── components/
│   │       │   └── poll-details-page.tsx
│   │       └── page.tsx
│   ├── redux/
│   │   ├── reducers/
│   │   ├── index.ts
│   │   └── store.ts
│   ├── error.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── loading.tsx
├── public/
├── components.json
├── next.config.ts
├── package.json
└── tsconfig.json
```

This file is the repository-level guide for AI coding agents. Follow it
when exploring, modifying, or adding code. Inspect nested `AGENTS.md`
files for more specific instructions, including generated framework
guidance.

The tree is a guide to the main structure, not an exhaustive inventory;
inspect the current `client/app/` tree before relying on it. This guide
applies across the app; more specific nested instructions take
precedence where they apply.

## 1. General Working Rules

1.  Inspect the relevant files before making changes. Do not assume the
    implementation from filenames alone.
2.  Keep changes focused on the requested task. Avoid unrelated
    refactors and unnecessary dependencies.
3.  Follow the existing conventions and patterns in the codebase. If a
    convention is not established, prefer simple, readable TypeScript
    and React patterns.
4.  Do not overwrite existing work or discard user changes.
5.  After making changes, run the most relevant checks available in
    `client/package.json` (for example lint, type-check, or build
    scripts). Report checks that could not be run.
6.  Do not claim that a feature works unless it has been implemented
    and, where practical, verified.
7.  Ask for clarification when a requirement is materially ambiguous
    instead of inventing product behavior.

## 2. Application Structure and Responsibilities

### `client/app/`

This is the Next.js App Router application directory.

-   `(home)/page.tsx`: the home route (`/`), which lists polls currently
    accepting votes. Parenthesized route groups organize route files
    without adding a URL segment.
-   `layout.tsx`: the root application layout. Use it for global
    document structure, shared providers, and global application-level
    configuration.
-   `database/index.ts` owns the shared Dexie database and its poll,
    option, vote, selection, and user tables. Feature repositories use
    this shared database; do not create another Dexie instance for a
    feature.
-   `globals.css`: global styles, Tailwind configuration/imports, theme
    variables, and global design tokens. Check this file before adding
    global styling or changing colors and typography.

When adding routes, use the Next.js App Router conventions, such as
`app/<route>/page.tsx` and route-specific layouts where appropriate.
Current feature routes include `app/create-poll/` (`/create-poll`),
`app/my-polls/` (`/my-polls`), and `app/polls/[pollId]/`
(`/polls/<pollId>`). The `[pollId]` segment is dynamic; its page receives
`params` as a promise and awaits it. The poll detail page wraps its
content in `Suspense` with the shared `PageLoader`; its route-specific
`components/poll-details-page.tsx` reads the poll ID and composes the
poll viewer. Route-local `loading.tsx` and
`error.tsx` files belong beside the route they handle; `app/loading.tsx`
and `app/error.tsx` provide root-segment UI. Keep these files consistent
with the route tree and avoid retaining obsolete route directories.
The home page is the root route; there is no current `/dashboard`
route.

-   `admin/seed/page.tsx` (`/admin/seed`) renders the demo-data
    management page from `features/admin/components/`. `AppShell` limits
    `/admin` routes to users with the admin role. This client-side route
    check is navigation control, not a trusted authorization boundary.

-   `login/page.tsx` renders the preset-account login form.
-   `components/layout/app-shell.tsx` restores the current user, handles
    login redirects, applies role-based route checks, and renders the
    authenticated `PageLayout`. Keep provider-dependent auth and
    navigation logic in this client component rather than the root
    server layout.

-   `my-polls/page.tsx`: the `/my-polls` route, which shows poll
    statistics and polls owned by the current user. Its
    `components/stat-card.tsx` is route-specific; keep it in this route
    folder rather than in the home route or shared components.
-   `loading.tsx` uses the shared UI `Spinner` for the root loading
    state. The application `Toaster` is mounted in `layout.tsx`.
-   `error.tsx` is the root error boundary and receives Next.js `error`
    and `reset` props. Route-specific error boundaries belong beside the
    route they handle.

The installed Next.js version is declared in `client/package.json` and
may have version-specific APIs. Before implementing unfamiliar or
version-sensitive Next.js behavior, read the relevant documentation
bundled with the installed package under `client/node_modules/next/dist/docs/`.

### `client/app/components/`

Shared application components live here. Keep components reusable and
feature-neutral. Put poll- or user-specific components in their owning
feature under `app/features/`.

#### `components/layout/`

Application shell and navigation components:

-   `header.tsx`: shared application header.
-   `sidebar.tsx`: shared navigation sidebar.
-   `pagelayout.tsx`: composition of the shared header, sidebar, and
    page content.
-   `page-header.tsx`: reusable page title, description, and action
    layout.
-   `collapsible-section.tsx`: controlled disclosure section. The parent
    owns its open state and toggle behavior.
-   `pager-loader.tsx`: centered page loading indicator used as a
    Suspense fallback.
-   `index.ts`: barrel exports for layout components.

Keep the layout components focused on presentation and navigation. Do
not put poll data access, persistence, or domain rules in these
components.
Keep page actions such as creating a poll in the relevant route page,
rather than adding route-specific actions to the shared header.

Import layout components through the barrel when appropriate:

``` tsx
import { PageLayout } from "@/components/layout";
```

Verify the actual TypeScript path aliases and exports before using or
changing an import path.

#### `components/typography/`

-   `index.tsx`: reusable typography primitives, such as headings,
    paragraphs, and muted text.

Use these primitives to keep text styles consistent. Extend this file
only when a reusable text pattern is needed; do not create one-off
abstractions for every text element.

#### `components/ui/`

This directory contains shadcn/ui components and related UI primitives.

-   Prefer existing components from this directory before building a new
    primitive.
-   Follow the conventions used by the installed shadcn components.
-   Keep these components generic and reusable; do not add poll-specific
    business logic here.
-   When adding a shadcn component, use the project's existing shadcn
    configuration and conventions.
-   `spinner.tsx` is the shared loading indicator. Export new shared UI
    components from `components/ui/index.ts` when they are intended to
    be imported through that barrel.
-   Avoid introducing another component library unless the task
    explicitly requires it.

If a `client/app/components/ui/index.ts` barrel file exists or is
requested, keep its exports synchronized with the actual files in `ui/`.
Never export a component from a file that does not exist.

### `client/app/lib/`

Shared application utilities live here.

-   `utils.ts`: currently contains shared utilities such as the `cn`
    class-name helper. Inspect before adding or changing utility
    functions.

Put general-purpose helpers here. Keep domain-specific operations close
to the feature that owns them. Poll persistence belongs with the poll
feature rather than in this shared utility directory.

-   `lib/date.ts` contains shared date-fns helpers for parsing,
    formatting, comparisons, ranges, and date differences. Check its
    exports before adding another general date helper.

### `client/app/features/`

-   `features/polls/` owns poll types and state (`types/`), poll UI
    (`components/`), data-loading hooks (`hooks/`), validation and
    operations (`services/`), persistence contracts and the Dexie
    implementation/database (`repositories/`),
    Zod form schemas (`schemas/`), defaults and display helpers
    (`utils/`), and poll reducers/thunks (`redux/`).
-   `PollCreate` describes poll creation input without repository-managed
    identifiers and timestamps. The Dexie repository supplies the record
    ID and creation timestamp when saving it.
-   `features/users/` owns user types/state and user reducers.
-   `features/users/constants/` defines the supported role values,
    preset demo accounts, and the current-user storage key.
-   `features/users/repositories/` defines the user data contract and
    its Dexie implementation; `services/` exposes the repository to
    Redux thunks. User lookup uses the shared database's users table.
-   `features/users/redux/thunks/index.ts` defines `logIn` (by preset
    user's name and email), `signUp`, `fetchUser` (restore the stored
    user), and `logOut` (clear the stored identity). The user slice tracks
    initial loading so the app shell can wait for restoration before
    redirecting.
-   The selected user ID is stored under `CURRENT_USER_STORAGE_KEY` in
    browser local storage. This supports the demo session across reloads;
    it is not secure authentication or a trusted authorization boundary.
-   `features/admin/` owns the local demo-data management page, seed
    definitions, progress/stat types, and database seed/reset service.
    `data/index.ts` defines 30 unique polls: 10 active, 10 upcoming, and
    10 ended. The seed service derives poll dates from each definition's
    status and writes users, polls, options, votes, and selections to the
    shared Dexie database. Keep those writes in the Dexie transaction;
    avoid timers or other non-database waits inside it, because the
    transaction can become inactive. Reset clears demo records and
    preserves an existing user whose email matches `ADMIN_EMAIL`.
-   Keep feature-specific dependencies in the owning feature. Each
    subfolder with shared exports should maintain an `index.ts` barrel;
    use those barrels for feature imports where practical.
-   `features/polls/components/poll-viewer/` contains the poll detail,
    metadata, option, results, and voting card UI. Keep this poll-specific
    presentation in the feature folder rather than the dynamic route
    folder.
-   `features/polls/hooks/use-poll.ts` loads a poll and its options for
    the viewer, along with vote records, selections, and the current
    voter's submitted vote. It also exposes a vote refresh function.
    Inspect its loading, not-found, and error handling before adding
    another poll detail data-loading path.
-   Poll detail types include poll options, votes, vote selections,
    `SubmitVotePayload`, and `CombinedPollDetails`. Inspect the current
    data model and viewer handlers before implementing voting or result
    calculations; do not infer those behaviors from the UI alone.
-   The poll service validates that a poll is active and that submitted
    option IDs and selection counts are valid. The repository persists a
    vote and its selections together, and `getVotes` returns all votes,
    their selections, and the matching voter's submitted vote. Poll
    results derive per-option totals from vote selections.
-   In the poll viewer, `poll.settings.showResultsBeforeEnd` controls
    whether results can appear before a poll ends. Preserve this setting
    when changing voting or results UI.
-   `features/polls/utils/index.ts` exports `getVoterKey`, which uses a
    supplied user ID when available; otherwise it creates or reuses a
    guest key in local storage and scopes it to the poll. The poll viewer
    currently uses the guest-key path because it does not pass a user ID.
    Keep voter identity consistent for vote lookup and submission. The
    Dexie unique index prevents duplicate votes for that key in this
    browser database, but local storage is not a trusted identity or
    cross-device protection mechanism.
-   The home route lists active polls; `/my-polls` owns the statistics
    cards and the list of the current user's polls. Keep route-specific
    page components beside their route. Poll cards belong in
    `features/polls/components/`.
-   `create-poll/page.tsx` composes the shared `PageHeader` with
    `features/polls/components/CreatePollForm`. The form schema and
    defaults live in `features/polls/schemas/` and
    `features/polls/utils/`; the form dispatches the poll thunk, which
    calls the poll service and repository. Its sections use the shared
    controlled `CollapsibleSection`; failed validation opens sections
    that contain errors. Inspect these layers before adding a second
    create-poll path or duplicating validation.

### `client/app/redux/`

-   Redux Toolkit is configured in `redux/store.ts`. The root
    `redux/reducers/index.ts` combines reducers from the poll and user
    features; feature reducers and poll thunks live alongside their
    feature code.
-   Poll reducer logic is defined in
    `features/polls/redux/reducers/index.ts`, and poll thunks are
    defined in `features/polls/redux/thunks/index.ts`; avoid relying on
    separate `poll.reducer.ts` or `poll.thunk.ts` modules.
-   User reducer logic and its `setUser`/`clearUser` actions are defined
    in `features/users/redux/reducers/index.ts`; do not rely on a
    separate `user.reducer.ts` module.
-   `redux/index.ts` re-exports store types. `providers.tsx` is the
    client component that provides the store, and root `layout.tsx`
    wraps `AppShell` and route content in `Providers`. Keep
    provider-dependent hooks in client components.
-   Inspect reducer implementations before relying on their behavior.
    Redux state is in memory; do not assume it persists across reloads
    or devices.
-   When a component needs to catch a thunk failure, await
    `dispatch(thunk(arg)).unwrap()` in a `try/catch`. A regular thunk
    dispatch resolves with the fulfilled or rejected action.

### `client/public/`

Static assets served by Next.js. Store images, icons, and other public
assets here when appropriate. Reference public assets using
root-relative URLs.

## 3. Import and TypeScript Conventions

-   Use TypeScript for application code.
-   Prefer explicit prop types for reusable components.
-   Prefer `type` imports for type-only dependencies:

``` tsx
import type { ReactNode } from "react";
```

-   Use the configured `@/` path alias where it is supported. Check
    `client/tsconfig.json` rather than assuming its exact mapping.
-   Avoid `any`. Use a concrete type, a generic, or `unknown` with
    appropriate narrowing.
-   Keep exports intentional. Use named exports for shared components
    unless the surrounding code establishes a different convention.
-   Avoid circular dependencies, especially between barrel files and
    modules that import those same barrels internally.

## 4. React and Next.js Conventions

-   Treat components as Server Components by default.
-   Add `"use client"` only when a component needs client-side state,
    effects, event handlers, browser APIs, or client-only hooks.
-   Keep client components as small as practical. For example,
    navigation that uses `usePathname()` must be a Client Component,
    while a static page layout can remain a Server Component if its
    children and dependencies allow it.
-   Do not access browser-only APIs during server rendering. Use them in
    client-side effects or event handlers.
-   Use `next/link` for internal navigation.
-   Use `next/image` for images where appropriate.
-   Follow App Router conventions for metadata, loading, error, and
    not-found UI.
-   Do not add `"use client"` to a parent component merely because one
    child needs it.

## 5. Styling and UI Conventions

-   Use Tailwind CSS utilities and the existing design tokens.
-   Prefer semantic theme classes such as `bg-background`,
    `text-foreground`, `text-muted-foreground`, `border`, and
    `bg-primary` over hard-coded colors.
-   `globals.css` defines the light and dark coral-and-slate themes and
    maps their CSS variables into Tailwind tokens. Reuse the semantic
    brand and feedback utilities (`text-coral`, `bg-coral-subtle`,
    `bg-success-subtle`, `bg-warning-subtle`, `bg-info-subtle`) and the
    background variants (`bg-background-white`, `bg-background-grey`,
    `bg-background-grey-lighter`, `bg-background-grey-active`) where
    appropriate. Keep custom colors in the theme instead of hard-coding
    them in components.
-   Shared UI primitives use slightly roomier control and surface
    spacing. Keep small controls and menu items at `rounded-sm` and
    standard controls or larger surfaces at `rounded-md`; retain
    `rounded-full` for circular controls and progress tracks. Avoid large
    corner-radius utilities in shared primitives. Button variants provide
    their own icon-to-label gap, so do not add icon margin utilities to
    button children.
-   `PageLayout` provides the application background and outer page
    padding but does not constrain content width. Add max-width or
    centering rules in the route page when that page needs them.
-   Use the shared `cn` helper from `lib/utils.ts` when conditionally
    composing class names.
-   Prefer existing shadcn/ui primitives and typography components for
    consistent styling.
-   Ensure layouts work on narrow mobile screens as well as desktop.
-   Include visible focus states and preserve keyboard accessibility.
-   Use semantic HTML elements and accessible labels for form controls.
-   Avoid arbitrary values when an existing spacing, sizing, or color
    token is suitable.
-   Use Base UI APIs and composition patterns.
-   Do not use Radix-specific props such as `asChild`.
-   Use the `render` prop where supported by the component.
-   Always inspect the existing shadcn component implementation
    before assuming its supported props.
-   Prefer existing components over implementing custom primitives.
## 6. Polling Product Guidance

X-Poll is a polling application. When implementing poll-related
functionality:

-   Keep poll domain types, validation, UI, and data-access
    responsibilities separate as the feature grows.
-   Do not place domain rules in shared layout or generic UI components.
-   Treat poll status (for example upcoming, active, or ended) as
    derived from the poll's configured dates unless the established
    domain model specifies otherwise.
-   Keep vote totals derived from vote records or the established data
    model; avoid maintaining conflicting duplicated counts.
-   Enforce ownership and voting restrictions at the trusted
    data-access/backend layer when one exists. Client-side checks alone
    are not a security boundary.
-   Do not assume local browser storage provides secure identity,
    cross-device synchronization, or protection against duplicate
    voting.
-   Before implementing persistence, inspect the current project to
    determine whether it uses IndexedDB, an API, or another repository.
    Do not introduce a second source of truth without an explicit
    reason.
-   Do not invent product requirements such as anonymous voting, poll
    visibility, edit permissions, or result visibility. Ask or follow
    existing documented behavior.

## 7. Dependencies and Scripts

Before adding a dependency:

1.  Check `client/package.json` to see whether an equivalent package is
    already installed.
2.  Prefer browser, React, Next.js, or existing project capabilities
    when sufficient.
3.  Add only dependencies that materially simplify the implementation.
4.  Do not upgrade or replace packages as part of an unrelated task.

Before running commands, check the scripts available in
`client/package.json`. Use the package manager indicated by the
lockfile; the current structure includes `package-lock.json`, so npm is
the expected package manager unless the repository changes.

## 8. Suggested Workflow for Agents

For each task:

1.  **Understand:** Read the relevant source files, types, styles, and
    package scripts.
2.  **Plan:** Identify the smallest set of files that need to change.
3.  **Implement:** Follow the existing architecture and conventions.
4.  **Verify:** Run relevant linting, type-checking, tests, or build
    commands that are available.
5.  **Review:** Inspect the diff for accidental changes, unused imports,
    broken exports, accessibility issues, and responsive behavior.
6.  **Report:** Summarize what changed, list verification commands and
    results, and mention any remaining limitations.

## 9. Important Boundaries

-   The folder tree above reflects the structure visible when this guide
    was created. The repository may evolve; inspect the current
    filesystem before relying on it.
-   Do not assume that folders or files not shown in the tree already
    exist.
-   Do not create speculative backend, database, authentication, or API
    layers unless requested or required by the task.
-   Do not edit generated directories such as `.next/` or installed
    dependencies in `node_modules/`.
-   Keep secrets in environment variables. Never expose `.env.local`
    values in source code, logs, commits, or responses.
