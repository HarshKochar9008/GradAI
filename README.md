# GradAI - AI Chat Platform

A complete AI-powered chat platform with authentication, organization management, and credit-based functionality. Built with React frontend and Node.js backend, powered by Google Gemini AI.

## Features

- **Authentication**: Username/password and Google OAuth 2.0
- **Organization Management**: Users can create and manage organizations
- **Credit System**: Chat usage consumes credits
- **Real-time Chat**: Socket.IO integration for real-time messaging
- **Notifications**: In-app notification system
- **Modern UI**: Clean, responsive design with Material-UI

## Tech Stack

### Frontend
- React 18
- Vite (Build Tool)
- Material-UI (MUI)
- Redux Toolkit
- React Router
- Axios
- Socket.IO Client
- Emotion (CSS-in-JS)
- Vitest (Testing)

### Backend
- Node.js
- Express.js
- MongoDB
- Passport.js (Local & Google OAuth)
- Socket.IO
- JWT Authentication
- Bcrypt for password hashing
- Google Gemini AI Integration

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-chat-platform
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Database Setup**
   
   Make sure MongoDB is running locally:
   ```bash
   # Start MongoDB service
   # Windows: net start MongoDB
   # macOS: brew services start mongodb-community
   # Ubuntu: sudo systemctl start mongod
   ```

4. **Environment Configuration**
   
   Copy the example environment file:
   ```bash
   cp backend/config.example.env backend/.env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/ai_chat_platform
   JWT_SECRET=your_jwt_secret_key_here
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   SESSION_SECRET=your_session_secret_here
   CLIENT_URL=http://localhost:5173
   BACKEND_URL=http://localhost:5000
   
   # Gemini AI Configuration
   GEMINI_API_KEY=your_gemini_api_key_here
   MAX_TOKENS=2048
   TEMPERATURE=0.7
   ```

5. **Google OAuth Setup**
   
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable Google+ API
   - Create OAuth 2.0 credentials
   - Add authorized redirect URI: `http://localhost:5000/api/auth/google/callback`
   - Copy Client ID and Client Secret to your `.env` file

6. **Gemini AI Setup**
   
   - Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Copy the API key to your `.env` file as `GEMINI_API_KEY`

## Running the Application

### Development Mode

Start both frontend and backend:
```bash
npm run dev
```

Or start them separately:

**Backend:**
```bash
npm run server
```

**Frontend (Vite):**
```bash
npm run client
```

### Available Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run client` - Start frontend with Vite dev server
- `npm run server` - Start backend with nodemon
- `npm run build` - Build frontend for production
- `npm run preview` - Preview production build locally
- `npm run test` - Run tests with Vitest
- `npm run lint` - Run ESLint

### Production Mode

1. **Build the frontend:**
   ```bash
   npm run build
   ```

2. **Start the backend:**
   ```bash
   cd backend && npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/google` - Google OAuth login
- `GET /api/auth/verify` - Verify JWT token
- `POST /api/auth/logout` - Logout

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/credits` - Get user credits

### Organizations
- `GET /api/organizations` - Get user's organizations
- `POST /api/organizations` - Create organization
- `GET /api/organizations/:id` - Get organization details
- `PUT /api/organizations/:id` - Update organization
- `POST /api/organizations/:id/invite` - Invite user to organization

### Chat
- `GET /api/chat/conversations` - Get user's conversations
- `POST /api/chat/conversations` - Create new conversation
- `GET /api/chat/conversations/:id/messages` - Get conversation messages
- `POST /api/chat/conversations/:id/messages` - Send message
- `POST /api/chat/conversations/:id/ai-response` - Get AI response

### Notifications
- `GET /api/notifications` - Get user notifications
- `GET /api/notifications/unread-count` - Get unread count
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/mark-all-read` - Mark all as read

## Database Schema

The application uses the following MongoDB collections:
- `users` - User accounts and profiles
- `organizations` - Organizations/workspaces
- `organizationmembers` - Organization membership
- `conversations` - Chat conversations
- `messages` - Chat messages
- `notifications` - User notifications
- `credittransactions` - Credit usage tracking

## Project Structure

```
ai-chat-platform/
├── backend/
│   ├── config/
│   │   ├── database.js
│   │   └── passport.js
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── organizations.js
│   │   ├── chat.js
│   │   └── notifications.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── pages/
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── package.json
```

## Features Overview

### Authentication & Onboarding
- Username/password registration and login
- Google OAuth 2.0 integration
- Automatic organization creation on first registration
- JWT-based authentication

### Chat Interface
- Modern, responsive chat UI
- Real-time messaging with Socket.IO
- Message history and conversation management
- Typing indicators and message status

### Organization Management
- Create and manage organizations
- Invite users and manage roles (admin/member)
- Organization-based conversations

### Credit System
- Credit-based chat usage
- Transaction tracking
- Credit balance display

### Notifications
- In-app notification system
- Unread count indicators
- Notification management

## Development Notes

- The application uses Google Gemini AI for chat responses
- AI responses are generated using the Gemini Pro model with conversation context
- Credit system tracks token usage for both input and output
- Consider implementing rate limiting and additional security measures for production
- The application is designed to be easily extensible for additional features

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
