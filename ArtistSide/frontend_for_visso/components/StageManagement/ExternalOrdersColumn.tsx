import React from 'react';
import { ExternalOrder } from '@/redux/apis/externalOrderApi';
import { RevisionRequest } from '@/redux/apis/revisionApi';

interface ExternalOrdersColumnProps {
    orders: ExternalOrder[];
    revisionRequests: RevisionRequest[];
    onDragStart: (e: React.DragEvent, orderId: string, isExternal: boolean, isRevision: boolean) => void;
}

export default function ExternalOrdersColumn({ 
    orders, 
    revisionRequests,
    onDragStart,
}: ExternalOrdersColumnProps) {
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING_REVIEW':
                return 'bg-yellow-100 text-yellow-700';
            case 'REVIEWED':
                return 'bg-blue-100 text-blue-700';
            case 'APPROVED':
                return 'bg-green-100 text-green-700';
            case 'REJECTED':
                return 'bg-red-100 text-red-700';
            case 'CONVERTED':
                return 'bg-purple-100 text-purple-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'URGENT':
                return 'bg-red-100 text-red-700 border-red-300';
            case 'HIGH':
                return 'bg-orange-100 text-orange-700 border-orange-300';
            case 'MEDIUM':
                return 'bg-yellow-100 text-yellow-700 border-yellow-300';
            case 'LOW':
                return 'bg-green-100 text-green-700 border-green-300';
            default:
                return 'bg-gray-100 text-gray-700 border-gray-300';
        }
    };

    return (
        <div className="w-80 shrink-0">
            <div className="bg-gray-600 rounded-lg border border-gray-200 shadow-sm h-full flex flex-col">
                <div className="border-b border-gray-200 p-4 shrink-0">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-white">External Orders</h2>
                        <span className="px-2.5 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                            {orders.filter(order => order.status !== 'CONVERTED').length + revisionRequests.filter(rev => !rev.converted).length}
                        </span>
                    </div>
                    <p className="text-xs text-gray-200 mt-1">Drag to convert to order</p>
                </div>
                <div className="p-4 space-y-3 overflow-y-auto flex-1">
                    {orders.length === 0 && revisionRequests.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-4xl mb-2">📋</div>
                            <p className="text-sm text-gray-500">No external orders or revisions</p>
                        </div>
                    ) : (
                        <>
                            {/* External Orders */}
                            {orders
                                .filter(order => order.status !== 'CONVERTED')
                                .map(order => (
                                    <div
                                        key={`external-${order.id}`}
                                        draggable
                                        onDragStart={(e) => onDragStart(e, order.id, true, false)}
                                        className="bg-white border-2 border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-move hover:border-blue-300"
                                    >
                                        <div className="flex items-start justify-between gap-2 mb-2">
                                            <div className="flex items-center gap-2 flex-1">
                                                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">EXT</span>
                                                <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 flex-1">
                                                    {order.title}
                                                </h3>
                                            </div>
                                            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getPriorityColor(order.priority)} border shrink-0`}>
                                                {order.priority}
                                            </span>
                                        </div>
                                        
                                        {order.description && (
                                            <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                                                {order.description}
                                            </p>
                                        )}

                                        <div className="flex items-center justify-between mb-2">
                                            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                                                {order.status.replace(/_/g, ' ')}
                                            </span>
                                            <span className="text-xs text-gray-500">
                                                #{order.externalOrderNumber}
                                            </span>
                                        </div>

                                        <div className="space-y-1">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-gray-500">Client:</span>
                                                <span className="font-medium text-gray-700">{order.clientFullName}</span>
                                            </div>
                                            
                                            {order.artistFullName && (
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="text-gray-500">Artist:</span>
                                                    <span className="font-medium text-gray-700">{order.artistFullName}</span>
                                                </div>
                                            )}

                                            {order.deadline && (
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="text-gray-500">Deadline:</span>
                                                    <span className="font-medium text-gray-700">
                                                        {new Date(order.deadline).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            )}

                                            {order._count && (
                                                <div className="flex items-center gap-3 text-xs text-gray-500 mt-2 pt-2 border-t border-gray-100">
                                                    <span>📎 {order._count.files} files</span>
                                                    <span>🔗 {order._count.referenceLinks} links</span>
                                                    <span>💬 {order._count.comments} comments</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            
                            {/* Revision Requests */}
                            {revisionRequests
                                .filter(revision => !revision.converted)
                                .map(revision => (
                                    <div
                                        key={`revision-${revision.id}`}
                                        draggable
                                        onDragStart={(e) => onDragStart(e, revision.id, false, true)}
                                        className="bg-amber-50 border-2 border-amber-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-move hover:border-amber-400"
                                    >
                                        <div className="flex items-start justify-between gap-2 mb-2">
                                            <div className="flex items-center gap-2 flex-1">
                                                <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">REV</span>
                                                <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 flex-1">
                                                    {revision.order?.title || revision.externalOrder?.title || 'Revision Request'}
                                                </h3>
                                            </div>
                                            <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-amber-100 text-amber-700 border border-amber-300 shrink-0">
                                                v{revision.forVersion} → v{revision.nextVersion}
                                            </span>
                                        </div>
                                        
                                        {revision.revisionNotes && (
                                            <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                                                {revision.revisionNotes}
                                            </p>
                                        )}

                                        <div className="flex items-center justify-between mb-2">
                                            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                                                revision.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                                                revision.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' :
                                                revision.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                                                'bg-gray-100 text-gray-700'
                                            }`}>
                                                {revision.status}
                                            </span>
                                        </div>

                                        <div className="space-y-1">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-gray-500">Requester:</span>
                                                <span className="font-medium text-gray-700">{revision.requester?.name || 'Unknown'}</span>
                                            </div>
                                            
                                            {revision.service && (
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="text-gray-500">Service:</span>
                                                    <span className="font-medium text-gray-700">{revision.service.serviceName}</span>
                                                </div>
                                            )}

                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-gray-500">Created:</span>
                                                <span className="font-medium text-gray-700">
                                                    {new Date(revision.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>

                                            {(revision._count?.revisionFiles || revision._count?.revisionReferenceLinks) && (
                                                <div className="flex items-center gap-3 text-xs text-gray-500 mt-2 pt-2 border-t border-gray-100">
                                                    <span>📎 {revision._count?.revisionFiles || 0} files</span>
                                                    <span>🔗 {revision._count?.revisionReferenceLinks || 0} links</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}