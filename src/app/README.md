# shchekin.com - Alex Shchekin AI

An intelligent portfolio website featuring **Alex Shchekin AI** — a sophisticated digital counterpart that represents Alex's expertise in healthcare IT, AI systems, and human-centered design.

## Philosophy

This isn't a chatbot. It's a **digital reflection** of Alex's thinking — bridging technical depth (FHIR, HITRUST, AI ethics) with human warmth (family, empathy, global perspective).

**Core Belief:** Innovation starts with empathy. The best systems honor both structure and humanity.

## Features

### 🧠 Alex Shchekin AI (Digital Counterpart)
- **Intelligent persona** - Not an assistant, a digital reflection of Alex's mind
- **Technical expertise** - Healthcare IT (FHIR, HL7, HIPAA, HITRUST), AI systems, data architecture
- **Human connection** - Warm, cultured, philosophically grounded conversations
- **OpenAI GPT-4o** - Powered by advanced language models
- **Intent detection** - Identifies collaboration opportunities, consultation requests
- **Lead intelligence** - Captures emails, qualifies conversations

### 📊 Admin Dashboard (No Login Required)
- **Conversation management** - View, filter, and search all conversations
- **Live chat takeover** - Respond directly as Alex (manual mode)
- **Real-time analytics** - Sessions, intent breakdown, engagement metrics
- **Knowledge base** - Add reference materials and project details
- **AI persona control** - Edit system prompt, refine the AI's voice
- **Public access** - Click "Admin" to access instantly (no authentication)

### 🔄 n8n Automations
- **Lead Capture** - Notifications when emails are detected
- **High-Intent Detection** - Alerts for booking/meeting requests
- **Transcript Archival** - Automatic conversation summaries
- **VIP Escalation** - Priority alerts for sensitive keywords

## Tech Stack

- **Frontend**: React, Tailwind CSS
- **Backend**: Hono (Deno), Supabase Edge Functions
- **AI**: OpenAI GPT-4o / GPT-4o-mini
- **Database**: Supabase (Key-Value Store)
- **Auth**: Supabase Auth
- **Automation**: n8n webhooks

## Getting Started

### Prerequisites

The following environment variables are already configured:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `OPENAI_API_KEY`

### Optional: Configure n8n Webhooks

To enable automation workflows, set these environment variables:

```bash
N8N_WEBHOOK_LEAD_CAPTURE=https://your-n8n-instance.com/webhook/lead-capture
N8N_WEBHOOK_HIGH_INTENT=https://your-n8n-instance.com/webhook/high-intent
N8N_WEBHOOK_ARCHIVE=https://your-n8n-instance.com/webhook/archive
N8N_WEBHOOK_VIP_ALERT=https://your-n8n-instance.com/webhook/vip-alert
```

## Usage

### Landing Experience

**Minimal, intentional design:**
- Family coat of arms centered on dark background
- No text, no navigation — just presence
- Start a conversation by typing below the shield
- AI introduces itself as Alex's digital counterpart

### Admin Dashboard

**Instant access** - Click "Admin" in top-left corner (no login required)

⚠️ **Note:** Authentication is currently disabled. All conversations and settings are publicly accessible. Re-enable auth before production if needed.

#### Admin Features:

**Conversations Tab**
- View all conversations with real-time updates
- Filter by status (open/closed) or priority
- Search by URL, intent, or conversation ID
- Click any conversation to view details
- Use "Take Over Chat" to respond as Alex
- Close conversations to trigger archive webhook

**Analytics Tab**
- Total sessions and conversations
- Open and priority conversation counts
- Intent breakdown with visual charts
- Conversion metrics

**Knowledge Tab**
- Create/edit knowledge snippets
- Add markdown content for the AI to reference
- Tag snippets for organization
- Toggle active/inactive status

**Settings Tab**
- Edit the system prompt that defines AI behavior
- View current AI model configuration
- Check n8n webhook integration status

## n8n Workflow Setup

### Workflow 1: Lead Capture

**Trigger**: Webhook - `POST /webhook/lead-capture`

