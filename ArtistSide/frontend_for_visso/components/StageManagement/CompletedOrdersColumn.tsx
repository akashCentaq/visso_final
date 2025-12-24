import React from 'react';
import { Order, Artist } from '../../types';
import OrderCard from './OrderCard';

interface CompletedOrdersColumnProps {
    orders: Order[];
    artists: Artist[];
    onAddCoverImage?: (orderId: string) => void;
    onRefetch?: () => void;
}

export default function CompletedOrdersColumn({ 
    orders, 
    artists,
    onAddCoverImage,
    onRefetch
}: CompletedOrdersColumnProps) {
    return (
        <div className="w-80 shrink-0">
            <div className="bg-gray-600 rounded-lg border border-gray-200 shadow-sm h-full flex flex-col">
                <div className="border-b border-gray-200 p-4 shrink-0 bg-gradient-to-r from-green-500 to-green-600 rounded-t-lg">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-white">Completed Orders</h2>
                        <span className="px-2.5 py-0.5 text-xs font-medium bg-white bg-opacity-20 text-black rounded-full">
                            {orders.length}
                        </span>
                    </div>
                    <p className="text-xs text-white text-opacity-90 mt-1">Successfully finished orders</p>
                </div>
                <div className="p-4 space-y-3 overflow-y-auto flex-1">
                    {orders.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-4xl mb-2">✅</div>
                            <p className="text-sm text-gray-500">No completed orders yet</p>
                        </div>
                    ) : (
                        orders.map(order => (
                            <div key={order.id} className="opacity-100">
                                <OrderCard 
                                    order={order}
                                    artists={artists}
                                    onDragStart={() => {}} // Completed orders shouldn't be draggable
                                    onAssignArtist={() => {}} // No reassignment for completed orders
                                    onAddCoverImage={onAddCoverImage}
                                    onRefetch={onRefetch}
                                />
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}