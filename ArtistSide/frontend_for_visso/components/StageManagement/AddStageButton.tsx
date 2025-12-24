import React from 'react';

interface AddStageButtonProps {
    onClick: () => void;
}

export default function AddStageButton({ onClick }: AddStageButtonProps) {
    return (
        <div className="w-80 shrink-0">
            <button
                onClick={onClick}
                className="w-full h-full min-h-[200px] flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50 transition-colors text-gray-600"
            >
                <svg className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="font-medium">Add another stage</span>
            </button>
        </div>
    );
}