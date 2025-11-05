# NewsHub - Full-Stack News Platform

A modern, production-ready news platform built with the MERN stack (MongoDB, Express, React, Next.js).

## 🚀 Features

### User Features
- ✅ Browse news by category, tags, and search
- ✅ Read articles with AI-generated summaries
- ✅ Audio reading mode (Text-to-Speech)
- ✅ Bookmark articles
- ✅ Reading history tracking
- ✅ Personalized news feed
- ✅ Subscribe to categories/tags/authors
- ✅ Timeline view for major topics
- ✅ Real-time notifications
- ✅ Dark/Light mode
- ✅ Multilingual support (ready for i18n)
- ✅ PWA support (offline capable)

### Admin Features
- ✅ Full CMS for news management
- ✅ Create, edit, delete news articles
- ✅ Manage timelines and events
- ✅ Analytics dashboard
- ✅ View engagement metrics
- ✅ User management
- ✅ Content publishing workflow

### Technical Features
- ✅ JWT authentication with refresh tokens
- ✅ Role-based access control
- ✅ Rate limiting
- ✅ Input validation and sanitization
- ✅ Error handling and logging
- ✅ Pagination for all lists
- ✅ Database indexing for performance
- ✅ SEO optimized
- ✅ Responsive design
- ✅ Socket.io for real-time features

## 📁 Project Structure

```
NewsWebsite/
├── client/                 # Next.js frontend
│   ├── app/               # Next.js 14 App Router
│   ├── components/        # React components
│   ├── lib/               # Utilities and configurations
│   └── public/            # Static assets
│
└── server/                # Express backend
    └── src/
        ├── config/        # Database and service configs
        ├── models/        # Mongoose models
        ├── controllers/   # Route controllers
        ├── routes/        # API routes
        ├── middlewares/   # Custom middlewares
        ├── services/      # Business logic
        └── utils/         # Helper functions
```

## 🛠️ Tech Stack

### Frontend
- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** TailwindCSS v4
- **UI Components:** shadcn/ui
- **State Management:** Zustand
- **Data Fetching:** TanStack Query (React Query)
- **Animations:** Framer Motion
- **HTTP Client:** Axios
- **Notifications:** React Hot Toast
- **Date Utilities:** date-fns

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js 5
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (jsonwebtoken)
- **Validation:** Joi
- **Security:**
  - Helmet (HTTP headers)
  - CORS
  - Express Rate Limit
  - Express Mongo Sanitize
  - bcryptjs (password hashing)
- **Logging:** Winston + Morgan
- **Real-time:** Socket.io

## 📋 Prerequisites

- Node.js >= 18.x
- MongoDB >= 6.x
- npm or yarn

## ⚙️ Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd NewsWebsite
```

### 2. Install Backend Dependencies
```bash
cd server
npm install
```

### 3. Install Frontend Dependencies
```bash
cd ../client
npm install
```

### 4. Configure Environment Variables

#### Backend (.env)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/newswebsite_dev
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
JWT_REFRESH_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
LOG_LEVEL=debug
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

## 🚀 Running the Application

### Development Mode

#### Start MongoDB
```bash
# If using local MongoDB
mongod

# Or if using MongoDB service
sudo systemctl start mongod  # Linux
brew services start mongodb-community  # macOS
```

#### Start Backend Server
```bash
cd server
npm run dev
```
Server runs on http://localhost:5000

#### Start Frontend
```bash
cd client
npm run dev
```
Frontend runs on http://localhost:3000

### Production Mode

#### Backend
```bash
cd server
npm run prod
```

#### Frontend
```bash
cd client
npm run build
npm start
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password/:token` - Reset password

### News
- `GET /api/news` - Get all news (with filters)
- `GET /api/news/featured` - Get featured news
- `GET /api/news/personalized` - Get personalized feed (auth required)
- `GET /api/news/:slug` - Get single news by slug
- `POST /api/news` - Create news (admin only)
- `PUT /api/news/:id` - Update news (admin only)
- `DELETE /api/news/:id` - Delete news (admin only)
- `POST /api/news/:id/comments` - Add comment
- `POST /api/news/:id/like` - Like news

### User
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/bookmarks` - Get bookmarks
- `POST /api/users/bookmarks/:newsId` - Add bookmark
- `DELETE /api/users/bookmarks/:newsId` - Remove bookmark
- `GET /api/users/history` - Get reading history
- `POST /api/users/history/:newsId` - Add to history
- `DELETE /api/users/history` - Clear history

### Timelines
- `GET /api/timelines` - Get all timelines
- `GET /api/timelines/:topicId` - Get timeline by topic
- `POST /api/timelines` - Create timeline (admin)
- `PUT /api/timelines/:id` - Update timeline (admin)
- `DELETE /api/timelines/:id` - Delete timeline (admin)
- `POST /api/timelines/:id/events` - Add event (admin)
- `PUT /api/timelines/:id/events/:eventId` - Update event (admin)
- `DELETE /api/timelines/:id/events/:eventId` - Delete event (admin)

### Subscriptions
- `GET /api/subscriptions` - Get user subscriptions
- `POST /api/subscriptions` - Create subscription
- `PUT /api/subscriptions/:id` - Update subscription
- `DELETE /api/subscriptions/:id` - Delete subscription
- `GET /api/subscriptions/feed` - Get subscription-based feed

### Analytics
- `POST /api/analytics/track` - Track analytics event
- `GET /api/analytics/dashboard` - Get analytics dashboard (admin)
- `GET /api/analytics/news/:newsId` - Get news analytics (admin)

### AI
- `GET /api/ai/summary/:slug` - Get AI-generated summary

## 🗄️ Database Models

### User
- Authentication credentials
- Profile information
- Preferences (language, theme, categories)
- Bookmarks
- Reading history

### News
- Multilingual content (title, description, content)
- Category and tags
- Author reference
- SEO-friendly slug
- Views, likes, comments
- Published status

### Timeline
- Topic information
- Chronological events
- Related news references

### Subscription
- User reference
- Subscription type (category/tag/author)
- Notification preferences

### Analytics
- Event tracking (view, read, share, like, etc.)
- Read time tracking
- Device and source information

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Refresh token rotation
- HTTP-only cookies
- CORS protection
- Rate limiting
- Input validation
- MongoDB injection prevention
- XSS protection
- Request sanitization

## 📱 Frontend Pages

- `/` - Home page with news feed
- `/news/[slug]` - Single news article
- `/category/[category]` - Category-filtered news
- `/timelines` - All timelines
- `/timelines/[topicId]` - Single timeline
- `/search` - Search results
- `/bookmarks` - User bookmarks
- `/history` - Reading history
- `/profile` - User profile
- `/auth/login` - Login page
- `/auth/register` - Registration page
- `/admin` - Admin dashboard (admin only)

## 🚢 Deployment

### Backend (Render/Railway/EC2)
1. Set environment variables
2. Deploy using Git or Docker
3. Ensure MongoDB is accessible

### Frontend (Vercel/Netlify)
1. Connect repository
2. Set environment variables
3. Deploy with build command: `npm run build`

## 📝 Scripts

### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run prod` - Start production server with NODE_ENV=production

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the ISC License.

## 👥 Authors

Your Name - Initial work

## 🙏 Acknowledgments

- shadcn/ui for beautiful components
- Next.js team for the amazing framework
- MongoDB for flexible data storage
