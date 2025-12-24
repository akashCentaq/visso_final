'use client';

import React from 'react';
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
import { useDeleteOrganizationMutation } from '@/redux/apis/organizationApi';
import type { Organization } from '@/redux/apis/organizationApi';
import { Loader2, AlertTriangle, Trash2 } from 'lucide-react';
import { useToast } from '@/app/providers/ToastProvider';

interface DeleteOrganizationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organization: Organization | null;
}

export default function DeleteOrganizationDialog({ 
  open, 
  onOpenChange, 
  organization 
}: DeleteOrganizationDialogProps) {
  const [deleteOrganization, { isLoading }] = useDeleteOrganizationMutation();
  const { showToast } = useToast();

  const handleDelete = async () => {
    if (!organization) return;

    try {
      const result = await deleteOrganization(organization.id).unwrap();
      
      showToast(result.msg || 'Organization deleted successfully', 'success');

      onOpenChange(false);
    } catch (error: any) {
      showToast(error?.data?.msg || 'Failed to delete organization', 'error');
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      onOpenChange(false);
    }
  };

  if (!organization) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
            <AlertTriangle className="h-5 w-5" />
            Delete Organization
          </DialogTitle>
          <DialogDescription>
            This action cannot be undone. Are you sure you want to delete this organization?
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Warning:</strong> Deleting this organization will permanently remove all associated data.
            </AlertDescription>
          </Alert>

          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Organization:</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{organization.name}</span>
            </div>
            {organization.description && (
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Description:</span>
                <span className="text-sm text-gray-900 dark:text-gray-100 text-right max-w-[60%]">
                  {organization.description}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Status:</span>
              <span className={`text-sm font-medium ${
                organization.is_active 
                  ? 'text-green-600 dark:text-green-400' 
                  : 'text-gray-500 dark:text-gray-400'
              }`}>
                {organization.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Organization
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
