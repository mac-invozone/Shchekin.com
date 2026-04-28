# OpenAI Connection Test Guide

## ✅ OpenAI Integration Status

The chat system is **fully connected to OpenAI** and ready to use!

## How It Works

### Frontend (LandingChat.tsx)
1. User types a message and clicks send
2. Message is sent to `/make-server-20aa4810/chat` endpoint
3. Includes: conversationId, message content, source URL
4. Displays loading indicator while waiting for response
5. Shows AI response in chat interface

### Backend (server/index.tsx)
1. Receives chat message via POST `/chat` endpoint
2. Creates or retrieves conversation from KV store
3. Builds message history for context
4. Calls OpenAI API with:
   - Model: `gpt-4o-mini` (default) or `gpt-4o` (for long messages)
   - Temperature: 0.7
   - Max tokens: 1000
5. Stores conversation and messages
6. Analyzes intent and triggers webhooks if needed
7. Returns AI response to frontend

## Environment Variable

Make sure `OPENAI_API_KEY` is set in your Supabase Edge Function secrets.

✅ **Already provided**: The user confirmed OPENAI_API_KEY is already set.

## Testing the Connection

### 1. Open the Application
Navigate to your application URL

### 2. Send a Test Message
Type something like:
- "Hello, who are you?"
- "Tell me about Alex's work"
- "What services do you offer?"

### 3. Expected Behavior
- ✅ Your message appears immediately
- ✅ Loading indicator shows "Thinking..."
- ✅ AI responds within 2-5 seconds
- ✅ Response is contextual and helpful

### 4. Check Console Logs
Open browser DevTools (F12) and check Console for:
```
Chat initialized with conversation ID: conv_...
Sending message to OpenAI via server: {...}
Received response from OpenAI: {...}
```

## Error Handling

### If Connection Fails

**Error Message Shown:**
"Sorry, I encountered an error: [error details]"

**Common Issues:**

1. **OPENAI_API_KEY not set**
   - Error: "OpenAI API key not configured"
   - Fix: Add OPENAI_API_KEY to Supabase secrets

2. **Invalid API Key**
   - Error: "OpenAI API error: 401 Unauthorized"
   - Fix: Verify API key is correct and active

3. **Rate Limit**
   - Error: "OpenAI API error: 429 Too Many Requests"
   - Fix: Wait a moment or upgrade OpenAI plan

4. **Network Error**
   - Error: "Failed to send message"
   - Fix: Check internet connection and server status

## Features Enabled

✅ **AI Conversation**: Real-time chat with OpenAI GPT models
✅ **Context Retention**: Maintains conversation history
✅ **Intent Analysis**: Detects high-intent keywords (meeting, booking, etc.)
✅ **Lead Capture**: Extracts email addresses automatically
✅ **Webhook Triggers**: Sends data to n8n workflows
✅ **Analytics Tracking**: Records sessions and intents
✅ **Family Safe**: Content filtering via system prompt

## System Prompt

The AI assistant is configured to:
- Be warm, intelligent, and efficient
- Help visitors learn about Alex's work and services
- Qualify leads by understanding scope, timeline, and needs
- Offer Calendly link for scheduling
- Suggest booking calls for complex requests
- Always end with actionable next steps

## Model Selection

- **Short messages** (< 500 chars): Uses `gpt-4o-mini` (faster, cheaper)
- **Long messages** (≥ 500 chars): Uses `gpt-4o` (more capable)

## Conversation Tracking

Each conversation:
- Gets a unique UUID
- Stores all messages in KV store
- Tracks metadata (source URL, intent, priority)
- Can be viewed in Admin Dashboard
- Triggers webhooks for important events

## Testing Checklist

- [ ] Send a simple greeting message
- [ ] Ask about Alex's services
- [ ] Request to book a meeting (test high-intent detection)
- [ ] Provide an email address (test lead capture)
- [ ] Send multiple messages to test conversation context
- [ ] Check Admin Dashboard to see conversation logged
- [ ] Verify response quality and tone
- [ ] Test error handling (disconnect internet briefly)

## Success Indicators

✅ **Working Properly If:**
- Messages send and receive responses within seconds
- Responses are coherent and contextual
- Conversation ID persists across messages
- No error messages appear
- Responses match the configured personality/tone
- Console shows successful API calls

## Next Steps

Once confirmed working:
1. Test various conversation scenarios
2. Review responses for quality/accuracy
3. Adjust system prompt if needed (via Admin → Settings)
4. Set up n8n webhooks for automation
5. Monitor analytics in Admin Dashboard

---

**Note**: The system is already configured and ready to use. Just start chatting to test the OpenAI connection!
