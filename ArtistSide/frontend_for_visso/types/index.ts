// types.ts (you'll need to update this file)
export type Task = {
  id: string
  title: string
  description: string
  duration: number
  color: string
}

export type ScheduledTask = Task & {
  date: string // Changed from 'day: number' to 'date: string' (YYYY-MM-DD format)
  startTime: number
}

export type DragState = {
  isDragging: boolean
  draggedTask: Task | null
  draggedScheduledTask: ScheduledTask | null
  previewPosition: { day: number; time: number } | null
}


export type ResizeState = {
  isResizing: boolean
  resizingTaskId: string | null
  resizeDirection: 'top' | 'bottom' | null
  originalTask: ScheduledTask | null
  previewTask?: ScheduledTask
}

export interface BoardCard {
  id: string
  title: string
  description?: string
  duration?: number
  color?: string
  sourceTaskId?: string // Reference to original task from sidebar
}

export interface BoardList {
  id: string
  title: string
  cards: BoardCard[]
}

export interface Order {
  id: string;
  orderNumber: string; // Maps to backend 'title'
  customerName: string; // Derived from backend client.name
  amount: number; // Not in backend - consider adding or using a default
  priority?: 'high' | 'medium' | 'low'; // Derived from backend 'tag'
  createdDate: string; // Maps to backend createdAt
  status: 'pending' | 'ongoing' | 'complete' | 'uploaded'; // Maps to backend OrderStatus enum
  isVerified?: boolean; // Additional field
  stageStatus: 'NOT_YET_STARTED' | 'STARTED' | 'COMPLETED' | 'PAUSE'; // Stage-specific status
  organization?: string; // Maps to backend organisationId
  stage?: string; // Maps to backend currentStageId
  assignedArtist?: string; // Maps to backend artistId
  workflowId?: string;
  // Additional backend fields
  title?: string;
  description?: string;
  tag?: string;
  scheduled?: boolean;
  scheduledStartTime?: string | null;
  scheduledEndTime?: string | null;
}

export interface Stage {
  id: string;
  name: string;
  color: string;
  description?: string;
  createdAt?: string; 
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  stages: string[]; // Array of stage IDs in order
  isActive?: boolean;
}

export interface Artist {
  id: string;
  name: string;
  specialty?: string;
  email?: string;
}

export interface Organization {
  id: string;
  name: string;
}

export interface Filters {
  artists: string[];
  organizations: string[];
  statuses: string[];
}

export interface ColorOption {
  value: string;
  label: string;
  class: string;
}

// Available color options for stages
export const COLOR_OPTIONS: ColorOption[] = [
  { value: 'blue', label: 'Blue', class: 'bg-blue-500' },
  { value: 'green', label: 'Green', class: 'bg-green-500' },
  { value: 'yellow', label: 'Yellow', class: 'bg-yellow-500' },
  { value: 'red', label: 'Red', class: 'bg-red-500' },
  { value: 'purple', label: 'Purple', class: 'bg-purple-500' },
  { value: 'pink', label: 'Pink', class: 'bg-pink-500' },
  { value: 'indigo', label: 'Indigo', class: 'bg-indigo-500' },
  { value: 'gray', label: 'Gray', class: 'bg-gray-500' },
];

// Backend to Frontend type mappings
export type BackendOrderStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'UPLOADED';
export type FrontendOrderStatus = 'pending' | 'ongoing' | 'complete' | 'uploaded';

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'CLIENT' | 'ARTIST';
