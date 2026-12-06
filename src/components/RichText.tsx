import React from 'react';

interface RichTextProps {
  text: string;
}

/**
 * Renders inline backtick spans (`likeThis`) as styled <code className="mono"> elements
 * so data-driven technical prose never leaks raw markdown backtick characters.
 */
export function RichText({ text }: RichTextProps) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          return (
            <code key={idx} className="mono">
              {part.slice(1, -1)}
            </code>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
