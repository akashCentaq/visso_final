import React from 'react';
import { ColorOption } from '../..//types';
import ColorSelector from './ColorSelector';

interface AddStageFormProps {
    stageName: string;
    stageColor: string;
    colorOptions: ColorOption[];
    onNameChange: (name: string) => void;
    onColorChange: (color: string) => void;
    onCreate: () => void;
    onCancel: () => void;
}

export default function AddStageForm({
    stageName,
    stageColor,
    colorOptions,
    onNameChange,
    onColorChange,
    onCreate,
    onCancel,
}: AddStageFormProps) {
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            onCreate();
        } else if (e.key === 'Escape') {
            onCancel();
        }
    };

    return (
        <div className="w-80 shrink-0">
            <div className="rounded-lg border border-gray-300 bg-white p-4 h-auto">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Stage Name
                        </label>
                        <input
                            type="text"
                            value={stageName}
                            onChange={(e) => onNameChange(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Enter stage name..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                            autoFocus
                        />
                    </div>
                    
                    <ColorSelector
                        selectedColor={stageColor}
                        colorOptions={colorOptions}
                        onColorSelect={onColorChange}
                    />
                </div>
                
                <div className="flex gap-2 mt-4">
                    <button
                        onClick={onCreate}
                        disabled={!stageName.trim()}
                        className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                        Add Stage
                    </button>
                    <button
                        onClick={onCancel}
                        className="px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}