# Quick Frontend Integration Cheatsheet

## 🔧 Setup

### Install axios if not already installed:
```bash
cd client
npm install axios
```

### Create API instance (optional but recommended):
Create `client/lib/api.ts`:
```typescript
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

export default api;
```

## 🎯 Common Patterns

### Pattern 1: Fetch List Data
```typescript
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

const { data, isLoading, error } = useQuery({
  queryKey: ['categories'],
  queryFn: async () => {
    const response = await api.get('/categories');
    return response.data.data.categories;
  },
});
```

### Pattern 2: Create Item
```typescript
import { useMutation, useQueryClient } from '@tantml:invoke>
import api from '@/lib/api';

const queryClient = useQueryClient();

const createMutation = useMutation({
  mutationFn: async (newItem) => {
    const response = await api.post('/categories', newItem);
    return response.data;
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['categories'] });
    toast.success('Created successfully!');
  },
  onError: (error: any) => {
    toast.error(error.response?.data?.message || 'Failed to create');
  },
});

// Usage
createMutation.mutate({ name: 'New Category' });
```

### Pattern 3: Update Item
```typescript
const updateMutation = useMutation({
  mutationFn: async ({ id, data }) => {
    const response = await api.put(`/categories/${id}`, data);
    return response.data;
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['categories'] });
    toast.success('Updated successfully!');
  },
});

// Usage
updateMutation.mutate({ id: '123', data: { name: 'Updated Name' } });
```

### Pattern 4: Delete Item
```typescript
const deleteMutation = useMutation({
  mutationFn: async (id: string) => {
    await api.delete(`/categories/${id}`);
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['categories'] });
    toast.success('Deleted successfully!');
  },
});

// Usage with confirmation
const handleDelete = async (id: string) => {
  const confirmed = await confirm({
    title: 'Confirm Delete',
    description: 'Are you sure?',
    variant: 'destructive',
  });
  
  if (confirmed) {
    deleteMutation.mutate(id);
  }
};
```

## 📝 Page-by-Page Integration

### Categories Page (`app/admin/categories/page.tsx`)

**Replace this:**
```typescript
const [categories, setCategories] = useState([...hardcoded data...]);
```

**With this:**
```typescript
const { data, isLoading } = useQuery({
  queryKey: ['admin-categories'],
  queryFn: async () => {
    const response = await api.get('/categories');
    return response.data.data.categories;
  },
});

const categories = data || [];
```

**Replace handlers:**
```typescript
// CREATE
const createMutation = useMutation({
  mutationFn: async (name: string) => {
    return await api.post('/categories', { name });
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    toast.success('Category created!');
    setNewCategory('');
  },
});

const handleAdd = () => {
  if (!newCategory.trim()) return;
  createMutation.mutate(newCategory);
};

// UPDATE
const updateMutation = useMutation({
  mutationFn: async ({ id, name }) => {
    return await api.put(`/categories/${id}`, { name });
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    toast.success('Category updated!');
    setEditingId(null);
  },
});

const handleSave = (id: string) => {
  if (!editValue.trim()) return;
  updateMutation.mutate({ id, name: editValue });
};

// DELETE
const deleteMutation = useMutation({
  mutationFn: async (id: string) => {
    await api.delete(`/categories/${id}`);
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    toast.success('Category deleted!');
  },
});
```

**Update TypeScript interface:**
```typescript
interface Category {
  _id: string;        // Changed from id: number
  name: string;
  slug: string;
  articleCount: number; // Changed from count
  description?: string;
  isActive: boolean;
}
```

**Update JSX:**
```typescript
// Change id to _id in map
categories.map((cat) => (
  <div key={cat._id}>  {/* Changed from cat.id */}
    {cat.name} ({cat.articleCount} articles)  {/* Changed from cat.count */}
    <Button onClick={() => handleEdit(cat._id, cat.name)}>Edit</Button>
    <Button onClick={() => handleDelete(cat._id, cat.name)}>Delete</Button>
  </div>
))
```

### Tags Page (`app/admin/tags/page.tsx`)

Same pattern as categories, just change endpoints:
```typescript
// Fetch
useQuery({
  queryKey: ['admin-tags'],
  queryFn: async () => {
    const response = await api.get('/tags');
    return response.data.data.tags;
  },
});

// Create
mutationFn: async (name: string) => {
  return await api.post('/tags', { name });
}

// Update
mutationFn: async ({ id, name }) => {
  return await api.put(`/tags/${id}`, { name });
}

// Delete
mutationFn: async (id: string) => {
  await api.delete(`/tags/${id}`);
}
```

