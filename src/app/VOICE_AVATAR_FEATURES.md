# Voice & Avatar Chat Features

## Overview
The AI assistant now includes voice input (dictation) and avatar chat capabilities, providing a more interactive and accessible experience.

## Features

### 1. Voice Input (Speech-to-Text)
- **Microphone Button**: Located next to the file attachment button in the chat input area
- **How to Use**:
  1. Click the microphone icon to start recording
  2. Speak your message clearly
  3. The button will pulse red while recording
  4. Click again to stop recording
  5. Your speech will be transcribed into the text input field
  6. Press Enter or click Send to submit

- **Browser Support**: Uses Web Speech API (works best in Chrome, Edge, and Safari)
- **Features**:
  - Continuous speech recognition
  - Real-time transcription
  - Visual feedback during recording
  - Automatic stop on error

### 2. Avatar Chat (Text-to-Speech)
- **Avatar Display**: An animated avatar appears with AI responses when enabled
- **How to Enable**:
  1. Click the Settings icon (gear) in the top right
  2. Toggle "Voice & Avatar" to Enabled
  3. The avatar will appear for all future AI responses

- **Features**:
  - **Visual Avatar**: Animated circular avatar with gradient background
  - **Speaking Animation**: Pulsing effect and sound wave indicators while speaking
  - **Voice Synthesis**: Natural-sounding voice reads AI responses aloud
  - **Mute Control**: Volume icon to mute/unmute without disabling avatar
  - **Auto-play**: New AI responses automatically trigger speech

- **Browser Support**: Uses Web Speech Synthesis API (works in all modern browsers)
- **Voice Selection**: Automatically selects the best English voice available

## Settings Panel Features

### Avatar Chat Settings
Located in the Settings panel (⌘, or click gear icon):

- **Voice & Avatar Toggle**: Enable/disable the entire avatar chat feature
- **Persistent Settings**: Your preference is saved in localStorage
- **Real-time Updates**: Changes apply immediately to new messages

## Technical Details

### Components Created
1. **VoiceInput.tsx**: Handles speech-to-text functionality
   - Uses SpeechRecognition API
   - Continuous listening mode
   - Interim results support
   - Error handling and auto-recovery

2. **AvatarChat.tsx**: Manages avatar display and text-to-speech
   - Uses SpeechSynthesis API
   - Animated avatar with speaking indicators
   - Mute/unmute controls
   - Speech lifecycle management

### Integration
- Both features are seamlessly integrated into PerplexityChat component
- Settings are persisted in localStorage
- Features degrade gracefully if browser APIs are not supported

## User Experience

### Voice Input Benefits
- ✅ Hands-free input
- ✅ Faster than typing for long messages
- ✅ Accessibility for users with typing difficulties
- ✅ Natural conversation flow

### Avatar Chat Benefits
- ✅ Multi-sensory engagement (visual + audio)
- ✅ Accessibility for users with reading difficulties
- ✅ More personal, human-like interaction
- ✅ Allows multi-tasking (listen while doing other tasks)

## Privacy & Security
- All speech processing happens locally in the browser
- No audio is sent to external servers
- Transcription uses browser's built-in speech recognition
- Voice synthesis uses browser's built-in TTS engine

## Browser Compatibility

### Voice Input (Speech Recognition)
- ✅ Chrome/Edge (full support)
- ✅ Safari (full support)
- ⚠️ Firefox (limited support, may require flags)
- ❌ Not supported: Button will be hidden

### Avatar Chat (Speech Synthesis)
- ✅ Chrome/Edge (excellent voices)
- ✅ Safari (good voices)
- ✅ Firefox (basic voices)
- ✅ All modern browsers have basic support

## Future Enhancements
- [ ] Voice selection dropdown (choose different voices)
- [ ] Speed/pitch controls for TTS
- [ ] Language-specific voice selection
- [ ] Custom avatar images/photos
- [ ] Lip-sync animation
- [ ] Advanced avatar with facial expressions
- [ ] Multi-language speech recognition
- [ ] Speech pause/resume controls
- [ ] Keyboard shortcuts for voice activation

## Troubleshooting

### Voice Input Not Working
- Check microphone permissions in browser
- Ensure you're on HTTPS (required for speech API)
- Try Chrome/Edge for best compatibility
- Check browser console for errors

### Avatar Not Speaking
- Check browser volume is not muted
- Ensure avatar is enabled in Settings
- Try different browser (Chrome recommended)
- Check if speech synthesis voices are installed
- Click the mute icon to ensure it's not muted

### Performance Issues
- Avatar speech may pause on slow connections
- Large messages may take time to synthesize
- Disable avatar if experiencing performance issues
