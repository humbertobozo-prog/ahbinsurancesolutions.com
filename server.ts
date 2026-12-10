import express, { Request, Response, NextFunction } from 'express';
import type { ServerResponse } from 'http';
import path from 'path';
import fs from 'fs';
import compression from 'compression';
import expressStaticGzip from 'express-static-gzip';
import { getSeoMetadata, rewriteHtmlForSeo } from './server-seo';

const app = express();
const PORT = Number(process.env.DEFAULT_APP_PORT) || 3000;
const ENV_PORT = process.env.PORT ? Number(process.env.PORT) : null;
const NGINX_PORT = process.env.NGINX_PORT ? Number(process.env.NGINX_PORT) : null;

app.use(compression());
app.use(express.json());


const ROOT_PATH = process.cwd();
const DIST_PATH = path.resolve(ROOT_PATH, 'dist');
const INDEX_HTML_PATH = path.resolve(DIST_PATH, 'index.html');

const isProd =
  process.env.NODE_ENV === 'production' ||
  (process.env.NODE_ENV !== 'development' &&
    fs.existsSync(INDEX_HTML_PATH) &&
    process.env.npm_lifecycle_event !== 'dev');

// 1. API Endpoints
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    service: 'AHB Insurance Solutions API',
    broker: 'Andres H. Bozo (NPN 21228432)',
    timestamp: new Date().toISOString()
  });
});

app.post('/api/contact', (req: Request, res: Response) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const cleanStr = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

  const name = cleanStr(body.name, 120);
  const email = cleanStr(body.email, 160).toLowerCase();
  const phone = cleanStr(body.phone, 30);
  const county = cleanStr(body.county, 60);
  const product = cleanStr(body.product || body.topic, 60);
  const consultationMode = cleanStr(body.consultationMode, 40);
  const leadId = cleanStr(body.leadId, 128);

  if (name.length < 2 || phone.replace(/\D/g, '').length < 7) {
    return res.status(400).json({ success: false, error: 'Valid name and phone number are required.' });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, error: 'Invalid email address format.' });
  }

  console.log(
    'Lead submission received:',
    leadId || 'no-doc-id',
    '| County:',
    county || 'N/A',
    '| Product:',
    product || 'N/A',
    '| Mode:',
    consultationMode || 'N/A'
  );

  return res.status(200).json({
    success: true,
    leadId: leadId || undefined,
    county: county || undefined,
    product: product || undefined,
    consultationMode: consultationMode || undefined,
    timestamp: new Date().toISOString(),
    message: 'Lead intake logged successfully',
  });
});

