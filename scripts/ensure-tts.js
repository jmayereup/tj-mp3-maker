const { execSync } = require('child_process');

const CONTAINER_NAME = 'tj-kokoro-tts';
const IMAGE_NAME = 'kokoros';
const PORT_MAP = '3000:3000';
const CMD = 'openai';

function run(cmd) {
  try {
    return execSync(cmd, { stdio: 'pipe' }).toString().trim();
  } catch (e) {
    return null;
  }
}

function ensureTTS() {
  console.log(`Checking for Kokoro TTS container (${CONTAINER_NAME})...`);

  // 1. Check if it's already running
  const isRunning = run(`docker ps --filter "name=${CONTAINER_NAME}" --filter "status=running" --format "{{.ID}}"`);
  if (isRunning) {
    console.log('✅ Kokoro TTS is already running.');
    return;
  }

  // 2. Check if it exists but is stopped
  const exists = run(`docker ps -a --filter "name=${CONTAINER_NAME}" --format "{{.ID}}"`);
  if (exists) {
    console.log('🔄 Container exists but is stopped. Starting it...');
    run(`docker start ${CONTAINER_NAME}`);
    console.log('✅ Kokoro TTS started.');
    return;
  }

  // 3. If it doesn't exist, check if port 3000 is already in use by something else
  const portInUse = run(`docker ps --filter "publish=3000" --format "{{.ID}}"`);
  if (portInUse) {
    console.log('⚠️ Port 3000 is already in use by another container.');
    console.log('Please ensure the Kokoro TTS engine is accessible at http://localhost:3000.');
    return;
  }

  // 4. Create and run a new container
  console.log(`🚀 Creating and starting new Kokoro TTS container (${IMAGE_NAME})...`);
  try {
    run(`docker run -d -p ${PORT_MAP} --name ${CONTAINER_NAME} ${IMAGE_NAME} ${CMD}`);
    console.log('✅ Kokoro TTS is now running in the background.');
  } catch (e) {
    console.error('❌ Failed to start Kokoro TTS container. Do you have Docker installed and the "kokoros" image available?');
    console.error(e.message);
  }
}

ensureTTS();
