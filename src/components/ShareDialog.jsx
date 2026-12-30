import { useEffect, useState } from 'react'
import { LoaderCircle, Share2, Trash2, X } from 'lucide-react'
import {
  loadDocumentShares,
  revokeDocumentShare,
  shareDocument,
} from '../lib/documents'

const seededUsers = [
  {
    id: import.meta.env.VITE_DEMO_ALICE_ID,
    label: 'Alice',
  },
  {
    id: import.meta.env.VITE_DEMO_BOB_ID,
    label: 'Bob',
  },
].filter((user) => user.id)

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export default function ShareDialog({ document, user, onClose }) {
  const [shares, setShares] = useState([])
  const [recipient, setRecipient] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true
    loadDocumentShares(document.id)
      .then((rows) => {
        if (active) setShares(rows)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Unable to load sharing settings.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [document.id])

  const recipients = seededUsers.filter((candidate) => candidate.id !== user.id)
  const invalidRecipientConfig = recipients.some((candidate) => !uuidPattern.test(candidate.id))

  useEffect(() => {
    if (!recipient && recipients.length && !invalidRecipientConfig) setRecipient(recipients[0].id)
  }, [recipient, recipients, invalidRecipientConfig])

  async function handleShare(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      const created = await shareDocument(document.id, recipient, user.id)
      setShares((current) => [...current, created])
      setSuccess(`Shared with ${labelFor(recipient)}.`)
    } catch (shareError) {
      setError(shareError.message || 'Unable to share this document.')
    } finally {
      setSaving(false)
    }
  }

  async function handleRevoke(sharedWith) {
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      await revokeDocumentShare(document.id, sharedWith)
      setShares((current) => current.filter((share) => share.shared_with !== sharedWith))
      setSuccess(`Access revoked from ${labelFor(sharedWith)}.`)
    } catch (revokeError) {
      setError(revokeError.message || 'Unable to revoke access.')
    } finally {
      setSaving(false)
    }
  }

  function labelFor(id) {
    return seededUsers.find((candidate) => candidate.id === id)?.label || 'user'
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="share-dialog" role="dialog" aria-modal="true" aria-labelledby="share-title">
        <header>
          <div>
            <p className="eyebrow">SHARING</p>
            <h2 id="share-title">Share “{document.title}”</h2>
          </div>
          <button type="button" className="icon-button" aria-label="Close share dialog" onClick={onClose}>
            <X size={18} />
          </button>
        </header>

        {(recipients.length === 0 || invalidRecipientConfig) && (
          <div className="alert error" role="alert">
            Demo user IDs must be UUIDs from Supabase Auth, not email addresses.
            Update VITE_DEMO_ALICE_ID and VITE_DEMO_BOB_ID, then restart Vite.
          </div>
        )}

        <form onSubmit={handleShare}>
          <label htmlFor="share-recipient">Share with</label>
          <select
            id="share-recipient"
            value={recipient}
            onChange={(event) => setRecipient(event.target.value)}
            disabled={saving || recipients.length === 0 || invalidRecipientConfig}
          >
            {recipients.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>{candidate.label}</option>
            ))}
          </select>
          <button
            className="primary-button"
            type="submit"
            disabled={saving || !recipient || invalidRecipientConfig}
          >
            {saving ? <LoaderCircle className="spin" size={17} /> : <Share2 size={17} />}
            {saving ? 'Saving...' : 'Share document'}
          </button>
        </form>

        {error && <div className="alert error" role="alert">{error}</div>}
        {success && <div className="alert success" role="status">{success}</div>}

        <div className="access-list">
          <h3>People with access</h3>
          {loading ? (
            <p>Loading access...</p>
          ) : (
            <>
              <div className="access-row">
                <span className="access-avatar">O</span>
                <span><strong>{labelFor(document.owner_id)}</strong><small>Owner</small></span>
              </div>
              {shares.map((share) => (
                <div className="access-row" key={share.shared_with}>
                  <span className="access-avatar">{labelFor(share.shared_with)[0]}</span>
                  <span><strong>{labelFor(share.shared_with)}</strong><small>Can edit</small></span>
                  <button
                    type="button"
                    className="icon-button revoke-button"
                    aria-label={`Revoke access from ${labelFor(share.shared_with)}`}
                    onClick={() => handleRevoke(share.shared_with)}
                    disabled={saving}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              {!shares.length && <p className="access-empty">No additional users yet.</p>}
            </>
          )}
        </div>
      </section>
    </div>
  )
}
