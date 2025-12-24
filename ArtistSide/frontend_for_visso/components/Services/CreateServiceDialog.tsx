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
import { useCreateServiceMutation } from '@/redux/apis/serviceApi';
import { useGetActiveWorkflowsQuery } from '@/redux/apis/workflowApi';

interface CreateServiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CreateServiceDialog({ open, onOpenChange }: CreateServiceDialogProps) {
  const [serviceName, setServiceName] = useState('');
  const [workflowId, setWorkflowId] = useState('');
  const [error, setError] = useState('');

  const { data: workflowsData, isLoading: loadingWorkflows } = useGetActiveWorkflowsQuery();
  const [createService, { isLoading: creating }] = useCreateServiceMutation();

  const workflows = workflowsData?.workflows || [];

  // Generate unique ID from service name
  const generateServiceId = (name: string): string => {
    const prefix = name
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9\s]/g, '')
      .split(/\s+/)
      .map(word => word.substring(0, 3))
      .join('')
      .substring(0, 6);
    
    const timestamp = Date.now().toString(36).slice(-4);
    return `${prefix || 'SVC'}-${timestamp}`;
  };

  useEffect(() => {
    if (!open) {
      setServiceName('');
      setWorkflowId('');
      setError('');
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!serviceName.trim()) {
      setError('Service name is required');
      return;
    }

    if (!workflowId) {
      setError('Please select a workflow');
      return;
    }

    const serviceUniqueId = generateServiceId(serviceName);

    try {
      await createService({
        serviceName: serviceName.trim(),
        serviceUniqueId,
        workflowId,
      }).unwrap();
      onOpenChange(false);
    } catch (err: any) {
      setError(err?.data?.msg || 'Failed to create service. Please try again.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Create New Service</DialogTitle>
          <DialogDescription>
            Add a new service and link it to a workflow for order processing.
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
            <Label htmlFor="serviceName" className="text-sm font-medium">
              Service Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="serviceName"
              placeholder="e.g., Logo Design, Video Editing"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              disabled={creating}
              className="w-full"
            />
            <p className="text-xs text-gray-500">A unique ID will be generated automatically</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="workflow" className="text-sm font-medium">
              Workflow <span className="text-red-500">*</span>
            </Label>
            <Select value={workflowId} onValueChange={setWorkflowId} disabled={creating || loadingWorkflows}>
              <SelectTrigger id="workflow" className="w-full">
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
              disabled={creating}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={creating}>
              {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Service
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
