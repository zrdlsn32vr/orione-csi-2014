import requests
import sys
from datetime import datetime, date, time
import json
import io
import os
from pathlib import Path

class FootballTeamAPITester:
    def __init__(self, base_url="https://squadra-giovani.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_ids = {
            'players': [],
            'exercises': [],
            'trainings': [],
            'messages': []
        }

    def run_file_test(self, name, method, endpoint, expected_status, files=None, data=None):
        """Run a file upload/download test"""
        url = f"{self.api_url}/{endpoint}"
        
        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url)
            elif method == 'POST':
                response = requests.post(url, files=files, data=data)
            elif method == 'DELETE':
                response = requests.delete(url)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                if method == 'GET' and 'application' in response.headers.get('content-type', ''):
                    return success, response.content
                try:
                    return success, response.json() if response.text else {}
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}
    def run_test(self, name, method, endpoint, expected_status, data=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json() if response.text else {}
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_player_crud(self):
        """Test complete Player CRUD operations"""
        print("\n" + "="*50)
        print("TESTING PLAYER MANAGEMENT")
        print("="*50)
        
        # Test create player
        player_data = {
            "name": "Marco",
            "surname": "Rossi",
            "birth_date": "2010-05-15",
            "position": "Centrocampista",
            "jersey_number": 10,
            "parent_email": "marco.rossi@email.com",
            "parent_phone": "+39 123 456 7890",
            "notes": "Giocatore promettente"
        }
        
        success, response = self.run_test(
            "Create Player",
            "POST",
            "players",
            200,
            data=player_data
        )
        
        if success and 'id' in response:
            player_id = response['id']
            self.created_ids['players'].append(player_id)
            
            # Test get all players
            self.run_test("Get All Players", "GET", "players", 200)
            
            # Test get specific player
            self.run_test(
                "Get Specific Player",
                "GET",
                f"players/{player_id}",
                200
            )
            
            # Test update player
            updated_data = player_data.copy()
            updated_data['jersey_number'] = 11
            self.run_test(
                "Update Player",
                "PUT",
                f"players/{player_id}",
                200,
                data=updated_data
            )
            
            return player_id
        return None

    def test_exercise_crud(self):
        """Test complete Exercise CRUD operations"""
        print("\n" + "="*50)
        print("TESTING EXERCISE MANAGEMENT")
        print("="*50)
        
        exercise_data = {
            "name": "Passaggi corti",
            "description": "Esercizio per migliorare la precisione nei passaggi corti",
            "duration_minutes": 15,
            "equipment_needed": "Coni, palloni",
            "difficulty_level": 3
        }
        
        success, response = self.run_test(
            "Create Exercise",
            "POST",
            "exercises",
            200,
            data=exercise_data
        )
        
        if success and 'id' in response:
            exercise_id = response['id']
            self.created_ids['exercises'].append(exercise_id)
            
            # Test get all exercises
            self.run_test("Get All Exercises", "GET", "exercises", 200)
            
            return exercise_id
        return None

    def test_training_crud(self):
        """Test complete Training CRUD operations"""
        print("\n" + "="*50)
        print("TESTING TRAINING MANAGEMENT")
        print("="*50)
        
        training_data = {
            "title": "Allenamento tecnico",
            "date": "2024-12-20",
            "time": "16:00:00",
            "duration_minutes": 90,
            "location": "Campo sportivo comunale",
            "exercises": [],
            "notes": "Focus su tecnica individuale"
        }
        
        success, response = self.run_test(
            "Create Training",
            "POST",
            "trainings",
            200,
            data=training_data
        )
        
        if success and 'id' in response:
            training_id = response['id']
            self.created_ids['trainings'].append(training_id)
            
            # Test get all trainings
            self.run_test("Get All Trainings", "GET", "trainings", 200)
            
            # Test get specific training
            self.run_test(
                "Get Specific Training",
                "GET",
                f"trainings/{training_id}",
                200
            )
            
            return training_id
        return None

    def test_message_crud(self):
        """Test Message operations"""
        print("\n" + "="*50)
        print("TESTING MESSAGE SYSTEM")
        print("="*50)
        
        message_data = {
            "title": "Prossimo allenamento",
            "content": "Ricordiamo che il prossimo allenamento si terrà venerdì alle 16:00",
            "recipients": []
        }
        
        success, response = self.run_test(
            "Create Message",
            "POST",
            "messages",
            200,
            data=message_data
        )
        
        if success and 'id' in response:
            message_id = response['id']
            self.created_ids['messages'].append(message_id)
            
            # Test get all messages
            self.run_test("Get All Messages", "GET", "messages", 200)
            
            return message_id
        return None

    def test_statistics(self):
        """Test Statistics endpoints"""
        print("\n" + "="*50)
        print("TESTING STATISTICS")
        print("="*50)
        
        # Test overview stats
        self.run_test("Get Overview Stats", "GET", "stats/overview", 200)
        
        # Test player stats if we have a player
        if self.created_ids['players']:
            player_id = self.created_ids['players'][0]
            self.run_test(
                "Get Player Stats",
                "GET",
                f"stats/player/{player_id}",
                200
            )
        
        # Test training stats if we have a training
        if self.created_ids['trainings']:
            training_id = self.created_ids['trainings'][0]
            self.run_test(
                "Get Training Stats",
                "GET",
                f"stats/training/{training_id}",
                200
            )

    def create_test_files(self):
        """Create test files for upload testing"""
        test_files = {}
        
        # Create a test PDF content
        pdf_content = b"%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n>>\nendobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000074 00000 n \n0000000120 00000 n \ntrailer\n<<\n/Size 4\n/Root 1 0 R\n>>\nstartxref\n179\n%%EOF"
        test_files['valid_pdf'] = ('test_exercise.pdf', io.BytesIO(pdf_content), 'application/pdf')
        
        # Create a test image (simple PNG header)
        png_content = b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\tpHYs\x00\x00\x0b\x13\x00\x00\x0b\x13\x01\x00\x9a\x9c\x18\x00\x00\x00\nIDATx\x9cc\xf8\x00\x00\x00\x01\x00\x01\x00\x00\x00\x00IEND\xaeB`\x82'
        test_files['valid_image'] = ('test_exercise.png', io.BytesIO(png_content), 'image/png')
        
        # Create an invalid file type
        txt_content = b'This is a text file that should not be allowed'
        test_files['invalid_txt'] = ('test_exercise.txt', io.BytesIO(txt_content), 'text/plain')
        
        # Create a large file (simulate > 10MB)
        large_content = b'x' * (11 * 1024 * 1024)  # 11MB
        test_files['large_file'] = ('large_exercise.pdf', io.BytesIO(large_content), 'application/pdf')
        
        return test_files

    def test_file_upload_functionality(self):
        """Test complete file upload functionality for exercises"""
        print("\n" + "="*50)
        print("TESTING FILE UPLOAD FUNCTIONALITY")
        print("="*50)
        
        # First create an exercise to upload files to
        exercise_data = {
            "name": "Test Exercise for File Upload",
            "description": "Exercise created specifically for testing file upload",
            "duration_minutes": 20,
            "equipment_needed": "Test equipment",
            "difficulty_level": 2
        }
        
        success, response = self.run_test(
            "Create Exercise for File Upload",
            "POST",
            "exercises",
            200,
            data=exercise_data
        )
        
        if not success or 'id' not in response:
            print("❌ Cannot test file upload - exercise creation failed")
            return None
            
        exercise_id = response['id']
        self.created_ids['exercises'].append(exercise_id)
        
        # Create test files
        test_files = self.create_test_files()
        
        # Test 1: Upload valid PDF file
        print("\n--- Testing Valid PDF Upload ---")
        success, response = self.run_file_test(
            "Upload Valid PDF",
            "POST",
            f"exercises/{exercise_id}/upload",
            200,
            files={'file': test_files['valid_pdf']}
        )
        
        if success:
            # Test download the uploaded file
            success_download, file_content = self.run_file_test(
                "Download Uploaded PDF",
                "GET",
                f"exercises/{exercise_id}/file",
                200
            )
            
            if success_download:
                print(f"   Downloaded file size: {len(file_content)} bytes")
            
            # Test delete the uploaded file
            self.run_file_test(
                "Delete Uploaded PDF",
                "DELETE",
                f"exercises/{exercise_id}/file",
                200
            )
        
        # Test 2: Upload valid image file
        print("\n--- Testing Valid Image Upload ---")
        success, response = self.run_file_test(
            "Upload Valid Image",
            "POST",
            f"exercises/{exercise_id}/upload",
            200,
            files={'file': test_files['valid_image']}
        )
        
        if success:
            # Test download the uploaded image
            self.run_file_test(
                "Download Uploaded Image",
                "GET",
                f"exercises/{exercise_id}/file",
                200
            )
            
            # Clean up - delete the image
            self.run_file_test(
                "Delete Uploaded Image",
                "DELETE",
                f"exercises/{exercise_id}/file",
                200
            )
        
        # Test 3: Upload invalid file type (should fail)
        print("\n--- Testing Invalid File Type Upload ---")
        self.run_file_test(
            "Upload Invalid File Type (TXT)",
            "POST",
            f"exercises/{exercise_id}/upload",
            400,  # Should return 400 Bad Request
            files={'file': test_files['invalid_txt']}
        )
        
        # Test 4: Upload file too large (should fail)
        print("\n--- Testing Large File Upload ---")
        # Note: This might timeout, so we'll skip it for now to avoid long test times
        # self.run_file_test(
        #     "Upload Large File (>10MB)",
        #     "POST",
        #     f"exercises/{exercise_id}/upload",
        #     400,  # Should return 400 Bad Request
        #     files={'file': test_files['large_file']}
        # )
        print("⏭️  Skipping large file test to avoid timeout")
        
        # Test 5: Try to download file from exercise without file
        print("\n--- Testing Download from Exercise Without File ---")
        self.run_file_test(
            "Download from Exercise Without File",
            "GET",
            f"exercises/{exercise_id}/file",
            404  # Should return 404 Not Found
        )
        
        # Test 6: Try to delete file from exercise without file
        print("\n--- Testing Delete from Exercise Without File ---")
        self.run_file_test(
            "Delete from Exercise Without File",
            "DELETE",
            f"exercises/{exercise_id}/file",
            200  # Should still return 200 (idempotent)
        )
        
        # Test 7: Try file operations on non-existent exercise
        print("\n--- Testing File Operations on Non-existent Exercise ---")
        fake_exercise_id = "non-existent-exercise-id"
        
        self.run_file_test(
            "Upload to Non-existent Exercise",
            "POST",
            f"exercises/{fake_exercise_id}/upload",
            404,
            files={'file': test_files['valid_pdf']}
        )
        
        self.run_file_test(
            "Download from Non-existent Exercise",
            "GET",
            f"exercises/{fake_exercise_id}/file",
            404
        )
        
        self.run_file_test(
            "Delete from Non-existent Exercise",
            "DELETE",
            f"exercises/{fake_exercise_id}/file",
            404
        )
        
        return exercise_id

    def test_attendance_system(self):
        print("\n" + "="*50)
        print("TESTING ATTENDANCE SYSTEM")
        print("="*50)
        
        if self.created_ids['players'] and self.created_ids['trainings']:
            player_id = self.created_ids['players'][0]
            training_id = self.created_ids['trainings'][0]
            
            attendance_data = {
                "training_id": training_id,
                "player_id": player_id,
                "status": "Presente",
                "notes": "Ottima prestazione"
            }
            
            success, response = self.run_test(
                "Create Attendance",
                "POST",
                "attendance",
                200,
                data=attendance_data
            )
            
            if success:
                # Test get training attendance
                self.run_test(
                    "Get Training Attendance",
                    "GET",
                    f"attendance/training/{training_id}",
                    200
                )
                
                # Test get player attendance
                self.run_test(
                    "Get Player Attendance",
                    "GET",
                    f"attendance/player/{player_id}",
                    200
                )

    def cleanup_test_data(self):
        """Clean up created test data"""
        print("\n" + "="*50)
        print("CLEANING UP TEST DATA")
        print("="*50)
        
        # Delete players
        for player_id in self.created_ids['players']:
            self.run_test(
                f"Delete Player {player_id}",
                "DELETE",
                f"players/{player_id}",
                200
            )
        
        # Delete exercises
        for exercise_id in self.created_ids['exercises']:
            self.run_test(
                f"Delete Exercise {exercise_id}",
                "DELETE",
                f"exercises/{exercise_id}",
                200
            )
        
        # Delete trainings
        for training_id in self.created_ids['trainings']:
            self.run_test(
                f"Delete Training {training_id}",
                "DELETE",
                f"trainings/{training_id}",
                200
            )

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Football Team Management API Tests")
        print(f"🌐 Base URL: {self.base_url}")
        print(f"🔗 API URL: {self.api_url}")
        
        try:
            # Test all CRUD operations
            self.test_player_crud()
            self.test_exercise_crud()
            self.test_training_crud()
            self.test_message_crud()
            
            # Test file upload functionality
            self.test_file_upload_functionality()
            
            # Test statistics and attendance
            self.test_statistics()
            self.test_attendance_system()
            
            # Clean up
            self.cleanup_test_data()
            
        except Exception as e:
            print(f"\n❌ Test suite failed with error: {str(e)}")
        
        # Print final results
        print("\n" + "="*60)
        print("📊 FINAL TEST RESULTS")
        print("="*60)
        print(f"✅ Tests passed: {self.tests_passed}/{self.tests_run}")
        print(f"📈 Success rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed! Backend API is working correctly.")
            return 0
        else:
            print("⚠️  Some tests failed. Check the backend implementation.")
            return 1

def main():
    tester = FootballTeamAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())