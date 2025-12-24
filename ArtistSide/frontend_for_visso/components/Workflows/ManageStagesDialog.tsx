import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/app/providers/ToastProvider';
import { 
  Workflow, 
  WorkflowStage,
  useGetWorkflowStagesQuery,
  useAddStageToWorkflowMutation,
  useRemoveStageFromWorkflowMutation,
  useReorderWorkflowStagesMutation
} from '@/redux/apis/workflowApi';
import { useGetStagesQuery } from '@/redux/apis/stageApi';
import { 
  GripVertical, 
  Plus, 
  Trash2, 
  Loader2, 
  Layers,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface ManageStagesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workflow: Workflow | null;
}

interface SortableStageItemProps {
  workflowStage: WorkflowStage;
  index: number;
  onRemove: (workflowStageId: string) => void;
  isRemoving: boolean;
}

function SortableStageItem({ workflowStage, index, onRemove, isRemoving }: SortableStageItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: workflowStage.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 p-3 rounded-lg border bg-card ${
        isDragging ? 'shadow-lg' : ''
      }`}
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing touch-none"
      >
        <GripVertical className="h-5 w-5 text-muted-foreground" />
      </div>
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
        {index + 1}
      </div>
      <div className="flex-1">
        <p className="font-medium">{workflowStage.stage.name}</p>
        {workflowStage.stage.description && (
          <p className="text-xs text-muted-foreground line-clamp-1">
            {workflowStage.stage.description}
          </p>
        )}
      </div>
      {workflowStage.stage.color && (
        <div
          className="h-4 w-4 rounded-full border-2 border-white shadow-sm"
          style={{ backgroundColor: workflowStage.stage.color }}
        />
      )}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onRemove(workflowStage.id)}
        disabled={isRemoving}
        className="text-red-600 hover:text-red-700 hover:bg-red-50"
      >
        {isRemoving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Trash2 className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
}

export default function ManageStagesDialog({ open, onOpenChange, workflow }: ManageStagesDialogProps) {
  const { showToast } = useToast();
  const [localStages, setLocalStages] = useState<WorkflowStage[]>([]);
  const [removingStageId, setRemovingStageId] = useState<string | null>(null);
  const [selectedStageId, setSelectedStageId] = useState<string>('');

  const { data: workflowStagesData, isLoading: isLoadingWorkflowStages } = useGetWorkflowStagesQuery(
    workflow?.id || '',
    { skip: !workflow?.id }
  );
  const { data: allStagesData, isLoading: isLoadingAllStages } = useGetStagesQuery();
  const [addStage, { isLoading: isAdding }] = useAddStageToWorkflowMutation();
  const [removeStage] = useRemoveStageFromWorkflowMutation();
  const [reorderStages, { isLoading: isReordering }] = useReorderWorkflowStagesMutation();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    if (workflowStagesData?.stages) {
      setLocalStages([...workflowStagesData.stages].sort((a, b) => a.order - b.order));
    }
  }, [workflowStagesData]);

  const availableStages = allStagesData?.stages.filter(
    (stage) => !localStages.some((ws) => ws.stageId === stage.id)
  ) || [];

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id || !workflow) return;

    const oldIndex = localStages.findIndex((s) => s.id === active.id);
    const newIndex = localStages.findIndex((s) => s.id === over.id);

    const newOrder = arrayMove(localStages, oldIndex, newIndex);
    setLocalStages(newOrder);

    try {
      const stageOrders = newOrder.map((stage, index) => ({
        workflowStageId: stage.id,
        order: index,
      }));

      await reorderStages({
        workflowId: workflow.id,
        data: { stageOrders },
      }).unwrap();

      showToast('Stage order updated successfully!', 'success');
    } catch (error: any) {
      console.error('Error reordering stages:', error);
      showToast(error?.data?.msg || 'Failed to reorder stages', 'error');
      // Revert on error
      if (workflowStagesData?.stages) {
        setLocalStages([...workflowStagesData.stages].sort((a, b) => a.order - b.order));
      }
    }
  };

  const handleAddStage = async () => {
    if (!selectedStageId || !workflow) {
      showToast('Please select a stage', 'error');
      return;
    }

    try {
      await addStage({
        workflowId: workflow.id,
        data: {
          stageId: selectedStageId,
          order: localStages.length,
        },
      }).unwrap();

      showToast('Stage added to workflow successfully!', 'success');
      setSelectedStageId('');
    } catch (error: any) {
      console.error('Error adding stage:', error);
      showToast(error?.data?.msg || 'Failed to add stage', 'error');
    }
  };

  const handleRemoveStage = async (workflowStageId: string) => {
    if (!workflow) return;

    setRemovingStageId(workflowStageId);
    try {
      await removeStage({
        workflowId: workflow.id,
        workflowStageId,
      }).unwrap();

      showToast('Stage removed from workflow!', 'success');
    } catch (error: any) {
      console.error('Error removing stage:', error);
      showToast(error?.data?.msg || 'Failed to remove stage', 'error');
    } finally {
      setRemovingStageId(null);
    }
  };

  if (!workflow) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Layers className="h-6 w-6" />
            Manage Workflow Stages
          </DialogTitle>
          <DialogDescription>
            Add stages and reorder them by dragging for <strong>{workflow.name}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6">
          {/* Add New Stage Section */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Add Stage to Workflow</h4>
            <div className="flex gap-2">
              <select
                value={selectedStageId}
                onChange={(e) => setSelectedStageId(e.target.value)}
                disabled={isAdding || isLoadingAllStages}
                className="flex-1 h-10 px-3 rounded-md border border-input bg-background text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select a stage...</option>
                {availableStages.map((stage) => (
                  <option key={stage.id} value={stage.id}>
                    {stage.name}
                  </option>
                ))}
              </select>
              <Button
                onClick={handleAddStage}
                disabled={!selectedStageId || isAdding}
                size="default"
              >
                {isAdding ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Stage
                  </>
                )}
              </Button>
            </div>
            {availableStages.length === 0 && !isLoadingAllStages && (
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                All available stages have been added to this workflow
              </p>
            )}
          </div>

          {/* Current Stages Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold">
                Current Stages ({localStages.length})
              </h4>
              <Badge variant="secondary" className="text-xs">
                Drag to reorder
              </Badge>
            </div>

            {isLoadingWorkflowStages ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : localStages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed rounded-lg">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-3">
                  <AlertCircle className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium mb-1">No stages in this workflow</p>
                <p className="text-xs text-muted-foreground">
                  Add stages using the form above
                </p>
              </div>
            ) : (
              <ScrollArea className="h-[400px] pr-4">
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={localStages.map((s) => s.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-2">
                      {localStages.map((workflowStage, index) => (
                        <SortableStageItem
                          key={workflowStage.id}
                          workflowStage={workflowStage}
                          index={index}
                          onRemove={handleRemoveStage}
                          isRemoving={removingStageId === workflowStage.id}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              </ScrollArea>
            )}
          </div>

          {isReordering && (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving new order...
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
