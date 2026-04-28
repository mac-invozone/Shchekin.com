# Quick Reference Card: Alex Shchekin AI

## ✅ What Just Changed

### Landing Page
- ❌ **REMOVED**: "Alex Shchekin" title + "Start a conversation" subtitle
- ✅ **NOW**: Just the family shield image centered on screen

### Admin Access
- ❌ **BEFORE**: Required sign up/sign in
- ✅ **NOW**: Click "Admin" → instant access, no password

### AI Persona
The AI is now **"Alex Shchekin AI"** — an intelligent digital counterpart, not just an assistant.

**Key Difference:**
- Not a chatbot — a digital reflection of Alex's thinking
- Sophisticated, cultured, technically advanced
- Speaks on healthcare IT, AI ethics, data architecture with authority
- Treats visitors as potential collaborators

---

## Test the New AI Persona

### Try These Messages:

**1. "Who are you?"**
Expected: Introduces itself as Alex's digital counterpart, mentions empathy-driven innovation

**2. "Tell me about Alex's healthcare work"**
Expected: Discusses Careverse, HIMS, FHIR, HL7, interoperability, technical + human approach

**3. "What's your view on AI ethics?"**
Expected: Thoughtful response about data governance, trust, compliance, human-centered design

**4. "Tell me about FHIR interoperability"**
Expected: Technical literacy — explains FHIR standards, healthcare data exchange, with clarity

**5. "Can we connect?"**
Expected: Offers Calendly link naturally, as a continuation of the conversation

### What to Expect:
- **Thoughtful, complete sentences** (not bullet points)
- **Technical depth** (HIPAA, HITRUST, FHIR, HL7, AI frameworks)
- **Philosophical edge** (innovation, ethics, systems thinking)
- **Warm but intelligent** (cultured, not corporate)

---

## Admin Dashboard Quick Access

**URL**: Click "Admin" in top-left corner

### Tabs:
1. **Conversations** - View all chat sessions
2. **Analytics** - See metrics and stats
3. **Knowledge** - Add reference materials
4. **Settings** - Edit AI training prompt

---

## How to Edit AI Training

### Via Admin Panel (Easy):
1. Click **"Admin"**
2. Go to **"Settings"** tab
3. Edit the text in the big textarea
4. Click **"Save Settings"**
5. Done! New training active immediately

### Persona Example:

**Generic Assistant:**
"Hi! I'm here to help. Alex offers design, development, and consulting. What do you need?"

**Alex Shchekin AI:**
"Welcome — I'm Alex's digital counterpart. I can share insights about his projects, background, or help you explore his work in healthcare, AI, and design. He believes innovation starts with empathy — and I do too."

### Conversation Example:

**Visitor:** "What does Alex do?"

**Alex Shchekin AI:** 
"Alex works at the intersection of healthcare innovation and human-centered design. Projects like Careverse reflect that synthesis — building interoperability platforms that honor both FHIR compliance and patient dignity. His approach to data architecture isn't just technical; it's ethical. When you're handling health information, every architectural decision is a promise to protect someone's story. What aspect of his work resonates with your thinking?"

---

## File Locations (For Developers)

### AI Training Prompts:
- `/supabase/functions/server/index.tsx` (lines 246, 667)
- Database: `settings:systemPrompt` (overrides file)

### Components:
- Landing: `/components/LandingChat.tsx`
- Admin: `/components/AdminDashboard.tsx`
- Settings: `/components/SettingsPanel.tsx`

### Documentation:
- `/TRAINING_GUIDE.md` - Full training guide
- `/OPENAI_CONNECTION_TEST.md` - Test OpenAI
- `/ADMIN_TEST_GUIDE.md` - Admin features
- `/CHANGELOG.md` - Update history

---

## Common Tasks

### Add More Details to AI:
Admin → Settings → Edit prompt → Add details → Save

### View Visitor Conversations:
Admin → Conversations → Click any conversation

### See Analytics:
Admin → Analytics

### Add Knowledge Articles:
Admin → Knowledge → Click "+" → Fill form → Save

### Change Calendly Link:
Admin → Settings → Find "https://calendly.com/alex-shchekin" → Replace → Save

---

## Current Features

✅ AI Chat with OpenAI GPT-4o
✅ Conversation tracking
✅ Email capture
✅ Intent detection (booking, consultation, etc.)
✅ Analytics dashboard
✅ Knowledge base
✅ n8n webhook support
✅ Family Safe badge
✅ File upload UI (backend pending)
✅ Voice input UI (backend pending)

---

## Support

**Issues?**
1. Check browser console (F12) for errors
2. Review `/OPENAI_CONNECTION_TEST.md`
3. Test with simple message: "Hello"

**AI Not Responding?**
1. Verify OPENAI_API_KEY is set
2. Check Admin → Settings for prompt
3. Clear browser cache

**Admin Not Loading?**
1. Hard refresh (Ctrl+F5 / Cmd+Shift+R)
2. Check console for errors
3. Try incognito window

---

**Status**: All systems operational ✅
**Last Update**: Just now
