import { ScheduledTask, DragState, ResizeState } from '../types'
import { ScheduledTaskBlock } from './ScheduledTaskBlock'
import { DragPreview } from './DragPreview'
import { isFirstSlotOfTask } from '../utils'

type CalendarTimeSlotProps = {
  dayIndex: number
  hour: number
  tasksInSlot: ScheduledTask[]
  onDrop: (day: number, hour: number) => void
  onDragOver: (day: number, time: number) => void
  onScheduledDragStart: (task: ScheduledTask) => void
  onRemoveScheduledTask: (taskId: string) => void
  onResizeStart: (taskId: string, direction: 'top' | 'bottom', task: ScheduledTask) => void
  dragState: DragState
  resizeState: ResizeState
  isLastColumn?: boolean
}

export const CalendarTimeSlot = ({
  dayIndex,
  hour,
  tasksInSlot,
  onDrop,
  onDragOver,
  onScheduledDragStart,
  onRemoveScheduledTask,
  onResizeStart,
  dragState,
  resizeState,
  isLastColumn = false
}: CalendarTimeSlotProps) => {
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    const rect = e.currentTarget.getBoundingClientRect()
    const relativeY = e.clientY - rect.top
    const minuteFraction = relativeY / rect.height
    const time = hour + minuteFraction
    
    onDragOver(dayIndex, time)
  }

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    const rect = e.currentTarget.getBoundingClientRect()
    const relativeY = e.clientY - rect.top
    const minuteFraction = relativeY / rect.height
    const time = hour + minuteFraction
    
    onDrop(dayIndex, time)
  }

  const showPreview = dragState.isDragging &&
    dragState.previewPosition &&
    dragState.previewPosition.day === dayIndex &&
    Math.floor(dragState.previewPosition.time) === hour

  const previewTask = dragState.draggedTask || dragState.draggedScheduledTask

  const draggedTaskId = dragState.draggedScheduledTask?.id || null

  return (
    <div
      className={`relative border-r border-b border-gray-200 min-h-[60px] hover:bg-blue-50/50 transition-colors ${
        isLastColumn ? 'last:border-r-0' : ''
      } ${showPreview ? 'bg-blue-50' : ''}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
    >
      {showPreview && previewTask && (
        <DragPreview
          task={previewTask}
          position={dragState.previewPosition!}
          isVisible={true}
        />
      )}

      {tasksInSlot.map((task) => {
        const isBeingDragged = !!(draggedTaskId && task.id === draggedTaskId)
        const isBeingResized = resizeState.resizingTaskId === task.id
        
        // Use preview task if this task is being resized
        const displayTask = isBeingResized && resizeState.previewTask 
          ? resizeState.previewTask 
          : task

        if (isFirstSlotOfTask(displayTask, hour)) {
          return (
            <ScheduledTaskBlock
              key={task.id}
              task={displayTask}
              onDragStart={onScheduledDragStart}
              onRemove={onRemoveScheduledTask}
              onResizeStart={onResizeStart}
              isResizing={isBeingResized}
              isDragging={isBeingDragged}
            />
          )
        }
        return null
      })}
    </div>
  )
}