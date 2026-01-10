import datetime
from mongoengine import Document, ReferenceField, StringField, ListField, DictField, DateTimeField, IntField
from django.contrib.auth.hashers import make_password, check_password
from werkzeug.security import check_password_hash

class SignupUser(Document):
    username = StringField(required=True)
    contact_number = StringField(required=True)
    email = StringField(required=True)
    password = StringField(required=True)

    def set_password(self, password):
        self.password = make_password(password)

    def check_password(self, password):
        return check_password(password, self.password)


class AdminUser(Document):
    username = StringField(required=True, unique=True)
    email = StringField(required=True, unique=True)
    password = StringField(required=True)
    created_by = ReferenceField('AdminUser', null=True)  # Reference to admin who created this account
    created_at = DateTimeField(default=datetime.datetime.utcnow)
    is_active = StringField(default='active', choices=['active', 'inactive'])

    def set_password(self, password):
        self.password = make_password(password)

    def check_password(self, password):
        return check_password(password, self.password)


class Feedback(Document):
    client = ReferenceField(SignupUser, required=True)
    domain = StringField(required=True)  # Example: "Software Services", "Academy"
    responses = ListField(DictField())   # Stores all Q/A dynamically
    suggestions = StringField()
    representative_name = StringField(required=True)
    rating = IntField(min_value=1, max_value=5, required=True)  # Star rating 1-5
    star_rating = StringField(required=True)  # Text-based star rating: Excellent, Good, Average, Poor, Very Poor
    submission_date = DateTimeField(default=datetime.datetime.utcnow)
