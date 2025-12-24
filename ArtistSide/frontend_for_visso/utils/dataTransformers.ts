// Utility functions to transform backend API data to frontend format

import { Order as BackendOrder } from '@/redux/apis/orderApi';
import { Stage as BackendStage } from '@/redux/apis/stageApi';
import { Workflow as BackendWorkflow } from '@/redux/apis/workflowApi';
import { User as BackendUser } from '@/redux/apis/userApi';
import { Order, Stage, Workflow, Artist, Organization } from '@/types';

/**
 * Transform backend order to frontend order format
 */
export const transformOrder = (backendOrder: BackendOrder): Order => {
  return {
    id: backendOrder.id,
    orderNumber: backendOrder.title, // Backend uses 'title' as order identifier
    customerName: backendOrder.client?.name || 'Unknown Customer',
    amount: 0, // Backend doesn't have amount field - you may need to add this
    priority: determinePriority(backendOrder.tag), // Map tag to priority
    createdDate: new Date(backendOrder.createdAt).toISOString().split('T')[0],
    status: mapOrderStatus(backendOrder.status),
    stageStatus: backendOrder.stageStatus,
    organization: backendOrder.organisationId,
    stage: backendOrder.currentStageId || undefined,
    assignedArtist: backendOrder.artistId || undefined,
    workflowId: backendOrder.workflowId || undefined,
    // Additional backend fields that might be useful
    title: backendOrder.title,
    description: backendOrder.description,
    tag: backendOrder.tag,
    scheduled: backendOrder.scheduled,
    scheduledStartTime: backendOrder.scheduledStartTime,
    scheduledEndTime: backendOrder.scheduledEndTime,
  };
};

/**
 * Transform multiple backend orders
 */
export const transformOrders = (backendOrders: BackendOrder[]): Order[] => {
  return backendOrders.map(transformOrder);
};

/**
 * Transform backend stage to frontend stage format
 */
export const transformStage = (backendStage: BackendStage): Stage => {
  return {
    id: backendStage.id,
    name: backendStage.name,
    color: backendStage.color || 'blue',
    description: backendStage.description || undefined,
    createdAt: backendStage.createdAt, // Include timestamp for sorting
  };
};

/**
 * Transform multiple backend stages
 */
export const transformStages = (backendStages: BackendStage[]): Stage[] => {
  return backendStages.map(transformStage);
};

/**
 * Transform backend workflow to frontend workflow format
 */
export const transformWorkflow = (backendWorkflow: BackendWorkflow): Workflow => {
  // Extract stage IDs from workflowStages, sorted by order
  const stageIds = backendWorkflow.workflowStages
    ?.sort((a, b) => a.order - b.order)
    .map(ws => ws.stageId) || [];

  return {
    id: backendWorkflow.id,
    name: backendWorkflow.name,
    description: backendWorkflow.description || '',
    stages: stageIds,
    isActive: backendWorkflow.isActive,
  };
};

/**
 * Transform multiple backend workflows
 */
export const transformWorkflows = (backendWorkflows: BackendWorkflow[]): Workflow[] => {
  return backendWorkflows.map(transformWorkflow);
};

/**
 * Transform backend user to frontend artist format
 */
export const transformUserToArtist = (backendUser: BackendUser): Artist => {
  return {
    id: backendUser.id,
    name: backendUser.name,
    specialty: backendUser.role === 'ARTIST' ? 'Artist' : backendUser.role,
    email: backendUser.email,
  };
};

/**
 * Transform multiple backend users to artists
 */
export const transformUsersToArtists = (backendUsers: BackendUser[]): Artist[] => {
  // Filter only ARTIST and ADMIN roles
  return backendUsers
    .filter(user => user.role === 'ARTIST' || user.role === 'ADMIN')
    .map(transformUserToArtist);
};

/**
 * Transform backend organization data
 */
export const transformOrganization = (org: { id: string; name: string }): Organization => {
  return {
    id: org.id,
    name: org.name,
  };
};

