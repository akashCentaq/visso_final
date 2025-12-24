"""
Combined test script for testing both Organization and User API endpoints 
with API key authentication
"""

import requests
import json
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configuration
API_KEY = os.getenv('EXTERNAL_API_KEY', 'your-secure-api-key-here')
BASE_URL = os.getenv('API_BASE_URL', 'http://localhost:5000/api')

# Headers
headers = {
    'X-API-Key': API_KEY,
    'Content-Type': 'application/json'
}


def test_authentication(endpoint):
    """Test API key authentication on an endpoint"""
    print(f"\n=== Testing Authentication on {endpoint} ===")
    
    # Test with valid API key
    print("\n✓ Testing with valid API key:")
    try:
        response = requests.get(f"{BASE_URL}/{endpoint}/", headers=headers)
        print(f"  Status: {response.status_code}")
        if response.status_code == 200:
            print(f"  ✓ Authentication successful")
        else:
            print(f"  ✗ Unexpected status code")
    except Exception as e:
        print(f"  ✗ Error: {e}")
    
    # Test with invalid API key
    print("\n✗ Testing with invalid API key:")
    invalid_headers = {'X-API-Key': 'invalid-key', 'Content-Type': 'application/json'}
    try:
        response = requests.get(f"{BASE_URL}/{endpoint}/", headers=invalid_headers)
        print(f"  Status: {response.status_code}")
        if response.status_code == 401:
            print(f"  ✓ Correctly rejected invalid API key")
        else:
            print(f"  ✗ Should have returned 401")
    except Exception as e:
        print(f"  Error: {e}")
    
    # Test without authentication
    print("\n✗ Testing without authentication:")
    no_auth_headers = {'Content-Type': 'application/json'}
    try:
        response = requests.get(f"{BASE_URL}/{endpoint}/", headers=no_auth_headers)
        print(f"  Status: {response.status_code}")
        if response.status_code == 401:
            print(f"  ✓ Correctly rejected missing authentication")
        else:
            print(f"  ✗ Should have returned 401")
    except Exception as e:
        print(f"  Error: {e}")


def test_organizations():
    """Test organization API endpoints"""
    print("\n" + "=" * 70)
    print("TESTING ORGANIZATION API")
    print("=" * 70)
    
    # Test authentication
    test_authentication('organizations')
    
    # List organizations
    print("\n=== Listing Organizations ===")
    try:
        response = requests.get(f"{BASE_URL}/organizations/", headers=headers)
        if response.status_code == 200:
            data = response.json()
            print(f"✓ Found {len(data.get('organizations', []))} organizations")
        else:
            print(f"✗ Status: {response.status_code}")
    except Exception as e:
        print(f"✗ Error: {e}")
    
    # Create organization
    print("\n=== Creating Test Organization ===")
    org_data = {
        "name": "API Test Organization",
        "description": "Created via external API for testing",
        "contact_email": "api_test@example.com",
        "contact_phone": "+1234567890",
        "address": "123 API Street"
    }
    try:
        response = requests.post(f"{BASE_URL}/organizations/", headers=headers, json=org_data)
        if response.status_code == 201:
            org_id = response.json().get('organization', {}).get('id')
            print(f"✓ Organization created with ID: {org_id}")
            return org_id
        else:
            print(f"✗ Status: {response.status_code}")
            print(f"  Response: {response.json()}")
    except Exception as e:
        print(f"✗ Error: {e}")
    
    return None


def test_users():
    """Test user API endpoints"""
    print("\n" + "=" * 70)
    print("TESTING USER API")
    print("=" * 70)
    
    # Test authentication
    test_authentication('users')
    
    # List users
    print("\n=== Listing Users ===")
    try:
        response = requests.get(f"{BASE_URL}/users/", headers=headers)
        if response.status_code == 200:
            data = response.json()
            print(f"✓ Found {len(data.get('users', []))} users")
        else:
            print(f"✗ Status: {response.status_code}")
    except Exception as e:
        print(f"✗ Error: {e}")
    
    # Test role-based query
    print("\n=== Getting Users by Role ===")
    for role in ['admin', 'artist', 'client']:
        try:
            response = requests.get(f"{BASE_URL}/users/role/{role}", headers=headers)
            if response.status_code == 200:
                data = response.json()
                print(f"✓ {role}: {len(data.get('users', []))} users")
            else:
                print(f"✗ {role}: Status {response.status_code}")
        except Exception as e:
            print(f"✗ {role}: Error - {e}")
    
    # Create user
    print("\n=== Creating Test User ===")
    user_data = {
        "email": f"api_test_{os.urandom(4).hex()}@example.com",
        "password": "TestPassword123!",
        "role": "client",
        "full_name": "API Test User",
        "phone": "+9876543210"
    }
    try:
        response = requests.post(f"{BASE_URL}/users/", headers=headers, json=user_data)
        if response.status_code == 201:
            user_id = response.json().get('user', {}).get('id')
            print(f"✓ User created with ID: {user_id}")
            print(f"  Email: {user_data['email']}")
            return user_id
        else:
            print(f"✗ Status: {response.status_code}")
            print(f"  Response: {response.json()}")
    except Exception as e:
        print(f"✗ Error: {e}")
    
    return None


