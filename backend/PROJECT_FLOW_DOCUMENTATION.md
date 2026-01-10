# Vienstereoptic Feedback System - Project Flow Documentation

## Project Overview
This is a **Customer Feedback Collection Mobile Application** built with a React Native frontend (using Expo) and a Django REST Framework backend with MongoDB. The system allows clients to provide structured feedback on products and services offered by Vienstereoptic.

---

## Architecture Overview

### Tech Stack

**Frontend:**
- React Native (with Expo)
- Expo Router for navigation
- Axios for API communication
- Expo Secure Store for secure token storage
- React Context API for state management

**Backend:**
- Django 5.2
- Django REST Framework
- MongoDB with MongoEngine
- Python 3.13

---

## System Flow

### 1. Authentication Flow

#### Login Screen (`app/(auth)/login.tsx`)
1. User enters username and password on the login screen
2. Credentials are sent to the backend: `POST /api/login/`
3. Backend validates credentials against MongoDB User model
4. On success, server returns:
   - Authentication token (UUID)
   - User details (username, email, client company details)
5. Frontend stores token securely using **Expo Secure Store**
6. Token is added to all subsequent API requests as: `Authorization: Token <token>`
7. User is redirected to feedback form screen

#### Authentication Context (`context/AuthContext.tsx`)
- Manages user authentication state globally
- Stores token in secure storage
- Auto-login on app startup if token exists
- Handles logout (clears token and redirects to login)

---

### 2. Feedback Form Submission Flow

#### Feedback Screen (`app/(tabs)/index.tsx`)

**Form Structure:**
The feedback form is organized into 5 main sections:

**Section 1: Product Information**
- Product Purchased (multi-select: Desktop, CCTV, Printer, Computer, Server/Network)
- Product Performance (rating: Excellent, Good, Average, Poor)
- Product Quality Satisfaction (Yes, Somewhat, No)

**Section 2: Service Information**
- Services Availed (multi-select: AMC, CCTV Service, Printer Service, Router Installation, Server Installation, Wi-Fi Setup)
- Other Service (free text field)
- Service Performance (Working Perfectly, Needs Improvement, Not Working Properly)
- Overall Service Quality (rating: Excellent, Good, Average, Poor)

**Section 3: Support Experience**
- Technical Support & Professionalism (rating)
- Communication & Responsiveness (rating)

**Section 4: Final Thoughts**
- Recommendation (Definitely, Maybe, No)
- Suggestions (free text area)
- Representative Name (required field)

**Form Handling:**
- Uses React `useState` to manage form data
- Multi-select options (products & services) stored as comma-separated strings
- Form validation ensures all required fields are filled
- Validation errors shown via Alert popup

**Submission Process:**
```
User fills form → Validates form → POST /api/feedback/ → 
Backend saves to MongoDB → Success alert → Form resets
```

#### API Endpoint: `POST /api/feedback/`
- Accepts all feedback form fields
- Automatically adds submission timestamp
- Stores feedback in MongoDB Feedback collection
- Returns 201 Created on success

---

## Backend Structure

### Database Models

#### User Model
```python
- email (EmailField, unique)
- username (StringField, unique)
- password (hashed with werkzeug security)
- client_details (EmbeddedDocumentField)
```

#### ClientDetails (Embedded in User)
```python
- company_name (StringField)
- contact_person (StringField)
- contact_number (StringField)
```

#### Feedback Model
```python
- client (ReferenceField → User, optional)
- product_purchased (StringField)
- product_performance (choices: Excellent, Good, Average, Poor)
- product_quality_satisfaction (choices: Yes, Somewhat, No)
- services_availed (StringField)
- other_service (StringField, optional)
- service_performance (choices: Working Perfectly, Needs Improvement, Not Working Properly)
- overall_service_quality (rating choices)
- technical_support_professionalism (rating choices)
- communication_responsiveness (rating choices)
- recommendation (choices: Definitely, Maybe, No)
- suggestions (StringField, optional)
- representative_name (StringField)
- submission_date (DateTimeField, auto-set to UTC now)
```

### API Endpoints

| Endpoint | Method | Purpose | Auth Required |
|----------|--------|---------|----------------|
| `/api/login/` | POST | User authentication | No |
| `/api/feedback/` | POST | Submit feedback form | No |
| `/api/feedback/` | GET | Retrieve all feedback | No |
| `/api/feedback/{id}/` | GET | Retrieve single feedback | No |

### Views

**LoginView (APIView)**
- Accepts POST with username and password
- Validates credentials using password hash checking
- Generates UUID token for authentication
- Returns token and user details on success
- Returns 400 Bad Request on invalid credentials

