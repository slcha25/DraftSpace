import assert from 'node:assert/strict'
import test from 'node:test'
import { createClient } from '@supabase/supabase-js'

const required = [
  'SUPABASE_URL',
  'SUPABASE_PUBLISHABLE_KEY',
  'ALICE_EMAIL',
  'ALICE_PASSWORD',
  'BOB_EMAIL',
  'BOB_PASSWORD',
]

for (const name of required) {
  if (!process.env[name]) throw new Error(`Missing required test environment variable: ${name}`)
}

function createAuthenticatedClient() {
  return createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  )
}

const alice = createAuthenticatedClient()
const bob = createAuthenticatedClient()
const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
const title = `Integration test ${suffix}`
const initialContent = {
  type: 'doc',
  content: [
    {
      type: 'paragraph',
      content: [{ type: 'text', text: 'Alice initial content', marks: [{ type: 'bold' }] }],
    },
  ],
}
const bobContent = {
  type: 'doc',
  content: [
    {
      type: 'paragraph',
      content: [{ type: 'text', text: 'Bob updated content', marks: [{ type: 'italic' }] }],
    },
  ],
}

test('Alice and Bob document access flow', async (t) => {
  const aliceSession = await alice.auth.signInWithPassword({
    email: process.env.ALICE_EMAIL,
    password: process.env.ALICE_PASSWORD,
  })
  assert.equal(aliceSession.error, null)

  const bobSession = await bob.auth.signInWithPassword({
    email: process.env.BOB_EMAIL,
    password: process.env.BOB_PASSWORD,
  })
  assert.equal(bobSession.error, null)

  const aliceId = aliceSession.data.user.id
  const bobId = bobSession.data.user.id
  let documentId

  t.after(async () => {
    if (documentId) {
      await alice.from('document_shares').delete().eq('document_id', documentId)
      await alice.from('documents').delete().eq('id', documentId).eq('owner_id', aliceId)
    }
  })

  const created = await alice
    .from('documents')
    .insert({
      owner_id: aliceId,
      title,
      content: initialContent,
    })
    .select('id, owner_id, title, content')
    .single()
  assert.equal(created.error, null)
  documentId = created.data.id
  assert.equal(created.data.owner_id, aliceId)
  assert.deepEqual(created.data.content, initialContent)

  const bobBeforeShare = await bob
    .from('documents')
    .select('id')
    .eq('id', documentId)
  assert.equal(bobBeforeShare.error, null)
  assert.deepEqual(bobBeforeShare.data, [])

  const unauthorizedUpdate = await bob
    .from('documents')
    .update({ title: 'Unauthorized title' })
    .eq('id', documentId)
    .select('id')
  assert.equal(unauthorizedUpdate.error, null)
  assert.deepEqual(unauthorizedUpdate.data, [])

  const shared = await alice
    .from('document_shares')
    .insert({
      document_id: documentId,
      shared_with: bobId,
      granted_by: aliceId,
    })
    .select('document_id, shared_with, granted_by')
    .single()
  assert.equal(shared.error, null)
  assert.equal(shared.data.document_id, documentId)
  assert.equal(shared.data.shared_with, bobId)
  assert.equal(shared.data.granted_by, aliceId)

  const bobRead = await bob
    .from('documents')
    .select('id, owner_id, title, content')
    .eq('id', documentId)
    .single()
  assert.equal(bobRead.error, null)
  assert.deepEqual(bobRead.data.content, initialContent)

  const bobUpdate = await bob
    .from('documents')
    .update({ content: bobContent })
    .eq('id', documentId)
    .select('id, owner_id, title, content')
    .single()
  assert.equal(bobUpdate.error, null)
  assert.deepEqual(bobUpdate.data.content, bobContent)

  const aliceRead = await alice
    .from('documents')
    .select('id, owner_id, title, content')
    .eq('id', documentId)
    .single()
  assert.equal(aliceRead.error, null)
  assert.deepEqual(aliceRead.data.content, bobContent)

  const bobGrantAttempt = await bob
    .from('document_shares')
    .insert({
      document_id: documentId,
      shared_with: aliceId,
      granted_by: bobId,
    })
    .select('document_id')
  assert.ok(bobGrantAttempt.error)

  const ownerChangeAttempt = await bob
    .from('documents')
    .update({ owner_id: bobId })
    .eq('id', documentId)
    .select('id, owner_id')
  assert.ok(ownerChangeAttempt.error)

  const revoked = await alice
    .from('document_shares')
    .delete()
    .eq('document_id', documentId)
    .eq('shared_with', bobId)
    .select('shared_with')
  assert.equal(revoked.error, null)
  assert.equal(revoked.data.length, 1)

  const bobAfterRevoke = await bob
    .from('documents')
    .select('id')
    .eq('id', documentId)
  assert.equal(bobAfterRevoke.error, null)
  assert.deepEqual(bobAfterRevoke.data, [])
})
