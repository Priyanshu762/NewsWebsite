# 🚀 Deployment Guide - NewsHub Platform

## Overview

This guide covers deploying NewsHub to production environments.

## Architecture

```
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│   Vercel    │─────▶│   Render    │─────▶│   MongoDB   │
│  (Frontend) │      │  (Backend)  │      │    Atlas    │
└─────────────┘      └─────────────┘      └─────────────┘
     Next.js           Express.js           Cloud DB
```

## Prerequisites

- [ ] GitHub account
- [ ] Vercel account (free tier available)
- [ ] Render account or AWS account
- [ ] MongoDB Atlas account (free tier available)

---

## Part 1: Database Setup (MongoDB Atlas)

### 1. Create MongoDB Atlas Account

1. Visit https://www.mongodb.com/cloud/atlas/register
2. Sign up with email or Google
3. Create a new project: "NewsHub Production"

### 2. Create Database Cluster

1. Click "Build a Database"
2. Select "FREE" Shared Cluster (M0)
3. Choose cloud provider: **AWS**
4. Region: Select closest to your users
5. Cluster Name: `newswebsite-prod`
6. Click "Create Cluster"

### 3. Configure Database Access

**Create Database User:**
1. Go to "Database Access"
2. Click "Add New Database User"
3. Username: `newswebsite_admin`
4. Password: Generate secure password (save it!)
5. Database User Privileges: "Atlas Admin"
6. Click "Add User"

**Configure Network Access:**
1. Go to "Network Access"
2. Click "Add IP Address"
3. For testing: "Allow Access from Anywhere" (0.0.0.0/0)
4. For production: Add specific IPs from Render/EC2
5. Click "Confirm"

### 4. Get Connection String

1. Go to "Database" → "Connect"
2. Choose "Connect your application"
3. Driver: Node.js
4. Copy connection string:
   ```
   mongodb+srv://newswebsite_admin:<password>@newswebsite-prod.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. Replace `<password>` with your database user password
6. Add database name: `.../newswebsite?retryWrites=true`

Save this connection string - you'll need it!

---

## Part 2: Backend Deployment (Render)

### Option A: Deploy to Render (Recommended for beginners)

#### 1. Prepare Backend

1. Commit all changes to Git:
```bash
cd D:\NewsWebsite
git add .
git commit -m "Prepare for deployment"
```

2. Push to GitHub:
```bash
git remote add origin https://github.com/yourusername/newswebsite.git
git branch -M main
git push -u origin main
```

#### 2. Create Render Account

1. Visit https://render.com
2. Sign up with GitHub
3. Authorize Render to access your repositories

#### 3. Create Web Service

1. Click "New +" → "Web Service"
2. Connect your GitHub repository
3. Configure:
   - **Name:** `newswebsite-api`
   - **Region:** Choose closest to users
   - **Branch:** `main`
   - **Root Directory:** `server`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free

#### 4. Set Environment Variables

Add these environment variables in Render dashboard:

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://newswebsite_admin:YOUR_PASSWORD@newswebsite-prod.xxxxx.mongodb.net/newswebsite?retryWrites=true
JWT_SECRET=your-super-secret-production-jwt-key-min-32-characters-long
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secret-production-refresh-key-min-32-characters-long
JWT_REFRESH_EXPIRES_IN=7d
CLIENT_URL=https://your-frontend-domain.vercel.app
LOG_LEVEL=info
```

**Generate secure secrets:**
```bash
# In terminal, generate random secrets:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

#### 5. Deploy

1. Click "Create Web Service"
2. Wait for build (5-10 minutes)
3. Once deployed, note your backend URL:
   ```
   https://newswebsite-api.onrender.com
   ```

#### 6. Test Backend

Visit: `https://newswebsite-api.onrender.com/health`

Expected response:
```json
{
  "status": "success",
  "message": "Server is running",
  "timestamp": "2025-10-30T..."
}
```

### Option B: Deploy to AWS EC2 (Advanced)

See [AWS_DEPLOYMENT.md](./AWS_DEPLOYMENT.md) for detailed EC2 instructions.

---

## Part 3: Frontend Deployment (Vercel)

### 1. Prepare Frontend

Update `client/.env.production`:

```env
NEXT_PUBLIC_API_URL=https://newswebsite-api.onrender.com/api
NEXT_PUBLIC_SOCKET_URL=https://newswebsite-api.onrender.com
```

Commit changes:
```bash
git add client/.env.production
git commit -m "Update production API URL"
git push origin main
```

### 2. Deploy to Vercel

#### Option 1: Using Vercel CLI

```bash
# Install Vercel CLI globally
npm install -g vercel

# Navigate to client directory
cd D:\NewsWebsite\client

# Login to Vercel
vercel login

# Deploy
vercel

# Follow prompts:
# - Set up and deploy? Y
# - Which scope? Your account
# - Link to existing project? N
# - Project name: newswebsite
# - Directory: ./
# - Override settings? N

# Deploy to production
vercel --prod
```

#### Option 2: Using Vercel Dashboard

1. Visit https://vercel.com
2. Sign up/Login with GitHub
3. Click "Add New" → "Project"
4. Import `newswebsite` repository
5. Configure:
   - **Framework Preset:** Next.js
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `.next`
   - **Install Command:** `npm install`

6. **Environment Variables:**
   ```
   NEXT_PUBLIC_API_URL=https://newswebsite-api.onrender.com/api
   NEXT_PUBLIC_SOCKET_URL=https://newswebsite-api.onrender.com
   ```

