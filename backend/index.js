const express = require('express');
const cors = require('cors');
const axios = require('axios');
const ffmpeg = require('fluent-ffmpeg');
const dotenv = require('dotenv');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const path = require('path');
const fs = require('fs');
const { PassThrough } = require('stream');

// Load .env from root
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = 3001;
const KOKORO_URL = 'http://localhost:3000/v1/audio/speech';

app.use(cors());
app.use(express.json());

// R2 Client
const s3 = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

app.post('/v1/audio/speech', async (req, res) => {
  try {
    const { input, model, voice, response_format, bitrate } = req.body;
    console.log(`Generating speech: "${input}" [${voice}, ${response_format}, ${bitrate}kbps]`);

    // Call Kokoro engine
    const response = await axios({
      method: 'post',
      url: KOKORO_URL,
      data: { input, model, voice, response_format: 'wav' }, // Request WAV for best re-encoding quality
      responseType: 'stream'
    });

    const outputFormat = response_format || 'mp3';
    const targetBitrate = bitrate || 128;

    res.setHeader('Content-Type', `audio/${outputFormat}`);

    // Re-encode using FFmpeg
    let command = ffmpeg(response.data)
      .toFormat(outputFormat);

    if (outputFormat === 'mp3') {
      command = command.audioBitrate(targetBitrate);
    }

    command
      .on('error', (err) => {
        console.error('FFmpeg error:', err);
        if (!res.headersSent) res.status(500).send('FFmpeg error');
      })
      .pipe(res, { end: true });

  } catch (error) {
    console.error('Speech proxy error:', error.message);
    res.status(500).send('Backend Proxy Error');
  }
});

app.post('/audio/upload', express.raw({ type: 'audio/*', limit: '10mb' }), async (req, res) => {
  try {
    const format = req.query.format || 'mp3';
    const voice = req.query.voice || 'voice';
    const fileName = `${voice}-${Date.now()}.${format}`;
    
    console.log(`Uploading to R2: ${fileName}`);

    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: fileName,
      Body: req.body,
      ContentType: `audio/${format}`,
    });

    await s3.send(command);
    
    const publicUrl = `${process.env.R2_PUBLIC_URL}/${fileName}`;
    res.json({ url: publicUrl });

  } catch (error) {
    console.error('R2 Upload error:', error);
    res.status(500).send('Cloud Upload Failed');
  }
});

app.listen(PORT, () => {
  console.log(`TTS Backend Proxy running at http://localhost:${PORT}`);
});
