#!/usr/bin/env python
import os
import sys
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
sys.path.insert(0, os.path.dirname(__file__))
django.setup()

from checking.views import send_thank_you_email, send_company_notification
from checking.models import Feedback, SignupUser
from mongoengine import connect
import datetime

# Test email functions
def test_emails():
    print("Testing email functionality...")

    # Test thank you email
    print("\n1. Testing thank you email...")
    result = send_thank_you_email("test@example.com", "Test User")
    print(f"Thank you email result: {result}")

    # Create a test user and feedback for company notification test
    print("\n2. Creating test user and feedback...")

    # Check if test user exists, if not create one
    test_user = SignupUser.objects(username="testuser").first()
    if not test_user:
        test_user = SignupUser(
            username="testuser",
            email="test@example.com",
            contact_number="1234567890"
        )
        test_user.set_password("testpass")
        test_user.save()
        print("Created test user")

    # Create test feedback
    test_feedback = Feedback(
        client=test_user,
        domain="IT Software",
        responses=[
            {"question": "How satisfied are you?", "answer": "Very satisfied"},
            {"question": "Rate our service", "answer": "Excellent"}
        ],
        suggestions="Great service overall!",
        representative_name="Test Rep",
        rating=5
    )
    test_feedback.save()
    print("Created test feedback")

    # Test company notification
    print("\n3. Testing company notification email...")
    result = send_company_notification(test_feedback, test_user)
    print(f"Company notification result: {result}")

    # Clean up test data
    print("\n4. Cleaning up test data...")
    test_feedback.delete()
    print("Test completed!")

if __name__ == '__main__':
    test_emails()
