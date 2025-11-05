# Confirmation Dialog System

This project uses a consistent, reusable confirmation dialog system throughout the application.

## Components

### 1. `AlertDialog` Component
Low-level alert dialog components in `components/ui/alert-dialog.tsx`.

### 2. `useConfirm` Hook
High-level hook for easy confirmation dialogs in `lib/hooks/useConfirm.tsx`.

## Usage

### Basic Usage

```tsx
import { useConfirm } from '@/lib/hooks/useConfirm';

function MyComponent() {
  const confirm = useConfirm();

  const handleDelete = async () => {
    const confirmed = await confirm({
      title: 'Delete Item',
      description: 'Are you sure you want to delete this item?',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'destructive',
    });

    if (!confirmed) return;

    // Proceed with deletion
    await deleteItem();
  };

  return <button onClick={handleDelete}>Delete</button>;
}
```

### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `title` | string | "Are you sure?" | Dialog title |
| `description` | string | "This action cannot be undone." | Dialog description |
| `confirmText` | string | "Continue" | Confirm button text |
| `cancelText` | string | "Cancel" | Cancel button text |
| `variant` | 'default' \| 'destructive' | 'default' | Button variant |

### Examples

#### 1. Delete Confirmation (Destructive)
```tsx
const confirmed = await confirm({
  title: 'Delete Article',
  description: 'Are you sure you want to delete this article? This action cannot be undone.',
  confirmText: 'Delete',
  cancelText: 'Cancel',
  variant: 'destructive',
});
```

#### 2. Role Change Confirmation (Default)
```tsx
const confirmed = await confirm({
  title: 'Change User Role',
  description: `Are you sure you want to change this user's role to admin?`,
  confirmText: 'Change Role',
  cancelText: 'Cancel',
  variant: 'default',
});
```

#### 3. Publish Confirmation
```tsx
const confirmed = await confirm({
  title: 'Publish Article',
  description: 'This article will be visible to all users. Do you want to continue?',
  confirmText: 'Publish',
  cancelText: 'Keep as Draft',
});
```

#### 4. Logout Confirmation
```tsx
const confirmed = await confirm({
  title: 'Logout',
  description: 'Are you sure you want to logout?',
  confirmText: 'Logout',
  cancelText: 'Stay',
});
```

#### 5. Unsaved Changes
```tsx
const confirmed = await confirm({
  title: 'Unsaved Changes',
  description: 'You have unsaved changes. Are you sure you want to leave?',
  confirmText: 'Leave',
  cancelText: 'Stay',
  variant: 'destructive',
});
```

## Integration

The `ConfirmDialogProvider` is already set up in `components/providers.tsx`, so you can use `useConfirm()` in any component.

## Styling

The dialog uses Tailwind CSS and follows the app's design system:
- Backdrop: Semi-transparent with blur
- Default buttons: Primary color
- Destructive buttons: Red/danger color
- Responsive: Mobile-friendly layout

## Best Practices

1. **Use descriptive titles**: Make it clear what action will be taken
2. **Provide context**: Explain consequences in the description
3. **Use destructive variant**: For irreversible actions (delete, remove, etc.)
4. **Custom button text**: Use action-specific text instead of generic "OK"
5. **Await the result**: Always use `await` to get the user's choice

## Common Use Cases

### Delete Operations
```tsx
const handleDelete = async (id: string) => {
  const confirmed = await confirm({
    title: 'Delete Item',
    description: 'This action cannot be undone.',
    confirmText: 'Delete',
    variant: 'destructive',
  });

  if (!confirmed) return;

  try {
    await api.delete(id);
    toast.success('Deleted successfully');
  } catch {
    toast.error('Failed to delete');
  }
};
```

### Navigation with Unsaved Changes
```tsx
const handleNavigate = async () => {
  if (hasUnsavedChanges) {
    const confirmed = await confirm({
      title: 'Unsaved Changes',
      description: 'You will lose your changes if you leave.',
      confirmText: 'Leave',
      variant: 'destructive',
    });

    if (!confirmed) return;
  }

  router.push('/somewhere');
};
```

### State Changes
```tsx
const handlePublish = async () => {
  const confirmed = await confirm({
    title: 'Publish Article',
    description: 'This will make the article public.',
    confirmText: 'Publish',
  });

  if (!confirmed) return;

  await updateStatus('published');
};
```
