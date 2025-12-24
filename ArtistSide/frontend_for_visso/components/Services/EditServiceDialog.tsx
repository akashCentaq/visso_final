import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle } from 'lucide-react';
import { useUpdateServiceMutation } from '@/redux/apis/serviceApi';
import { useGetActiveWorkflowsQuery } from '@/redux/apis/workflowApi';
import type { Service } from '@/redux/apis/serviceApi';

interface EditServiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: Service | null;
}

export default function EditServiceDialog({ open, onOpenChange, service }: EditServiceDialogProps) {
  const [serviceName, setServiceName] = useState('');
  // Service unique ID should not be editable or shown
  const [workflowId, setWorkflowId] = useState('');
  const [error, setError] = useState('');

  const { data: workflowsData, isLoading: loadingWorkflows } = useGetActiveWorkflowsQuery();
  const [updateService, { isLoading: updating }] = useUpdateServiceMutation();

  const workflows = workflowsData?.workflows || [];

  useEffect(() => {
    if (service && open) {
      setServiceName(service.serviceName);
      // Do not set serviceUniqueId in state, keep it from service prop
      setWorkflowId(service.workflowId);
      setError('');
    }
  }, [service, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!service) return;

    setError('');

    if (!serviceName.trim()) {
      setError('Service name is required');
      return;
    }

    // Service unique ID is not editable, so no need to validate here

    if (!workflowId) {
      setError('Please select a workflow');
      return;
    }

    try {
      await updateService({
        id: service.id,
        data: {
          serviceName: serviceName.trim(),
          serviceUniqueId: service.serviceUniqueId, // always send the original unique ID
          workflowId,
        },
      }).unwrap();
      onOpenChange(false);
    } catch (err: any) {
      setError(err?.data?.msg || 'Failed to update service. Please try again.');
    }
  };

  if (!service) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Edit Service</DialogTitle>
          <DialogDescription>
            Update service information and workflow assignment.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 py-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="edit-serviceName" className="text-sm font-medium">
              Service Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="edit-serviceName"
              placeholder="e.g., Logo Design, Video Editing"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              disabled={updating}
              className="w-full"
            />
          </div>

          {/* Service Unique ID is not shown or editable */}

          <div className="space-y-2">
            <Label htmlFor="edit-workflow" className="text-sm font-medium">
              Workflow <span className="text-red-500">*</span>
            </Label>
            <Select value={workflowId} onValueChange={setWorkflowId} disabled={updating || loadingWorkflows}>
              <SelectTrigger id="edit-workflow" className="w-full">
                <SelectValue placeholder="Select a workflow" />
              </SelectTrigger>
              <SelectContent>
                {loadingWorkflows ? (
                  <div className="p-4 text-center text-sm text-gray-500">Loading workflows...</div>
                ) : workflows.length === 0 ? (
                  <div className="p-4 text-center text-sm text-gray-500">
                    No active workflows available
                  </div>
                ) : (
                  workflows.map((workflow) => (
                    <SelectItem key={workflow.id} value={workflow.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>{workflow.name}</span>
                        <span className="text-xs text-gray-500 ml-2">
                          {workflow._count?.workflowStages || 0} stages
                        </span>
                      </div>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500">
              Link this service to a workflow to enable order processing
            </p>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updating}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updating}>
              {updating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update Service
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
