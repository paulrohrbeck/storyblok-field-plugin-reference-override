import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import { FunctionComponent, useEffect } from 'react'
import './RichTextEditor.css'

// Transform TipTap JSON to Storyblok format
const transformTipTapToStoryblok = (json: any): any => {
  if (!json || typeof json !== 'object') return json

  const transformed = { ...json }

  // Transform node types
  if (transformed.type === 'bulletList') {
    transformed.type = 'bullet_list'
  } else if (transformed.type === 'orderedList') {
    transformed.type = 'ordered_list'
  } else if (transformed.type === 'listItem') {
    transformed.type = 'list_item'
  }

  // Recursively transform children
  if (transformed.content && Array.isArray(transformed.content)) {
    transformed.content = transformed.content.map(transformTipTapToStoryblok)
  }

  return transformed
}

// Transform Storyblok JSON to TipTap format
const transformStoryblokToTipTap = (json: any): any => {
  if (!json || typeof json !== 'object') return json

  const transformed = { ...json }

  // Transform node types
  if (transformed.type === 'bullet_list') {
    transformed.type = 'bulletList'
  } else if (transformed.type === 'ordered_list') {
    transformed.type = 'orderedList'
  } else if (transformed.type === 'list_item') {
    transformed.type = 'listItem'
  }

  // Recursively transform children
  if (transformed.content && Array.isArray(transformed.content)) {
    transformed.content = transformed.content.map(transformStoryblokToTipTap)
  }

  return transformed
}

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

const RichTextEditor: FunctionComponent<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = 'Enter rich text content...',
}) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // Configure which features you want
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Link.configure({
        openOnClick: false,
      }),
    ],
    content: '',
    onUpdate: ({ editor }) => {
      const json = editor.getJSON()
      const transformedJson = transformTipTapToStoryblok(json)
      onChange(JSON.stringify(transformedJson))
    },
    editorProps: {
      attributes: {
        class: 'tiptap ProseMirror',
        placeholder,
      },
    },
  })

  // Update editor content when value changes externally
  useEffect(() => {
    if (editor && !editor.isFocused) {
      try {
        const parsedValue =
          typeof value === 'string' ? JSON.parse(value) : value
        if (parsedValue && typeof parsedValue === 'object') {
          // Transform Storyblok format to TipTap format
          const transformedValue = transformStoryblokToTipTap(parsedValue)
          editor.commands.setContent(transformedValue)
        } else if (typeof value === 'string' && value.trim()) {
          editor.commands.setContent(value)
        }
      } catch {
        if (typeof value === 'string' && value.trim()) {
          editor.commands.setContent(value)
        }
      }
    }
  }, [editor, value])

  if (!editor) {
    return null
  }

  return (
    <div className="rte">
      <div className="rte__toolbar rte__toolbar--sticky">
        <div className="rte__header">
          <div className="rte-menu-bar">
            {/* Bold */}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={`rte__menu-item ${
                editor.isActive('bold') ? 'rte__menu-item--active' : ''
              }`}
              title="Bold"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-bold-icon sb-icon sb-icon--lucide"
              >
                <path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"></path>
              </svg>
            </button>

            <hr className="separator separator--vertical" />

            {/* Lists */}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className={`rte__menu-item ${
                editor.isActive('bulletList') ? 'rte__menu-item--active' : ''
              }`}
              title="Unordered List"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-list-icon sb-icon sb-icon--lucide"
              >
                <path d="M3 12h.01"></path>
                <path d="M3 18h.01"></path>
                <path d="M3 6h.01"></path>
                <path d="M8 12h13"></path>
                <path d="M8 18h13"></path>
                <path d="M8 6h13"></path>
              </svg>
            </button>

            <button
              type="button"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              className={`rte__menu-item ${
                editor.isActive('orderedList') ? 'rte__menu-item--active' : ''
              }`}
              title="Ordered List"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-list-ordered-icon sb-icon sb-icon--lucide"
              >
                <path d="M10 12h11"></path>
                <path d="M10 18h11"></path>
                <path d="M10 6h11"></path>
                <path d="M4 10h2"></path>
                <path d="M4 6h1v4"></path>
                <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"></path>
              </svg>
            </button>

            <hr className="separator separator--vertical" />

            {/* Link */}
            <button
              type="button"
              onClick={() => {
                const url = window.prompt('Enter URL:')
                if (url) {
                  editor.chain().focus().setLink({ href: url }).run()
                }
              }}
              className={`rte__menu-item ${
                editor.isActive('link') ? 'rte__menu-item--active' : ''
              }`}
              title="Link"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-link-icon sb-icon sb-icon--lucide"
              >
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="rte__content">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}

export default RichTextEditor