7. Click "Deploy"

8. Wait for deployment (2-5 minutes)

9. Your site will be live at:
   ```
   https://newswebsite.vercel.app
   ```

### 3. Configure Custom Domain (Optional)

1. In Vercel dashboard, go to Settings → Domains
2. Add your custom domain (e.g., `newshub.com`)
3. Follow DNS configuration instructions
4. Update `CLIENT_URL` in Render backend environment

---

## Part 4: Post-Deployment Configuration

### 1. Update Backend CORS

In Render dashboard, update `CLIENT_URL` environment variable to your Vercel URL:

```env
CLIENT_URL=https://newswebsite.vercel.app
```

### 2. Test the Application

1. **Frontend:** Visit your Vercel URL
2. **Backend API:** Visit `https://newswebsite-api.onrender.com/health`
3. **Database:** Check MongoDB Atlas for connections

### 3. Create Admin User

```bash
curl -X POST https://newswebsite-api.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin",
    "email": "admin@yoursite.com",
    "password": "SecurePassword123!",
    "role": "admin"
  }'
```

### 4. Create Sample Content

Use Postman or the admin dashboard to create initial news articles.

---

## Part 5: Monitoring & Maintenance

### Render Monitoring

- View logs: Render Dashboard → Logs
- Check metrics: Dashboard → Metrics
- Set up alerts: Dashboard → Settings → Notifications

### Vercel Monitoring

- Analytics: Vercel Dashboard → Analytics
- Deployment logs: Dashboard → Deployments
- Real-time errors: Dashboard → Error tracking

### MongoDB Atlas Monitoring

- Cluster metrics: Atlas Dashboard → Metrics
- Query performance: Atlas → Performance Advisor
- Alerts: Atlas → Alerts

### Set Up Error Tracking (Optional)

**Add Sentry for error tracking:**

Backend:
```bash
npm install @sentry/node
```

Frontend:
```bash
npm install @sentry/nextjs
```

---

## Part 6: SSL & Security

### HTTPS

Both Vercel and Render provide automatic HTTPS:
- Vercel: Automatic SSL via Let's Encrypt
- Render: Automatic SSL certificates

### Security Headers

Already configured in backend:
- Helmet.js for security headers
- CORS protection
- Rate limiting
- Input sanitization

### Additional Security

1. **Enable 2FA** on all platforms (GitHub, Vercel, Render, Atlas)
2. **Rotate secrets** every 90 days
3. **Monitor logs** for suspicious activity
4. **Keep dependencies updated**

---

## Part 7: Scaling

### When to Scale

Monitor these metrics:
- Response time > 1 second
- CPU usage > 80%
- Memory usage > 80%
- Request rate increasing

### Scaling Options

**Render:**
- Upgrade to paid plan ($7/month+)
- Enable autoscaling
- Add more instances

**MongoDB Atlas:**
- Upgrade to M10+ cluster
- Enable automatic scaling
- Add read replicas

**Vercel:**
- Automatically scales
- Pro plan for advanced features

---

## Part 8: Backup Strategy

### Database Backups (MongoDB Atlas)

1. Go to Atlas Dashboard
2. Cluster → Backup
3. Enable "Continuous Cloud Backup"
4. Set retention policy (7 days recommended)

### Code Backups

- GitHub repository (already backed up)
- Regular commits
- Use Git tags for releases

### Environment Variables Backup

Store securely in:
- Password manager (1Password, Bitwarden)
- Encrypted file
- Never commit to Git!

---

## Troubleshooting

### Issue: 504 Gateway Timeout

**Cause:** Backend server not responding
**Solution:**
1. Check Render logs
2. Verify MongoDB connection
3. Restart service in Render dashboard

### Issue: CORS Error

**Cause:** Frontend URL not in backend CORS whitelist
**Solution:**
1. Update `CLIENT_URL` in Render environment variables
2. Redeploy backend

### Issue: Database Connection Failed

**Cause:** Wrong connection string or IP not whitelisted
**Solution:**
1. Verify connection string in environment variables
2. Check Network Access in MongoDB Atlas
3. Add Render IPs to whitelist

---

## Cost Estimate

### Free Tier (Testing)

- MongoDB Atlas: M0 (Free) - 512MB storage
- Render: Free tier - 750 hours/month
- Vercel: Hobby (Free) - Unlimited sites
- **Total: $0/month**

### Production (Recommended)

- MongoDB Atlas: M10 ($57/month)
- Render: Starter ($7/month)
- Vercel: Pro ($20/month)
- **Total: $84/month**

---

## CI/CD Pipeline (Optional)

### Automatic Deployments

Both Vercel and Render support automatic deployments:

1. **Vercel:** Auto-deploys on push to main branch
2. **Render:** Auto-deploys on push to main branch

### GitHub Actions (Advanced)

Create `.github/workflows/deploy.yml` for custom CI/CD.

---

## Success Checklist

- [ ] MongoDB Atlas cluster created and accessible
- [ ] Backend deployed to Render and health check passes
- [ ] Frontend deployed to Vercel and loads correctly
- [ ] Admin user created successfully
- [ ] Sample news article created and visible
- [ ] Authentication works (login/register)
- [ ] API requests successful from frontend to backend
- [ ] HTTPS working on both frontend and backend
- [ ] Environment variables secured
- [ ] Monitoring enabled
- [ ] Backups configured

---

**Congratulations! Your NewsHub platform is now live! 🎉**

Share your deployment URL and start publishing news!
