# 🚀 Quick Start Guide - NewsHub Platform

This guide will help you get the NewsHub platform up and running in minutes.

## Prerequisites Checklist

- [ ] Node.js 18+ installed (`node --version`)
- [ ] MongoDB installed and running (`mongod --version`)
- [ ] Git installed (`git --version`)
- [ ] Code editor (VS Code recommended)

## Step-by-Step Setup

### 1. Start MongoDB

**Windows (PowerShell):**
```powershell
# If MongoDB is installed as a service
net start MongoDB

# Or run manually
mongod --dbpath "C:\data\db"
```

**macOS:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

### 2. Backend Setup

Open a terminal and navigate to the server directory:

```powershell
cd D:\NewsWebsite\server
```

The dependencies are already installed. Start the development server:

```powershell
npm run dev
```

You should see:
```
Server running in development mode on port 5000
MongoDB Connected: localhost
```

### 3. Frontend Setup

Open a **new terminal** and navigate to the client directory:

```powershell
cd D:\NewsWebsite\client
```

Start the Next.js development server:

```powershell
npm run dev
```

You should see:
```
▲ Next.js 16.0.1
- Local:        http://localhost:3000
✓ Ready in 2.5s
```

### 4. Access the Application

Open your browser and visit:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/health

## First Steps After Setup

### 1. Create an Admin User

Use Postman or curl to create the first admin user:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@newswebsite.com",
    "password": "Admin@123",
    "role": "admin"
  }'
```

**Or use Postman:**
- Import the collection: `NewsHub_API_Collection.postman_collection.json`
- Run the "Register" request with role: "admin"

### 2. Login to the Platform

Visit http://localhost:3000/auth/login and use the credentials you just created.

### 3. Create Your First News Article

**Option A: Via API (Postman/curl)**

```bash
curl -X POST http://localhost:5000/api/news \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "title": {
      "en": "Breaking: Major Tech Announcement Today"
    },
    "description": {
      "en": "A groundbreaking announcement that will change the industry"
    },
    "content": {
      "en": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. In the fast-paced world of technology, innovation never stops. Today marks a significant milestone as industry leaders gather to unveil revolutionary changes that will shape the future. This comprehensive coverage includes expert analysis, industry reactions, and what this means for consumers worldwide. Stay tuned for live updates and in-depth reporting as events unfold throughout the day."
    },
    "category": "technology",
    "tags": ["tech", "innovation", "breaking"],
    "imageUrl": "https://images.unsplash.com/photo-1518770660439-4636190af475",
    "isPublished": true
  }'
```

**Option B: Via Database (MongoDB Compass/Shell)**

Open MongoDB Compass or MongoDB shell and insert directly:

```javascript
use newswebsite_dev

db.news.insertOne({
  title: new Map([['en', 'Breaking: Major Tech Announcement Today']]),
  description: new Map([['en', 'A groundbreaking announcement']]),
  content: new Map([['en', 'Full article content here...']]),
  slug: 'breaking-major-tech-announcement-' + Date.now(),
  category: 'technology',
  tags: ['tech', 'innovation'],
  author: ObjectId('YOUR_ADMIN_USER_ID'),
  language: 'en',
  isPublished: true,
  publishedAt: new Date(),
  views: 0,
  likes: 0,
  comments: [],
  createdAt: new Date(),
  updatedAt: new Date()
})
```

### 4. Test Key Features

#### View News Feed
- Visit http://localhost:3000
- You should see your news article displayed

#### Read Single Article
- Click on the news card
- Test the "AI Summary" button
- Test the "Listen" (Text-to-Speech) button
- Try bookmarking (requires login)

#### Test Authentication
- Register a new user at `/auth/register`
- Login at `/auth/login`
- View profile at `/profile`

## Troubleshooting

### Problem: MongoDB Connection Error

**Error:** `MongoServerError: connect ECONNREFUSED`

**Solution:**
1. Make sure MongoDB is running: `mongod`
2. Check connection string in `.env` file
3. Verify MongoDB is listening on port 27017

### Problem: Port Already in Use

**Error:** `Port 5000 is already in use`

**Solution:**
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process
taskkill /PID <PID> /F

# Or change port in server/.env
PORT=5001
```

### Problem: CORS Errors

**Error:** `Access-Control-Allow-Origin`

**Solution:**
1. Check that CLIENT_URL in server `.env` matches frontend URL
2. Make sure both servers are running
3. Clear browser cache

### Problem: No News Displayed

**Possible causes:**
1. No news in database (create one using steps above)
2. News not published (`isPublished: false`)
3. Check browser console for API errors

## Testing the API

### Using Postman

1. Import the collection file: `NewsHub_API_Collection.postman_collection.json`
2. Update the `accessToken` variable after login
3. Test all endpoints

### Using curl

```bash
# Health check
curl http://localhost:5000/health

# Get all news
curl http://localhost:5000/api/news

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@newswebsite.com","password":"Admin@123"}'
```

## Next Steps

### Add More News Categories

Categories available:
- politics
- business
- technology
- sports
- entertainment
- health
- science
- world
- local
- opinion

### Create Timelines

Test the timeline feature for major topics:

```bash
curl -X POST http://localhost:5000/api/timelines \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "topicId": "8th-pay-commission",
    "topicName": "8th Pay Commission",
    "description": "Complete timeline of 8th Pay Commission updates",
    "category": "politics"
  }'
```

### Test Analytics

The platform automatically tracks:
- Views (every page visit)
- Reads (time spent reading)
- Likes and bookmarks
- User engagement

Access admin analytics:
```bash
curl http://localhost:5000/api/analytics/dashboard \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

## Production Deployment

See the main README.md file for deployment instructions to:
- **Frontend:** Vercel, Netlify
- **Backend:** Render, Railway, AWS EC2
- **Database:** MongoDB Atlas

## Development Tips

### Hot Reload

Both servers support hot reload:
- Backend: Changes auto-restart via nodemon
- Frontend: Changes refresh browser instantly

### Database GUI

Recommended tools:
- MongoDB Compass (GUI)
- MongoDB Shell (CLI)
- Studio 3T

### API Testing

Recommended tools:
- Postman (import the collection)
- Insomnia
- Thunder Client (VS Code extension)

### Code Quality

Run linting:
```bash
# Frontend
cd client
npm run lint

# Backend (if configured)
cd server
npm run lint
```

## Support

If you encounter issues:

1. Check the error logs in terminal
2. Check browser console (F12)
3. Review server logs in `server/logs/`
4. Verify all environment variables are set
5. Ensure all dependencies are installed

## Useful Commands

```powershell
# Backend
cd server
npm run dev          # Development
npm start            # Production
npm run prod         # Production with NODE_ENV

# Frontend
cd client
npm run dev          # Development
npm run build        # Build for production
npm start            # Production server
npm run lint         # Check code quality

# MongoDB
mongod               # Start MongoDB
mongo                # MongoDB shell
mongosh              # Modern MongoDB shell
```

---

**You're all set! 🎉**

Visit http://localhost:3000 and start exploring your news platform.
