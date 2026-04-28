# n8n Workflow Setup Guide

This directory contains ready-to-import n8n workflows for automating the shchekin.com AI agent system.

## Quick Start

### 1. Import Workflows

1. Open your n8n instance
2. Click "Add Workflow" → "Import from File"
3. Import each JSON file:
   - `1-lead-capture.json`
   - `2-high-intent.json`
   - `3-archive.json`
   - `4-vip-alert.json`

### 2. Configure Credentials

Each workflow requires some credentials. Set these up in n8n:

#### Email Credentials (for all workflows)
- Type: SMTP
- Host: your-smtp-server.com
- Port: 587
- User: notifications@shchekin.com
- Password: your-password

#### OpenAI (for Workflow 3 - Archive)
- Type: OpenAI
- API Key: your-openai-api-key

#### Notion (for Workflow 2 - High Intent) - Optional
- Type: Notion API
- API Key: your-notion-integration-token
- Database ID: Set as environment variable `NOTION_DATABASE_ID`

#### Slack (for Workflows 1 and 4) - Optional
- Type: Webhook
- URL: Set as environment variable `SLACK_WEBHOOK_URL`

#### Telegram (for Workflow 4) - Optional
- Bot URL: Set as environment variable `TELEGRAM_BOT_URL`
- Chat ID: Set as environment variable `TELEGRAM_CHAT_ID`

### 3. Environment Variables

Set these in your n8n instance:

```bash
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# OpenAI (for summary generation)
OPENAI_API_KEY=your-openai-key

# Optional integrations
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
TELEGRAM_BOT_URL=https://api.telegram.org/botYOUR_BOT_TOKEN/sendMessage
TELEGRAM_CHAT_ID=your-chat-id
NOTION_DATABASE_ID=your-database-id
```

### 4. Activate Workflows

1. Open each imported workflow
2. Click "Active" toggle in top right
3. Copy the webhook URL from the webhook node
4. Add webhook URLs to your application's environment variables

### 5. Connect to Application

In your shchekin.com application, set these environment variables:

```bash
N8N_WEBHOOK_LEAD_CAPTURE=https://your-n8n.com/webhook/lead-capture
N8N_WEBHOOK_HIGH_INTENT=https://your-n8n.com/webhook/high-intent
N8N_WEBHOOK_ARCHIVE=https://your-n8n.com/webhook/archive
N8N_WEBHOOK_VIP_ALERT=https://your-n8n.com/webhook/vip-alert
```

## Workflow Details

### Workflow 1: Lead Capture

**Triggers when:** Email detected in conversation

**Actions:**
1. ✉️ Send email notification to Alex
2. 💬 Post to Slack (if configured)
3. 💾 Store lead in database

**Customization:**
- Change notification email recipients
- Add SMS notification
- Integrate with your CRM (Salesforce, HubSpot, etc.)
- Add lead enrichment with Clearbit

---

### Workflow 2: High Intent Detection

**Triggers when:** Keywords like "meeting", "proposal", "book", "schedule"

**Actions:**
1. ✉️ Send urgent email to Alex
2. 📝 Create task in Notion
3. ⏰ Wait 24 hours
4. 📧 Send automated follow-up

**Customization:**
- Change task creation to Asana, Trello, or other PM tools
- Adjust follow-up timing
- Add Calendly link automation
- Customize follow-up email template

---

### Workflow 3: Transcript Archival

**Triggers when:** Conversation is closed by admin

**Actions:**
1. 🤖 Generate AI summary with OpenAI
2. 💾 Store transcript in archive table
3. 📊 Extract and store metrics
4. 📈 Update analytics dashboard

**Customization:**
- Change AI model (GPT-4, Claude, etc.)
- Add weekly digest emails
- Export to Google Sheets for reporting
- Generate PDF transcripts
- Send to Google Drive or Dropbox

---

### Workflow 4: VIP Alert

**Triggers when:** Keywords like "press", "media", "partner", "urgent"

**Actions:**
1. ✉️ Send urgent email
2. 📱 Telegram push notification
3. 💬 Slack alert with action buttons
4. 🚩 Flag conversation as priority

**Customization:**
- Add SMS via Twilio
- Add push notification via OneSignal
- Customize keyword detection
- Add auto-reply for VIP contacts
- Integrate with phone/call system

## Testing Workflows

### Test Webhook URLs

Use curl to test each webhook:

```bash
# Test Lead Capture
curl -X POST https://your-n8n.com/webhook/lead-capture \
  -H "Content-Type: application/json" \
  -d '{
    "conversationId": "test-123",
    "lead": {
      "id": "lead-123",
      "email": "test@example.com",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  }'

# Test High Intent
curl -X POST https://your-n8n.com/webhook/high-intent \
  -H "Content-Type: application/json" \
  -d '{
    "conversationId": "test-123",
    "message": "I would like to schedule a meeting",
    "intent": "book_call"
  }'

# Test Archive
curl -X POST https://your-n8n.com/webhook/archive \
  -H "Content-Type: application/json" \
  -d '{
    "conversationId": "test-123",
    "conversation": {
      "id": "test-123",
      "startedAt": "2024-01-01T00:00:00Z",
      "closedAt": "2024-01-01T01:00:00Z",
      "status": "closed",
      "intent": "inquiry",
      "priority": false
    },
    "messages": [
      {
        "id": "msg-1",
        "role": "user",
        "content": "Hello",
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ]
  }'

# Test VIP Alert
curl -X POST https://your-n8n.com/webhook/vip-alert \
  -H "Content-Type: application/json" \
  -d '{
    "conversationId": "test-123",
    "message": "This is urgent - press inquiry",
    "keywords": ["urgent", "press"]
  }'
```

## Monitoring

### Check Workflow Executions

1. Go to n8n dashboard
2. Click "Executions" in left sidebar
3. View success/failure status
4. Click any execution to see detailed logs

### Common Issues

**Webhook not triggering:**
- Verify workflow is "Active"
- Check webhook URL is correct in app environment variables
- Test with curl command above
- Review n8n execution logs

**Email not sending:**
- Verify SMTP credentials are correct
- Check spam folder
- Review email service logs
- Test with n8n's "Test" button

**Database writes failing:**
- Verify Supabase credentials
- Check table permissions
- Review Supabase logs
- Ensure API key has write permissions

## Advanced Customizations

### Add CRM Integration

Replace the "Store in Database" node with:

**Salesforce:**
```json
{
  "node": "n8n-nodes-base.salesforce",
  "operation": "create",
  "resource": "lead"
}
```

**HubSpot:**
```json
{
  "node": "n8n-nodes-base.hubspot",
  "operation": "create",
  "resource": "contact"
}
```

### Add SMS Notifications

Add Twilio node:

```json
{
  "node": "n8n-nodes-base.twilio",
  "operation": "send",
  "from": "+1234567890",
  "to": "+1987654321",
  "message": "New lead: {{$json.lead.email}}"
}
```

### Create Weekly Digest

Add a Schedule Trigger:

```json
{
  "node": "n8n-nodes-base.scheduleTrigger",
  "rule": {
    "interval": [
      {
        "field": "cronExpression",
        "expression": "0 9 * * 1"
      }
    ]
  }
}
```

## Support

For n8n-specific questions:
- [n8n Documentation](https://docs.n8n.io/)
- [n8n Community Forum](https://community.n8n.io/)
- [n8n Discord](https://discord.gg/n8n)

For workflow customization help:
- Contact hello@shchekin.com
- Review the main project README
- Check the API documentation

## License

These workflows are provided as examples and can be freely modified for your use case.
