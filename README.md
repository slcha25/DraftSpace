# DraftSpace

DraftSpace is a lightweight collaborative document workspace built with React,
Tiptap, and Supabase. It supports authenticated document creation, rich-text
editing, TXT import, owner-controlled sharing, and asynchronous collaboration
through PostgreSQL Row Level Security.

## Product Overview

DraftSpace provides an original workspace for creating and editing team
documents. Users sign in with seeded email/password accounts and can create,
rename, format, save, reopen, import, share, and delete documents.

The application uses real Supabase Auth and PostgreSQL-backed document storage.
It does not use mock documents, localStorage as a document database, or a
custom authentication server.

## Implemented Features

- Email/password sign-in and authenticated session restoration
- Sign-out and per-user workspace state clearing
- Separate **My Documents** and **Shared with Me** sections
- Create, open, rename, save, and delete owned documents
- Text color selection in the rich-text editor
- Tab indentation and Shift+Tab outdent in non-list paragraphs
- Rich-text editing with:
  - Bold, italic, underline
  - Heading and paragraph styles
  - Bulleted and numbered lists
  - Undo and redo
- Explicit **Unsaved**, **Saving**, **Saved**, and **Error** states
- Unsaved-change confirmation before switching documents or leaving
- UTF-8 `.txt` import with a 256 KB limit
- Owner-controlled sharing using the `document_shares` table
- Shared-document editing and owner-only access-management controls
- Access revocation by the document owner
- Loading, empty, error, and confirmation states
- Responsive desktop-first interface using Lucide icons

## Live Demo

Production deployment:

https://draft-space-alpha.vercel.app/

Do not publish demo passwords in this repository or in public documentation.

## Demo Accounts

The reviewed deployment uses two seeded demo accounts: Alice and Bob.
Reviewer credentials are supplied through the access-controlled submission
materials, not in this repository.

| Role | Typical workflow |
| --- | --- |
| Alice | Creates, edits, shares, and deletes owned documents |
| Bob | Views, edits, and saves documents shared by Alice |

## Technology Stack

- React 19
- Vite 8
- JavaScript (ES modules)
- Tiptap 3 StarterKit
- Tiptap text-style, color, and italic extensions
- Supabase Auth and publishable-key Data API
- PostgreSQL JSONB and Row Level Security
- Lucide React
- Node.js built-in `node:test` and `assert`
- Vercel-compatible static deployment

Tested local runtime:

- Node.js 24.15.0
- npm 11.12.1

## Local Setup

Clone the repository and install the exact lockfile dependencies:

```powershell
git clone YOUR_REPOSITORY_URL
cd draftspace
npm ci
```

Copy `.env.example` to `.env.local` and provide the browser-safe Supabase
configuration:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
VITE_DEMO_ALICE_ID=ALICE_AUTH_USERS_UUID
VITE_DEMO_BOB_ID=BOB_AUTH_USERS_UUID
```

The UUID values must come from Supabase Authentication, not email addresses.
Never place a Supabase service-role key, database password, or personal
credential in a `VITE_` environment variable.

## Database Setup

Use a dedicated demo Supabase project. The application expects these existing
tables and authorization boundaries:

- `public.documents`
  - `id`, `owner_id`, `title`, `content` JSONB, `created_at`
- `public.document_shares`
  - `document_id`, `shared_with`, `granted_by`, `created_at`

Required behavior:

- Row Level Security is enabled on both tables.
- Users can read only their own or shared documents.
- Only document owners can grant, revoke, or delete access.
- Shared users can read and update permitted documents.
- Shared users cannot change `owner_id` or grant access.
- Only the owner can delete an owned document.
- The authenticated publishable-key client is used for all browser operations.

The SQL Editor setup must be completed before running the application.
Authentication Users must contain the two confirmed demo accounts. Copy their
Authentication UUIDs into `VITE_DEMO_ALICE_ID` and `VITE_DEMO_BOB_ID`.

The repository does not contain a live database dump or credentials. Database
setup must be performed in the dedicated Supabase project used for this app.

## Running the Application

Start the development server:

```powershell
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`.

Create a production build:

```powershell
npm run build
```

Preview the production build locally:

```powershell
npm run preview
```

Run static lint checks:

```powershell
npm run lint
```

## Running Automated Tests

Create an ignored `.env.test` file in the project root. Use a disposable demo
database and confirmed test accounts:

```dotenv
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
ALICE_EMAIL=alice@example.com
ALICE_PASSWORD=
BOB_EMAIL=bob@example.com
BOB_PASSWORD=
```

Use the repository example as a template:

```powershell
Copy-Item .env.test.example .env.test
npm test
```

The integration test:

- Uses two independent authenticated Supabase clients
- Disables browser-style session persistence
- Uses the publishable-key API only
- Creates a uniquely named test document
- Verifies Alice/Bob read and write authorization
- Verifies Bob cannot grant access or change ownership
- Verifies Alice can revoke Bob's access
- Deletes only test-owned records during cleanup

Do not use a service-role key or run the test against unrelated production data.

## File Import Limitations

The TXT importer supports:

- UTF-8 plain-text files
- File extension `.txt`
- Maximum file size of 256 KB
- CRLF/CR normalization to LF
- Blank lines and literal text that is not interpreted as HTML

It rejects unsupported formats, empty files, unreadable files, invalid UTF-8,
and files above the size limit. Imported text is converted into Tiptap JSON
paragraph nodes and inserted as a new document owned by the current user.

DOCX, PDF, object storage, and arbitrary file attachments are not supported.

## Sharing and Access Control

Only the owner sees the Share control. The owner can select the other seeded
user, grant access, view the access list, and revoke access.

After Alice shares a document:

1. Bob signs in.
2. The document appears under **Shared with Me**.
3. Bob can open, edit, rename, and save the document.
4. Bob cannot share it with other users or change ownership.

The frontend shows and hides controls based on ownership, but PostgreSQL RLS
and column-level grants remain the authorization boundary.

Concurrent editing is asynchronous and last-write-wins. This application does
not provide real-time simultaneous editing or conflict merging.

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
- Expanded accessibility testing
- Broader browser/device testing
- More integration tests for invalid and revoked access
- Code splitting for a smaller initial bundle

## Deployment

The frontend is designed for static Vite deployment on Vercel. Configure the
same browser-safe `VITE_*` variables in the deployment environment and redeploy
after changing build-time environment values.
