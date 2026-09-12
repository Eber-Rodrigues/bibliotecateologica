import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Password verification endpoint (server-side check)
  // Default password if process.env.EDIT_PASSWORD is not set: "teologia2026"
  app.post('/api/verify-password', (req, res) => {
    const { password } = req.body;
    const requiredPassword = process.env.EDIT_PASSWORD || 'teologia2026';

    if (password && password.trim() === requiredPassword.trim()) {
      // Create a simple timed token derived from server secret
      const token = Buffer.from(`auth_${Date.now()}_${requiredPassword.slice(0, 4)}`).toString('base64');
      return res.json({ success: true, token, message: 'Palavra-passe correta.' });
    }

    return res.status(401).json({ success: false, message: 'Palavra-passe de edição incorreta.' });
  });

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Vite middleware for development or static serving for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor a executar em http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Erro ao iniciar o servidor:', err);
});
