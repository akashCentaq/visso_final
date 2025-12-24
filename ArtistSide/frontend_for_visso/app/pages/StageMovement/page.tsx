'use client';

import React, { useState, useMemo } from 'react';
import { Order, Stage, Artist, Organization, Filters, COLOR_OPTIONS } from '../../../types';
import PageHeader from '@/components/StageManagement/PageHeader';
import FilterPanel from '@/components/StageManagement/FilterPanel';
import IncomingOrdersColumn from '@/components/StageManagement/IncomingOrdersColumn';
import ExternalOrdersColumn from '@/components/StageManagement/ExternalOrdersColumn';
import StageColumn from '@/components/StageManagement/StageColumn';
import AddStageButton from '@/components/StageManagement/AddStageButton';
import AddStageForm from '@/components/StageManagement/AddStageForm';
import ArtistReassignDialog from '@/components/StageManagement/ArtistReassignDialog';
import CoverImageUploadDialog from '@/components/StageManagement/CoverImageUploadDialog'; // ADD THIS
import { useToast } from '@/app/providers/ToastProvider';
import withAuth from '@/components/withAuth';

// Redux imports
import { 
  useGetOrdersQuery, 
  useUpdateOrderMutation,
  useAssignArtistMutation,
  useDeleteOrderMutation 
} from '@/redux/apis/orderApi';
import { 
  useGetStagesQuery, 
  useCreateStageMutation,
  useDeleteStageMutation 
} from '@/redux/apis/stageApi';
import { 
  useGetWorkflowsQuery,
  useGetWorkflowStagesQuery,
  useAddStageToWorkflowMutation
} from '@/redux/apis/workflowApi';
import { useGetUsersQuery } from '@/redux/apis/userApi';
import { 
  useGetExternalOrdersQuery,
  useConvertToOrderMutation 
} from '@/redux/apis/externalOrderApi';
import {
  useGetUnconvertedExternalOrdersAndRevisionsQuery,
  useConvertToOrderMutation as useConvertRevisionToOrderMutation
} from '@/redux/apis/revisionApi';

// Data transformers
import {
  transformOrders,
  transformStages,
  transformStage,
  transformWorkflows,
  transformUsersToArtists,
  prepareOrderUpdateForBackend,
} from '@/utils/dataTransformers';
import CompletedOrdersColumn from '@/components/StageManagement/CompletedOrdersColumn';
import UploadedOrdersColumn from '@/components/StageManagement/UploadedOrdersColumn';

