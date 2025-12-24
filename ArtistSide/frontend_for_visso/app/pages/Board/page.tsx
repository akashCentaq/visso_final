"use client";

import * as React from "react";
import { TaskSidebar } from "@/components/TaskSidebar";
import TrelloBoard from "@/components/Board/trello-board";
import { TrelloDragPreview } from "@/components/TrelloDragPreview";
import { useGetOrdersQuery } from "@/redux/apis/orderApi";
import { useSocket } from "@/app/contexts/SocketContext";

interface Task {
  id: string;
  title: string;
  description: string;
  duration: number;
  color: string;
}

// Array of available colors for random selection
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

// Function to get a random color
const getRandomColor = () => {
  return TASK_COLORS[Math.floor(Math.random() * TASK_COLORS.length)];
};

// Function to calculate duration from startTime and endTime
const calculateDuration = (startTime?: string | null, endTime?: string | null): number => {
  if (!startTime || !endTime) return 0;
  
  try {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const durationInMinutes = Math.floor((end.getTime() - start.getTime()) / (1000 * 60));
    return durationInMinutes > 0 ? durationInMinutes : 0;
  } catch (error) {
    return 0;
  }
};

export default function TrelloBoardPage() {
  const { socket, isConnected } = useSocket();
  
  // Fetch orders from API
  const { data: orders, isLoading, error, refetch } = useGetOrdersQuery();

  const [draggedTask, setDraggedTask] = React.useState<Task | null>(null);
  const [dragPosition, setDragPosition] = React.useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = React.useState(false);

  // Real-time updates via Socket.IO
  React.useEffect(() => {
    if (!socket || !isConnected) return;

    console.log('🔌 Setting up real-time listeners for board');

    const handleOrderCreated = (data: any) => {
      console.log('📦 Order created:', data.order);
      refetch();
    };

    const handleOrderUpdated = (data: any) => {
      console.log('📦 Order updated:', data.order);
      refetch();
    };

    const handleOrderStatusChanged = (data: any) => {
      console.log(`📦 Order status: ${data.oldStatus} → ${data.newStatus}`);
      refetch();
    };

    socket.on('order:created', handleOrderCreated);
    socket.on('order:updated', handleOrderUpdated);
    socket.on('order:status-changed', handleOrderStatusChanged);

    return () => {
      socket.off('order:created', handleOrderCreated);
      socket.off('order:updated', handleOrderUpdated);
      socket.off('order:status-changed', handleOrderStatusChanged);
    };
  }, [socket, isConnected, refetch]);

  // Transform orders into tasks with random colors
  const tasks = React.useMemo<Task[]>(() => {
    if (!orders) return [];
    
    return orders.map((order) => ({
      id: order.id,
      title: order.title,
      description: order.description || "",
      duration: calculateDuration(order.startTime, order.endTime) || 
                calculateDuration(order.scheduledStartTime, order.scheduledEndTime) || 
                0,
      color: getRandomColor(),
    }));
  }, [orders]);

  const handleDragStart = (task: Task) => {
    setDraggedTask(task);
    setIsDragging(true);
  };

  const handleAddTask = () => {
    console.log("Add task clicked");
    // You can implement create order modal here
  };

  const handleTaskDrop = (droppedTask: any, listId: string) => {
    console.log("Task dropped:", droppedTask, "to list:", listId);
    setIsDragging(false);
    setDraggedTask(null);
    
    // Here you can call the updateOrder mutation to update the order status
    // based on the listId (which might represent different statuses)
  };

  // Track mouse movement during drag
  React.useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      if (isDragging) {
        setDragPosition({ x: e.clientX, y: e.clientY });
      }
    };

    const handleDragEnd = () => {
      setIsDragging(false);
      setDraggedTask(null);
    };

    if (isDragging) {
      document.addEventListener("dragover", handleDragOver);
      document.addEventListener("dragend", handleDragEnd);
      document.addEventListener("drop", handleDragEnd);
    }

    return () => {
      document.removeEventListener("dragover", handleDragOver);
      document.removeEventListener("dragend", handleDragEnd);
      document.removeEventListener("drop", handleDragEnd);
    };
  }, [isDragging]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-500 border-r-transparent"></div>
          <p className="text-gray-600">Loading orders...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="rounded-lg bg-red-50 p-6 text-center">
          <svg
            className="mx-auto mb-4 h-12 w-12 text-red-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h3 className="mb-2 text-lg font-semibold text-red-800">
            Failed to Load Orders
          </h3>
          <p className="text-red-600">
            There was an error loading the orders. Please try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <TaskSidebar
        tasks={tasks}
        onDragStart={handleDragStart}
        onAddTask={handleAddTask}
        hideDefaultDragImage={true}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <TrelloBoard
          onTaskDrop={handleTaskDrop}
          externalDraggedTask={draggedTask}
        />
      </div>

      {/* Drag Preview Component */}
      {isDragging && (
        <TrelloDragPreview task={draggedTask} position={dragPosition} />
      )}
    </div>
  );
}