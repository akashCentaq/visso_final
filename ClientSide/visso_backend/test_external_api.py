"""
Example script for testing organization API endpoints with API key authentication
"""

import requests
import json
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configuration
API_KEY = os.getenv('EXTERNAL_API_KEY', 'your-secure-api-key-here')
BASE_URL = os.getenv('API_BASE_URL', 'http://localhost:5000/api/organizations')

# Headers
headers = {
    'X-API-Key': API_KEY,
    'Content-Type': 'application/json'
}


def list_organizations():
    """Get all organizations"""
    print("\n=== Listing All Organizations ===")
    try:
        response = requests.get(f"{BASE_URL}/", headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None


def get_organization(org_id):
    """Get organization by ID"""
    print(f"\n=== Getting Organization {org_id} ===")
    try:
        response = requests.get(f"{BASE_URL}/{org_id}", headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None


def create_organization(data):
    """Create a new organization"""
    print("\n=== Creating Organization ===")
    print(f"Data: {json.dumps(data, indent=2)}")
    try:
        response = requests.post(f"{BASE_URL}/", headers=headers, json=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None


def update_organization(org_id, data):
    """Update an organization"""
    print(f"\n=== Updating Organization {org_id} ===")
    print(f"Data: {json.dumps(data, indent=2)}")
    try:
        response = requests.put(f"{BASE_URL}/{org_id}", headers=headers, json=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None


def activate_organization(org_id):
    """Activate an organization"""
    print(f"\n=== Activating Organization {org_id} ===")
    try:
        response = requests.patch(f"{BASE_URL}/{org_id}/activate", headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None


def deactivate_organization(org_id):
    """Deactivate an organization"""
    print(f"\n=== Deactivating Organization {org_id} ===")
    try:
        response = requests.patch(f"{BASE_URL}/{org_id}/deactivate", headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None


def delete_organization(org_id):
    """Delete an organization"""
    print(f"\n=== Deleting Organization {org_id} ===")
    try:
        response = requests.delete(f"{BASE_URL}/{org_id}", headers=headers)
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
    list_organizations()
    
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


def main():
    """Main function to demonstrate API usage"""
    print("=" * 60)
    print("Organization API - External Server Integration Example")
    print("=" * 60)
    print(f"API Key: {API_KEY[:10]}... (truncated)")
    print(f"Base URL: {BASE_URL}")
    
    # Test authentication
    test_authentication()
    
    # Example workflow
    print("\n" + "=" * 60)
    print("Example Workflow")
    print("=" * 60)
    
    # 1. List all organizations
    list_organizations()
    
    # 2. Create a new organization
    new_org_data = {
        "name": "External Integration Test Org",
        "description": "Organization created via API key for testing",
        "contact_email": "test@external.com",
        "contact_phone": "+1234567890",
        "address": "123 External St, API City",
        "website": "https://external-test.com"
    }
    result = create_organization(new_org_data)
    
    # Extract organization ID if creation was successful
    if result and 'organization' in result:
        org_id = result['organization'].get('id')
        
        if org_id:
            # 3. Get the created organization
            get_organization(org_id)
            
            # 4. Update the organization
            update_data = {
                "description": "Updated via external API",
                "contact_email": "updated@external.com"
            }
            update_organization(org_id, update_data)
            
            # 5. Deactivate the organization
            deactivate_organization(org_id)
            
            # 6. Activate the organization
            activate_organization(org_id)
            
            # 7. Delete the organization (optional - uncomment to test)
            # delete_organization(org_id)
    
    print("\n" + "=" * 60)
    print("Testing Complete")
    print("=" * 60)


if __name__ == "__main__":
    main()
