#!/usr/bin/env python
import os
import sys
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
sys.path.insert(0, os.path.dirname(__file__))
django.setup()

from checking.models import SignupUser

def main():
    username = 'good'
    new_password = 'test123'

    user = SignupUser.objects(username=username).first()
    if user:
        user.set_password(new_password)
        user.save()
        print(f"Password reset for user '{username}' to '{new_password}'")
    else:
        print(f"User '{username}' not found")

if __name__ == '__main__':
    main()