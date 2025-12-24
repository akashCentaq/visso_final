"use client";

import * as React from "react";
import { TaskSidebar } from "@/components/TaskSidebar";
import TrelloBoard from "@/components/Board/trello-board";
import { TrelloDragPreview } from "@/components/TrelloDragPreview";
import { CalendarGrid } from "@/components/CalendarGrid";
import { useCalendarState } from "@/hooks/useCalendarState";
import { useSidebar } from "@/app/contexts/SidebarContext";
import { useSocket } from "@/app/contexts/SocketContext";
import { FloatingNavigation } from "@/components/FloatingNavigation";
import { ChevronRight } from "lucide-react";
import { ViewType } from "@/constants/tabConfig";
import { 
  useGetOrdersQuery,
  useGetArtistOrdersQuery,
  useGetClientOrdersQuery 
} from "@/redux/apis/orderApi";
import { useGetUserListsQuery } from "@/redux/apis/listApi";

interface Task {
  id: string;
  title: string;
  description: string;
  duration: number;
  color: string;
}

export default function UnifiedPlannerPage() {
  const { isSidebarVisible, setSidebarVisible } = useSidebar();
  const { socket, isConnected, joinUserRoom } = useSocket();
  
  const [user, setUser] = React.useState<any>(null);

  React.useEffect(() => {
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

  // Fetch orders based on role
  const { 
    data: adminOrdersResponse, 
    isLoading: adminLoading, 
    error: adminError,
    refetch: refetchAdminOrders
  } = useGetOrdersQuery(undefined, {
    skip: userRole !== 'ADMIN'
  });

  const { 
    data: artistOrdersResponse, 
    isLoading: artistLoading, 
    error: artistError,
    refetch: refetchArtistOrders
  } = useGetArtistOrdersQuery(userId || '', {
    skip: userRole !== 'ARTIST' || !userId
  });

  const { 
    data: clientOrdersResponse, 
    isLoading: clientLoading, 
    error: clientError,
    refetch: refetchClientOrders
  } = useGetClientOrdersQuery(userId || '', {
    skip: userRole !== 'CLIENT' || !userId
  });

  // Real-time updates via Socket.IO
  React.useEffect(() => {
    if (!socket || !isConnected || !userId) return;

    console.log('🔌 Setting up real-time listeners for orders');

    // Join user-specific room
    joinUserRoom(userId);

    // Refetch orders when any order is created or updated
    const handleOrderCreated = (data: any) => {
      console.log('📦 Order created:', data.order);
      // Refetch based on role
      if (userRole === 'ADMIN') {
        refetchAdminOrders();
      } else if (userRole === 'ARTIST') {
        refetchArtistOrders();
      } else if (userRole === 'CLIENT') {
        refetchClientOrders();
      }
    };

    const handleOrderUpdated = (data: any) => {
      console.log('📦 Order updated:', data.order);
      // Refetch based on role
      if (userRole === 'ADMIN') {
        refetchAdminOrders();
      } else if (userRole === 'ARTIST') {
        refetchArtistOrders();
      } else if (userRole === 'CLIENT') {
        refetchClientOrders();
      }
    };

    const handleOrderStatusChanged = (data: any) => {
      console.log(`📦 Order status: ${data.oldStatus} → ${data.newStatus}`);
      // Refetch based on role
      if (userRole === 'ADMIN') {
        refetchAdminOrders();
      } else if (userRole === 'ARTIST') {
        refetchArtistOrders();
      } else if (userRole === 'CLIENT') {
        refetchClientOrders();
      }
    };

    // Attach event listeners
    socket.on('order:created', handleOrderCreated);
    socket.on('order:updated', handleOrderUpdated);
    socket.on('order:status-changed', handleOrderStatusChanged);

    return () => {
      socket.off('order:created', handleOrderCreated);
      socket.off('order:updated', handleOrderUpdated);
      socket.off('order:status-changed', handleOrderStatusChanged);
    };
  }, [socket, isConnected, userId, userRole, joinUserRoom, refetchAdminOrders, refetchArtistOrders, refetchClientOrders]);

  // Extract orders array from response objects
  const adminOrders = adminOrdersResponse?.orders;
  const artistOrders = artistOrdersResponse?.orders;
  const clientOrders = clientOrdersResponse?.orders;

  const orders = userRole === 'ADMIN' 
    ? adminOrders 
    : userRole === 'ARTIST' 
    ? artistOrders 
    : clientOrders;

  const isLoading = adminLoading || artistLoading || clientLoading;
  const error = adminError || artistError || clientError;

  // Fetch user lists
  const {
      data: userListsResponse,
      isLoading: listsLoading,
      error: listsError,
    } = useGetUserListsQuery(userId || "", {
      skip: !userId,
    });
  
  const userLists = userListsResponse?.lists;
  
  const [currentView, setCurrentView] = React.useState<ViewType>("calendar");
  
  const isCalendarView = currentView === "calendar";
  const isBoardView = currentView === "board";

  const [draggedTask, setDraggedTask] = React.useState<Task | null>(null);
  const [dragPosition, setDragPosition] = React.useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = React.useState(false);

  const {
    scheduledTasks,
    dragState,
    resizeState,
    currentWeekStart,
    handleDragStart: calendarDragStart,
    handleScheduledDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd: calendarDragEnd,
    removeScheduledTask,
    handleResizeStart,
    handleResize,
    handleResizeEnd,
    goToPreviousWeek,
    goToNextWeek,
    goToToday,
  } = useCalendarState();

  const handleBoardDragStart = (task: Task) => {
    setDraggedTask(task);
    setIsDragging(true);
  };

  const handleTaskDrop = (droppedTask: any, listId: string) => {
    console.log("Task dropped:", droppedTask, "to list:", listId);
    setIsDragging(false);
    setDraggedTask(null);
  };

  const handleBoardDragEnd = () => {
    setIsDragging(false);
    setDraggedTask(null);
  };

  const handleAddTask = () => {
    console.log("Add task clicked");
  };

  const onDragStart = (task: Task) => {
    if (isBoardView) {
      handleBoardDragStart(task);
    } else if (isCalendarView) {
      calendarDragStart(task);
    }
  };

  const handleViewChange = (view: ViewType) => {
    setCurrentView(view);
  };

  const handleToggleSidebar = () => {
    setSidebarVisible(true);
  };

  React.useEffect(() => {
    if (!isBoardView) return;

    const handleDragOver = (e: DragEvent) => {
      if (isDragging) {
        setDragPosition({ x: e.clientX, y: e.clientY });
      }
    };

    if (isDragging) {
      document.addEventListener("dragover", handleDragOver);
      document.addEventListener("dragend", handleBoardDragEnd);
      document.addEventListener("drop", handleBoardDragEnd);
    }

    return () => {
      document.removeEventListener("dragover", handleDragOver);
      document.removeEventListener("dragend", handleBoardDragEnd);
      document.removeEventListener("drop", handleBoardDragEnd);
    };
  }, [isDragging, isBoardView]);

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-gray-600">Please log in to continue</p>
        </div>
      </div>
    );
  }

  // Loading is now handled within TaskSidebar and TrelloBoard components
  // Only show main loading for critical data
  if (isLoading && !orders) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-500 border-r-transparent"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="rounded-lg bg-red-50 p-6 text-center max-w-md">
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
            Failed to Load Data
          </h3>
          <p className="text-red-600">
            There was an error loading the data. Please check your backend connection.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="flex h-screen overflow-hidden bg-gray-50"
      onDragEnd={isCalendarView ? calendarDragEnd : undefined}
    >
      <div
        className={`transition-all duration-300 ease-in-out ${
          isSidebarVisible ? "w-80 opacity-100" : "w-0 opacity-0"
        } overflow-hidden`}
      >
        <div className="w-80">
          {/* TaskSidebar now handles its own data fetching */}
          <TaskSidebar
            onDragStart={onDragStart}
            onAddTask={handleAddTask}
            hideDefaultDragImage={isBoardView}
          />
        </div>
      </div>

      {!isSidebarVisible && (
        <button
          onClick={handleToggleSidebar}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 group"
          aria-label="Open sidebar"
        >
          <div className="bg-neutral-800/90 backdrop-blur-lg rounded-r-lg px-1 py-4 shadow-lg transition-all hover:bg-neutral-700/90 hover:px-2">
            <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-200 transition-colors" />
          </div>
        </button>
      )}

      <div className="flex flex-1 flex-col overflow-hidden relative">
        {isBoardView && (
          <>
            <TrelloBoard
              onTaskDrop={handleTaskDrop}
              externalDraggedTask={draggedTask}
              userLists={userLists || []}
              orders={orders || []}
            />
            {isDragging && (
              <TrelloDragPreview task={draggedTask} position={dragPosition} />
            )}
          </>
        )}

        {isCalendarView && (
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
        )}
      </div>

      <FloatingNavigation 
        currentView={currentView}
        onViewChange={handleViewChange}
      />
    </div>
  );
}