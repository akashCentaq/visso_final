import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, GripVertical } from 'lucide-react'
import { Task } from '../types'

type TaskCardProps = {
  task: Task
  onDragStart: (task: Task) => void
  hideDefaultDragImage?: boolean
}

export const TaskCard = ({ task, onDragStart, hideDefaultDragImage = false }: TaskCardProps) => {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = 'copyMove'
    e.dataTransfer.setData('text/plain', task.id)
    e.dataTransfer.setData('external-task', JSON.stringify(task))
    
    // Always hide the default drag image when hideDefaultDragImage is true
    if (hideDefaultDragImage) {
      // Create a completely transparent 1x1 pixel image
      const canvas = document.createElement('canvas')
      canvas.width = 1
      canvas.height = 1
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.clearRect(0, 0, 1, 1)
      }
      e.dataTransfer.setDragImage(canvas, 0, 0)
    }
    
    onDragStart(task)
  }

  return (
    <Card
      className="cursor-move hover:shadow-md transition-all hover:scale-[1.02] border-l-4 bg-white"
      style={{ borderLeftColor: task.color }}
      draggable
      onDragStart={handleDragStart}
    >
      <div className="px-2">
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <GripVertical className="w-4 h-4 text-gray-400 shrink-0" />
            <h3 className="text-sm font-semibold text-gray-900 truncate">
              {task.title}
            </h3>
          </div>
          <Badge variant="secondary" className="text-xs px-2 py-0.5 shrink-0">
            Order Tag
          </Badge>
        </div>
        <p className="text-xs text-gray-500 pl-6 line-clamp-2">{task.description}</p>
      </div>
    </Card>
  )
}