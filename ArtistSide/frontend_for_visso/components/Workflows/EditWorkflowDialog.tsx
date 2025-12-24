import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useUpdateWorkflowMutation } from '@/redux/apis/workflowApi';
import { Workflow } from '@/redux/apis/workflowApi';
import { useToast } from '@/app/providers/ToastProvider';
import { Loader2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

interface EditWorkflowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workflow: Workflow | null;
}

export default function EditWorkflowDialog({ open, onOpenChange, workflow }: EditWorkflowDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [updateWorkflow, { isLoading }] = useUpdateWorkflowMutation();
  const { showToast } = useToast();

  useEffect(() => {
    if (workflow) {
      setName(workflow.name);
      setDescription(workflow.description || '');
      setIsActive(workflow.isActive);
    }
  }, [workflow]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!workflow || !name.trim()) {
      showToast('Workflow name is required', 'error');
      return;
    }

    try {
      const result = await updateWorkflow({
        id: workflow.id,
        data: {
          name: name.trim(),
          description: description.trim() || undefined,
          isActive,
        },
      }).unwrap();

      showToast(result.msg || 'Workflow updated successfully!', 'success');
      onOpenChange(false);
    } catch (error: any) {
      console.error('Error updating workflow:', error);
      showToast(error?.data?.msg || 'Failed to update workflow', 'error');
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Workflow</DialogTitle>
            <DialogDescription>
              Update the workflow details below.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">
                Workflow Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="edit-name"
                placeholder="e.g., Product Design Workflow"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLoading}
                maxLength={100}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                placeholder="Describe the purpose of this workflow..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isLoading}
                rows={4}
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground">
                {description.length}/500 characters
              </p>
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="edit-active" className="flex flex-col gap-1">
                <span>Active Status</span>
                <span className="text-xs text-muted-foreground font-normal">
                  Inactive workflows won't be available for new orders
                </span>
              </Label>
              <Switch
                id="edit-active"
                checked={isActive}
                onCheckedChange={setIsActive}
                disabled={isLoading}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || !name.trim()}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                'Update Workflow'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
