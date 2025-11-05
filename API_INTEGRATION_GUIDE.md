# API Integration Guide for Admin Frontend

## Overview
All hardcoded data has been replaced with production-ready MongoDB schemas, controllers, and API routes.

## Created Backend Components

### MongoDB Schemas
1. **Category.js** - Article categories management
2. **Tag.js** - Article tags management
3. **SystemLog.js** - System logs with auto-deletion after 90 days
4. **Settings.js** - Application settings (SEO, notifications, general)
5. **TrafficAnalytics.js** - Traffic analytics data

### Controllers
1. **categoryController.js** - CRUD operations for categories
2. **tagController.js** - CRUD operations for tags
3. **logController.js** - System logs management
4. **settingsController.js** - Application settings management
5. **trafficController.js** - Traffic analytics operations

### Routes
1. **/api/categories** - Category management
2. **/api/tags** - Tag management
3. **/api/logs** - System logs
4. **/api/settings** - Application settings
5. **/api/traffic** - Traffic analytics
6. **/api/admin** - Updated with featured & timeline endpoints

## API Endpoints

### Categories API
```
GET    /api/categories           - Get all categories (Public)
GET    /api/categories/:slug     - Get category by slug (Public)
GET    /api/categories/:id/count - Get article count (Public)
POST   /api/categories           - Create category (Admin)
PUT    /api/categories/:id       - Update category (Admin)
DELETE /api/categories/:id       - Delete category (Admin)
```

### Tags API
```
GET    /api/tags              - Get all tags (Public)
GET    /api/tags/:slug        - Get tag by slug (Public)
POST   /api/tags              - Create tag (Admin)
PUT    /api/tags/:id          - Update tag (Admin)
DELETE /api/tags/:id          - Delete tag (Admin)
POST   /api/tags/:id/increment - Increment usage count (Private)
```

### Logs API
```
GET    /api/logs              - Get all logs with pagination (Admin)
GET    /api/logs/stats        - Get log statistics (Admin)
GET    /api/logs/:id          - Get log by ID (Admin)
POST   /api/logs              - Create log (Private)
DELETE /api/logs/cleanup      - Delete old logs (Admin)
```

### Settings API
```
GET    /api/settings                - Get all settings (Admin)
GET    /api/settings/seo            - Get SEO settings (Public)
GET    /api/settings/notifications  - Get notification settings (Admin)
GET    /api/settings/:key           - Get setting by key (Public)
PUT    /api/settings/:key           - Update/create setting (Admin)
POST   /api/settings/bulk           - Bulk update settings (Admin)
DELETE /api/settings/:key           - Delete setting (Admin)
```

### Traffic Analytics API
```
GET  /api/traffic/traffic   - Get traffic analytics (Admin)
GET  /api/traffic/articles  - Get article performance (Admin)
GET  /api/traffic/export    - Export analytics data (Admin)
POST /api/traffic/pageview  - Record page view (Public)
```

### Admin API (Updated)
```
PATCH  /api/admin/articles/:id/featured - Toggle featured status
GET    /api/admin/articles/featured     - Get all articles with featured status
GET    /api/admin/timelines             - Get all timelines
POST   /api/admin/timelines             - Create timeline
PUT    /api/admin/timelines/:id         - Update timeline
DELETE /api/admin/timelines/:id         - Delete timeline
```

## Frontend Integration Examples

### 1. Categories Page Integration
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Fetch categories
const { data, isLoading } = useQuery({
  queryKey: ['admin-categories'],
  queryFn: async () => {
    const response = await axios.get(`${API_URL}/categories`, {
      withCredentials: true,
    });
    return response.data.data.categories;
  },
});

// Create category
const createMutation = useMutation({
  mutationFn: async (name: string) => {
    const response = await axios.post(
      `${API_URL}/categories`,
      { name },
      { withCredentials: true }
    );
    return response.data;
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    toast.success('Category created!');
  },
});

// Update category
const updateMutation = useMutation({
  mutationFn: async ({ id, name }: { id: string; name: string }) => {
    const response = await axios.put(
      `${API_URL}/categories/${id}`,
      { name },
      { withCredentials: true }
    );
    return response.data;
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    toast.success('Category updated!');
  },
});

// Delete category
const deleteMutation = useMutation({
  mutationFn: async (id: string) => {
    await axios.delete(`${API_URL}/categories/${id}`, {
      withCredentials: true,
    });
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    toast.success('Category deleted!');
  },
});
```

### 2. Tags Page Integration
```typescript
// Similar pattern to categories
const { data } = useQuery({
  queryKey: ['admin-tags'],
  queryFn: async () => {
    const response = await axios.get(`${API_URL}/tags`, { withCredentials: true });
    return response.data.data.tags;
  },
});
```

### 3. Logs Page Integration
```typescript
const { data } = useQuery({
  queryKey: ['admin-logs', { type, page }],
  queryFn: async () => {
    const response = await axios.get(`${API_URL}/logs`, {
      params: { type, page, limit: 50 },
      withCredentials: true,
    });
    return response.data.data.logs;
  },
});
```

### 4. Settings Page Integration
```typescript
// Get settings
const { data: seoSettings } = useQuery({
  queryKey: ['settings-seo'],
  queryFn: async () => {
    const response = await axios.get(`${API_URL}/settings?category=seo`, {
      withCredentials: true,
    });
    return response.data.data.settings;
  },
});

