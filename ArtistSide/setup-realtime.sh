#!/bin/bash

# Redis & Real-time Setup Script
# This script helps you set up Redis and start the application

set -e

echo "🚀 Redis & Real-time Setup for Visso"
echo "===================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ️  $1${NC}"
}

# Check if Redis is installed
echo "Checking Redis installation..."
if command -v redis-server &> /dev/null; then
    print_success "Redis is installed"
    REDIS_VERSION=$(redis-server --version | head -n 1)
    echo "   $REDIS_VERSION"
else
    print_error "Redis is not installed"
    echo ""
    echo "Please install Redis:"
    echo "   macOS:   brew install redis"
    echo "   Ubuntu:  sudo apt-get install redis-server"
    echo "   CentOS:  sudo yum install redis"
    exit 1
fi

echo ""
echo "Checking if Redis is running..."
if redis-cli -a akash12345 ping &> /dev/null; then
    print_success "Redis is already running with authentication"
else
    print_info "Starting Redis with password authentication..."
    
    # Try to start Redis with password
    if command -v brew &> /dev/null; then
        # macOS with Homebrew
        echo "Starting Redis via Homebrew..."
        brew services start redis || true
        sleep 2
        
        # Configure password
        redis-cli CONFIG SET requirepass akash12345 &> /dev/null || true
        
        if redis-cli -a akash12345 ping &> /dev/null; then
            print_success "Redis started successfully"
        else
            print_error "Failed to start Redis. Please start manually:"
            echo "   redis-server --requirepass akash12345"
            exit 1
        fi
    else
        # Linux or manual start
        print_info "Please start Redis manually with:"
        echo "   redis-server --requirepass akash12345 &"
        echo ""
        read -p "Press Enter after starting Redis..."
    fi
fi

# Test Redis connection
echo ""
echo "Testing Redis connection..."
if redis-cli -a akash12345 ping &> /dev/null; then
    print_success "Redis connection successful"
else
    print_error "Cannot connect to Redis"
    exit 1
fi

# Check backend dependencies
echo ""
echo "Checking backend dependencies..."
cd backend_for_visso

if [ ! -d "node_modules" ]; then
    print_info "Installing backend dependencies..."
    npm install
else
    print_success "Backend dependencies already installed"
fi

# Check if @socket.io/redis-adapter is installed
if [ ! -d "node_modules/@socket.io/redis-adapter" ]; then
    print_info "Installing Redis adapter for Socket.IO..."
    npm install @socket.io/redis-adapter
else
    print_success "Redis adapter already installed"
fi

# Check environment variables
echo ""
echo "Checking backend environment variables..."
if [ ! -f ".env" ]; then
    print_info "Creating .env file from example..."
    cp .env.example .env
    echo ""
    print_info "Please update the .env file with your configuration"
else
    print_success "Backend .env file exists"
    
    # Check if Redis config exists in .env
    if grep -q "REDIS_PASSWORD" .env; then
        print_success "Redis configuration found in .env"
    else
        print_info "Adding Redis configuration to .env..."
        echo "" >> .env
        echo "# Redis Configuration" >> .env
        echo "REDIS_HOST=127.0.0.1" >> .env
        echo "REDIS_PORT=6379" >> .env
        echo "REDIS_PASSWORD=akash12345" >> .env
    fi
fi

# Check frontend dependencies
echo ""
echo "Checking frontend dependencies..."
cd ../frontend_for_visso

if [ ! -d "node_modules" ]; then
    print_info "Installing frontend dependencies..."
    npm install
else
    print_success "Frontend dependencies already installed"
fi

# Check frontend environment
echo ""
echo "Checking frontend environment variables..."
if [ ! -f ".env.local" ]; then
    print_info "Creating .env.local file..."
    if [ -f ".env.local.example" ]; then
        cp .env.local.example .env.local
    else
        echo "NEXT_PUBLIC_API_URL=http://192.168.18.92:8000" > .env.local
        echo "NEXT_PUBLIC_BACKEND_URL=http://192.168.18.92:8000" >> .env.local
    fi
    print_success ".env.local created"
else
    print_success "Frontend .env.local exists"
fi

cd ..

echo ""
echo "========================================="
print_success "Setup Complete!"
echo "========================================="
echo ""
echo "Next steps:"
echo ""
echo "1. Start the backend server:"
echo "   cd backend_for_visso && npm run dev"
echo ""
echo "2. In a new terminal, start the frontend:"
echo "   cd frontend_for_visso && npm run dev"
echo ""
echo "3. Open your browser and check the console for:"
echo "   ✅ Socket connected"
echo "   🟢 Live indicator"
echo ""
print_info "For detailed documentation, see REDIS_REALTIME_SETUP.md"
echo ""
