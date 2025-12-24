import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useDeleteWorkflowMutation } from '@/redux/apis/workflowApi';
import { Workflow } from '@/redux/apis/workflowApi';
import { useToast } from '@/app/providers/ToastProvider';
import { Loader2, AlertTriangle } from 'lucide-react';

interface DeleteWorkflowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workflow: Workflow | null;
}

export default function DeleteWorkflowDialog({ open, onOpenChange, workflow }: DeleteWorkflowDialogProps) {
  const [deleteWorkflow, { isLoading }] = useDeleteWorkflowMutation();
  const { showToast } = useToast();

  const handleDelete = async () => {
    if (!workflow) return;

    try {
      const result = await deleteWorkflow(workflow.id).unwrap();
      showToast(result.msg || 'Workflow deleted successfully!', 'success');
      onOpenChange(false);
    } catch (error: any) {
      console.error('Error deleting workflow:', error);
      showToast(error?.data?.msg || 'Failed to delete workflow', 'error');
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      onOpenChange(false);
    }
  };

  const orderCount = workflow?._count?.orders || workflow?.orders?.length || 0;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <DialogTitle>Delete Workflow</DialogTitle>
              <DialogDescription>This action cannot be undone</DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <div className="py-4">
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete <strong className="text-foreground">{workflow?.name}</strong>?
          </p>
          {orderCount > 0 && (
            <div className="mt-4 rounded-md bg-amber-50 border border-amber-200 p-3">
              <p className="text-sm text-amber-800">
                <strong>Warning:</strong> This workflow has {orderCount} associated {orderCount === 1 ? 'order' : 'orders'}.
                Deleting it may affect these orders.
              </p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="button" variant="destructive" onClick={handleDelete} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              'Delete Workflow'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
