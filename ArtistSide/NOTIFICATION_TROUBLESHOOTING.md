# Browser Notifications Not Showing - Troubleshooting Guide

## ✅ Your Code is Working!

The console logs confirm:
- Permission is granted ✅
- Notification object is created ✅  
- `onshow` event fires ✅

**The notifications ARE being sent!** The issue is at the **system/OS level**.

## 🔍 Why You Don't See Them

Browser notifications require **TWO levels of permission**:
1. **Browser permission** (✅ Working - you have this)
2. **Operating System permission** (❌ Likely blocked here)

## 🛠️ Fix for macOS

### Check System Settings:
1. Open **System Settings** (or System Preferences)
2. Go to **Notifications**
3. Find your browser (Chrome, Firefox, Safari, etc.)
4. Make sure:
   - ✅ "Allow Notifications" is ON
   - ✅ Notification style is set to "Banners" or "Alerts"
   - ✅ NOT set to "None"

### Check Do Not Disturb:
1. Click the clock in top-right corner
2. Make sure **Focus** (Do Not Disturb) is OFF
3. Or allow notifications from your browser even during Focus

### Check Browser-Specific:
**Chrome:**
1. Go to `chrome://settings/content/notifications`
2. Make sure your site (localhost:3000) is in "Allowed" list
3. NOT in "Blocked" list

## 🛠️ Fix for Windows

### Check System Settings:
1. Open **Settings** → **System** → **Notifications**
2. Make sure "Notifications" toggle is ON
3. Scroll to your browser (Chrome, Edge, Firefox)
4. Make sure notifications are enabled for the browser

### Check Focus Assist:
1. Settings → System → Focus assist
2. Set to "Off" or
3. Add your browser to "Priority list"

### Check Browser:
**Chrome:**
1. Settings → Privacy and security → Site Settings → Notifications
2. Make sure site is allowed

## 🧪 Quick Test

### Option 1: Use Diagnostic Page
Navigate to: `/pages/notification-diagnostic`

This will:
- Test native browser notifications
- Show you exactly what's happening
- Help identify if it's an OS issue

### Option 2: Test with requireInteraction
The diagnostic uses `requireInteraction: true` which makes notifications stay on screen until clicked.

## 🎯 Most Common Issues

### 1. **Focus Mode / Do Not Disturb ON**
- **macOS**: Check menu bar (moon icon)
- **Windows**: Check Focus Assist settings
- **Solution**: Turn it off or allow browser

### 2. **Browser Notifications Disabled at OS Level**
- Even though browser has permission, OS might be blocking
- **Solution**: Check System Settings → Notifications

### 3. **Notifications Set to "None" or "Banners" (that auto-hide)**
- Banners might appear briefly and disappear
- **Solution**: Check notification center after sending

### 4. **Browser in Fullscreen Mode**
- Some OS don't show notifications in fullscreen
- **Solution**: Exit fullscreen

### 5. **Multiple Displays**
- Notifications might appear on different monitor
- **Solution**: Check all screens

## ✅ How to Verify It's Working

After fixing OS permissions:

1. **Navigate to**: `/pages/notification-diagnostic`
2. **Click**: "Run Diagnostics"
3. **Immediately check**: 
   - macOS: Top-right corner (Notification Center)
   - Windows: Bottom-right corner (Action Center)
4. You should see notifications with `requireInteraction: true` - they won't auto-hide

## 🔔 For Live Notifications (Real Orders)

Once you fix the OS permissions, your real-time notifications will work automatically because:

1. ✅ Code is already implemented
2. ✅ Socket.IO events trigger notifications
3. ✅ `showToastWithBrowserNotification()` is being called
4. ✅ Browser permission is granted

The ONLY thing blocking them is OS-level permissions!

## 📝 Quick Checklist

- [ ] Browser permission granted (you have this ✅)
- [ ] OS notifications enabled for browser
- [ ] Do Not Disturb / Focus mode is OFF
- [ ] Notifications not set to "None"
- [ ] Site not in blocked list
- [ ] Not in fullscreen mode

## 🎬 Next Steps

1. **Go to**: `/pages/notification-diagnostic`
2. **Run diagnostics**
3. **Check your notification center while tests run**
4. **If still not seeing**: Check every item in the checklist above

The notifications ARE being created successfully - we just need to unblock them at the OS level!
