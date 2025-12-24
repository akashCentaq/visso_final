# Visso Backend

A Flask-based REST API backend for managing orders, advertisements, revisions, and user management for the Visso platform.

## 📁 Project Structure

```
visso_backend/
├── app/                          # Main application package
│   ├── __init__.py              # App factory and initialization
│   ├── extensions.py            # Flask extensions (SQLAlchemy, Migrate)
│   │
│   ├── models/                  # Database models (SQLAlchemy)
│   │   ├── __init__.py         # Model exports
│   │   ├── user_model.py       # User/authentication model
│   │   ├── order_model.py      # Order, files, and status history
│   │   ├── advertisment_model.py # Advertisement and files
│   │   ├── revision_model.py   # Revision requests and files
│   │   ├── service_model.py    # Service offerings
│   │   ├── organization_model.py # Organization data
│   │   ├── comment_model.py    # Comments system
│   │   ├── notification_model.py # User notifications
│   │   └── download_model.py   # Download tracking
│   │
│   ├── routes/                  # API route definitions (Blueprints)
│   │   ├── __init__.py         # Blueprint registration
│   │   ├── auth_routes.py      # Authentication endpoints (/auth)
│   │   ├── user_routes.py      # User management (/users)
│   │   ├── order_routes.py     # Order operations (/orders)
│   │   ├── advertisement_routes.py # Advertisement endpoints (/advertisements)
│   │   ├── revision_routes.py  # Revision requests (/revisions)
│   │   ├── service_routes.py   # Service management (/services)
│   │   ├── organization_routes.py # Organization endpoints (/organizations)
│   │   ├── upload_routes.py    # File upload handling
│   │   ├── comment_routes.py   # Comments (inactive)
│   │   ├── notification_routes.py # Notifications (inactive)
│   │   └── download_routes.py  # Downloads (inactive)
│   │
│   ├── controllers/             # Business logic controllers
│   │   ├── auth_controller.py  # Authentication logic
│   │   ├── user_controller.py  # User operations
│   │   ├── order_controller.py # Order management
│   │   ├── advertisement_controller.py # Advertisement handling
│   │   ├── revision_controller.py # Revision workflow
│   │   ├── service_controller.py # Service operations
│   │   ├── organization_controller.py # Organization logic
│   │   └── upload_controller.py # File upload processing
│   │
│   ├── services/                # Data access layer (database operations)
│   │   ├── auth_service.py     # Authentication services
│   │   ├── user_service.py     # User CRUD operations
│   │   ├── order_service.py    # Order database operations
│   │   ├── advertisement_service.py # Advertisement operations
│   │   ├── revision_service.py # Revision data operations
│   │   ├── service_service.py  # Service CRUD
│   │   ├── organization_service.py # Organization operations
│   │   └── upload_service.py   # File storage services
│   │
│   └── middleware/              # Request/response middleware
│       ├── __init__.py
│       └── auth_middleware.py  # JWT token validation
│
├── migrations/                  # Database migration files (Alembic)
│   ├── alembic.ini             # Alembic configuration
│   ├── env.py                  # Migration environment
│   ├── script.py.mako          # Migration template
│   └── versions/               # Migration version files
│
├── config.py                    # Application configuration
├── run.py                       # Application entry point
├── requirements.txt             # Python dependencies
├── clear_db.py                  # Database reset utility
└── readme.md                    # This file
```

## 🏗️ Architecture Overview

The application follows a **layered architecture** pattern:

### 1. **Routes Layer** (`app/routes/`)
- Defines API endpoints and URL structure
- Handles HTTP requests/responses
- Uses Flask Blueprints for modular route organization
- Routes are registered with URL prefixes (e.g., `/users`, `/orders`, `/auth`)

### 2. **Controllers Layer** (`app/controllers/`)
- Contains business logic and request validation
- Processes incoming data and formats responses
- Coordinates between routes and services
- Handles error responses and status codes

### 3. **Services Layer** (`app/services/`)
- Direct database operations and queries
- CRUD operations for all models
- Transaction management
- Data persistence logic

