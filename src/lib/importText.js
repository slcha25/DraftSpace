export const MAX_TEXT_FILE_BYTES = 256 * 1024

export function textFileToTiptapJson(text) {
  const normalized = text.replace(/\r\n?/g, '\n')
  const lines = normalized.split('\n')

  return {
    type: 'doc',
    content: lines.map((line) => {
      const paragraph = { type: 'paragraph' }
      if (line) paragraph.content = [{ type: 'text', text: line }]
      return paragraph
    }),
  }
}

export function titleFromTextFilename(filename) {
  const title = filename.replace(/\.txt$/i, '').trim()
  return (title || 'Untitled document').slice(0, 120)
}

export async function readTextFile(file) {
  if (!file) throw new Error('Choose a TXT file to import.')
  if (!/\.txt$/i.test(file.name)) throw new Error('Unsupported file type. Choose a .txt file.')
  if (file.type && file.type !== 'text/plain') {
    throw new Error('Unsupported file type. Choose a UTF-8 plain-text file.')
  }
  if (file.size > MAX_TEXT_FILE_BYTES) {
    throw new Error('The file is too large. The maximum size is 256 KB.')
  }

  let bytes
  try {
    bytes = await file.arrayBuffer()
  } catch {
    throw new Error('The selected file could not be read.')
  }

  let text
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    throw new Error('The file is not valid UTF-8 plain text.')
  }

  if (!text.trim()) throw new Error('The selected TXT file is empty.')
  return text
}
