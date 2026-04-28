# Conversations Debug Guide

## Overview
This guide will help you test and verify that conversations are being created and displayed correctly in the Admin Dashboard.

## Step 1: Test Conversation Creation

1. **Open the landing page** (not the admin dashboard)
2. **Send a message** in the chat interface
3. **Look at the browser console** (F12 → Console tab) for these logs:
   - "Chat initialized with conversation ID: conv_..."
   - "Sending message to OpenAI via server..."
   - "Received response from OpenAI..."
   - "Updated conversation ID: [uuid]"

If you see these logs, the frontend is working correctly.

## Step 2: Check Backend Logs

The backend should log:
- "Created new conversation: [uuid] (from temp ID: conv_...)"
- When you view admin dashboard: "Fetched X conversations from KV store"

## Step 3: Verify Conversations in Admin Dashboard

1. **Sign in to Admin Dashboard**
2. **Go to Conversations tab**
3. **Check browser console** for:
   - "Loading conversations with auth: true"
   - "Conversations response: { ok: true, status: 200, data: {...} }"

If you see an error:
- "Unauthorized" → Your accessToken is not being passed correctly
- "Failed to load conversations" → Backend issue

## Step 4: Use Debug Endpoint

Open this URL in your browser (replace `[projectId]` with your Supabase project ID):

```
https://[projectId].supabase.co/functions/v1/make-server-20aa4810/debug/conversations
```

This public endpoint will show you:
- How many conversations exist in the database
- Basic info about each conversation (id, startedAt, status, sourceUrl)

## Common Issues & Solutions

### Issue: "No conversations found" in admin dashboard

**Possible causes:**
1. **No conversations created yet** → Send a message on the landing page first
2. **Auth token not working** → Check console for "Unauthorized" errors
3. **Backend not persisting data** → Check debug endpoint

### Issue: Error "Unauthorized - No token provided"

**Solution:**
Make sure you're signed in to the admin dashboard. The accessToken should be passed from AdminAuth → AdminDashboard → ConversationsList.

### Issue: Conversations created but not showing

**Solution:**
1. Check the debug endpoint to confirm conversations exist
2. Check browser console in admin dashboard for error messages
3. Verify the conversation has a proper UUID (not a temp `conv_` ID)

## Authentication Flow

1. User signs in via AdminAuth component
2. AdminAuth receives `access_token` from Supabase
3. AdminAuth passes `accessToken` to AdminDashboard
4. AdminDashboard passes `accessToken` to ConversationsList
5. ConversationsList includes `Authorization: Bearer ${accessToken}` header in API calls
6. Backend `requireAuth` middleware validates the token

## Testing Checklist

- [ ] Can send messages on landing page
- [ ] Messages receive AI responses
- [ ] Can sign in to admin dashboard
- [ ] Can see conversations tab without errors
- [ ] Debug endpoint shows conversations exist
- [ ] Conversations appear in admin dashboard list
- [ ] Can click on conversation to view details

## Need Help?

If conversations still aren't showing:
1. Share the browser console logs (both landing page and admin dashboard)
2. Share the response from the debug endpoint
3. Check if you can see any data in the Supabase dashboard → Table Editor → kv_store_20aa4810 table
