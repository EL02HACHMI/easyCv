#!/usr/bin/env python3
"""
Comprehensive backend test suite for easyCV API
Tests all endpoints according to the review request specifications
"""

import asyncio
import aiohttp
import json
import uuid
import time
from typing import Dict, Any, Optional

# Configuration
BASE_URL = "https://cv-maker-easy.preview.emergentagent.com/api"
TEST_EMAIL = f"test_{uuid.uuid4().hex[:8]}@easycv.com"
TEST_PASSWORD = "Test1234!"
TEST_NAME = "Test User"

class TestResults:
    def __init__(self):
        self.results = []
        self.auth_token = None
        self.test_user_id = None
        self.test_cv_id = None
    
    def add_result(self, test_name: str, success: bool, details: str, status_code: Optional[int] = None):
        self.results.append({
            'test': test_name,
            'success': success,
            'details': details,
            'status_code': status_code,
            'timestamp': time.time()
        })
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {details}")
    
    def get_summary(self):
        passed = sum(1 for r in self.results if r['success'])
        total = len(self.results)
        return f"Tests: {passed}/{total} passed"

async def make_request(session: aiohttp.ClientSession, method: str, endpoint: str, 
                      data: Optional[Dict] = None, headers: Optional[Dict] = None,
                      timeout: int = 30) -> tuple[int, Dict]:
    """Make HTTP request and return status code and response data"""
    url = f"{BASE_URL}{endpoint}"
    default_headers = {'Content-Type': 'application/json'}
    if headers:
        default_headers.update(headers)
    
    try:
        async with session.request(
            method, url, 
            json=data if data else None,
            headers=default_headers,
            timeout=aiohttp.ClientTimeout(total=timeout)
        ) as response:
            try:
                response_data = await response.json()
            except:
                response_data = {'text': await response.text()}
            return response.status, response_data
    except Exception as e:
        return 0, {'error': str(e)}

async def test_health_check(session: aiohttp.ClientSession, results: TestResults):
    """Test 1: Health check endpoint"""
    status, data = await make_request(session, 'GET', '/')
    
    if status == 200 and data.get('message') == 'easyCV API':
        results.add_result("Health Check", True, f"API responding correctly: {data.get('message')}", status)
    else:
        results.add_result("Health Check", False, f"Expected 200 with 'easyCV API', got {status}: {data}", status)

async def test_auth_flow(session: aiohttp.ClientSession, results: TestResults):
    """Test 2: Complete authentication flow"""
    
    # Test registration
    register_data = {
        "name": TEST_NAME,
        "email": TEST_EMAIL,
        "password": TEST_PASSWORD
    }
    
    status, data = await make_request(session, 'POST', '/auth/register', register_data)
    
    if status == 200 and 'token' in data and 'user' in data:
        results.auth_token = data['token']
        results.test_user_id = data['user']['id']
        results.add_result("Auth Registration", True, f"User registered successfully, token received", status)
    else:
        results.add_result("Auth Registration", False, f"Registration failed: {status} - {data}", status)
        return
    
    # Test login with same credentials
    login_data = {
        "email": TEST_EMAIL,
        "password": TEST_PASSWORD
    }
    
    status, data = await make_request(session, 'POST', '/auth/login', login_data)
    
    if status == 200 and 'token' in data:
        results.add_result("Auth Login", True, f"Login successful, token received", status)
    else:
        results.add_result("Auth Login", False, f"Login failed: {status} - {data}", status)
    
    # Test /auth/me with Bearer token
    headers = {'Authorization': f'Bearer {results.auth_token}'}
    status, data = await make_request(session, 'GET', '/auth/me', headers=headers)
    
    if status == 200 and data.get('email') == TEST_EMAIL.lower():
        results.add_result("Auth Me", True, f"User data retrieved correctly", status)
    else:
        results.add_result("Auth Me", False, f"Failed to get user data: {status} - {data}", status)
    
    # Test duplicate registration (should fail)
    status, data = await make_request(session, 'POST', '/auth/register', register_data)
    
    if status == 400:
        results.add_result("Auth Duplicate Registration", True, f"Correctly rejected duplicate email", status)
    else:
        results.add_result("Auth Duplicate Registration", False, f"Should have rejected duplicate email: {status} - {data}", status)

