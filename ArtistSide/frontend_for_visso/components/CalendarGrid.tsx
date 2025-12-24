// CalendarGrid.tsx (update the import for getTasksForSlot)
import React, { useEffect, useRef } from 'react'
import { ScheduledTask, DragState, ResizeState } from '../types'
import { DAYS, HOURS } from '../constants'
import { getTasksForSlot, formatTime, getTimeFromMousePosition, getDayFromMousePosition } from '../utils'
import { CalendarHeader } from './CalendarHeader'
import { CalendarTimeSlot } from './CalendarTimeSlot'

type CalendarGridProps = {
  scheduledTasks: ScheduledTask[]
  currentWeekStart: Date
  onDrop: (day: number, hour: number) => void
  onDragOver: (day: number, time: number) => void
  onScheduledDragStart: (task: ScheduledTask) => void
  onRemoveScheduledTask: (taskId: string) => void
  onResizeStart: (taskId: string, direction: 'top' | 'bottom', task: ScheduledTask) => void
  onResize: (day: number, time: number) => void
  onResizeEnd: () => void
  onPreviousWeek: () => void
  onNextWeek: () => void
  onToday: () => void
  dragState: DragState
  resizeState: ResizeState
}

export const CalendarGrid = ({
  scheduledTasks,
  currentWeekStart,
  onDrop,
  onDragOver,
  onScheduledDragStart,
  onRemoveScheduledTask,
  onResizeStart,
  onResize,
  onResizeEnd,
  onPreviousWeek,
  onNextWeek,
  onToday,
  dragState,
  resizeState
}: CalendarGridProps) => {
  const gridRef = useRef<HTMLDivElement>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!resizeState.isResizing) return

    const handleMouseMove = (e: MouseEvent) => {
      if (!gridRef.current) return

      const rect = gridRef.current.getBoundingClientRect()
      const time = getTimeFromMousePosition(e.clientY, rect)
      const day = getDayFromMousePosition(e.clientX, rect)

      onResize(day, time)
    }

    const handleMouseUp = () => {
      onResizeEnd()
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [resizeState.isResizing, onResize, onResizeEnd])

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="p-6 bg-white border-b border-gray-200 shrink-0">
        <h1 className="text-3xl font-bold text-gray-800">Weekly Calendar</h1>
        <p className="text-sm text-gray-600 mt-1">
          Drag tasks to schedule • Hover over task edges to resize
        </p>
      </div>

      <div className="flex-1 flex flex-col bg-white mx-6 my-4 rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="shrink-0">
          <CalendarHeader
            currentWeekStart={currentWeekStart}
            onPreviousWeek={onPreviousWeek}
            onNextWeek={onNextWeek}
            onToday={onToday}
          />
        </div>

        <div 
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto overflow-x-hidden"
          style={{ height: 'calc(100vh - 280px)' }}
        >
          <div 
            ref={gridRef}
            className="grid grid-cols-8"
          >
            {HOURS.map((hour) => (
              <React.Fragment key={hour}>
                <div
                  key={`time-${hour}`}
                  className="p-2 text-right text-xs text-gray-500 border-r border-b border-gray-200 bg-gray-50 font-medium sticky left-0"
                  style={{ minHeight: '60px' }}
                >
                  {formatTime(hour)}
                </div>

                {DAYS.map((day, dayIndex) => {
                  const tasksInSlot = getTasksForSlot(scheduledTasks, dayIndex, hour, currentWeekStart)

                  return (
                    <CalendarTimeSlot
                      key={`${day}-${hour}`}
                      dayIndex={dayIndex}
                      hour={hour}
                      tasksInSlot={tasksInSlot}
                      onDrop={onDrop}
                      onDragOver={onDragOver}
                      onScheduledDragStart={onScheduledDragStart}
                      onRemoveScheduledTask={onRemoveScheduledTask}
                      onResizeStart={onResizeStart}
                      dragState={dragState}
                      resizeState={resizeState}
                      isLastColumn={dayIndex === DAYS.length - 1}
                    />
                  )
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}