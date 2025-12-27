import datetime
from mongoengine import Document, ReferenceField, StringField, ListField, DictField, DateTimeField, IntField
from werkzeug.security import generate_password_hash, check_password_hash

class SignupUser(Document):
    username = StringField(required=True)
    contact_number = StringField(required=True)
    email = StringField(required=True)
    password = StringField(required=True)

    def set_password(self, password):
        self.password = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password, password)


class Feedback(Document):
    client = ReferenceField(SignupUser, required=True)
    domain = StringField(required=True)  # Example: "Software Services", "Academy"
    responses = ListField(DictField())   # Stores all Q/A dynamically
    suggestions = StringField()
    representative_name = StringField(required=True)
    rating = IntField(min_value=1, max_value=5, required=True)  # Star rating 1-5
    star_rating = StringField(required=True)  # Text-based star rating: Excellent, Good, Average, Poor, Very Poor
    submission_date = DateTimeField(default=datetime.datetime.utcnow)