def test_update_operations(org_id, user_id):
    """Test update operations"""
    print("\n" + "=" * 70)
    print("TESTING UPDATE OPERATIONS")
    print("=" * 70)
    
    # Update organization
    if org_id:
        print(f"\n=== Updating Organization {org_id} ===")
        try:
            update_data = {"description": "Updated via API test"}
            response = requests.put(
                f"{BASE_URL}/organizations/{org_id}",
                headers=headers,
                json=update_data
            )
            if response.status_code == 200:
                print(f"✓ Organization updated successfully")
            else:
                print(f"✗ Status: {response.status_code}")
        except Exception as e:
            print(f"✗ Error: {e}")
    
    # Update user
    if user_id:
        print(f"\n=== Updating User {user_id} ===")
        try:
            update_data = {"full_name": "Updated API Test User"}
            response = requests.put(
                f"{BASE_URL}/users/{user_id}",
                headers=headers,
                json=update_data
            )
            if response.status_code == 200:
                print(f"✓ User updated successfully")
            else:
                print(f"✗ Status: {response.status_code}")
        except Exception as e:
            print(f"✗ Error: {e}")


def test_activate_deactivate(org_id, user_id):
    """Test activate/deactivate operations"""
    print("\n" + "=" * 70)
    print("TESTING ACTIVATE/DEACTIVATE OPERATIONS")
    print("=" * 70)
    
    # Deactivate and activate organization
    if org_id:
        print(f"\n=== Organization {org_id} ===")
        try:
            # Deactivate
            response = requests.patch(f"{BASE_URL}/organizations/{org_id}/deactivate", headers=headers)
            if response.status_code == 200:
                print(f"✓ Deactivated successfully")
            else:
                print(f"✗ Deactivate failed: {response.status_code}")
            
            # Activate
            response = requests.patch(f"{BASE_URL}/organizations/{org_id}/activate", headers=headers)
            if response.status_code == 200:
                print(f"✓ Activated successfully")
            else:
                print(f"✗ Activate failed: {response.status_code}")
        except Exception as e:
            print(f"✗ Error: {e}")
    
    # Deactivate and activate user
    if user_id:
        print(f"\n=== User {user_id} ===")
        try:
            # Deactivate
            response = requests.patch(f"{BASE_URL}/users/{user_id}/deactivate", headers=headers)
            if response.status_code == 200:
                print(f"✓ Deactivated successfully")
            else:
                print(f"✗ Deactivate failed: {response.status_code}")
            
            # Activate
            response = requests.patch(f"{BASE_URL}/users/{user_id}/activate", headers=headers)
            if response.status_code == 200:
                print(f"✓ Activated successfully")
            else:
                print(f"✗ Activate failed: {response.status_code}")
        except Exception as e:
            print(f"✗ Error: {e}")


def cleanup(org_id, user_id):
    """Optional cleanup - delete test records"""
    print("\n" + "=" * 70)
    print("CLEANUP (Optional)")
    print("=" * 70)
    print("\nTest records created:")
    if org_id:
        print(f"  - Organization ID: {org_id}")
    if user_id:
        print(f"  - User ID: {user_id}")
    
    print("\nTo delete these test records, uncomment the cleanup code in the script.")
    
    # Uncomment below to actually delete test records
    # if org_id:
    #     response = requests.delete(f"{BASE_URL}/organizations/{org_id}", headers=headers)
    #     print(f"Organization deleted: {response.status_code == 200}")
    
    # if user_id:
    #     response = requests.delete(f"{BASE_URL}/users/{user_id}", headers=headers)
    #     print(f"User deleted: {response.status_code == 200}")


def main():
    """Main test function"""
    print("=" * 70)
    print("EXTERNAL API COMPREHENSIVE TEST SUITE")
    print("=" * 70)
    print(f"API Key: {API_KEY[:15]}... (truncated)")
    print(f"Base URL: {BASE_URL}")
    print("=" * 70)
    
    # Test organizations
    org_id = test_organizations()
    
    # Test users
    user_id = test_users()
    
    # Test updates
    test_update_operations(org_id, user_id)
    
    # Test activate/deactivate
    test_activate_deactivate(org_id, user_id)
    
    # Cleanup info
    cleanup(org_id, user_id)
    
    # Summary
    print("\n" + "=" * 70)
    print("TEST SUMMARY")
    print("=" * 70)
    print("✓ Authentication tested on both endpoints")
    print("✓ Organization API tested")
    print("✓ User API tested")
    print("✓ Update operations tested")
    print("✓ Activate/deactivate operations tested")
    print("\nAll API key authentication tests completed!")
    print("=" * 70)


if __name__ == "__main__":
    main()
