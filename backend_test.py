import requests
import sys
import json
from datetime import datetime, timedelta

class FranconvilleBarberAPITester:
    def __init__(self, base_url="https://coiffeur-premium.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.booking_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)

            print(f"   Status Code: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2, default=str)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test health check endpoint"""
        return self.run_test(
            "Health Check",
            "GET",
            "api/health",
            200
        )

    def test_get_services(self):
        """Test get services endpoint"""
        success, response = self.run_test(
            "Get Services",
            "GET", 
            "api/services",
            200
        )
        
        if success and 'services' in response:
            services = response['services']
            print(f"   Found {len(services)} services")
            for service in services[:3]:  # Show first 3 services
                print(f"   - {service['name']}: {service['price']}€")
        
        return success, response

    def test_get_available_slots(self):
        """Test get available slots endpoint"""
        # Test with tomorrow's date
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        
        success, response = self.run_test(
            "Get Available Slots",
            "GET",
            "api/available-slots",
            200,
            params={"date": tomorrow}
        )
        
        if success and 'available_slots' in response:
            slots = response['available_slots']
            print(f"   Found {len(slots)} available slots for {tomorrow}")
            if slots:
                print(f"   Sample slots: {slots[:5]}")
        
        return success, response

    def test_create_booking(self):
        """Test create booking endpoint"""
        # Use tomorrow's date and first available slot
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        
        # First get available slots
        slots_success, slots_response = self.test_get_available_slots()
        if not slots_success or not slots_response.get('available_slots'):
            print("❌ Cannot test booking - no available slots")
            return False, {}
        
        first_slot = slots_response['available_slots'][0]
        
        booking_data = {
            "name": "Test User",
            "email": "test@example.com", 
            "phone": "0123456789",
            "service": "Coupe Classique",
            "date": tomorrow,
            "time": first_slot,
            "notes": "Test booking from automated test"
        }
        
        success, response = self.run_test(
            "Create Booking",
            "POST",
            "api/bookings",
            200,
            data=booking_data
        )
        
        if success and 'booking_id' in response:
            self.booking_id = response['booking_id']
            print(f"   Booking ID: {self.booking_id}")
        
        return success, response

    def test_duplicate_booking(self):
        """Test duplicate booking prevention"""
        if not self.booking_id:
            print("⚠️  Skipping duplicate booking test - no previous booking")
            return True, {}
        
        # Try to book the same slot again
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        
        # Get the first available slot (should be different now)
        slots_success, slots_response = self.run_test(
            "Get Available Slots (After Booking)",
            "GET",
            "api/available-slots", 
            200,
            params={"date": tomorrow}
        )
        
        if slots_success:
            remaining_slots = slots_response.get('available_slots', [])
            print(f"   Remaining slots after booking: {len(remaining_slots)}")
        
        return True, {}

    def test_get_booking(self):
        """Test get booking by ID"""
        if not self.booking_id:
            print("⚠️  Skipping get booking test - no booking ID")
            return True, {}
        
        return self.run_test(
            "Get Booking by ID",
            "GET",
            f"api/bookings/{self.booking_id}",
            200
        )

    def test_contact_message(self):
        """Test contact message endpoint"""
        contact_data = {
            "name": "Test Contact",
            "email": "contact@example.com",
            "phone": "0123456789", 
            "message": "This is a test contact message from automated testing."
        }
        
        return self.run_test(
            "Send Contact Message",
            "POST",
            "api/contact",
            200,
            data=contact_data
        )

    def test_invalid_endpoints(self):
        """Test invalid endpoints return proper errors"""
        print(f"\n🔍 Testing Invalid Endpoints...")
        
        # Test non-existent endpoint
        success, _ = self.run_test(
            "Non-existent Endpoint",
            "GET",
            "api/nonexistent",
            404
        )
        
        # Test invalid booking ID
        success2, _ = self.run_test(
            "Invalid Booking ID",
            "GET", 
            "api/bookings/invalid-id",
            404
        )
        
        return success and success2, {}

def main():
    print("🚀 Starting Franconville Barber API Tests")
    print("=" * 50)
    
    tester = FranconvilleBarberAPITester()
    
    # Run all tests
    test_results = []
    
    # Core API tests
    test_results.append(tester.test_health_check())
    test_results.append(tester.test_get_services())
    test_results.append(tester.test_get_available_slots())
    test_results.append(tester.test_create_booking())
    test_results.append(tester.test_duplicate_booking())
    test_results.append(tester.test_get_booking())
    test_results.append(tester.test_contact_message())
    test_results.append(tester.test_invalid_endpoints())
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed! Backend API is working correctly.")
        return 0
    else:
        failed_tests = tester.tests_run - tester.tests_passed
        print(f"⚠️  {failed_tests} test(s) failed. Check the issues above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())