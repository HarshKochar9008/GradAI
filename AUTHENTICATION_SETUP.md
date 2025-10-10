# GradAI Authentication Setup Guide

Your GradAI application already has a complete authentication system implemented! Here's how to get it running:

## 🚀 Quick Start

### 1. Environment Setup

Create a `.env` file in the `backend` directory:

```bash
# Copy the example file
cp backend/config.example.env backend/.env
```

Then edit `backend/.env` with your actual values:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai_chat_platform
JWT_SECRET=your_super_secure_jwt_secret_key_here_change_this_in_production
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
SESSION_SECRET=your_super_secure_session_secret_here_change_this_in_production
CLIENT_URL=http://localhost:5173
BACKEND_URL=http://localhost:5000
```

### 2. Database Setup

Make sure MongoDB is running locally:

```bash
# Install MongoDB (if not already installed)
# Windows: Download from https://www.mongodb.com/try/download/community
# macOS: brew install mongodb-community
# Ubuntu: sudo apt-get install mongodb

# Start MongoDB service
# Windows: net start MongoDB
# macOS: brew services start mongodb-community
# Ubuntu: sudo systemctl start mongod
```

### 3. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 4. Start the Application

```bash
# Start backend server (from backend directory)
npm run dev

# Start frontend server (from frontend directory, in a new terminal)
npm run dev
```

## 🔐 Authentication Features

### What's Already Implemented:

#### Backend:
- ✅ MongoDB database connection
- ✅ User registration with password hashing
- ✅ User login with JWT tokens
- ✅ Google OAuth integration
- ✅ Password validation and security
- ✅ Rate limiting for auth endpoints
- ✅ Session management
- ✅ Token verification

#### Frontend:
- ✅ Modern sign-in page with Material-UI
- ✅ Registration page with form validation
- ✅ Google OAuth button
- ✅ Redux state management for auth
- ✅ Protected routes
- ✅ Automatic token handling
- ✅ Responsive design

### Authentication Flow:

1. **Registration**: Users can create accounts with email/password
2. **Login**: Users can sign in with email/password
3. **Google OAuth**: Users can sign in with Google accounts
4. **Token Management**: JWT tokens are automatically handled
5. **Protected Routes**: Unauthenticated users are redirected to login
6. **Session Persistence**: Users stay logged in across browser sessions

## 🛠️ Google OAuth Setup (Optional)

To enable Google sign-in:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:5000/api/auth/google/callback`
6. Copy Client ID and Client Secret to your `.env` file

## 📱 Usage

### Sign Up:
- Navigate to `/register`
- Fill in username, email, password, first name, last name
- Click "Create account"
- User is automatically logged in

### Sign In:
- Navigate to `/login`
- Enter email and password
- Click "Sign in"
- Or click "Continue with Google" for OAuth

### Features:
- Password visibility toggle
- Form validation
- Error handling
- Loading states
- Responsive design
- Automatic redirects

## 🔧 Customization

### Styling:
- Modify `frontend/src/App.css` for global styles
- Update Material-UI theme in `frontend/src/theme/index.js`
- Customize component styles in individual files

### Validation:
- Backend validation is in `backend/routes/auth.js`
- Frontend validation is in the component files

### Security:
- JWT secret should be changed in production
- Rate limiting is configured in `backend/middleware/rateLimiter.js`
- Password hashing uses bcryptjs with salt rounds of 12

## 🚨 Production Considerations

1. **Environment Variables**: Use secure, random secrets
2. **HTTPS**: Enable SSL in production
3. **Database**: Use MongoDB Atlas or secure cloud database
4. **Rate Limiting**: Adjust limits based on usage
5. **CORS**: Configure proper origins for production
6. **Error Handling**: Hide sensitive error details

## 🐛 Troubleshooting

### Common Issues:

1. **MongoDB Connection Error**:
   - Ensure MongoDB is running
   - Check connection string in `.env`

2. **Google OAuth Not Working**:
   - Verify Google credentials in `.env`
   - Check redirect URI in Google Console

3. **Frontend Not Connecting to Backend**:
   - Ensure backend is running on port 5000
   - Check proxy configuration in `frontend/package.json`

4. **Token Issues**:
   - Clear browser localStorage
   - Check JWT secret in `.env`

Your authentication system is ready to use! 🎉
