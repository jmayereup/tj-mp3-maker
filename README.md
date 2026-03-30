# Tj-Mp3-Maker

A TTS (Text-to-Speech) generation and storage system. This project consists of a high-performance Angular frontend and a Node.js backend proxy that integrates with the Kokoro-82M TTS engine and Cloudflare R2 storage.

## Project Architecture

- **Frontend**: [Angular v21+](https://angular.dev/) - A sleek, premium dashboard for text generation, audio playback, and cloud management.
- **Backend**: [Express.js](https://expressjs.com/) - A proxy server (running on port 3001) that handles FFmpeg post-processing, bitrate management, and R2 cloud uploads.
- **TTS Engine**: Kokoro-82M (Proxied via the backend).
I use the docker image from https://github.com/lucasjinreal/Kokoros, but any OpenAI compatible Kokoro TTS server should work.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [FFmpeg](https://ffmpeg.org/) installed on the system path (required for backend audio processing).

### Storage Setup (S3 Compatible)

The system supports any S3-compatible storage (AWS S3, Cloudflare R2, DigitalOcean Spaces). Configure the following in your `.env`:

```env
S3_ACCESS_KEY_ID=your_access_key
S3_SECRET_ACCESS_KEY=your_secret_key
S3_BUCKET_NAME=your_bucket_name
S3_REGION=auto
S3_ENDPOINT=https://your_account_id.r2.cloudflarestorage.com # Optional (leave empty for AWS)
S3_PUBLIC_URL=https://your_public_cdn_url
```
3. Start the backend:
   ```bash
   node backend/index.js
   ```
   The backend will run at `http://localhost:3001`.

### Frontend Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:4200/` in your browser.

---

## API Documentation (for External UIs)

The backend is designed to be accessible by external user interfaces. It handles CORS automatically.

### 1. Generate Speech
**Endpoint**: `POST http://localhost:3001/v1/audio/speech`

**Body (`application/json`)**:
| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `input` | `string` | **Required** | The text to convert to speech. |
| `voice` | `string` | `af_heart` | The Kokoro voice ID (Grade A: `af_heart`, A-: `af_bella`, etc.). |
| `model` | `string` | `tts-1` | The TTS model identifier. |
| `response_format` | `string` | `mp3` | Format: `mp3` or `wav`. |
| `bitrate` | `number \| string` | `vbr-low` | `vbr-low` (45-85kbps) or a numeric bitrate (e.g., `128`). |
| `speed` | `number` | `0.7` | Speech speed multiplier (0.5 to 2.0). |

**Response**: Binary audio stream.

#### Example Fetch (JavaScript):
```javascript
const response = await fetch('http://localhost:3001/v1/audio/speech', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    input: "Hello from the external UI!",
    voice: "af_bella",
    response_format: "mp3",
    bitrate: "vbr-low",
    speed: 1.0
  })
});

const blob = await response.blob();
const audioUrl = URL.createObjectURL(blob);
const audio = new Audio(audioUrl);
audio.play();
```

### 2. Upload Audio to Cloud (R2)
**Endpoint**: `POST http://localhost:3001/audio/upload`

**Query Parameters**:
- `voice`: (Optional) Voice name for the filename.
- `format`: (Optional) File extension (default: `mp3`).

**Body**: Raw binary audio data.

**Response (`application/json`)**:
```json
{
  "url": "https://your-public-cdn.com/voice-timestamp.mp3"
}
```

#### Example Upload:
```javascript
const response = await fetch('http://localhost:3001/audio/upload?voice=sky&format=mp3', {
  method: 'POST',
  headers: { 'Content-Type': 'audio/mp3' },
  body: audioBlob // The Blob received from the generate endpoint
});

const { url } = await response.json();
console.log('Public URL:', url);
```

---

## Development & Testing

- **Unit Tests**: `ng test`
- **Build**: `ng build`
- **Lint**: `ng lint` (if configured)

## License

MIT
