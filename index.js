import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const {
  PORT = 4000,
  MUX_SIGNING_KEY_ID,
  MUX_PRIVATE_KEY_BASE64,
  MUX_PLAYBACK_ID,
  TOKEN_TTL_SECONDS = 3600,
} = process.env;

if (!MUX_SIGNING_KEY_ID || !MUX_PRIVATE_KEY_BASE64 || !MUX_PLAYBACK_ID) {
  console.error('Missing required env vars: MUX_SIGNING_KEY_ID, MUX_PRIVATE_KEY_BASE64, MUX_PLAYBACK_ID');
  process.exit(1);
}

const privateKey = Buffer.from(MUX_PRIVATE_KEY_BASE64, 'base64').toString('utf8');

const app = express();
app.use(cors());

app.get('/api/playback-token', (_req, res) => {
  const token = jwt.sign(
    {
      sub: MUX_PLAYBACK_ID,
      aud: 'v',
      exp: Math.floor(Date.now() / 1000) + Number(TOKEN_TTL_SECONDS),
      kid: MUX_SIGNING_KEY_ID,
    },
    privateKey,
    { algorithm: 'RS256', keyid: MUX_SIGNING_KEY_ID }
  );

  res.json({ playbackId: MUX_PLAYBACK_ID, token });
});

app.listen(PORT, () => {
  console.log(`Mux POC server listening on http://localhost:${PORT}`);
});
