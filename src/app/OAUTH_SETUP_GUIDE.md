# OAuth Setup Guide

This guide explains how to configure Google and Apple OAuth authentication for visitor sign-in.

## Features Added

✅ **Cancel Button** - Users can now cancel the sign-in process and return to anonymous chat
✅ **Google Sign In** - One-click authentication with Google accounts
✅ **Apple Sign In** - One-click authentication with Apple ID
✅ **Email Verification** - Existing email-based verification still works

## Important: OAuth Provider Configuration Required

The OAuth buttons have been added to the UI, but **you must configure the providers in Supabase** before they will work.

### Google OAuth Setup

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** → **Providers**
3. Find **Google** in the provider list
4. Click **Enable**
5. Follow the instructions at: https://supabase.com/docs/guides/auth/social-login/auth-google

You'll need to:
- Create a Google Cloud project
- Enable Google+ API
- Create OAuth 2.0 credentials
- Add authorized redirect URIs:
  - `https://<your-project-ref>.supabase.co/auth/v1/callback`
- Copy Client ID and Client Secret to Supabase

### Apple OAuth Setup

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** → **Providers**
3. Find **Apple** in the provider list
4. Click **Enable**
5. Follow the instructions at: https://supabase.com/docs/guides/auth/social-login/auth-apple

You'll need to:
- Join the Apple Developer Program
- Create an App ID and Services ID
- Configure Sign In with Apple
- Generate a private key
- Add authorized redirect URIs:
  - `https://<your-project-ref>.supabase.co/auth/v1/callback`

## How It Works

### User Flow

1. **Anonymous Chat** - Users can chat without signing in (unlimited messages)
2. **Optional Sign In** - After 3+ messages, they see a prompt to save their conversation
3. **Three Sign-In Options:**
   - **Google** - One-click with existing Google account
   - **Apple** - One-click with Apple ID
   - **Email** - Enter name + email, receive 6-digit verification code
4. **Cancel Anytime** - Users can close the auth modal and continue chatting anonymously

### Technical Implementation

#### Frontend (`/components/VisitorAuth.tsx`)
- Added Google and Apple OAuth buttons using Supabase Auth
- Added cancel button (X in top-right corner)
- OAuth callback handler to detect returning users
- Creates visitor session after successful OAuth

#### Backend (`/supabase/functions/server/index.tsx`)
- New endpoint: `/visitor-auth/oauth-session`
- Creates visitor session from OAuth user data
- Stores session in KV store like email verification

#### Session Management
- All three methods (Google, Apple, Email) create the same visitor session format
- Sessions stored in localStorage for 24 hours
- Backend validates sessions via `visitorsession:${sessionId}` key

## Testing

### Before OAuth Configuration
- OAuth buttons will show "provider is not enabled" error
- Email verification will still work
- Users can cancel and continue anonymously

### After OAuth Configuration
1. Click "Continue with Google" or "Continue with Apple"
2. You'll be redirected to provider's consent screen
3. After approval, redirected back to your site
4. Session automatically created and chat continues as authenticated user

## Benefits

1. **Faster Sign-In** - One click vs typing email + code
2. **Higher Conversion** - People trust Google/Apple more than giving email
3. **Better UX** - No waiting for verification codes
4. **Flexibility** - Three options suit different user preferences
5. **Optional** - Users can skip entirely and chat anonymously

## Security Notes

- OAuth uses Supabase's secure token exchange
- No passwords stored in your database
- Sessions validated on every chat message
- 24-hour session expiry for security
- Bot detection and rate limiting still apply

## What Happens Without Setup?

If you don't configure OAuth providers:
- Google/Apple buttons will show errors when clicked
- Email verification will continue working normally
- Users can cancel and use anonymous chat
- No impact on existing functionality

The system gracefully degrades - OAuth is an enhancement, not a requirement.

## Next Steps

1. **Test Current State** - Try the cancel button and email verification
2. **Configure Google** - Follow the guide above if you want Google login
3. **Configure Apple** - Follow the guide above if you want Apple login
4. **Remove Buttons** - If you don't want OAuth, remove the buttons from `VisitorAuth.tsx`

## Support

- Supabase OAuth Docs: https://supabase.com/docs/guides/auth/social-login
- Google Setup: https://supabase.com/docs/guides/auth/social-login/auth-google
- Apple Setup: https://supabase.com/docs/guides/auth/social-login/auth-apple
