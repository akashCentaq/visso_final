import React from 'react';

interface PageHeaderProps {
    totalOrders: number;
    totalStages: number;
    title: string;
    description: string;
}

export default function PageHeader({ totalOrders, totalStages, title, description }: PageHeaderProps) {
    return (
        <div className="bg-white border-b border-gray-200 shadow-sm">
            <div className="max-w-full mx-auto px-8 py-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-semibold text-gray-900">{title}</h1>
                        <p className="text-gray-500 mt-1">{description}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-sm text-gray-600">
                            <span className="font-medium">{totalOrders}</span> Total Orders
                        </div>
                        <div className="h-8 w-px bg-gray-300"></div>
                        <div className="text-sm text-gray-600">
                            <span className="font-medium">{totalStages}</span> Stages
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}