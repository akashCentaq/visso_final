# Visso Project - Artist Side Frontend

A Next.js application for managing artists, orders, stages, and workflows in a visual project management system.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **State Management:** Redux Toolkit with RTK Query
- **UI Components:** Radix UI primitives
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Date Handling:** date-fns

## Getting Started

### Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

### 📁 `/app`
Main application directory using Next.js App Router.

- **`layout.tsx`** - Root layout with Redux, Toast, and Sidebar providers
- **`page.tsx`** - Home/landing page
- **`globals.css`** - Global styles and Tailwind directives
- **`toast-animations.css`** - Custom toast notification animations

#### `/app/contexts`
React Context providers for global state.
- **`SidebarContext.tsx`** - Manages sidebar open/close state across the app

#### `/app/pages`
Application pages/routes (nested routing).
- **`login/`** - User authentication page
- **`onBoarding/`** - New user onboarding flow
- **`Board/`** - Kanban-style board view for task management
- **`Weekly-Calendar/`** - Calendar view for scheduling tasks
- **`AssignTasksBoard/`** - Interface for assigning tasks to team members
- **`StageMovement/`** - Stage management and order workflow
- **`Organization-Tree/`** - Organizational hierarchy visualization
- **`Universal/`** - Shared/universal page components

#### `/app/providers`
Global providers wrapping the application.
- **`ReduxProvider.tsx`** - Redux store provider
- **`ToastProvider.tsx`** - Toast notification system provider

---

### 📁 `/components`
Reusable React components organized by feature.

#### Root Components
- **`FloatingNav.tsx`** / **`FloatingNavigation.tsx`** - Floating navigation UI
- **`DropDownMenu.tsx`** - User menu dropdown
- **`TaskCard.tsx`** - Individual task card component
- **`TaskSidebar.tsx`** - Sidebar for task details
- **`CalendarGrid.tsx`** - Calendar grid layout
- **`CalendarHeader.tsx`** - Calendar header with navigation
- **`CalendarTimeSlot.tsx`** - Individual time slot in calendar
- **`ScheduledTaskBlock.tsx`** - Task block displayed in calendar
- **`DragPreview.tsx`** / **`TrelloDragPreview.tsx`** - Drag-and-drop preview components
- **`OrderDetailsDialogSmall.tsx`** - Compact order details modal
- **`index.ts`** - Component exports

#### `/components/Board`
Trello-style board components.
- **`trello-board.tsx`** - Main board with lists and cards
- **`trello-sidebar.tsx`** - Board sidebar with filters/options

#### `/components/StageManagement`
Stage and workflow management components.
- **`StageColumn.tsx`** - Column representing a workflow stage
- **`OrderCard.tsx`** - Card showing order details
- **`AddStageButton.tsx`** / **`AddStageForm.tsx`** - Stage creation UI
- **`ColorSelector.tsx`** - Color picker for stages
- **`FilterPanel.tsx`** - Filtering options
- **`PageHeader.tsx`** - Page header with actions
- **`WorkflowSelector.tsx`** - Dropdown for selecting workflows
- **`IncomingOrdersColumn.tsx`** - Column for new orders
- **`ExternalOrdersColumn.tsx`** - Column for external orders
- **`OrderDetailsDialog.tsx`** - Full order details modal
- **`EditOrderDialog.tsx`** - Order editing modal
- **`ArtistReassignDialog.tsx`** - Artist reassignment interface

#### `/components/ui`
Reusable UI primitives (built with Radix UI + Tailwind).
- **`button.tsx`** - Button component
- **`card.tsx`** - Card container
- **`dialog.tsx`** - Modal dialog
- **`input.tsx`** - Text input
- **`label.tsx`** - Form label
- **`select.tsx`** - Dropdown select
- **`badge.tsx`** - Badge/tag component
- **`avatar.tsx`** - User avatar
- **`tabs.tsx`** - Tab navigation
- **`dropdown-menu.tsx`** - Dropdown menu
- **`scroll-area.tsx`** - Scrollable area
- **`separator.tsx`** - Divider line
- **`toast.tsx`** - Toast notification
- **`direction-aware-tabs.tsx`** - Animated tabs with direction awareness
- **`enhanced-floating-tabs.tsx`** - Advanced floating tab component

---

### 📁 `/redux`
Redux store configuration and API integrations.

- **`store.ts`** - Redux store setup with reducers and middleware
- **`hooks.ts`** - Typed Redux hooks (`useAppDispatch`, `useAppSelector`)
- **`authMiddleware.ts`** - Middleware for handling authentication

#### `/redux/slices`
Redux state slices.
- **`authSlice.ts`** - Authentication state (user, token, login status)
- **`exampleSlice.ts`** - Example slice template

#### `/redux/apis`
RTK Query API definitions for backend communication.
- **`authApi.ts`** - Authentication endpoints (login, logout, register)
- **`userApi.ts`** - User management endpoints
- **`orderApi.ts`** - Order CRUD operations
- **`listApi.ts`** - List/board management
- **`stageApi.ts`** - Stage management
- **`workflowApi.ts`** - Workflow definitions
- **`workflowStageAssignmentApi.ts`** - Workflow-stage relationships
- **`externalOrderApi.ts`** - External order integrations
- **`stageLogApi.ts`** - Stage activity logging
- **`exampleApi.ts`** - Example API template

---

### 📁 `/types`
TypeScript type definitions.
- **`index.ts`** - Shared types (Task, Order, Artist, Stage, Workflow, etc.)

---

### 📁 `/hooks`
Custom React hooks.
- **`useCalendarState.ts`** - Calendar state management (drag, resize, scheduling)

---

### 📁 `/constants`
Application constants and configuration.
- **`index.ts`** - General constants
- **`tabConfig.ts`** - Tab navigation configuration (Calendar, Board, Inbox toggle)

---

### 📁 `/utils`
Utility functions and helpers.
- **`utils.ts`** - General utility functions (className merging, etc.)
- **`dataTransformers.ts`** - Data transformation utilities
- **`index.ts`** - Utility exports

---

### 📁 `/lib`
Third-party library configurations and setup.
- **`utils.ts`** - Library utility functions (e.g., `cn` for className merging)

---

### 📁 `/public`
Static assets (images, icons, fonts).

---

## Configuration Files

- **`next.config.ts`** - Next.js configuration
- **`tsconfig.json`** - TypeScript configuration
- **`tailwind.config.js`** - Tailwind CSS configuration
- **`postcss.config.mjs`** - PostCSS configuration
- **`components.json`** - shadcn/ui components configuration
- **`eslint.config.mjs`** - ESLint configuration
- **`package.json`** - Dependencies and scripts

---

## Key Features

- **Multi-View System:** Switch between Calendar and Board views
- **Drag & Drop:** Intuitive task and order management
- **Stage Management:** Visual workflow with customizable stages
- **Real-time Updates:** RTK Query for efficient data fetching and caching
- **Authentication:** Secure login and session management
- **Toast Notifications:** User feedback for actions
- **Responsive Design:** Mobile-friendly interface

---

## Development Guidelines

- Use TypeScript for type safety
- Follow component-based architecture
- Leverage Redux for global state, Context for UI state
- Use RTK Query for API calls (avoid manual fetch)
- Keep components small and focused
- Use Tailwind CSS for styling (avoid inline styles)
