# Architecture and Engineering Decisions

## Overview

DraftSpace is a lightweight collaborative document workspace designed around
document creation, rich-text editing, persistent storage, TXT import, sharing,
and owner-controlled deletion.

## Architecture

The application uses React and Vite for the frontend, Tiptap 3 for structured
rich-text editing, and Supabase for authentication, Data API access, and
PostgreSQL persistence.

```mermaid
flowchart LR
    User["User"]
    Frontend["React + Vite<br/>Workspace and Tiptap Editor"]
    Auth["Supabase Auth"]
    API["Authenticated Supabase Data API"]
    Security["PostgreSQL RLS + Grants"]
    Documents["documents<br/>Title and JSONB content"]
    Shares["document_shares<br/>Owner/editor access"]
    TXT["UTF-8 TXT Import"]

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

The main browser-side flow is:

```text
React workspace
  -> Supabase Auth session
  -> authenticated Supabase Data API
  -> PostgreSQL RLS and grants
  -> documents and document_shares
```

Document content is stored as Tiptap JSON in the `documents.content` JSONB
column. This preserves structured formatting when a document is saved and
reopened without storing or rendering uploaded content as raw HTML.

## Components

- `Login` restores or creates an authenticated session.
- `Workspace` loads accessible documents and manages document selection.
- `DocumentSidebar` separates owned and shared documents and provides actions.
- `DocumentEditor` manages Tiptap state, formatting, save status, title, and
  owner-only sharing.
- `ShareDialog` lists access and grants or revokes sharing.
- `importText.js` validates TXT files and converts text into Tiptap JSON.
- `documents.js` centralizes authenticated Supabase operations.

## Access Control

Each document has an `owner_id`. Owners can grant another authenticated user
editing access through `document_shares`.

PostgreSQL Row Level Security and column-level grants enforce:

- Document visibility for owners and shared editors
- Owner-only document deletion
- Owner-controlled share insertion and revocation
- Shared-editor updates without ownership or sharing changes
- Prevention of unauthorized ownership changes

Frontend controls improve usability and hide unavailable actions, but they are
not treated as the security boundary.

## Rich-Text Persistence

Tiptap JSON is the canonical editor format. The editor does not store HTML or
plain text as its database representation.

The explicit Save operation sends both title and content to Supabase. The UI
shows Saved only after the update returns a confirmed row. Unsaved changes are
tracked and guarded before document switching, logout, or page unload.

## TXT Import

TXT import uses the browser File API and strict UTF-8 decoding. It enforces:

- `.txt` extension
- Plain-text MIME hint where supplied
- 256 KB maximum size
- Non-empty content
- Successful UTF-8 decoding

Each normalized text line becomes a paragraph node. Literal markup remains text
and is never interpreted as HTML.

## Sharing and Deletion

The owner can share a document with the other seeded user. Successful sharing
is displayed only after Supabase confirms the inserted share row.

Shared users can open, edit, rename, and save permitted documents but cannot
grant access or change ownership. Owners can revoke access and delete their own
documents. Supabase RLS remains authoritative for these operations.

## Prioritization

Given the limited development time, the implementation prioritizes a complete
end-to-end document workflow over a broad collection of partially implemented
features.

TXT import was selected because it provides useful document creation without
introducing external object storage or DOCX/PDF conversion.

## Tradeoffs

The application supports asynchronous collaboration rather than simultaneous
real-time editing. Concurrent changes are not merged, and overlapping saves may
overwrite previous changes.

The demo uses seeded accounts and a simplified sharing selector instead of full
user discovery or enterprise identity management.

The initial bundle is relatively large because Tiptap and the workspace UI are
loaded together. Code splitting is a future optimization.

## Verification

Verified locally and through the deployment:

- Production build
- Authenticated Alice/Bob integration test
- RLS read/write/share/revoke behavior
- Owner-only deletion behavior
- Live deployment HTTP availability

The integration test uses real publishable-key authenticated clients and
disables session persistence. It creates a unique test document and cleans up
its test records.

## Next Steps

With another two to four hours, priority improvements would be:

- Debounced autosave with clear conflict feedback
- Conflict detection
- Broader access-control and invalid-input tests
- Improved accessibility and keyboard testing
- Search and last-edited timestamps
- Additional document import formats
- Code splitting and bundle-size optimization
