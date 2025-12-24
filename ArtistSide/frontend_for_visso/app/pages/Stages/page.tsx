'use client';

import React, { useState } from 'react';
import { useGetStagesQuery, useCreateStageMutation, useUpdateStageMutation, useDeleteStageMutation } from '@/redux/apis/stageApi';
import PageHeader from '@/components/StageManagement/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Plus, Edit2, Trash2, Loader2, AlertCircle, Layers, Workflow, Package, MoreVertical } from 'lucide-react';
import { useToast } from '@/app/providers/ToastProvider';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';

const COLOR_OPTIONS = [
  { id: 'blue', name: 'Blue', value: '#3B82F6', class: 'bg-blue-500' },
  { id: 'green', name: 'Green', value: '#10B981', class: 'bg-green-500' },
  { id: 'purple', name: 'Purple', value: '#8B5CF6', class: 'bg-purple-500' },
  { id: 'pink', name: 'Pink', value: '#EC4899', class: 'bg-pink-500' },
  { id: 'orange', name: 'Orange', value: '#F97316', class: 'bg-orange-500' },
  { id: 'red', name: 'Red', value: '#EF4444', class: 'bg-red-500' },
  { id: 'indigo', name: 'Indigo', value: '#6366F1', class: 'bg-indigo-500' },
  { id: 'teal', name: 'Teal', value: '#14B8A6', class: 'bg-teal-500' },
  { id: 'cyan', name: 'Cyan', value: '#06B6D4', class: 'bg-cyan-500' },
  { id: 'emerald', name: 'Emerald', value: '#059669', class: 'bg-emerald-600' },
  { id: 'amber', name: 'Amber', value: '#F59E0B', class: 'bg-amber-500' },
  { id: 'rose', name: 'Rose', value: '#F43F5E', class: 'bg-rose-500' },
];

interface StageFormData {
  name: string;
  description: string;
  color: string;
}

