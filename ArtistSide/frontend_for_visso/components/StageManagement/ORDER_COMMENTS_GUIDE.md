# OrderComments Component Guide

## Overview
The `OrderComments` component is a modular, feature-rich commenting system for order details. It has been extracted from the `OrderDetailsDialog` component to improve code organization and maintainability.

## Features

### 1. **User Mentions (@mentions)**
- Type `@` in the comment textarea to trigger the mention dropdown
- Search for users by name or email
- Click on a user to mention them in the comment
- Mentioned users' IDs are tracked and sent with the comment
- Visual indicator shows who was mentioned in each comment

### 2. **File Attachments**
- Click the paperclip icon to attach files
- Support for multiple file attachments per comment
- File preview with name and size
- Remove files before submitting
- Download attachments from existing comments
- Delete attachments from your comments

### 3. **Real-time Updates**
- Uses RTK Query for automatic cache invalidation
- Comments refresh automatically after creating new ones
- Optimistic updates for better UX

### 4. **User Interface**
- Clean, modern design matching the existing UI
- User avatars with initials
- Timestamp formatting
- Responsive layout
- Hover effects for interactive elements

## Props

```typescript
interface OrderCommentsProps {
    orderId: string;           // Required: The ID of the order
    currentUserId?: string;    // Optional: Current user's ID
    currentUserName?: string;  // Optional: Current user's name (for avatar)
}
```

## Usage

```tsx
import OrderComments from '@/components/StageManagement/OrderComments';

<OrderComments 
    orderId={order.id}
    currentUserId={currentUser?.id}
    currentUserName={currentUser?.name}
/>
```

## API Integration

The component uses the following RTK Query hooks:

### Comment APIs
- `useGetOrderCommentsQuery(orderId)` - Fetches all comments for an order
- `useCreateCommentMutation()` - Creates a new comment with mentions and attachments
- `useDeleteAttachmentMutation()` - Deletes an attachment

### User API
- `useGetUsersQuery()` - Fetches all users for the mention dropdown

## Data Structure

### Comment with Attachments and Mentions
```typescript
{
  id: string;
  orderId: string;
  userId: string;
  comment: string;
  mentions: string[];  // Array of user IDs
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  attachments: [
    {
      id: string;
      commentId: string;
      fileName: string;
      fileUrl: string;
      fileSize: string;
      mimeType: string;
    }
  ];
}
```

## Backend Requirements

The component expects the following API endpoints:

1. **GET** `/order-comments/order/:orderId` - Get all comments for an order
2. **POST** `/order-comments` - Create a new comment (FormData)
   - `orderId`: string
   - `comment`: string
   - `mentions`: JSON string array of user IDs
   - `attachments`: File[] (multiple files)
3. **DELETE** `/order-comments/attachments/:id` - Delete an attachment
4. **GET** `/users` - Get all users in the organization

## Mention Feature Details

### How it works:
1. User types `@` in the textarea
2. Component detects the `@` symbol and shows a dropdown
3. Users are filtered based on text after `@`
4. Clicking a user inserts their name and adds their ID to mentions array
5. Mentions are sent as an array of user IDs to the backend
6. Backend can use mentions to send notifications

### Example Mention Flow:
```
User types: "Hey @John, can you check this?"
         ↓
Mention dropdown shows users named "John"
         ↓
User selects "John Doe"
         ↓
Text becomes: "Hey @John Doe, can you check this?"
         ↓
mentions array: ["user-id-123"]
         ↓
Sent to backend with comment
```

## Attachment Feature Details

### Supported Features:
- Multiple file upload
- File size display
- File preview before upload
- Remove files before submitting
- Download existing attachments
- Delete attachments (for comment owner)

### File Upload Flow:
1. User clicks paperclip icon
2. File picker opens
3. Selected files are added to preview list
4. User can remove files from list
5. On submit, files are sent as FormData
6. Backend processes and stores files
7. File URLs returned in comment response

## Customization

### Styling
The component uses Tailwind CSS classes. You can customize:
- Avatar colors: Currently `from-indigo-500 to-purple-600`
- Button colors: Primary color is `indigo-600`
- Border colors and spacing

### Behavior
You can modify:
- Maximum file size (not currently enforced)
- File type restrictions
- Number of mentions per comment
- Comment text length

## Future Enhancements

Potential improvements:
- Rich text editor for comments
- Emoji picker
- Comment reactions
- Edit comment functionality
- Comment threads/replies
- Real-time notifications
- @all or @team mentions
- File type icons based on MIME type
- Image preview for image attachments
- Drag and drop file upload

## Troubleshooting

### Comments not showing
- Check if `orderId` prop is correct
- Verify API endpoint is accessible
- Check browser console for errors
- Ensure authentication token is valid

### Mentions not working
- Verify users API is returning data
- Check if user has permission to see other users
- Ensure mention dropdown is visible (z-index)

### Attachments failing
- Check file size limits on backend
- Verify FormData is being sent correctly
- Check Content-Type headers (should be multipart/form-data)
- Ensure backend has file upload middleware configured

## Integration with OrderDetailsDialog

The component replaces the entire right sidebar of the `OrderDetailsDialog`:

```tsx
// Before
<div className="w-96 bg-gray-50 border-l border-gray-200 flex flex-col">
    {/* Comment input and activity feed inline */}
</div>

// After
<OrderComments 
    orderId={order.id}
    currentUserId={orderDetails?.artist?.id}
    currentUserName={orderDetails?.artist?.name}
/>
```

This modularization:
- Reduces OrderDetailsDialog complexity
- Makes comments reusable across the app
- Easier to test and maintain
- Clear separation of concerns
