"""
Example script for testing user API endpoints with API key authentication
"""

import requests
import json
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configuration
API_KEY = os.getenv('EXTERNAL_API_KEY', 'your-secure-api-key-here')
BASE_URL = os.getenv('API_BASE_URL', 'http://localhost:5000/api/users')

# Headers
headers = {
    'X-API-Key': API_KEY,
    'Content-Type': 'application/json'
}


def list_users():
    """Get all users"""
    print("\n=== Listing All Users ===")
    try:
        response = requests.get(f"{BASE_URL}/", headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None


def get_user(user_id):
    """Get user by ID"""
    print(f"\n=== Getting User {user_id} ===")
    try:
        response = requests.get(f"{BASE_URL}/{user_id}", headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None


def get_users_by_role(role):
    """Get users by role"""
    print(f"\n=== Getting Users with Role: {role} ===")
    try:
        response = requests.get(f"{BASE_URL}/role/{role}", headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None


def create_user(data):
    """Create a new user"""
    print("\n=== Creating User ===")
    print(f"Data: {json.dumps(data, indent=2)}")
    try:
        response = requests.post(f"{BASE_URL}/", headers=headers, json=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None


def update_user(user_id, data):
    """Update a user"""
    print(f"\n=== Updating User {user_id} ===")
    print(f"Data: {json.dumps(data, indent=2)}")
    try:
        response = requests.put(f"{BASE_URL}/{user_id}", headers=headers, json=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None


def activate_user(user_id):
    """Activate a user"""
    print(f"\n=== Activating User {user_id} ===")
    try:
        response = requests.patch(f"{BASE_URL}/{user_id}/activate", headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None


def deactivate_user(user_id):
    """Deactivate a user"""
    print(f"\n=== Deactivating User {user_id} ===")
    try:
        response = requests.patch(f"{BASE_URL}/{user_id}/deactivate", headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None


def delete_user(user_id):
    """Delete a user"""
    print(f"\n=== Deleting User {user_id} ===")
    try:
        response = requests.delete(f"{BASE_URL}/{user_id}", headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None


def test_authentication():
    """Test API key authentication"""
    print("\n=== Testing Authentication ===")
    
    # Test with valid API key
    print("\n1. Testing with valid API key:")
    list_users()
    
    # Test with invalid API key
    print("\n2. Testing with invalid API key:")
    invalid_headers = {
        'X-API-Key': 'invalid-key-12345',
        'Content-Type': 'application/json'
    }
    try:
        response = requests.get(f"{BASE_URL}/", headers=invalid_headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
    except Exception as e:
        print(f"Error: {e}")
    
    # Test without API key
    print("\n3. Testing without API key:")
    no_auth_headers = {'Content-Type': 'application/json'}
    try:
        response = requests.get(f"{BASE_URL}/", headers=no_auth_headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
    except Exception as e:
        print(f"Error: {e}")


def test_role_queries():
    """Test querying users by role"""
    print("\n=== Testing Role-Based Queries ===")
    
    roles = ['admin', 'artist', 'client']
    
    for role in roles:
        get_users_by_role(role)


def main():
    """Main function to demonstrate API usage"""
    print("=" * 60)
    print("User API - External Server Integration Example")
    print("=" * 60)
    print(f"API Key: {API_KEY[:10]}... (truncated)")
    print(f"Base URL: {BASE_URL}")
    
    # Test authentication
    test_authentication()
    
    # Example workflow
    print("\n" + "=" * 60)
    print("Example Workflow")
    print("=" * 60)
    
    # 1. List all users
    list_users()
    
    # 2. Test role-based queries
    test_role_queries()
    
    # 3. Create a new user
    new_user_data = {
        "email": f"external_test_{hash(os.urandom(8))}@example.com",
        "password": "SecurePassword123!",
        "role": "client",
        "full_name": "External Test User",
        "phone": "+1234567890",
        "address": "123 API Test Street"
    }
    result = create_user(new_user_data)
    
    # Extract user ID if creation was successful
    if result and 'user' in result:
        user_id = result['user'].get('id')
        
        if user_id:
            # 4. Get the created user
            get_user(user_id)
            
            # 5. Update the user
            update_data = {
                "full_name": "Updated External Test User",
                "phone": "+9876543210"
            }
            update_user(user_id, update_data)
            
            # 6. Deactivate the user
            deactivate_user(user_id)
            
            # 7. Activate the user
            activate_user(user_id)
            
            # 8. Delete the user (optional - uncomment to test)
            # delete_user(user_id)
            
            print(f"\n✓ Test user created with ID: {user_id}")
            print(f"  Email: {new_user_data['email']}")
            print(f"  You can manually delete this user or uncomment delete_user() above")
    
    print("\n" + "=" * 60)
    print("Testing Complete")
    print("=" * 60)


if __name__ == "__main__":
    main()