**TypeScript interface:**
```typescript
interface Tag {
  _id: string;
  name: string;
  slug: string;
  usageCount: number;  // Changed from count
  isActive: boolean;
}
```

### Logs Page (`app/admin/logs/page.tsx`)

**Replace MOCK_LOGS:**
```typescript
const [typeFilter, setTypeFilter] = useState<string>('');

const { data, isLoading } = useQuery({
  queryKey: ['admin-logs', typeFilter],
  queryFn: async () => {
    const response = await api.get('/logs', {
      params: { type: typeFilter || undefined, limit: 100 },
    });
    return response.data.data.logs;
  },
});

const logs = data || [];
```

**TypeScript interface:**
```typescript
interface SystemLog {
  _id: string;
  type: 'error' | 'warning' | 'info' | 'success';
  message: string;
  details?: any;
  createdAt: string;  // ISO date string
  ipAddress?: string;
  userAgent?: string;
}
```

**Export with real data:**
```typescript
const handleExport = async (format: string) => {
  try {
    const response = await api.get('/logs', {
      params: { type: typeFilter || undefined, limit: 1000 },
    });
    
    const logs = response.data.data.logs;
    
    if (format === 'json') {
      const dataStr = JSON.stringify(logs, null, 2);
      downloadFile(dataStr, 'application/json', 'logs.json');
    } else {
      // CSV conversion
      const csv = convertToCSV(logs);
      downloadFile(csv, 'text/csv', 'logs.csv');
    }
    
    toast.success('Exported successfully!');
  } catch (error) {
    toast.error('Export failed');
  }
};

const downloadFile = (data: string, mimeType: string, filename: string) => {
  const blob = new Blob([data], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
```

### SEO Settings Page (`app/admin/seo/page.tsx`)

**Fetch settings:**
```typescript
const { data, isLoading } = useQuery({
  queryKey: ['settings-seo'],
  queryFn: async () => {
    const response = await api.get('/settings', {
      params: { category: 'seo' },
    });
    return response.data.data.settings;
  },
});

// Set initial form data when data loads
useEffect(() => {
  if (data) {
    setSeo(data);
  }
}, [data]);
```

**Save settings:**
```typescript
const saveMutation = useMutation({
  mutationFn: async (settings: any) => {
    return await api.post('/settings/bulk', {
      settings,
      category: 'seo',
    });
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['settings-seo'] });
    toast.success('SEO settings saved!');
  },
});

const handleSave = () => {
  saveMutation.mutate(seo);
};
```

### Notifications Settings Page (`app/admin/notifications/page.tsx`)

Same pattern as SEO, just change category:
```typescript
queryFn: async () => {
  const response = await api.get('/settings', {
    params: { category: 'notifications' },
  });
  return response.data.data.settings;
}

mutationFn: async (settings: any) => {
  return await api.post('/settings/bulk', {
    settings,
    category: 'notifications',
  });
}
```

### Featured Articles Page (`app/admin/featured/page.tsx`)

**Fetch articles:**
```typescript
const { data, isLoading } = useQuery({
  queryKey: ['featured-articles'],
  queryFn: async () => {
    const response = await api.get('/admin/articles/featured');
    return response.data.data.articles;
  },
});

const articles = data || [];
```

**Toggle featured:**
```typescript
const toggleMutation = useMutation({
  mutationFn: async (id: string) => {
    return await api.patch(`/admin/articles/${id}/featured`);
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['featured-articles'] });
    toast.success('Featured status updated!');
  },
});

const toggleFeatured = async (id: string, currentStatus: boolean) => {
  const confirmed = await confirm({
    title: `${currentStatus ? 'Remove from' : 'Add to'} Featured`,
    description: 'Are you sure?',
  });

  if (confirmed) {
    toggleMutation.mutate(id);
  }
};
```

**TypeScript interface:**
```typescript
interface Article {
  _id: string;
  title: Map<string, string> | string;  // Can be multi-language
  slug: string;
  isFeatured: boolean;
  views: number;
  createdAt: string;
}
```

### Timelines Page (`app/admin/timelines/page.tsx`)

**Fetch:**
```typescript
const { data, isLoading } = useQuery({
  queryKey: ['admin-timelines'],
  queryFn: async () => {
    const response = await api.get('/admin/timelines');
    return response.data.data.timelines;
  },
});
```