async def test_cv_crud(session: aiohttp.ClientSession, results: TestResults):
    """Test 3: CV CRUD operations with authentication"""
    
    if not results.auth_token:
        results.add_result("CV CRUD", False, "No auth token available for CV tests", None)
        return
    
    headers = {'Authorization': f'Bearer {results.auth_token}'}
    
    # Create a minimal CV
    cv_data = {
        "id": f"test_cv_{uuid.uuid4().hex[:8]}",
        "title": "Test CV",
        "templateId": "moderne",
        "contact": {
            "firstName": "Jean",
            "lastName": "Dupont",
            "jobTitle": "Développeur Full Stack"
        },
        "profile": "Développeur passionné avec 5 ans d'expérience en développement web.",
        "experiences": [],
        "skills": [
            {
                "id": f"skill_{uuid.uuid4().hex[:8]}",
                "name": "JavaScript",
                "level": 85
            },
            {
                "id": f"skill_{uuid.uuid4().hex[:8]}",
                "name": "Python",
                "level": 90
            }
        ]
    }
    
    # POST /api/cvs - Create CV
    status, data = await make_request(session, 'POST', '/cvs', cv_data, headers)
    
    if status == 200 and data.get('id'):
        results.test_cv_id = data['id']
        results.add_result("CV Create", True, f"CV created successfully with ID: {data['id']}", status)
    else:
        results.add_result("CV Create", False, f"Failed to create CV: {status} - {data}", status)
        return
    
    # GET /api/cvs - List CVs
    status, data = await make_request(session, 'GET', '/cvs', headers=headers)
    
    if status == 200 and isinstance(data, list) and len(data) > 0:
        found_cv = any(cv.get('id') == results.test_cv_id for cv in data)
        if found_cv:
            results.add_result("CV List", True, f"CV found in list of {len(data)} CVs", status)
        else:
            results.add_result("CV List", False, f"Created CV not found in list", status)
    else:
        results.add_result("CV List", False, f"Failed to list CVs: {status} - {data}", status)
    
    # GET /api/cvs/{id} - Get specific CV
    status, data = await make_request(session, 'GET', f'/cvs/{results.test_cv_id}', headers=headers)
    
    if status == 200 and data.get('id') == results.test_cv_id:
        results.add_result("CV Get", True, f"CV retrieved successfully", status)
    else:
        results.add_result("CV Get", False, f"Failed to get CV: {status} - {data}", status)
    
    # PUT /api/cvs/{id} - Update CV
    updated_cv = cv_data.copy()
    updated_cv['title'] = "Updated Test CV"
    updated_cv['profile'] = "Updated profile description"
    
    status, data = await make_request(session, 'PUT', f'/cvs/{results.test_cv_id}', updated_cv, headers)
    
    if status == 200 and data.get('title') == "Updated Test CV":
        results.add_result("CV Update", True, f"CV updated successfully", status)
    else:
        results.add_result("CV Update", False, f"Failed to update CV: {status} - {data}", status)
    
    # Verify update by getting CV again
    status, data = await make_request(session, 'GET', f'/cvs/{results.test_cv_id}', headers=headers)
    
    if status == 200 and data.get('title') == "Updated Test CV":
        results.add_result("CV Update Verification", True, f"CV update verified", status)
    else:
        results.add_result("CV Update Verification", False, f"CV update not persisted: {status} - {data}", status)

