# Recall

AI-powered desktop meeting companion with real-time transcription, intelligent summaries, and a transparent overlay built with Tauri, React, TypeScript, and Rust.

## Features

- **Real-Time Audio Capture & Transcription**: Captures microphone/system audio natively via Rust (`cpal`) and streams it for live transcription.
- **AI-Powered Insights**: Integrates with Google Gemini (`geminiService`) to generate real-time responses, intelligent meeting summaries, and actionable takeaways.
- **Transparent Overlay**: Always-on-top desktop overlay with adjustable window opacity, click-through mode, and visibility toggles.
- **Permissions & System Check**: Built-in onboarding flow for microphone permissions and system readiness checks before starting a session.
- **Local State & Storage**: Manages app and meeting state with Zustand and persists configuration locally.

## Tech Stack

- **Desktop Framework**: [Tauri v2](https://v2.tauri.app/)
- **Frontend**: React 19, TypeScript, Vite, Zustand
- **Backend**: Rust, `cpal` (cross-platform audio), `serde`, `base64`
- **AI**: Google Gemini API

## Project Structure

```text
Recall/
├── src/
│   ├── features/
│   │   ├── ai/              # AI summary & response UI
│   │   ├── audio/           # Audio device selection & capture controls
│   │   ├── overlay/         # Transparent overlay layout
│   │   ├── permissions/     # Permissions onboarding & system check
│   │   ├── settings/        # App & API key settings
│   │   ├── transcription/   # Live transcript view
│   │   └── window/          # Window controls (opacity, always-on-top, click-through)
│   ├── services/            # Gemini API, Tauri IPC, storage, and logging services
│   ├── stores/              # Zustand stores (appStore, meetingStore)
│   └── App.tsx
└── src-tauri/
    └── src/
        ├── commands/        # Rust Tauri commands (audio, window, permissions, config, log)
        ├── lib.rs           # Tauri app builder & command registration
        └── main.rs
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [Rust & Cargo](https://www.rust-lang.org/tools/install)
- Tauri system dependencies for your OS (see [Tauri Prerequisites](https://v2.tauri.app/start/prerequisites/))

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/nibin-joseph05/Recall.git
   cd Recall
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

### Development

Run the Tauri desktop app in development mode:

```bash
npm run tauri dev
```

### Build

Build the production desktop application:

```bash
npm run tauri build
```

## Configuration

Launch the app, complete the microphone permission onboarding, and configure your Google Gemini API key in the **Settings** panel to enable AI transcription and summaries.
