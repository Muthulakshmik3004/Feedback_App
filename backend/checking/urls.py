from django.urls import path
from .views import RegisterView, LoginView, FeedbackList, SubmitFeedback, UsersList, AdminUserList, AdminUserDetail

urlpatterns = [
    path('feedback/', FeedbackList.as_view(), name='feedback-list'),
    path('feedback/submit/', SubmitFeedback.as_view(), name='submit-feedback'),
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('users/', UsersList.as_view(), name='users-list'),
    # Admin management endpoints
    path('admins/', AdminUserList.as_view(), name='admin-list'),
    path('admins/<str:admin_id>/', AdminUserDetail.as_view(), name='admin-detail'),
]
