import React, { useState, useRef, useEffect } from 'react';
import { format } from 'date-fns';
import { Paperclip, X, Download, AtSign } from 'lucide-react';
import { useGetOrderCommentsQuery, useCreateCommentMutation, useDeleteAttachmentMutation } from '@/redux/apis/orderCommentApi';
import { useGetUsersQuery } from '@/redux/apis/userApi';

interface OrderCommentsProps {
    orderId: string;
    currentUserId?: string;
    currentUserName?: string;
}

interface Mention {
    id: string;
    name: string;
    email: string;
}

export default function OrderComments({ orderId, currentUserId, currentUserName }: OrderCommentsProps) {
    const [commentText, setCommentText] = useState('');
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [mentions, setMentions] = useState<string[]>([]);
    const [showMentionDropdown, setShowMentionDropdown] = useState(false);
    const [mentionSearchQuery, setMentionSearchQuery] = useState('');
    const [cursorPosition, setCursorPosition] = useState<number>(0);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const mentionDropdownRef = useRef<HTMLDivElement>(null);

    const { data: commentsData, refetch: refetchComments } = useGetOrderCommentsQuery(orderId);
    const { data: usersData } = useGetUsersQuery();
    const [createComment, { isLoading: isCreating }] = useCreateCommentMutation();
    const [deleteAttachment] = useDeleteAttachmentMutation();

    const comments = commentsData?.comments || [];
    const users = usersData?.users || [];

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

    // Submit comment
    const handleSubmitComment = async () => {
        if (!commentText.trim() && selectedFiles.length === 0) {
            alert('Please enter a comment or attach a file');
            return;
        }

        try {
            await createComment({
                orderId,
                comment: commentText,
                mentions,
                attachments: selectedFiles,
            }).unwrap();

            // Reset form
            setCommentText('');
            setSelectedFiles([]);
            setMentions([]);
            refetchComments();
        } catch (error) {
            console.error('Error adding comment:', error);
            alert('Failed to add comment. Please try again.');
        }
    };

    // Handle delete attachment
    const handleDeleteAttachment = async (attachmentId: string, commentId: string) => {
        if (confirm('Are you sure you want to delete this attachment?')) {
            try {
                await deleteAttachment({ id: attachmentId, commentId }).unwrap();
                refetchComments();
            } catch (error) {
                console.error('Error deleting attachment:', error);
                alert('Failed to delete attachment.');
            }
        }
    };

    // Format date
    const formatDate = (date: string) => {
        return format(new Date(date), 'MMM d, yyyy · h:mm a');
    };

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

    return (
        <div className="w-96 bg-gray-50 border-l border-gray-200 flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                    Activity
                </h3>
            </div>

            {/* Comment Input */}
            <div className="p-6 border-b border-gray-200">
                <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        {currentUserName?.[0] || 'U'}
                    </div>
                    <div className="flex-1 relative">
                        <textarea
                            ref={textareaRef}
                            placeholder="Write a comment... Use @ to mention someone"
                            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg resize-none focus:border-indigo-500 focus:outline-none text-sm"
                            rows={3}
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

                        <div className="mt-3 flex justify-between items-center">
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
                            <button 
                                onClick={handleSubmitComment}
                                disabled={isCreating}
                                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isCreating ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Activity Feed */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {comments.length === 0 ? (
                    <p className="text-center text-gray-500 text-sm">No activity yet</p>
                ) : (
                    comments.map((comment) => (
                        <div key={comment.id} className="flex gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                                {comment.user?.name?.[0] || 'U'}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-semibold text-sm text-gray-900">
                                        {comment.user?.name || 'Unknown User'}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                        {formatDate(comment.createdAt)}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap break-words">
                                    {comment.comment}
                                </p>

                                {/* Mentions Display */}
                                {comment.mentions && comment.mentions.length > 0 && (
                                    <div className="mt-2 flex items-center gap-1 flex-wrap">
                                        <AtSign className="w-3 h-3 text-gray-400" />
                                        <span className="text-xs text-gray-500">
                                            Mentioned: {comment.mentions.map(userId => {
                                                const mentionedUser = users.find(u => u.id === userId);
                                                return mentionedUser?.name || userId;
                                            }).join(', ')}
                                        </span>
                                    </div>
                                )}

                                {/* Attachments Display */}
                                {comment.attachments && comment.attachments.length > 0 && (
                                    <div className="mt-3 space-y-2">
                                        {comment.attachments.map((attachment) => (
                                            <div 
                                                key={attachment.id} 
                                                className="flex items-center justify-between bg-gray-100 rounded px-3 py-2 group"
                                            >
                                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                                    <Paperclip className="w-4 h-4 text-gray-500 flex-shrink-0" />
                                                    <span className="text-sm text-gray-700 truncate">
                                                        {attachment.fileName}
                                                    </span>
                                                    {attachment.fileSize && (
                                                        <span className="text-xs text-gray-500 flex-shrink-0">
                                                            {attachment.fileSize}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 ml-2">
                                                    <a
                                                        href={attachment.fileUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-1 hover:bg-gray-200 rounded opacity-0 group-hover:opacity-100 transition"
                                                        title="Download"
                                                    >
                                                        <Download className="w-4 h-4 text-gray-600" />
                                                    </a>
                                                    <button
                                                        onClick={() => handleDeleteAttachment(attachment.id, comment.id)}
                                                        className="p-1 hover:bg-red-100 rounded opacity-0 group-hover:opacity-100 transition"
                                                        title="Delete"
                                                    >
                                                        <X className="w-4 h-4 text-red-600" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
