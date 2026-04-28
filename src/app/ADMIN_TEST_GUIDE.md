# Admin Dashboard Test Guide

## How to Access Admin Dashboard

The admin dashboard can be accessed in two ways:

1. **Click the "Admin" link** in the top-left corner of the main landing page
2. **Direct URL**: Navigate to `#admin` hash (e.g., `https://yoursite.com/#admin`)

## First Time Setup

### Creating an Admin Account

1. Click the "Admin" link on the landing page
2. Click "Don't have an account? Sign up" on the auth screen
3. Fill in:
   - Name: Your name
   - Email: Your email address
   - Password: At least 6 characters
4. Click "Create Account"
5. You'll be automatically signed in and redirected to the dashboard

### Signing In (After Account Created)

1. Click the "Admin" link
2. Enter your email and password
3. Click "Sign In"

## Features Available in Admin Dashboard

### 1. Conversations Tab
- View all conversations with visitors
- See conversation details (messages, timestamps, intent)
- Take over conversations manually
- Close conversations
- Filter by status (open/closed) and priority

### 2. Analytics Tab
- Total sessions
- Open vs closed conversations
- Priority conversation count
- Intent breakdown
- Daily analytics charts

### 3. Knowledge Tab
- Create knowledge snippets for the AI
- Edit existing snippets
- Activate/deactivate snippets
- Tag organization

### 4. Settings Tab
- Edit system prompt (AI personality and instructions)
- Configure n8n webhook URLs
- Adjust AI behavior settings

## Navigation

- **Back to Landing**: Click the browser back button or navigate to `/`
- **Sign Out**: Click the "Sign Out" button in the top-right corner
- **Between Tabs**: Click tab icons in the sidebar

## Testing Checklist

- [ ] Create admin account
- [ ] Sign in with admin credentials
- [ ] View conversations list
- [ ] Open a conversation detail
- [ ] Send a test message via admin takeover
- [ ] Close a conversation
- [ ] View analytics dashboard
- [ ] Create a knowledge snippet
- [ ] Edit system prompt
- [ ] Sign out successfully
- [ ] Sign back in

## Backend Endpoints

All admin routes require authentication via Bearer token in the Authorization header.

- `POST /make-server-20aa4810/admin/signup` - Create admin user
- `GET /make-server-20aa4810/admin/conversations` - List all conversations
- `GET /make-server-20aa4810/admin/analytics` - Get analytics data
- `GET /make-server-20aa4810/admin/knowledge` - Get knowledge snippets
- `POST /make-server-20aa4810/admin/knowledge` - Create/update snippet
- `DELETE /make-server-20aa4810/admin/knowledge/:id` - Delete snippet
- `GET /make-server-20aa4810/admin/settings` - Get settings
- `POST /make-server-20aa4810/admin/settings/:key` - Update setting
- `POST /make-server-20aa4810/admin/conversations/:id/takeover` - Send admin message
- `POST /make-server-20aa4810/admin/conversations/:id/close` - Close conversation

## Chat Endpoint (Public)

- `POST /make-server-20aa4810/chat` - Send message and get AI response
  - Body: `{ conversationId, message, sourceUrl }`
  - Returns: `{ conversationId, response }`

## Troubleshooting

### Can't Access Admin
- Make sure you're clicking the "Admin" link (top-left corner)
- Check browser console for errors
- Verify Supabase credentials are configured

### Authentication Fails
- Ensure SUPABASE_SERVICE_ROLE_KEY is set in environment variables
- Check that email/password are correct
- Try signing up with a new account

### Dashboard Not Loading
- Check that backend server is running
- Verify all Supabase environment variables are set
- Check browser console and network tab for errors

## Notes

- The admin system uses Supabase Auth for authentication
- Sessions persist across page reloads
- Email confirmation is automatically enabled (no email server needed)
- All admin routes are protected by authentication middleware
