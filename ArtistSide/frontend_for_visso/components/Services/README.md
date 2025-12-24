# Service Management Page

A comprehensive service management interface built with Next.js, TypeScript, Redux Toolkit Query, and shadcn/ui components.

## Features

### ✨ Core Functionality
- **View All Services**: Display all services in a responsive grid layout with beautiful cards
- **Create Service**: Add new services with workflow assignment
- **Edit Service**: Update service details and reassign workflows
- **Delete Service**: Remove services with confirmation and warning alerts
- **Search & Filter**: Search by name/ID and filter by workflow status

### 🎨 UI Components

#### Service Cards
- Display service name and unique ID
- Show workflow assignment status with visual indicators
- Alert for services without workflows (warning badge)
- Order count statistics (internal + external orders)
- Quick edit and delete actions

#### Statistics Dashboard
- Total Services count
- Services linked to workflows
- Services not linked (requiring attention)
- Total orders across all services

#### Dialogs
- **Create Service Dialog**: Form to add new services with workflow selection
- **Edit Service Dialog**: Update existing service information
- **Delete Service Dialog**: Confirmation with order count warnings

### 🔔 Alerts & Warnings
- Warning alerts for services without workflow assignments
- Error alerts for failed operations
- Success feedback for completed actions
- Detailed delete confirmations showing order impacts

### 🎯 Professional Design
- Modern gradient backgrounds
- Smooth hover transitions
- Responsive grid layouts (1/2/3 columns based on screen size)
- Dark mode support
- Color-coded status indicators
- Professional shadcn/ui components

## Components Created

```
components/
├── Services/
│   ├── ServiceCard.tsx           # Individual service card with stats
│   ├── CreateServiceDialog.tsx   # Create new service modal
│   ├── EditServiceDialog.tsx     # Edit existing service modal
│   └── DeleteServiceDialog.tsx   # Delete confirmation modal
└── ui/
    ├── alert.tsx                 # Alert component with variants
    └── skeleton.tsx              # Loading skeleton component

app/pages/Services/
└── page.tsx                      # Main services management page
```

## Redux API Integration

Uses the following Redux RTK Query hooks:
- `useGetServicesQuery()` - Fetch all services
- `useCreateServiceMutation()` - Create new service
- `useUpdateServiceMutation()` - Update service
- `useDeleteServiceMutation()` - Delete service
- `useGetActiveWorkflowsQuery()` - Fetch workflows for assignment

## Key Features

### 1. Workflow Validation
Every service card shows whether it's linked to a workflow. Services without workflows display a prominent warning alert, making it clear that workflow assignment is required.

### 2. Smart Filtering
- **All Services**: Show everything
- **Linked to Workflow**: Only services with workflows
- **Not Linked**: Services requiring workflow assignment

### 3. Real-time Search
Search across:
- Service name
- Service unique ID
- Workflow name

### 4. Statistics
Real-time calculation of:
- Total services
- Linked vs unlinked services
- Total order count

### 5. Professional UX
- Loading states with skeleton screens
- Error handling with clear messages
- Empty states with helpful guidance
- Confirmation dialogs for destructive actions
- Visual feedback for all actions

## Usage

Navigate to `/pages/Services` to access the service management interface.

### Creating a Service
1. Click "Create Service" button
2. Enter service name and unique ID
3. Select a workflow (required)
4. Submit to create

### Editing a Service
1. Hover over service card
2. Click edit icon
3. Update information
4. Submit changes

### Deleting a Service
1. Hover over service card
2. Click delete icon
3. Review warning about associated orders
4. Confirm deletion

## Dependencies

- Next.js 14+
- React 18+
- Redux Toolkit Query
- shadcn/ui components
- Tailwind CSS
- Lucide React (icons)
- class-variance-authority