async def test_ai_endpoints(session: aiohttp.ClientSession, results: TestResults):
    """Test 4: AI endpoints (may take 5-15 seconds each)"""
    
    if not results.auth_token:
        results.add_result("AI Endpoints", False, "No auth token available for AI tests", None)
        return
    
    headers = {'Authorization': f'Bearer {results.auth_token}'}
    
    # Test AI Profile Generation
    profile_data = {
        "contact": {
            "firstName": "Maxime",
            "jobTitle": "Auditeur Interne"
        },
        "experiences": [],
        "language": "Français"
    }
    
    status, data = await make_request(session, 'POST', '/ai/profile', profile_data, headers, timeout=20)
    
    if status == 200 and 'text' in data and len(data['text']) > 10:
        results.add_result("AI Profile", True, f"Profile generated: {len(data['text'])} characters", status)
    else:
        results.add_result("AI Profile", False, f"Failed to generate profile: {status} - {data}", status)
    
    # Test AI Experience Generation
    experience_data = {
        "jobTitle": "Auditeur Senior",
        "company": "LVMH",
        "location": "Paris",
        "language": "Français"
    }
    
    status, data = await make_request(session, 'POST', '/ai/experience', experience_data, headers, timeout=20)
    
    if status == 200 and 'text' in data and '•' in data['text']:
        results.add_result("AI Experience", True, f"Experience generated with bullet points", status)
    else:
        results.add_result("AI Experience", False, f"Failed to generate experience: {status} - {data}", status)
    
    # Test AI Text Correction
    correct_data = {
        "text": "je suis un developpeur experimenté en javascrip",
        "language": "Français"
    }
    
    status, data = await make_request(session, 'POST', '/ai/correct', correct_data, headers, timeout=15)
    
    if status == 200 and 'text' in data and len(data['text']) > 10:
        results.add_result("AI Correction", True, f"Text corrected successfully", status)
    else:
        results.add_result("AI Correction", False, f"Failed to correct text: {status} - {data}", status)
    
    # Test AI ATS Analysis (requires full CV)
    if results.test_cv_id:
        # Get the CV first
        cv_status, cv_data = await make_request(session, 'GET', f'/cvs/{results.test_cv_id}', headers=headers)
        
        if cv_status == 200:
            ats_data = {"cv": cv_data}
            
            status, data = await make_request(session, 'POST', '/ai/ats', ats_data, headers, timeout=20)
            
            if status == 200 and 'score' in data and 'recommendations' in data:
                results.add_result("AI ATS", True, f"ATS analysis completed, score: {data.get('score')}", status)
            else:
                results.add_result("AI ATS", False, f"Failed ATS analysis: {status} - {data}", status)
        else:
            results.add_result("AI ATS", False, f"Could not retrieve CV for ATS analysis", cv_status)
    
    # Test AI Job Match
    if results.test_cv_id:
        # Get the CV first
        cv_status, cv_data = await make_request(session, 'GET', f'/cvs/{results.test_cv_id}', headers=headers)
        
        if cv_status == 200:
            jobmatch_data = {
                "cv": cv_data,
                "jobDescription": "Recherche développeur full stack avec 3 ans d'expérience React et Node.js"
            }
            
            status, data = await make_request(session, 'POST', '/ai/jobmatch', jobmatch_data, headers, timeout=20)
            
            if status == 200 and 'score' in data and 'missingKeywords' in data and 'advice' in data:
                results.add_result("AI Job Match", True, f"Job match completed, score: {data.get('score')}", status)
            else:
                results.add_result("AI Job Match", False, f"Failed job match: {status} - {data}", status)
        else:
            results.add_result("AI Job Match", False, f"Could not retrieve CV for job match", cv_status)

