# Visso Project - Frontend

A modern Vue 3 application for managing orders, advertisements, and client relationships. Built with TypeScript, Vue Router, Pinia, and Tailwind CSS.

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [File Structure Explained](#file-structure-explained)
- [Available Scripts](#available-scripts)

## 🛠 Tech Stack

- **Framework:** Vue 3 (Composition API)
- **Language:** TypeScript
- **State Management:** Pinia
- **Routing:** Vue Router
- **Styling:** Tailwind CSS
- **UI Components:** Reka UI, Lucide Icons, Tabler Icons
- **Build Tool:** Vite
- **Testing:** Vitest (unit), Playwright (e2e)
- **Cloud Storage:** AWS S3

## 📁 Project Structure

```
frontend/
├── src/
│   ├── api/              # API client configuration
│   ├── assets/           # Static assets (CSS, images)
│   ├── components/       # Reusable Vue components
│   ├── composables/      # Vue composition functions
│   ├── lib/              # Utility libraries
│   ├── middleware/       # Route middleware (auth)
│   ├── router/           # Vue Router configuration
│   ├── services/         # API service layer
│   ├── stores/           # Pinia state management
│   ├── types/            # TypeScript type definitions
│   ├── utils/            # Helper functions
│   ├── views/            # Page components
│   ├── App.vue           # Root component
│   └── main.ts           # Application entry point
├── public/               # Public static files
├── e2e/                  # End-to-end tests
└── [config files]        # Various configuration files
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v20.19.0 or v22.12.0+)
- npm or yarn

### Project Setup

```sh
npm install
```

### Development Server

```sh
npm run dev
```

### Build for Production

```sh
npm run build
```

## 📂 File Structure Explained

### `/src/views/`
Page-level components that represent different routes in the application:

- **LoginView.vue / SignUpView.vue** - Authentication pages
- **DashboardView.vue** - Main dashboard
- **CreateOrderView.vue** - Order creation interface
- **MyOrdersView.vue** - User's order management
- **OrderDetailView.vue** - Detailed order view
- **AssignOrderView.vue** - Order assignment to artists
- **AllArtistsView.vue** - Artist management
- **AdminView.vue** - Admin panel
- **ProfileView.vue** - User profile management
- **RegisterAristView.vue** - Artist registration
- **AboutView.vue** - About page
- **NotFoundView.vue** - 404 error page

### `/src/components/`
Reusable UI components organized by feature:

#### Core Components
- **Sidebar.vue / AppSidebar.vue** - Main navigation sidebar
- **SiteHeader.vue** - Application header
- **NavMain.vue / NavUser.vue / NavProjects.vue / NavDocuments.vue** - Navigation sections
- **TeamSwitcher.vue** - Team/workspace switcher
- **UserCard.vue** - User profile card display
- **FileUploadComponent.vue** - File upload interface
- **ChartAreaInteractive.vue** - Interactive data visualization

#### `/components/order/`
Order-specific components:
- **OrderCard.vue** - Individual order card
- **OrderColumn.vue** - Column layout for orders
- **OrdersHeader.vue** - Orders page header
- **DraggableRow.vue / DragHandle.vue** - Drag-and-drop functionality
- **DragModeToggle.vue / DragModeInstructions.vue** - Drag mode controls
- **LoadingSpinner.vue** - Loading indicator
- **ErrorAlert.vue** - Error message display
- **EmptyState.vue** - Empty state placeholder
- **ToastNotification.vue** - Toast notifications

#### `/components/orderDetails/`
Order detail page components:
- **OrderHeader.vue / OrderInfo.vue / OrderStats.vue** - Order information display
- **ClientCard.vue / ArtistCard.vue** - People cards
- **AdvertisementsCard.vue** - Advertisement container
- **AdvertisementForm.vue** - Advertisement creation/editing
- **AdvertisementDetailsModal.vue** - Advertisement details popup
- **AdvertisementFiles.vue** - File management for advertisements
- **AdvertisementRevisions.vue** - Revision history
- **AdvertisementVersionCard.vue** - Version display
- **AdvertisementStatusBadge.vue / StatusBadge.vue / PriorityBadge.vue** - Status indicators
- **CreateAdvertisementModal.vue** - New advertisement modal
- **RequestRevisionModal.vue** - Revision request interface
- **FileCard.vue / FileIcon.vue / ImagePreview.vue** - File display components
- **FileUploadZone.vue** - Drag-and-drop file upload
- **FilesList.vue / UploadedFilesList.vue / PendingFilesList.vue** - File listing
- **ActivityTimeline.vue** - Activity history timeline
- **ReferenceLinks.vue** - Reference link management
- **PeopleCards.vue** - People information cards

#### `/components/ui/`
Reusable UI primitives (buttons, inputs, dialogs, etc.)

### `/src/services/`
API service layer for backend communication:

- **auth.service.ts** - Authentication operations
- **user.service.ts** - User management
- **order.service.ts** - Order CRUD operations
- **advertisement.service.ts** - Advertisement management
- **revision.service.ts** - Revision handling
- **service.service.ts** - General service operations
- **spaces-upload.service.ts** - AWS S3 file upload

### `/src/stores/`
Pinia state management stores:

- **auth.store.ts / auth.ts** - Authentication state
- **service.store.ts** - Service-related state
- **counter.ts** - Example counter store

### `/src/composables/`
Reusable composition functions:

- **useAdvertisement.ts** - Advertisement logic
- **useOrder.ts** - Order management logic
- **useRevision.ts** - Revision operations
- **useUser.ts** - User-related functionality
- **useService.ts** - Service operations
- **useFileUpload.ts** - File upload logic
- **useToast.ts** - Toast notification management
- **useAsyncState.ts** - Async state handling

### `/src/router/`
Vue Router configuration with route definitions and navigation guards.

### `/src/middleware/`
Route middleware:
- **auth.ts** - Authentication guard for protected routes

### `/src/types/`
TypeScript type definitions and interfaces for the entire application.

### `/src/utils/`
Utility functions:
- **formatters.ts** - Data formatting helpers
- **helpers.ts** - General helper functions

### `/src/api/`
- **client.ts** - Axios HTTP client configuration

### `/src/assets/`
Global styles and CSS files.

## 📜 Available Scripts

```sh
# Development
npm run dev              # Start development server

# Building
npm run build            # Type-check and build for production
npm run build-only       # Build without type-checking
npm run preview          # Preview production build

# Testing
npm run test:unit        # Run unit tests
npm run test:e2e         # Run end-to-end tests

# Code Quality
npm run lint             # Lint and fix code
npm run format           # Format code with Prettier
npm run type-check       # Run TypeScript type checking
```

## 📝 Development Notes

- **IDE Setup:** VSCode + Vue (Official) extension recommended
- **Node Version:** Use Node.js v20.19.0 or v22.12.0+
- **Type Safety:** Full TypeScript support throughout the application
- **Component Library:** Uses Reka UI for accessible, unstyled components
- **Styling:** Tailwind CSS with custom configuration
- **API Integration:** Axios-based API client with interceptors

## 🔐 Authentication

The application includes authentication middleware that protects routes. Public routes include `/login` and `/signup`, while all other routes require authentication.

## 📦 Key Dependencies

- **Vue 3** - Progressive JavaScript framework
- **Pinia** - State management
- **Vue Router** - Routing
- **Axios** - HTTP client
- **Tailwind CSS** - Utility-first CSS
- **AWS SDK** - S3 file uploads
- **Zod** - Schema validation
- **Lucide Vue** - Icon library
