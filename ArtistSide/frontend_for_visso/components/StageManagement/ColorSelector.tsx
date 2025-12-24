import React from 'react';
import { ColorOption } from '../../types';

interface ColorSelectorProps {
    selectedColor: string;
    colorOptions: ColorOption[];
    onColorSelect: (color: string) => void;
}

export default function ColorSelector({ selectedColor, colorOptions, onColorSelect }: ColorSelectorProps) {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
                Color
            </label>
            <div className="grid grid-cols-4 gap-2">
                {colorOptions.map((color) => (
                    <button
                        key={color.value}
                        onClick={() => onColorSelect(color.value)}
                        className={`p-2 rounded-lg border-2 transition-all ${
                            selectedColor === color.value
                                ? 'border-gray-900 scale-105'
                                : 'border-gray-200 hover:border-gray-300'
                        }`}
                    >
                        <div className={`w-full h-4 rounded ${color.class}`}></div>
                    </button>
                ))}
            </div>
        </div>
    );
}