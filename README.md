# DraftSpace

DraftSpace is a lightweight collaborative document workspace built with React,
Tiptap, and Supabase. It provides authenticated document creation, structured
rich-text editing, UTF-8 TXT import, owner-controlled sharing, and
asynchronous collaboration through PostgreSQL Row Level Security.

## Product Overview

DraftSpace gives seeded Alice and Bob accounts a shared workspace for creating,
editing, saving, reopening, importing, sharing, and deleting documents.

The application uses real Supabase Auth and PostgreSQL-backed document storage.
It does not use mock documents, localStorage as a document database, or a
custom authentication server.

## Product Preview

<p align="center">
  <img src="docs/assets/draftspace-login.png"
       alt="DraftSpace sign-in screen"
       width="500">
</p>

## Live Demo

https://draft-space-alpha.vercel.app/

Demo passwords are supplied through access-controlled submission materials,
not in this repository.

## Walkthrough Video

[![Watch the DraftSpace walkthrough](https://img.youtube.com/vi/Z0fsEsbWK6A/maxresdefault.jpg)](https://youtu.be/Z0fsEsbWK6A)

## Application Architecture

```mermaid
flowchart LR
    User["User"]
    Frontend["React + Vite<br/>Workspace and Tiptap"]
    Auth["Supabase Auth"]
    API["Authenticated Data API"]
    Security["PostgreSQL RLS + Grants"]
    Documents["documents<br/>JSONB content"]
    Shares["document_shares"]
    TXT["UTF-8 TXT import"]

    User --> Frontend
    Frontend --> Auth
    Auth --> API
    Frontend --> TXT
    TXT --> Frontend
    Frontend --> API
    API --> Security
    Security --> Documents
    Security --> Shares
    Documents --> Frontend
    Shares --> Frontend
```

The browser uses the authenticated publishable-key client. PostgreSQL RLS and
grants enforce document visibility and edit permissions; frontend ownership
checks only improve the interface.

## Implemented Features

- Email/password sign-in and session restoration
- Sign-out with per-user workspace state clearing
- Separate My Documents and Shared with Me sections
- Create, open, rename, save, and delete owned documents
- Rich-text formatting:
  - Bold, italic, underline
  - Headings and paragraphs
  - Bulleted and numbered lists
  - Undo and redo
  - Text color selection
- Tab indentation and Shift+Tab outdent in non-list paragraphs
- Explicit Unsaved, Saving, Saved, and Error states
- Unsaved-change confirmation before document switching or page exit
- UTF-8 TXT import with a 256 KB limit
- Owner-controlled document sharing and access revocation
- Shared-document editing and save
- Loading, empty, error, and confirmation states
- Responsive desktop-first UI with Lucide icons

## Demo Accounts

The deployment uses two seeded demo accounts:

| Account | Primary workflow |
| --- | --- |
| Alice | Create, edit, share, revoke, and delete owned documents |
| Bob | Open, edit, and save documents shared with him |

## Technology Stack

- React 19
- Vite 8
- JavaScript ES modules
- Tiptap 3 StarterKit
- Tiptap text-style, color, and italic extensions
- Supabase Auth and publishable-key Data API
- PostgreSQL JSONB and Row Level Security
- Lucide React
- Node.js `node:test` and `assert`
- Vercel static deployment

Tested local runtime:

- Node.js 24.15.0
- npm 11.12.1

## Local Setup

Clone the repository and install the lockfile dependencies:

```powershell
git clone YOUR_REPOSITORY_URL
cd draftspace
npm ci
```

Copy `.env.example` to `.env.local` and provide browser-safe Supabase values:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
VITE_DEMO_ALICE_ID=ALICE_AUTH_USERS_UUID
VITE_DEMO_BOB_ID=BOB_AUTH_USERS_UUID
```

The configured IDs must be Supabase Authentication UUIDs, not email addresses.
Never place a service-role key, database password, or personal credential in a
`VITE_` variable.

## Database Setup

Use a dedicated demo Supabase project. The application expects:

- `public.documents`
  - `id`
  - `owner_id`
  - `title`
  - `content` JSONB
  - `created_at`
- `public.document_shares`
  - `document_id`
  - `shared_with`
  - `granted_by`
  - `created_at`

The database must provide:

- Row Level Security on both tables
- Owner and shared-user document visibility
- Owner-only sharing, revocation, and deletion
- Shared-editor update access
- Protection against ownership changes
- Authenticated publishable-key API access

Complete the database setup before running the application. The repository
does not contain live credentials or a database dump.

## Running the Application

Start the development server:

```powershell
npm run dev
```

Open `http://localhost:5173` unless Vite prints another URL.

Create a production build:

```powershell
npm run build
```

Preview the production build:

```powershell
npm run preview
```

Run static lint checks:

```powershell
npm run lint
```

## Running Automated Tests

Create an ignored `.env.test` file in the project root:

```dotenv
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
ALICE_EMAIL=alice@example.com
ALICE_PASSWORD=
BOB_EMAIL=bob@example.com
BOB_PASSWORD=
```

Use `.env.test.example` as a template:

```powershell
Copy-Item .env.test.example .env.test
npm test
```

The integration test:

- Uses two independent authenticated Supabase clients
- Disables client session persistence
- Uses publishable-key API access only
- Creates a uniquely named test document
- Verifies Alice/Bob read and write authorization
- Verifies Bob cannot grant access or change ownership
- Verifies Alice can revoke Bob's access
- Deletes only test-owned records during cleanup

Do not use a service-role key or run this test against unrelated data.

## TXT Import

Supported:

- UTF-8 plain-text files
- `.txt` files
- Maximum 256 KB
- CRLF/CR normalization
- Blank lines
- Literal markup treated as text, not HTML

Rejected:

- Unsupported file types
- Empty files
- Invalid UTF-8
- Unreadable files
- Files above 256 KB

DOCX, PDF, external object storage, and arbitrary attachments are not
supported.

## Sharing and Access Control

Only the owner sees Share. The owner can select the other seeded account,
grant access, view the access list, and revoke access.

Alice-to-Bob flow:

1. Alice signs in and opens an owned document.
2. Alice grants Bob access.
3. Bob signs in and finds the document under Shared with Me.
4. Bob opens, edits, renames, and saves the document.
5. Bob cannot grant access or change ownership.

Frontend ownership checks improve usability. PostgreSQL RLS and grants remain
the authorization boundary.

Concurrent editing is asynchronous and last-write-wins. Real-time editing,
conflict merging, and live cursors are not implemented.

## Known Limitations

- No real-time collaborative cursors or live synchronization
- No version history or conflict merge
- No public links or arbitrary user discovery
- No granular roles beyond owner and shared editor
- No DOCX/PDF import
- No external object storage
- Shared-document updates require reopening or refetching

## Future Improvements

- Debounced autosave with conflict feedback
- Search and sorting
- Last-edited timestamps
- Improved accessibility and keyboard testing
- Broader browser/device testing
- Additional access-control tests
- Code splitting for a smaller initial bundle

## Deployment

The frontend is configured for static Vite deployment on Vercel. Configure the
browser-safe `VITE_*` variables in the deployment environment and redeploy
after changing build-time values.
