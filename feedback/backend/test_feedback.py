#!/usr/bin/env python
import os
import sys
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
sys.path.insert(0, os.path.dirname(__file__))
django.setup()

import requests
import json

# Test feedback submission
url = 'http://192.168.1.183:8000/api/feedback/submit/'

test_data = {
    "client_id": "6741b2d8c8e4b2d8c8e4b2d8",  # This should be a valid ObjectId, but for testing
    "domain": "IT Software",
    "responses": [
        {"question": "Test question", "answer": "Test answer"}
    ],
    "suggestions": "Test suggestions",
    "representative_name": "Test Rep",
    "rating": 5
}

try:
    response = requests.post(url, json=test_data)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.json()}")
except Exception as e:
    print(f"Error: {e}")
