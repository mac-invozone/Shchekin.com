# Visitor Authentication & Bot Protection System ✅

## Overview

A comprehensive authentication and bot protection system that requires email verification before allowing chat access, tracks visitor information and IP addresses, and prevents automated abuse.

---

## Key Features

### 1. Email Verification Required
- All visitors must verify their email before chatting
- 6-digit verification code sent (logged to console in dev)
- Codes expire after 10 minutes
- Session lasts 24 hours after verification

### 2. IP Address Tracking
- Captures and stores IP address for each visitor
- Tracks IP per conversation and message
- Visible in admin dashboard
- Used for rate limiting and abuse detection

### 3. Bot Detection
- User agent analysis
- Blocks common bot patterns (crawlers, scrapers, curl, wget)
- Requires valid user agent
- Prevents automated requests

### 4. Rate Limiting
- **Auth Attempts:** 5 requests per minute per IP
- **Chat Messages:** 20 messages per minute per IP
- Automatic cleanup of old rate limit data
- 429 status code when limits exceeded

### 5. Session Management
- Session stored in localStorage
- 24-hour session duration
- Automatic session validation
- Re-authentication required after expiry

---

## User Flow

### First-Time Visitor:

1. **Lands on site** → Sees authentication screen
2. **Enters name and email** → Clicks "Send Verification Code"
3. **Receives code** → (Currently logged to console, will be emailed in production)
4. **Enters 6-digit code** → Clicks "Verify & Continue"
5. **Session created** → Chat interface loads
6. **Can chat** → Session valid for 24 hours

### Returning Visitor (within 24 hours):

1. **Lands on site** → Session automatically restored
2. **Chat immediately** → No re-authentication needed

### After 24 Hours:

1. **Session expired** → Auth screen shown again
2. **Re-verify email** → New session created

---

## Backend Implementation

### New API Endpoints

#### 1. Send Verification Code
```
POST /make-server-20aa4810/visitor-auth/send-code
```

**Request:**
```json
{
  "email": "visitor@example.com",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Verification code sent",
  "devCode": "123456"  // Only in development
}
```

**Error Responses:**
- `429` - Too many attempts (5 per minute)
- `403` - Bot detected
- `400` - Missing email/name

#### 2. Verify Code
```
POST /make-server-20aa4810/visitor-auth/verify-code
```

**Request:**
```json
{
  "email": "visitor@example.com",
  "code": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "sessionId": "uuid-session-id",
  "message": "Verification successful"
}
```

**Error Responses:**
- `404` - No code found
- `410` - Code expired
- `401` - Invalid code

#### 3. Updated Chat Endpoint
```
POST /make-server-20aa4810/chat
Headers:
  X-Visitor-Session: session-id-here
```

Now requires valid session header, validates session, and tracks visitor data.

---

## Data Storage

### Verification Codes
**Key:** `verifycode:{email}`

**Data:**
```json
{
  "code": "123456",
  "name": "John Doe",
  "ip": "123.45.67.89",
  "createdAt": "2025-11-06T10:00:00.000Z",
  "expiresAt": "2025-11-06T10:10:00.000Z"
}
```

**Lifecycle:** Deleted after successful verification or 10 minutes

### Visitor Sessions
**Key:** `visitorsession:{sessionId}`

**Data:**
```json
{
  "sessionId": "uuid",
  "email": "visitor@example.com",
  "name": "John Doe",
  "ip": "123.45.67.89",
  "authenticatedAt": "2025-11-06T10:00:00.000Z",
  "lastActiveAt": "2025-11-06T10:05:00.000Z"
}
```

**Lifecycle:** Permanent (could add cleanup later)

### Rate Limiting
**Key:** `ratelimit:{action}:{ip}`

**Data:**
```json
{
  "requests": [1730890800000, 1730890805000],
  "windowStart": 1730890800000
}
```

**Actions:** `auth` (5/min) or `chat` (20/min)

### Conversations (Updated)
Now includes visitor data:
```json
{
  "id": "uuid",
  "visitorEmail": "visitor@example.com",
  "visitorName": "John Doe",
  "visitorIp": "123.45.67.89",
  "visitorSessionId": "session-uuid",
  ...
}
```

### Messages (Updated)
Now includes IP and email:
```json
{
  "id": "uuid",
  "ip": "123.45.67.89",
  "visitorEmail": "visitor@example.com",
  ...
}
```

---

## Frontend Components

### 1. VisitorAuth.tsx (New)
Full authentication screen with:
- Name and email input
- Code sending
- Code verification
- Error handling
- Loading states
- Clean minimal dark design

### 2. LandingChat.tsx (Updated)
- Checks for existing session on load
- Shows VisitorAuth if not authenticated
- Passes session ID in headers
- Includes visitor data in requests
- 24-hour session expiry check

---

## Security Features

