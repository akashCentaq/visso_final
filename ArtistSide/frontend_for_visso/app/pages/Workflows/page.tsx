'use client';

import React, { useState, useMemo } from 'react';
import PageHeader from '@/components/StageManagement/PageHeader';
import WorkflowCard from '@/components/Workflows/WorkflowCard';
import CreateWorkflowDialog from '@/components/Workflows/CreateWorkflowDialog';
import EditWorkflowDialog from '@/components/Workflows/EditWorkflowDialog';
import DeleteWorkflowDialog from '@/components/Workflows/DeleteWorkflowDialog';
import ViewWorkflowDialog from '@/components/Workflows/ViewWorkflowDialog';
import ManageStagesDialog from '@/components/Workflows/ManageStagesDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useGetWorkflowsQuery, Workflow } from '@/redux/apis/workflowApi';
import { Plus, Search, Loader2, Workflow as WorkflowIcon, AlertCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function WorkflowsPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [manageStagesDialogOpen, setManageStagesDialogOpen] = useState(false);
    const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(null);
    const [activeTab, setActiveTab] = useState<'all' | 'active' | 'inactive'>('all');

    const { data, isLoading, isError, error } = useGetWorkflowsQuery();

    const workflows = data?.workflows || [];

    // Filter workflows based on search and active tab
    const filteredWorkflows = useMemo(() => {
        let filtered = workflows;

        // Filter by status
        if (activeTab === 'active') {
            filtered = filtered.filter(w => w.isActive);
        } else if (activeTab === 'inactive') {
            filtered = filtered.filter(w => !w.isActive);
        }

        // Filter by search query
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(
                w =>
                    w.name.toLowerCase().includes(query) ||
                    w.description?.toLowerCase().includes(query) ||
                    w.createdBy?.name.toLowerCase().includes(query)
            );
        }

        return filtered;
    }, [workflows, searchQuery, activeTab]);

    const stats = useMemo(() => {
        const total = workflows.length;
        const active = workflows.filter(w => w.isActive).length;
        const inactive = workflows.filter(w => !w.isActive).length;
        const totalOrders = workflows.reduce((sum, w) => sum + (w._count?.orders || 0), 0);

        return { total, active, inactive, totalOrders };
    }, [workflows]);

    const handleView = (workflow: Workflow) => {
        setSelectedWorkflow(workflow);
        setViewDialogOpen(true);
    };

    const handleEdit = (workflow: Workflow) => {
        setSelectedWorkflow(workflow);
        setEditDialogOpen(true);
    };

    const handleDelete = (workflow: Workflow) => {
        setSelectedWorkflow(workflow);
        setDeleteDialogOpen(true);
    };

    const handleManageStages = (workflow: Workflow) => {
        setSelectedWorkflow(workflow);
        setManageStagesDialogOpen(true);
    };

    return (
        <div className="h-screen bg-linear-to-br from-gray-50 to-gray-100 flex flex-col overflow-hidden">
            <PageHeader 
                totalOrders={stats.totalOrders} 
                totalStages={stats.total} 
                title="Workflows" 
                description="Create and manage your workflows to streamline your operations" 
            />
            
            <div className="flex-1 overflow-auto">
                <div className="px-6 py-6 space-y-6">
                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-white rounded-lg shadow-sm border p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Total Workflows</p>
                                    <p className="text-3xl font-bold mt-1">{stats.total}</p>
                                </div>
                                <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                                    <WorkflowIcon className="h-6 w-6 text-blue-600" />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg shadow-sm border p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Active</p>
                                    <p className="text-3xl font-bold mt-1 text-green-600">{stats.active}</p>
                                </div>
                                <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                                    <WorkflowIcon className="h-6 w-6 text-green-600" />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg shadow-sm border p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Inactive</p>
                                    <p className="text-3xl font-bold mt-1 text-gray-500">{stats.inactive}</p>
                                </div>
                                <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center">
                                    <WorkflowIcon className="h-6 w-6 text-gray-500" />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg shadow-sm border p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Total Orders</p>
                                    <p className="text-3xl font-bold mt-1 text-purple-600">{stats.totalOrders}</p>
                                </div>
                                <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center">
                                    <WorkflowIcon className="h-6 w-6 text-purple-600" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Search and Create Section */}
                    <div className="bg-white rounded-lg shadow-sm border p-6">
                        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                            <div className="relative flex-1 w-full md:max-w-md">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="text"
                                    placeholder="Search workflows by name, description, or creator..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 w-full"
                                />
                            </div>
                            <Button onClick={() => setCreateDialogOpen(true)} size="lg" className="w-full md:w-auto">
                                <Plus className="mr-2 h-4 w-4" />
                                Create Workflow
                            </Button>
                        </div>
                    </div>

                    {/* Workflows Tabs */}
                    <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="w-full">
                        <TabsList className="bg-white border shadow-sm">
                            <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                                All Workflows
                                <Badge variant="secondary" className="ml-2">
                                    {stats.total}
                                </Badge>
                            </TabsTrigger>
                            <TabsTrigger value="active" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                                Active
                                <Badge variant="secondary" className="ml-2">
                                    {stats.active}
                                </Badge>
                            </TabsTrigger>
                            <TabsTrigger value="inactive" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                                Inactive
                                <Badge variant="secondary" className="ml-2">
                                    {stats.inactive}
                                </Badge>
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value={activeTab} className="mt-6">
                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center py-20">
                                    <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                                    <p className="text-muted-foreground">Loading workflows...</p>
                                </div>
                            ) : isError ? (
                                <div className="flex flex-col items-center justify-center py-20">
                                    <div className="h-16 w-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
                                        <AlertCircle className="h-8 w-8 text-red-600" />
                                    </div>
                                    <p className="text-lg font-semibold mb-2">Failed to Load Workflows</p>
                                    <p className="text-muted-foreground mb-4">
                                        {(error as any)?.data?.msg || 'An error occurred while fetching workflows'}
                                    </p>
                                    <Button onClick={() => window.location.reload()}>
                                        Retry
                                    </Button>
                                </div>
                            ) : filteredWorkflows.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-20">
                                    <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                                        <WorkflowIcon className="h-8 w-8 text-muted-foreground" />
                                    </div>
                                    <p className="text-lg font-semibold mb-2">
                                        {searchQuery ? 'No workflows found' : 'No workflows yet'}
                                    </p>
                                    <p className="text-muted-foreground mb-4 text-center max-w-md">
                                        {searchQuery
                                            ? 'Try adjusting your search terms or filters'
                                            : 'Get started by creating your first workflow to organize stages and orders'}
                                    </p>
                                    {!searchQuery && (
                                        <Button onClick={() => setCreateDialogOpen(true)}>
                                            <Plus className="mr-2 h-4 w-4" />
                                            Create Your First Workflow
                                        </Button>
                                    )}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {filteredWorkflows.map((workflow) => (
                                        <WorkflowCard
                                            key={workflow.id}
                                            workflow={workflow}
                                            onView={handleView}
                                            onEdit={handleEdit}
                                            onDelete={handleDelete}
                                            onManageStages={handleManageStages}
                                        />
                                    ))}
                                </div>
                            )}
                        </TabsContent>
                    </Tabs>
                </div>
            </div>

            {/* Dialogs */}
            <CreateWorkflowDialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} />
            <EditWorkflowDialog open={editDialogOpen} onOpenChange={setEditDialogOpen} workflow={selectedWorkflow} />
            <DeleteWorkflowDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen} workflow={selectedWorkflow} />
            <ViewWorkflowDialog open={viewDialogOpen} onOpenChange={setViewDialogOpen} workflow={selectedWorkflow} />
            <ManageStagesDialog open={manageStagesDialogOpen} onOpenChange={setManageStagesDialogOpen} workflow={selectedWorkflow} />
        </div>
    );
}