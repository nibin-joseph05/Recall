# Recall — How It Works & Why It Helps

> Built as a personal hobby project to explore Tauri v2, Rust audio capture, and real-time AI assistance.

---

## How It Works

Recall combines a native Rust backend with a lightweight React overlay frontend:

1. **Native Audio Capture (`src-tauri/src/commands/audio.rs`)**
   - Uses `cpal` in Rust to enumerate audio devices and capture live audio streams directly from your system/microphone.
   - Audio chunks are encoded and bridged to the frontend via Tauri IPC commands (`start_capture`, `stop_capture`, `get_audio_devices`).

2. **Real-Time AI Processing (`src/services/geminiService.ts`)**
   - Streams/sends captured context and transcripts to Google Gemini.
   - Generates real-time responses, concise talking points, and structured meeting summaries.

3. **Transparent Desktop Overlay (`src/features/overlay/`, `src-tauri/src/commands/window.rs`)**
   - Runs as an always-on-top, transparent window with configurable opacity (`set_window_opacity`) and click-through mode (`set_click_through`).
   - Stays out of your way while keeping live notes and AI suggestions visible on screen.

4. **Onboarding & State (`src/features/permissions/`, `src/stores/`)**
   - Verifies microphone permissions and system readiness on launch before entering the overlay.
   - Manages live session state and meeting history locally with Zustand (`appStore`, `meetingStore`).

---

## Why It Actually Helps During Interviews & Meetings

- **Stay Present Instead of Scrambling for Notes**: You can focus on the conversation while Recall captures the transcript and surfaces key points automatically.
- **Quick Context & Recall**: In fast-paced technical interviews or standups, it's easy to lose track of a multi-part question. Having a live transcript and AI-distilled summary right on your screen helps you answer every part clearly.
- **Unobtrusive Overlay**: Because the window is transparent, always-on-top, and supports click-through, you don't have to alt-tab between your call and a notes app.
- **Instant Post-Call Summaries**: Walk away from any meeting with structured takeaways without spending 15 minutes cleaning up rough notes.