### Bot Detection
```typescript
const detectBot = async (c: any) => {
  const userAgent = c.req.header('user-agent') || '';
  
  // Blocked patterns:
  - /bot/i, /crawl/i, /spider/i, /scrape/i
  - /curl/i, /wget/i, /python-requests/i
  
  // Also blocks:
  - Missing user agent
  - User agent < 10 characters
}
```

### Rate Limiting Algorithm
```typescript
- Get current timestamp
- Retrieve request history for IP
- Filter requests from last 60 seconds
- Check if count >= limit
- If allowed: add new request timestamp
- Return: { allowed: boolean, remaining: number }
```

### IP Extraction
```typescript
const getClientIP = (c: any) => {
  // Priority order:
  1. x-forwarded-for header (first IP)
  2. x-real-ip header
  3. 'unknown' fallback
}
```

---

## Admin Dashboard Updates

### Conversations List
Now shows visitor information:
- Visitor name and email under each conversation
- Visible at a glance

### Conversation Detail
Expanded visitor section:
- **Visitor:** John Doe (visitor@example.com)
- **IP Address:** 123.45.67.89 (monospace font)
- Shows in conversation header area

---

## Production Considerations

### Email Service Integration

**Currently:** Codes are logged to console
```javascript
console.log(`📧 VERIFICATION CODE for ${email}: ${code}`);
```

**Production:** Integrate email service

**Recommended Services:**
- SendGrid
- AWS SES
- Resend
- Postmark

**Implementation:**
```typescript
// Replace the console.log with:
await sendEmail({
  to: email,
  subject: 'Your Verification Code',
  body: `Your verification code is: ${code}\n\nValid for 10 minutes.`
});
```

### Environment Variables Needed
```
EMAIL_SERVICE_API_KEY=your-key-here
FROM_EMAIL=noreply@shchekin.com
```

---

## Rate Limiting Details

### Auth Endpoint
- **Limit:** 5 requests per minute per IP
- **Window:** 60 seconds rolling
- **Response:** 429 Too Many Requests
- **Message:** "Too many attempts. Please try again in a minute."

### Chat Endpoint
- **Limit:** 20 messages per minute per IP
- **Window:** 60 seconds rolling
- **Response:** 429 Too Many Requests
- **Message:** "Too many messages. Please slow down."

### Cleanup
Old requests automatically removed from rate limit window on each check.

---

## Session Management

### Storage
- **Location:** localStorage (browser)
- **Key:** `visitor_session`
- **Persistence:** Survives page reloads
- **Clearing:** Auto-clears after 24 hours

### Security
- Session ID is UUID (hard to guess)
- Server validates on each request
- Session includes IP for basic validation
- `lastActiveAt` updated on each message

### Expiry
```typescript
const sessionAge = Date.now() - new Date(authenticatedAt).getTime();
const maxAge = 24 * 60 * 60 * 1000; // 24 hours

if (sessionAge >= maxAge) {
  // Session expired - require re-auth
}
```

---

## Error Messages

### User-Facing

**Authentication:**
- "Please provide both email and name"
- "Please enter a valid email address"
- "Too many attempts. Please try again in a minute."
- "Automated requests are not allowed"
- "Failed to send verification code"

**Verification:**
- "Please enter the 6-digit code"
- "No verification code found. Please request a new one."
- "Verification code expired. Please request a new one."
- "Invalid verification code"

**Chat:**
- "Authentication required. Please verify your email first."
- "Invalid or expired session. Please authenticate again."
- "Too many messages. Please slow down."

### Server Logs

**Verbose logging enabled:**
```
Auth request from IP: 123.45.67.89
Verification code generated for user@email.com: 123456 (IP: 123.45.67.89)
📧 VERIFICATION CODE for user@email.com: 123456
✅ Visitor authenticated: user@email.com (Session: uuid, IP: 123.45.67.89)
Chat message from user@email.com (John Doe) - IP: 123.45.67.89
Bot detected: Bot user agent detected (IP: 123.45.67.89)
```

---

## Testing Guide

### Manual Testing Checklist

#### Auth Flow:
- [ ] Visit site - auth screen appears
- [ ] Enter name and email
- [ ] Click "Send Verification Code"
- [ ] Check server logs for code
- [ ] Enter correct code
- [ ] Verify chat loads
- [ ] Refresh page - still logged in
- [ ] Clear localStorage - auth screen returns

#### Code Validation:
- [ ] Try wrong code - error shown
- [ ] Wait 10+ minutes - code expires
- [ ] Request new code - old one invalid

#### Rate Limiting:
- [ ] Send 6 auth requests quickly - 6th blocked
- [ ] Send 21 messages quickly - 21st blocked
- [ ] Wait 1 minute - can send again

#### Bot Detection:
- [ ] Use curl - blocked
- [ ] Use Postman with bot UA - blocked
- [ ] Use normal browser - allowed

#### Session Expiry:
- [ ] Authenticate
- [ ] Manually change `authenticatedAt` to 25 hours ago
- [ ] Refresh - forced to re-auth

#### IP Tracking:
- [ ] Send message
- [ ] Check admin dashboard
- [ ] Verify IP shown in conversation

