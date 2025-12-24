import React, { useState } from 'react';
import { Artist, Organization, Filters, Workflow } from '../../types';

interface FilterPanelProps {
    artists: Artist[];
    organizations: Organization[];
    filters: Filters;
    onFilterChange: (filters: Filters) => void;
    totalOrders: number;
    filteredCount: number;
    workflows: Workflow[];
    selectedWorkflow: string | null;
    onWorkflowChange: (workflowId: string | null) => void;
    showExternalIncoming: boolean;
    setShowExternalIncoming: (v: boolean) => void;
    showCompleted: boolean;
    setShowCompleted: (v: boolean) => void;
    showUploaded?: boolean;
    setShowUploaded?: (v: boolean) => void;
}

export default function FilterPanel({
    artists,
    organizations,
    filters,
    onFilterChange,
    totalOrders,
    filteredCount,
    workflows,
    selectedWorkflow,
    onWorkflowChange,
    showExternalIncoming,
    setShowExternalIncoming,
    showCompleted,
    setShowCompleted,
    showUploaded,
    setShowUploaded,
}: FilterPanelProps) {
    const [showFilters, setShowFilters] = useState(false);

    const statuses = [
        { value: 'pending', label: 'Pending', color: 'bg-orange-100 text-orange-700' },
        { value: 'ongoing', label: 'Ongoing', color: 'bg-blue-100 text-blue-700' },
        { value: 'complete', label: 'Complete', color: 'bg-green-100 text-green-700' },
        { value: 'uploaded', label: 'Uploaded', color: 'bg-purple-100 text-purple-700' },
    ];

    const toggleArtistFilter = (artistId: string) => {
        const newArtists = filters.artists.includes(artistId)
            ? filters.artists.filter(id => id !== artistId)
            : [...filters.artists, artistId];
        onFilterChange({ ...filters, artists: newArtists });
    };

    const toggleOrganizationFilter = (orgId: string) => {
        const newOrgs = filters.organizations.includes(orgId)
            ? filters.organizations.filter(id => id !== orgId)
            : [...filters.organizations, orgId];
        onFilterChange({ ...filters, organizations: newOrgs });
    };

    const toggleStatusFilter = (status: string) => {
        const newStatuses = filters.statuses.includes(status)
            ? filters.statuses.filter(s => s !== status)
            : [...filters.statuses, status];
        onFilterChange({ ...filters, statuses: newStatuses });
    };

    const clearAllFilters = () => {
        onFilterChange({ artists: [], organizations: [], statuses: [] });
    };

    const activeFilterCount = filters.artists.length + filters.organizations.length + filters.statuses.length;
    const selectedWorkflowData = workflows.find(w => w.id === selectedWorkflow);

    const user = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user') || 'null') : null;
    console.log('User in FilterPanel:', user?.role);

    return (
        <div className="bg-white border-b border-gray-200 px-8 py-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-sm font-medium text-gray-700"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                        </svg>
                        Filters
                        {activeFilterCount > 0 && (
                            <span className="px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full font-semibold">
                                {activeFilterCount}
                            </span>
                        )}
                    </button>

                    {activeFilterCount > 0 && (
                        <button
                            onClick={clearAllFilters}
                            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                            Clear all
                        </button>
                    )}

                    {user?.role === 'ADMIN' && (
                        <div className="flex items-center gap-4 ml-4 pl-4 border-l border-gray-300">
                            <div className="flex items-center gap-2">
                                <label htmlFor="external-orders" className="text-sm font-medium text-gray-700 cursor-pointer">
                                    External Orders
                                </label>
                                <button
                                    id="external-orders"
                                    type="button"
                                    role="switch"
                                    aria-checked={showExternalIncoming}
                                    onClick={() => setShowExternalIncoming(!showExternalIncoming)}
                                    className={`peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 ${
                                        showExternalIncoming ? 'bg-black' : 'bg-gray-200'
                                    }`}
                                >
                                    <span
                                        className={`pointer-events-none block h-4 w-4 rounded-full bg-white shadow-lg ring-0 transition-transform ${
                                            showExternalIncoming ? 'translate-x-4' : 'translate-x-0'
                                        }`}
                                    />
                                </button>
                            </div>

                            <div className="flex items-center gap-2">
                                <label htmlFor="completed-orders" className="text-sm font-medium text-gray-700 cursor-pointer">
                                    Completed Orders
                                </label>
                                <button
                                    id="completed-orders"
                                    type="button"
                                    role="switch"
                                    aria-checked={showCompleted}
                                    onClick={() => setShowCompleted(!showCompleted)}
                                    className={`peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 ${
                                        showCompleted ? 'bg-black' : 'bg-gray-200'
                                    }`}
                                >
                                    <span
                                        className={`pointer-events-none block h-4 w-4 rounded-full bg-white shadow-lg ring-0 transition-transform ${
                                            showCompleted ? 'translate-x-4' : 'translate-x-0'
                                        }`}
                                    />
                                </button>
                            </div>

                            {showUploaded !== undefined && setShowUploaded && (
                                <div className="flex items-center gap-2">
                                    <label htmlFor="uploaded-orders" className="text-sm font-medium text-gray-700 cursor-pointer">
                                        Uploaded Orders
                                    </label>
                                    <button
                                        id="uploaded-orders"
                                        type="button"
                                        role="switch"
                                        aria-checked={showUploaded}
                                        onClick={() => setShowUploaded(!showUploaded)}
                                        className={`peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 ${
                                            showUploaded ? 'bg-black' : 'bg-gray-200'
                                        }`}
                                    >
                                        <span
                                            className={`pointer-events-none block h-4 w-4 rounded-full bg-white shadow-lg ring-0 transition-transform ${
                                                showUploaded ? 'translate-x-4' : 'translate-x-0'
                                            }`}
                                        />
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="text-sm text-gray-600">
                    Showing <span className="font-medium text-gray-900">{filteredCount}</span> of{' '}
                    <span className="font-medium text-gray-900">{totalOrders}</span> orders
                </div>
            </div>

            {/* Filter Options */}
            {showFilters && (
                <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-3 gap-6">
                    {/* Artist Filter */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-900 mb-3">Artists</h3>
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                            {artists.map((artist) => (
                                <label
                                    key={artist.id}
                                    className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
                                >
                                    <input
                                        type="checkbox"
                                        checked={filters.artists.includes(artist.id)}
                                        onChange={() => toggleArtistFilter(artist.id)}
                                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                    />
                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                                            {artist.name.split(' ').map(n => n[0]).join('')}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-medium text-gray-900 truncate">{artist.name}</p>
                                            {artist.specialty && (
                                                <p className="text-xs text-gray-500 truncate">{artist.specialty}</p>
                                            )}
                                        </div>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Organization Filter */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-900 mb-3">Organizations</h3>
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                            {organizations.map((org) => (
                                <label
                                    key={org.id}
                                    className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
                                >
                                    <input
                                        type="checkbox"
                                        checked={filters.organizations.includes(org.id)}
                                        onChange={() => toggleOrganizationFilter(org.id)}
                                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                    />
                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                        <div className="w-6 h-6 rounded bg-gray-200 flex items-center justify-center text-gray-600 text-xs font-semibold flex-shrink-0">
                                            {org.name.substring(0, 2).toUpperCase()}
                                        </div>
                                        <p className="text-xs font-medium text-gray-900 truncate">{org.name}</p>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Status Filter */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-900 mb-3">Status</h3>
                        <div className="space-y-2">
                            {statuses.map((status) => (
                                <label
                                    key={status.value}
                                    className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
                                >
                                    <input
                                        type="checkbox"
                                        checked={filters.statuses.includes(status.value)}
                                        onChange={() => toggleStatusFilter(status.value)}
                                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                    />
                                    <span className={`px-2 py-1 text-xs font-medium rounded ${status.color}`}>
                                        {status.label}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}