import React, { useState } from 'react';
import { Artist } from '../../types';

interface ArtistReassignDialogProps {
    isOpen: boolean;
    currentArtist: Artist | undefined;
    artists: Artist[];
    onConfirm: (artistId: string | null) => void;
    onCancel: () => void;
}

export default function ArtistReassignDialog({
    isOpen,
    currentArtist,
    artists,
    onConfirm,
    onCancel,
}: ArtistReassignDialogProps) {
    const [selectedOption, setSelectedOption] = useState<'keep' | 'change' | 'unassign'>('keep');
    const [selectedArtistId, setSelectedArtistId] = useState<string>(currentArtist?.id || '');

    if (!isOpen) return null;

    const handleConfirm = () => {
        if (selectedOption === 'keep') {
            onConfirm(currentArtist?.id || null);
        } else if (selectedOption === 'unassign') {
            onConfirm(null);
        } else {
            onConfirm(selectedArtistId || null);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">
                        Reassign Artist?
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                        The order is being moved to a new stage
                    </p>
                </div>

                {/* Content */}
                <div className="px-6 py-4 space-y-4">
                    {/* Keep Current Artist Option */}
                    {currentArtist ? (
                        <label className="flex items-start gap-3 p-3 border-2 rounded-lg cursor-pointer transition-colors hover:bg-gray-50"
                            style={{
                                borderColor: selectedOption === 'keep' ? '#3B82F6' : '#E5E7EB',
                                backgroundColor: selectedOption === 'keep' ? '#EFF6FF' : 'transparent'
                            }}
                        >
                            <input
                                type="radio"
                                name="artist-option"
                                value="keep"
                                checked={selectedOption === 'keep'}
                                onChange={() => setSelectedOption('keep')}
                                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-medium text-gray-900">Keep Current Artist</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white text-xs font-semibold">
                                        {currentArtist.name.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-900">{currentArtist.name}</p>
                                        {currentArtist.specialty && (
                                            <p className="text-xs text-gray-500">{currentArtist.specialty}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </label>
                    ) : (
                        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <p className="text-sm text-yellow-800">
                                No artist currently assigned to this order
                            </p>
                        </div>
                    )}

                    {/* Change Artist Option */}
                    <label className="flex items-start gap-3 p-3 border-2 rounded-lg cursor-pointer transition-colors hover:bg-gray-50"
                        style={{
                            borderColor: selectedOption === 'change' ? '#3B82F6' : '#E5E7EB',
                            backgroundColor: selectedOption === 'change' ? '#EFF6FF' : 'transparent'
                        }}
                    >
                        <input
                            type="radio"
                            name="artist-option"
                            value="change"
                            checked={selectedOption === 'change'}
                            onChange={() => {
                                setSelectedOption('change');
                                if (!selectedArtistId && artists.length > 0) {
                                    setSelectedArtistId(artists[0].id);
                                }
                            }}
                            className="mt-1 w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                            <span className="font-medium text-gray-900 block mb-2">
                                Assign to Different Artist
                            </span>
                            
                            {selectedOption === 'change' && (
                                <select
                                    value={selectedArtistId}
                                    onChange={(e) => setSelectedArtistId(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <option value="">Select an artist...</option>
                                    {artists.map((artist) => (
                                        <option key={artist.id} value={artist.id}>
                                            {artist.name} {artist.specialty ? `- ${artist.specialty}` : ''}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>
                    </label>

                    {/* Unassign Option */}
                    <label className="flex items-start gap-3 p-3 border-2 rounded-lg cursor-pointer transition-colors hover:bg-gray-50"
                        style={{
                            borderColor: selectedOption === 'unassign' ? '#3B82F6' : '#E5E7EB',
                            backgroundColor: selectedOption === 'unassign' ? '#EFF6FF' : 'transparent'
                        }}
                    >
                        <input
                            type="radio"
                            name="artist-option"
                            value="unassign"
                            checked={selectedOption === 'unassign'}
                            onChange={() => setSelectedOption('unassign')}
                            className="mt-1 w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-gray-900">Keep as Unassigned</span>
                            </div>
                            <p className="text-xs text-gray-500">
                                Order will remain unassigned and can be assigned later
                            </p>
                        </div>
                    </label>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-200 flex gap-3 justify-end">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleConfirm}
                        disabled={selectedOption === 'change' && !selectedArtistId}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                        Confirm & Move Order
                    </button>
                </div>
            </div>
        </div>
    );
}