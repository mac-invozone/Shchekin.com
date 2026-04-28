# Authentication Debugging Guide

## Recent Fixes Applied

### 1. Added "Back to Home" Link
- ✅ AdminAuth component now has a "← Back to Home" link in the top-left
- Clicking it returns user to landing page without needing to manually change URL

### 2. Improved Token Validation
- ✅ All admin components now check if `accessToken` exists before making API calls
- ✅ Added console logging throughout the auth flow
- ✅ Better error messages when token is missing

### 3. Enhanced Backend Logging
- ✅ Backend `requireAuth` middleware now logs:
  - Whether Authorization header is present
  - Whether token was successfully extracted
  - Auth success/failure with details
  - User ID on successful auth

## Testing Authentication Flow

### Step 1: Clear Everything
```
1. Open browser DevTools (F12)
2. Go to Application tab → Storage → Clear site data
3. Refresh the page
```

### Step 2: Navigate to Admin
```
1. Go to landing page (/)
2. Add #admin to URL or click admin link
3. You should see: Login screen with "← Back to Home" link
```

### Step 3: Check Console Logs
Open browser console and look for these logs:

**When Admin Auth loads:**
- No logs yet (good - means no components trying to load without auth)

**After signing in:**
```
AdminDashboard mounted with token: true Length: [some number]
ConversationsList mounted with token: true
Loading conversations with auth: true
Conversations response: { ok: true/false, status: 200/401, data: {...} }
```

**If you see:**
```
AdminDashboard mounted with token: false Length: 0
```
→ This means the token wasn't received from AdminAuth

### Step 4: Check Backend Logs

Go to Supabase Dashboard:
1. Navigate to Edge Functions → Logs
2. Look for these messages:

**On successful auth:**
```
Auth middleware - Header present: true Token extracted: true
Auth success - User ID: [some-uuid]
```

**On failed auth:**
```
Auth middleware - Header present: true Token extracted: true
Auth failed - Error: [error message] User ID: undefined
```

**On missing token:**
```
Auth middleware - Header present: false Token extracted: false
Auth failed: No token provided
```

## Common Issues & Solutions

### Issue 1: "Server error: 401" on All Tabs

**Cause:** Access token is not being passed to components

**Debug Steps:**
1. Check console: Does it show "mounted with token: true"?
2. If false, the token isn't being stored in App.tsx state
3. Check if you're actually signed in (should see AdminDashboard, not AdminAuth)

**Solution:**
- Sign out (click "Back" button)
- Sign back in
- Token should be properly stored

### Issue 2: "Unauthorized - Invalid token"

**Cause:** Token is present but invalid/expired

**Debug Steps:**
1. Check backend logs for the exact error message
2. Token might have expired (Supabase tokens expire after 1 hour by default)

**Solution:**
- Sign out and sign back in to get a fresh token
- If problem persists, check Supabase project settings

### Issue 3: "No access token available"

**Cause:** Component mounted before token was received

**Debug Steps:**
1. This should auto-resolve when token arrives
2. If it doesn't, the auth flow is broken

**Solution:**
- Check that AdminAuth calls `onAuthenticated(accessToken)` after sign in
- Check that App.tsx calls `setAccessToken` when receiving the token
- Check that App.tsx only renders AdminDashboard when `accessToken` exists

### Issue 4: Token Present but Still Getting 401

**Cause:** Backend can't validate the token with Supabase

**Debug Steps:**
1. Check backend logs for auth error details
2. Might be a network issue between edge function and Supabase auth
3. Might be using wrong Supabase URL/keys

**Solution:**
- Verify environment variables in Supabase dashboard:
  - SUPABASE_URL
  - SUPABASE_SERVICE_ROLE_KEY
  - SUPABASE_ANON_KEY
- These should be automatically set, but worth checking

## Full Auth Flow Diagram

```
User navigates to #admin
        ↓
App.tsx checks for existing session
        ↓
   ┌────┴────┐
   │         │
NO │         │ YES
   │         │
   ↓         ↓
AdminAuth  AdminDashboard
   │         │
   │ Sign in │
   └────→────┘
        ↓
   Get token from Supabase
        ↓
   Pass to AdminDashboard
        ↓
   AdminDashboard passes to:
   - ConversationsList
   - Analytics
   - KnowledgeManager
   - SettingsPanel
        ↓
   Each component adds:
   Authorization: Bearer <token>
        ↓
   Backend validates with Supabase
        ↓
   Returns data or 401 error
```

## Console Commands for Debugging

Open browser console and run:

**Check if user is signed in:**
```javascript
supabase.auth.getSession().then(({data}) => console.log('Session:', data.session))
```

**Get current user:**
```javascript
supabase.auth.getUser().then(({data}) => console.log('User:', data.user))
```

**Check token expiration:**
```javascript
supabase.auth.getSession().then(({data}) => {
  if (data.session) {
    const exp = new Date(data.session.expires_at * 1000);
    console.log('Token expires:', exp);
    console.log('Time until expiry:', exp - new Date(), 'ms');
  }
})
```

## Next Steps After Fixing Auth

Once authentication is working:

1. **Test Conversations Tab**
   - Go to landing page
   - Send a test message
   - Go to admin #admin
   - Check Conversations tab
   - Should see the conversation

2. **Test Analytics Tab**
   - Should show metrics (may be 0 if no data)
   - Should not show errors

3. **Test Settings Tab**
   - Should load system prompt
   - Should be able to edit and save

4. **Test Knowledge Tab**
   - Should load (may be empty)
   - Should be able to add snippets

## Files Modified in This Fix

- `/components/AdminAuth.tsx` - Added "Back to Home" link
- `/components/AdminDashboard.tsx` - Added token logging
- `/components/ConversationsList.tsx` - Added token check before loading
- `/components/Analytics.tsx` - Added token check before loading
- `/components/SettingsPanel.tsx` - Added token check before loading
- `/components/KnowledgeManager.tsx` - Added token check before loading
- `/supabase/functions/server/index.tsx` - Enhanced auth middleware logging
