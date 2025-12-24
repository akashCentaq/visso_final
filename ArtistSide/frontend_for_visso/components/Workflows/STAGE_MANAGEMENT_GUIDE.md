# Workflow Stage Management - Quick Guide

## 🎯 Overview
The Manage Stages Dialog allows you to add stages to your workflow and reorder them using intuitive drag-and-drop functionality.

## 🚀 How to Access
1. Go to the Workflows page
2. Find the workflow you want to manage
3. Click the **three dots menu** (⋮) on the workflow card
4. Select **"Manage Stages"**

## ✨ Features

### 1. Add Stages to Workflow
```
┌─────────────────────────────────────────────┐
│ Add Stage to Workflow                       │
├─────────────────────────────────────────────┤
│ [Select a stage... ▼]  [+ Add Stage]       │
└─────────────────────────────────────────────┘
```

**Steps:**
1. Click the dropdown menu
2. Select a stage from available stages
3. Click "Add Stage" button
4. Stage is added to the end of the workflow

**Note:** Only stages not already in the workflow are shown

### 2. Reorder Stages (Drag & Drop)
```
┌─────────────────────────────────────────────┐
│ Current Stages (3)        [Drag to reorder] │
├─────────────────────────────────────────────┤
│ ⋮⋮ [1] Research Phase      🔵 [🗑️]         │
│ ⋮⋮ [2] Design Phase        🟢 [🗑️]         │
│ ⋮⋮ [3] Development Phase   🟡 [🗑️]         │
└─────────────────────────────────────────────┘
```

**How to Reorder:**
1. **Grab:** Click and hold the grip handle (⋮⋮) on the left
2. **Drag:** Move the stage up or down
3. **Drop:** Release to place it in the new position
4. **Auto-save:** Changes are saved automatically!

**Visual Feedback:**
- Stage becomes semi-transparent while dragging
- Shadow effect shows you're dragging
- Numbers update immediately to show new order

### 3. Remove Stages
Click the **trash icon (🗑️)** on the right side of any stage to remove it.

**Warning:** You may not be able to remove stages with active orders (backend validation)

## 🎨 Visual Elements

### Stage Card Components:
```
┌──────────────────────────────────────────────┐
│ ⋮⋮  [1]  Stage Name           🔵    [🗑️]   │
│          Stage Description                   │
└──────────────────────────────────────────────┘
 │    │     │                     │      │
 │    │     │                     │      └─ Remove button
 │    │     │                     └──────── Color indicator
 │    │     └────────────────────────────── Stage info
 │    └──────────────────────────────────── Order number
 └───────────────────────────────────────── Drag handle
```

## ⚡ Tips & Tricks

### Keyboard Navigation
- **Tab:** Navigate between elements
- **Arrow Keys:** Move selected stage up/down (when focused)
- **Enter/Space:** Activate drag on focused stage
- **Escape:** Cancel drag operation

### Best Practices
1. **Order matters:** Stages should flow logically from start to finish
2. **Keep it simple:** Don't add too many stages (5-10 is optimal)
3. **Use colors:** Different colors help visually distinguish stages
4. **Add descriptions:** Help team members understand each stage's purpose

### Common Workflows
```
📝 Content Creation Workflow:
   1. Planning (Blue)
   2. Writing (Green)
   3. Editing (Yellow)
   4. Review (Orange)
   5. Publishing (Purple)

🎨 Design Workflow:
   1. Brief (Gray)
   2. Research (Blue)
   3. Concept (Green)
   4. Design (Yellow)
   5. Revision (Orange)
   6. Final (Purple)

💻 Development Workflow:
   1. Requirements (Blue)
   2. Design (Green)
   3. Development (Yellow)
   4. Testing (Orange)
   5. Deployment (Purple)
```

## 🔔 Notifications

**Success Messages:**
- ✅ "Stage added to workflow successfully!"
- ✅ "Stage order updated successfully!"
- ✅ "Stage removed from workflow!"

**Error Messages:**
- ❌ "Please select a stage"
- ❌ "Failed to add stage"
- ❌ "Failed to reorder stages"
- ❌ "Failed to remove stage"

## 🐛 Troubleshooting

### Stage won't drag?
- Make sure you're clicking the **grip handle (⋮⋮)** not the stage itself
- Try clicking and holding for a moment before dragging

### Can't add a stage?
- Check if the stage is already in the workflow
- Make sure you've selected a stage from the dropdown

### Can't remove a stage?
- The stage might have active orders
- Check with your admin if the stage is locked

### Changes not saving?
- Check your internet connection
- Look for error notifications at the top right
- Try refreshing the page

## 📱 Responsive Design

The Manage Stages Dialog works seamlessly on:
- 💻 **Desktop:** Full drag and drop with mouse
- 📱 **Tablet:** Touch-friendly drag and drop
- 📱 **Mobile:** Optimized for smaller screens

## 🔒 Permissions

**Who can manage stages:**
- Organization admins
- Workflow creators
- Users with workflow management permissions

**Actions may be restricted based on:**
- User role
- Workflow status (active/inactive)
- Stage dependencies
- Active orders using the workflow

---

**Need Help?**
Contact your system administrator or check the main documentation.
