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

  app.use(express.json({ limit: '32mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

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

      const imgbbKey = (process.env.IMGBB_API_KEY || process.env.VITE_IMGBB_API_KEY || '').trim();
      if (!imgbbKey) {
        res.status(503).json({
          error: 'Image upload service is temporarily unavailable.',
        });
        return;
      }

      const { imageBase64, name } = req.body as { imageBase64?: unknown; name?: unknown };
      if (typeof imageBase64 !== 'string' || imageBase64.trim().length < 20) {
        res.status(400).json({ error: 'Invalid image payload.' });
        return;
      }

      const mimeMatch = imageBase64.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,/);
      const mimeType = mimeMatch?.[1] || 'image/jpeg';
      const ext = mimeType.split('/')[1]?.replace(/[^a-zA-Z0-9]/g, '') || 'jpg';
      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');

      if (cleanBase64.length > 28_000_000) {
        res.status(400).json({ error: 'Image size exceeds 20 MB limit.' });
        return;
      }

      const safeName =
        typeof name === 'string' && name.trim()
          ? name.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60)
          : `shamshad_${Date.now()}`;

      const buffer = Buffer.from(cleanBase64, 'base64');
      const formData = new FormData();
      formData.append('image', new Blob([buffer], { type: mimeType }), `${safeName}.${ext}`);
      formData.append('name', safeName);

      const uploadResp = await fetch(
        `https://api.imgbb.com/1/upload?key=${encodeURIComponent(imgbbKey)}`,
        {
          method: 'POST',
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
            Accept: 'application/json',
          },
          body: formData,
        }
      );

      const rawText = await uploadResp.text();
      let uploadJson: {
        success?: boolean;
        data?: { url?: string; display_url?: string; delete_url?: string };
        error?: { message?: string; code?: number };
      } | null = null;

      try {
        uploadJson = JSON.parse(rawText);
      } catch {
        uploadJson = null;
      }

      if (!uploadResp.ok || !uploadJson?.success || !uploadJson.data?.url) {
        res.status(502).json({
          error: uploadJson?.error?.message || 'ImgBB upload failed.',
          code: uploadJson?.error?.code,
        });
        return;
      }

      res.json({
        url: uploadJson.data.display_url || uploadJson.data.url,
        displayUrl: uploadJson.data.display_url || uploadJson.data.url,
        deleteUrl: uploadJson.data.delete_url || '',
      });
    } catch (err) {
      console.error('Upload error:', err instanceof Error ? err.message : 'Unknown error');
      res.status(500).json({ error: 'Server error while uploading image.' });
    }
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Ensure API middleware errors (such as 413 PayloadTooLargeError) return JSON instead of HTML
  app.use(
    (
      err: { status?: number; statusCode?: number; message?: string },
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (req.path.startsWith('/api/')) {
        const status = err.status || err.statusCode || 500;
        res.status(status).json({ error: err.message || 'API request failed.' });
        return;
      }
      next(err);
    }
  );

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
