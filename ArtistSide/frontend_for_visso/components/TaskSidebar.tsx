"use client";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar, Plus, ChevronDown, ChevronRight, Folder, Inbox } from "lucide-react";
import { Task } from "../types";
import { TaskCard } from "./TaskCard";
import { useState, useMemo, useEffect } from "react";
import { 
  useGetOrdersQuery,
  useGetArtistOrdersQuery,
  useGetClientOrdersQuery 
} from "@/redux/apis/orderApi";
import { useGetUserListsQuery } from "@/redux/apis/listApi";

type TaskSidebarProps = {
  onDragStart: (task: Task) => void;
  onAddTask?: () => void;
  hideDefaultDragImage?: boolean;
};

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

export const TaskSidebar = ({
  onDragStart,
  onAddTask,
  hideDefaultDragImage = false,
}: TaskSidebarProps) => {
  const [expandedLists, setExpandedLists] = useState<Set<string>>(new Set());
  const [showAllUnscheduled, setShowAllUnscheduled] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Get user from localStorage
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
    isLoading: adminLoading, 
    error: adminError 
  } = useGetOrdersQuery(undefined, {
    skip: userRole !== 'ADMIN'
  });

  const { 
    data: artistOrdersResponse, 
    isLoading: artistLoading, 
    error: artistError 
  } = useGetArtistOrdersQuery(userId || '', {
    skip: userRole !== 'ARTIST' || !userId
  });

  const { 
    data: clientOrdersResponse, 
    isLoading: clientLoading, 
    error: clientError 
  } = useGetClientOrdersQuery(userId || '', {
    skip: userRole !== 'CLIENT' || !userId
  });

  // Extract orders array from response objects
  const adminOrders = adminOrdersResponse?.orders;
  const artistOrders = artistOrdersResponse?.orders;
  const clientOrders = clientOrdersResponse?.orders;

  // Select the appropriate orders based on role
  const orders = userRole === 'ADMIN' 
    ? adminOrders 
    : userRole === 'ARTIST' 
    ? artistOrders 
    : clientOrders;

  const isOrdersLoading = adminLoading || artistLoading || clientLoading;
  const ordersError = adminError || artistError || clientError;

  // Fetch user lists
  const { 
    data: userListsResponse, 
    isLoading: listsLoading, 
    error: listsError 
  } = useGetUserListsQuery(userId || '', {
    skip: !userId,
  });

  // Extract lists array from response
  const userLists = userListsResponse?.lists;

  // Convert unscheduled orders to tasks
  const unscheduledTasks = useMemo<Task[]>(() => {
    if (!orders || !Array.isArray(orders)) return [];
    
    return orders
      .filter(order => !order.inList)
      .map((order) => ({
        id: order.id,
        title: order.title,
        description: order.description || "",
        duration: calculateDuration(order.startTime, order.endTime) || 
                  calculateDuration(order.scheduledStartTime, order.scheduledEndTime) || 
                  0,
        color: getColorFromId(order.id), // ← Consistent color based on ID
      }));
  }, [orders]);

  // Convert user lists with their orders to task lists
  const taskLists = useMemo(() => {
    if (!userLists || !Array.isArray(userLists)) return [];
    
    return userLists.map(list => ({
      id: list.id,
      name: list.name,
      tasks: (list.orders || []).map((order) => ({
        id: order.id,
        title: order.title,
        description: order.description || "",
        duration: calculateDuration(order.startTime, order.endTime) || 
                  calculateDuration(order.scheduledStartTime, order.scheduledEndTime) || 
                  0,
        color: getColorFromId(order.id), // ← Consistent color based on ID
      })) as Task[],
    }));
  }, [userLists]);

  const toggleList = (listId: string) => {
    setExpandedLists((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(listId)) {
        newSet.delete(listId);
      } else {
        newSet.add(listId);
      }
      return newSet;
    });
  };

  // Show only first 3 tasks unless expanded
  const PREVIEW_COUNT = 3;
  const displayedTasks = showAllUnscheduled ? unscheduledTasks : unscheduledTasks.slice(0, PREVIEW_COUNT);
  const hiddenCount = Math.max(0, unscheduledTasks.length - PREVIEW_COUNT);

  // Loading state
  if (isOrdersLoading || listsLoading) {
    return (
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-screen">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex-shrink-0">
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Inbox className="w-6 h-6" />
            Inbox
          </h1>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-500 border-r-transparent"></div>
            <p className="text-sm text-gray-600">Loading tasks...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (ordersError || listsError) {
    return (
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-screen">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex-shrink-0">
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Inbox className="w-6 h-6" />
            Inbox
          </h1>
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center">
            <svg
              className="mx-auto mb-4 h-10 w-10 text-red-500"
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
            <p className="text-sm text-red-600">Failed to load tasks</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-screen">
      {/* Main Inbox Header - Fixed */}
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex-shrink-0">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Inbox className="w-6 h-6" />
          Inbox
        </h1>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex flex-col">
          {/* Section 1: Unscheduled Tasks */}
          <div className="border-b border-gray-200">
            <div className="px-4 py-3 border-b border-gray-100 bg-white sticky top-0 z-10">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Unscheduled Tasks
                  <span className="text-xs text-gray-500 font-normal">({unscheduledTasks.length})</span>
                </h2>
                {onAddTask && (
                  <Button variant="ghost" size="sm" onClick={onAddTask} className="h-7 px-2">
                    <Plus className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>

            <div className="px-3 py-2">
              {unscheduledTasks.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-sm">
                  No unscheduled tasks
                </div>
              ) : (
                <div className="space-y-2">
                  {displayedTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onDragStart={onDragStart}
                      hideDefaultDragImage={hideDefaultDragImage}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Show More/Less Button */}
            {unscheduledTasks.length > PREVIEW_COUNT && (
              <div className="px-3 pb-3 pt-1">
                <button
                  onClick={() => setShowAllUnscheduled(!showAllUnscheduled)}
                  className="w-full py-1.5 text-xs flex justify-end pr-2 font-medium hover:bg-blue-50 rounded transition-colors"
                >
                  {showAllUnscheduled ? (
                    "Show Less"
                  ) : (
                    `+ ${hiddenCount} More Expand Tasks`
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Section 2: Task Lists */}
          <div className="flex flex-col">
            <div className="px-4 py-3 border-b border-gray-100 bg-white sticky top-0 z-10">
              <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Folder className="w-4 h-4" />
                Task Lists
                <span className="text-xs text-gray-500 font-normal">({taskLists.length})</span>
              </h2>
            </div>

            <div className="px-3 py-2">
              {taskLists.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-sm">
                  No task lists yet
                </div>
              ) : (
                <div className="space-y-2">
                  {taskLists.map((list) => {
                    const isExpanded = expandedLists.has(list.id);
                    return (
                      <div
                        key={list.id}
                        className="border border-gray-200 rounded-lg overflow-hidden bg-white"
                      >
                        {/* List Header */}
                        <button
                          onClick={() => toggleList(list.id)}
                          className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-gray-50 transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-gray-500 flex-shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-gray-500 flex-shrink-0" />
                          )}
                          <Folder
                            className={`w-4 h-4 flex-shrink-0 ${
                              isExpanded ? "text-blue-500" : "text-gray-400"
                            }`}
                          />
                          <span className="text-sm font-medium text-gray-700 flex-1 text-left truncate">
                            {list.name}
                          </span>
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full flex-shrink-0">
                            {list.tasks.length}
                          </span>
                        </button>

                        {/* Expanded Tasks */}
                        {isExpanded && (
                          <div className="border-t border-gray-100 bg-gray-50 p-2 space-y-2">
                            {list.tasks.length === 0 ? (
                              <div className="text-center py-4 text-gray-400 text-xs">
                                No tasks in this list
                              </div>
                            ) : (
                              list.tasks.map((task) => (
                                <TaskCard
                                  key={task.id}
                                  task={task}
                                  onDragStart={onDragStart}
                                  hideDefaultDragImage={hideDefaultDragImage}
                                />
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};