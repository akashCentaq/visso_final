import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { MoreVertical, Edit, Trash2, Eye, Layers, Package, Settings } from 'lucide-react';
import { Workflow } from '@/redux/apis/workflowApi';

interface WorkflowCardProps {
  workflow: Workflow;
  onView: (workflow: Workflow) => void;
  onEdit: (workflow: Workflow) => void;
  onDelete: (workflow: Workflow) => void;
  onManageStages: (workflow: Workflow) => void;
}

export default function WorkflowCard({ workflow, onView, onEdit, onDelete, onManageStages }: WorkflowCardProps) {
  const stageCount = workflow._count?.workflowStages || workflow.workflowStages?.length || 0;
  const orderCount = workflow._count?.orders || workflow.orders?.length || 0;

  return (
    <Card className="hover:shadow-lg transition-all duration-300 border-l-4" style={{ borderLeftColor: workflow.isActive ? '#10b981' : '#9ca3af' }}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <CardTitle className="text-lg font-bold">{workflow.name}</CardTitle>
              <Badge variant={workflow.isActive ? 'default' : 'secondary'} className={workflow.isActive ? 'bg-green-500 hover:bg-green-600' : ''}>
                {workflow.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <CardDescription className="line-clamp-2 mt-1">
              {workflow.description || 'No description provided'}
            </CardDescription>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(workflow)}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onManageStages(workflow)}>
                <Settings className="mr-2 h-4 w-4" />
                Manage Stages
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onEdit(workflow)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(workflow)} className="text-red-600">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="pb-3">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Layers className="h-4 w-4" />
            <span>{stageCount} {stageCount === 1 ? 'Stage' : 'Stages'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Package className="h-4 w-4" />
            <span>{orderCount} {orderCount === 1 ? 'Order' : 'Orders'}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="pt-3 border-t">
        <div className="flex items-center justify-between w-full text-xs text-muted-foreground">
          <span>Created by {workflow.createdBy?.name || 'Unknown'}</span>
          <span>{new Date(workflow.createdAt).toLocaleDateString()}</span>
        </div>
      </CardFooter>
    </Card>
  );
}
