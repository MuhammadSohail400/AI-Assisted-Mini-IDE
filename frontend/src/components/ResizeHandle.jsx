import { useEffect, useRef } from 'react'
import { GripVertical } from 'lucide-react'

export default function ResizeHandle({ axis, label, value, min, max, onResize }) {
  const activePointer = useRef(null)
  const isColumn = axis === 'x'

  useEffect(() => () => {
    document.body.classList.remove('resizing-columns', 'resizing-rows')
  }, [])

  const coordinate = (event) => isColumn ? event.clientX : event.clientY

  const handlePointerDown = (event) => {
    if (event.button !== 0) return
    event.preventDefault()
    activePointer.current = { id: event.pointerId, last: coordinate(event) }
    event.currentTarget.setPointerCapture(event.pointerId)
    document.body.classList.add(isColumn ? 'resizing-columns' : 'resizing-rows')
  }

  const handlePointerMove = (event) => {
    if (activePointer.current?.id !== event.pointerId) return
    const current = coordinate(event)
    const delta = current - activePointer.current.last
    activePointer.current.last = current
    if (delta) onResize(delta)
  }

  const stopResizing = (event) => {
    if (activePointer.current?.id !== event.pointerId) return
    activePointer.current = null
    document.body.classList.remove(isColumn ? 'resizing-columns' : 'resizing-rows')
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const handleKeyDown = (event) => {
    const decrement = isColumn ? 'ArrowLeft' : 'ArrowUp'
    const increment = isColumn ? 'ArrowRight' : 'ArrowDown'
    if (event.key !== decrement && event.key !== increment) return
    event.preventDefault()
    onResize((event.key === increment ? 1 : -1) * (event.shiftKey ? 40 : 16))
  }

  return (
    <div
      className={`resize-handle ${isColumn ? 'resize-column' : 'resize-row'}`}
      role="separator"
      aria-label={label}
      aria-orientation={isColumn ? 'vertical' : 'horizontal'}
      aria-valuenow={Math.round(value)}
      aria-valuemin={min}
      aria-valuemax={Math.max(Math.round(value), Math.round(max))}
      tabIndex={0}
      title={`${label} — drag or use arrow keys`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={stopResizing}
      onPointerCancel={stopResizing}
      onLostPointerCapture={stopResizing}
      onKeyDown={handleKeyDown}
    >
      <span className="resize-grip" aria-hidden="true"><GripVertical size={14} /></span>
    </div>
  )
}
