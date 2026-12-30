import { FilePlus2, FileText, FolderOpen, Trash2, Upload, Users } from 'lucide-react'

export default function DocumentSidebar({
  user,
  documents,
  activeDocumentId,
  onCreate,
  onOpen,
  onLogout,
  creating,
  importing,
  onImport,
  onImportInput,
  onDelete,
}) {
  const mine = documents.filter((document) => document.owner_id === user.id)
  const shared = documents.filter((document) => document.owner_id !== user.id)

  function renderDocument(document) {
    const isActive = document.id === activeDocumentId
    return (
      <div className={`document-row ${isActive ? 'active' : ''}`} key={document.id}>
        <button
          className="document-item"
          type="button"
          onClick={() => onOpen(document)}
        >
          <FileText size={16} aria-hidden="true" />
          <span>{document.title || 'Untitled document'}</span>
        </button>
        {document.owner_id === user.id && (
          <button
            type="button"
            className="delete-document-button"
            aria-label={`Delete ${document.title || 'Untitled document'}`}
            title="Delete document"
            onClick={(event) => {
              event.stopPropagation()
              onDelete(document)
            }}
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    )
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-mark small"><FileText size={18} /></div>
        <span>DraftSpace</span>
      </div>

      <button className="new-document-button" type="button" onClick={onCreate} disabled={creating}>
        <FilePlus2 size={17} />
        {creating ? 'Creating...' : 'New document'}
      </button>

      <input
        id="txt-import"
        className="visually-hidden"
        type="file"
        accept=".txt,text/plain"
        onChange={onImportInput}
      />
      <button
        className="import-document-button"
        type="button"
        onClick={onImport}
        disabled={importing}
      >
        <Upload size={17} />
        {importing ? 'Importing...' : 'Import .txt'}
      </button>
      <p className="import-help">UTF-8 .txt only · 256 KB maximum</p>

      <nav aria-label="Documents">
        <div className="nav-group">
          <div className="nav-heading"><FolderOpen size={14} /> My Documents</div>
          {mine.length ? mine.map(renderDocument) : <p className="nav-empty">No documents yet</p>}
        </div>
        <div className="nav-group">
          <div className="nav-heading"><Users size={14} /> Shared with Me</div>
          {shared.length ? shared.map(renderDocument) : <p className="nav-empty">Nothing shared yet</p>}
        </div>
      </nav>

      <div className="sidebar-footer">
        <div className="user-avatar">{user.email?.slice(0, 1).toUpperCase()}</div>
        <div className="user-details">
          <strong>{user.email}</strong>
          <span>Signed in</span>
        </div>
        <button type="button" className="text-button" onClick={onLogout}>Log out</button>
      </div>
    </aside>
  )
}
