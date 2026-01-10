from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from .serializers import UserSerializer, FeedbackSerializer, SignupSerializer
from .models import Feedback, SignupUser, AdminUser
import uuid
from pymongo.errors import ServerSelectionTimeoutError
from django.contrib.auth.hashers import make_password
from django.core.mail import send_mail
from django.conf import settings
import threading

def send_thank_you_email(user_email, user_name, feedback):
    """Send thank you email to user after feedback submission."""
    subject = f'Thank You for Your Feedback, {user_name}!'

    # Format responses for email
    responses_text = ""
    for i, response in enumerate(feedback.responses, 1):
        if isinstance(response, dict):
            question = response.get('question', 'Question')
            answer = response.get('answer', 'No answer')
            responses_text += f"{i}. {question}\n   Answer: {answer}\n\n"
        else:
            responses_text += f"{i}. {response}\n"

    # Create star rating display
    stars = "★" * feedback.rating + "☆" * (5 - feedback.rating)

    message = f"""
Dear {user_name},

Thank you for taking the time to share your valuable feedback with us!

We truly appreciate you helping us improve our services. Your feedback has been successfully received and will be carefully reviewed by our team.

For your reference, here's a summary of the feedback you provided:

📝 FEEDBACK DETAILS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Service Domain: {feedback.domain}
• Representative Name: {feedback.representative_name}
• Star Rating: {stars} ({feedback.rating}/5)
• Submission Date: {feedback.submission_date.strftime('%Y-%m-%d %H:%M:%S')}

💬 YOUR RESPONSES:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{responses_text}

📝 ADDITIONAL SUGGESTIONS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{feedback.suggestions or 'No additional suggestions provided.'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Your input helps us provide better experiences for everyone. We value your contribution to making our services excellent.

If you have any additional thoughts or suggestions, please don't hesitate to reach out.

Best regards,
The Feedback Team
Vien Feedback Services
    """

    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user_email],
            fail_silently=False,
        )
        print(f"Thank you email sent successfully to {user_email}")
        return True
    except Exception as e:
        print(f"Failed to send thank you email to {user_email}: {e}")
        return False

def send_company_notification(feedback, client):
    """Send notification email to company with feedback details."""
    subject = f'📋 New Feedback Received - {client.username} ({feedback.rating}⭐)'

    # Format responses for email
    responses_text = ""
    for i, response in enumerate(feedback.responses, 1):
        if isinstance(response, dict):
            question = response.get('question', 'Question')
            answer = response.get('answer', 'No answer')
            responses_text += f"{i}. {question}\n   Answer: {answer}\n\n"
        else:
            responses_text += f"{i}. {response}\n"

    # Create star rating display
    stars = "★" * feedback.rating + "☆" * (5 - feedback.rating)

    message = f"""
🔔 NEW FEEDBACK RECEIVED

👤 USER INFORMATION:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Username: {client.username}
• Email: {client.email}
• Contact Number: {client.contact_number}

📝 FEEDBACK DETAILS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Service Domain: {feedback.domain}
• Representative Name: {feedback.representative_name}
• Star Rating: {stars} ({feedback.rating}/5)
• Submission Date: {feedback.submission_date.strftime('%Y-%m-%d %H:%M:%S')}

💬 USER RESPONSES:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{responses_text}

📝 ADDITIONAL SUGGESTIONS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{feedback.suggestions or 'No additional suggestions provided.'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
This feedback has been automatically saved to the database.
Please review and take necessary actions.

Best regards,
Vien Team
    """

    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[settings.COMPANY_EMAIL],
            fail_silently=False,
        )
        print(f"Company notification email sent successfully for feedback from {client.username}")
        return True
    except Exception as e:
        print(f"Failed to send company notification for {client.username}: {e}")
        return False

