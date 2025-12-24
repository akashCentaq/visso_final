// useCalendarState.ts
import { useState, useEffect, useMemo } from 'react'
import { Task, ScheduledTask, DragState, ResizeState } from '../types'
import { snapToGrid } from '../utils'
import { 
  useGetOrdersQuery,
  useGetArtistOrdersQuery,
  useGetClientOrdersQuery,
  useScheduleOrderMutation 
} from '@/redux/apis/orderApi'

const TASK_COLORS = [
  "bg-blue-500",
  "bg-green-500",
  "bg-purple-500",
  "bg-orange-500",
  "bg-pink-500",
  "bg-red-500",
  "bg-yellow-500",
  "bg-indigo-500",
  "bg-teal-500",
  "bg-cyan-500",
];

// Get consistent color based on task ID (hash function)
const getColorFromId = (id: string): string => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % TASK_COLORS.length;
  return TASK_COLORS[index];
};

const calculateDuration = (startTime?: string | null, endTime?: string | null): number => {
  if (!startTime || !endTime) return 60; // Default 1 hour
  
  try {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const durationInMinutes = Math.floor((end.getTime() - start.getTime()) / (1000 * 60));
    return durationInMinutes > 0 ? durationInMinutes : 60;
  } catch (error) {
    return 60;
  }
};

// Helper to get time (hour decimal) from ISO string - USE LOCAL TIME
const getTimeFromISO = (isoString: string): number => {
  const date = new Date(isoString);
  const hours = date.getHours(); // Gets local hours
  const minutes = date.getMinutes(); // Gets local minutes
  return hours + minutes / 60;
};

