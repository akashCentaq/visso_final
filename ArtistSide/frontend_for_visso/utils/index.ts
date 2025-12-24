// utils.ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { ScheduledTask } from '../types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getTasksForSlot = (
  tasks: ScheduledTask[],
  dayIndex: number,
  hour: number,
  currentWeekStart: Date
): ScheduledTask[] => {
  const targetDate = new Date(currentWeekStart)
  targetDate.setDate(currentWeekStart.getDate() + dayIndex)
  const targetDateString = targetDate.toISOString().split('T')[0]

  return tasks.filter(task => {
    if (task.date !== targetDateString) return false
    
    const taskStartHour = Math.floor(task.startTime)
    const taskEndHour = Math.floor(task.startTime + task.duration / 60)
    return hour >= taskStartHour && hour <= taskEndHour
  })
}

export const snapToGrid = (time: number): number => {
  const snapMinutes = 15
  const totalMinutes = time * 60
  const snappedMinutes = Math.round(totalMinutes / snapMinutes) * snapMinutes
  return snappedMinutes / 60
}

export const calculateTaskHeight = (duration: number): string => {
  const heightPerHour = 60
  return `${(duration / 60) * heightPerHour}px`
}

export const calculateTaskTop = (startTime: number): string => {
  const heightPerHour = 60
  const hours = Math.floor(startTime)
  const minutes = (startTime - hours) * 60
  const offset = (minutes / 60) * heightPerHour
  return `${offset + 4}px`
}

export const formatTime = (hour: number): string => {
  const period = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour
  return `${displayHour}:00 ${period}`
}

export const formatTimeRange = (startTime: number, duration: number): string => {
  const endTime = startTime + duration / 60
  const formatSingleTime = (time: number) => {
    const hours = Math.floor(time)
    const minutes = Math.round((time - hours) * 60)
    const period = hours >= 12 ? 'PM' : 'AM'
    const displayHour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours
    return `${displayHour}:${minutes.toString().padStart(2, '0')} ${period}`
  }
  return `${formatSingleTime(startTime)} - ${formatSingleTime(endTime)}`
}

export const isFirstSlotOfTask = (task: ScheduledTask, hour: number): boolean => {
  return Math.floor(task.startTime) === hour
}

export const getTimeFromMousePosition = (clientY: number, gridRect: DOMRect): number => {
  const relativeY = clientY - gridRect.top
  const hourHeight = 60
  return relativeY / hourHeight
}

export const getDayFromMousePosition = (clientX: number, gridRect: DOMRect): number => {
  const relativeX = clientX - gridRect.left
  const dayWidth = gridRect.width / 8
  const timeColumnWidth = dayWidth
  const adjustedX = relativeX - timeColumnWidth
  return Math.floor(adjustedX / dayWidth)
}

export const getPriorityColor = (priority?: string): string => {
    switch (priority) {
        case 'high': 
            return 'text-red-600 bg-red-50 border-red-200';
        case 'medium': 
            return 'text-yellow-600 bg-yellow-50 border-yellow-200';
        case 'low': 
            return 'text-green-600 bg-green-50 border-green-200';
        default: 
            return 'text-gray-600 bg-gray-50 border-gray-200';
    }
};

export const getStatusColor = (status: string): string => {
    switch (status) {
        case 'complete':
            return 'text-green-700 bg-green-100 border-green-300';
        case 'ongoing':
            return 'text-blue-700 bg-blue-100 border-blue-300';
        case 'pending':
            return 'text-orange-700 bg-orange-100 border-orange-300';
        default:
            return 'text-gray-700 bg-gray-100 border-gray-300';
    }
};

export const getStageStatysColor = (stageStatus: string): string => {
    switch (stageStatus) {
        case 'COMPLETED':
            return 'text-green-700 bg-green-100 border-green-300';
        case 'STARTED':
            return 'text-blue-700 bg-blue-100 border-blue-300';
        case 'NOT_YET_STARTED':
            return 'text-orange-700 bg-orange-100 border-orange-300';
        default:
            return 'text-gray-700 bg-gray-100 border-gray-300';
    }
}

export const getStatusLabel = (status: string): string => {
    switch (status) {
        case 'complete':
            return 'Complete';
        case 'ongoing':
            return 'Ongoing';
        case 'pending':
            return 'Pending';
        default:
            return status;
    }
};

export const getStageStatusLabel = (stageStatus: string): string => {
    switch (stageStatus) {
        case 'COMPLETED':
            return 'Completed';
        case 'STARTED':
            return 'Started';
        case 'NOT_YET_STARTED':
            return 'Not Yet Started';
        default:
            return stageStatus;
    }
}

export const getStageColorClasses = (color: string): string => {
    const colorMap: { [key: string]: string } = {
        blue: 'from-blue-500 to-blue-600',
        green: 'from-green-500 to-green-600',
        yellow: 'from-yellow-500 to-yellow-600',
        red: 'from-red-500 to-red-600',
        purple: 'from-purple-500 to-purple-600',
        pink: 'from-pink-500 to-pink-600',
        indigo: 'from-indigo-500 to-indigo-600',
        gray: 'from-gray-500 to-gray-600',
    };
    return colorMap[color] || colorMap.blue;
};

export const getStageColorBg = (color: string): string => {
    const colorMap: { [key: string]: string } = {
        blue: 'bg-blue-50 text-blue-700',
        green: 'bg-green-50 text-green-700',
        yellow: 'bg-yellow-50 text-yellow-700',
        red: 'bg-red-50 text-red-700',
        purple: 'bg-purple-50 text-purple-700',
        pink: 'bg-pink-50 text-pink-700',
        indigo: 'bg-indigo-50 text-indigo-700',
        gray: 'bg-gray-50 text-gray-700',
    };
    return colorMap[color] || colorMap.blue;
};

/**
 * Format date to readable string
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Format date and time to readable string
 */
export const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Get initials from name
 */
export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

/**
 * Truncate text to specified length
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};
