import { Fragment } from 'react'
import './InlineCodeText.css'

/**
 * Renders prose strings containing inline markdown backticks (`token`) as crisp
 * semantic <code> elements instead of literal raw backtick characters.
 */
export function InlineCodeText({ text }: { text: string }) {
  if (!text.includes('`')) return <>{text}</>
  const parts = text.split(/(`[^`]+`)/g)
  return (
    <>
      {parts.map((part, idx) =>
        part.startsWith('`') && part.endsWith('`') && part.length > 2 ? (
          <code key={idx} className="inline-code-chip">
            {part.slice(1, -1)}
          </code>
        ) : (
          <Fragment key={idx}>{part}</Fragment>
        )
      )}
    </>
  )
}
