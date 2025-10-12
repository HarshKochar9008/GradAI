# Quick Setup Guide

Follow these steps to get the AI Chat Platform running locally:

## 1. Prerequisites

Make sure you have installed:
- Node.js (v16 or higher)
- MongoDB (v5.0 or higher)
- Git

## Tech Stack

**Frontend:**
- React.js with Vite (Build Tool)
- Material-UI (MUI) for UI components
- Redux Toolkit for state management
- Socket.IO Client for real-time communication
- Axios for API integration
- Vitest for testing

**Backend:**
- Node.js (LTS version)
- Express.js
- MongoDB with Mongoose
- Socket.IO for real-time notifications

## 2. Database Setup

1. **Start MongoDB service**
   - On Windows: Run `mongod` or start MongoDB service
   - On macOS: `brew services start mongodb-community`
   - On Linux: `sudo systemctl start mongod`

2. **MongoDB will automatically create the database when first used**
   - Database name: `ai_chat_platform`
   - No additional setup required

## 3. Environment Configuration

1. **Copy environment template:**
   ```bash
   cp backend/config.example.env backend/.env
   ```

2. **Update backend/.env with your settings:**
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/ai_chat_platform
   JWT_SECRET=your-super-secret-jwt-key-here
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   SESSION_SECRET=your-super-secret-session-key-here
   CLIENT_URL=http://localhost:3000
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

## 4. Google OAuth Setup (Optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
5. Add authorized redirect URI: `http://localhost:5000/api/auth/google/callback`
6. Copy Client ID and Client Secret to your `.env` file

## 5. Install and Run

1. **Install all dependencies:**
   ```bash
   npm run install-all
   ```

2. **Start the application:**
   ```bash
   npm run dev
   ```

This will start:
- Backend server on http://localhost:5000
- Frontend on http://localhost:3000

## 6. First User

1. Open http://localhost:3000
2. Click "Create a new account"
3. Fill in the registration form
4. You'll be automatically logged in and redirected to the chat interface

## Troubleshooting

### Database Connection Issues
- Make sure MongoDB is running
- Check MongoDB URI in `.env`
- Verify MongoDB service is accessible

### Port Already in Use
- Backend (5000): Change `PORT` in `.env`
- Frontend (3000): React will prompt to use a different port

### Google OAuth Not Working
- Check redirect URI matches exactly
- Verify Client ID and Secret are correct
- Make sure Google+ API is enabled

## Default Features

- **Authentication**: Username/password + Google OAuth
- **Chat Interface**: Real-time messaging with placeholder AI responses
- **Credit System**: Users start with 1000 credits
- **Organizations**: Auto-created default organization on registration
- **Notifications**: Basic notification system

## Next Steps

1. **Integrate Real LLM**: Replace placeholder AI responses in `backend/routes/chat.js`
2. **Add More Features**: User profiles, organization management, etc.
3. **Deploy**: Set up production environment with proper security

For detailed documentation, see [README.md](./README.md)
