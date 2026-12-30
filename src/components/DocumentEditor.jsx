import { useEffect, useState } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import ItalicExtension from '@tiptap/extension-italic'
import { Bold, Italic as ItalicIcon, List, ListOrdered, LoaderCircle, Redo2, Save, Underline, Undo2 } from 'lucide-react'
import { saveDocument } from '../lib/documents'
import ShareDialog from './ShareDialog'

export default function DocumentEditor({ document, user, onSaved, onDirtyChange, onSavingChange }) {
  const [title, setTitle] = useState(document.title)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('Saved')
  const [shareOpen, setShareOpen] = useState(false)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ italic: false }),
      ItalicExtension.configure({
        HTMLAttributes: { class: 'draftspace-italic' },
      }),
    ],
    content: document.content,
    immediatelyRender: false,
  })

  useEffect(() => {
    setTitle(document.title)
    setError('')
    setStatus('Saved')
  }, [document.id, document.title])

  useEffect(() => {
    if (!editor) return
    editor.commands.setContent(document.content)
  }, [editor, document.id, document.content])

  function markDirty() {
    setStatus('Unsaved')
    setError('')
    onDirtyChange(true)
  }

  async function handleSave() {
    const cleanTitle = title.trim()
    if (!cleanTitle || cleanTitle.length > 120) {
      setError('Document titles must be between 1 and 120 characters.')
      return
    }
    if (!editor) return

    setSaving(true)
    setStatus('Saving')
    onSavingChange(true)
    setError('')
    try {
      const updated = await saveDocument(document.id, cleanTitle, editor.getJSON())
      setTitle(updated.title)
      setStatus('Saved')
      onDirtyChange(false)
      onSaved(updated)
    } catch (saveError) {
      const message = saveError.message || 'Unable to save this document.'
      setError(message)
      setStatus('Error')
    } finally {
      setSaving(false)
      onSavingChange(false)
    }
  }

  function toolbarButton(label, icon, action, active = false) {
    return (
      <button
        type="button"
        className={active ? 'toolbar-button active' : 'toolbar-button'}
        aria-label={label}
        title={label}
        onPointerDown={(event) => event.preventDefault()}
        onClick={() => {
          action()
          markDirty()
        }}
      >
        {icon}
      </button>
    )
  }

  if (!editor) return <div className="editor-loading">Loading editor...</div>

  return (
    <main className="editor-shell">
      <header className="editor-header">
        <input
          className="document-title"
          aria-label="Document title"
          value={title}
          maxLength={120}
          onChange={(event) => {
            setTitle(event.target.value)
            markDirty()
          }}
        />
        <div className="save-area">
          <span className={`save-status ${status.toLowerCase()}`} aria-live="polite">
            {status}
          </span>
          {document.owner_id === user.id && (
            <button className="share-button" type="button" onClick={() => setShareOpen(true)}>
              Share
            </button>
          )}
          <button className="save-button" type="button" onClick={handleSave} disabled={saving}>
            {saving ? <LoaderCircle className="spin" size={17} /> : <Save size={17} />}
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </header>

      {error && <div className="editor-alert error" role="alert">{error}</div>}

      <div className="toolbar" role="toolbar" aria-label="Text formatting">
        {toolbarButton('Bold', <Bold size={17} />, () => editor.chain().focus().toggleBold().run(), editor.isActive('bold'))}
        {toolbarButton('Italic', <ItalicIcon size={17} />, () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'))}
        {toolbarButton('Underline', <Underline size={17} />, () => editor.chain().focus().toggleUnderline().run(), editor.isActive('underline'))}
        <span className="toolbar-divider" />
        {toolbarButton('Heading', 'H', () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive('heading'))}
        {toolbarButton('Paragraph', 'P', () => editor.chain().focus().setParagraph().run(), editor.isActive('paragraph'))}
        {toolbarButton('Bulleted list', <List size={17} />, () => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList'))}
        {toolbarButton('Numbered list', <ListOrdered size={17} />, () => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'))}
        <span className="toolbar-divider" />
        {toolbarButton('Undo', <Undo2 size={17} />, () => editor.chain().focus().undo().run())}
        {toolbarButton('Redo', <Redo2 size={17} />, () => editor.chain().focus().redo().run())}
      </div>

      <div className="editor-paper" onInput={markDirty}>
        <EditorContent editor={editor} />
      </div>

      {shareOpen && (
        <ShareDialog
          document={document}
          user={user}
          onClose={() => setShareOpen(false)}
        />
      )}
    </main>
  )
}