export default function StagesPage() {
  const { data: stagesData, isLoading, error, refetch } = useGetStagesQuery();
  const [createStage, { isLoading: isCreating }] = useCreateStageMutation();
  const [updateStage, { isLoading: isUpdating }] = useUpdateStageMutation();
  const [deleteStage, { isLoading: isDeleting }] = useDeleteStageMutation();
  const { showToast } = useToast();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedStage, setSelectedStage] = useState<any>(null);
  const [formData, setFormData] = useState<StageFormData>({
    name: '',
    description: '',
    color: COLOR_OPTIONS[0].value,
  });

  const stages = stagesData?.stages || [];

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      color: COLOR_OPTIONS[0].value,
    });
  };

  const handleCreateStage = async () => {
    if (!formData.name.trim()) {
      showToast('Stage name is required', 'error');
      return;
    }

    try {
      const result = await createStage({
        name: formData.name,
        description: formData.description,
        color: formData.color,
      }).unwrap();
      
      showToast(result.msg || 'Stage created successfully', 'success');
      setIsCreateDialogOpen(false);
      resetForm();
      refetch();
    } catch (err: any) {
      showToast(err?.data?.msg || 'Failed to create stage', 'error');
    }
  };

  const handleEditClick = (stage: any) => {
    setSelectedStage(stage);
    setFormData({
      name: stage.name,
      description: stage.description || '',
      color: stage.color || COLOR_OPTIONS[0].value,
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateStage = async () => {
    if (!formData.name.trim() || !selectedStage) {
      showToast('Stage name is required', 'error');
      return;
    }

    try {
      const result = await updateStage({
        id: selectedStage.id,
        data: {
          name: formData.name,
          description: formData.description,
          color: formData.color,
        },
      }).unwrap();
      
      showToast(result.msg || 'Stage updated successfully', 'success');
      setIsEditDialogOpen(false);
      setSelectedStage(null);
      resetForm();
      refetch();
    } catch (err: any) {
      showToast(err?.data?.msg || 'Failed to update stage', 'error');
    }
  };

  const handleDeleteClick = (stage: any) => {
    setSelectedStage(stage);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteStage = async () => {
    if (!selectedStage) return;

    try {
      const result = await deleteStage(selectedStage.id).unwrap();
      showToast(result.msg || 'Stage deleted successfully', 'success');
      setIsDeleteDialogOpen(false);
      setSelectedStage(null);
      refetch();
    } catch (err: any) {
      showToast(err?.data?.msg || 'Failed to delete stage', 'error');
    }
  };

  const totalOrders = stages.reduce((sum, stage) => sum + (stage._count?.currentOrders || 0), 0);

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 via-blue-50 to-indigo-50">
      <PageHeader
        totalOrders={totalOrders}
        totalStages={stages.length}
        title="Stage Management"
        description="Create and manage workflow stages for your organization"
      />

      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* Header Actions */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
              <Layers className="w-6 h-6 text-indigo-600" />
              All Stages
            </h2>
            <p className="text-gray-600 mt-1">Manage stages that define your workflow processes</p>
          </div>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg">
                <Plus className="w-4 h-4 mr-2" />
                Create Stage
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[550px]">
              <DialogHeader>
                <DialogTitle className="text-2xl">Create New Stage</DialogTitle>
                <DialogDescription>
                  Add a new stage to your workflow. Stages represent different phases in your process.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="space-y-2">
                  <Label htmlFor="create-name" className="text-sm font-medium">
                    Stage Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="create-name"
                    placeholder="e.g., Design Review, Development, QA Testing"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="create-description" className="text-sm font-medium">
                    Description
                  </Label>
                  <Textarea
                    id="create-description"
                    placeholder="Describe the purpose and activities of this stage..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="resize-none"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Stage Color</Label>
                  <div className="grid grid-cols-6 gap-2">
                    {COLOR_OPTIONS.map((color) => (
                      <button
                        key={color.id}
                        onClick={() => setFormData({ ...formData, color: color.value })}
                        className={`h-10 rounded-lg border-2 transition-all ${
                          formData.color === color.value
                            ? 'border-indigo-600 scale-105 shadow-md'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        style={{ backgroundColor: color.value }}
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsCreateDialogOpen(false);
                    resetForm();
                  }}
                  disabled={isCreating}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateStage}
                  disabled={isCreating || !formData.name.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Stage'
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading stages...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="flex items-center gap-3 py-6">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <div>
                <p className="font-medium text-red-900">Failed to load stages</p>
                <p className="text-sm text-red-700 mt-1">
                  {(error as any)?.data?.msg || 'An error occurred while fetching stages'}
                </p>
              </div>
              <Button onClick={() => refetch()} variant="outline" className="ml-auto">
                Retry
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {!isLoading && !error && stages.length === 0 && (
          <Card className="border-dashed border-2 bg-white/50">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                <Layers className="w-10 h-10 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No stages yet</h3>
              <p className="text-gray-600 mb-6 max-w-md">
                Get started by creating your first stage. Stages help organize your workflow and track order progress.
              </p>
              <Button
                onClick={() => setIsCreateDialogOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Stage
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Stages Table */}
        {!isLoading && !error && stages.length > 0 && (
          <Card className="bg-white shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Stage
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      <div className="flex items-center justify-center gap-1">
                        <Package className="w-3.5 h-3.5" />
                        <span>Orders</span>
                      </div>
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      <div className="flex items-center justify-center gap-1">
                        <Workflow className="w-3.5 h-3.5" />
                        <span>Workflows</span>
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Used In
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {stages.map((stage) => (
                    <tr key={stage.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-3 h-3 rounded-full shadow-sm shrink-0"
                            style={{ backgroundColor: stage.color || '#6B7280' }}
                          />
                          <span className="font-medium text-gray-900">{stage.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-600 line-clamp-2 max-w-md">
                          {stage.description || 
                            <span className="text-gray-400 italic">No description</span>
                          }
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant="secondary" className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                          {stage._count?.currentOrders || 0}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant="secondary" className="bg-purple-100 text-purple-700 hover:bg-purple-100">
                          {stage._count?.workflowStages || 0}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        {stage.workflowStages && stage.workflowStages.length > 0 ? (
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {stage.workflowStages.slice(0, 2).map((ws) => (
                              <Badge key={ws.id} variant="outline" className="text-xs">
                                {ws.workflow.name}
                              </Badge>
                            ))}
                            {stage.workflowStages.length > 2 && (
                              <Badge variant="outline" className="text-xs">
                                +{stage.workflowStages.length - 2}
                              </Badge>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400 italic">None</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              disabled={isUpdating || isDeleting}
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem
                              onClick={() => handleEditClick(stage)}
                              className="cursor-pointer"
                            >
                              <Edit2 className="w-4 h-4 mr-2" />
                              Edit Stage
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleDeleteClick(stage)}
                              className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete Stage
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle className="text-2xl">Edit Stage</DialogTitle>
            <DialogDescription>
              Update the stage details. Changes will be reflected across all workflows using this stage.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name" className="text-sm font-medium">
                Stage Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="edit-name"
                placeholder="e.g., Design Review, Development, QA Testing"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description" className="text-sm font-medium">
                Description
              </Label>
              <Textarea
                id="edit-description"
                placeholder="Describe the purpose and activities of this stage..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="resize-none"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Stage Color</Label>
              <div className="grid grid-cols-6 gap-2">
                {COLOR_OPTIONS.map((color) => (
                  <button
                    key={color.id}
                    onClick={() => setFormData({ ...formData, color: color.value })}
                    className={`h-10 rounded-lg border-2 transition-all ${
                      formData.color === color.value
                        ? 'border-indigo-600 scale-105 shadow-md'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsEditDialogOpen(false);
                setSelectedStage(null);
                resetForm();
              }}
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdateStage}
              disabled={isUpdating || !formData.name.trim()}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle className="text-2xl text-red-600">Delete Stage</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this stage? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {selectedStage && (
            <div className="py-4">
              <Card className="border-red-200 bg-red-50">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: selectedStage.color || '#6B7280' }}
                    />
                    <p className="font-semibold text-gray-900">{selectedStage.name}</p>
                  </div>
                  {selectedStage.description && (
                    <p className="text-sm text-gray-600 mb-3">{selectedStage.description}</p>
                  )}
                  <div className="flex gap-4 text-sm">
                    <span className="text-gray-700">
                      <strong>{selectedStage._count?.currentOrders || 0}</strong> active orders
                    </span>
                    <span className="text-gray-700">
                      <strong>{selectedStage._count?.workflowStages || 0}</strong> workflows
                    </span>
                  </div>
                </CardContent>
              </Card>
              {(selectedStage._count?.currentOrders > 0 || selectedStage._count?.workflowStages > 0) && (
                <div className="flex items-start gap-2 mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 shrink-0" />
                  <p className="text-sm text-yellow-800">
                    Warning: This stage is currently being used. Deleting it may affect existing workflows and orders.
                  </p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setSelectedStage(null);
              }}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteStage}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete Stage'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}