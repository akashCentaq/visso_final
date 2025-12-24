import React from 'react';
import { Clock } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description: string;
  duration: number;
  color: string;
}

interface TrelloDragPreviewProps {
  task: Task | null;
  position: { x: number; y: number };
}

export const TrelloDragPreview: React.FC<TrelloDragPreviewProps> = ({ task, position }) => {
  if (!task) return null;

  return (
    <div
      className="fixed pointer-events-none z-[9999]"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: 'translate(-50%, -50%)',
      }}
    >
      <div className="bg-white border-2 border-gray-300 rounded-lg shadow-2xl w-64 p-4 opacity-90">
        <div className="flex items-start gap-3">
          <div className={`w-1 h-full ${task.color} rounded-full shrink-0`} />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm text-gray-900 mb-1 truncate">
              {task.title}
            </h3>
            <p className="text-xs text-gray-600 mb-2 line-clamp-2">
              {task.description}
            </p>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Clock className="w-3 h-3" />
              <span>{task.duration}m</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};