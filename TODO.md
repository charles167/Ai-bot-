# TODO: Fix Image and Audio Issues in Chat App

- [x] Update pickImage to store base64 instead of URI
- [x] Modify sendMessage to build proper message content array with text and image
- [x] Add transcription function for audio using Whisper model
- [x] Update stopRecording to transcribe audio to text
- [x] Remove unsupported body fields (image and voice)
- [x] Update UI to show transcribed text instead of voice note

## Completed Changes

✅ **Image Handling**: Updated `pickImage` function to properly store base64 image data with `data:image/jpeg;base64,` prefix for API compatibility.

✅ **Message Content Array**: Modified `sendMessage` to build proper content array with separate text and image_url objects for multimodal API requests.

✅ **Audio Transcription**: Implemented `transcribeAudio` function using OpenAI Whisper model via GitHub AI API to convert audio to text.

✅ **Recording Flow**: Updated `stopRecording` to transcribe audio and append the text directly to the input field instead of storing as separate voice note.

✅ **UI Cleanup**: Removed dependency on `voiceNote` state for send button enabling and message validation - now transcribed text flows through normal input field.

✅ **API Cleanup**: Removed unsupported fields from API requests and streamlined the message sending logic.
