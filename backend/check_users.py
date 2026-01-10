#!/usr/bin/env python
import os
import sys
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
sys.path.insert(0, os.path.dirname(__file__))
django.setup()

from checking.models import SignupUser, AdminUser

def main():
    print("Admin Users:")
    admins = AdminUser.objects.all()
    for admin in admins:
        print(f"  ID: {admin.id}, Username: {admin.username}, Email: {admin.email}, Active: {admin.is_active}")

    print("\nRegular Users:")
    users = SignupUser.objects.all()
    for user in users:
        print(f"  ID: {user.id}, Username: {user.username}, Email: {user.email}")

    print(f"\nTotal Admins: {len(admins)}")
    print(f"Total Users: {len(users)}")

if __name__ == '__main__':
    main()