---

## Files Modified

### New Files:
1. **`/components/VisitorAuth.tsx`** - Authentication UI component
2. **`/VISITOR_AUTH_BOT_PROTECTION.md`** - This documentation

### Modified Files:
1. **`/components/LandingChat.tsx`**
   - Added session management
   - Shows VisitorAuth when not authenticated
   - Passes session ID in headers
   - Includes visitor data in requests

2. **`/supabase/functions/server/index.tsx`**
   - Added `getClientIP()` helper
   - Added `checkRateLimit()` function
   - Added `detectBot()` function
   - Added `generateVerificationCode()` function
   - Added `/visitor-auth/send-code` endpoint
   - Added `/visitor-auth/verify-code` endpoint
   - Updated `/chat` endpoint to validate sessions
   - Added IP and visitor tracking to conversations
   - Added IP tracking to messages

3. **`/components/ConversationDetail.tsx`**
   - Added visitor fields to interface
   - Display visitor name, email, and IP in header

4. **`/components/ConversationsList.tsx`**
   - Added visitor fields to interface
   - Display visitor info under each conversation

---

## API Call Examples

### Authenticate New Visitor

**Step 1: Send Code**
```bash
curl -X POST \
  https://PROJECT.supabase.co/functions/v1/make-server-20aa4810/visitor-auth/send-code \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ANON_KEY" \
  -d '{
    "email": "test@example.com",
    "name": "Test User"
  }'
```

**Step 2: Verify Code**
```bash
curl -X POST \
  https://PROJECT.supabase.co/functions/v1/make-server-20aa4810/visitor-auth/verify-code \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ANON_KEY" \
  -d '{
    "email": "test@example.com",
    "code": "123456"
  }'
```

**Step 3: Send Chat Message**
```bash
curl -X POST \
  https://PROJECT.supabase.co/functions/v1/make-server-20aa4810/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ANON_KEY" \
  -H "X-Visitor-Session: session-uuid-from-step-2" \
  -d '{
    "conversationId": "conv_123",
    "message": "Hello!",
    "sourceUrl": "https://shchekin.com",
    "visitorEmail": "test@example.com",
    "visitorName": "Test User"
  }'
```

---

## Future Enhancements

### Possible Improvements:

1. **Email Integration**
   - SendGrid/AWS SES for actual emails
   - Beautiful HTML email templates
   - Branding and styling

2. **Advanced Bot Detection**
   - Fingerprinting (canvas, audio, fonts)
   - Behavioral analysis (mouse movement, timing)
   - CAPTCHA for suspicious activity
   - Machine learning based detection

3. **Enhanced Rate Limiting**
   - Per-user limits (not just IP)
   - Different limits for verified users
   - Exponential backoff
   - Whitelist for trusted IPs

4. **Session Features**
   - Remember me (longer sessions)
   - Multi-device session management
   - Logout functionality
   - Session history in admin

5. **Analytics**
   - Failed auth attempts tracking
   - Bot detection stats
   - Rate limit hit metrics
   - Geographic IP data

6. **Security**
   - Two-factor authentication
   - Magic links instead of codes
   - OAuth integration (Google, GitHub)
   - Passwordless phone auth

7. **Admin Controls**
   - Ban IP addresses
   - Block email domains
   - Whitelist trusted users
   - Manual session revocation

---

## Performance Considerations

### KV Store Usage
- Each auth attempt: 1 write (verification code)
- Each verification: 1 read + 1 write (session) + 1 delete (code)
- Each chat message: 1 read (session) + 1 write (update lastActive)
- Rate limiting: 1 read + 1 write per request

### Optimization Opportunities
- Cache session data in memory (server-side)
- Batch rate limit updates
- Periodic cleanup of expired sessions
- Index email for faster lookup

---

## Troubleshooting

### "Authentication required" Error
**Cause:** Missing or invalid session ID
**Fix:** Re-authenticate or check localStorage for `visitor_session`

### "Too many attempts" Error
**Cause:** Rate limit exceeded
**Fix:** Wait 60 seconds before retrying

### "Automated requests are not allowed" Error
**Cause:** Bot detection triggered
**Fix:** Use a normal browser with standard user agent

### Code Not Received
**Cause:** Currently using console logging only
**Fix:** Check server logs for the code, or integrate email service

### Session Expired
**Cause:** More than 24 hours since authentication
**Fix:** Re-authenticate with email verification

---

## Summary

✅ Email verification required before chat  
✅ IP address tracking for all visitors  
✅ Bot detection and blocking  
✅ Rate limiting (5 auth/min, 20 messages/min)  
✅ 24-hour session management  
✅ Visitor info in admin dashboard  
✅ Conversation and message tracking  
✅ Secure session validation  
✅ User-friendly auth experience  
✅ Comprehensive error handling  

## System Status: Fully Operational

The visitor authentication and bot protection system is complete and ready for use. Remember to integrate an email service for production deployment!
