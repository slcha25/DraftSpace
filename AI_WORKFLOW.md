# AI Workflow

## AI Tools Used

The implementation was developed with AI-assisted planning and code changes in
the Copilot SDK/VS Code environment. The user remained responsible for product
scope, Supabase setup, seeded accounts, database configuration, browser testing,
deployment, and final acceptance.

## Where AI Helped

AI assistance was used for:

- Translating the implementation plan into bounded development steps
- Scaffolding React components and reusable Supabase helpers
- Implementing Tiptap editor configuration
- Designing TXT validation and conversion logic
- Implementing sharing and access-management UI
- Adding an authenticated Node.js integration test
- Diagnosing build/runtime failures and deployment issues
- Producing English technical documentation

## Human Decisions

The following decisions were made or approved through the project workflow:

- Scope was limited to the requested end-to-end document lifecycle.
- Supabase Auth and PostgreSQL RLS were retained as the authorization boundary.
- Tiptap JSON was used instead of raw HTML or plain-text document storage.
- TXT import was selected instead of DOCX/PDF or external object storage.
- Demo access used two seeded accounts rather than public user discovery.
- Concurrent editing was defined as asynchronous last-write-wins.
- Optional features were deferred when they threatened the primary workflow.

## Output Changed or Rejected

The following changes illustrate human review and correction of AI output:

- Initial Supabase configuration could allow blank browser values. The client
  was updated to show an explicit configuration error.
- An initial Italic implementation did not produce the expected visual result.
  The solution was revised to register the italic extension explicitly, retain
  editor selection, and add explicit `<em>` styling.
- Supabase environment variables for sharing initially contained email
  addresses. Sharing failed with a UUID syntax error. The UI was changed to
  validate UUIDs and explain that Supabase Auth UUIDs are required.
- Initial sharing code assumed recipient IDs were valid. UUID validation was
  added before insert operations.
- The delete handler was initially placed inside the TXT import callback,
  creating a runtime `handleDelete is not defined` error. It was moved to the
  workspace component scope and the build was rerun.
- A Vite restart was required after environment changes, and the stale server
  was stopped before restarting on the configured port.
- A UI-only authorization assumption was rejected: all document and sharing
  operations continued to use authenticated Supabase clients, with database
  RLS and grants providing enforcement.

## Verification

Actual verification performed:

- Production builds were run with `npm run build`.
- Static lint was run with `npm run lint`.
- TXT conversion behavior was checked with a targeted Node assertion.
- The authenticated integration test was run with `npm test`.
- The integration test passed after `.env.test` was configured.
- Supabase RLS behavior was exercised by Alice and Bob in the integration test.
- The live deployment was checked with an HTTP request and returned status 200.
- Local browser flow was used to verify login, document editing, sharing,
  import, color, tab indentation, and delete behavior.

No test or deployment claim is treated as verified before it actually executes.

## Lessons Learned

AI accelerated scaffolding and debugging, but it did not replace repository
inspection, database verification, or browser testing. Small, testable changes
were important because editor state, auth state, and environment configuration
can interact unexpectedly.

Useful controls included:

- Checking Supabase configuration without printing secrets
- Using real authenticated requests rather than mocked persistence
- Building after each significant change
- Running the integration test against a disposable database
- Correcting runtime errors before deployment
- Recording limitations and unverified items honestly