async function startServer() {
  if (!isProd) {
    // Clear any stale production Service Worker cached on the dev preview origin
    app.get('/sw.js', (_req: Request, res: Response) => {
      res
        .status(200)
        .set({
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        })
        .end(
          `self.addEventListener('install', () => self.skipWaiting());` +
            `self.addEventListener('activate', (event) => {` +
            `event.waitUntil((async () => {` +
            `try { await self.clients.claim(); } catch (_) {}` +
            `try { const keys = await caches.keys(); await Promise.all(keys.map((k) => caches.delete(k))); } catch (_) {}` +
            `let clients = [];` +
            `try { clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); } catch (_) {}` +
            `try { await self.registration.unregister(); } catch (_) {}` +
            `await Promise.all(clients.map((c) => {` +
            `try { c.postMessage({ type: 'SW_CLEARED' }); } catch (_) {}` +
            `return c.navigate ? c.navigate(c.url).catch(() => {}) : Promise.resolve();` +
            `}));` +
            `})());});`
        );
    });

    app.get('/registerSW.js', (_req: Request, res: Response) => {
      res
        .status(200)
        .set({
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        })
        .end(
          `(function(){` +
            `if (!('serviceWorker' in navigator)) return;` +
            `var hadCtrl = Boolean(navigator.serviceWorker.controller);` +
            `Promise.all([` +
            `navigator.serviceWorker.getRegistrations().then(function(regs){ return Promise.all(regs.map(function(r){ return r.unregister(); })); }),` +
            `'caches' in window ? caches.keys().then(function(keys){ return Promise.all(keys.map(function(k){ return caches.delete(k); })); }) : Promise.resolve([])` +
            `]).then(function(){` +
            `if (hadCtrl) { try { if (!sessionStorage.getItem('__ahb_sw_reset__')) { sessionStorage.setItem('__ahb_sw_reset__', '1'); location.reload(); } } catch(_) {} }` +
            `}).catch(function(){});` +
            `})();`
        );
    });

    // DEVELOPMENT: Mount Vite middleware
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : undefined,
      },
      appType: 'custom',
    });

    app.use(vite.middlewares);

    app.use(async (req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();

      if (/\.(jpg|jpeg|png|gif|webp|svg|ico|css|js|woff2|json|txt|xml|webmanifest)$/i.test(req.path)) {
        return next();
      }

      try {
        const templatePath = path.resolve(ROOT_PATH, 'index.html');
        if (!fs.existsSync(templatePath)) {
          return next();
        }
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);

        const metadata = getSeoMetadata(req.path);
        const rendered = rewriteHtmlForSeo(template, metadata, false);
        const status = metadata.is404 ? 404 : 200;
        res
          .status(status)
          .set({
            'Content-Type': 'text/html',
            'Cache-Control': 'no-store, no-cache, must-revalidate',
          })
          .end(rendered);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    // PRODUCTION: Never long-cache sw.js, registerSW.js, manifest, or HTML documents
    const setProdCacheHeaders = (res: ServerResponse, filePath: string) => {
      if (/(?:^|\/)(?:sw\.js|registerSW\.js|workbox-[^/]+\.js)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      } else if (/\.html$/i.test(filePath) || /\.webmanifest$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      }
    };

    app.use(expressStaticGzip(DIST_PATH, {
      enableBrotli: true,
      orderPreference: ['br', 'gz'],
      index: false,
      serveStatic: {
        index: false,
        maxAge: '1y',
        setHeaders: setProdCacheHeaders,
      }
    }));
    app.use(express.static(DIST_PATH, { 
      index: false,
      maxAge: '1y',
      setHeaders: setProdCacheHeaders,
    }));

    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();

      // Return 404 immediately for missing physical assets
      if (/\.(jpg|jpeg|png|gif|webp|svg|ico|css|js|woff2|json|txt|xml|webmanifest)$/i.test(req.path)) {
        return res.status(404).send('Resource Not Found');
      }

      if (!fs.existsSync(INDEX_HTML_PATH)) {
        return res.status(500).send('Error de compilación: index.html no encontrado en dist. Ejecuta npm run build.');
      }

      try {
        const cleanPath = req.path.endsWith('/') && req.path.length > 1 ? req.path.slice(0, -1) : req.path;
        
        // If a pre-rendered static page exists for this route, serve it
        const prerenderedPath = path.join(DIST_PATH, cleanPath.startsWith('/') ? cleanPath.slice(1) : cleanPath, 'index.html');
        if (cleanPath !== '' && cleanPath !== '/' && fs.existsSync(prerenderedPath)) {
          const prerenderedHtml = fs.readFileSync(prerenderedPath, 'utf8');
          return res
            .status(200)
            .set({
              'Content-Type': 'text/html',
              'Cache-Control': 'public, max-age=0, must-revalidate',
            })
            .end(prerenderedHtml);
        }

        const html = fs.readFileSync(INDEX_HTML_PATH, 'utf8');
        const metadata = getSeoMetadata(req.path);
        const rendered = rewriteHtmlForSeo(html, metadata, true);
        const status = metadata.is404 ? 404 : 200;
        res
          .status(status)
          .set({
            'Content-Type': 'text/html',
            'Cache-Control': 'public, max-age=0, must-revalidate',
          })
          .end(rendered);
      } catch (error) {
        console.error('Error serving route:', error);
        res.status(500).send('Internal Server Error');
      }
    });
  }

  const listenPort =
    isProd && ENV_PORT && ENV_PORT !== NGINX_PORT ? ENV_PORT : PORT;

  const server = app.listen(listenPort, '0.0.0.0', () => {
    console.log(`🚀 AHB Insurance Server running on http://0.0.0.0:${listenPort} [${isProd ? 'PRODUCTION' : 'DEVELOPMENT'}]`);
  });

  server.on('error', (err) => {
    console.error(`Failed to bind port ${listenPort}:`, err);
    process.exit(1);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