function OrdersPage() {
  const { showToast } = useToast();
  
  // API Queries
  const { data: ordersData, isLoading: ordersLoading, error: ordersError, refetch: refetchOrders } = useGetOrdersQuery();
  const { data: stagesData, isLoading: stagesLoading } = useGetStagesQuery();
  const { data: workflowsData, isLoading: workflowsLoading } = useGetWorkflowsQuery();
  const { data: usersData, isLoading: usersLoading } = useGetUsersQuery();
  const { data: externalOrdersAndRevisionsData, isLoading: externalOrdersLoading, refetch: refetchExternalOrders } = useGetUnconvertedExternalOrdersAndRevisionsQuery();
  // Get user from local storage
  const [user, setUser] = useState<any>(null);
  
  React.useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  console.log('Current User:', user?.role);
  
  // Local state
  const [filters, setFilters] = useState<Filters>({
    artists: [],
    organizations: [],
    statuses: [],
  });
  const [selectedWorkflow, setSelectedWorkflow] = useState<string | null>(null);
  const [draggedOver, setDraggedOver] = useState<string | null>(null);
  const [showNewStageForm, setShowNewStageForm] = useState(false);
  const [newStageName, setNewStageName] = useState('');
  const [newStageColor, setNewStageColor] = useState('blue');
  const [incomingColumnHovered, setIncomingColumnHovered] = useState(false);
  const [showExternalIncoming, setShowExternalIncoming] = useState(true);
  const [showCompleted, setShowCompleted] = useState(false);
  const [showUploaded, setShowUploaded] = useState(false);

  // ADD THIS: Cover image state
  const [selectedOrderForCoverImage, setSelectedOrderForCoverImage] = useState<string | null>(null);
  
  // Artist reassignment dialog state
  const [showArtistDialog, setShowArtistDialog] = useState(false);
  const [pendingOrderMove, setPendingOrderMove] = useState<{
    orderId: string;
    targetStageId: string;
    currentArtistId?: string;
  } | null>(null);
  
  // Fetch workflow stages when a workflow is selected
  const { data: workflowStagesData, isLoading: workflowStagesLoading } = useGetWorkflowStagesQuery(
    selectedWorkflow || '',
    { skip: !selectedWorkflow }
  );

  // API Mutations
  const [updateOrder] = useUpdateOrderMutation();
  const [assignArtistMutation] = useAssignArtistMutation();
  const [deleteOrderMutation] = useDeleteOrderMutation();
  const [createStage] = useCreateStageMutation();
  const [deleteStage] = useDeleteStageMutation();
  const [addStageToWorkflowMutation] = useAddStageToWorkflowMutation();
  const [convertToOrder] = useConvertToOrderMutation();
  const [convertRevisionToOrder] = useConvertRevisionToOrderMutation();

  // Transform backend data to frontend format
  const orders = useMemo(() => {
    if (!ordersData?.orders) return [];
    return transformOrders(ordersData.orders);
  }, [ordersData]);

  const stages = useMemo(() => {
    if (!stagesData?.stages) return [];
    return transformStages(stagesData.stages);
  }, [stagesData]);

  const workflows = useMemo(() => {
    if (!workflowsData?.workflows) return [];
    return transformWorkflows(workflowsData.workflows);
  }, [workflowsData]);

  const artists = useMemo(() => {
    if (!usersData?.users) return [];
    return transformUsersToArtists(usersData.users);
  }, [usersData]);

  const externalOrders = useMemo(() => {
    if (!externalOrdersAndRevisionsData?.externalOrders) return [];
    return externalOrdersAndRevisionsData.externalOrders;
  }, [externalOrdersAndRevisionsData]);

  const revisionRequests = useMemo(() => {
    if (!externalOrdersAndRevisionsData?.revisionRequests) return [];
    return externalOrdersAndRevisionsData.revisionRequests;
  }, [externalOrdersAndRevisionsData]);

  // Extract unique organizations from orders
  const organizations = useMemo(() => {
    const orgMap = new Map<string, Organization>();
    ordersData?.orders.forEach(order => {
      if (order.organisation) {
        orgMap.set(order.organisation.id, {
          id: order.organisation.id,
          name: order.organisation.name,
        });
      }
    });
    return Array.from(orgMap.values());
  }, [ordersData]);

  // Filter stages based on selected workflow
  const visibleStages = useMemo(() => {
    if (!selectedWorkflow) {
      const allStages = [...stages];
      allStages.sort((a, b) => {
        const dateA = stagesData?.stages.find(s => s.id === a.id)?.createdAt;
        const dateB = stagesData?.stages.find(s => s.id === b.id)?.createdAt;
        
        if (dateA && dateB) {
          return new Date(dateA).getTime() - new Date(dateB).getTime();
        }
        return 0;
      });
      return allStages;
    }
    
    if (!workflowStagesData?.stages) {
      return [];
    }
    
    const orderedStages = [...workflowStagesData.stages]
      .sort((a, b) => a.order - b.order)
      .map(ws => {
        const fullStage = stages.find(s => s.id === ws.stage.id);
        return fullStage;
      })
      .filter((stage): stage is Stage => stage !== undefined);
    
    return orderedStages;
  }, [stages, selectedWorkflow, workflowStagesData, stagesData]);

  // Filter orders based on active filters
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      if (filters.artists.length > 0) {
        if (!order.assignedArtist || !filters.artists.includes(order.assignedArtist)) {
          return false;
        }
      }

      if (filters.organizations.length > 0) {
        if (!order.organization || !filters.organizations.includes(order.organization)) {
          return false;
        }
      }

      if (filters.statuses.length > 0) {
        if (!filters.statuses.includes(order.status)) {
          return false;
        }
      }

      return true;
    });
  }, [orders, filters]);

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, orderId: string, isExternal: boolean = false, isRevision: boolean = false) => {
    // Find the order being dragged
    const order = orders.find(o => o.id === orderId);
    
    // Prevent dragging if order has a workflow assigned
    if (order?.workflowId) {
      e.preventDefault();
      showToast('Cannot Move Order', 'Orders with assigned workflows cannot be moved manually', 'warning');
      return;
    }
    e.dataTransfer.setData('orderId', orderId);
    e.dataTransfer.setData('isExternal', isExternal.toString());
    e.dataTransfer.setData('isRevision', isRevision.toString());
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = async (e: React.DragEvent, stageId: string) => {
    e.preventDefault();
    const orderId = e.dataTransfer.getData('orderId');
    const isExternal = e.dataTransfer.getData('isExternal') === 'true';
    
    if (isExternal) {
      showToast('Invalid Drop', 'External orders can only be dropped in the Incoming Orders column', 'error');
      setDraggedOver(null);
      return;
    }
    
    const order = orders.find(o => o.id === orderId);
    
    if (!order) {
      console.error('Order not found');
      setDraggedOver(null);
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://192.168.18.92:5050'}/stage-logs/order/${orderId}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        const hasBeenInStage = data.stageLogs?.some(
          (log: any) => log.stageId === stageId && log.status === 'COMPLETED'
        );
        
        if (hasBeenInStage) {
          showToast(
            'Cannot move order to a previously completed stage. This order has already been through this stage.',
            'error'
          );
          setDraggedOver(null);
          return;
        }
      }
    } catch (error) {
      console.error('Error checking stage logs:', error);
    }

    const targetStage = stages.find(s => s.id === stageId);
    
    if (order.assignedArtist && targetStage?.assignedArtist && order.assignedArtist !== targetStage.assignedArtist) {
      setPendingOrderMove({
        orderId,
        targetStageId: stageId,
        currentArtistId: order.assignedArtist,
      });
      setShowArtistDialog(true);
      setDraggedOver(null);
      return;
    }

    try {
      const updateData: any = {
        currentStageId: stageId,
        stageStatus: 'NOT_YET_STARTED'
      };

      if (targetStage?.assignedArtist && !order.assignedArtist) {
        updateData.artistId = targetStage.assignedArtist;
      }

      await updateOrder({
        id: orderId,
        data: prepareOrderUpdateForBackend(updateData)
      }).unwrap();

      // Refetch orders after successful move
      refetchOrders();
      showToast('Success', 'Order moved successfully!', 'success');
      console.log('Order moved successfully');
    } catch (error) {
      console.error('Failed to move order:', error);
      showToast('Error', 'Failed to move order. Please try again.', 'error');
    }
    
    setDraggedOver(null);
  };

  const handleIncomingDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const orderId = e.dataTransfer.getData('orderId');
    const isExternal = e.dataTransfer.getData('isExternal') === 'true';
    const isRevision = e.dataTransfer.getData('isRevision') === 'true';
    
    setIncomingColumnHovered(false);
    
    if (isRevision) {
      // Convert revision request to regular order
      try {
        showToast('Converting...', 'Converting revision request to order...', 'info');
        console.log('Converting revision request with ID:', orderId);
        
        const result = await convertRevisionToOrder({
          id: orderId,
          data: {}
        }).unwrap();
        
        // Refetch orders and external orders after successful conversion
        refetchOrders();
        refetchExternalOrders();
        showToast('Success', 'Revision request converted successfully!', 'success');
        console.log('Revision converted:', result);
      } catch (error: any) {
        console.error('Failed to convert revision request:', error);
        showToast(
          error?.data?.msg || 'Failed to convert revision request. Please try again.', 
          'error'
        );
      }
    } else if (isExternal) {
      // Convert external order to regular order
      try {
        showToast('Converting...', 'Converting external order...', 'info');
        
        // Find the external order to get its organisationId
        const externalOrder = externalOrders.find((order: any) => order.id === orderId);
        
        if (!externalOrder) {
          showToast('Not Found', 'External order not found', 'error');
          return;
        }

        console.log('Converting external order with ID:', externalOrder.organisation?.id);
        
        const result = await convertToOrder({
          id: orderId,
          data: {
            // Pass the organisationId from the external order
            organisationId: externalOrder.organisation?.id
          }
        }).unwrap();
        
        // Refetch orders and external orders after successful conversion
        refetchOrders();
        refetchExternalOrders();
        showToast('Success', 'External order converted successfully!', 'success');
        console.log('Order converted:', result);
      } catch (error: any) {
        console.error('Failed to convert external order:', error);
        showToast(
          error?.data?.msg || 'Failed to convert external order. Please try again.', 
          'error'
        );
      }
    } else {
      // Move regular order back to unassigned
      try {
        await updateOrder({
          id: orderId,
          data: prepareOrderUpdateForBackend({ 
            currentStageId: undefined,
            stageStatus: 'NOT_YET_STARTED'
          })
        }).unwrap();
        
        // Refetch orders after moving to incoming
        refetchOrders();
        showToast('Success', 'Order moved to incoming!', 'success');
      } catch (error) {
        console.error('Failed to move order:', error);
        showToast('Error', 'Failed to move order. Please try again.', 'error');
      }
    }
  };

  const handleDragEnter = (e: React.DragEvent, target: 'incoming' | string) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    
    if (target === 'incoming') {
      setIncomingColumnHovered(true);
    } else {
      setDraggedOver(target);
    }
  };

  const handleDragOver = (e: React.DragEvent, target: 'incoming' | string) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    }
    
    if (target === 'incoming') {
      setIncomingColumnHovered(true);
    } else {
      setDraggedOver(target);
    }
  };

  const handleDragLeave = (e: React.DragEvent, target: 'incoming' | string) => {
    if (!e || !e.currentTarget) return;
    
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;
    
    if (x < rect.left || x >= rect.right || y < rect.top || y >= rect.bottom) {
      if (target === 'incoming') {
        setIncomingColumnHovered(false);
      } else {
        setDraggedOver(null);
      }
    }
  };

  // Artist reassignment handlers
  const handleArtistReassignConfirm = async (newArtistId: string | null) => {
    if (!pendingOrderMove) return;

    try {
      const updateData: any = {
        currentStageId: pendingOrderMove.targetStageId,
        stageStatus: 'NOT_YET_STARTED'
      };

      if (newArtistId) {
        updateData.artistId = newArtistId;
      }

      await updateOrder({
        id: pendingOrderMove.orderId,
        data: prepareOrderUpdateForBackend(updateData)
      }).unwrap();

      // Refetch orders after artist reassignment
      refetchOrders();
      showToast('Success', 'Order moved and artist reassigned!', 'success');
      console.log('Order moved and artist reassigned');
    } catch (error) {
      console.error('Failed to move order and reassign artist:', error);
      showToast('Error', 'Failed to move order. Please try again.', 'error');
    }

    setShowArtistDialog(false);
    setPendingOrderMove(null);
  };

  const handleArtistReassignCancel = () => {
    setShowArtistDialog(false);
    setPendingOrderMove(null);
  };

  // Artist assignment handler
  const handleAssignArtist = async (orderId: string, artistId: string) => {
    try {
      await assignArtistMutation({
        id: orderId,
        data: { artistId }
      }).unwrap();
      
      // Refetch orders after artist assignment
      refetchOrders();
      showToast('Success', 'Artist assigned successfully!', 'success');
      console.log('Artist assigned successfully');
    } catch (error) {
      console.error('Failed to assign artist:', error);
      showToast('Error', 'Failed to assign artist. Please try again.', 'error');
    }
  };

  // Stage status update handler
  const handleUpdateStageStatus = async (orderId: string, stageStatus: 'NOT_YET_STARTED' | 'STARTED' | 'COMPLETED' | 'PAUSE' | 'RESUME') => {
    try {
      await updateOrder({
        id: orderId,
        data: prepareOrderUpdateForBackend({ stageStatus })
      }).unwrap();
      
      // Refetch orders after stage status update
      refetchOrders();
      
      // Different messages for different status changes
      let message = 'Status updated successfully!';
      if (stageStatus === 'STARTED') {
        message = 'Work started successfully!';
      } else if (stageStatus === 'COMPLETED') {
        message = 'Order marked as completed!';
      } else if (stageStatus === 'PAUSE') {
        message = 'Order paused successfully!';
      } else if (stageStatus === 'RESUME') {
        message = 'Order resumed successfully!';
      }
      
      showToast('Status Updated', message, 'success');
      console.log('Stage status updated successfully');
    } catch (error) {
      console.error('Failed to update stage status:', error);
      showToast('Error', 'Failed to update status. Please try again.', 'error');
    }
  };

  // ADD THIS: Cover image handlers
  const handleAddCoverImage = (orderId: string) => {
    setSelectedOrderForCoverImage(orderId);
  };

  const handleCloseCoverImageDialog = () => {
    setSelectedOrderForCoverImage(null);
  };

  // Filter handler
  const handleFilterChange = (newFilters: Filters) => {
    setFilters(newFilters);
  };

  // Workflow handler
  const handleWorkflowChange = (workflowId: string | null) => {
    setSelectedWorkflow(workflowId);
  };

  // Stage management
  const handleCreateStage = async () => {
    if (newStageName.trim()) {
      try {
        const newStageResult = await createStage({
          name: newStageName.trim(),
          color: newStageColor,
        }).unwrap();
        
        if (selectedWorkflow && newStageResult.stage) {
          const maxOrder = workflowStagesData?.stages?.length || 0;
          
          await addStageToWorkflowMutation({
            workflowId: selectedWorkflow,
            data: {
              stageId: newStageResult.stage.id,
              order: maxOrder
            }
          }).unwrap();
        }
        
        setNewStageName('');
        setNewStageColor('blue');
        setShowNewStageForm(false);
        
        showToast('Stage created successfully!', 'success');
        console.log('Stage created successfully');
      } catch (error) {
        console.error('Failed to create stage:', error);
        showToast('Failed to create stage. Please try again.', 'error');
      }
    }
  };

  const handleDeleteStage = async (stageId: string) => {
    if (window.confirm('Are you sure you want to delete this stage? Orders in this stage will be moved to unassigned.')) {
      try {
        const ordersInStage = orders.filter(order => order.stage === stageId);
        await Promise.all(
          ordersInStage.map(order =>
            updateOrder({
              id: order.id,
              data: prepareOrderUpdateForBackend({ currentStageId: undefined })
            }).unwrap()
          )
        );
        
        await deleteStage(stageId).unwrap();
        // Refetch orders after stage deletion
        refetchOrders();
        console.log('Stage deleted successfully');
      } catch (error) {
        console.error('Failed to delete stage:', error);
      }
    }
  };

  const handleCancelStageCreation = () => {
    setShowNewStageForm(false);
    setNewStageName('');
    setNewStageColor('blue');
  };

  // Computed values
  const unassignedOrders = filteredOrders.filter(order => order.status === 'pending');  
  const completedOrders = filteredOrders.filter(order => order.status === 'complete');
  const uploadedOrders = filteredOrders.filter(order => order.status === 'uploaded');
  const getStageOrders = (stageId: string) =>
    filteredOrders.filter(
      order => order.stage === stageId && order.status !== 'complete' && order.status !== 'uploaded'
    );

  // ADD THIS: Find selected order for dialog
  const selectedOrder = orders.find(o => o.id === selectedOrderForCoverImage);

  // Loading state
  if (ordersLoading || stagesLoading || workflowsLoading || usersLoading) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Loading order management system...</p>
        </div>
      </div>
    );
  }
  
  const isWorkflowStagesLoading = selectedWorkflow && workflowStagesLoading;

  // Error state
  if (ordersError) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to load orders</h2>
          <p className="text-gray-600">Please check your connection and try again.</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      <PageHeader totalOrders={orders.length} totalStages={stages.length} title="Stage Movement" description="Track and manage orders through different stages" />
      
      <FilterPanel
        artists={artists}
        organizations={organizations}
        filters={filters}
        onFilterChange={handleFilterChange}
        totalOrders={orders.length}
        filteredCount={filteredOrders.length}
        workflows={workflows}
        selectedWorkflow={selectedWorkflow}
        onWorkflowChange={handleWorkflowChange}
        showExternalIncoming={showExternalIncoming}
        setShowExternalIncoming={setShowExternalIncoming}
        showCompleted={showCompleted}
        setShowCompleted={setShowCompleted}
        showUploaded={showUploaded}
        setShowUploaded={setShowUploaded}
      />

      <div className="flex-1 flex p-8 gap-6 overflow-hidden">
        {showExternalIncoming && user?.role === 'ADMIN' && (
          <>
            <ExternalOrdersColumn 
              orders={externalOrders}
              revisionRequests={revisionRequests}
              onDragStart={handleDragStart}
            />

            <IncomingOrdersColumn 
              orders={unassignedOrders}
              artists={artists}
              onDragStart={handleDragStart}
              onAssignArtist={handleAssignArtist}
              onUpdateStageStatus={handleUpdateStageStatus}
              onDrop={handleIncomingDrop}
              onDragOver={(e) => handleDragOver(e, 'incoming')}
              onDragEnter={(e) => handleDragEnter(e, 'incoming')}
              onDragLeave={(e) => handleDragLeave(e, 'incoming')}
              isHovered={incomingColumnHovered}
              onAddCoverImage={handleAddCoverImage} // ADD THIS
              onRefetch={refetchOrders}
            />
          </>
        )}

        {showCompleted && user?.role === 'ADMIN' && (
          <CompletedOrdersColumn
            orders={completedOrders}
            artists={artists}
            onAddCoverImage={handleAddCoverImage}
            onRefetch={refetchOrders}
          />
        )}

        {showUploaded && user?.role === 'ADMIN' && (
          <UploadedOrdersColumn
            orders={uploadedOrders}
            artists={artists}
            onAddCoverImage={handleAddCoverImage}
            onRefetch={refetchOrders}
          />
        )}

        <div className="flex-1 overflow-x-auto">
          <div className="flex gap-6 h-full min-w-max">
            {isWorkflowStagesLoading ? (
              <div className="flex items-center justify-center w-full h-full">
                <div className="text-center">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
                  <p className="text-sm text-gray-600">Loading workflow stages...</p>
                </div>
              </div>
            ) : visibleStages.length === 0 && selectedWorkflow ? (
              <div className="flex items-center justify-center w-full h-full">
                <div className="text-center">
                  <div className="text-gray-400 text-4xl mb-2">📋</div>
                  <p className="text-gray-600">This workflow has no stages</p>
                  <p className="text-sm text-gray-500 mt-1">Select a different workflow or add stages to this one</p>
                </div>
              </div>
            ) : (
              <>
                {visibleStages.map(stage => (
                  <StageColumn
                    key={stage.id}
                    stage={stage}
                    orders={getStageOrders(stage.id)}
                    artists={artists}
                    isHovered={draggedOver === stage.id}
                    onDragStart={(e, orderId) => handleDragStart(e, orderId, false)}
                    onDrop={(e) => handleDrop(e, stage.id)}
                    onDragOver={(e) => handleDragOver(e, stage.id)}
                    onDragEnter={(e) => handleDragEnter(e, stage.id)}
                    onDragLeave={(e) => handleDragLeave(e, stage.id)}
                    onDelete={handleDeleteStage}
                    onAssignArtist={handleAssignArtist}
                    onUpdateStageStatus={handleUpdateStageStatus}
                    onAddCoverImage={handleAddCoverImage} // ADD THIS
                    onRefetch={refetchOrders}
                  />
                ))}

                {showNewStageForm ? (
                  <AddStageForm
                    stageName={newStageName}
                    stageColor={newStageColor}
                    colorOptions={COLOR_OPTIONS}
                    onNameChange={setNewStageName}
                    onColorChange={setNewStageColor}
                    onCreate={handleCreateStage}
                    onCancel={handleCancelStageCreation}
                  />
                ) : (
                  <AddStageButton onClick={() => setShowNewStageForm(true)} />
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Artist Reassignment Dialog */}
      <ArtistReassignDialog
        isOpen={showArtistDialog}
        currentArtist={artists.find(a => a.id === pendingOrderMove?.currentArtistId)}
        artists={artists}
        onConfirm={handleArtistReassignConfirm}
        onCancel={handleArtistReassignCancel}
      />

      {/* ADD THIS: Cover Image Upload Dialog */}
      {selectedOrderForCoverImage && (
        <CoverImageUploadDialog
          orderId={selectedOrderForCoverImage}
          isOpen={true}
          onClose={handleCloseCoverImageDialog}
          existingImage={selectedOrder?.coverImage}
        />
      )}
    </div>
  );
}

export default withAuth(OrdersPage);
