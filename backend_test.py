#!/usr/bin/env python3
"""
MangaLIB Backend API Testing Suite
Tests authentication system, protected endpoints, CORS, and basic functionality
"""

import requests
import json
import os
import sys
from datetime import datetime
import uuid

# Get backend URL from frontend .env file
def get_backend_url():
    try:
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('REACT_APP_BACKEND_URL='):
                    return line.split('=', 1)[1].strip()
    except FileNotFoundError:
        return "http://localhost:8001"
    return "http://localhost:8001"

BASE_URL = get_backend_url()
API_URL = f"{BASE_URL}/api"

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'

def print_test_header(test_name):
    print(f"\n{Colors.BLUE}{Colors.BOLD}{'='*60}{Colors.ENDC}")
    print(f"{Colors.BLUE}{Colors.BOLD}Testing: {test_name}{Colors.ENDC}")
    print(f"{Colors.BLUE}{Colors.BOLD}{'='*60}{Colors.ENDC}")

def print_success(message):
    print(f"{Colors.GREEN}✅ {message}{Colors.ENDC}")

def print_error(message):
    print(f"{Colors.RED}❌ {message}{Colors.ENDC}")

def print_warning(message):
    print(f"{Colors.YELLOW}⚠️  {message}{Colors.ENDC}")

def print_info(message):
    print(f"{Colors.BLUE}ℹ️  {message}{Colors.ENDC}")

