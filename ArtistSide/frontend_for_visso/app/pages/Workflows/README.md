# Workflows Page Documentation

## Overview
The Workflows page is a comprehensive management interface for creating, viewing, editing, and deleting workflows in your organization. It provides a user-friendly interface with professional design using shadcn components.

## Features

### 📊 Dashboard Statistics
- **Total Workflows**: Overview of all workflows in the system
- **Active Workflows**: Count of currently active workflows
- **Inactive Workflows**: Count of inactive workflows
- **Total Orders**: Aggregate count of orders across all workflows

### 🔍 Search and Filter
- Real-time search across workflow names, descriptions, and creators
- Tab-based filtering:
  - **All Workflows**: View all workflows
  - **Active**: View only active workflows
  - **Inactive**: View only inactive workflows

### 📋 Workflow Cards
Each workflow is displayed in a card format showing:
- Workflow name and status badge (Active/Inactive)
- Description
- Number of stages
- Number of orders
- Creator information
- Creation date
- Quick action menu (View, Edit, Delete)

### ✨ Dialog Actions

#### Create Workflow Dialog
- Create new workflows with:
  - Name (required)
  - Description (optional, max 500 characters)
  - Auto-set to active status

#### Edit Workflow Dialog
- Update existing workflows:
  - Modify name
  - Update description
  - Toggle active/inactive status
  - Real-time character counter

#### View Workflow Dialog
- Detailed workflow information:
  - Full description
  - Statistics (stages and orders)
  - Complete list of workflow stages in order
  - Stage colors and descriptions
  - Creator and organization details
  - Creation and last update timestamps
  - Active status

#### Delete Workflow Dialog
- Safe deletion with:
  - Confirmation prompt
  - Warning for workflows with associated orders
  - Prevention of accidental deletions

## Components Structure

```
app/pages/Workflows/page.tsx          # Main page component
components/Workflows/
  ├── WorkflowCard.tsx                 # Workflow card display
  ├── CreateWorkflowDialog.tsx         # Create workflow modal
  ├── EditWorkflowDialog.tsx           # Edit workflow modal
  ├── DeleteWorkflowDialog.tsx         # Delete confirmation modal
  ├── ViewWorkflowDialog.tsx           # View details modal
  └── ManageStagesDialog.tsx           # Stage management with drag & drop
```

## Redux Integration

### API Endpoints Used
- `useGetWorkflowsQuery()` - Fetch all workflows
- `useGetWorkflowStagesQuery()` - Fetch stages for a specific workflow
- `useGetStagesQuery()` - Fetch all available stages
- `useCreateWorkflowMutation()` - Create new workflow
- `useUpdateWorkflowMutation()` - Update existing workflow
- `useDeleteWorkflowMutation()` - Delete workflow
- `useAddStageToWorkflowMutation()` - Add stage to workflow
- `useRemoveStageFromWorkflowMutation()` - Remove stage from workflow
- `useReorderWorkflowStagesMutation()` - Reorder workflow stages

### Data Flow
1. Page fetches workflows on mount using RTK Query
2. Data is automatically cached and invalidated on mutations
3. Real-time updates when workflows are created, updated, or deleted
4. Optimistic UI updates with loading states

## UI Components (shadcn)

- **Button** - Action buttons throughout the interface
- **Card** - Workflow card containers
- **Dialog** - Modal dialogs for all actions
- **Input** - Text input fields
- **Textarea** - Multi-line description fields
- **Badge** - Status indicators
- **Tabs** - Filter tabs
- **Switch** - Toggle for active/inactive status
- **ScrollArea** - Scrollable content areas
- **DropdownMenu** - Context menus for workflow actions
- **Label** - Form labels
- **Separator** - Visual dividers

## Drag & Drop Library

Uses **@dnd-kit** for stage reordering:
- `@dnd-kit/core` - Core drag and drop functionality
- `@dnd-kit/sortable` - Sortable list implementation
- `@dnd-kit/utilities` - Helper utilities for transforms

### Features:
- Touch-friendly drag and drop
- Keyboard navigation support (arrow keys)
- Smooth animations during drag
- Visual feedback (opacity, shadow)
- Collision detection
- Activation constraints (8px threshold to prevent accidental drags)

## Styling

- Responsive design (mobile, tablet, desktop)
- Professional color scheme with semantic colors
- Smooth animations and transitions
- Hover effects for better UX
- Loading states with spinners
- Empty states with helpful messages
- Error states with retry options

## Toast Notifications

Uses custom toast provider for user feedback:
- Success messages for completed actions
- Error messages for failed operations
- Clear, actionable messages

## Best Practices Implemented

1. **Type Safety**: Full TypeScript support with proper interfaces
2. **Error Handling**: Comprehensive error catching and user feedback
3. **Loading States**: Visual feedback during async operations
4. **Validation**: Input validation with clear error messages
5. **Accessibility**: Proper ARIA labels and keyboard navigation
6. **Performance**: Memoized computations for filtered data
7. **UX**: Empty states, loading states, and error states
8. **Responsive**: Mobile-first responsive design

## Usage

Navigate to `/pages/Workflows` to access the workflows management interface.

### Creating a Workflow
1. Click "Create Workflow" button
2. Enter workflow name (required)
3. Add description (optional)
4. Click "Create Workflow"

### Editing a Workflow
1. Click the menu icon on a workflow card
2. Select "Edit"
3. Modify fields as needed
4. Toggle active status if needed
5. Click "Update Workflow"

### Viewing Workflow Details
1. Click the menu icon on a workflow card
2. Select "View Details"
3. Review all workflow information including stages

### Deleting a Workflow
1. Click the menu icon on a workflow card
2. Select "Delete"
3. Confirm deletion in the dialog
4. Note warnings about associated orders

### Managing Workflow Stages
1. Click the menu icon on a workflow card
2. Select "Manage Stages"
3. **Add Stages**: Select a stage from the dropdown and click "Add Stage"
4. **Reorder Stages**: Drag stages by the grip handle to reorder them
5. **Remove Stages**: Click the trash icon to remove a stage from the workflow
6. Changes are saved automatically

## Stage Management Features

### Add Stages to Workflow
- Select from available stages not already in the workflow
- Stages are added to the end of the workflow by default
- Real-time validation and feedback

### Reorder Stages (Drag & Drop)
- Drag stages using the grip handle (⋮⋮)
- Visual feedback while dragging
- Automatic saving when you drop a stage in a new position
- Stages are numbered to show their order clearly

### Remove Stages
- Click the trash icon on any stage
- Confirmation through toast notification
- Cannot remove stages that have active orders (backend validation)

## Future Enhancements

- Bulk operations (activate/deactivate multiple workflows)
- Export workflows to CSV/JSON
- Workflow templates
- Advanced filtering options
- Workflow duplication
- Stage management directly from workflow view
- Analytics and insights per workflow