/**
 * Map backend order status to frontend status
 */
const mapOrderStatus = (backendStatus: string): 'pending' | 'ongoing' | 'complete' | 'uploaded' => {
  const statusMap: Record<string, 'pending' | 'ongoing' | 'complete' | 'uploaded'> = {
    'PENDING': 'pending',
    'IN_PROGRESS': 'ongoing',
    'COMPLETED': 'complete',
    'CANCELLED': 'complete', // You might want a separate status for cancelled
    'UPLOADED': 'uploaded',
  };
  
  return statusMap[backendStatus] || 'pending';
};

/**
 * Map frontend status to backend status
 */
export const mapToBackendStatus = (frontendStatus: 'pending' | 'ongoing' | 'complete' | 'uploaded'): string => {
  const statusMap: Record<'pending' | 'ongoing' | 'complete' | 'uploaded', string> = {
    'pending': 'PENDING',
    'ongoing': 'IN_PROGRESS',
    'complete': 'COMPLETED',
    'uploaded': 'UPLOADED',
  };
  
  return statusMap[frontendStatus] || 'PENDING';
};

/**
 * Determine priority from tag
 */
const determinePriority = (tag?: string): 'high' | 'medium' | 'low' | undefined => {
  if (!tag) return undefined;
  
  const lowerTag = tag.toLowerCase();
  if (lowerTag.includes('urgent') || lowerTag.includes('high')) return 'high';
  if (lowerTag.includes('medium') || lowerTag.includes('normal')) return 'medium';
  if (lowerTag.includes('low')) return 'low';
  
  return undefined;
};

/**
 * Map frontend priority to backend tag
 */
export const mapPriorityToTag = (priority?: 'high' | 'medium' | 'low'): string | undefined => {
  const priorityMap: Record<string, string> = {
    'high': 'URGENT',
    'medium': 'NORMAL',
    'low': 'LOW',
  };
  
  return priority ? priorityMap[priority] : undefined;
};

/**
 * Prepare order data for backend creation
 */
export const prepareOrderForBackend = (orderData: {
  title: string;
  customerName?: string;
  description?: string;
  priority?: 'high' | 'medium' | 'low';
  status?: 'pending' | 'ongoing' | 'complete';
}) => {
  return {
    title: orderData.title,
    description: orderData.description || `Order for ${orderData.customerName || 'customer'}`,
    status: orderData.status ? mapToBackendStatus(orderData.status) : 'PENDING',
    tag: orderData.priority ? mapPriorityToTag(orderData.priority) : undefined,
  };
};

/**
 * Prepare order update data for backend
 */
export const prepareOrderUpdateForBackend = (updateData: {
  title?: string;
  description?: string;
  status?: 'pending' | 'ongoing' | 'complete';
  stageStatus?: 'NOT_YET_STARTED' | 'STARTED' | 'COMPLETED';
  priority?: 'high' | 'medium' | 'low';
  currentStageId?: string;
  artistId?: string;
  workflowId?: string;
  resetStageStatus?: boolean;
}) => {
  const payload: any = {
    title: updateData.title,
    description: updateData.description,
    status: updateData.status ? mapToBackendStatus(updateData.status) : undefined,
    tag: updateData.priority ? mapPriorityToTag(updateData.priority) : undefined,
    currentStageId: updateData.currentStageId,
    artistId: updateData.artistId,
    workflowId: updateData.workflowId,
  };

  // Handle stageStatus updates
  if (updateData.stageStatus !== undefined) {
    // If stageStatus is explicitly provided, use it
    payload.stageStatus = updateData.stageStatus;
  } else if (updateData.resetStageStatus || updateData.currentStageId !== undefined) {
    // If stage is being changed (currentStageId is provided) OR resetStageStatus is true,
    // reset stageStatus to NOT_YET_STARTED
    payload.stageStatus = 'NOT_YET_STARTED';
  }

  return payload;
};