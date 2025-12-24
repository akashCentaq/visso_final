# Organizations Components

This directory contains all components related to organization management, integrated with the `organizationApi` from Redux.

## Components

### OrganizationCard.tsx
A reusable card component that displays organization information including:
- Organization name and status (active/inactive)
- Contact details (email, phone, address, website)
- Creation date
- Edit and Delete action buttons

**Props:**
- `organization`: Organization object
- `onEdit`: Callback function when edit button is clicked
- `onDelete`: Callback function when delete button is clicked

### CreateOrganizationDialog.tsx
A dialog component for creating new organizations with form validation.

**Features:**
- Form fields: name (required), description, contact_email, contact_phone, address, website
- Email and URL validation
- Error handling with toast notifications
- Loading states

**Props:**
- `open`: Boolean to control dialog visibility
- `onOpenChange`: Callback to handle dialog open/close state

**API Integration:**
- Uses `useCreateOrganizationMutation` from `organizationApi`
- Automatically invalidates organization list on success

### EditOrganizationDialog.tsx
A dialog component for editing existing organizations.

**Features:**
- Pre-populated form fields from selected organization
- Same validation as create dialog
- Handles partial updates (only sends changed fields)
- Toast notifications for success/error

**Props:**
- `open`: Boolean to control dialog visibility
- `onOpenChange`: Callback to handle dialog open/close state
- `organization`: Organization object to edit (nullable)

**API Integration:**
- Uses `useUpdateOrganizationMutation` from `organizationApi`
- Invalidates specific organization and list cache

### DeleteOrganizationDialog.tsx
A dialog component for deleting organizations with confirmation.

**Features:**
- Displays organization details before deletion
- Warning message about permanent deletion
- Toast notifications for success/error
- Loading states during deletion

**Props:**
- `open`: Boolean to control dialog visibility
- `onOpenChange`: Callback to handle dialog open/close state
- `organization`: Organization object to delete (nullable)

**API Integration:**
- Uses `useDeleteOrganizationMutation` from `organizationApi`
- Invalidates organization list on success

## Page Implementation

### /app/pages/Organizations/page.tsx
The main Organizations management page that integrates all components.

**Features:**
- Fetches all organizations using `useGetOrganizationsQuery`
- Statistics cards showing total, active, and inactive organizations
- Search functionality (by name, email, phone, description)
- Filter by status (all, active, inactive)
- Grid view of organization cards
- Create, edit, and delete operations
- Loading skeletons
- Error handling
- Empty state with call-to-action

**State Management:**
- Uses Redux Toolkit Query for data fetching and caching
- Automatic refetching on mutations
- Optimistic updates through cache invalidation

## API Integration

All components use the `organizationApi` from `/redux/apis/organizationApi.ts` which provides:

### Queries
- `useGetOrganizationsQuery()`: Fetch all organizations

### Mutations
- `useCreateOrganizationMutation()`: Create a new organization
- `useUpdateOrganizationMutation()`: Update an existing organization
- `useDeleteOrganizationMutation()`: Delete an organization
- `useActivateOrganizationMutation()`: Activate an organization
- `useDeactivateOrganizationMutation()`: Deactivate an organization

## Types

All TypeScript types are imported from `organizationApi.ts`:

```typescript
interface Organization {
  id: number;
  name: string;
  description?: string | null;
  contact_email?: string | null;
  contact_phone?: string | null;
  address?: string | null;
  website?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
```

## Toast Notifications

Components use the `useToast` hook from `ToastProvider` for user feedback:
- Success messages on create/update/delete operations
- Error messages when operations fail
- Uses toast types: 'success' | 'error' | 'warning' | 'info'

## Usage Example

```tsx
import OrganizationsPage from '@/app/pages/Organizations/page';

// The page component is ready to use as-is
export default OrganizationsPage;
```

## Styling

All components use:
- Tailwind CSS for styling
- Dark mode support
- Responsive design (mobile, tablet, desktop)
- shadcn/ui component library for base components
