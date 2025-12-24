"use client";

import * as React from "react";
import {
  CalendarDays,
  LayoutDashboard,
  Menu,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";

interface Task {
  id: string;
  title: string;
  description: string;
  duration: string;
}

interface SidebarProps {
  isOpen?: boolean;
  onToggle?: () => void;
}

const unscheduledTasks: Task[] = [
  {
    id: "1",
    title: "Team Meeting",
    description: "Weekly sync",
    duration: "60m",
  },
  {
    id: "2",
    title: "Code Review",
    description: "Review PRs",
    duration: "30m",
  },
  {
    id: "3",
    title: "Design Sprint",
    description: "UI/UX session",
    duration: "120m",
  },
  {
    id: "4",
    title: "Client Call",
    description: "Project requirements",
    duration: "45m",
  },
  {
    id: "5",
    title: "Documentation",
    description: "Update API docs",
    duration: "90m",
  },
];

export default function TrelloSidebar({ isOpen = true, onToggle }: SidebarProps) {
  return (
    <div
      className={`flex h-full flex-col border-r border-gray-200 bg-white transition-all duration-300 ${
        isOpen ? "w-64" : "w-0 overflow-hidden"
      }`}
    >
      {/* Sidebar Header */}
      <div className="flex items-center justify-between border-b border-gray-200 p-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-gray-700" />
          <h2 className="font-semibold text-gray-900">Unscheduled Task Pool</h2>
        </div>
      </div>

      <div className="p-4">
        <p className="text-sm text-gray-600 mb-4">Drag tasks to calendar</p>
        
        <Button 
          variant="outline" 
          className="w-full justify-start border-gray-300 mb-4"
        >
          <Clock className="mr-2 h-4 w-4" />
          Add New Task
        </Button>
      </div>

      {/* Task List */}
      <ScrollArea className="flex-1 px-4">
        <div className="space-y-3 pb-4">
          {unscheduledTasks.map((task) => (
            <Card
              key={task.id}
              className="cursor-move border border-gray-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <GripVertical className="h-4 w-4 text-gray-400 shrink-0" />
                    <h3 className="font-medium text-sm text-gray-900 truncate">
                      {task.title}
                    </h3>
                  </div>
                  <p className="text-xs text-gray-600 ml-6">{task.description}</p>
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500 shrink-0">
                  <Clock className="h-3 w-3" />
                  <span>{task.duration}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </ScrollArea>

      {/* Bottom Navigation */}
      <div className="border-t border-gray-200 bg-gray-50">
        <div className="flex">
          <Button
            variant="ghost"
            className="flex-1 flex-col h-16 gap-1 rounded-none text-gray-700 hover:bg-gray-100"
          >
            <CalendarDays className="h-5 w-5" />
            <span className="text-xs">Inbox</span>
          </Button>
          <Button
            variant="ghost"
            className="flex-1 flex-col h-16 gap-1 rounded-none text-gray-700 hover:bg-gray-100"
          >
            <CalendarDays className="h-5 w-5" />
            <span className="text-xs">Planner</span>
          </Button>
          <Button
            variant="ghost"
            className="flex-1 flex-col h-16 gap-1 rounded-none bg-gray-900 text-white hover:bg-gray-800"
          >
            <LayoutDashboard className="h-5 w-5" />
            <span className="text-xs">Board</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

function GripVertical({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="9" cy="12" r="1" />
      <circle cx="9" cy="5" r="1" />
      <circle cx="9" cy="19" r="1" />
      <circle cx="15" cy="12" r="1" />
      <circle cx="15" cy="5" r="1" />
      <circle cx="15" cy="19" r="1" />
    </svg>
  );
}