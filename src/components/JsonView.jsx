import React from 'react'

const style = {
  margin: 0,
  padding: 10,
  overflow: 'auto',
  background: '#f6f8fa',
  border: '1px solid #e1e4e8',
  borderRadius: 6,
  fontSize: 12
}

/** The parsed JSON as it arrived. */
export function JsonView ({ value, maxHeight = 320 }) {
  const text = JSON.stringify(value, null, 2)
  return <pre style={{ ...style, maxHeight }}>{text === undefined ? 'undefined' : text}</pre>
}