async def test_pdf_download(session: aiohttp.ClientSession, results: TestResults):
    """Test 5: PDF download functionality"""
    
    if not results.auth_token or not results.test_cv_id:
        results.add_result("PDF Download", False, "No auth token or CV ID available for PDF test", None)
        return
    
    headers = {'Authorization': f'Bearer {results.auth_token}'}
    
    # Test PDF generation
    url = f"{BASE_URL}/cvs/{results.test_cv_id}/pdf"
    
    try:
        async with session.post(url, headers=headers) as response:
            if response.status == 200:
                content_type = response.headers.get('content-type', '')
                content_disposition = response.headers.get('content-disposition', '')
                content = await response.read()
                
                if (content_type == 'application/pdf' and 
                    'attachment' in content_disposition and 
                    len(content) > 1000):
                    results.add_result("PDF Download", True, f"PDF generated successfully, {len(content)} bytes", response.status)
                else:
                    results.add_result("PDF Download", False, f"Invalid PDF response: type={content_type}, size={len(content)}", response.status)
            else:
                error_text = await response.text()
                results.add_result("PDF Download", False, f"PDF generation failed: {response.status} - {error_text}", response.status)
    except Exception as e:
        results.add_result("PDF Download", False, f"PDF request failed: {str(e)}", None)

async def test_auth_protection(session: aiohttp.ClientSession, results: TestResults):
    """Test 6: Authentication protection"""
    
    # Test accessing protected endpoint without token
    status, data = await make_request(session, 'GET', '/cvs')
    
    if status == 401:
        results.add_result("Auth Protection - No Token", True, f"Correctly rejected request without token", status)
    else:
        results.add_result("Auth Protection - No Token", False, f"Should have rejected request without token: {status} - {data}", status)
    
    # Test accessing non-existent CV with auth
    if results.auth_token:
        headers = {'Authorization': f'Bearer {results.auth_token}'}
        fake_cv_id = f"non_existent_{uuid.uuid4().hex[:8]}"
        
        status, data = await make_request(session, 'GET', f'/cvs/{fake_cv_id}', headers=headers)
        
        if status == 404:
            results.add_result("Auth Protection - Non-existent CV", True, f"Correctly returned 404 for non-existent CV", status)
        else:
            results.add_result("Auth Protection - Non-existent CV", False, f"Should have returned 404: {status} - {data}", status)

async def cleanup_test_data(session: aiohttp.ClientSession, results: TestResults):
    """Clean up test data"""
    
    if results.auth_token and results.test_cv_id:
        headers = {'Authorization': f'Bearer {results.auth_token}'}
        
        # Delete test CV
        status, data = await make_request(session, 'DELETE', f'/cvs/{results.test_cv_id}', headers=headers)
        
        if status == 200:
            results.add_result("Cleanup - Delete CV", True, f"Test CV deleted successfully", status)
            
            # Verify deletion
            status, data = await make_request(session, 'GET', f'/cvs/{results.test_cv_id}', headers=headers)
            
            if status == 404:
                results.add_result("Cleanup - Verify Deletion", True, f"CV deletion verified", status)
            else:
                results.add_result("Cleanup - Verify Deletion", False, f"CV still exists after deletion: {status}", status)
        else:
            results.add_result("Cleanup - Delete CV", False, f"Failed to delete test CV: {status} - {data}", status)

async def main():
    """Run all backend tests"""
    print("🚀 Starting easyCV Backend API Tests")
    print(f"📍 Testing against: {BASE_URL}")
    print(f"📧 Test email: {TEST_EMAIL}")
    print("=" * 60)
    
    results = TestResults()
    
    async with aiohttp.ClientSession() as session:
        # Run all test suites
        await test_health_check(session, results)
        await test_auth_flow(session, results)
        await test_cv_crud(session, results)
        await test_ai_endpoints(session, results)
        await test_pdf_download(session, results)
        await test_auth_protection(session, results)
        await cleanup_test_data(session, results)
    
    print("=" * 60)
    print(f"🏁 Testing Complete: {results.get_summary()}")
    
    # Print failed tests summary
    failed_tests = [r for r in results.results if not r['success']]
    if failed_tests:
        print("\n❌ Failed Tests:")
        for test in failed_tests:
            print(f"  - {test['test']}: {test['details']}")
    
    # Print successful tests summary
    successful_tests = [r for r in results.results if r['success']]
    if successful_tests:
        print(f"\n✅ Successful Tests ({len(successful_tests)}):")
        for test in successful_tests:
            print(f"  - {test['test']}")
    
    return results

if __name__ == "__main__":
    asyncio.run(main())