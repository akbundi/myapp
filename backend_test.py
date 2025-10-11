#!/usr/bin/env python3
"""
ParkEasy Backend API Test Suite
Tests all backend endpoints comprehensively
"""

import requests
import json
from datetime import datetime, timedelta
import uuid
import time

# Configuration
BASE_URL = "https://parkeasy-1.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

class ParkEasyTester:
    def __init__(self):
        self.user_token = None
        self.operator_token = None
        self.user_id = None
        self.operator_id = None
        self.parking_lot_id = None
        self.booking_id = None
        self.test_results = []
        
    def log_result(self, test_name, success, message, response_data=None):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        self.test_results.append({
            "test": test_name,
            "success": success,
            "message": message,
            "response_data": response_data
        })
        
    def test_user_registration(self):
        """Test user registration"""
        try:
            user_data = {
                "name": "John Doe",
                "username": f"john_doe_{int(time.time())}",
                "password": "securepassword123",
                "role": "user"
            }
            
            response = requests.post(f"{BASE_URL}/auth/register", 
                                   json=user_data, headers=HEADERS)
            
            if response.status_code == 200:
                data = response.json()
                self.user_token = data["token"]
                self.user_id = data["user"]["id"]
                self.log_result("User Registration", True, 
                              f"User registered successfully with ID: {self.user_id}")
                return True
            else:
                self.log_result("User Registration", False, 
                              f"Failed with status {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("User Registration", False, f"Exception: {str(e)}")
            return False
            
    def test_operator_registration(self):
        """Test operator registration"""
        try:
            operator_data = {
                "name": "Jane Smith",
                "username": f"jane_operator_{int(time.time())}",
                "password": "operatorpass123",
                "role": "operator"
            }
            
            response = requests.post(f"{BASE_URL}/auth/register", 
                                   json=operator_data, headers=HEADERS)
            
            if response.status_code == 200:
                data = response.json()
                self.operator_token = data["token"]
                self.operator_id = data["user"]["id"]
                self.log_result("Operator Registration", True, 
                              f"Operator registered successfully with ID: {self.operator_id}")
                return True
            else:
                self.log_result("Operator Registration", False, 
                              f"Failed with status {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Operator Registration", False, f"Exception: {str(e)}")
            return False
            
    def test_user_login(self):
        """Test user login with existing credentials"""
        try:
            # First register a user for login test
            login_user = {
                "name": "Login Test User",
                "username": f"login_user_{int(time.time())}",
                "password": "logintest123",
                "role": "user"
            }
            
            # Register
            reg_response = requests.post(f"{BASE_URL}/auth/register", 
                                       json=login_user, headers=HEADERS)
            
            if reg_response.status_code != 200:
                self.log_result("User Login", False, "Failed to create test user for login")
                return False
                
            # Now test login
            login_data = {
                "username": login_user["username"],
                "password": login_user["password"]
            }
            
            response = requests.post(f"{BASE_URL}/auth/login", 
                                   json=login_data, headers=HEADERS)
            
            if response.status_code == 200:
                data = response.json()
                self.log_result("User Login", True, 
                              f"Login successful, token received")
                return True
            else:
                self.log_result("User Login", False, 
                              f"Failed with status {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("User Login", False, f"Exception: {str(e)}")
            return False
            
    def test_get_current_user(self):
        """Test getting current user profile"""
        try:
            if not self.user_token:
                self.log_result("Get Current User", False, "No user token available")
                return False
                
            headers = {**HEADERS, "Authorization": f"Bearer {self.user_token}"}
            response = requests.get(f"{BASE_URL}/auth/me", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                self.log_result("Get Current User", True, 
                              f"User profile retrieved: {data['name']}")
                return True
            else:
                self.log_result("Get Current User", False, 
                              f"Failed with status {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Get Current User", False, f"Exception: {str(e)}")
            return False
            
    def test_create_parking_lot(self):
        """Test creating a parking lot (operator only)"""
        try:
            if not self.operator_token:
                self.log_result("Create Parking Lot", False, "No operator token available")
                return False
                
            parking_lot_data = {
                "name": "Downtown Parking Plaza",
                "location": {
                    "lat": 28.6139,
                    "lng": 77.2090,
                    "address": "Connaught Place, New Delhi"
                },
                "total_slots": 50,
                "price_per_hour": 25.0,
                "amenities": ["CCTV", "Security", "Covered"],
                "image_base64": None
            }
            
            headers = {**HEADERS, "Authorization": f"Bearer {self.operator_token}"}
            response = requests.post(f"{BASE_URL}/parking-lots", 
                                   json=parking_lot_data, headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                self.parking_lot_id = data["id"]
                self.log_result("Create Parking Lot", True, 
                              f"Parking lot created with ID: {self.parking_lot_id}")
                return True
            else:
                self.log_result("Create Parking Lot", False, 
                              f"Failed with status {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Create Parking Lot", False, f"Exception: {str(e)}")
            return False
            
    def test_get_operator_parking_lots(self):
        """Test getting operator's parking lots"""
        try:
            if not self.operator_token:
                self.log_result("Get Operator Parking Lots", False, "No operator token available")
                return False
                
            headers = {**HEADERS, "Authorization": f"Bearer {self.operator_token}"}
            response = requests.get(f"{BASE_URL}/parking-lots/my-lots", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                self.log_result("Get Operator Parking Lots", True, 
                              f"Retrieved {len(data)} parking lots")
                return True
            else:
                self.log_result("Get Operator Parking Lots", False, 
                              f"Failed with status {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Get Operator Parking Lots", False, f"Exception: {str(e)}")
            return False
            
    def test_update_parking_availability(self):
        """Test updating parking lot availability"""
        try:
            if not self.operator_token or not self.parking_lot_id:
                self.log_result("Update Parking Availability", False, 
                              "No operator token or parking lot ID available")
                return False
                
            update_data = {"available_slots": 45}
            
            headers = {**HEADERS, "Authorization": f"Bearer {self.operator_token}"}
            response = requests.put(f"{BASE_URL}/parking-lots/{self.parking_lot_id}/availability", 
                                  json=update_data, headers=headers)
            
            if response.status_code == 200:
                self.log_result("Update Parking Availability", True, 
                              "Availability updated successfully")
                return True
            else:
                self.log_result("Update Parking Availability", False, 
                              f"Failed with status {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Update Parking Availability", False, f"Exception: {str(e)}")
            return False
            
    def test_get_parking_lot_details(self):
        """Test getting specific parking lot details"""
        try:
            if not self.user_token or not self.parking_lot_id:
                self.log_result("Get Parking Lot Details", False, 
                              "No user token or parking lot ID available")
                return False
                
            headers = {**HEADERS, "Authorization": f"Bearer {self.user_token}"}
            response = requests.get(f"{BASE_URL}/parking-lots/{self.parking_lot_id}", 
                                  headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                self.log_result("Get Parking Lot Details", True, 
                              f"Retrieved details for: {data['name']}")
                return True
            else:
                self.log_result("Get Parking Lot Details", False, 
                              f"Failed with status {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Get Parking Lot Details", False, f"Exception: {str(e)}")
            return False
            
    def test_get_nearby_parking(self):
        """Test getting nearby parking lots with predictions"""
        try:
            if not self.user_token:
                self.log_result("Get Nearby Parking", False, "No user token available")
                return False
                
            # Test with Delhi coordinates
            params = {
                "lat": 28.6139,
                "lng": 77.2090,
                "radius": 10
            }
            
            headers = {**HEADERS, "Authorization": f"Bearer {self.user_token}"}
            response = requests.get(f"{BASE_URL}/parking-lots/nearby", 
                                  params=params, headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                self.log_result("Get Nearby Parking", True, 
                              f"Found {len(data)} nearby parking lots with predictions")
                return True
            else:
                self.log_result("Get Nearby Parking", False, 
                              f"Failed with status {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Get Nearby Parking", False, f"Exception: {str(e)}")
            return False
            
    def test_create_booking(self):
        """Test creating a parking booking"""
        try:
            if not self.user_token or not self.parking_lot_id:
                self.log_result("Create Booking", False, 
                              "No user token or parking lot ID available")
                return False
                
            booking_data = {
                "parking_lot_id": self.parking_lot_id,
                "start_time": (datetime.utcnow() + timedelta(hours=1)).isoformat(),
                "duration_hours": 2.0
            }
            
            headers = {**HEADERS, "Authorization": f"Bearer {self.user_token}"}
            response = requests.post(f"{BASE_URL}/bookings", 
                                   json=booking_data, headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                self.booking_id = data["booking_id"]
                self.log_result("Create Booking", True, 
                              f"Booking created with ID: {self.booking_id}, Price: ₹{data['total_price']}")
                return True
            else:
                self.log_result("Create Booking", False, 
                              f"Failed with status {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Create Booking", False, f"Exception: {str(e)}")
            return False
            
    def test_get_user_bookings(self):
        """Test getting user's bookings"""
        try:
            if not self.user_token:
                self.log_result("Get User Bookings", False, "No user token available")
                return False
                
            headers = {**HEADERS, "Authorization": f"Bearer {self.user_token}"}
            response = requests.get(f"{BASE_URL}/bookings/my-bookings", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                self.log_result("Get User Bookings", True, 
                              f"Retrieved {len(data)} bookings")
                return True
            else:
                self.log_result("Get User Bookings", False, 
                              f"Failed with status {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Get User Bookings", False, f"Exception: {str(e)}")
            return False
            
    def test_cancel_booking(self):
        """Test cancelling a booking"""
        try:
            if not self.user_token or not self.booking_id:
                self.log_result("Cancel Booking", False, 
                              "No user token or booking ID available")
                return False
                
            headers = {**HEADERS, "Authorization": f"Bearer {self.user_token}"}
            response = requests.put(f"{BASE_URL}/bookings/{self.booking_id}/cancel", 
                                  headers=headers)
            
            if response.status_code == 200:
                self.log_result("Cancel Booking", True, "Booking cancelled successfully")
                return True
            else:
                self.log_result("Cancel Booking", False, 
                              f"Failed with status {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Cancel Booking", False, f"Exception: {str(e)}")
            return False
            
    def test_razorpay_config(self):
        """Test Razorpay configuration status"""
        try:
            response = requests.get(f"{BASE_URL}/config/razorpay", headers=HEADERS)
            
            if response.status_code == 200:
                data = response.json()
                configured = data.get("configured", False)
                self.log_result("Razorpay Config", True, 
                              f"Razorpay configured: {configured}")
                return True
            else:
                self.log_result("Razorpay Config", False, 
                              f"Failed with status {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Razorpay Config", False, f"Exception: {str(e)}")
            return False
            
    def test_create_payment_order(self):
        """Test creating payment order (should show not configured message)"""
        try:
            if not self.user_token:
                self.log_result("Create Payment Order", False, "No user token available")
                return False
                
            # Create a new booking for payment test
            booking_data = {
                "parking_lot_id": self.parking_lot_id,
                "start_time": (datetime.utcnow() + timedelta(hours=2)).isoformat(),
                "duration_hours": 1.0
            }
            
            headers = {**HEADERS, "Authorization": f"Bearer {self.user_token}"}
            booking_response = requests.post(f"{BASE_URL}/bookings", 
                                           json=booking_data, headers=headers)
            
            if booking_response.status_code != 200:
                self.log_result("Create Payment Order", False, "Failed to create test booking")
                return False
                
            test_booking_id = booking_response.json()["booking_id"]
            
            payment_data = {"booking_id": test_booking_id}
            response = requests.post(f"{BASE_URL}/payments/create-order", 
                                   json=payment_data, headers=headers)
            
            # Should fail with 503 since Razorpay is not configured
            if response.status_code == 503:
                self.log_result("Create Payment Order", True, 
                              "Correctly returned 'not configured' message")
                return True
            else:
                self.log_result("Create Payment Order", False, 
                              f"Expected 503 but got {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Create Payment Order", False, f"Exception: {str(e)}")
            return False
            
    def test_verify_payment(self):
        """Test payment verification (should show not configured message)"""
        try:
            if not self.user_token:
                self.log_result("Verify Payment", False, "No user token available")
                return False
                
            payment_data = {
                "booking_id": "test-booking-id",
                "razorpay_payment_id": "test-payment-id",
                "razorpay_order_id": "test-order-id",
                "razorpay_signature": "test-signature"
            }
            
            headers = {**HEADERS, "Authorization": f"Bearer {self.user_token}"}
            response = requests.post(f"{BASE_URL}/payments/verify", 
                                   json=payment_data, headers=headers)
            
            # Should fail with 503 since Razorpay is not configured
            if response.status_code == 503:
                self.log_result("Verify Payment", True, 
                              "Correctly returned 'not configured' message")
                return True
            else:
                self.log_result("Verify Payment", False, 
                              f"Expected 503 but got {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Verify Payment", False, f"Exception: {str(e)}")
            return False
            
    def test_authentication_errors(self):
        """Test authentication error handling"""
        try:
            # Test with invalid token
            headers = {**HEADERS, "Authorization": "Bearer invalid-token"}
            response = requests.get(f"{BASE_URL}/auth/me", headers=headers)
            
            if response.status_code == 401:
                self.log_result("Authentication Errors", True, 
                              "Correctly rejected invalid token")
                return True
            else:
                self.log_result("Authentication Errors", False, 
                              f"Expected 401 but got {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Authentication Errors", False, f"Exception: {str(e)}")
            return False
            
    def test_user_access_to_operator_endpoints(self):
        """Test that users cannot access operator-only endpoints"""
        try:
            if not self.user_token:
                self.log_result("User Access Control", False, "No user token available")
                return False
                
            parking_lot_data = {
                "name": "Unauthorized Lot",
                "location": {"lat": 28.6139, "lng": 77.2090, "address": "Test"},
                "total_slots": 10,
                "price_per_hour": 20.0,
                "amenities": []
            }
            
            headers = {**HEADERS, "Authorization": f"Bearer {self.user_token}"}
            response = requests.post(f"{BASE_URL}/parking-lots", 
                                   json=parking_lot_data, headers=headers)
            
            if response.status_code == 403:
                self.log_result("User Access Control", True, 
                              "Correctly blocked user from operator endpoint")
                return True
            else:
                self.log_result("User Access Control", False, 
                              f"Expected 403 but got {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("User Access Control", False, f"Exception: {str(e)}")
            return False
            
    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🚀 Starting ParkEasy Backend API Tests")
        print("=" * 50)
        
        # Authentication Tests
        print("\n📝 Authentication Tests")
        self.test_user_registration()
        self.test_operator_registration()
        self.test_user_login()
        self.test_get_current_user()
        self.test_authentication_errors()
        self.test_user_access_to_operator_endpoints()
        
        # Parking Lot Management Tests
        print("\n🏢 Parking Lot Management Tests")
        self.test_create_parking_lot()
        self.test_get_operator_parking_lots()
        self.test_update_parking_availability()
        self.test_get_parking_lot_details()
        
        # User Discovery Tests
        print("\n🔍 User Discovery Tests")
        self.test_get_nearby_parking()
        
        # Booking System Tests
        print("\n📅 Booking System Tests")
        self.test_create_booking()
        self.test_get_user_bookings()
        self.test_cancel_booking()
        
        # Payment System Tests
        print("\n💳 Payment System Tests")
        self.test_razorpay_config()
        self.test_create_payment_order()
        self.test_verify_payment()
        
        # Summary
        print("\n" + "=" * 50)
        print("📊 TEST SUMMARY")
        print("=" * 50)
        
        passed = sum(1 for result in self.test_results if result["success"])
        total = len(self.test_results)
        
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total)*100:.1f}%")
        
        if total - passed > 0:
            print("\n❌ Failed Tests:")
            for result in self.test_results:
                if not result["success"]:
                    print(f"  - {result['test']}: {result['message']}")
        
        return passed == total

if __name__ == "__main__":
    tester = ParkEasyTester()
    success = tester.run_all_tests()
    
    if success:
        print("\n🎉 All tests passed!")
    else:
        print("\n⚠️  Some tests failed. Check the details above.")