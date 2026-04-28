# AI Model Testing Guide

## Overview
This guide explains how to test all AI models integrated into the Alex Shchekin website to ensure proper functionality and API connectivity.

## Available Models

### OpenAI Models
1. **GPT-4o** - Most capable model, best for complex reasoning
2. **GPT-4o Mini** - Fast and efficient, default fallback model

### Anthropic Claude Models
3. **Claude 3.5 Sonnet** - Thoughtful and nuanced responses
4. **Claude 3.5 Haiku** - Quick responses, efficient

### Google Gemini Models
5. **Gemini 1.5 Pro** - Advanced reasoning capabilities
6. **Gemini 1.5 Flash** - Lightning fast responses

## Testing Methods

### Method 1: Admin Dashboard Model Tester (Recommended)

1. **Access Admin Dashboard**
   - Navigate to `/#admin` in your browser
   - Or click the "Admin" link if available

2. **Open Model Test Tab**
   - Click on "Model Test" in the sidebar
   - You'll see a list of all 6 AI models

3. **Run Tests**
   - **Test All Models**: Click "Test All Models" to test all models sequentially
   - **Test Individual Model**: Click the "Test" button next to any specific model
   - **Custom Message**: Modify the test message before testing

4. **Interpret Results**
   - ✅ **Green/Success**: Model is working correctly, API key is valid
   - ❌ **Red/Error**: Model failed - check error message for details
   - 🔄 **Blue/Testing**: Model is currently being tested
   - ⏱️ **Response Time**: Shows how fast the model responded

### Method 2: Frontend Chat Interface

1. **Access Chat Interface**
   - Go to the main landing page
   - You'll see the Perplexity-style chat interface

2. **Select Model**
   - Click on the current model name at the top (default: "GPT-4o Mini")
   - A dropdown will appear showing all 6 models
   - Click on any model to select it

3. **Send Test Message**
   - Type a simple message like "Hello, can you introduce yourself?"
   - Press Enter or click Send
   - The response will show which model was used

4. **Test Each Model**
   - Repeat the process for each of the 6 models
   - Each successful response confirms the model is working

### Method 3: Keyboard Shortcuts

Available keyboard shortcuts in the chat interface:
- **⌘K / Ctrl+K**: Open shortcuts menu
- **⌘, / Ctrl+,**: Open settings panel
- **⌘A / Ctrl+A**: Toggle Avatar Chat (voice responses)

## API Key Configuration

### Required Environment Variables

The system requires these API keys to be configured in Supabase:

1. **OPENAI_API_KEY**
   - Format: `sk-proj-...` (starts with sk-proj- or sk-)
   - Required for: GPT-4o, GPT-4o Mini
   - Get from: https://platform.openai.com/api-keys

2. **ANTHROPIC_API_KEY**
   - Format: `sk-ant-...` (starts with sk-ant-)
   - Required for: Claude 3.5 Sonnet, Claude 3.5 Haiku
   - Get from: https://console.anthropic.com/

3. **GOOGLE_API_KEY**
   - Format: `AIza...` (starts with AIza)
   - Required for: Gemini 1.5 Pro, Gemini 1.5 Flash
   - Get from: https://makersuite.google.com/app/apikey

### How to Add API Keys

1. **Via Supabase Dashboard**
   - Go to your Supabase project
   - Navigate to Settings → Edge Functions → Secrets
   - Add each key as a secret environment variable

2. **Check Current Keys**
   - The Model Tester will show specific errors if keys are missing
   - Error messages indicate which API key needs to be configured

## Expected Behavior

### Successful Response
- Model returns a coherent response
- Response time is displayed
- No error messages

### Model Unavailable (API Key Missing)
- System automatically falls back to GPT-4o-mini
- User sees informational message about fallback
- No error spam in logs (working as designed)

### Model Error (API Key Invalid)
- Error message displayed to user
- Specific error details shown in Model Tester
- Logs show authentication failure

## Fallback Mechanism

The system implements intelligent fallback:

1. User selects any model (e.g., Claude 3.5 Sonnet)
2. If API key is missing/invalid → automatically falls back to GPT-4o-mini
3. User is notified: "Model unavailable, using GPT-4o-mini"
4. Conversation continues seamlessly

This ensures the chat always works even if some API keys aren't configured.

## Testing Checklist

### Quick Test (5 minutes)
- [ ] Access admin dashboard at `/#admin`
- [ ] Navigate to "Model Test" tab
- [ ] Click "Test All Models"
- [ ] Review results - note which models are working
- [ ] Verify at least GPT-4o-mini is working (required)

### Comprehensive Test (15 minutes)
- [ ] Test each OpenAI model individually
- [ ] Test each Claude model individually  
- [ ] Test each Gemini model individually
- [ ] Test frontend model switcher
- [ ] Send test messages with each model
- [ ] Verify response times are acceptable
- [ ] Test fallback behavior (select unavailable model)
- [ ] Test keyboard shortcuts (⌘K, ⌘,, ⌘A)

### Feature Tests
- [ ] Test file upload with different models
- [ ] Test voice input with different models
- [ ] Test avatar chat with different models
- [ ] Test language selection
- [ ] Test font size controls

## Troubleshooting

### All Models Failing
**Problem**: No models are responding
**Solution**: 
- Check OPENAI_API_KEY is configured
- Verify Supabase Edge Functions are deployed
- Check browser console for errors

### Specific Model Failing
**Problem**: One model (e.g., Claude) not working
**Solution**:
- Check that specific API key (ANTHROPIC_API_KEY)
- Verify key format is correct
- Check API provider's status page
- Review error message in Model Tester

### Slow Response Times
**Problem**: Models taking too long to respond
**Solution**:
- Check your internet connection
- Try a different model (Haiku, Flash are faster)
- Check API provider's status
- Consider response time is normal (2-5 seconds typical)

### Avatar Not Speaking
**Problem**: Avatar chat enabled but no voice
**Solution**:
- Toggle avatar off and on (⌘A)
- Check browser allows audio playback
- Try different browser
- Check system volume

## Best Practices

1. **Start with Model Tester**: Always use the Admin Dashboard Model Tester first
2. **Test After Configuration**: Run full test after adding/updating API keys
3. **Monitor Response Times**: Track which models are fastest for your use case
4. **Use Fallbacks**: Don't rely on a single provider
5. **Regular Testing**: Test models periodically to catch issues early

## Social Links Visibility

The social links (LinkedIn, Facebook, X/Twitter) are now **fully visible** at the top of the chat interface:
- Previously hidden with 20% opacity
- Now always visible for easy access
- Hover effects still work
- Links to Alex's social profiles

## Recent Updates

### Latest Changes (Current Session)
✅ Social links made fully visible
✅ Added ⌘A keyboard shortcut for avatar toggle
✅ Created comprehensive Model Tester component
✅ Added Model Test tab to Admin Dashboard
✅ Improved error handling with informational logging
✅ Synchronized error messages between frontend and backend
✅ Automatic fallback to GPT-4o-mini when models unavailable

## Support

If you encounter issues:
1. Check this guide first
2. Review error messages in Model Tester
3. Check browser console for detailed logs
4. Verify all API keys are properly configured
5. Test with default model (GPT-4o-mini) to isolate issue
