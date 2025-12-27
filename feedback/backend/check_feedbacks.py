#!/usr/bin/env python
import os
import sys
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
sys.path.insert(0, os.path.dirname(__file__))
django.setup()

from checking.models import Feedback

def main():
    feedbacks = Feedback.objects.all()
    print(f'Total feedbacks: {len(feedbacks)}\n')
    for f in feedbacks:
        client_info = f"ID:{f.client.id}, Username:{f.client.username}" if f.client else "None"
        print(f'Feedback ID: {f.id}')
        print(f'Client: {client_info}')
        print(f'Domain: {f.domain}')
        print(f'Representative: {f.representative_name}')
        # print('---')
    print("Done")

if __name__ == '__main__':
    main()
