import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ADMIN_UID = 'AiwfV4cr6jXJxH9dmPX3wp2WsLf1';

interface FirebaseConfigFile {
  apiKey?: string;
  projectId?: string;
}

function getFirebaseApiKey(): string {
  if (process.env.VITE_FIREBASE_API_KEY) {
    return process.env.VITE_FIREBASE_API_KEY;
  }
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as FirebaseConfigFile;
      return parsed.apiKey || '';
    }
  } catch {
    // ignore
  }
  return '';
}

async function verifyAdminFirebaseToken(idToken: string): Promise<boolean> {
  const apiKey = getFirebaseApiKey();
  if (!apiKey || !idToken) return false;
  try {
    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!response.ok) return false;
    const data = (await response.json()) as { users?: Array<{ localId?: string }> };
    const uid = data.users?.[0]?.localId;
    return uid === ADMIN_UID;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '15mb' }));

  // Authenticated Admin ImgBB Upload Proxy
  app.post('/api/upload-image', async (req, res) => {
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (!token) {
        res.status(401).json({ error: 'Authentication token required.' });
        return;
      }

      const isAdmin = await verifyAdminFirebaseToken(token);
      if (!isAdmin) {
        res.status(403).json({ error: 'Only authorized store administrators can upload images.' });
        return;
      }

      const imgbbKey = process.env.IMGBB_API_KEY;
      if (!imgbbKey) {
        res.status(503).json({
          error: 'Image upload service is temporarily unavailable. Please paste an image URL directly.',
        });
        return;
      }

      const { imageBase64, name } = req.body as { imageBase64?: unknown; name?: unknown };
      if (typeof imageBase64 !== 'string' || imageBase64.trim().length < 20) {
        res.status(400).json({ error: 'Invalid image payload.' });
        return;
      }

      // Strip data URI prefix if present
      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      if (cleanBase64.length > 14_000_000) {
        res.status(400).json({ error: 'Image size exceeds 10 MB limit.' });
        return;
      }

      const safeName =
        typeof name === 'string'
          ? name.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60)
          : `shamshad_${Date.now()}`;

      const form = new URLSearchParams();
      form.append('key', imgbbKey);
      form.append('image', cleanBase64);
      form.append('name', safeName);

      const uploadResp = await fetch('https://api.imgbb.com/1/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form.toString(),
      });

      const uploadJson = (await uploadResp.json()) as {
        success?: boolean;
        data?: { url?: string; display_url?: string; delete_url?: string };
        error?: { message?: string };
      };

      if (!uploadResp.ok || !uploadJson.success || !uploadJson.data?.url) {
        res.status(502).json({
          error: uploadJson.error?.message || 'ImgBB upload failed. Please try again.',
        });
        return;
      }

      res.json({
        url: uploadJson.data.url,
        displayUrl: uploadJson.data.display_url || uploadJson.data.url,
        deleteUrl: uploadJson.data.delete_url || '',
      });
    } catch (err) {
      console.error('Upload error:', err instanceof Error ? err.message : 'Unknown error');
      res.status(500).json({ error: 'Server error while uploading image.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shamshad Electronics server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
