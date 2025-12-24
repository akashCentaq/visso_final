import React, { useState, useEffect, useRef } from 'react';
import { X, AlertCircle, Paperclip, AtSign } from 'lucide-react';
import { useGetWorkflowByIdQuery, useGetWorkflowStagesQuery } from '@/redux/apis/workflowApi';
import { useGetUsersQuery } from '@/redux/apis/userApi';
import { useCreateAssignmentMutation, useGetAssignmentsByOrderQuery } from '@/redux/apis/workflowStageAssignmentApi';
import { useCreateCommentMutation } from '@/redux/apis/orderCommentApi';
import { Textarea } from '../ui/textarea';
import { Button } from '../ui/button';
import { useToast } from '@/app/providers/ToastProvider';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface EditOrderDialogProps {
    order: any;
    isOpen: boolean;
    onClose: () => void;
    onRefetch?: () => void;
}

interface StageAssignment {
    workflowStageId: string;
    stageId: string;
    stageName: string;
    stageColor?: string;
    artistId: string;
    order: number;
    existingAssignmentId?: string;
}

type TabType = 'stage-assign' | 'add-comments';

export default function EditOrderDialog({ order, isOpen, onClose, onRefetch }: EditOrderDialogProps) {
    const [activeTab, setActiveTab] = useState<TabType>('stage-assign');
    const [stageAssignments, setStageAssignments] = useState<StageAssignment[]>([]);
    const [showArtistDropdown, setShowArtistDropdown] = useState<number | null>(null);
    const [hasChanges, setHasChanges] = useState(false);
    const [showValidationDialog, setShowValidationDialog] = useState(false);
    const { showToast } = useToast();

    // Comment-related states
    const [commentText, setCommentText] = useState('');
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [mentions, setMentions] = useState<string[]>([]);
    const [showMentionDropdown, setShowMentionDropdown] = useState(false);
    const [mentionSearchQuery, setMentionSearchQuery] = useState('');
    const [cursorPosition, setCursorPosition] = useState<number>(0);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const mentionDropdownRef = useRef<HTMLDivElement>(null);

    const { data: workflowData, isLoading: isLoadingWorkflow } = useGetWorkflowByIdQuery(
        order?.workflowId || '', 
        { skip: !order?.workflowId }
    );

    const { data: workflowStagesData, isLoading: workflowStagesLoading } = useGetWorkflowStagesQuery(
        order?.workflowId || '',
        { skip: !order?.workflowId }
    );
    const { data: existingAssignmentsData } = useGetAssignmentsByOrderQuery(
        order?.id || '', 
        { skip: !order?.id }
    );
    const { data: usersData } = useGetUsersQuery();
    const [createAssignment, { isLoading: isSaving }] = useCreateAssignmentMutation();
    const [createComment, { isLoading: isCreatingComment }] = useCreateCommentMutation();

    const artists = usersData?.users?.filter(user => user.role === 'ARTIST') || [];
    const users = usersData?.users || [];

    // Close mention dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (mentionDropdownRef.current && !mentionDropdownRef.current.contains(event.target as Node)) {
                setShowMentionDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (workflowStagesData?.stages && order?.id) {
            const existingAssignments = existingAssignmentsData?.assignments || [];
            
            const assignments: StageAssignment[] = workflowStagesData.stages.map((ws) => {
                const existing = existingAssignments.find(ea => ea.workflowStageId === ws.id);
                
                return {
                    workflowStageId: ws.id,
                    stageId: ws.stage.id,
                    stageName: ws.stage.name,
                    stageColor: ws.stage.color || undefined,
                    artistId: existing?.artistId || '',
                    order: ws.order,
                    existingAssignmentId: existing?.id
                };
            });

            setStageAssignments(assignments);
        }
    }, [workflowStagesData, existingAssignmentsData, order]);

    if (!isOpen) return null;

    if (!order?.workflowId) {
        return (
            <div 
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50" 
                onClick={onClose}
            >
                <div 
                    className="bg-white rounded-lg shadow-xl max-w-md w-full p-6" 
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex items-center gap-3 mb-4">
                        <AlertCircle className="w-6 h-6 text-red-500" />
                        <h2 className="text-xl font-semibold text-gray-900">No Workflow Assigned</h2>
                    </div>
                    <p className="text-gray-600 mb-6">
                        This order does not have a workflow assigned. Please assign a workflow first before assigning artists to stages.
                    </p>
                    <button
                        onClick={onClose}
                        className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        );
    }

    const handleArtistChange = (index: number, artistId: string) => {
        const newAssignments = [...stageAssignments];
        newAssignments[index] = {
            ...newAssignments[index],
            artistId
        };
        setStageAssignments(newAssignments);
        setShowArtistDropdown(null);
        setHasChanges(true);
    };

    const handleSave = async () => {
        try {
            const unassignedStages = stageAssignments.filter(sa => !sa.artistId);
            
            if (unassignedStages.length > 0) {
                setShowValidationDialog(true);
                return;
            }

            // Create/update assignments for stages that have artists
            for (const assignment of stageAssignments) {
                if (assignment.artistId && !assignment.existingAssignmentId) {
                    await createAssignment({
                        orderId: order.id,
                        workflowStageId: assignment.workflowStageId,
                        artistId: assignment.artistId,
                        isActive: true
                    }).unwrap();
                }
            }

            // Check if all stages are assigned
            const allStagesAssigned = stageAssignments.every(sa => sa.artistId);
            
            if (allStagesAssigned) {
                // Get first stage by order
                const sortedAssignments = [...stageAssignments].sort((a, b) => a.order - b.order);
                const firstStage = sortedAssignments[0];
                
                // Update order with isVerified, currentStageId, and artistId
                await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/${order.id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify({
                        isVerified: true,
                        currentStageId: firstStage.stageId,
                        status: 'IN_PROGRESS',
                        artistId: firstStage.artistId
                    })
                });
            }

            // Refetch orders after successful save
            if (onRefetch) {
                onRefetch();
            }
            
            showToast('Artist assignments saved successfully!', 'success');
            onClose();
        } catch (error: any) {
            console.error('Error saving assignments:', error);
            showToast(error?.data?.msg || 'Failed to save assignments. Please try again.', 'error');
        }
    };

    const getArtistName = (artistId: string) => {
        const artist = artists.find(a => a.id === artistId);
        return artist ? artist.name : 'Select Artist';
    };

    const getAssignedCount = () => {
        return stageAssignments.filter(sa => sa.artistId).length;
    };

    const isLoading = isLoadingWorkflow || workflowStagesLoading;

    // Filter users based on mention search query
    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(mentionSearchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(mentionSearchQuery.toLowerCase())
    );

    // Handle textarea input and detect @ mentions
    const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        const cursorPos = e.target.selectionStart;
        
        setCommentText(value);
        setCursorPosition(cursorPos);

        // Check if @ is typed
        const textBeforeCursor = value.substring(0, cursorPos);
        const lastAtIndex = textBeforeCursor.lastIndexOf('@');
        
        if (lastAtIndex !== -1) {
            const textAfterAt = textBeforeCursor.substring(lastAtIndex + 1);
            // Only show dropdown if there's no space after @
            if (!textAfterAt.includes(' ')) {
                setMentionSearchQuery(textAfterAt);
                setShowMentionDropdown(true);
            } else {
                setShowMentionDropdown(false);
            }
        } else {
            setShowMentionDropdown(false);
        }
    };

    // Handle selecting a user from mention dropdown
    const handleSelectMention = (user: any) => {
        const textBeforeCursor = commentText.substring(0, cursorPosition);
        const lastAtIndex = textBeforeCursor.lastIndexOf('@');
        
        if (lastAtIndex !== -1) {
            const textBeforeAt = commentText.substring(0, lastAtIndex);
            const textAfterCursor = commentText.substring(cursorPosition);
            const newText = `${textBeforeAt}@${user.name} ${textAfterCursor}`;
            
            setCommentText(newText);
            
            // Add to mentions array if not already present
            if (!mentions.includes(user.id)) {
                setMentions([...mentions, user.id]);
            }
            
            setShowMentionDropdown(false);
            setMentionSearchQuery('');
            
            // Focus back on textarea
            setTimeout(() => {
                if (textareaRef.current) {
                    const newCursorPos = lastAtIndex + user.name.length + 2;
                    textareaRef.current.focus();
                    textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
                }
            }, 0);
        }
    };

    // Handle file selection
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);
            setSelectedFiles([...selectedFiles, ...newFiles]);
        }
    };

    // Remove selected file
    const removeFile = (index: number) => {
        setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
    };

    // Format file size
    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    const addComments = async () => {
        if (!commentText.trim() && selectedFiles.length === 0) {
            showToast('Please enter a comment or attach a file', 'error');
            return;
        }

        try {
            await createComment({
                orderId: order.id,
                comment: commentText,
                mentions,
                attachments: selectedFiles,
            }).unwrap();

            // Reset form
            setCommentText('');
            setSelectedFiles([]);
            setMentions([]);
            
            // Refetch orders after adding comment
            if (onRefetch) {
                onRefetch();
            }
            
            showToast('Comment added successfully!', 'success');
        } catch (error) {
            console.error('Error adding comment:', error);
            showToast('Failed to add comment. Please try again.', 'error');
        }
    };

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm bg-opacity-50" 
            onClick={onClose}
        >
            <div 
                className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col" 
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                            Order : # {order?.orderNumber}
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Order: {order?.title}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200">
                    <div className="flex">
                        <button
                            onClick={() => setActiveTab('stage-assign')}
                            className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
                                activeTab === 'stage-assign'
                                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                            }`}
                        >
                            Stage Assign
                        </button>
                        <button
                            onClick={() => setActiveTab('add-comments')}
                            className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
                                activeTab === 'add-comments'
                                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                            }`}
                        >
                            Add Comments
                        </button>
                    </div>
                </div>

                {/* Tab Content */}
                <div className="overflow-y-auto flex-1">
                    {activeTab === 'stage-assign' ? (
                        <div className="p-6">
                            <div className="mb-6">
                                <div className="flex items-center justify-between mb-2">
                                    <label className="block text-sm font-medium text-gray-700">
                                        Workflow: {workflowData?.workflow?.name || 'Loading...'}
                                    </label>
                                    <span className="text-sm text-gray-500">
                                        {getAssignedCount()} / {stageAssignments.length} stages assigned
                                    </span>
                                </div>
                            </div>

                            {isLoading ? (
                                <div className="text-center py-8 text-gray-500">
                                    Loading workflow stages...
                                </div>
                            ) : stageAssignments.length === 0 ? (
                                <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
                                    No stages found in this workflow.
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {stageAssignments.map((assignment, index) => (
                                        <div
                                            key={assignment.workflowStageId}
                                            className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200"
                                        >
                                            {/* Stage Number */}
                                            <div className="flex items-center justify-center w-10 h-10 bg-blue-100 text-blue-600 rounded-full text-sm font-semibold flex-shrink-0">
                                                {assignment.order}
                                            </div>

                                            {/* Stage Info */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    {assignment.stageColor && (
                                                        <div 
                                                            className="w-3 h-3 rounded-full flex-shrink-0" 
                                                            style={{ backgroundColor: assignment.stageColor }}
                                                        />
                                                    )}
                                                    <h3 className="font-medium text-gray-900 truncate">
                                                        {assignment.stageName}
                                                    </h3>
                                                </div>
                                                {assignment.existingAssignmentId && (
                                                    <p className="text-xs text-green-600 mt-1">
                                                        ✓ Already assigned
                                                    </p>
                                                )}
                                            </div>

                                            {/* Artist Selection */}
                                            <div className="relative w-64 flex-shrink-0">
                                                <button
                                                    onClick={() => setShowArtistDropdown(
                                                        showArtistDropdown === index ? null : index
                                                    )}
                                                    disabled={!!assignment.existingAssignmentId}
                                                    className={`w-full px-4 py-2.5 text-left bg-white border rounded-lg transition-colors ${
                                                        assignment.existingAssignmentId
                                                            ? 'border-green-200 bg-green-50 cursor-not-allowed'
                                                            : 'border-gray-300 hover:border-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                                                    }`}
                                                >
                                                    <span className={
                                                        assignment.artistId 
                                                            ? 'text-gray-900 font-medium' 
                                                            : 'text-gray-400'
                                                    }>
                                                        {getArtistName(assignment.artistId)}
                                                    </span>
                                                </button>
                                                
                                                {showArtistDropdown === index && !assignment.existingAssignmentId && (
                                                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                        {artists.length === 0 ? (
                                                            <div className="px-4 py-3 text-sm text-gray-500">
                                                                No artists available
                                                            </div>
                                                        ) : (
                                                            artists.map((artist) => (
                                                                <button
                                                                    key={artist.id}
                                                                    onClick={() => handleArtistChange(index, artist.id)}
                                                                    className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
                                                                >
                                                                    <div className="font-medium text-gray-900">
                                                                        {artist.name}
                                                                    </div>
                                                                    <div className="text-sm text-gray-500">
                                                                        {artist.email}
                                                                    </div>
                                                                </button>
                                                            ))
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Info Message */}
                            {stageAssignments.length > 0 && (
                                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                    <div className="flex gap-2">
                                        <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                        <div className="text-sm text-blue-800">
                                            <p className="font-medium mb-1">Important:</p>
                                            <ul className="list-disc list-inside space-y-1">
                                                <li>Stages with existing assignments cannot be changed here</li>
                                                <li>You can only assign artists to stages that haven't been assigned yet</li>
                                                <li>Artists will be automatically assigned when the order reaches each stage</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="p-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Add Comment
                                    </label>
                                    <div className="relative">
                                        <textarea
                                            ref={textareaRef}
                                            placeholder="Write a comment... Use @ to mention someone"
                                            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg resize-none focus:border-indigo-500 focus:outline-none text-sm"
                                            rows={5}
                                            value={commentText}
                                            onChange={handleTextareaChange}
                                        />

                                        {/* Mention Dropdown */}
                                        {showMentionDropdown && filteredUsers.length > 0 && (
                                            <div 
                                                ref={mentionDropdownRef}
                                                className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto"
                                            >
                                                {filteredUsers.slice(0, 5).map((user) => (
                                                    <div
                                                        key={user.id}
                                                        onClick={() => handleSelectMention(user)}
                                                        className="px-4 py-2 hover:bg-indigo-50 cursor-pointer flex items-center gap-2"
                                                    >
                                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs">
                                                            {user.name[0]}
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                                                            <div className="text-xs text-gray-500">{user.email}</div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Selected Files Preview */}
                                        {selectedFiles.length > 0 && (
                                            <div className="mt-3 space-y-2">
                                                {selectedFiles.map((file, index) => (
                                                    <div key={index} className="flex items-center justify-between bg-gray-100 rounded px-3 py-2">
                                                        <div className="flex items-center gap-2 flex-1 min-w-0">
                                                            <Paperclip className="w-4 h-4 text-gray-500 flex-shrink-0" />
                                                            <span className="text-sm text-gray-700 truncate">{file.name}</span>
                                                            <span className="text-xs text-gray-500 flex-shrink-0">
                                                                {formatFileSize(file.size)}
                                                            </span>
                                                        </div>
                                                        <button
                                                            onClick={() => removeFile(index)}
                                                            className="ml-2 p-1 hover:bg-gray-200 rounded"
                                                        >
                                                            <X className="w-4 h-4 text-gray-500" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                
                                {/* Action Buttons */}
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => fileInputRef.current?.click()}
                                            className="p-2 hover:bg-gray-200 rounded-lg transition"
                                            title="Attach files"
                                        >
                                            <Paperclip className="w-4 h-4 text-gray-600" />
                                        </button>
                                        <button
                                            onClick={() => {
                                                const atPosition = commentText.length;
                                                setCommentText(commentText + '@');
                                                setCursorPosition(atPosition + 1);
                                                setShowMentionDropdown(true);
                                                setMentionSearchQuery('');
                                                setTimeout(() => {
                                                    if (textareaRef.current) {
                                                        textareaRef.current.focus();
                                                        textareaRef.current.setSelectionRange(atPosition + 1, atPosition + 1);
                                                    }
                                                }, 0);
                                            }}
                                            className="p-2 hover:bg-gray-200 rounded-lg transition"
                                            title="Mention someone"
                                        >
                                            <AtSign className="w-4 h-4 text-gray-600" />
                                        </button>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            multiple
                                            onChange={handleFileSelect}
                                            className="hidden"
                                        />
                                    </div>
                                    <Button 
                                        onClick={addComments}
                                        disabled={isCreatingComment}
                                        className="bg-blue-600 hover:bg-blue-700 text-white"
                                    >
                                        {isCreatingComment ? 'Adding...' : 'Add Comment'}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer - Only show on Stage Assign tab */}
                {activeTab === 'stage-assign' && (
                    <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={isSaving || !hasChanges}
                            className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSaving ? 'Saving...' : 'Save Assignments'}
                        </button>
                    </div>
                )}
            </div>

            {/* Validation Dialog */}
            <Dialog open={showValidationDialog} onOpenChange={setShowValidationDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <AlertCircle className="w-5 h-5 text-red-500" />
                            Missing Artist Assignments
                        </DialogTitle>
                        <DialogDescription className="text-left pt-2">
                            All stages must have an artist assigned before you can save. Please assign artists to all stages to continue.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button 
                            onClick={() => setShowValidationDialog(false)}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                            OK, I'll Assign Artists
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}