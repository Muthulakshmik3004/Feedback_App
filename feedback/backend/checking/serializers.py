from rest_framework import serializers
from .models import SignupUser, Feedback
from mongoengine.errors import DoesNotExist


class SignupSerializer(serializers.Serializer):
    username = serializers.CharField()
    email = serializers.EmailField()
    contact_number = serializers.CharField()
    password = serializers.CharField()


class UserSerializer(serializers.Serializer):
    id = serializers.SerializerMethodField()
    username = serializers.CharField(max_length=100)
    email = serializers.EmailField(max_length=100)
    contact_number = serializers.CharField(max_length=20)

    def get_id(self, obj):
        return str(obj.id)


class FeedbackSerializer(serializers.Serializer):
    id = serializers.SerializerMethodField()
    client = serializers.SerializerMethodField()
    client_id = serializers.CharField(write_only=True, required=False)
    domain = serializers.CharField(required=True)
    responses = serializers.ListField(child=serializers.DictField(), required=True)
    suggestions = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    representative_name = serializers.CharField(required=True)
    rating = serializers.IntegerField(min_value=1, max_value=5, required=True)
    star_rating = serializers.CharField(required=True)
    submission_date = serializers.DateTimeField(read_only=True)

    def get_id(self, obj):
        return str(obj.id)

    def get_client(self, obj):
        try:
            if obj.client:
                return {
                    'id': str(obj.client.id),
                    'username': obj.client.username,
                    'contact_number': obj.client.contact_number,
                    'email': obj.client.email
                }
        except DoesNotExist:
            client_ref = obj._data.get('client')
            return {
                'id': str(client_ref.id) if client_ref else None,
                'username': 'Deleted User'
            }
        return None

    def create(self, validated_data):
        client_id = validated_data.pop('client_id', None)
        if client_id:
            client = SignupUser.objects(id=client_id).first()
            if not client:
                raise serializers.ValidationError("Invalid client ID")
            validated_data['client'] = client
        feedback = Feedback(**validated_data)
        feedback.save()
        return feedback
