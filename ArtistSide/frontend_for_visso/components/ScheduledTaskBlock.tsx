import { ScheduledTask } from '../types'
import { calculateTaskHeight, calculateTaskTop, formatTimeRange } from '../utils'

type ScheduledTaskBlockProps = {
  task: ScheduledTask
  onDragStart: (task: ScheduledTask) => void
  onRemove: (taskId: string) => void
  onResizeStart: (taskId: string, direction: 'top' | 'bottom', task: ScheduledTask) => void
  isResizing?: boolean
  isDragging?: boolean
}

export const ScheduledTaskBlock = ({ 
  task, 
  onDragStart, 
  onRemove,
  onResizeStart,
  isResizing = false,
  isDragging = false
}: ScheduledTaskBlockProps) => {
  
  const handleResizeMouseDown = (e: React.MouseEvent, direction: 'top' | 'bottom') => {
    console.log('🔧 Resize mousedown:', direction, task.title)
    e.stopPropagation()
    e.preventDefault()
    onResizeStart(task.id, direction, task)
  }

  const handleDragStart = (e: React.DragEvent) => {
    console.log('🎯 DRAG START on task:', task.title, 'ID:', task.id)
    e.stopPropagation()
    
    // Set drag data
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', task.id)
    
    // Create invisible drag image so only DragPreview shows
    const dragImage = document.createElement('div')
    dragImage.style.opacity = '0'
    dragImage.style.position = 'fixed'
    dragImage.style.left = '-9999px'
    document.body.appendChild(dragImage)
    e.dataTransfer.setDragImage(dragImage, 0, 0)
    setTimeout(() => document.body.removeChild(dragImage), 0)
    
    // Call handler
    onDragStart(task)
  }

  const handleDragEnd = (e: React.DragEvent) => {
    console.log('🏁 DRAG END on task:', task.title)
    e.stopPropagation()
  }

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    console.log('👆 Mouse down on task:', task.title)
  }

  return (
    <div
      className={`absolute left-1 right-1 ${task.color} text-white rounded-md p-2 shadow-md hover:shadow-xl transition-all group ${
        isResizing ? 'cursor-ns-resize z-50 ring-2 ring-white' : 'cursor-grab active:cursor-grabbing z-40'
      } ${isDragging ? 'opacity-30' : 'opacity-100'}`}
      style={{
        height: calculateTaskHeight(task.duration),
        top: calculateTaskTop(task.startTime),
        maxWidth: 'calc(100% - 8px)', // Prevent horizontal stretching
      }}
      draggable={!isResizing}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      title={isResizing ? "Resizing..." : "Drag to reschedule"}
    >
      {/* Top Resize Handle */}
      <div
        className="absolute top-0 left-0 right-0 h-3 cursor-ns-resize hover:bg-white/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20"
        onMouseDown={(e) => handleResizeMouseDown(e, 'top')}
        onClick={(e) => {
          e.stopPropagation()
          e.preventDefault()
        }}
        draggable={false}
      >
        <div className="w-8 h-0.5 bg-white rounded"></div>
      </div>

      {/* Content */}
      <div className="relative z-0 pointer-events-none select-none overflow-hidden">
        <div className="text-xs font-semibold truncate mt-1">{task.title}</div>
        <div className="text-xs opacity-90 mt-1 font-medium">
          {formatTimeRange(task.startTime, task.duration)}
        </div>
        <div className="text-xs opacity-75 truncate mt-1">{task.description}</div>
      </div>

      {/* Bottom Resize Handle */}
      <div
        className="absolute bottom-0 left-0 right-0 h-3 cursor-ns-resize hover:bg-white/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20"
        onMouseDown={(e) => handleResizeMouseDown(e, 'bottom')}
        onClick={(e) => {
          e.stopPropagation()
          e.preventDefault()
        }}
        draggable={false}
      >
        <div className="w-8 h-0.5 bg-white rounded"></div>
      </div>
    </div>
  )
}