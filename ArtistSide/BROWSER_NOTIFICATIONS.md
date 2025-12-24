# Browser Notifications Implementation

## Overview

Browser notifications have been integrated alongside toast notifications to provide real-time alerts even when users are on different tabs or windows.

## Features

✅ **Dual Notification System**: Shows both toast (in-app) and browser notifications  
✅ **Permission Management**: Graceful handling of notification permissions  
✅ **Smart Prompting**: Banner appears only when permission hasn't been requested  
✅ **Priority-based**: URGENT/HIGH priority notifications require user interaction  
✅ **Click Actions**: Notifications can trigger actions when clicked  
✅ **Auto-dismiss**: Non-critical notifications close automatically after 5 seconds  

## Components Created

### 1. `utils/browserNotifications.ts`
Core utility functions for browser notifications:
- `requestNotificationPermission()` - Request permission from user
- `showBrowserNotification()` - Display a browser notification
- `canShowBrowserNotification()` - Check if notifications are available
- `getNotificationPermission()` - Get current permission status

### 2. `components/NotificationPermissionBanner.tsx`
Banner component that prompts users to enable notifications:
- Shows at the top of the page
- Only appears when permission is 'default'
- Can be dismissed (stored in localStorage)
- Automatically hides after permission is granted/denied

### 3. `components/NotificationSettings.tsx`
Settings component for notification management:
- Shows current permission status with visual indicators
- Displays instructions for enabling notifications if blocked
- Enable button for requesting permissions

### 4. `components/TestNotificationButton.tsx`
Testing utility component:
- Allows testing browser notifications
- Disabled when permissions not granted
- Useful for debugging and user verification

## Updated Files

### `app/providers/ToastProvider.tsx`
Enhanced with browser notification support:
```typescript
interface ToastContextType {
  showToast: (title, message, type) => void;
  showToastWithBrowserNotification: (title, message, type, options?) => void;
  notificationPermission: NotificationPermission;
  requestPermission: () => Promise<void>;
}
```

### `hooks/useGlobalRealtimeUpdates.ts`
Updated to use browser notifications:
```typescript
showToastWithBrowserNotification(
  notification.title || 'New Notification',
  notification.message || 'You have a new notification',
  priorityColors[notification.priority] || 'info',
  {
    requireInteraction: notification.priority === 'URGENT' || notification.priority === 'HIGH'
  }
);
```

### `app/layout.tsx`
Added NotificationPermissionBanner to root layout.

## Usage Examples

### Basic Usage (Existing Code)
Your existing code works without changes:
```typescript
const { showToast } = useToast();
showToast('Success', 'Order created!', 'success');
```

### With Browser Notifications
```typescript
const { showToastWithBrowserNotification } = useToast();

showToastWithBrowserNotification(
  'New Order',
  'You have received a new order',
  'info'
);
```

### With Click Handler
```typescript
showToastWithBrowserNotification(
  'Order Complete',
  'Click to view details',
  'success',
  {
    onClick: () => {
      router.push('/orders/123');
    }
  }
);
```

### Checking Permission Status
```typescript
const { notificationPermission } = useToast();

if (notificationPermission === 'granted') {
  // Notifications enabled
} else if (notificationPermission === 'denied') {
  // User blocked notifications
} else {
  // Permission not yet requested
}
```

### Requesting Permission Manually
```typescript
const { requestPermission } = useToast();

await requestPermission();
```

## How It Works

### Flow Diagram
```
User visits site
     ↓
Banner shows (if permission not asked)
     ↓
User clicks "Enable Notifications"
     ↓
Browser shows permission dialog
     ↓
If granted:
  - Real-time notifications received via Socket.IO
  - showToastWithBrowserNotification() called
  - Toast appears in app
  - Browser notification appears outside app
     ↓
User can click notification
     ↓
Browser focuses window + onClick handler runs
```

## Permission States

| State | Meaning | Behavior |
|-------|---------|----------|
| `default` | Not yet asked | Banner shows, can request permission |
| `granted` | User allowed | Both toast and browser notifications show |
| `denied` | User blocked | Only toast notifications show |

## Priority Mapping

Real-time notifications are mapped based on priority:

| Priority | Toast Type | Requires Interaction |
|----------|-----------|---------------------|
| URGENT | error | ✅ Yes |
| HIGH | warning | ✅ Yes |
| MEDIUM | info | ❌ No (auto-close) |
| LOW | info | ❌ No (auto-close) |

## Browser Compatibility

Supported in:
- ✅ Chrome 22+
- ✅ Firefox 22+
- ✅ Safari 16+
- ✅ Edge 14+
- ❌ Internet Explorer (not supported)

## Testing

### Manual Testing
1. **First Visit**: Banner should appear prompting for permission
2. **Click Enable**: Browser permission dialog appears
3. **Grant Permission**: Banner disappears
4. **Trigger Notification**: 
   - Use TestNotificationButton component
   - Or create a real notification via Socket.IO
5. **Verify**: Both toast and browser notification appear

### Using Test Component
```tsx
import { TestNotificationButton } from '@/components/TestNotificationButton';

function MyPage() {
  return (
    <div>
      <TestNotificationButton />
    </div>
  );
}
```

### Backend Test
```bash
cd backend_for_visso
node test-realtime.js
```

## Settings Page Example

Add notification settings to your user settings page:

```tsx
import { NotificationSettings } from '@/components/NotificationSettings';
import { TestNotificationButton } from '@/components/TestNotificationButton';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1>Notification Settings</h1>
      
      <NotificationSettings />
      
      <div className="flex items-center gap-4">
        <TestNotificationButton />
      </div>
    </div>
  );
}
```

## Troubleshooting

### Notifications Not Showing
1. Check permission status: `notificationPermission === 'granted'`
2. Verify browser support: Check if `'Notification' in window`
3. Check browser settings: Site notifications not blocked
4. Test with: `<TestNotificationButton />`

### Permission Denied
- User must manually change permission in browser settings
- Show instructions from `NotificationSettings` component

### Banner Not Hiding
- Check localStorage: `notification-banner-dismissed`
- Clear storage: `localStorage.removeItem('notification-banner-dismissed')`

### Browser Notification Silent
- Check system notification settings (OS level)
- Verify browser not in Do Not Disturb mode
- Check notification volume settings

## Best Practices

1. **Always show toast**: Browser notifications are supplementary
2. **Respect user choice**: Don't repeatedly ask if denied
3. **Clear titles**: Keep notification titles under 40 characters
4. **Actionable messages**: Include what user should do
5. **Test thoroughly**: Different browsers handle notifications differently
6. **Graceful fallback**: App works fine without browser notifications

## Future Enhancements

- [ ] Notification sound customization
- [ ] Notification grouping
- [ ] Action buttons in notifications
- [ ] Notification history
- [ ] Do Not Disturb schedule
- [ ] Per-event type notification settings
- [ ] Badge count on browser tab
