# Setup Checklist for shchekin.com

Use this checklist to ensure everything is properly configured.

## ✅ Initial Setup

- [ ] Application is running and accessible
- [ ] Supabase connection is working
- [ ] OpenAI API key is configured and working
- [ ] All pages load correctly (Home, Work, Contact, Admin)

## ✅ Test Public Features

- [ ] Chat bubble appears on all pages
- [ ] Click chat bubble - drawer opens smoothly
- [ ] Send a test message - AI responds correctly
- [ ] Chat history persists in the conversation
- [ ] Inline chat works on Contact page
- [ ] Inline chat works on Work page

## ✅ Admin Access

- [ ] Navigate to `/admin` or click "Admin" in navigation
- [ ] Sign up with email and password (first time only)
- [ ] Sign in successfully
- [ ] Admin dashboard loads

## ✅ Admin Dashboard - Conversations

- [ ] View list of conversations
- [ ] Test conversations appear in the list
- [ ] Click a conversation to view details
- [ ] See full message history
- [ ] Click "Take Over Chat" button
- [ ] Send a message as admin (appears as "Alex (live)")
- [ ] Click "Close Conversation" to close it
- [ ] Filter conversations by status (open/closed)
- [ ] Search conversations by URL or intent
- [ ] Filter by priority

## ✅ Admin Dashboard - Analytics

- [ ] Total sessions count displays
- [ ] Total conversations count displays
- [ ] Open conversations count displays
- [ ] Priority conversations count displays
- [ ] Intent breakdown shows (if data available)
- [ ] Conversion metrics display

## ✅ Admin Dashboard - Knowledge

- [ ] Click "Add Snippet" button
- [ ] Create a new knowledge snippet
- [ ] Add title, content, and tags
- [ ] Save successfully
- [ ] Edit an existing snippet
- [ ] Delete a snippet (with confirmation)
- [ ] Toggle active/inactive status

## ✅ Admin Dashboard - Settings

- [ ] View current system prompt
- [ ] Edit system prompt
- [ ] Save changes successfully
- [ ] Verify changes take effect (send new message, check AI behavior)
- [ ] Reset to default prompt works
- [ ] n8n webhook status information displays

## ✅ AI Agent Functionality

- [ ] Agent responds naturally and conversationally
- [ ] Tone matches the system prompt (warm, intelligent, efficient)
- [ ] Agent offers actionable next steps
- [ ] Agent mentions Calendly for booking
- [ ] Agent asks qualifying questions
- [ ] Agent detects emails in messages
- [ ] Agent handles long messages (switches to GPT-4o)

## ✅ Intent Detection

- [ ] Type message with "meeting" or "schedule" - marked as high intent
- [ ] Type message with "price" or "cost" - marked as pricing intent
- [ ] Type message with "urgent" or "press" - flagged as VIP
- [ ] High-intent conversations show priority badge
- [ ] VIP conversations appear at top of list

## ✅ n8n Integration (Optional)

If you're using n8n, complete these steps:

### Environment Setup
- [ ] `N8N_WEBHOOK_LEAD_CAPTURE` is set
- [ ] `N8N_WEBHOOK_HIGH_INTENT` is set
- [ ] `N8N_WEBHOOK_ARCHIVE` is set
- [ ] `N8N_WEBHOOK_VIP_ALERT` is set

### Workflow 1: Lead Capture
- [ ] Import workflow to n8n
- [ ] Configure email credentials
- [ ] Activate workflow
- [ ] Test: Type email in chat
- [ ] Verify: Email notification received
- [ ] Verify: Slack notification sent (if configured)

### Workflow 2: High Intent
- [ ] Import workflow to n8n
- [ ] Configure email credentials
- [ ] Configure Notion/Asana (optional)
- [ ] Activate workflow
- [ ] Test: Type "I want to schedule a meeting"
- [ ] Verify: Urgent email received
- [ ] Verify: Task created in Notion (if configured)
- [ ] Wait 24h or manually trigger: Follow-up email sent

### Workflow 3: Archive
- [ ] Import workflow to n8n
- [ ] Configure OpenAI credentials
- [ ] Activate workflow
- [ ] Test: Close a conversation in admin dashboard
- [ ] Verify: Webhook triggered
- [ ] Verify: AI summary generated
- [ ] Verify: Metrics extracted

### Workflow 4: VIP Alert
- [ ] Import workflow to n8n
- [ ] Configure email credentials
- [ ] Configure Telegram/Slack (optional)
- [ ] Activate workflow
- [ ] Test: Type "urgent press inquiry"
- [ ] Verify: Urgent email received
- [ ] Verify: Telegram/Slack alert sent (if configured)
- [ ] Verify: Conversation flagged as priority

## ✅ Security & Best Practices

- [ ] Admin password is strong (minimum 8 characters)
- [ ] Only authorized users have admin access
- [ ] API keys are kept secret (not shared publicly)
- [ ] HTTPS is enabled (recommended for production)
- [ ] Regular backups are scheduled (recommended)
- [ ] Monitor for suspicious activity

## ✅ Customization

- [ ] Update system prompt with your actual information
- [ ] Replace "Alex Shchekin" branding with your name/brand
- [ ] Update Calendly link to your actual booking link
- [ ] Update email addresses (hello@shchekin.com → your email)
- [ ] Add knowledge snippets about your services
- [ ] Customize website content (About, Services, etc.)
- [ ] Replace placeholder images with real portfolio work

## ✅ Production Readiness (When Going Live)

- [ ] Test all features thoroughly
- [ ] Verify all links work correctly
- [ ] Check mobile responsiveness
- [ ] Test on multiple browsers
- [ ] Set up error monitoring
- [ ] Configure email notifications for production
- [ ] Review and optimize system prompt
- [ ] Train team members on admin dashboard
- [ ] Prepare documentation for team
- [ ] Set up regular backups
- [ ] Configure rate limiting (if needed)
- [ ] Review Supabase usage limits

## 🎉 Launch Day

- [ ] Announce new website with AI agent
- [ ] Monitor admin dashboard for first conversations
- [ ] Respond to high-priority leads immediately
- [ ] Review first day analytics
- [ ] Adjust system prompt based on real conversations
- [ ] Celebrate! 🚀

## 📞 Need Help?

If you encounter any issues:

1. Check the main [README.md](/README.md) for detailed documentation
2. Review the [n8n workflows README](/n8n-workflows/README.md) for automation help
3. Check browser console for error messages
4. Review Supabase logs in the dashboard
5. Test API endpoints directly with curl
6. Contact hello@shchekin.com for support

## 📊 Recommended Monitoring

Set up regular checks:

- **Daily:** Review new conversations in admin dashboard
- **Weekly:** Check analytics trends and conversion rates
- **Monthly:** Review and update knowledge base
- **Quarterly:** Audit system prompt and AI performance

## 🔄 Continuous Improvement

- Collect feedback from visitors who use the chat
- A/B test different system prompts
- Analyze which intents convert best
- Refine knowledge base based on common questions
- Monitor response quality and adjust as needed
- Track ROI from conversations to clients

---

**Note:** This checklist is comprehensive. Not all items are required for basic functionality. Focus on the "Initial Setup" and "Test Public Features" sections first, then expand based on your needs.

**Pro Tip:** Keep this checklist handy and review it after major updates or changes to ensure nothing breaks!
