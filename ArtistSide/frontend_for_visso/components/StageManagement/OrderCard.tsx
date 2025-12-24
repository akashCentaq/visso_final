import React, { useState, useRef, useEffect } from 'react';
import { Order, Artist } from '../../types';
import { getPriorityColor, getStageStatusLabel, getStageStatysColor, getStatusColor, getStatusLabel } from '../../utils';
import { Info, Pencil, ImagePlus } from 'lucide-react';
import OrderDetailsDialog from './OrderDetailsDialog';
import EditOrderDialog from './EditOrderDialog';
import { useGetCoverImageQuery } from '@/redux/apis/coverImageApi';

interface OrderCardProps {
    order: Order;
    artists: Artist[];
    onDragStart: (e: React.DragEvent, orderId: string) => void;
    onAssignArtist: (orderId: string, artistId: string) => void;
    onUpdateStageStatus?: (orderId: string, stageStatus: 'NOT_YET_STARTED' | 'STARTED' | 'COMPLETED' | 'PAUSE' | 'RESUME') => void;
    onUpdateOrder?: (orderId: string, updatedData: Partial<Order>) => void;
    onAddCoverImage?: (orderId: string) => void;
    onRefetch?: () => void;
    isIncoming?: boolean;
}

export default function OrderCard({ 
    order, 
    artists, 
    onDragStart, 
    onAssignArtist, 
    onUpdateStageStatus,
    onUpdateOrder,
    onAddCoverImage,
    onRefetch,
    isIncoming = false
}: OrderCardProps) {
    console.log('Rendering OrderCard for order:', order);
    const [showDropdown, setShowDropdown] = useState(false);
    const [showDialog, setShowDialog] = useState(false);
    const [showEditDialog, setShowEditDialog] = useState(false);
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);
    const [pendingStatusUpdate, setPendingStatusUpdate] = useState<'STARTED' | 'COMPLETED' | 'PAUSE' | 'RESUME' | null>(null);
    const [imageError, setImageError] = useState(false);
    const [imageLoading, setImageLoading] = useState(true);
    const [selectedOrderId, setSelectedOrderId] = useState(order.id);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Fetch cover image data
    const { data: coverImageData } = useGetCoverImageQuery(selectedOrderId, {
        skip: !selectedOrderId
    });

    const coverImage = coverImageData?.coverImage;
    const assignedArtist = artists.find(artist => artist.id === order.assignedArtist);

    const user = localStorage.getItem('user');
    const parsedUser = user ? JSON.parse(user) : null;
    const isArtist = parsedUser?.role === 'ARTIST';
    const isAdmin = parsedUser?.role === 'ADMIN' || parsedUser?.role === 'SUPER_ADMIN';

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };

        if (showDropdown) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showDropdown]);

    const handleAssignClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setShowDropdown(!showDropdown);
    };

    const handleArtistSelect = (artistId: string) => {
        onAssignArtist(order.id, artistId);
        setShowDropdown(false);
    };

    const handleStageStatusUpdate = (e: React.MouseEvent, newStatus: 'STARTED' | 'COMPLETED' | 'PAUSE' | 'RESUME') => {
        e.stopPropagation();
        setPendingStatusUpdate(newStatus);
        setShowConfirmDialog(true);
    };

    const handleConfirmStatusUpdate = () => {
        if (onUpdateStageStatus && pendingStatusUpdate) {
            onUpdateStageStatus(order.id, pendingStatusUpdate);
        }
        setShowConfirmDialog(false);
        setPendingStatusUpdate(null);
    };

    const handleCancelStatusUpdate = () => {
        setShowConfirmDialog(false);
        setPendingStatusUpdate(null);
    };

    const getConfirmationMessage = () => {
        switch (pendingStatusUpdate) {
            case 'STARTED':
                return 'Are you sure you want to start working on this order?';
            case 'COMPLETED':
                return 'Are you sure you want to mark this order as completed?';
            case 'PAUSE':
                return 'Are you sure you want to pause this order?';
            case 'RESUME':
                return 'Are you sure you want to resume this order?';
            default:
                return 'Are you sure you want to proceed?';
        }
    };

    const handleInfoClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        console.log('Info button clicked for order:', order.id);
        console.log('Current user:', parsedUser);
        console.log('Assigned artist:', order.assignedArtist);
        console.log('Is assigned to current user:', isAssignedToCurrentUser);
        setShowDialog(true);
    };

    const handleEditClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setShowEditDialog(true);
    };

    const handleSaveEdit = (orderId: string, updatedData: Partial<Order>) => {
        if (onUpdateOrder) {
            onUpdateOrder(orderId, updatedData);
        }
    };

    const handleAddCoverImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (onAddCoverImage) {
            onAddCoverImage(order.id);
        }
    };

    useEffect(() => {
        setImageError(false);
        setImageLoading(true);
    }, [coverImage?.imageUrl]);

    const handleImageError = () => {
        console.error('Failed to load image:', coverImage?.imageUrl);
        console.error('Image error event triggered');
        setImageError(true);
        setImageLoading(false);
    };

    const handleImageLoad = () => {
        setImageLoading(false);
    };

    const isDraggable = isAdmin && !order.workflowId;
    const isAssignedToCurrentUser = parsedUser?.id === order.assignedArtist;
    console.log('current user id:', parsedUser?.id);
    console.log('assigned artist id:', order.assignedArtist);
    console.log('is assigned to current user:', isAssignedToCurrentUser);

    return (
        <>
            <div
                draggable={isDraggable}
                onDragStart={(e) => isDraggable && onDragStart(e, order.id)}
                className={`bg-white border border-gray-200 rounded-lg ${isDraggable ? 'cursor-move' : 'cursor-default'} hover:border-gray-300 hover:shadow-md transition-all group overflow-hidden`}
            >
                {/* Cover Image Section */}
                {coverImage?.imageUrl && !imageError ? (
                    <div className="w-full h-32 bg-gray-100 relative overflow-hidden">
                        <img
                            src={coverImage.imageUrl}
                            alt={coverImage.imageName || 'Order cover'}
                            onError={handleImageError}
                            onLoad={handleImageLoad}
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                display: 'block'
                            }}
                        />
                    </div>
                ) : (
                    isAdmin && (
                        <button
                            onClick={handleAddCoverImage}
                            className="relative w-full h-32 bg-gradient-to-br from-gray-50 to-gray-100 border-b
                                    border-gray-200 flex flex-col items-center justify-center"
                        >
                            <ImagePlus className="w-8 h-8 text-gray-400" />
                            <span className="text-xs font-medium text-gray-400">Add Cover Image</span>
                        </button>
                    )
                )}

                {/* Card Content */}
                <div className="p-3">
                    <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                            <p className="font-semibold text-gray-900 text-sm">{order.orderNumber}</p>
                            <p className="text-xs text-gray-600 mt-0.5">Client: {order.customerName}</p>
                            {/* <p className="text-xs text-gray-600 mt-0.5">
                                {order.description && order.description.split(' ').length > 20
                                    ? order.description.split(' ').slice(0, 20).join(' ') + '...'
                                    : order.description}
                            </p> */}
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            {isIncoming && isAdmin && (
                                <button
                                    onClick={handleEditClick}
                                    className="p-1 rounded hover:bg-gray-100"
                                    title="Edit order"
                                >
                                    <Pencil className="w-4 h-4 text-gray-500" />
                                </button>
                            )}
                            
                            <button
                                onClick={handleInfoClick}
                                className="p-1 rounded hover:bg-gray-100"
                                title="View details"
                            >
                                <Info className="w-4 h-4 text-gray-500" />
                            </button>

                            {isAdmin && (
                                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
                                </svg>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                        {order.priority && (
                            <span className={`px-2 py-0.5 text-xs font-medium rounded ${getPriorityColor(order.priority)}`}>
                                {order.priority}
                            </span>
                        )}
                        <span className={`px-2 py-0.5 text-xs font-medium rounded border ${getStageStatysColor(order.stageStatus)}`}>
                            {getStageStatusLabel(order.stageStatus)}
                        </span>
                        <span className="text-sm font-semibold text-gray-900 ml-auto">
                            {order.createdDate}
                        </span>
                    </div>

                    {/* {!isArtist && (
                        <div className="relative mt-2 pt-2 border-t border-gray-100" ref={dropdownRef}>
                            {assignedArtist ? (
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white text-xs font-semibold">
                                            {assignedArtist.name.split(' ').map(n => n[0]).join('')}
                                        </div>
                                        <div>
                                            <p className="text-xs font-medium text-gray-900">{assignedArtist.name}</p>
                                            {assignedArtist.specialty && (
                                                <p className="text-xs text-gray-500">{assignedArtist.specialty}</p>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleAssignClick}
                                        className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                                    >
                                        Change
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={handleAssignClick}
                                    className="w-full px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 transition-colors flex items-center justify-center gap-1"
                                >
                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                    Assign Order
                                </button>
                            )}

                            {showDropdown && (
                                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto">
                                    {artists.length === 0 ? (
                                        <div className="px-3 py-2 text-xs text-gray-500 text-center">
                                            No artists available
                                        </div>
                                    ) : (
                                        artists.map((artist) => (
                                            <button
                                                key={artist.id}
                                                onClick={() => handleArtistSelect(artist.id)}
                                                className={`w-full px-3 py-2 text-left hover:bg-gray-50 transition-colors flex items-center gap-2 ${
                                                    artist.id === order.assignedArtist ? 'bg-blue-50' : ''
                                                }`}
                                            >
                                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                                                    {artist.name.split(' ').map(n => n[0]).join('')}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-medium text-gray-900 truncate">{artist.name}</p>
                                                    {artist.specialty && (
                                                        <p className="text-xs text-gray-500 truncate">{artist.specialty}</p>
                                                    )}
                                                </div>
                                                {artist.id === order.assignedArtist && (
                                                    <svg className="w-4 h-4 text-blue-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                )}
                                            </button>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    )} */}

                    {isArtist && isAssignedToCurrentUser && (
                        <div className="mt-2 pt-2 border-t border-gray-100">
                            {order.stageStatus === 'NOT_YET_STARTED' && (
                                <button
                                    onClick={(e) => handleStageStatusUpdate(e, 'STARTED')}
                                    className="w-full px-3 py-2 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded transition-colors flex items-center justify-center gap-1"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Start Work
                                </button>
                            )}

                            {order.stageStatus === 'STARTED' && (
                                <div className="flex gap-2">
                                    <button
                                        onClick={(e) => handleStageStatusUpdate(e, 'COMPLETED')}
                                        className="flex-1 px-3 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors flex items-center justify-center gap-1"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        Mark as Completed
                                    </button>
                                    <button
                                        onClick={(e) => handleStageStatusUpdate(e, 'PAUSE')}
                                        className="flex-1 px-3 py-2 text-xs font-medium text-white bg-orange-600 hover:bg-orange-700 rounded transition-colors flex items-center justify-center gap-1"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        Pause
                                    </button>
                                </div>
                            )}

                            {order.stageStatus === 'PAUSE' && (
                                <button
                                    onClick={(e) => handleStageStatusUpdate(e, 'RESUME')}
                                    className="w-full px-3 py-2 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded transition-colors flex items-center justify-center gap-1"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Resume
                                </button>
                            )}

                            {order.stageStatus === 'COMPLETED' && (
                                <button
                                    disabled
                                    className="w-full px-3 py-2 text-xs font-medium text-gray-500 bg-gray-100 rounded cursor-not-allowed flex items-center justify-center gap-1"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    Completed
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <OrderDetailsDialog
                order={{ ...order, id: selectedOrderId }}
                isOpen={showDialog}
                onClose={() => {
                    setShowDialog(false);
                    setSelectedOrderId(order.id); // Reset to original order when closing
                }}
                onOrderChange={(newOrderId) => {
                    setSelectedOrderId(newOrderId);
                }}
            />

            <EditOrderDialog
                order={order}
                isOpen={showEditDialog}
                onClose={() => setShowEditDialog(false)}
                onRefetch={onRefetch}
            />

            {/* Confirmation Dialog */}
            {showConfirmDialog && (
                <div className="fixed inset-0 bg-black/40 bg-opacity-50 flex items-center justify-center z-50" onClick={handleCancelStatusUpdate}>
                    <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Confirm Action</h3>
                        <p className="text-gray-600 mb-6">{getConfirmationMessage()}</p>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={handleCancelStatusUpdate}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmStatusUpdate}
                                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors"
                            >
                                Confirm
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}