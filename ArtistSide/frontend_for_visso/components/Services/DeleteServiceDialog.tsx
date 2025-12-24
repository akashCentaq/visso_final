import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle, AlertTriangle } from 'lucide-react';
import { useDeleteServiceMutation } from '@/redux/apis/serviceApi';
import type { Service } from '@/redux/apis/serviceApi';

interface DeleteServiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: Service | null;
}

export default function DeleteServiceDialog({ open, onOpenChange, service }: DeleteServiceDialogProps) {
  const [error, setError] = useState('');
  const [deleteService, { isLoading: deleting }] = useDeleteServiceMutation();

  const handleDelete = async () => {
    if (!service) return;

    setError('');

    try {
      await deleteService(service.id).unwrap();
      onOpenChange(false);
    } catch (err: any) {
      setError(err?.data?.msg || 'Failed to delete service. Please try again.');
    }
  };

  if (!service) return null;

  const orderCount = service._count?.orders || 0;
  const externalOrderCount = service._count?.externalOrders || 0;
  const totalOrders = orderCount + externalOrderCount;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-red-600">Delete Service</DialogTitle>
          <DialogDescription>
            This action cannot be undone. Please confirm deletion.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Alert variant="warning">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="space-y-2">
              <p className="font-semibold">Are you sure you want to delete this service?</p>
              <div className="mt-2 space-y-1">
                <p className="text-sm"><strong>Service Name:</strong> {service.serviceName}</p>
                <p className="text-sm"><strong>Service ID:</strong> {service.serviceUniqueId}</p>
                {service.workflow && (
                  <p className="text-sm"><strong>Workflow:</strong> {service.workflow.name}</p>
                )}
              </div>
            </AlertDescription>
          </Alert>

          {totalOrders > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <p className="font-semibold mb-1">Warning: This service has associated orders</p>
                <p className="text-sm">
                  This service has {orderCount} order{orderCount !== 1 ? 's' : ''} 
                  {externalOrderCount > 0 && ` and ${externalOrderCount} external order${externalOrderCount !== 1 ? 's' : ''}`}.
                  Deleting this service may affect these orders.
                </p>
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Delete Service
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
