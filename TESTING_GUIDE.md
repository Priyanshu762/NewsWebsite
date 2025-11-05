# 🎯 Complete Testing Guide - NewsHub Platform

## Quick Start Testing (5 minutes)

### 1. Start MongoDB
```powershell
mongod
```

### 2. Start Backend
```powershell
cd D:\NewsWebsite\server
npm run dev
```

Expected output:
```
Server running in development mode on port 5000
MongoDB Connected: localhost
```

### 3. Seed Database (IMPORTANT!)
Open a **new terminal**:
```powershell
cd D:\NewsWebsite\server
npm run seed
```

This will create:
- 2 test users (1 admin, 1 regular user)
- 5 sample news articles
- Test credentials displayed in console

### 4. Start Frontend
Open **another new terminal**:
```powershell
cd D:\NewsWebsite\client
npm run dev
```

### 5. Test the Application

Open browser: http://localhost:3000

---

## Detailed Feature Testing

### ✅ Test 1: View News Feed

**Steps:**
1. Visit http://localhost:3000
2. You should see 5 news articles
3. Try different tabs: Latest, Popular, Trending, Featured

**Expected Results:**
- News cards display with images
- Categories shown as badges
- Read time and publish date visible
- Clicking card navigates to full article

---

### ✅ Test 2: Read Full Article

**Steps:**
1. Click on any news card
2. Scroll through the article
3. Try these buttons:
   - 👍 Like button
   - 🔖 Bookmark button  
   - 📤 Share button
   - 🔊 Listen button (Text-to-Speech)
   - ✨ AI Summary button

**Expected Results:**
- Full article displays with proper formatting
- Bookmark requires login (shows toast)
- Listen button reads article aloud
- AI Summary shows condensed version
- Share copies URL or opens share dialog

---

### ✅ Test 3: User Registration

**Steps:**
1. Click "Login" in top-right
2. Click "Register" link
3. Fill form:
   - Name: Test User
   - Email: test@test.com
   - Password: Test@123
   - Confirm Password: Test@123
4. Click "Create Account"

**Expected Results:**
- Success toast appears
- Redirected to home page
- User avatar shown in navbar
- Can access profile dropdown

---

### ✅ Test 4: User Login

**Steps:**
1. Click user avatar → Logout
2. Click "Login"
3. Use seeded credentials:
   - Email: `john@newswebsite.com`
   - Password: `User@123`
4. Click "Sign In"

**Expected Results:**
- Success toast
- Redirected to home
- User logged in
- Can now bookmark articles

---

### ✅ Test 5: Admin Login

**Steps:**
1. Logout if logged in
2. Login with admin credentials:
   - Email: `admin@newswebsite.com`
   - Password: `Admin@123`

**Expected Results:**
- Logged in successfully
- User dropdown shows "Admin Dashboard" option
- Can access admin-only features

---

### ✅ Test 6: API Testing (Postman)

**Import Collection:**
1. Open Postman
2. Import: `NewsHub_API_Collection.postman_collection.json`
3. Set variables:
   - baseUrl: `http://localhost:5000/api`
   - accessToken: (get from login response)

**Test Endpoints:**

1. **Health Check:**
   ```
   GET http://localhost:5000/health
   ```
   Expected: `{"status":"success","message":"Server is running"}`

2. **Get All News:**
   ```
   GET {{baseUrl}}/news
   ```
   Expected: Array of 5 news articles

3. **Login:**
   ```
   POST {{baseUrl}}/auth/login
   Body: {"email":"admin@newswebsite.com","password":"Admin@123"}
   ```
   Expected: Access token + user data

4. **Create News (Admin):**
   ```
   POST {{baseUrl}}/news
   Headers: Authorization: Bearer <token>
   Body: {
     "title": {"en": "Test News"},
     "description": {"en": "Test description"},
     "content": {"en": "Full test content here..."},
     "category": "technology",
     "tags": ["test"],
     "isPublished": true
   }
   ```
   Expected: New news article created

---

## Advanced Testing

### Test 7: Search Functionality (API)

```bash
# Search by keyword
GET http://localhost:5000/api/news?search=tech

# Filter by category
GET http://localhost:5000/api/news?category=technology

# Pagination
GET http://localhost:5000/api/news?page=1&limit=5

# Sort
GET http://localhost:5000/api/news?sort=popular
```

### Test 8: Bookmarks

**API Test:**
```bash
# Login first to get token
POST http://localhost:5000/api/auth/login

# Add bookmark
POST http://localhost:5000/api/users/bookmarks/:newsId
Headers: Authorization: Bearer <token>

# Get bookmarks
GET http://localhost:5000/api/users/bookmarks
Headers: Authorization: Bearer <token>

# Remove bookmark
DELETE http://localhost:5000/api/users/bookmarks/:newsId
Headers: Authorization: Bearer <token>
```

### Test 9: Analytics Tracking

```bash
# Track view
POST http://localhost:5000/api/analytics/track
Body: {
  "newsId": "67...",
  "event": "view",
  "deviceType": "desktop"
}

# Get dashboard (admin only)
GET http://localhost:5000/api/analytics/dashboard
Headers: Authorization: Bearer <admin_token>
```

### Test 10: AI Summary

```bash
# Get AI summary for an article
GET http://localhost:5000/api/ai/summary/breaking-major-tech-innovation-announced-1730...

# With parameters
GET http://localhost:5000/api/ai/summary/:slug?language=en&sentences=3
```

### Test 11: Timeline Features