// Bulk update settings
const updateMutation = useMutation({
  mutationFn: async (settings: Record<string, any>) => {
    const response = await axios.post(
      `${API_URL}/settings/bulk`,
      { settings, category: 'seo' },
      { withCredentials: true }
    );
    return response.data;
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['settings-seo'] });
    toast.success('Settings saved!');
  },
});
```

### 5. Traffic Analytics Integration
```typescript
const { data } = useQuery({
  queryKey: ['traffic-analytics', range],
  queryFn: async () => {
    const response = await axios.get(`${API_URL}/traffic/traffic`, {
      params: { range },
      withCredentials: true,
    });
    return response.data.data;
  },
});

// Export data
const exportData = async (format: string) => {
  const response = await axios.get(`${API_URL}/traffic/export`, {
    params: { format, startDate, endDate },
    withCredentials: true,
    responseType: format === 'csv' ? 'blob' : 'json',
  });

  if (format === 'csv') {
    const blob = new Blob([response.data], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `analytics-${Date.now()}.csv`;
    link.click();
  }
};
```

### 6. Featured Articles Integration
```typescript
// Get all articles with featured status
const { data } = useQuery({
  queryKey: ['featured-articles'],
  queryFn: async () => {
    const response = await axios.get(`${API_URL}/admin/articles/featured`, {
      withCredentials: true,
    });
    return response.data.data.articles;
  },
});

// Toggle featured status
const toggleMutation = useMutation({
  mutationFn: async (id: string) => {
    const response = await axios.patch(
      `${API_URL}/admin/articles/${id}/featured`,
      {},
      { withCredentials: true }
    );
    return response.data;
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['featured-articles'] });
    toast.success('Featured status updated!');
  },
});
```

### 7. Timelines Integration
```typescript
// Get all timelines
const { data } = useQuery({
  queryKey: ['admin-timelines'],
  queryFn: async () => {
    const response = await axios.get(`${API_URL}/admin/timelines`, {
      withCredentials: true,
    });
    return response.data.data.timelines;
  },
});

// Create timeline
const createMutation = useMutation({
  mutationFn: async (timelineData) => {
    const response = await axios.post(
      `${API_URL}/admin/timelines`,
      timelineData,
      { withCredentials: true }
    );
    return response.data;
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['admin-timelines'] });
    toast.success('Timeline created!');
    router.push('/admin/timelines');
  },
});
```

## Database Seeding

Run the following command to seed initial data:

```bash
cd server
node seedAdmin.js
```

This will create:
- 8 default categories (Technology, Business, Sports, etc.)
- 10 default tags (Breaking News, AI & ML, etc.)
- Default SEO settings
- Default notification settings

## Environment Variables

Make sure your `.env` files have:

```env
# Server (.env)
MONGO_URI=mongodb://localhost:27017/newswebsite
CLIENT_URL=http://localhost:3000
JWT_SECRET=your_jwt_secret_here
NODE_ENV=development

# Client (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## Next Steps for Frontend Updates

### Update each admin page to use real APIs:

1. **Categories Page** (`app/admin/categories/page.tsx`)
   - Replace useState with useQuery
   - Add useMutation for CRUD operations
   - Update TypeScript interfaces to match backend models

2. **Tags Page** (`app/admin/tags/page.tsx`)
   - Same pattern as categories
   - Use tag count from backend

3. **Logs Page** (`app/admin/logs/page.tsx`)
   - Fetch logs from `/api/logs`
   - Add pagination
   - Add filtering by type

4. **SEO Settings** (`app/admin/seo/page.tsx`)
   - Fetch from `/api/settings?category=seo`
   - Use bulk update endpoint

5. **Notifications** (`app/admin/notifications/page.tsx`)
   - Fetch from `/api/settings?category=notifications`
   - Use bulk update endpoint

6. **Featured Articles** (`app/admin/featured/page.tsx`)
   - Fetch from `/api/admin/articles/featured`
   - Use toggle endpoint

7. **Timelines** (`app/admin/timelines/page.tsx`)
   - Fetch from `/api/admin/timelines`
   - Implement delete functionality

8. **Traffic Analytics** (`app/admin/analytics/traffic/page.tsx`)
   - Fetch from `/api/traffic/traffic`
   - Implement real export functionality

## Testing

1. Start MongoDB:
```bash
mongod
```

2. Seed the database:
```bash
cd server
node seedAdmin.js
```

3. Start the server:
```bash
cd server
npm run dev
```

4. Start the client:
```bash
cd client
npm run dev
```

5. Test each endpoint using the admin dashboard

## Production Checklist

- [ ] All environment variables configured
- [ ] Database seeded with initial data
- [ ] CORS settings configured correctly
- [ ] Authentication middleware working
- [ ] Rate limiting enabled
- [ ] Error handling implemented
- [ ] Logging configured
- [ ] API documentation updated
- [ ] Frontend using real APIs (not mock data)
- [ ] TypeScript types match backend models
- [ ] Loading states implemented
- [ ] Error states handled
- [ ] Success notifications working
- [ ] Confirmation dialogs for destructive actions

## Notes

- All routes use proper authentication via `protect` and `restrictTo('admin')` middlewares
- SystemLogs auto-delete after 90 days (TTL index)
- Categories cannot be deleted if they have associated articles
- Tags are automatically removed from articles when deleted
- Settings use key-value pairs for flexibility
- Traffic analytics aggregate data daily
- All mutations invalidate React Query cache for real-time updates
