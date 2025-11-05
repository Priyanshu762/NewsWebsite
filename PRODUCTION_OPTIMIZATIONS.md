# 🚀 Production Optimizations

## Issue: API Called Every Second ❌

### **Problem**
The original code called the `/user/history/:id` API **every second** while reading an article. This is NOT production-friendly because:

❌ **Server Overload**: Thousands of unnecessary requests per user  
❌ **Database Stress**: Constant write operations  
❌ **Rate Limiting**: Users hit limits quickly  
❌ **High Costs**: More server resources = higher hosting bills  
❌ **Battery Drain**: Mobile devices drain faster  
❌ **Network Waste**: Unnecessary bandwidth usage  

### **Old Code (BAD)**
```tsx
useEffect(() => {
  const interval = setInterval(() => {
    setReadTime((prev) => prev + 1);
  }, 1000);

  return () => {
    clearInterval(interval);
    if (isAuthenticated && readTime > 10) {
      api.user.addToHistory(newsData._id, readTime); // ❌ Called every second!
    }
  };
}, [newsData, isAuthenticated, readTime]); // ❌ readTime dependency causes re-run every second
```

**Why it failed:**
- `readTime` in dependency array → effect re-runs every second
- Cleanup function runs on every re-render
- API call happens every second instead of on unmount

---

## Solution: useRef + Single API Call ✅

### **New Code (GOOD)**
```tsx
const readTimeRef = useRef(0);

// Track reading time (production-friendly: updates ref without causing re-renders)
useEffect(() => {
  if (!newsData) return;

  const interval = setInterval(() => {
    readTimeRef.current += 1; // ✅ Updates ref, no re-render
  }, 1000);

  return () => {
    clearInterval(interval);
  };
}, [newsData]); // ✅ Only depends on newsData

// Save reading history on unmount ONLY
useEffect(() => {
  if (!newsData || !isAuthenticated) return;

  return () => {
    const finalReadTime = readTimeRef.current;
    if (finalReadTime > 10) {
      // ✅ Single API call when user leaves page
      api.user.addToHistory(newsData._id, finalReadTime);
      api.analytics.track({
        newsId: newsData._id,
        event: 'read',
        readTime: finalReadTime,
      });
    }
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [newsData?._id, isAuthenticated]); // ✅ No readTime dependency
```

### **Why it works:**
✅ **useRef**: Updates without causing re-renders  
✅ **Separate Effects**: Timer logic isolated from API logic  
✅ **Single API Call**: Only fires when user leaves page  
✅ **Proper Dependencies**: No infinite loops  
✅ **10-second minimum**: Filters out accidental clicks  

---

## Performance Comparison

### Before (BAD)
- **User reads for 5 minutes (300 seconds)**
- **API calls made**: 300 requests
- **Database writes**: 300 writes
- **Server load**: Very high

### After (GOOD)
- **User reads for 5 minutes (300 seconds)**
- **API calls made**: 1 request (on unmount)
- **Database writes**: 1 write
- **Server load**: Minimal

### **Result: 99.7% reduction in API calls!** 🎉

---

## Other Production Best Practices

### 1. **Debounce Search Inputs**
```tsx
// BAD: API call on every keystroke
onChange={(e) => api.search(e.target.value)}

// GOOD: Wait for user to stop typing
const debouncedSearch = useDebouncedCallback((query) => {
  api.search(query);
}, 500);
```

### 2. **Batch Analytics Events**
```tsx
// BAD: Send analytics immediately
onClick={() => api.analytics.track('click')}

// GOOD: Batch events and send every 30 seconds
const eventQueue = useRef([]);
const sendBatch = () => {
  if (eventQueue.current.length > 0) {
    api.analytics.trackBatch(eventQueue.current);
    eventQueue.current = [];
  }
};
```

### 3. **Use React Query Caching**
```tsx
// GOOD: Automatically caches and deduplicates requests
const { data } = useQuery({
  queryKey: ['news', slug],
  queryFn: () => api.news.getBySlug(slug),
  staleTime: 5 * 60 * 1000, // Cache for 5 minutes
});
```

### 4. **Pagination Instead of Infinite Scroll**
```tsx
// BAD: Load all 10,000 news articles
const { data } = useQuery(['news'], () => api.news.getAll());

// GOOD: Load 20 at a time
const { data } = useQuery(
  ['news', page], 
  () => api.news.getAll({ page, limit: 20 })
);
```

### 5. **Lazy Load Images**
```tsx
// GOOD: Next.js optimizes images automatically
<Image
  src={newsData.imageUrl}
  alt={title}
  width={1200}
  height={630}
  loading="lazy" // Loads only when visible
/>
```

---

## Backend Rate Limiting

Already implemented in `server/src/middlewares/rateLimiter.js`:

```javascript
// General API: 100 requests per 15 minutes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});

// Auth routes: 5 requests per 15 minutes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
});
```

This protects against:
- DDoS attacks
- Abuse/spam
- Accidental infinite loops
- Excessive API usage

---

## Monitoring Recommendations

### Track These Metrics:
1. **API Response Times**: Should be < 200ms average
2. **Database Query Times**: Should be < 50ms average
3. **Error Rates**: Should be < 1%
4. **Rate Limit Hits**: Should be rare for normal users
5. **Cache Hit Ratio**: Should be > 80%

### Tools:
- **Backend**: Winston logs → CloudWatch/LogDNA
- **Frontend**: Vercel Analytics
- **Database**: MongoDB Atlas monitoring
- **APM**: New Relic / DataDog (optional)

---

## Deployment Checklist

Before going to production:

- [x] ✅ Remove express-mongo-sanitize (Express 5 incompatible)
- [x] ✅ Fix duplicate mongoose indexes
- [x] ✅ Centralize config with config.js
- [x] ✅ Fix API polling issues (useRef approach)
- [ ] ⚠️ Set production environment variables
- [ ] ⚠️ Enable CORS only for your domain
- [ ] ⚠️ Add MongoDB indexes in production
- [ ] ⚠️ Set up SSL certificates
- [ ] ⚠️ Configure CDN for images
- [ ] ⚠️ Enable compression middleware
- [ ] ⚠️ Set up monitoring/alerts
- [ ] ⚠️ Add error tracking (Sentry)

---

## Summary

✅ **Fixed**: API called every second → API called once on page exit  
✅ **Result**: 99.7% reduction in server load  
✅ **Method**: useRef + separate useEffect hooks  
✅ **Production-Ready**: Scalable, efficient, and cost-effective  

**Your NewsHub platform is now optimized for production deployment!** 🚀