**FeedbackViewSet (ModelViewSet)**
- Handles CRUD operations for feedback
- Serializes feedback data using FeedbackSerializer
- Returns 201 Created on successful submission
- Auto-adds submission timestamp during creation

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      MOBILE APP (React Native)              │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │   Auth Context   │
                    │  (Token Storage) │
                    └──────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
  ┌──────────────┐      ┌──────────────┐    ┌──────────────┐
  │ Login Screen │      │ Feedback Form│    │   Logout     │
  └──────────────┘      └──────────────┘    └──────────────┘
        │                     │                     │
        │ POST /api/login/    │ POST /api/feedback/ │ DELETE token
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
                              ▼
        ┌────────────────────────────────────────┐
        │    DJANGO REST API (Port 8000)         │
        │  ┌────────────────────────────────┐    │
        │  │  LoginView                     │    │
        │  │  FeedbackViewSet               │    │
        │  └────────────────────────────────┘    │
        └────────────────────────────────────────┘
                              │
                              ▼
        ┌────────────────────────────────────────┐
        │      MONGODB Database                  │
        │  ┌────────────────────────────────┐    │
        │  │  User Collection               │    │
        │  │  Feedback Collection           │    │
        │  └────────────────────────────────┘    │
        └────────────────────────────────────────┘
```

---

## Key Features

### 1. Secure Token Authentication
- Tokens stored securely using Expo Secure Store
- Persistent login across app restarts
- Automatic logout clears token completely

### 2. Form Validation
- Client-side validation before submission
- Prevents empty required fields
- User-friendly error messages via alerts

### 3. Multi-Select Options
- Products and services use multi-select checkboxes
- Dynamically stored as comma-separated strings
- Easy parsing on frontend using `split()` and `filter()`

### 4. Responsive UI
- Clean, modern design with card-based sections
- Touchable option buttons with visual feedback
- Color-coded selected vs unselected states
- Scrollable form for long content

### 5. Real-time Data Management
- Form resets after successful submission
- Immediate feedback to user
- Proper error handling for network failures

---

## Network Configuration

### Frontend API Base URLs
- **Login**: `http://192.168.1.24:8000/api/login/` (Android emulator)
- **Feedback**: `http://192.168.1.24:8000/api/feedback/` (Local network IP)

**Note:** Different IPs are used for login vs feedback - this should be standardized in production.

---

## User Journey

1. **First Time User**
   - Starts app → redirected to login screen
   - Enters credentials → authenticates
   - Redirected to feedback form

2. **Returning User**
   - Starts app → auto-logged in (token from secure storage)
   - Directly sees feedback form

3. **Form Submission**
   - Fills all form sections
   - Clicks "Submit Feedback"
   - Form validates
   - Submits to backend
   - Receives success confirmation
   - Form resets for next feedback

4. **Logout**
   - Clicks "Logout" button
   - Token deleted from secure storage
   - Redirected to login screen

---

## Important Implementation Details

### Form State Management
- Uses React `useState` hook for single source of truth
- `handleChange()` updates individual form fields
- `handleProductToggle()` and `handleServiceToggle()` manage multi-select logic
- `useMemo()` optimizes parsing of comma-separated values

### Validation Logic
- Required fields: product_purchased, product_performance, product_quality_satisfaction, services_availed, service_performance, overall_service_quality, technical_support_professionalism, communication_responsiveness, recommendation, representative_name
- Non-required fields: other_service, suggestions
- Validation runs before API call

### Error Handling
- Network errors: "Failed to submit feedback" alert
- Validation errors: "Incomplete Form" alert with missing field name
- Auth errors: "Invalid Credentials" alert

---

## Future Considerations

1. Standardize API endpoints (use single base URL)
2. Implement refresh token mechanism
3. Add offline form saving capability
4. Implement feedback analytics dashboard
5. Add user profile management
6. Implement feedback submission history
7. Add image/attachment upload for feedback
8. Implement role-based access control (admin vs user)

---

## Developer Notes

### Running the Application

**Backend:**
```bash
cd backend
pip install -r requirements.txt
python manage.py runserver 0.0.0.0:8000
```

**Frontend:**
```bash
cd sample
npm install
npm start
```

### Database
- MongoDB must be running before starting Django
- MongoEngine handles ORM for MongoDB
- No migrations required (NoSQL)

### Security Notes
- Passwords are hashed using werkzeug security
- Tokens are UUIDs (consider using JWT for production)
- CORS should be configured if frontend is on different domain
- API endpoints currently don't enforce authentication (add permissions as needed)

