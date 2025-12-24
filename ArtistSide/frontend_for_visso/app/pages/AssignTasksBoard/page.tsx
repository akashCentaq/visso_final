'use client';

import React, { useState } from 'react';

interface Task {
    id: string;
    name: string;
    assignedTo?: string;
    priority?: 'low' | 'medium' | 'high';
    dueDate?: string;
}

interface User {
    id: string;
    name: string;
    role?: string;
    avatar?: string;
}

export default function GanttPage() {
    const [tasks, setTasks] = useState<Task[]>([
        { id: '1', name: 'Design UI mockups', priority: 'high', dueDate: '2024-02-15' },
        { id: '2', name: 'Develop API endpoints', priority: 'high', dueDate: '2024-02-20' },
        { id: '3', name: 'Write documentation', priority: 'medium', dueDate: '2024-02-25' },
        { id: '4', name: 'Testing phase', priority: 'low', dueDate: '2024-03-01' },
        { id: '5', name: 'Setup CI/CD pipeline', priority: 'high', dueDate: '2024-02-18' },
        { id: '6', name: 'Code review', priority: 'medium', dueDate: '2024-02-22' },
        { id: '7', name: 'Database optimization', priority: 'medium', dueDate: '2024-02-28' },
        { id: '8', name: 'Security audit', priority: 'high', dueDate: '2024-03-05' },
        { id: '9', name: 'Performance testing', priority: 'low', dueDate: '2024-03-10' },
        { id: '10', name: 'User feedback analysis', priority: 'low', dueDate: '2024-03-15' },
    ]);

    const [users] = useState<User[]>([
        { id: 'user1', name: 'Alice Johnson', role: 'Frontend Developer' },
        { id: 'user2', name: 'Bob Smith', role: 'Backend Developer' },
        { id: 'user3', name: 'Charlie Davis', role: 'QA Engineer' },
        { id: 'user4', name: 'Diana Martinez', role: 'UI/UX Designer' },
        { id: 'user5', name: 'Ethan Brown', role: 'DevOps Engineer' },
        { id: 'user6', name: 'Fiona Chen', role: 'Product Manager' },
        { id: 'user7', name: 'George Wilson', role: 'Tech Lead' },
        { id: 'user8', name: 'Hannah Lee', role: 'Security Specialist' },
        { id: 'user9', name: 'Ian Thompson', role: 'Data Analyst' },
        { id: 'user10', name: 'Julia Anderson', role: 'Full Stack Developer' },
    ]);

    const [draggedOver, setDraggedOver] = useState<string | null>(null);

    const handleDragStart = (e: React.DragEvent, taskId: string) => {
        e.dataTransfer.setData('taskId', taskId);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDrop = (e: React.DragEvent, userId: string) => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData('taskId');
        
        setTasks(tasks.map(task => 
            task.id === taskId ? { ...task, assignedTo: userId } : task
        ));
        setDraggedOver(null);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const handleDragEnter = (userId: string) => {
        setDraggedOver(userId);
    };

    const handleDragLeave = () => {
        setDraggedOver(null);
    };

    const unassignedTasks = tasks.filter(task => !task.assignedTo);

    const getPriorityColor = (priority?: string) => {
        switch (priority) {
            case 'high': return 'text-red-600 bg-red-50 border-red-200';
            case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
            case 'low': return 'text-green-600 bg-green-50 border-green-200';
            default: return 'text-gray-600 bg-gray-50 border-gray-200';
        }
    };

    return (
        <div className="h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="max-w-full mx-auto px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-semibold text-gray-900">Project Board</h1>
                            <p className="text-gray-500 mt-1">Manage and assign tasks to your team</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-sm text-gray-600">
                                <span className="font-medium">{tasks.length}</span> Total Tasks
                            </div>
                            <div className="h-8 w-px bg-gray-300"></div>
                            <div className="text-sm text-gray-600">
                                <span className="font-medium">{users.length}</span> Team Members
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex p-8 gap-6 overflow-hidden">
                {/* Backlog Column - Fixed */}
                <div className="w-80 shrink-0">
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm h-full flex flex-col">
                        <div className="border-b border-gray-200 p-4 shrink-0">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-semibold text-gray-900">Backlog</h2>
                                <span className="px-2.5 py-0.5 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">
                                    {unassignedTasks.length}
                                </span>
                            </div>
                        </div>
                        <div className="p-4 space-y-3 overflow-y-auto flex-1">
                            {unassignedTasks.length === 0 ? (
                                <div className="text-center py-12">
                                    <div className="text-4xl mb-2">✓</div>
                                    <p className="text-sm text-gray-500">All tasks assigned</p>
                                </div>
                            ) : (
                                unassignedTasks.map(task => (
                                    <div
                                        key={task.id}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, task.id)}
                                        className="p-3 bg-white border border-gray-200 rounded-lg cursor-move hover:border-gray-300 hover:shadow-md transition-all group"
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <p className="font-medium text-gray-900 text-sm">{task.name}</p>
                                            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
                                                </svg>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {task.priority && (
                                                <span className={`px-2 py-0.5 text-xs font-medium rounded ${getPriorityColor(task.priority)}`}>
                                                    {task.priority}
                                                </span>
                                            )}
                                            {task.dueDate && (
                                                <span className="text-xs text-gray-500">
                                                    {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Team Member Columns - Horizontally Scrollable */}
                <div className="flex-1 overflow-x-auto">
                    <div className="flex gap-6 h-full min-w-max">
                        {users.map(user => {
                            const userTasks = tasks.filter(task => task.assignedTo === user.id);
                            const isHovered = draggedOver === user.id;
                            
                            return (
                                <div 
                                    key={user.id} 
                                    className="w-80 shrink-0 bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col h-full"
                                >
                                    <div className="border-b border-gray-200 p-4 shrink-0">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                                                {user.name.split(' ').map(n => n[0]).join('')}
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-gray-900">{user.name}</h3>
                                                {user.role && (
                                                    <p className="text-xs text-gray-500">{user.role}</p>
                                                )}
                                            </div>
                                            <span className="px-2.5 py-0.5 text-xs font-medium bg-blue-50 text-blue-700 rounded-full">
                                                {userTasks.length}
                                            </span>
                                        </div>
                                    </div>
                                    <div
                                        onDrop={(e) => handleDrop(e, user.id)}
                                        onDragOver={handleDragOver}
                                        onDragEnter={() => handleDragEnter(user.id)}
                                        onDragLeave={handleDragLeave}
                                        className={`flex-1 p-4 space-y-3 overflow-y-auto transition-colors ${
                                            isHovered ? 'bg-blue-50 border-2 border-dashed border-blue-400' : ''
                                        }`}
                                    >
                                        {userTasks.length === 0 ? (
                                            <div className="flex items-center justify-center h-full">
                                                <p className="text-sm text-gray-400">Drop tasks here</p>
                                            </div>
                                        ) : (
                                            userTasks.map(task => (
                                                <div
                                                    key={task.id}
                                                    draggable
                                                    onDragStart={(e) => handleDragStart(e, task.id)}
                                                    className="p-3 bg-white border border-gray-200 rounded-lg cursor-move hover:border-gray-300 hover:shadow-md transition-all group"
                                                >
                                                    <div className="flex items-start justify-between mb-2">
                                                        <p className="font-medium text-gray-900 text-sm">{task.name}</p>
                                                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
                                                            </svg>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        {task.priority && (
                                                            <span className={`px-2 py-0.5 text-xs font-medium rounded ${getPriorityColor(task.priority)}`}>
                                                                {task.priority}
                                                            </span>
                                                        )}
                                                        {task.dueDate && (
                                                            <span className="text-xs text-gray-500">
                                                                {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}