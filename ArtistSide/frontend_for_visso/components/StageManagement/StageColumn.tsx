import React from 'react';
import { Stage, Order, Artist } from '../../types';
import { getStageColorClasses, getStageColorBg } from '../../utils';
import OrderCard from './OrderCard';

interface StageColumnProps {
    stage: Stage;
    orders: Order[];
    artists: Artist[];
    isHovered: boolean;
    onDragStart: (e: React.DragEvent, orderId: string) => void;
    onDrop: (e: React.DragEvent, stageId: string) => void;
    onDragOver: (e: React.DragEvent) => void;
    onDragEnter: (stageId: string) => void;
    onDragLeave: () => void;
    onDelete: (stageId: string) => void;
    onAssignArtist: (orderId: string, artistId: string) => void;
    onUpdateStageStatus?: (orderId: string, stageStatus: 'NOT_YET_STARTED' | 'STARTED' | 'COMPLETED') => void;
    onUpdateOrder?: (orderId: string, updatedData: Partial<Order>) => void;
    onAddCoverImage?: (orderId: string) => void; // NEW: Add this prop
    onRefetch?: () => void;
}

export default function StageColumn({
    stage,
    orders,
    artists,
    isHovered,
    onDragStart,
    onDrop,
    onDragOver,
    onDragEnter,
    onDragLeave,
    onDelete,
    onAssignArtist,
    onUpdateStageStatus,
    onUpdateOrder,
    onAddCoverImage, // NEW: Destructure the prop
    onRefetch,
}: StageColumnProps) {
    return (
        <div className="w-80 shrink-0 bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col h-full">
            <div className={`border-b border-gray-200 p-4 shrink-0 bg-gradient-to-r ${getStageColorClasses(stage.color)} rounded-t-lg`}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                        <h3 className="font-semibold text-white">{stage.name}</h3>
                        <span className="px-2.5 py-0.5 text-xs font-medium bg-white bg-opacity-20 text-black rounded-full">
                            {orders.length}
                        </span>
                    </div>
                    <button
                        onClick={() => onDelete(stage.id)}
                        className="ml-2 p-1 hover:bg-white hover:bg-opacity-20 rounded transition-colors"
                        title="Delete stage"
                    >
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            </div>

            <div
                onDrop={(e) => onDrop(e, stage.id)}
                onDragOver={onDragOver}
                onDragEnter={() => onDragEnter(stage.id)}
                onDragLeave={onDragLeave}
                className={`flex-1 p-4 space-y-3 overflow-y-auto transition-colors ${
                    isHovered ? `${getStageColorBg(stage.color)} border-2 border-dashed border-${stage.color}-400` : ''
                }`}
            >
                {orders.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-sm text-gray-400">Drop orders here</p>
                    </div>
                ) : (
                    orders.map(order => (
                        <OrderCard 
                            key={order.id} 
                            order={order}
                            artists={artists}
                            onDragStart={onDragStart}
                            onAssignArtist={onAssignArtist}
                            onUpdateStageStatus={onUpdateStageStatus}
                            onUpdateOrder={onUpdateOrder}
                            onAddCoverImage={onAddCoverImage} // NEW: Pass the handler
                            onRefetch={onRefetch}
                            isIncoming={false}
                        />
                    ))
                )}
            </div>
        </div>
    );
}