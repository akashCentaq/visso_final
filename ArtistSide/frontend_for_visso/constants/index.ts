export const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
] as const

export const HOURS = Array.from({ length: 24 }, (_, i) => i)

export const TASK_COLORS = [
  'bg-blue-500',
  'bg-green-500',
  'bg-purple-500',
  'bg-orange-500',
  'bg-pink-500',
  'bg-cyan-500',
  'bg-red-500',
  'bg-yellow-500',
  'bg-indigo-500',
  'bg-teal-500',
] as const

export const TIME_SLOT_HEIGHT = 60 // in pixels
export const GRID_SNAP_MINUTES = 15 // Snap to 15-minute intervals