// Helper to get date string from ISO string - USE LOCAL TIME
const getDateFromISO = (isoString: string): string => {
  const date = new Date(isoString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper to create ISO string from date and time - USE LOCAL TIME
const createISOString = (dateString: string, timeDecimal: number): string => {
  // Parse the date string (YYYY-MM-DD)
  const [year, month, day] = dateString.split('-').map(Number);
  
  // Calculate hours and minutes from decimal
  const hours = Math.floor(timeDecimal);
  const minutes = Math.round((timeDecimal - hours) * 60);
  
  // Create date in LOCAL timezone (not UTC)
  const date = new Date(year, month - 1, day, hours, minutes, 0, 0);
  
  // Return ISO string (will be in local timezone format)
  return date.toISOString();
};

export const useCalendarState = () => {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          setUser(JSON.parse(userStr));
        } catch (error) {
          console.error("Error parsing user from localStorage:", error);
        }
      }
    }
  }, []);

  const userId = user?.id;
  const userRole = user?.role;

  // Fetch orders based on user role
  const { 
    data: adminOrdersResponse, 
    isLoading: adminLoading 
  } = useGetOrdersQuery(undefined, {
    skip: userRole !== 'ADMIN'
  });

  const { 
    data: artistOrdersResponse, 
    isLoading: artistLoading 
  } = useGetArtistOrdersQuery(userId || '', {
    skip: userRole !== 'ARTIST' || !userId
  });

  const { 
    data: clientOrdersResponse, 
    isLoading: clientLoading 
  } = useGetClientOrdersQuery(userId || '', {
    skip: userRole !== 'CLIENT' || !userId
  });

  // Extract orders array from response objects
  const adminOrders = adminOrdersResponse?.orders;
  const artistOrders = artistOrdersResponse?.orders;
  const clientOrders = clientOrdersResponse?.orders;

  const orders = userRole === 'ADMIN' 
    ? adminOrders 
    : userRole === 'ARTIST' 
    ? artistOrders 
    : clientOrders;

  const [scheduleOrder] = useScheduleOrderMutation();

  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() => {
    const today = new Date()
    const dayOfWeek = today.getDay()
    const monday = new Date(today)
    monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1))
    monday.setHours(0, 0, 0, 0)
    return monday
  })

  // Convert API orders to scheduled tasks
  const scheduledTasks = useMemo<ScheduledTask[]>(() => {
    if (!orders || !Array.isArray(orders)) return [];
    
    return orders
      .filter(order => order.scheduled && order.scheduledStartTime && order.scheduledEndTime)
      .map((order) => ({
        id: order.id,
        title: order.title,
        description: order.description || "",
        duration: calculateDuration(order.scheduledStartTime, order.scheduledEndTime),
        color: getColorFromId(order.id), // ← Consistent color based on ID
        date: getDateFromISO(order.scheduledStartTime!),
        startTime: getTimeFromISO(order.scheduledStartTime!),
      }));
  }, [orders]);

  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    draggedTask: null,
    draggedScheduledTask: null,
    previewPosition: null,
  })

  const [resizeState, setResizeState] = useState<ResizeState>({
    isResizing: false,
    resizingTaskId: null,
    resizeDirection: null,
    originalTask: null,
  })

  const [originalPosition, setOriginalPosition] = useState<{ date: string; startTime: number } | null>(null)

  const getDateFromDayIndex = (dayIndex: number): string => {
    const date = new Date(currentWeekStart)
    date.setDate(currentWeekStart.getDate() + dayIndex)
    return date.toISOString().split('T')[0]
  }

  const goToPreviousWeek = () => {
    setCurrentWeekStart(prev => {
      const newDate = new Date(prev)
      newDate.setDate(newDate.getDate() - 7)
      return newDate
    })
  }

  const goToNextWeek = () => {
    setCurrentWeekStart(prev => {
      const newDate = new Date(prev)
      newDate.setDate(newDate.getDate() + 7)
      return newDate
    })
  }

  const goToToday = () => {
    const today = new Date()
    const dayOfWeek = today.getDay()
    const monday = new Date(today)
    monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1))
    monday.setHours(0, 0, 0, 0)
    setCurrentWeekStart(monday)
  }

  const handleDragStart = (task: Task) => {
    console.log('🆕 Starting drag - NEW task from sidebar:', task.title)
    setDragState({
      isDragging: true,
      draggedTask: task,
      draggedScheduledTask: null,
      previewPosition: null,
    })
    setOriginalPosition(null)
  }

  const handleScheduledDragStart = (task: ScheduledTask) => {
    console.log('📋 Starting drag - SCHEDULED task:', task.title, 'at', task.date, task.startTime)
    
    setOriginalPosition({
      date: task.date,
      startTime: task.startTime,
    })
    
    setDragState({
      isDragging: true,
      draggedTask: null,
      draggedScheduledTask: task,
      previewPosition: null,
    })
  }

  const handleDragOver = (day: number, time: number) => {
    if (!dragState.isDragging) return
    
    const snappedTime = snapToGrid(time)
    setDragState(prev => ({
      ...prev,
      previewPosition: { day, time: snappedTime },
    }))
  }

  const handleDrop = async (day: number, time: number) => {
    console.log('⬇️ Drop event at day:', day, 'time:', time)
    
    if (!dragState.isDragging) {
      console.log('⚠️ Not dragging, ignoring drop')
      return
    }
    
    const snappedTime = snapToGrid(time)
    const validTime = Math.max(0, Math.min(23.75, snappedTime))
    const targetDate = getDateFromDayIndex(day)
    
    try {
      if (dragState.draggedTask) {
        // New task from sidebar - schedule it
        console.log('✅ Scheduling NEW task:', dragState.draggedTask.title, 'on date:', targetDate)
        
        const startISO = createISOString(targetDate, validTime);
        const endISO = createISOString(targetDate, validTime + (dragState.draggedTask.duration / 60));
        
        await scheduleOrder({
          id: dragState.draggedTask.id,
          data: {
            scheduledStartTime: startISO,
            scheduledEndTime: endISO,
          }
        }).unwrap();
        
        console.log('✅ Task scheduled successfully');
        
      } else if (dragState.draggedScheduledTask) {
        // Moving existing scheduled task
        console.log('✅ Moving SCHEDULED task:', dragState.draggedScheduledTask.title, 'to', targetDate, validTime)
        
        const startISO = createISOString(targetDate, validTime);
        const endISO = createISOString(targetDate, validTime + (dragState.draggedScheduledTask.duration / 60));
        
        await scheduleOrder({
          id: dragState.draggedScheduledTask.id,
          data: {
            scheduledStartTime: startISO,
            scheduledEndTime: endISO,
          }
        }).unwrap();
        
        console.log('✅ Task moved successfully');
      }
    } catch (error) {
      console.error('❌ Error scheduling/moving task:', error);
      // Optionally show error to user
    }

    setDragState({
      isDragging: false,
      draggedTask: null,
      draggedScheduledTask: null,
      previewPosition: null,
    })
    setOriginalPosition(null)
  }

  const handleDragEnd = () => {
    console.log('🔚 Drag ended')
    
    setDragState({
      isDragging: false,
      draggedTask: null,
      draggedScheduledTask: null,
      previewPosition: null,
    })
    setOriginalPosition(null)
  }

  const removeScheduledTask = async (taskId: string) => {
    console.log('🗑️ Removing task:', taskId)
    
    try {
      // Unschedule the task by setting scheduled to false
      // We need to call the schedule endpoint with null values or update the order
      // For now, we'll just update to remove the schedule
      await scheduleOrder({
        id: taskId,
        data: {
          scheduledStartTime: '',
          scheduledEndTime: '',
        }
      }).unwrap();
      
      console.log('✅ Task unscheduled successfully');
    } catch (error) {
      console.error('❌ Error unscheduling task:', error);
    }
  }

  const handleResizeStart = (taskId: string, direction: 'top' | 'bottom', task: ScheduledTask) => {
    console.log('🔧 Resize start:', direction, task.title)
    setResizeState({
      isResizing: true,
      resizingTaskId: taskId,
      resizeDirection: direction,
      originalTask: { ...task },
    })
  }

  const handleResize = (day: number, time: number) => {
    if (!resizeState.isResizing || !resizeState.originalTask || !resizeState.resizingTaskId) return

    const snappedTime = snapToGrid(time)
    const original = resizeState.originalTask

    // We'll update the preview optimistically, but won't save to API until handleResizeEnd
    setResizeState(prev => {
      if (!prev.originalTask) return prev;
      
      let newTask = { ...prev.originalTask };
      
      if (prev.resizeDirection === 'top') {
        const originalEnd = original.startTime + original.duration / 60;
        const newStartTime = Math.max(0, Math.min(snappedTime, originalEnd - 0.25));
        const newDuration = (originalEnd - newStartTime) * 60;
        
        newTask = {
          ...newTask,
          startTime: newStartTime,
          duration: Math.max(15, Math.round(newDuration)),
        };
      } else {
        const newEndTime = Math.max(snappedTime, original.startTime + 0.25);
        const clampedEndTime = Math.min(newEndTime, 24);
        const newDuration = (clampedEndTime - original.startTime) * 60;
        
        newTask = {
          ...newTask,
          duration: Math.max(15, Math.round(newDuration)),
        };
      }
      
      return {
        ...prev,
        previewTask: newTask,
      };
    });
  }

  const handleResizeEnd = async () => {
    console.log('🔧 Resize end')
    
    if (!resizeState.resizingTaskId || !resizeState.previewTask) {
      setResizeState({
        isResizing: false,
        resizingTaskId: null,
        resizeDirection: null,
        originalTask: null,
      });
      return;
    }

    const task = resizeState.previewTask;
    
    try {
      // Calculate new start and end times
      const startISO = createISOString(task.date, task.startTime);
      const endISO = createISOString(task.date, task.startTime + (task.duration / 60));
      
      await scheduleOrder({
        id: task.id,
        data: {
          scheduledStartTime: startISO,
          scheduledEndTime: endISO,
        }
      }).unwrap();
      
      console.log('✅ Task resized successfully');
    } catch (error) {
      console.error('❌ Error resizing task:', error);
    }
    
    setResizeState({
      isResizing: false,
      resizingTaskId: null,
      resizeDirection: null,
      originalTask: null,
    });
  }

  return {
    scheduledTasks,
    dragState,
    resizeState,
    currentWeekStart,
    isLoading: adminLoading || artistLoading || clientLoading,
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
  }
}