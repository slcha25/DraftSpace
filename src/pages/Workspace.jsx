import { useCallback, useEffect, useState } from 'react'
import { FilePlus2, FileText, LoaderCircle } from 'lucide-react'
import DocumentSidebar from '../components/DocumentSidebar'
import DocumentEditor from '../components/DocumentEditor'
import { createDocument, createDocumentFromContent, deleteDocument, loadAccessibleDocuments } from '../lib/documents'
import { readTextFile, textFileToTiptapJson, titleFromTextFilename } from '../lib/importText'
import { supabase } from '../lib/supabase'

export default function Workspace({ user }) {
  const [documents, setDocuments] = useState([])
  const [activeDocument, setActiveDocument] = useState(null)
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState('')

  const loadDocuments = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setDocuments(await loadAccessibleDocuments())
    } catch (loadError) {
      setError(loadError.message || 'Unable to load documents.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDocuments()
  }, [loadDocuments])

  useEffect(() => {
    function handleBeforeUnload(event) {
      if (!dirty) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [dirty])

  async function handleCreate() {
    if (saving) return
    if (dirty && !window.confirm('Discard unsaved changes?')) return
    setCreating(true)
    setError('')
    try {
      const document = await createDocument(user.id)
      setDocuments((current) => [document, ...current])
      setActiveDocument(document)
      setDirty(false)
    } catch (createError) {
      setError(createError.message || 'Unable to create a document.')
    } finally {
      setCreating(false)
    }
  }

  function handleOpen(document) {
    if (document.id === activeDocument?.id) return
    if (saving) return
    if (dirty && !window.confirm('Discard unsaved changes?')) return
    setActiveDocument(document)
    setDirty(false)
  }

  function handleSaved(updated) {
    setDocuments((current) => current.map((document) => (
      document.id === updated.id ? updated : document
    )))
  }

  async function handleLogout() {
    if (saving) return
    if (dirty && !window.confirm('Discard unsaved changes and sign out?')) return
    await supabase.auth.signOut()
    setDocuments([])
    setActiveDocument(null)
    setDirty(false)
  }

  function chooseImportFile() {
    if (saving) return
    document.getElementById('txt-import')?.click()
  }

  async function handleImport(event) {
    const input = event.target
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    if (dirty && !window.confirm('Discard unsaved changes to import a new document?')) return

    setImporting(true)
    setImportError('')
    try {
      const text = await readTextFile(file)
      const imported = await createDocumentFromContent(
        user.id,
        titleFromTextFilename(file.name),
        textFileToTiptapJson(text),
      )
      setDocuments((current) => [imported, ...current])
      setActiveDocument(imported)
      setDirty(false)
    } catch (importError) {
      setImportError(importError.message || 'Unable to import the selected file.')
    } finally {
      setImporting(false)
    }

  }

  async function handleDelete(documentToDelete) {
    if (saving) return
    if (dirty && documentToDelete.id === activeDocument?.id) {
      if (!window.confirm('Discard unsaved changes and delete this document?')) return
    } else if (!window.confirm(`Delete "${documentToDelete.title || 'Untitled document'}"? This cannot be undone.`)) {
      return
    }

    setError('')
    try {
      await deleteDocument(documentToDelete.id)
      setDocuments((current) => current.filter((document) => document.id !== documentToDelete.id))
      if (activeDocument?.id === documentToDelete.id) {
        setActiveDocument(null)
        setDirty(false)
      }
    } catch (deleteError) {
      setError(deleteError.message || 'Unable to delete this document.')
    }
  }

  return (
    <div className="workspace">
      <DocumentSidebar
        user={user}
        documents={documents}
        activeDocumentId={activeDocument?.id}
        onCreate={handleCreate}
        onOpen={handleOpen}
        onLogout={handleLogout}
        creating={creating}
        importing={importing}
        onImport={chooseImportFile}
        onImportInput={handleImport}
        onDelete={handleDelete}
      />

      {importError && (
        <div className="workspace-action-error alert error" role="alert">{importError}</div>
      )}

      {loading ? (
        <main className="workspace-state"><LoaderCircle className="spin" size={24} /><p>Loading your workspace...</p></main>
      ) : error ? (
        <main className="workspace-state">
          <div className="alert error" role="alert">{error}</div>
          <button type="button" onClick={loadDocuments}>Try again</button>
        </main>
      ) : activeDocument ? (
        <DocumentEditor
          key={activeDocument.id}
          document={activeDocument}
          user={user}
          onSaved={handleSaved}
          onDirtyChange={setDirty}
          onSavingChange={setSaving}
        />
      ) : (
        <main className="workspace-empty">
          <div className="empty-icon"><FileText size={26} /></div>
          <h1>Your documents start here</h1>
          <p>Create a document or choose one from your workspace.</p>
          <button className="primary-button" type="button" onClick={handleCreate} disabled={creating}>
            <FilePlus2 size={17} />
            {creating ? 'Creating...' : 'Create your first document'}
          </button>
        </main>
      )}
    </div>
  )
}
