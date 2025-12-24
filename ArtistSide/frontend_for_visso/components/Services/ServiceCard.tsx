import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Edit, Trash2, Package, Workflow, AlertTriangle } from 'lucide-react';
import type { Service } from '@/redux/apis/serviceApi';

interface ServiceCardProps {
  service: Service;
  onEdit: (service: Service) => void;
  onDelete: (service: Service) => void;
  onViewDetails?: (service: Service) => void;
}

export default function ServiceCard({ service, onEdit, onDelete, onViewDetails }: ServiceCardProps) {
  const hasWorkflow = !!service.workflow;
  const orderCount = service._count?.orders || 0;
  const externalOrderCount = service._count?.externalOrders || 0;
  const totalOrders = orderCount + externalOrderCount;

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-l-4 border-l-blue-500 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 dark:bg-blue-950 rounded-bl-full opacity-50 -mr-12 -mt-12"></div>
      
      <CardHeader className="relative">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3 flex-1">
            <div className="w-12 h-12 rounded-lg bg-linear-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-md">
              <Package className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-xl font-bold text-gray-900 dark:text-gray-100 truncate">
                {service.serviceName}
              </CardTitle>
            </div>
          </div>
          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(service)}
              className="h-8 w-8 p-0 hover:bg-blue-50 dark:hover:bg-blue-950"
            >
              <Edit className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(service)}
              className="h-8 w-8 p-0 hover:bg-red-50 dark:hover:bg-red-950"
            >
              <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {!hasWorkflow ? (
          <Alert variant="warning" className="border-l-4 border-l-yellow-500">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>No Workflow Assigned</AlertTitle>
            <AlertDescription>
              This service is not linked to any workflow. Please assign a workflow to enable order processing.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800">
            <Workflow className="h-5 w-5 text-green-600 dark:text-green-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-green-900 dark:text-green-100 truncate">
                {service.workflow?.name}
              </p>
              <p className="text-xs text-green-700 dark:text-green-300 mt-0.5">
                {service.workflow?._count?.workflowStages || 0} stages
                {service.workflow?.isActive ? ' • Active' : ' • Inactive'}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-300 mb-1">Orders</p>
            <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">{orderCount}</p>
          </div>
          <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800">
            <p className="text-xs font-medium text-purple-700 dark:text-purple-300 mb-1">External</p>
            <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">{externalOrderCount}</p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <Badge variant={hasWorkflow ? "default" : "secondary"} className="text-xs">
            {hasWorkflow ? 'Active' : 'Incomplete Setup'}
          </Badge>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {totalOrders} total {totalOrders === 1 ? 'order' : 'orders'}
          </p>
        </div>
      </CardContent>

      {onViewDetails && (
        <CardFooter>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => onViewDetails(service)}
          >
            View Details
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
