import { supabase } from './supabase'

export const emptyDocumentContent = {
  type: 'doc',
  content: [{ type: 'paragraph' }],
}

export async function loadAccessibleDocuments() {
  const { data, error } = await supabase
    .from('documents')
    .select('id, owner_id, title, content, created_at')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function createDocument(ownerId) {
  const { data, error } = await supabase
    .from('documents')
    .insert({
      owner_id: ownerId,
      title: 'Untitled document',
      content: emptyDocumentContent,
    })
    .select('id, owner_id, title, content, created_at')
    .single()

  if (error) throw error
  return data
}

export async function createDocumentFromContent(ownerId, title, content) {
  const { data, error } = await supabase
    .from('documents')
    .insert({
      owner_id: ownerId,
      title,
      content,
    })
    .select('id, owner_id, title, content, created_at')
    .single()

  if (error) throw error
  return data
}

export async function saveDocument(documentId, title, content) {
  const { data, error } = await supabase
    .from('documents')
    .update({ title, content })
    .eq('id', documentId)
    .select('id, owner_id, title, content, created_at')
    .single()

  if (error) throw error
  return data
}

export async function deleteDocument(documentId) {
  const { data, error } = await supabase
    .from('documents')
    .delete()
    .eq('id', documentId)
    .select('id')
    .single()

  if (error) throw error
  return data
}

export async function loadDocumentShares(documentId) {
  const { data, error } = await supabase
    .from('document_shares')
    .select('document_id, shared_with, granted_by, created_at')
    .eq('document_id', documentId)
    .order('created_at', { ascending: true })

  if (error) throw error
  return data ?? []
}

export async function shareDocument(documentId, sharedWith, grantedBy) {
  const { data, error } = await supabase
    .from('document_shares')
    .insert({
      document_id: documentId,
      shared_with: sharedWith,
      granted_by: grantedBy,
    })
    .select('document_id, shared_with, granted_by, created_at')
    .single()

  if (error) {
    if (error.code === '23505') throw new Error('This document is already shared with that user.')
    throw error
  }
  return data
}

export async function revokeDocumentShare(documentId, sharedWith) {
  const { error } = await supabase
    .from('document_shares')
    .delete()
    .eq('document_id', documentId)
    .eq('shared_with', sharedWith)

  if (error) throw error
}