**Payload**:
```json
{
  "conversationId": "uuid",
  "lead": {
    "id": "uuid",
    "email": "user@example.com",
    "conversationId": "uuid",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

**Suggested Actions**:
1. Send email notification to Alex
2. Create entry in CRM (if configured)
3. Post to Slack/Telegram
4. Enrich lead data with Clearbit (optional)

---

### Workflow 2: High-Intent Detection

**Trigger**: Webhook - `POST /webhook/high-intent`

**Payload**:
```json
{
  "conversationId": "uuid",
  "message": "I'd like to schedule a meeting...",
  "intent": "book_call"
}
```

**Suggested Actions**:
1. Create task in Notion/Asana
2. Send Calendly link via email
3. Set reminder for 24h follow-up
4. Update conversation priority in dashboard

---

### Workflow 3: Transcript Archival

**Trigger**: Webhook - `POST /webhook/archive`

**Payload**:
```json
{
  "conversationId": "uuid",
  "conversation": {
    "id": "uuid",
    "startedAt": "2024-01-01T00:00:00Z",
    "closedAt": "2024-01-01T01:00:00Z",
    "status": "closed",
    "intent": "inquiry",
    "priority": false
  },
  "messages": [
    {
      "id": "uuid",
      "role": "user",
      "content": "Hello...",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

**Suggested Actions**:
1. Generate AI summary of conversation
2. Extract key points and action items
3. Store transcript in long-term storage
4. Update analytics dashboard
5. Send weekly digest to Alex

---

### Workflow 4: VIP Escalation

**Trigger**: Webhook - `POST /webhook/vip-alert`

**Payload**:
```json
{
  "conversationId": "uuid",
  "message": "This is urgent - press inquiry...",
  "keywords": ["vip keyword detected"]
}
```

**Suggested Actions**:
1. Send SMS to Alex
2. Push notification to mobile
3. Flag conversation as priority in dashboard
4. Send immediate email alert

## API Endpoints

### Public Endpoints

```bash
# Create new conversation
POST /make-server-20aa4810/conversations
Body: { sourceUrl, utm }

# Send message and get AI response
POST /make-server-20aa4810/conversations/:id/messages
Body: { content, role: "user" }

# Get conversation with messages
GET /make-server-20aa4810/conversations/:id
```

### Admin Endpoints (no auth required - currently public)

⚠️ **Security Note:** Authentication is currently disabled. Re-enable before production.

```bash
# Get all conversations
GET /make-server-20aa4810/admin/conversations

# Close conversation
POST /make-server-20aa4810/admin/conversations/:id/close

# Send message as admin (takeover)
POST /make-server-20aa4810/admin/conversations/:id/takeover
Body: { content }

# Get analytics
GET /make-server-20aa4810/admin/analytics

# Knowledge snippets
GET /make-server-20aa4810/admin/knowledge
POST /make-server-20aa4810/admin/knowledge
DELETE /make-server-20aa4810/admin/knowledge/:id

# Settings
GET /make-server-20aa4810/admin/settings
POST /make-server-20aa4810/admin/settings/:key
Body: { value }
```

**To re-enable authentication:** Restore `requireAuth` middleware in `/supabase/functions/server/index.tsx` for admin routes.

## Data Structure

The application uses Supabase Key-Value store with the following structure:

```
conversation:{uuid} → Conversation metadata
messages:{conversationId} → Array of messages
lead:{uuid} → Lead information
knowledge:{uuid} → Knowledge snippet
settings:{key} → Setting value
analytics:{date} → Daily analytics
```

## Customization

### Updating the System Prompt

1. Go to Admin Dashboard > Settings
2. Edit the system prompt textarea
3. Click "Save Changes"
4. Changes take effect immediately for new conversations

### Adding Knowledge Snippets

1. Go to Admin Dashboard > Knowledge
2. Click "Add Snippet"
3. Fill in title, content (markdown), and tags
4. Mark as "Active" to make visible to AI
5. Save

### Modifying AI Behavior

The agent automatically:
- Uses GPT-4o-mini for quick responses
- Switches to GPT-4o for long/complex messages
- Detects emails and triggers lead capture

---

## AI Persona Documentation

### 📖 Complete Guides Available:

**`/AI_PERSONA.md`** — **Complete persona guide** (RECOMMENDED)
- Full identity, philosophy, and voice guidelines
- Knowledge domains and technical expertise
- Conversation patterns and examples
- Edge cases and troubleshooting

**`/TRAINING_GUIDE.md`** — **AI training and customization**
- How to update the AI's knowledge
- Where prompts are stored
- Testing and refinement
- Advanced customization

**`/QUICK_REFERENCE.md`** — **Quick-start card**
- Test messages to try
- Common tasks
- File locations
- Troubleshooting

### 🎯 Current AI Persona:

**Alex Shchekin AI** — Digital counterpart, not assistant

**Tone:** Intelligent, calm, genuine, cultured, philosophically grounded

**Expertise:**
- Healthcare IT (FHIR, HL7, HIPAA, HITRUST)
- AI systems design and ethics
- Data architecture and governance
- Product design and innovation

**Projects:**
- Careverse (healthcare interoperability platform)
- NLS (natural language systems)
- Healthcare innovation initiatives

**Philosophy:** "Innovation starts with empathy. The best systems honor both structure and humanity."

### 🔧 Customizing the AI:

**Easy way:** Admin → Settings → Edit system prompt → Save

**Advanced:** See `/AI_PERSONA.md` for conversation patterns, knowledge domain expansion, and voice refinement

---

## Project Structure

```
├── AI_PERSONA.md              # Complete AI persona guide ⭐
├── TRAINING_GUIDE.md          # AI training documentation
├── QUICK_REFERENCE.md         # Quick-start reference card
├── README.md                  # This file
├── App.tsx                    # Main application component
├── components/
│   ├── LandingChat.tsx        # Minimal landing page with AI chat
│   ├── AdminDashboard.tsx     # Admin interface (no login)
│   ├── ConversationsList.tsx  # Conversation management
│   ├── Analytics.tsx          # Analytics dashboard
│   ├── KnowledgeManager.tsx   # Knowledge base editor
│   └── SettingsPanel.tsx      # System prompt editor
├── supabase/functions/server/
│   ├── index.tsx              # Backend API + AI logic
│   └── kv_store.tsx           # Database utilities
└── n8n-workflows/             # Automation workflow templates
```

---

## Testing the AI

Try these messages to experience the persona:

1. **"Who are you?"** — Introduction as digital counterpart
2. **"Tell me about Alex's healthcare work"** — Careverse, FHIR, interoperability
3. **"What's your view on AI ethics?"** — Philosophical depth
4. **"How does Alex approach innovation?"** — Values and methodology
5. **"Can we connect?"** — Calendly link offer

**Expected:** Thoughtful, complete sentences. Technical literacy. Warm but intelligent. Elevated conversation.

---

## Status

✅ **Landing Page:** Family shield, minimal design
✅ **AI Persona:** Alex Shchekin AI active
✅ **Admin Access:** Public (no login)
✅ **OpenAI:** Connected (GPT-4o / GPT-4o-mini)
✅ **Conversations:** Tracked and stored
✅ **Analytics:** Active
✅ **n8n Webhooks:** Ready for integration

---

## Support & Documentation

- **AI Persona:** `/AI_PERSONA.md`
- **Training:** `/TRAINING_GUIDE.md`
- **Quick Ref:** `/QUICK_REFERENCE.md`
- **Architecture:** `/ARCHITECTURE.md`
- **Setup:** `/SETUP_CHECKLIST.md`
- **Testing:** `/OPENAI_CONNECTION_TEST.md`

---

**Built with empathy. Designed for connection. Technically rigorous and deeply humane.**

— Alex Shchekin AI
- Identifies high-intent keywords for escalation
- Flags VIP keywords for priority alerts

## Best Practices

### For Visitors:
- Use the chat bubble for quick questions
- Try inline chat on Contact/Work pages for context-specific questions
- Provide your email to receive follow-ups

### For Admins:
- Check dashboard daily for new conversations
- Use "Take Over" for personalized responses
- Keep knowledge base updated with latest info
- Monitor analytics to improve conversion rates
- Close conversations to trigger archival and keep dashboard clean

## Troubleshooting

### Chat not responding:
- Check that `OPENAI_API_KEY` is configured
- Verify Supabase connection in browser console
- Check server logs for API errors

### Admin dashboard not loading:
- Clear browser cache and reload
- Verify you're signed in with valid credentials
- Check browser console for auth errors

### n8n webhooks not triggering:
- Verify webhook URLs are configured as environment variables
- Check n8n workflow is active and listening
- Test webhook endpoints with curl or Postman
- Review server logs for webhook call failures

## Security Notes

⚠️ **Important**: This application is designed for prototyping and development purposes. For production use:

- Enable Row Level Security (RLS) policies in Supabase
- Implement rate limiting on API endpoints
- Use HTTPS only
- Regularly rotate API keys
- Monitor for suspicious activity
- Review and audit admin access logs

## Support

For questions or issues:
1. Check the troubleshooting section above
2. Review server logs in Supabase dashboard
3. Test API endpoints directly with curl
4. Contact hello@shchekin.com

## License

© 2024 Alex Shchekin. All rights reserved.