**Create (in new page):**
```typescript
const createMutation = useMutation({
  mutationFn: async (timelineData) => {
    return await api.post('/admin/timelines', timelineData);
  },
  onSuccess: () => {
    toast.success('Timeline created!');
    router.push('/admin/timelines');
  },
});

const handleSubmit = () => {
  createMutation.mutate(formData);
};
```

**Delete:**
```typescript
const deleteMutation = useMutation({
  mutationFn: async (id: string) => {
    await api.delete(`/admin/timelines/${id}`);
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['admin-timelines'] });
    toast.success('Timeline deleted!');
  },
});
```

### Traffic Analytics Page (`app/admin/analytics/traffic/page.tsx`)

**Fetch:**
```typescript
const [timeRange, setTimeRange] = useState('7d');

const { data, isLoading } = useQuery({
  queryKey: ['traffic-analytics', timeRange],
  queryFn: async () => {
    const response = await api.get('/traffic/traffic', {
      params: { range: timeRange },
    });
    return response.data.data;
  },
});

const trafficData = data || {
  totalVisits: 0,
  uniqueVisitors: 0,
  pageViews: 0,
  bounceRate: '0%',
  avgSessionDuration: '0m 0s',
  topPages: [],
  topSources: [],
};
```

**Export:**
```typescript
const exportData = async (format: string) => {
  try {
    if (format === 'json' || format === 'csv') {
      const response = await api.get('/traffic/export', {
        params: { format },
        responseType: format === 'csv' ? 'blob' : 'json',
      });

      if (format === 'csv') {
        const blob = new Blob([response.data], { type: 'text/csv' });
        downloadBlob(blob, 'analytics.csv');
      } else {
        const dataStr = JSON.stringify(response.data, null, 2);
        downloadFile(dataStr, 'application/json', 'analytics.json');
      }
    }
    
    toast.success(`Exported as ${format.toUpperCase()}!`);
  } catch (error) {
    toast.error('Export failed');
  }
};
```

## ⚡ Pro Tips

1. **Always use useQueryClient for cache invalidation**
```typescript
const queryClient = useQueryClient();
// In mutation onSuccess
queryClient.invalidateQueries({ queryKey: ['your-key'] });
```

2. **Handle loading states**
```typescript
if (isLoading) {
  return <div>Loading...</div>;
}

if (error) {
  return <div>Error: {error.message}</div>;
}
```

3. **Use optimistic updates for better UX** (advanced)
```typescript
onMutate: async (newItem) => {
  await queryClient.cancelQueries({ queryKey: ['items'] });
  const previousItems = queryClient.getQueryData(['items']);
  
  queryClient.setQueryData(['items'], (old) => [...old, newItem]);
  
  return { previousItems };
},
onError: (err, newItem, context) => {
  queryClient.setQueryData(['items'], context.previousItems);
},
```

4. **Centralize error handling**
```typescript
const handleMutationError = (error: any) => {
  const message = error.response?.data?.message || 
                  error.message || 
                  'An error occurred';
  toast.error(message);
};

// Use in all mutations
onError: handleMutationError
```

5. **Create custom hooks for reusability**
```typescript
// hooks/useCategories.ts
export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await api.get('/categories');
      return response.data.data.categories;
    },
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (name: string) => {
      return await api.post('/categories', { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Category created!');
    },
  });
}
```

## 🐛 Common Issues

### Issue: "Cannot read property 'data' of undefined"
**Solution:** Always use optional chaining and defaults
```typescript
const categories = data?.categories || [];
```

### Issue: "401 Unauthorized"
**Solution:** Ensure withCredentials is set
```typescript
axios.get(url, { withCredentials: true })
```

### Issue: "CORS error"
**Solution:** Check server CORS configuration allows credentials
```javascript
// server/src/app.js
cors({
  origin: 'http://localhost:3000',
  credentials: true,
})
```

### Issue: "Query doesn't update after mutation"
**Solution:** Invalidate the query cache
```typescript
queryClient.invalidateQueries({ queryKey: ['your-key'] });
```

## ✅ Testing Checklist

- [ ] Loading states display correctly
- [ ] Error messages show user-friendly text
- [ ] Success toasts appear after operations
- [ ] Confirm dialogs work before deletions
- [ ] Data refreshes after mutations
- [ ] Pagination works (if implemented)
- [ ] Filters work correctly
- [ ] Export downloads files properly
- [ ] Forms validate input
- [ ] No console errors

Done! 🎉
