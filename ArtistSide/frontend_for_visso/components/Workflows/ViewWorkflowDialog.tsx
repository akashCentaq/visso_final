import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Workflow } from '@/redux/apis/workflowApi';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Calendar, 
  User, 
  Layers, 
  Package, 
  CheckCircle2, 
  XCircle, 
  Building2 
} from 'lucide-react';

interface ViewWorkflowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workflow: Workflow | null;
}

export default function ViewWorkflowDialog({ open, onOpenChange, workflow }: ViewWorkflowDialogProps) {
  if (!workflow) return null;

  const stageCount = workflow._count?.workflowStages || workflow.workflowStages?.length || 0;
  const orderCount = workflow._count?.orders || workflow.orders?.length || 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl">{workflow.name}</DialogTitle>
            <Badge variant={workflow.isActive ? 'default' : 'secondary'} className={workflow.isActive ? 'bg-green-500 hover:bg-green-600' : ''}>
              {workflow.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
        </DialogHeader>
        
        <ScrollArea className="max-h-[calc(80vh-120px)] pr-4">
          <div className="space-y-6">
            {/* Description */}
            <div>
              <h4 className="text-sm font-semibold mb-2">Description</h4>
              <p className="text-sm text-muted-foreground">
                {workflow.description || 'No description provided'}
              </p>
            </div>

            <Separator />

            {/* Statistics */}
            <div>
              <h4 className="text-sm font-semibold mb-3">Statistics</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                    <Layers className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stageCount}</p>
                    <p className="text-xs text-muted-foreground">{stageCount === 1 ? 'Stage' : 'Stages'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
                    <Package className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{orderCount}</p>
                    <p className="text-xs text-muted-foreground">{orderCount === 1 ? 'Order' : 'Orders'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Workflow Stages */}
            {workflow.workflowStages && workflow.workflowStages.length > 0 && (
              <>
                <Separator />
                <div>
                  <h4 className="text-sm font-semibold mb-3">Workflow Stages</h4>
                  <div className="space-y-2">
                    {workflow.workflowStages
                      .sort((a, b) => a.order - b.order)
                      .map((workflowStage, index) => (
                        <div
                          key={workflowStage.id}
                          className="flex items-center gap-3 p-3 rounded-lg border bg-card"
                        >
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{workflowStage.stage.name}</p>
                            {workflowStage.stage.description && (
                              <p className="text-xs text-muted-foreground">{workflowStage.stage.description}</p>
                            )}
                          </div>
                          {workflowStage.stage.color && (
                            <div
                              className="h-4 w-4 rounded-full border-2 border-white shadow-sm"
                              style={{ backgroundColor: workflowStage.stage.color }}
                            />
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              </>
            )}

            <Separator />

            {/* Metadata */}
            <div>
              <h4 className="text-sm font-semibold mb-3">Details</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Created by:</span>
                  <span className="font-medium">{workflow.createdBy?.name || 'Unknown'}</span>
                </div>
                {workflow.organisation && (
                  <div className="flex items-center gap-2 text-sm">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Organization:</span>
                    <span className="font-medium">{workflow.organisation.name}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Created:</span>
                  <span className="font-medium">{new Date(workflow.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Last updated:</span>
                  <span className="font-medium">{new Date(workflow.updatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  {workflow.isActive ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <span className="text-green-600 font-medium">Active and available for orders</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-gray-500" />
                      <span className="text-gray-500 font-medium">Inactive</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
