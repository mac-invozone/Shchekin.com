# API Key Configuration Guide

## Overview
The AI assistant supports multiple AI providers. Each provider requires its own API key to be configured in the environment variables.

## Current Status
✅ **OpenAI** - Configured and working (GPT-4o, GPT-4o Mini)
❌ **Anthropic** - API key invalid or expired
❌ **Google** - Configuration unknown

## Error Messages Explained

### Anthropic (Claude) Errors

#### "invalid x-api-key"
**Problem**: The Anthropic API key is either:
- Invalid or expired
- Incorrectly formatted
- Not set correctly in environment variables

**Solution**:
1. Get a valid API key from https://console.anthropic.com/
2. Verify the key starts with `sk-ant-`
3. Update the `ANTHROPIC_API_KEY` environment variable
4. Ensure there are no extra spaces or quotes around the key

#### How to Fix Anthropic API Key
```bash
# Format: sk-ant-api03-...
ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxxxxxxxxxxxxxx
```

### Google (Gemini) Errors

#### "API_KEY_INVALID"
**Problem**: The Google API key is either:
- Invalid or expired
- Doesn't have the Generative Language API enabled
- Not set correctly in environment variables

**Solution**:
1. Get a valid API key from https://console.cloud.google.com/
2. Enable the Generative Language API
3. Update the `GOOGLE_API_KEY` environment variable
4. Ensure there are no extra spaces or quotes around the key

#### How to Fix Google API Key
```bash
# Google API keys are typically 39 characters
GOOGLE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

## Checking Your API Keys

### In Supabase Edge Functions
1. Go to your Supabase project dashboard
2. Navigate to **Edge Functions** → **Secrets**
3. Check that these secrets are set:
   - `ANTHROPIC_API_KEY`
   - `GOOGLE_API_KEY`
   - `OPENAI_API_KEY` (already working)

### Verifying Format

**Anthropic (Claude)**:
- Should start with: `sk-ant-`
- Example: `sk-ant-api03-...`
- Length: Varies, typically ~100+ characters

**Google (Gemini)**:
- Should start with: `AIza`
- Example: `AIzaSy...`
- Length: 39 characters

**OpenAI (GPT)**:
- Should start with: `sk-`
- Example: `sk-proj-...` or `sk-...`
- Length: Varies

## Testing API Keys

### From Supabase Dashboard
You can test if your keys are working by checking the server logs when you try to use a specific model.

### Error Detection
The system now includes smart error detection:
- ✅ Validates API key format before making requests
- ✅ Provides specific error messages for each issue
- ✅ Suggests fixes in the chat interface
- ✅ Logs detailed information in server console

## Getting New API Keys

### Anthropic Claude
1. Visit: https://console.anthropic.com/
2. Sign up or log in
3. Go to **API Keys** section
4. Create a new key or copy existing one
5. Add credits to your account if needed

### Google Gemini
1. Visit: https://console.cloud.google.com/
2. Create a new project or select existing one
3. Enable **Generative Language API**
4. Go to **APIs & Services** → **Credentials**
5. Create an **API Key**
6. (Optional) Restrict the key to Generative Language API only

### OpenAI GPT
1. Visit: https://platform.openai.com/
2. Sign up or log in
3. Go to **API Keys** section
4. Create a new key
5. Add billing information if needed

## Setting Environment Variables in Supabase

### Method 1: Via Dashboard
1. Go to Supabase Dashboard
2. Navigate to **Project Settings** → **Edge Functions**
3. Add/Update secrets:
   - Name: `ANTHROPIC_API_KEY`
   - Value: Your Anthropic API key (without quotes)
4. Repeat for `GOOGLE_API_KEY`
5. Deploy your edge functions after updating

### Method 2: Via CLI
```bash
# Set Anthropic key
supabase secrets set ANTHROPIC_API_KEY=sk-ant-api03-xxxxx

# Set Google key
supabase secrets set GOOGLE_API_KEY=AIzaSyxxxxx

# Verify secrets are set
supabase secrets list
```

## Fallback Behavior

If a provider's API key is not configured or invalid:
1. ❌ The system will detect the error
2. 💬 Display a helpful error message in the chat
3. 💡 Suggest switching to OpenAI models
4. ✅ OpenAI models will continue to work

**Models by Provider:**
- **OpenAI**: GPT-4o, GPT-4o Mini ✅
- **Anthropic**: Claude 3.5 Sonnet, Claude 3.5 Haiku ❌
- **Google**: Gemini 1.5 Pro, Gemini 1.5 Flash ❓

## Troubleshooting Checklist

- [ ] API key is copied correctly (no spaces, no quotes)
- [ ] API key starts with correct prefix
- [ ] API key has not expired
- [ ] Account has available credits/billing enabled
- [ ] Environment variable name is exact (case-sensitive)
- [ ] Edge functions were redeployed after setting secrets
- [ ] No typos in the key
- [ ] Key has necessary permissions/scopes

## Quick Fix

**If you're seeing Anthropic errors:**
1. Switch to OpenAI models (GPT-4o or GPT-4o Mini) - these work perfectly
2. Fix your Anthropic API key later when needed
3. The chat will continue working with OpenAI models

**Current Status**: OpenAI models are fully functional and provide excellent quality responses.

## Support

- **Anthropic**: https://docs.anthropic.com/
- **Google**: https://ai.google.dev/
- **OpenAI**: https://platform.openai.com/docs/

## Recent Improvements

✅ Enhanced error detection for invalid API keys
✅ Format validation before API calls
✅ User-friendly error messages with solutions
✅ Detailed server logging for debugging
✅ Automatic fallback suggestions to working models