class MangaLibTester:
    def __init__(self):
        self.session = requests.Session()
        self.auth_token = None
        self.test_user_data = {
            "username": f"testuser_{uuid.uuid4().hex[:8]}",
            "email": f"test_{uuid.uuid4().hex[:8]}@example.com",
            "password": "testpassword123"
        }
        self.created_manga_id = None
        self.results = {
            "total_tests": 0,
            "passed": 0,
            "failed": 0,
            "errors": []
        }

    def run_test(self, test_name, test_func):
        """Run a test and track results"""
        self.results["total_tests"] += 1
        try:
            success = test_func()
            if success:
                self.results["passed"] += 1
                print_success(f"{test_name} - PASSED")
            else:
                self.results["failed"] += 1
                print_error(f"{test_name} - FAILED")
                self.results["errors"].append(test_name)
        except Exception as e:
            self.results["failed"] += 1
            print_error(f"{test_name} - ERROR: {str(e)}")
            self.results["errors"].append(f"{test_name}: {str(e)}")

    def test_basic_api(self):
        """Test 1: Basic API endpoints"""
        print_test_header("Basic API Endpoints")
        
        # Test root endpoint
        def test_root():
            try:
                response = self.session.get(f"{API_URL}/")
                print_info(f"GET {API_URL}/ - Status: {response.status_code}")
                
                if response.status_code == 200:
                    data = response.json()
                    print_info(f"Response: {data}")
                    return "message" in data and "MangaLIB API" in data["message"]
                return False
            except Exception as e:
                print_error(f"Root endpoint error: {e}")
                return False
        
        # Test featured manga endpoint
        def test_featured_manga():
            try:
                response = self.session.get(f"{API_URL}/manga/featured")
                print_info(f"GET {API_URL}/manga/featured - Status: {response.status_code}")
                
                if response.status_code == 200:
                    data = response.json()
                    print_info(f"Featured manga count: {len(data)}")
                    return isinstance(data, list)
                return False
            except Exception as e:
                print_error(f"Featured manga error: {e}")
                return False
        
        self.run_test("Root API endpoint", test_root)
        self.run_test("Featured manga endpoint", test_featured_manga)

    def test_user_registration(self):
        """Test 2: User registration"""
        print_test_header("User Registration")
        
        def test_register():
            try:
                response = self.session.post(
                    f"{API_URL}/auth/register",
                    json=self.test_user_data,
                    headers={"Content-Type": "application/json"}
                )
                print_info(f"POST {API_URL}/auth/register - Status: {response.status_code}")
                print_info(f"User data: {self.test_user_data['username']}, {self.test_user_data['email']}")
                
                if response.status_code == 200:
                    data = response.json()
                    print_info(f"Registration response: {data}")
                    
                    if "access_token" in data and "token_type" in data:
                        self.auth_token = data["access_token"]
                        print_success("JWT token received and stored")
                        return True
                else:
                    print_error(f"Registration failed: {response.text}")
                return False
            except Exception as e:
                print_error(f"Registration error: {e}")
                return False
        
        self.run_test("User registration with JWT token", test_register)

    def test_user_login(self):
        """Test 3: User login"""
        print_test_header("User Login")
        
        def test_login():
            try:
                login_data = {
                    "username": self.test_user_data["username"],
                    "password": self.test_user_data["password"]
                }
                
                response = self.session.post(
                    f"{API_URL}/auth/login",
                    json=login_data,
                    headers={"Content-Type": "application/json"}
                )
                print_info(f"POST {API_URL}/auth/login - Status: {response.status_code}")
                
                if response.status_code == 200:
                    data = response.json()
                    print_info(f"Login response: {data}")
                    
                    if "access_token" in data and "token_type" in data:
                        # Update token with login token
                        self.auth_token = data["access_token"]
                        print_success("Login successful, JWT token updated")
                        return True
                else:
                    print_error(f"Login failed: {response.text}")
                return False
            except Exception as e:
                print_error(f"Login error: {e}")
                return False
        
        def test_profile():
            try:
                if not self.auth_token:
                    print_error("No auth token available for profile test")
                    return False
                
                headers = {
                    "Authorization": f"Bearer {self.auth_token}",
                    "Content-Type": "application/json"
                }
                
                response = self.session.get(f"{API_URL}/auth/profile", headers=headers)
                print_info(f"GET {API_URL}/auth/profile - Status: {response.status_code}")
                
                if response.status_code == 200:
                    data = response.json()
                    print_info(f"Profile data: {data}")
                    return "username" in data and data["username"] == self.test_user_data["username"]
                else:
                    print_error(f"Profile fetch failed: {response.text}")
                return False
            except Exception as e:
                print_error(f"Profile error: {e}")
                return False
        
        self.run_test("User login", test_login)
        self.run_test("Get user profile with token", test_profile)

    def test_protected_endpoints(self):
        """Test 4: Protected endpoints"""
        print_test_header("Protected Endpoints")
        
        def test_create_manga():
            try:
                if not self.auth_token:
                    print_error("No auth token available for manga creation")
                    return False
                
                manga_data = {
                    "title": f"Test Manga {uuid.uuid4().hex[:8]}",
                    "description": "A test manga created during API testing",
                    "genres": ["Action", "Adventure"],
                    "type": "manga",
                    "status": "ongoing",
                    "author": "Test Author",
                    "artist": "Test Artist",
                    "year": 2024
                }
                
                headers = {
                    "Authorization": f"Bearer {self.auth_token}",
                    "Content-Type": "application/json"
                }
                
                response = self.session.post(
                    f"{API_URL}/manga/create",
                    json=manga_data,
                    headers=headers
                )
                print_info(f"POST {API_URL}/manga/create - Status: {response.status_code}")
                
                if response.status_code == 200:
                    data = response.json()
                    print_info(f"Created manga: {data.get('title', 'Unknown')}")
                    self.created_manga_id = data.get('id')
                    return True
                else:
                    print_error(f"Manga creation failed: {response.text}")
                return False
            except Exception as e:
                print_error(f"Manga creation error: {e}")
                return False
        
        def test_user_bookmarks():
            try:
                if not self.auth_token:
                    print_error("No auth token available for bookmarks test")
                    return False
                
                headers = {
                    "Authorization": f"Bearer {self.auth_token}",
                    "Content-Type": "application/json"
                }
                
                response = self.session.get(f"{API_URL}/manga/user/bookmarks", headers=headers)
                print_info(f"GET {API_URL}/manga/user/bookmarks - Status: {response.status_code}")
                
                if response.status_code == 200:
                    data = response.json()
                    print_info(f"User bookmarks count: {len(data)}")
                    return isinstance(data, list)
                else:
                    print_error(f"Bookmarks fetch failed: {response.text}")
                return False
            except Exception as e:
                print_error(f"Bookmarks error: {e}")
                return False
        
        def test_unauthorized_access():
            try:
                # Test without token
                response = self.session.post(f"{API_URL}/manga/create", json={"title": "Test"})
                print_info(f"POST {API_URL}/manga/create (no auth) - Status: {response.status_code}")
                
                # Should return 401 or 403
                if response.status_code in [401, 403]:
                    print_success("Unauthorized access properly blocked")
                    return True
                else:
                    print_error(f"Expected 401/403, got {response.status_code}")
                return False
            except Exception as e:
                print_error(f"Unauthorized test error: {e}")
                return False
        
        self.run_test("Create manga (requires auth)", test_create_manga)
        self.run_test("Get user bookmarks (requires auth)", test_user_bookmarks)
        self.run_test("Unauthorized access blocked", test_unauthorized_access)

    def test_cors_and_headers(self):
        """Test 5: CORS and headers"""
        print_test_header("CORS and Headers")
        
        def test_cors_headers():
            try:
                # Test preflight request
                headers = {
                    "Origin": "http://localhost:3000",
                    "Access-Control-Request-Method": "POST",
                    "Access-Control-Request-Headers": "Content-Type,Authorization"
                }
                
                response = self.session.options(f"{API_URL}/auth/login", headers=headers)
                print_info(f"OPTIONS {API_URL}/auth/login - Status: {response.status_code}")
                
                cors_headers = {
                    "Access-Control-Allow-Origin": response.headers.get("Access-Control-Allow-Origin"),
                    "Access-Control-Allow-Methods": response.headers.get("Access-Control-Allow-Methods"),
                    "Access-Control-Allow-Headers": response.headers.get("Access-Control-Allow-Headers"),
                    "Access-Control-Allow-Credentials": response.headers.get("Access-Control-Allow-Credentials")
                }
                
                print_info(f"CORS headers: {cors_headers}")
                
                # Check if CORS is properly configured
                return (
                    cors_headers["Access-Control-Allow-Origin"] is not None and
                    cors_headers["Access-Control-Allow-Methods"] is not None
                )
            except Exception as e:
                print_error(f"CORS test error: {e}")
                return False
        
        def test_content_type_headers():
            try:
                response = self.session.get(f"{API_URL}/")
                print_info(f"Content-Type: {response.headers.get('Content-Type')}")
                
                # Should return JSON content type
                content_type = response.headers.get('Content-Type', '')
                return 'application/json' in content_type
            except Exception as e:
                print_error(f"Content-Type test error: {e}")
                return False
        
        self.run_test("CORS headers configuration", test_cors_headers)
        self.run_test("Content-Type headers", test_content_type_headers)

    def test_error_handling(self):
        """Test 6: Error handling"""
        print_test_header("Error Handling")
        
        def test_invalid_login():
            try:
                invalid_data = {
                    "username": "nonexistent_user",
                    "password": "wrong_password"
                }
                
                response = self.session.post(
                    f"{API_URL}/auth/login",
                    json=invalid_data,
                    headers={"Content-Type": "application/json"}
                )
                print_info(f"Invalid login - Status: {response.status_code}")
                
                # Should return 401 for invalid credentials
                return response.status_code == 401
            except Exception as e:
                print_error(f"Invalid login test error: {e}")
                return False
        
        def test_duplicate_registration():
            try:
                # Try to register the same user again
                response = self.session.post(
                    f"{API_URL}/auth/register",
                    json=self.test_user_data,
                    headers={"Content-Type": "application/json"}
                )
                print_info(f"Duplicate registration - Status: {response.status_code}")
                
                # Should return 400 for duplicate user
                return response.status_code == 400
            except Exception as e:
                print_error(f"Duplicate registration test error: {e}")
                return False
        
        self.run_test("Invalid login credentials", test_invalid_login)
        self.run_test("Duplicate user registration", test_duplicate_registration)

    def run_all_tests(self):
        """Run all tests"""
        print(f"{Colors.BOLD}MangaLIB Backend API Testing Suite{Colors.ENDC}")
        print(f"Backend URL: {BASE_URL}")
        print(f"API URL: {API_URL}")
        print(f"Test started at: {datetime.now()}")
        
        # Run all test suites
        self.test_basic_api()
        self.test_user_registration()
        self.test_user_login()
        self.test_protected_endpoints()
        self.test_cors_and_headers()
        self.test_error_handling()
        
        # Print final results
        self.print_final_results()

    def print_final_results(self):
        """Print final test results"""
        print(f"\n{Colors.BOLD}{'='*60}{Colors.ENDC}")
        print(f"{Colors.BOLD}FINAL TEST RESULTS{Colors.ENDC}")
        print(f"{Colors.BOLD}{'='*60}{Colors.ENDC}")
        
        print(f"Total Tests: {self.results['total_tests']}")
        print_success(f"Passed: {self.results['passed']}")
        print_error(f"Failed: {self.results['failed']}")
        
        if self.results['errors']:
            print(f"\n{Colors.RED}Failed Tests:{Colors.ENDC}")
            for error in self.results['errors']:
                print(f"  - {error}")
        
        success_rate = (self.results['passed'] / self.results['total_tests']) * 100 if self.results['total_tests'] > 0 else 0
        print(f"\nSuccess Rate: {success_rate:.1f}%")
        
        if success_rate >= 80:
            print_success("✅ Backend API testing completed successfully!")
        elif success_rate >= 60:
            print_warning("⚠️ Backend API has some issues but core functionality works")
        else:
            print_error("❌ Backend API has significant issues that need attention")

if __name__ == "__main__":
    tester = MangaLibTester()
    tester.run_all_tests()