import React from 'react';
import { Order, Artist } from '../../types';
import OrderCard from './OrderCard';

interface IncomingOrdersColumnProps {
    orders: Order[];
    artists: Artist[];
    onDragStart: (e: React.DragEvent, orderId: string, isExternal: boolean) => void;
    onAssignArtist: (orderId: string, artistId: string) => void;
    onUpdateStageStatus?: (orderId: string, stageStatus: 'NOT_YET_STARTED' | 'STARTED' | 'COMPLETED') => void;
    onUpdateOrder?: (orderId: string, updatedData: Partial<Order>) => void;
    onAddCoverImage?: (orderId: string) => void;
    onRefetch?: () => void;
    onDrop?: (e: React.DragEvent) => void;
    onDragOver?: (e: React.DragEvent) => void;
    onDragEnter?: (e: React.DragEvent) => void;
    onDragLeave?: (e: React.DragEvent) => void;
    isHovered?: boolean;
}

export default function IncomingOrdersColumn({ 
    orders, 
    artists, 
    onDragStart, 
    onAssignArtist,
    onUpdateStageStatus,
    onUpdateOrder,
    onAddCoverImage,
    onRefetch,
    onDrop,
    onDragOver,
    onDragEnter,
    onDragLeave,
    isHovered = false
}: IncomingOrdersColumnProps) {
    return (
        <div className="w-80 shrink-0">
            <div 
                className={`bg-gray-600 rounded-lg border-2 shadow-sm h-full flex flex-col transition-all ${
                    isHovered 
                        ? 'border-blue-500 bg-blue-50 shadow-lg' 
                        : 'border-gray-200'
                }`}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragEnter={onDragEnter}
                onDragLeave={onDragLeave}
            >
                <div className="border-b border-gray-200 p-4 shrink-0">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-white">Incoming Orders</h2>
                        <span className="px-2.5 py-0.5 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">
                            {orders.length}
                        </span>
                    </div>
                    <p className="text-xs text-gray-200 mt-1">Drop external orders here</p>
                </div>
                <div className="p-4 space-y-3 overflow-y-auto flex-1">
                    {orders.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-4xl mb-2">📦</div>
                            <p className="text-sm text-gray-500">All orders assigned</p>
                            {isHovered && (
                                <p className="text-xs text-blue-600 mt-2">Drop here to convert</p>
                            )}
                        </div>
                    ) : (
                        orders.map(order => (
                            <OrderCard 
                                key={order.id} 
                                order={order}
                                artists={artists}
                                onDragStart={(e) => onDragStart(e, order.id, false)}
                                onAssignArtist={onAssignArtist}
                                onUpdateStageStatus={onUpdateStageStatus}
                                onUpdateOrder={onUpdateOrder}
                                onAddCoverImage={onAddCoverImage}
                                onRefetch={onRefetch}
                                isIncoming={true}
                            />
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}