class LoginView(APIView):
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        print(f"Login attempt - Username: '{username}', Password length: {len(password) if password else 0}")

        if not username or not password:
            return Response({"error": "Username and password are required"}, status=400)

        # Check for admin credentials in database
        admin_user = AdminUser.objects(username=username, is_active='active').first()
        if admin_user and admin_user.check_password(password):
            token = str(uuid.uuid4())
            return Response({
                "token": token,
                "user": {
                    "user_id": str(admin_user.id),
                    "username": admin_user.username,
                    "email": admin_user.email,
                    "is_admin": True,
                    "admin_id": str(admin_user.id)
                }
            })

        # Check for regular user credentials
        user = SignupUser.objects(username=username).first()
        if user and user.check_password(password):
            token = str(uuid.uuid4())
            return Response({
                "token": token,
                "user": {
                    "id": str(user.id),
                    "username": user.username,
                    "email": user.email,
                    "contact_number": user.contact_number,
                    "is_admin": False
                }
            })

        return Response({"error": "Invalid Credentials"}, status=400)


class RegisterView(APIView):
    def post(self, request):
        serializer = SignupSerializer(data=request.data)
        if serializer.is_valid():
            data = serializer.validated_data
            username = data.get("username")
            email = data.get("email")

            if SignupUser.objects(username=username):
                return Response({"error": "Username already exists"}, status=status.HTTP_400_BAD_REQUEST)

            if SignupUser.objects(email=email):
                return Response({"error": "Email already exists"}, status=status.HTTP_400_BAD_REQUEST)

            user = SignupUser(
                username=username,
                email=email,
                contact_number=data.get("contact_number"),
            )
            user.set_password(data.get("password"))
            user.save()

            token = str(uuid.uuid4())

            return Response({
                "token": token,
                "user": {
                    "id": str(user.id),
                    "username": user.username,
                    "email": user.email,
                    "contact_number": user.contact_number,
                    "is_admin": False
                }
            }, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class SubmitFeedback(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        try:
            client_id = request.data.get("client_id")
            domain = request.data.get("domain")
            responses = request.data.get("responses", [])
            suggestions = request.data.get("suggestions", "")
            representative_name = request.data.get("representative_name")
            rating = request.data.get("rating")
            star_rating = request.data.get("star_rating")

            if not client_id or not domain or not representative_name or rating is None or not star_rating:
                return Response({"error": "Missing fields"}, status=status.HTTP_400_BAD_REQUEST)

            # Validate rating
            try:
                rating = int(rating)
                if rating < 1 or rating > 5:
                    return Response({"error": "Rating must be between 1 and 5"}, status=status.HTTP_400_BAD_REQUEST)
            except (ValueError, TypeError):
                return Response({"error": "Invalid rating format"}, status=status.HTTP_400_BAD_REQUEST)

            # Validate star_rating
            valid_star_ratings = ['Excellent', 'Good', 'Average', 'Poor', 'Very Poor']
            if star_rating not in valid_star_ratings:
                return Response({"error": "Invalid star rating. Must be one of: Excellent, Good, Average, Poor, Very Poor"}, status=status.HTTP_400_BAD_REQUEST)

            client = SignupUser.objects(id=client_id).first()
            if not client:
                return Response({"error": "Invalid client ID"}, status=status.HTTP_400_BAD_REQUEST)

            feedback = Feedback(
                client=client,
                domain=domain,
                responses=responses,
                suggestions=suggestions,
                representative_name=representative_name,
                rating=rating,
                star_rating=star_rating
            )
            feedback.save()

            # Send emails asynchronously to improve response time
            def send_emails_async():
                try:
                    print(f"Starting email threads for feedback from {client.username}")
                    # Send thank you email to user
                    threading.Thread(target=send_thank_you_email, args=(client.email, client.username, feedback)).start()

                    # Send notification to company
                    threading.Thread(target=send_company_notification, args=(feedback, client)).start()
                except Exception as e:
                    print(f"Error starting email threads: {e}")

            # Start email threads
            print("Feedback submitted, starting email async")
            threading.Thread(target=send_emails_async).start()

            return Response({"message": "Feedback submitted successfully"}, status=status.HTTP_201_CREATED)

        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class UsersList(APIView):
    def get(self, request):
        try:
            users = SignupUser.objects.all()
            serializer = UserSerializer(users, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class FeedbackList(APIView):
    def get(self, request):
        try:
            feedbacks = Feedback.objects.all()
            serializer = FeedbackSerializer(feedbacks, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def post(self, request):
        try:
            serializer = FeedbackSerializer(data=request.data)
            if serializer.is_valid():
                instance = serializer.create(serializer.validated_data)
                return Response(FeedbackSerializer(instance).data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class AdminUserList(APIView):
    def get(self, request):
        """List all admin users"""
        try:
            admins = AdminUser.objects.all()
            admin_data = []
            for admin in admins:
                admin_data.append({
                    "id": str(admin.id),
                    "username": admin.username,
                    "email": admin.email,
                    "created_at": admin.created_at.isoformat() if admin.created_at else None,
                    "is_active": admin.is_active,
                    "created_by": admin.created_by.username if admin.created_by else None
                })
            return Response(admin_data)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def post(self, request):
        """Create new admin user"""
        try:
            username = request.data.get('username')
            email = request.data.get('email')
            password = request.data.get('password')
            created_by_id = request.data.get('created_by')  # ID of the admin creating this account

            if not username or not email or not password:
                return Response({"error": "Username, email, and password are required"}, status=400)

            # Check if username or email already exists
            if AdminUser.objects(username=username):
                return Response({"error": "Username already exists"}, status=400)

            if AdminUser.objects(email=email):
                return Response({"error": "Email already exists"}, status=400)

            # Allow creation without created_by for now to fix the login issue
            if created_by_id:
                created_by_admin = AdminUser.objects(id=created_by_id).first()
                if not created_by_admin:
                    return Response({"error": "Invalid created_by admin ID"}, status=400)

            # Create new admin user
            admin = AdminUser(
                username=username,
                email=email
            )
            admin.set_password(password)

            # Set created_by if provided
            if created_by_id:
                created_by_admin = AdminUser.objects(id=created_by_id).first()
                if created_by_admin:
                    admin.created_by = created_by_admin

            admin.save()

            return Response({
                "message": "Admin user created successfully",
                "admin": {
                    "id": str(admin.id),
                    "username": admin.username,
                    "email": admin.email,
                    "created_at": admin.created_at.isoformat(),
                    "is_active": admin.is_active
                }
            }, status=201)

        except Exception as e:
            return Response({"error": str(e)}, status=500)


class AdminUserDetail(APIView):
    def get(self, request, admin_id):
        """Get specific admin user details"""
        try:
            admin = AdminUser.objects(id=admin_id).first()
            if not admin:
                return Response({"error": "Admin user not found"}, status=404)

            return Response({
                "id": str(admin.id),
                "username": admin.username,
                "email": admin.email,
                "created_at": admin.created_at.isoformat() if admin.created_at else None,
                "is_active": admin.is_active,
                "created_by": admin.created_by.username if admin.created_by else None
            })
        except Exception as e:
            return Response({"error": str(e)}, status=500)

    def put(self, request, admin_id):
        """Update admin user (activate/deactivate)"""
        try:
            admin = AdminUser.objects(id=admin_id).first()
            if not admin:
                return Response({"error": "Admin user not found"}, status=404)

            is_active = request.data.get('is_active')
            if is_active is not None:
                if is_active not in ['active', 'inactive']:
                    return Response({"error": "is_active must be 'active' or 'inactive'"}, status=400)
                admin.is_active = is_active
                admin.save()

            return Response({
                "message": "Admin user updated successfully",
                "admin": {
                    "id": str(admin.id),
                    "username": admin.username,
                    "email": admin.email,
                    "is_active": admin.is_active
                }
            })
        except Exception as e:
            return Response({"error": str(e)}, status=500)

    def delete(self, request, admin_id):
        """Delete admin user"""
        try:
            admin = AdminUser.objects(id=admin_id).first()
            if not admin:
                return Response({"error": "Admin user not found"}, status=404)

            # Prevent deletion of self or if created by someone else
            # You can add more complex logic here
            admin.delete()

            return Response({"message": "Admin user deleted successfully"})
        except Exception as e:
            return Response({"error": str(e)}, status=500)
