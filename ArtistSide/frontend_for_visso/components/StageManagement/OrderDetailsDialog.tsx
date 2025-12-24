import React, { useState } from 'react';
import { X, Calendar, CheckSquare, Paperclip, MessageSquare, User, Clock, Link as LinkIcon, FileText, Image, Download, Trash2, PlayCircle, PauseCircle, CheckCircle, Circle, ImagePlus, History, Package, ArrowRight, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { useGetCompleteOrderDetailsQuery } from '@/redux/apis/orderApi';
import { useGetCoverImageQuery } from '@/redux/apis/coverImageApi';
import { useGetAssignmentsByOrderQuery } from '@/redux/apis/workflowStageAssignmentApi';
import { useGetStageLogsByOrderQuery, useGetBreakLogsByStageLogQuery } from '@/redux/apis/stageLogApi';
import OrderComments from './OrderComments';
import CoverImageUploadDialog from './CoverImageUploadDialog';
import { useGetOrderVersionMappingQuery } from '@/redux/apis/externalOrderApi';
import { useEffect } from 'react';

interface OrderDetailsDialogProps {
    order: any;
    isOpen: boolean;
    onClose: () => void;
    onOrderChange?: (orderId: string) => void;
}

// Component to fetch and display break logs inline in timeline for a specific stage log
interface StageBreakLogsInlineProps {
    stageLogId: string;
}

const StageBreakLogsInline: React.FC<StageBreakLogsInlineProps> = ({ stageLogId }) => {
    const { data: breakLogs, isLoading } = useGetBreakLogsByStageLogQuery(stageLogId);

    if (isLoading) {
        return (
            <div className="mt-3 pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-500">Loading break logs...</p>
            </div>
        );
    }

    if (!breakLogs || breakLogs.length === 0) {
        return null;
    }

    const totalBreakDuration = breakLogs.reduce((sum, breakLog) => sum + (breakLog.duration || 0), 0);

    return (
        <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex items-center justify-between mb-2">
                <h5 className="text-xs font-semibold text-gray-600 flex items-center gap-1">
                    <PauseCircle className="w-3 h-3" />
                    Break Logs ({breakLogs.length} {breakLogs.length === 1 ? 'break' : 'breaks'} taken)
                </h5>
                {totalBreakDuration > 0 && (
                    <span className="text-xs text-orange-600 font-medium">
                        Total: {Math.floor(totalBreakDuration / 60)} min {totalBreakDuration % 60} sec
                    </span>
                )}
            </div>
            <div className="space-y-2">
                {breakLogs.map((breakLog, index) => (
                    <div key={breakLog.id} className="bg-orange-50 rounded px-3 py-2 text-xs border border-orange-200">
                        <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1">
                                    <PauseCircle className="w-3 h-3 text-orange-500" />
                                    <span className="font-semibold text-orange-700">
                                        Break #{index + 1}
                                    </span>
                                </div>
                            </div>
                            {breakLog.duration ? (
                                <span className="text-orange-600 font-medium">
                                    {Math.floor(breakLog.duration / 60)} min {breakLog.duration % 60} sec
                                </span>
                            ) : (
                                <span className="text-orange-500 font-medium animate-pulse">
                                    In Progress...
                                </span>
                            )}
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-2 text-gray-600">
                            <div className="flex items-start gap-1">
                                <PauseCircle className="w-3 h-3 text-orange-500 mt-0.5" />
                                <div>
                                    <div className="text-[10px] text-gray-500 uppercase">Paused</div>
                                    <div className="font-medium">{format(new Date(breakLog.pauseTime), 'h:mm a')}</div>
                                    <div className="text-[10px] text-gray-500">{format(new Date(breakLog.pauseTime), 'MMM d, yyyy')}</div>
                                </div>
                            </div>
                            {breakLog.resumeTime && (
                                <div className="flex items-start gap-1">
                                    <PlayCircle className="w-3 h-3 text-green-500 mt-0.5" />
                                    <div>
                                        <div className="text-[10px] text-gray-500 uppercase">Resumed</div>
                                        <div className="font-medium">{format(new Date(breakLog.resumeTime), 'h:mm a')}</div>
                                        <div className="text-[10px] text-gray-500">{format(new Date(breakLog.resumeTime), 'MMM d, yyyy')}</div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default function OrderDetailsDialog({ order, isOpen, onClose, onOrderChange }: OrderDetailsDialogProps) {
    const [isCoverImageDialogOpen, setIsCoverImageDialogOpen] = useState(false);
    const { data: ordersData, isLoading, error } = useGetCompleteOrderDetailsQuery(order.id, { skip: !isOpen });
    const { data: coverImageData } = useGetCoverImageQuery(order.id, {
        skip: !order.id
    });
    const { data: assignmentsData } = useGetAssignmentsByOrderQuery(order.id, { skip: !isOpen });
    const { data: stageLogsData } = useGetStageLogsByOrderQuery(order.id, { skip: !isOpen });

    const orderDetails = ordersData?.order;
    const organizationId = orderDetails?.organisationId;
    const [ assetsData , setAssetsData ] = useState<any>(null);
    useEffect(() => {
        if (!organizationId) return;
        const apiUrl = process.env.NEXT_PUBLIC_EXTERNAL_API_URL;
        const apiKey = process.env.NEXT_PUBLIC_EXTERNAL_API_KEY;
        if (!apiUrl) {
            console.error('NEXT_PUBLIC_EXTERNAL_API_URL is not set');
            return;
        }
        if (!apiKey) {
            console.error('NEXT_PUBLIC_EXTERNAL_API_KEY is not set');
            return;
        }
        fetch(`${apiUrl}/organizations/${organizationId}/assets`, {
            headers: {
                'X-API-Key': `${apiKey}`,
                'Content-Type': 'application/json'
            }
        })
            .then(res => res.json())
            .then(data => {
                // handle data as needed
                console.log('Fetched organization data:', data);
                setAssetsData(data.assets);
            })
            .catch(err => {
                console.error('Error fetching organization data:', err);
            });
    }, [organizationId]);
    console.log('Assets Data:', assetsData);
    console.log('Organization ID:', organizationId);
    const externalOrderId = orderDetails?.revisionRequest?.externalOrder?.id;
    const { data: versionList } = useGetOrderVersionMappingQuery(externalOrderId!, { skip: !externalOrderId });
    const coverImageUrl = coverImageData?.coverImage?.imageUrl;
    const stageAssignments = assignmentsData?.assignments || [];
    const stageLogs = stageLogsData?.stageLogs || [];

    // Check if this is a revision order
    const isRevisionOrder = !!orderDetails?.revisionRequest;
    const versionHistory = versionList?.data?.versions || [];

    if (!isOpen) return null;
    if (isLoading) return <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"><div className="bg-white rounded-xl p-8">Loading...</div></div>;
    if (!orderDetails) return null;

    const formatDate = (date: string | null) => {
        if (!date) return '—';
        return format(new Date(date), 'MMM d, yyyy · h:mm a');
    };

    // Get cover image (first attachment marked as cover or first image)
    // Priority: cover image API > external order cover file > external order first image > revision request first image
    const coverAttachment = orderDetails.externalOrder?.files?.find((f: any) => f.isCover) || 
                          orderDetails.externalOrder?.files?.find((f: any) => f.fileName.match(/\.(jpg|jpeg|png|gif|webp)$/i)) ||
                          orderDetails.revisionRequest?.revisionFiles?.find((f: any) => f.fileName.match(/\.(jpg|jpeg|png|gif|webp)$/i));

    return (
        <div className="fixed h-screen inset-0 z-50 overflow-y-auto bg-black/40" onClick={onClose}>
            <div 
                className="px-4 py-8 flex items-start justify-center"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="w-full max-w-6xl bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                    {/* Cover Image */}
                    {(coverImageUrl || coverAttachment) ? (
                        <div className="relative h-52 bg-gray-200 group">
                            <img 
                                src={coverImageUrl || (coverAttachment?.storageUrl || '')} 
                                alt="Cover" 
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <button
                                    onClick={() => setIsCoverImageDialogOpen(true)}
                                    className="px-4 py-2 bg-white hover:bg-gray-100 text-gray-900 rounded-lg shadow-lg flex items-center gap-2 transition"
                                >
                                    <ImagePlus className="w-5 h-5" />
                                    Change Cover Image
                                </button>
                            </div>
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 p-3 bg-white/90 hover:bg-white rounded-full shadow-lg backdrop-blur-sm transition"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    ) : (
                        <div className="relative h-52 bg-linear-to-br from-gray-100 to-gray-200 group">
                            <div className="w-full h-full flex flex-col items-center justify-center gap-3">
                                <Image className="w-16 h-16 text-gray-400" />
                                <button
                                    onClick={() => setIsCoverImageDialogOpen(true)}
                                    className="px-4 py-2 bg-white hover:bg-gray-100 text-gray-900 rounded-lg shadow-md flex items-center gap-2 transition"
                                >
                                    <ImagePlus className="w-5 h-5" />
                                    Add Cover Image
                                </button>
                            </div>
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 p-3 bg-white/90 hover:bg-white rounded-full shadow-lg backdrop-blur-sm transition"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    )}

                    <div className="flex flex-1 overflow-hidden">
                        {/* LEFT: Main Content */}
                        <div className="flex-1 overflow-y-auto p-8">
                            <div className="max-w-3xl mx-auto">
                                {/* Title */}
                                <h1 className="text-3xl font-bold text-gray-900 mb-4 flex items-start gap-3">
                                    <FileText className="w-8 h-8 text-gray-600 mt-1" />
                                    <span>{orderDetails.title}</span>
                                </h1>

                                {/* Badges */}
                                <div className="flex flex-wrap gap-2 mb-6">
                                    <span className="px-3 py-1.5 text-sm font-medium bg-yellow-100 text-yellow-800 rounded">
                                        {orderDetails.status.replace('_', ' ')}
                                    </span>
                                    {orderDetails.stageStatus && (
                                        <span className="px-3 py-1.5 text-sm font-medium bg-blue-100 text-blue-800 rounded">
                                            {orderDetails.stageStatus.replace('_', ' ')}
                                        </span>
                                    )}
                                    {orderDetails.externalOrder?.priority && (
                                        <span className="px-3 py-1.5 text-sm font-medium bg-red-100 text-red-800 rounded">
                                            {orderDetails.externalOrder.priority}
                                        </span>
                                    )}
                                </div>

                                {/* Description */}
                                <div className="mb-8">
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                                        <FileText className="w-4 h-4" />
                                        Description
                                    </h3>
                                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-5 min-h-32 cursor-text hover:border-gray-400 transition">
                                        {orderDetails.description ? (
                                            <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                                                {orderDetails.description}
                                            </p>
                                        ) : (
                                            <p className="text-gray-500 italic">Click to add a description...</p>
                                        )}
                                    </div>
                                </div>

                                {/* Organization Assets */}
                                {assetsData && assetsData.length > 0 && (
                                    <div className="mb-8">
                                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                            <Package className="w-4 h-4" />
                                            Organization Assets ({assetsData.length})
                                        </h3>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                            {assetsData.map((asset: any) => (
                                                <div key={asset.id} className="group relative bg-gray-50 rounded-lg overflow-hidden border border-gray-200 hover:border-indigo-400 transition">
                                                    {asset.asset_type.startsWith('image/') ? (
                                                        <img 
                                                            src={asset.storage_url} 
                                                            alt={asset.asset_name} 
                                                            className="w-full h-40 object-cover" 
                                                        />
                                                    ) : asset.asset_type.startsWith('video/') ? (
                                                        <div className="h-40 bg-gray-800 flex items-center justify-center">
                                                            <PlayCircle className="w-12 h-12 text-gray-400" />
                                                        </div>
                                                    ) : (
                                                        <div className="h-40 bg-gray-200 flex items-center justify-center">
                                                            <FileText className="w-12 h-12 text-gray-400" />
                                                        </div>
                                                    )}
                                                    <div className="p-3">
                                                        <p className="text-sm font-medium text-gray-900 truncate">
                                                            {asset.asset_name}
                                                        </p>
                                                        {asset.description && (
                                                            <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                                                                {asset.description}
                                                            </p>
                                                        )}
                                                        <div className="flex items-center gap-2 mt-2">
                                                            <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                                                                {asset.asset_category}
                                                            </span>
                                                            {asset.is_public && (
                                                                <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-800 rounded">
                                                                    Public
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-2">
                                                            {(asset.file_size / 1024).toFixed(1)} KB · v{asset.version}
                                                        </p>
                                                        <p className="text-xs text-gray-400 mt-1">
                                                            Added {formatDate(asset.created_at)}
                                                        </p>
                                                    </div>
                                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                                                        <a 
                                                            href={asset.storage_url} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer"
                                                            className="p-2 bg-white rounded hover:bg-gray-100"
                                                        >
                                                            <Download className="w-5 h-5" />
                                                        </a>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* External Order Attachments */}
                                {orderDetails.externalOrder?.files && orderDetails.externalOrder.files.length > 0 && (
                                    <div className="mb-8">
                                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                            <Paperclip className="w-4 h-4" />
                                            External Order Attachments ({orderDetails.externalOrder.files.length})
                                        </h3>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                            {orderDetails.externalOrder.files.map((file: any) => (
                                                <div key={file.id} className="group relative bg-gray-50 rounded-lg overflow-hidden border border-gray-200 hover:border-indigo-400 transition">
                                                    {file.fileName.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                                                        <img src={file.storageUrl} alt={file.fileName} className="w-full h-40 object-cover" />
                                                    ) : (
                                                        <div className="h-40 bg-gray-200 flex items-center justify-center">
                                                            <FileText className="w-12 h-12 text-gray-400" />
                                                        </div>
                                                    )}
                                                    <div className="p-3">
                                                        <p className="text-sm font-medium text-gray-900 truncate">{file.fileName}</p>
                                                        <p className="text-xs text-gray-500 mt-1">
                                                            Added {formatDate(file.createdAt)}
                                                        </p>
                                                        {file.fileCategory && (
                                                            <span className={`text-xs font-medium ${
                                                                file.fileCategory === 'INPUT' ? 'text-blue-600' : 'text-green-600'
                                                            }`}>
                                                                {file.fileCategory}
                                                            </span>
                                                        )}
                                                        {file.isCover && <span className="text-xs text-indigo-600 font-medium ml-2">Cover</span>}
                                                    </div>
                                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                                                        <a href={file.storageUrl} target="_blank" className="p-2 bg-white rounded hover:bg-gray-100">
                                                            <Download className="w-5 h-5" />
                                                        </a>
                                                        <button className="p-2 bg-red-600 text-white rounded hover:bg-red-700">
                                                            <Trash2 className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* External Order Reference Links */}
                                {orderDetails.externalOrder?.referenceLinks && orderDetails.externalOrder.referenceLinks.length > 0 && (
                                    <div className="mb-8">
                                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                            <LinkIcon className="w-4 h-4" />
                                            External Order Reference Links ({orderDetails.externalOrder.referenceLinks.length})
                                        </h3>
                                        <div className="space-y-2">
                                            {orderDetails.externalOrder.referenceLinks.map((link: any) => (
                                                <div key={link.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-indigo-400 transition">
                                                    <div className="flex items-start gap-3">
                                                        <LinkIcon className="w-5 h-5 text-indigo-600 mt-0.5 shrink-0" />
                                                        <div className="flex-1 min-w-0">
                                                            <a 
                                                                href={link.url} 
                                                                target="_blank" 
                                                                rel="noopener noreferrer"
                                                                className="text-indigo-600 hover:text-indigo-800 font-medium break-all"
                                                            >
                                                                {link.url}
                                                            </a>
                                                            {link.description && (
                                                                <p className="text-sm text-gray-600 mt-1">{link.description}</p>
                                                            )}
                                                            <p className="text-xs text-gray-400 mt-1">
                                                                Added {formatDate(link.createdAt)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Revision Request Section */}
                                {orderDetails.revisionRequest && (
                                    <div className="mb-8">
                                        <div className="bg-purple-50 border-2 border-purple-300 rounded-lg p-6 mb-6">
                                            <div className="flex items-start gap-3 mb-4">
                                                <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center shrink-0">
                                                    <FileText className="w-5 h-5 text-white" />
                                                </div>
                                                <div className="flex-1">
                                                    <h3 className="text-lg font-semibold text-purple-900 mb-1">Revision Request</h3>
                                                    <div className="flex flex-wrap gap-2 items-center mb-2">
                                                        <span className={`px-3 py-1 text-xs font-medium rounded ${
                                                            orderDetails.revisionRequest.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                            orderDetails.revisionRequest.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                                                            orderDetails.revisionRequest.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                                                            'bg-yellow-100 text-yellow-800'
                                                        }`}>
                                                            {orderDetails.revisionRequest.status}
                                                        </span>
                                                        <span className="text-xs text-purple-700">
                                                            Version {orderDetails.revisionRequest.forVersion} → {orderDetails.revisionRequest.nextVersion}
                                                        </span>
                                                    </div>
                                                    <div className="text-sm text-gray-700 mb-3">
                                                        <span className="font-medium">Requested by:</span> {orderDetails.revisionRequest.requester.name}
                                                        <span className="text-gray-500 ml-2">({orderDetails.revisionRequest.requester.email})</span>
                                                    </div>
                                                    {orderDetails.revisionRequest.revisionNotes && (
                                                        <div className="bg-white rounded-lg p-4 border border-purple-200">
                                                            <p className="text-sm font-semibold text-gray-700 mb-2">Revision Notes:</p>
                                                            <p className="text-sm text-gray-800 whitespace-pre-wrap">
                                                                {orderDetails.revisionRequest.revisionNotes}
                                                            </p>
                                                        </div>
                                                    )}
                                                    <div className="flex gap-4 mt-3 text-xs text-gray-600">
                                                        <div>
                                                            <span className="font-medium">Requested:</span> {formatDate(orderDetails.revisionRequest.createdAt)}
                                                        </div>
                                                        {orderDetails.revisionRequest.completedAt && (
                                                            <div>
                                                                <span className="font-medium">Completed:</span> {formatDate(orderDetails.revisionRequest.completedAt)}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Revision Request Files */}
                                        {orderDetails.revisionRequest.revisionFiles && orderDetails.revisionRequest.revisionFiles.length > 0 && (
                                            <div className="mb-6">
                                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                                    <Paperclip className="w-4 h-4" />
                                                    Revision Files ({orderDetails.revisionRequest.revisionFiles.length})
                                                </h3>
                                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                                    {orderDetails.revisionRequest.revisionFiles.map((file: any) => (
                                                        <div key={file.id} className="group relative bg-gray-50 rounded-lg overflow-hidden border border-purple-200 hover:border-purple-400 transition">
                                                            {file.fileName.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                                                                <img src={file.storageUrl} alt={file.fileName} className="w-full h-40 object-cover" />
                                                            ) : (
                                                                <div className="h-40 bg-purple-100 flex items-center justify-center">
                                                                    <FileText className="w-12 h-12 text-purple-400" />
                                                                </div>
                                                            )}
                                                            <div className="p-3">
                                                                <p className="text-sm font-medium text-gray-900 truncate">{file.fileName}</p>
                                                                {file.description && (
                                                                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">{file.description}</p>
                                                                )}
                                                                <p className="text-xs text-gray-500 mt-1">
                                                                    {file.fileSize && <span>{file.fileSize} · </span>}
                                                                    {formatDate(file.createdAt)}
                                                                </p>
                                                            </div>
                                                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                                                                <a href={file.storageUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-white rounded hover:bg-gray-100">
                                                                    <Download className="w-5 h-5" />
                                                                </a>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Revision Request Reference Links */}
                                        {orderDetails.revisionRequest.revisionReferenceLinks && orderDetails.revisionRequest.revisionReferenceLinks.length > 0 && (
                                            <div className="mb-6">
                                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                                    <LinkIcon className="w-4 h-4" />
                                                    Revision Reference Links ({orderDetails.revisionRequest.revisionReferenceLinks.length})
                                                </h3>
                                                <div className="space-y-2">
                                                    {orderDetails.revisionRequest.revisionReferenceLinks.map((link: any) => (
                                                        <div key={link.id} className="bg-purple-50 rounded-lg p-4 border border-purple-200 hover:border-purple-400 transition">
                                                            <div className="flex items-start gap-3">
                                                                <LinkIcon className="w-5 h-5 text-purple-600 mt-0.5 shrink-0" />
                                                                <div className="flex-1 min-w-0">
                                                                    <a 
                                                                        href={link.url} 
                                                                        target="_blank" 
                                                                        rel="noopener noreferrer"
                                                                        className="text-purple-600 hover:text-purple-800 font-medium break-all"
                                                                    >
                                                                        {link.url}
                                                                    </a>
                                                                    {link.description && (
                                                                        <p className="text-sm text-gray-600 mt-1">{link.description}</p>
                                                                    )}
                                                                    <p className="text-xs text-gray-400 mt-1">
                                                                        Added {formatDate(link.createdAt)}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Version History - Only for Revision Orders */}
                                {isRevisionOrder && versionHistory.length > 0 && (
                                    <div className="mb-8">
                                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                            <History className="w-4 h-4" />
                                            Version History ({versionHistory.length} {versionHistory.length === 1 ? 'version' : 'versions'})
                                        </h3>
                                        <div className="space-y-3">
                                            {[...versionHistory]
                                                .sort((a, b) => b.version - a.version)
                                                .map((version, index) => {
                                                    const isCurrentVersion = version.orderId === order.id;
                                                    return (
                                                        <div 
                                                            key={version.orderId}
                                                            onClick={() => {
                                                                if (!isCurrentVersion && version.orderId && onOrderChange) {
                                                                    onOrderChange(version.orderId);
                                                                }
                                                            }}
                                                            className={`relative bg-linear-to-r rounded-lg p-4 border-2 transition-all ${
                                                                isCurrentVersion 
                                                                    ? 'from-indigo-50 to-purple-50 border-indigo-400 cursor-default' 
                                                                    : 'from-gray-50 to-gray-100 border-gray-200 hover:border-indigo-300 hover:shadow-md cursor-pointer'
                                                            }`}
                                                        >
                                                            <div className="flex items-start justify-between">
                                                                <div className="flex items-start gap-3">
                                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                                                                        isCurrentVersion ? 'bg-indigo-600' : 'bg-gray-400'
                                                                    }`}>
                                                                        <span className="text-white font-bold text-sm">V{version.version}</span>
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                                            <h4 className="font-semibold text-gray-900">
                                                                                {version.orderTitle}
                                                                            </h4>
                                                                            {isCurrentVersion && (
                                                                                <span className="px-2 py-0.5 text-xs font-medium bg-indigo-600 text-white rounded">
                                                                                    Current
                                                                                </span>
                                                                            )}
                                                                            <span className={`px-2 py-0.5 text-xs font-medium rounded ${
                                                                                version.orderStatus === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                                                version.orderStatus === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                                                                                version.orderStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                                                                version.orderStatus === 'UPLOADED' ? 'bg-purple-100 text-purple-800' :
                                                                                'bg-gray-100 text-gray-600'
                                                                            }`}>
                                                                                {version.orderStatus.replace('_', ' ')}
                                                                            </span>
                                                                        </div>
                                                                        <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
                                                                            <Calendar className="w-3 h-3" />
                                                                            <span>Created {formatDate(version.createdAt)}</span>
                                                                        </div>
                                                                        {version.revisionNotes && (
                                                                            <div className="mt-2 text-xs text-gray-600 bg-purple-50 rounded px-2 py-1 border border-purple-200">
                                                                                <span className="font-medium text-purple-700">Revision Notes:</span> {version.revisionNotes}
                                                                            </div>
                                                                        )}
                                                                        {!isCurrentVersion && (
                                                                            <p className="text-xs text-indigo-600 mt-2 font-medium">
                                                                                Click to view this version
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                        </div>
                                    </div>
                                )}

                                {/* Workflow Stages */}
                                {stageAssignments.length > 0 && (
                                    <div className="mb-8">
                                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                            <CheckSquare className="w-4 h-4" />
                                            Workflow Stages ({stageAssignments.length})
                                        </h3>
                                        <div className="space-y-2">
                                            {[...stageAssignments]
                                                .sort((a, b) => a.workflowStage.order - b.workflowStage.order)
                                                .map((assignment) => {
                                                    const stageLog = stageLogs.find(
                                                        log => log.stageId === assignment.workflowStage.stage.id
                                                    );
                                                    const status = stageLog?.status || 'NOT_YET_STARTED';
                                                    
                                                    return (
                                                        <div 
                                                            key={assignment.id}
                                                            className="bg-white border-l-4 rounded-r-lg p-3 hover:shadow-sm transition flex items-center justify-between"
                                                            style={{ borderLeftColor: assignment.workflowStage.stage.color || '#e5e7eb' }}
                                                        >
                                                            <div className="flex items-center gap-3 flex-1 min-w-0">
                                                                <div 
                                                                    className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                                                                    style={{ backgroundColor: assignment.workflowStage.stage.color || '#9ca3af' }}
                                                                >
                                                                    {status === 'COMPLETED' ? (
                                                                        <CheckCircle className="w-4 h-4 text-white" />
                                                                    ) : status === 'STARTED' ? (
                                                                        <PlayCircle className="w-4 h-4 text-white" />
                                                                    ) : status === 'PAUSE' ? (
                                                                        <PauseCircle className="w-4 h-4 text-white" />
                                                                    ) : (
                                                                        <Circle className="w-4 h-4 text-white" />
                                                                    )}
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <h4 className="font-semibold text-gray-900 text-sm truncate">
                                                                        {assignment.workflowStage.stage.name}
                                                                    </h4>
                                                                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                                                        <User className="w-3 h-3" />
                                                                        <span className="truncate">{assignment.artist.name}</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <span className={`px-2 py-1 text-xs font-medium rounded whitespace-nowrap ml-2 ${
                                                                status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                                status === 'STARTED' ? 'bg-blue-100 text-blue-800' :
                                                                status === 'PAUSE' ? 'bg-orange-100 text-orange-800' :
                                                                'bg-gray-100 text-gray-600'
                                                            }`}>
                                                                {status === 'NOT_YET_STARTED' ? 'Pending' : 
                                                                 status === 'STARTED' ? 'In Progress' :
                                                                 status === 'PAUSE' ? 'Paused' :
                                                                 status === 'COMPLETED' ? 'Completed' : status}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                        </div>
                                    </div>
                                )}

                                {/* Order Timeline */}
                                {(orderDetails.externalOrder || orderDetails.revisionRequest) && (
                                    <div className="mb-8">
                                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                            <Clock className="w-4 h-4" />
                                            Order Timeline
                                        </h3>
                                        <div className="relative">
                                            {/* Timeline Line */}
                                            <div className="absolute left-[19px] top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-200 via-blue-200 to-green-200"></div>
                                            
                                            <div className="space-y-6">
                                                {/* Received At - for external orders */}
                                                {orderDetails.externalOrder?.receivedAt && (
                                                    <div className="relative flex items-start gap-4">
                                                        <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center shrink-0 z-10 shadow-lg">
                                                            <Package className="w-5 h-5 text-white" />
                                                        </div>
                                                        <div className="flex-1 bg-white rounded-lg border-2 border-indigo-200 p-4 shadow-sm">
                                                            <div className="flex items-center justify-between mb-1">
                                                                <h4 className="font-semibold text-gray-900 text-sm">Order Received</h4>
                                                                <span className="px-2 py-1 text-xs font-medium bg-indigo-100 text-indigo-800 rounded">
                                                                    Initial
                                                                </span>
                                                            </div>
                                                            <p className="text-sm text-gray-600 mb-2">
                                                                External order was received into the system
                                                            </p>
                                                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                                                <Calendar className="w-3 h-3" />
                                                                <span>{formatDate(orderDetails.externalOrder.receivedAt)}</span>
                                                            </div>
                                                            {orderDetails.externalOrder.externalOrderNumber && (
                                                                <div className="mt-2 text-xs text-gray-500">
                                                                    Order #{orderDetails.externalOrder.externalOrderNumber}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Converted At - for external orders */}
                                                {orderDetails.externalOrder?.convertedAt && (
                                                    <div className="relative flex items-start gap-4">
                                                        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center shrink-0 z-10 shadow-lg">
                                                            <ArrowRight className="w-5 h-5 text-white" />
                                                        </div>
                                                        <div className="flex-1 bg-white rounded-lg border-2 border-blue-200 p-4 shadow-sm">
                                                            <div className="flex items-center justify-between mb-1">
                                                                <h4 className="font-semibold text-gray-900 text-sm">Order Converted</h4>
                                                                <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                                                                    Converted
                                                                </span>
                                                            </div>
                                                            <p className="text-sm text-gray-600 mb-2">
                                                                External order was converted to internal order and workflow started
                                                            </p>
                                                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                                                <Calendar className="w-3 h-3" />
                                                                <span>{formatDate(orderDetails.externalOrder.convertedAt)}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Revision Request Created - for revision orders */}
                                                {orderDetails.revisionRequest?.createdAt && (
                                                    <div className="relative flex items-start gap-4">
                                                        <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center shrink-0 z-10 shadow-lg">
                                                            <FileText className="w-5 h-5 text-white" />
                                                        </div>
                                                        <div className="flex-1 bg-white rounded-lg border-2 border-purple-200 p-4 shadow-sm">
                                                            <div className="flex items-center justify-between mb-1">
                                                                <h4 className="font-semibold text-gray-900 text-sm">Revision Requested</h4>
                                                                <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded">
                                                                    Version {orderDetails.revisionRequest.forVersion} → {orderDetails.revisionRequest.nextVersion}
                                                                </span>
                                                            </div>
                                                            <p className="text-sm text-gray-600 mb-2">
                                                                Revision requested by {orderDetails.revisionRequest.requester.name}
                                                            </p>
                                                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                                                <Calendar className="w-3 h-3" />
                                                                <span>{formatDate(orderDetails.revisionRequest.createdAt)}</span>
                                                            </div>
                                                            {orderDetails.revisionRequest.revisionNotes && (
                                                                <div className="mt-2 text-xs text-gray-600 bg-purple-50 rounded px-2 py-1.5 border border-purple-200">
                                                                    <span className="font-medium">Notes:</span> {orderDetails.revisionRequest.revisionNotes}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Stage Activity Timeline Events with Break Logs */}
                                                {stageLogs.length > 0 && (
                                                    <>
                                                        {(() => {
                                                            // Create timeline items from stage logs and break logs
                                                            const timelineItems: any[] = [];
                                                            
                                                            stageLogs.forEach((log) => {
                                                                // Add stage start event
                                                                timelineItems.push({
                                                                    type: 'stage',
                                                                    eventType: 'start',
                                                                    timestamp: new Date(log.startTime),
                                                                    log
                                                                });
                                                                
                                                                // Add stage end event if exists
                                                                if (log.endTime) {
                                                                    timelineItems.push({
                                                                        type: 'stage',
                                                                        eventType: 'end',
                                                                        timestamp: new Date(log.endTime),
                                                                        log
                                                                    });
                                                                }
                                                            });
                                                            
                                                            // Sort all timeline items by timestamp
                                                            timelineItems.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
                                                            
                                                            return timelineItems.map((item, index) => {
                                                                if (item.type === 'stage') {
                                                                    const log = item.log;
                                                                    const isStart = item.eventType === 'start';
                                                                    
                                                                    return (
                                                                        <div key={`${log.id}-${item.eventType}`} className="relative flex items-start gap-4">
                                                                            <div 
                                                                                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 shadow-lg"
                                                                                style={{ backgroundColor: log.stage?.color || '#9ca3af' }}
                                                                            >
                                                                                {isStart ? (
                                                                                    <PlayCircle className="w-5 h-5 text-white" />
                                                                                ) : (
                                                                                    <CheckCircle className="w-5 h-5 text-white" />
                                                                                )}
                                                                            </div>
                                                                            <div className="flex-1 bg-white rounded-lg border-2 border-gray-200 p-4 shadow-sm">
                                                                                <div className="flex items-center justify-between mb-1">
                                                                                    <h4 className="font-semibold text-gray-900 text-sm">
                                                                                        {log.stage?.name || 'Unknown Stage'} {isStart ? 'Started' : 'Completed'}
                                                                                    </h4>
                                                                                    <span className={`px-2 py-1 text-xs font-medium rounded ${
                                                                                        isStart ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                                                                                    }`}>
                                                                                        {isStart ? 'Started' : 'Completed'}
                                                                                    </span>
                                                                                </div>
                                                                                <p className="text-sm text-gray-600 mb-2">
                                                                                    {isStart ? 'Stage started' : 'Stage completed'} by {log.user?.name || 'Unknown User'}
                                                                                </p>
                                                                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                                                                    <Calendar className="w-3 h-3" />
                                                                                    <span>{formatDate(isStart ? log.startTime : log.endTime)}</span>
                                                                                </div>
                                                                                {isStart && log.notes && (
                                                                                    <div className="mt-2 text-xs text-gray-600 bg-gray-50 rounded px-2 py-1.5 border border-gray-200">
                                                                                        <span className="font-medium">Notes:</span> {log.notes}
                                                                                    </div>
                                                                                )}
                                                                                
                                                                                {/* Show break logs inline for this stage */}
                                                                                {isStart && <StageBreakLogsInline stageLogId={log.id} />}
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                }
                                                                return null;
                                                            });
                                                        })()}
                                                    </>
                                                )}

                                                {/* Deadline - for external orders (with extra spacing) */}
                                                {orderDetails.externalOrder?.deadline && (
                                                    <div className="relative flex items-start gap-4 mt-20">
                                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 shadow-lg ${
                                                            new Date(orderDetails.externalOrder.deadline) < new Date()
                                                                ? 'bg-red-600'
                                                                : 'bg-orange-600'
                                                        }`}>
                                                            <AlertCircle className="w-5 h-5 text-white" />
                                                        </div>
                                                        <div className={`flex-1 bg-white rounded-lg border-2 p-4 shadow-sm ${
                                                            new Date(orderDetails.externalOrder.deadline) < new Date()
                                                                ? 'border-red-200 bg-red-50/30'
                                                                : 'border-orange-200'
                                                        }`}>
                                                            <div className="flex items-center justify-between mb-1">
                                                                <h4 className="font-semibold text-gray-900 text-sm">Deadline</h4>
                                                                <span className={`px-2 py-1 text-xs font-medium rounded ${
                                                                    new Date(orderDetails.externalOrder.deadline) < new Date()
                                                                        ? 'bg-red-100 text-red-800'
                                                                        : 'bg-orange-100 text-orange-800'
                                                                }`}>
                                                                    {new Date(orderDetails.externalOrder.deadline) < new Date() ? 'Overdue' : 'Target'}
                                                                </span>
                                                            </div>
                                                            <p className="text-sm text-gray-600 mb-2">
                                                                Order must be completed by this date
                                                            </p>
                                                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                                                <Calendar className="w-3 h-3" />
                                                                <span>{formatDate(orderDetails.externalOrder.deadline)}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Completed At - for both external and revision orders */}
                                                {(orderDetails.externalOrder?.completedAt || orderDetails.revisionRequest?.completedAt) && (
                                                    <div className="relative flex items-start gap-4">
                                                        <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center shrink-0 z-10 shadow-lg">
                                                            <CheckCircle className="w-5 h-5 text-white" />
                                                        </div>
                                                        <div className="flex-1 bg-white rounded-lg border-2 border-green-200 p-4 shadow-sm bg-green-50/30">
                                                            <div className="flex items-center justify-between mb-1">
                                                                <h4 className="font-semibold text-gray-900 text-sm">Order Completed</h4>
                                                                <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded">
                                                                    Completed
                                                                </span>
                                                            </div>
                                                            <p className="text-sm text-gray-600 mb-2">
                                                                {orderDetails.revisionRequest ? 'Revision order was successfully completed' : 'Order was successfully completed and delivered'}
                                                            </p>
                                                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                                                <Calendar className="w-3 h-3" />
                                                                <span>{formatDate(orderDetails.externalOrder?.completedAt || orderDetails.revisionRequest?.completedAt)}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Checklist (if you have one) */}
                                {/* Add your checklist logic here if exists */}
                            </div>
                        </div>

                        {/* RIGHT: Activity Sidebar - Using OrderComments Component */}
                        <OrderComments 
                            orderId={order.id}
                            currentUserId={orderDetails?.artist?.id}
                            currentUserName={orderDetails?.artist?.name}
                        />
                    </div>
                </div>
            </div>

            {/* Cover Image Upload Dialog */}
            <CoverImageUploadDialog
                orderId={order.id}
                isOpen={isCoverImageDialogOpen}
                onClose={() => setIsCoverImageDialogOpen(false)}
                existingImage={coverImageUrl ? {
                    imageUrl: coverImageUrl,
                    imageName: coverImageData?.coverImage?.imageName || 'cover-image'
                } : undefined}
            />
        </div>
    );
}