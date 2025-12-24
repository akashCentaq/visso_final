// index.ts (your main page component)
"use client"

import { TaskSidebar } from '../../../components/TaskSidebar'
import { CalendarGrid } from '../../../components/CalendarGrid'
import { useCalendarState } from '../../../hooks/useCalendarState'

export default function TaskCalendarPage() {
  const {
    tasks,
    scheduledTasks,
    dragState,
    resizeState,
    currentWeekStart,
    handleDragStart,
    handleScheduledDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
    removeScheduledTask,
    handleResizeStart,
    handleResize,
    handleResizeEnd,
    goToPreviousWeek,
    goToNextWeek,
    goToToday,
  } = useCalendarState()

  const handleAddTask = () => {
    console.log('Add task clicked')
  }

  return (
    <div 
      className="flex h-screen bg-gray-50"
      onDragEnd={handleDragEnd}
    >
      <TaskSidebar 
        tasks={tasks} 
        onDragStart={handleDragStart}
        onAddTask={handleAddTask}
      />
      
      <CalendarGrid
        scheduledTasks={scheduledTasks}
        currentWeekStart={currentWeekStart}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onScheduledDragStart={handleScheduledDragStart}
        onRemoveScheduledTask={removeScheduledTask}
        onResizeStart={handleResizeStart}
        onResize={handleResize}
        onResizeEnd={handleResizeEnd}
        onPreviousWeek={goToPreviousWeek}
        onNextWeek={goToNextWeek}
        onToday={goToToday}
        dragState={dragState}
        resizeState={resizeState}
      />
    </div>
  )
}