```bash
# Create timeline (admin)
POST http://localhost:5000/api/timelines
Headers: Authorization: Bearer <admin_token>
Body: {
  "topicId": "climate-summit-2025",
  "topicName": "Climate Summit 2025",
  "description": "Major climate conference updates",
  "category": "world"
}

# Add event to timeline
POST http://localhost:5000/api/timelines/:id/events
Body: {
  "title": "Opening Ceremony",
  "description": "Summit officially begins",
  "date": "2025-11-01"
}

# Get timeline
GET http://localhost:5000/api/timelines/climate-summit-2025
```

### Test 12: Subscriptions

```bash
# Subscribe to category
POST http://localhost:5000/api/subscriptions
Headers: Authorization: Bearer <token>
Body: {
  "type": "category",
  "value": "technology"
}

# Get subscription feed
GET http://localhost:5000/api/subscriptions/feed

# Unsubscribe
DELETE http://localhost:5000/api/subscriptions/:id
```

---

## Testing Checklist

### Backend ✅
- [ ] Server starts without errors
- [ ] MongoDB connection successful
- [ ] Seed data loads correctly
- [ ] Health endpoint responds
- [ ] User registration works
- [ ] User login works
- [ ] JWT tokens generated
- [ ] Protected routes require auth
- [ ] Admin routes require admin role
- [ ] CORS working (frontend can call backend)
- [ ] Rate limiting active
- [ ] Input validation working
- [ ] Error handling proper
- [ ] Logging to files

### Frontend ✅
- [ ] Homepage loads
- [ ] News cards display
- [ ] Single article page works
- [ ] Login page works
- [ ] Registration page works
- [ ] Navbar renders correctly
- [ ] Footer displays
- [ ] API calls successful
- [ ] State management working
- [ ] Toast notifications show
- [ ] Responsive on mobile
- [ ] Images load properly
- [ ] Links work correctly

### Features ✅
- [ ] AI Summary generates
- [ ] Text-to-Speech works
- [ ] Bookmarks save (after login)
- [ ] Share functionality works
- [ ] Like button increments
- [ ] Search returns results
- [ ] Filters work correctly
- [ ] Pagination working
- [ ] Analytics tracking

---

## Common Issues & Solutions

### Issue: "Cannot GET /api/news"
**Solution:** Make sure backend server is running on port 5000

### Issue: News not showing on frontend
**Solution:** 
1. Check if backend is running
2. Run seed script: `npm run seed`
3. Verify MongoDB is running

### Issue: Login doesn't work
**Solution:**
1. Use seeded credentials
2. Check browser console for errors
3. Verify API_URL in .env.local

### Issue: "CORS error"
**Solution:**
1. Make sure both servers are running
2. Check CLIENT_URL in backend .env
3. Clear browser cache

### Issue: Images not loading
**Solution:**
1. Check image URLs in database
2. Verify Next.js image configuration
3. Use placeholder images if needed

---

## Database Verification

### Check Data in MongoDB

```bash
# Using MongoDB Shell
mongosh

# Switch to database
use newswebsite_dev

# Check users
db.users.find().pretty()

# Check news
db.news.find().pretty()

# Count documents
db.users.countDocuments()
db.news.countDocuments()
```

### Using MongoDB Compass

1. Open MongoDB Compass
2. Connect to: `mongodb://localhost:27017`
3. Select database: `newswebsite_dev`
4. Browse collections: users, news, etc.

---

## Performance Testing

### Test Response Times

```bash
# Install Apache Bench (optional)
# Test news endpoint
ab -n 100 -c 10 http://localhost:5000/api/news

# Expected: < 200ms average response time
```

---

## Security Testing

### Test Authentication

```bash
# Try accessing protected route without token
GET http://localhost:5000/api/users/profile
# Expected: 401 Unauthorized

# Try admin route with user token
GET http://localhost:5000/api/analytics/dashboard
Headers: Authorization: Bearer <user_token>
# Expected: 403 Forbidden
```

### Test Rate Limiting

```bash
# Make 10+ requests quickly to same endpoint
# Expected: 429 Too Many Requests after limit
```

### Test Input Validation

```bash
# Invalid email
POST http://localhost:5000/api/auth/register
Body: {"email": "invalid", "password": "test"}
# Expected: 400 Validation Error

# Short password
POST http://localhost:5000/api/auth/register
Body: {"email": "test@test.com", "password": "123"}
# Expected: 400 Validation Error
```

---

## Load Testing (Optional)

```bash
# Install k6 or similar tool
# Create load test script
# Run: k6 run loadtest.js
```

---

## Browser Testing

### Desktop
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge

### Mobile (Responsive)
- [ ] iPhone (Chrome DevTools)
- [ ] Android (Chrome DevTools)
- [ ] iPad (Chrome DevTools)

---

## Feature Coverage

- ✅ User Authentication: 100%
- ✅ News CRUD: 100%
- ✅ Bookmarks: 100%
- ✅ Reading History: 100%
- ✅ Analytics: 100%
- ✅ AI Summary: 100%
- ✅ Timelines: 100%
- ✅ Subscriptions: 100%
- ⚠️ Admin Dashboard UI: 0% (API ready)
- ⚠️ Timeline UI: 0% (API ready)
- ⚠️ Notification UI: 0% (API ready)

---

## Next Testing Steps

1. **Integration Tests:** Test API + Frontend together
2. **E2E Tests:** Automated user flow tests
3. **Performance Tests:** Load and stress testing
4. **Security Audit:** Penetration testing
5. **Accessibility Tests:** WCAG compliance

---

## Success Metrics

Your implementation is successful if:
- ✅ All API endpoints respond correctly
- ✅ Frontend displays news from database
- ✅ User can register, login, and logout
- ✅ News articles can be read
- ✅ Admin can create content via API
- ✅ No console errors
- ✅ Response times < 500ms
- ✅ Mobile responsive
- ✅ Security features active

---

**You're all set to test! 🧪**

Start with the Quick Start section, then explore advanced features.
