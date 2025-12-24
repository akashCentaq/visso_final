import { Task, ScheduledTask } from '../types'
import { calculateTaskHeight, formatTimeRange } from '../utils'

type DragPreviewProps = {
  task: Task | ScheduledTask
  position: { day: number; time: number }
  isVisible: boolean
}

export const DragPreview = ({ task, position, isVisible }: DragPreviewProps) => {
  if (!isVisible) return null

  const { time } = position

  return (
    <>
      {/* Time Label - Positioned above the preview */}
      <div
        className="absolute left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg z-[60] pointer-events-none whitespace-nowrap"
        style={{
          top: `${(time - Math.floor(time)) * 60 - 32}px`,
        }}
      >
        {formatTimeRange(time, task.duration)}
      </div>

      {/* Task Preview - Matches ScheduledTaskBlock appearance */}
      <div
        className={`absolute left-1 right-1 ${task.color} text-white rounded-md p-2 shadow-md opacity-80 pointer-events-none z-50 transition-all duration-75`}
        style={{
          height: calculateTaskHeight(task.duration),
          top: `${(time - Math.floor(time)) * 60 + 4}px`,
          maxWidth: 'calc(100% - 8px)',
        }}
      >
        <div className="relative z-0 select-none">
          <div className="text-xs font-semibold truncate mt-1">{task.title}</div>
          <div className="text-xs opacity-90 mt-1 font-medium">
            {formatTimeRange(time, task.duration)}
          </div>
          <div className="text-xs opacity-75 truncate mt-1">{task.description}</div>
        </div>
      </div>
    </>
  )
}