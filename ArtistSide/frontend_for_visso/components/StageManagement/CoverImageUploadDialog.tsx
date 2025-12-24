import React, { useState, useRef } from 'react';
import { X, Upload, Trash2 } from 'lucide-react';
import { 
    useUploadAndAddCoverImageMutation, 
    useUploadAndUpdateCoverImageMutation,
    useDeleteCoverImageMutation
} from '@/redux/apis/coverImageApi';

interface CoverImageUploadDialogProps {
    orderId: string;
    isOpen: boolean;
    onClose: () => void;
    existingImage?: {
        imageUrl: string;
        imageName: string;
    };
}

export default function CoverImageUploadDialog({
    orderId,
    isOpen,
    onClose,
    existingImage
}: CoverImageUploadDialogProps) {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>(existingImage?.imageUrl || '');
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [uploadAndAdd, { isLoading: isAdding }] = useUploadAndAddCoverImageMutation();
    const [uploadAndUpdate, { isLoading: isUpdating }] = useUploadAndUpdateCoverImageMutation();
    const [deleteCoverImage, { isLoading: isDeleting }] = useDeleteCoverImageMutation();

    const isLoading = isAdding || isUpdating || isDeleting;

    if (!isOpen) return null;

    const handleFileSelect = (file: File) => {
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert('File size must be less than 5MB');
            return;
        }

        setSelectedFile(file);
        
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreviewUrl(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const file = e.dataTransfer.files[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleSubmit = async () => {
        if (!selectedFile) {
            alert('Please select an image');
            return;
        }

        try {
            if (existingImage) {
                await uploadAndUpdate({ 
                    orderId, 
                    image: selectedFile 
                }).unwrap();
            } else {
                await uploadAndAdd({ 
                    orderId, 
                    image: selectedFile 
                }).unwrap();
            }

            onClose();
            setSelectedFile(null);
            setPreviewUrl('');
        } catch (error: any) {
            console.error('Failed to save cover image:', error);
            alert(error?.data?.msg || 'Failed to save cover image. Please try again.');
        }
    };

    const handleRemoveImage = () => {
        setSelectedFile(null);
        setPreviewUrl('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleDeleteCoverImage = async () => {
        if (!existingImage) return;
        
        if (!confirm('Are you sure you want to delete the cover image?')) {
            return;
        }

        try {
            await deleteCoverImage(orderId).unwrap();
            onClose();
            setSelectedFile(null);
            setPreviewUrl('');
        } catch (error: any) {
            console.error('Failed to delete cover image:', error);
            alert(error?.data?.msg || 'Failed to delete cover image. Please try again.');
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">
                        {existingImage ? 'Update Cover Image' : 'Add Cover Image'}
                    </h2>
                    <div className="flex items-center gap-2">
                        {existingImage && (
                            <button
                                onClick={handleDeleteCoverImage}
                                className="px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1.5"
                                disabled={isLoading}
                                title="Delete cover image"
                            >
                                <Trash2 className="w-4 h-4" />
                                Delete
                            </button>
                        )}
                        <button
                            onClick={onClose}
                            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                            disabled={isLoading}
                        >
                            <X className="w-5 h-5 text-gray-500" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                    <div className="space-y-4">
                        <div
                            onClick={() => !isLoading && fileInputRef.current?.click()}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
                                isDragging
                                    ? 'border-blue-500 bg-blue-50'
                                    : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50'
                            } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                            <p className="text-sm font-medium text-gray-700 mb-1">
                                Click to upload or drag and drop
                            </p>
                            <p className="text-xs text-gray-500">
                                PNG, JPG, GIF, WEBP up to 5MB
                            </p>
                            {selectedFile && (
                                <p className="text-xs text-blue-600 mt-2 font-medium">
                                    Selected: {selectedFile.name}
                                </p>
                            )}
                        </div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileInputChange}
                            className="hidden"
                            disabled={isLoading}
                        />
                    </div>

                    {previewUrl && (
                        <div className="mt-6">
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    Preview
                                </label>
                                <button
                                    onClick={handleRemoveImage}
                                    className="text-xs text-red-600 hover:text-red-700 font-medium"
                                    disabled={isLoading}
                                >
                                    Remove
                                </button>
                            </div>
                            <div className="relative w-full h-64 bg-gray-100 rounded-lg overflow-hidden">
                                <img
                                    src={previewUrl}
                                    alt="Preview"
                                    className="w-full h-full object-contain"
                                />
                            </div>
                            {selectedFile && (
                                <div className="mt-2 text-xs text-gray-500">
                                    <p>Size: {(selectedFile.size / 1024).toFixed(2)} KB</p>
                                    <p>Type: {selectedFile.type}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        disabled={isLoading}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isLoading || !selectedFile}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Uploading...
                            </>
                        ) : (
                            existingImage ? 'Update Image' : 'Add Image'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}