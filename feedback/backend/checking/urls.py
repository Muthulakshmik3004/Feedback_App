from django.urls import path
from .views import RegisterView, LoginView, FeedbackList, SubmitFeedback, UsersList

urlpatterns = [
    path('feedback/', FeedbackList.as_view(), name='feedback-list'),
    path('feedback/submit/', SubmitFeedback.as_view(), name='submit-feedback'),
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('users/', UsersList.as_view(), name='users-list'),
]
