# Backend for Visso - Artist Management System

## Overview
This is a Node.js backend application built with Express.js and Prisma ORM for managing artists, orders, workflows, and external orders. The system provides role-based access control and comprehensive workflow management capabilities.

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt/bcryptjs

## Project Structure

### Root Files
- **`server.js`** - Main application entry point, sets up Express server and middleware
- **`package.json`** - Project dependencies and scripts
- **`prisma.js`** - Prisma client initialization and database connection
- **`seed.js`** - Database seeding script for initial data

### `/prisma`
Database schema and migrations directory.
- **`schema.prisma`** - Database schema definition with models, enums, and relationships
- **`/migrations`** - Database migration history files

#### Key Models:
- **Organisation** - Multi-tenant organization structure
- **User** - Users with roles (SUPER_ADMIN, ADMIN, CLIENT, ARTIST)
- **Order** - Internal orders with status tracking
- **ExternalOrder** - External orders requiring review/approval
- **Workflow** - Custom workflow definitions
- **Stage** - Individual stages within workflows
- **List** - User-defined lists for organization
- **StageLog** - Activity logs for stage changes

### `/generated/prisma`
Auto-generated Prisma Client files. These files are created by Prisma and should not be edited manually.

### `/routes`
API route definitions - maps HTTP endpoints to controllers.
- **`index.js`** - Main router that combines all route modules
- **`authRoutes.js`** - Authentication endpoints (login, register, etc.)
- **`userRoutes.js`** - User management endpoints
- **`orderRoutes.js`** - Order management endpoints
- **`externalExternalRoutes.js`** - External order handling endpoints
- **`listRoutes.js`** - List management endpoints
- **`workflowRoutes.js`** - Workflow configuration endpoints
- **`stageRoutes.js`** - Stage management endpoints
- **`stageLogRoutes.js`** - Stage log/activity endpoints
- **`workflowStageAssignmentRoutes.js`** - Artist assignment to workflow stages

### `/controllers`
Request handlers - process incoming requests and return responses.
- **`authController.js`** - Handles authentication logic (login, register, verify)
- **`userController.js`** - User CRUD operations
- **`orderController.js`** - Order management logic
- **`externalOrderController.js`** - External order processing
- **`listController.js`** - List operations
- **`workflowController.js`** - Workflow management
- **`stageController.js`** - Stage operations
- **`stageLogController.js`** - Stage logging
- **`workflowStageAssignmentController.js`** - Artist-stage assignments

### `/services`
Business logic layer - contains the core application logic.
- **`authService.js`** - Authentication business logic (JWT generation, password hashing)
- **`userService.js`** - User management logic
- **`orderService.js`** - Order processing logic
- **`externalOrderService.js`** - External order handling
- **`listService.js`** - List management logic
- **`workflowService.js`** - Workflow operations
- **`stageService.js`** - Stage operations
- **`stageLogService.js`** - Stage activity tracking
- **`workflowStageAssignmentService.js`** - Assignment management

### `/middleware`
- **`authMiddleware.js`** - JWT authentication middleware and role-based authorization checks

## Key Features

### Authentication & Authorization
- JWT-based authentication
- Role-based access control (RBAC)
- Roles: SUPER_ADMIN, ADMIN, CLIENT, ARTIST
- Password hashing with bcrypt

### Multi-tenancy
- Organization-based data isolation
- Users, orders, and workflows are scoped to organizations

### Order Management
- Internal orders with workflow tracking
- External orders with review/approval process
- Order status tracking (PENDING, IN_PROGRESS, COMPLETED, CANCELLED)
- Stage-based progress tracking

### Workflow System
- Custom workflow creation
- Multiple stages per workflow
- Artist assignment to specific workflow stages
- Stage status tracking (NOT_YET_STARTED, STARTED, COMPLETED)
- Stage activity logging

### External Orders
- Separate review process for external orders
- Priority levels (LOW, MEDIUM, HIGH, URGENT)
- Status tracking (PENDING_REVIEW, REVIEWED, APPROVED, REJECTED, CONVERTED)
- Comment system for collaboration

## API Structure
All API endpoints are prefixed with `/api`:
- `/api/auth` - Authentication endpoints
- `/api/users` - User management
- `/api/orders` - Order operations
- `/api/externalOrder` - External order handling
- `/api/lists` - List management
- `/api/workflows` - Workflow configuration
- `/api/stages` - Stage operations
- `/api/stage-logs` - Activity logs
- `/api/workflow-stage-assignments` - Artist assignments

## Available Scripts

```bash
# Start the server in production mode
npm start

# Start the server in development mode with auto-reload
npm run dev

# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Open Prisma Studio (database GUI)
npx prisma studio
```

## Environment Variables
Create a `.env` file in the root directory with:
```
DATABASE_URL=postgresql://user:password@localhost:5432/database_name
JWT_SECRET=your_jwt_secret_key
PORT=8000
```

## Database Schema Highlights
- **Cascading deletes** - Deleting an organization removes all related data
- **Timestamps** - All models include createdAt and updatedAt fields
- **Enums** - Strongly typed status fields and roles
- **Relations** - Full relational structure between entities

## Architecture Pattern
This project follows the **MVC (Model-View-Controller)** pattern with an additional service layer:
1. **Routes** - Define API endpoints
2. **Controllers** - Handle HTTP requests/responses
3. **Services** - Contain business logic
4. **Prisma Models** - Database schema and ORM
5. **Middleware** - Authentication and authorization

## Getting Started
1. Install dependencies: `npm install`
2. Set up environment variables in `.env`
3. Run database migrations: `npx prisma migrate dev`
4. Generate Prisma Client: `npx prisma generate`
5. (Optional) Seed the database: `node seed.js`
6. Start the server: `npm run dev`

The server will start at `http://localhost:8000`.