### 4. **Models Layer** (`app/models/`)
- SQLAlchemy ORM models
- Database schema definitions
- Model relationships and constraints
- Data validation rules

### 5. **Middleware** (`app/middleware/`)
- JWT authentication and authorization
- Token validation and user context
- Request preprocessing

## 🔑 Key Components

### **Extensions** (`extensions.py`)
- **db**: SQLAlchemy database instance
- **migrate**: Flask-Migrate for database migrations

### **Configuration** (`config.py`)
- Database connection settings
- JWT token configuration
- Secret keys and security settings
- CORS configuration

### **Application Factory** (`app/__init__.py`)
- Creates and configures Flask app
- Initializes extensions
- Registers blueprints
- Sets up CORS

## 📦 Core Features

### **Authentication**
- JWT-based authentication
- Token generation and validation
- User login/logout/register
- Password hashing with Werkzeug

### **Order Management**
- Create and track orders
- Assign orders to artists
- Order status workflow
- File attachments and reference links
- Status history tracking

### **Advertisement System**
- Artists submit advertisement versions
- Client review and approval workflow
- Version tracking
- File attachments

### **Revision Workflow**
- Request revisions on advertisements
- Track revision status
- Link revisions to new advertisement versions
- File attachments for revision details

### **User Management**
- User CRUD operations
- Role-based access (client, artist, admin)
- User activation/deactivation
- Profile management

### **Service & Organization**
- Manage service offerings
- Organization profiles
- Service categorization

## 🗄️ Database Models

| Model | Purpose |
|-------|---------|
| `User` | User accounts and authentication |
| `Order` | Customer orders and assignments |
| `OrderFile` | Files attached to orders |
| `OrderStatusHistory` | Order status change tracking |
| `ReferenceLink` | Reference URLs for orders |
| `Advertisement` | Artist submissions for orders |
| `AdvertisementFile` | Files for advertisements |
| `RevisionRequest` | Revision requests from clients |
| `RevisionFile` | Files for revision details |
| `RevisionReferenceLink` | Reference links for revisions |
| `Service` | Available services |
| `Organization` | Organization details |
| `Comment` | Comments (planned) |
| `Notification` | User notifications (planned) |
| `Download` | Download tracking (planned) |

## 🚀 Getting Started

### Prerequisites
- Python 3.8+
- pip

### Installation

1. **Install dependencies:**
```bash
pip install -r requirements.txt
```

2. **Set up environment variables:**
Create a `.env` file in the root directory:
```env
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret-key
DATABASE_URL=sqlite:///visso.db
```

3. **Initialize database:**
```bash
flask db upgrade
```

4. **Run the application:**
```bash
python run.py
```

The server will start on `http://0.0.0.0:5000`

## 🔧 Database Management

### Create new migration:
```bash
flask db migrate -m "Description of changes"
```

### Apply migrations:
```bash
flask db upgrade
```

### Clear database:
```bash
python clear_db.py
```

## 📡 API Structure

All routes are prefixed with their blueprint name:

- `/auth/*` - Authentication endpoints
- `/users/*` - User management
- `/orders/*` - Order operations
- `/advertisements/*` - Advertisement submissions
- `/revisions/*` - Revision requests
- `/services/*` - Service management
- `/organizations/*` - Organization management
- `/upload/*` - File uploads

## 🔒 Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 🛠️ Technology Stack

- **Flask** - Web framework
- **SQLAlchemy** - ORM
- **Flask-Migrate** - Database migrations
- **Flask-CORS** - Cross-origin resource sharing
- **PyJWT** - JWT token handling
- **Werkzeug** - Password hashing and security
- **SQLite** - Default database (configurable)

## 📝 Development Notes

- CORS is enabled for all origins in development
- Debug mode is enabled by default
- Token expiry: 1 hour (access), 30 days (refresh)
- Database: SQLite (development), configurable for production

---

**Note:** Some features (comments, notifications, downloads) are currently inactive but have models and routes prepared for future implementation.