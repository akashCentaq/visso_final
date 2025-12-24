import React from 'react';
import { Workflow } from '../../types';

interface WorkflowSelectorProps {
    workflows: Workflow[];
    selectedWorkflow: string | null;
    onWorkflowChange: (workflowId: string | null) => void;
}

export default function WorkflowSelector({
    workflows,
    selectedWorkflow,
    onWorkflowChange,
}: WorkflowSelectorProps) {
    const selectedWorkflowData = workflows.find(w => w.id === selectedWorkflow);

    return (
        <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-gray-700">
                Workflow:
            </label>
            <select
                value={selectedWorkflow || ''}
                onChange={(e) => onWorkflowChange(e.target.value || null)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white min-w-[200px]"
            >
                <option value="">All Stages</option>
                {workflows.map((workflow) => (
                    <option key={workflow.id} value={workflow.id}>
                        {workflow.name}
                    </option>
                ))}
            </select>
            
            {selectedWorkflowData && (
                <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">
                        {selectedWorkflowData.stages.length} stages
                    </span>
                </div>
            )}
        </div>
    );
}