import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { processEmail } from './server/emailHandler';
import { saveOrder, findOrder } from './server/orderStore';
import { generateSitemapXml, generateRobotsTxt } from './server/sitemapHandler';
import { resolveRouteSeo } from './server/seoRenderer';
import { injectSeoIntoHtml } from './server/htmlInjector';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ALLOWED_FORM_TYPES = new Set(['order', 'quote', 'inquiry', 'concierge', 'newsletter', 'contact']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function startServer() {
  const app = express();

  // Security Headers Middleware
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Middleware for body parsing
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  // API Route: Send Email via Zoho SMTP
  app.post('/api/send-email', async (req, res) => {
    try {
      const body = req.body || {};
      if (!body.formType || !ALLOWED_FORM_TYPES.has(body.formType)) {
        return res.status(400).json({ success: false, code: 'INVALID_FORM_TYPE', error: 'Invalid form submission type.' });
      }

      // Extract sender email for basic server-side validation
      const senderEmail =
        body.customer?.email ||
        body.studioQuote?.email ||
        body.inquiry?.email ||
        body.concierge?.email ||
        body.newsletter?.email ||
        '';

      if (!senderEmail || !EMAIL_REGEX.test(String(senderEmail).trim())) {
        return res.status(400).json({ success: false, code: 'INVALID_EMAIL', error: 'Please provide a valid email address.' });
      }

      // Save order record in session store if this is an order submission
      if (body.formType === 'order' && body.orderNumber && body.customer) {
        saveOrder({
          orderNumber: String(body.orderNumber),
          email: String(body.customer.email),
          fullName: String(body.customer.fullName || ''),
          productionCompany: String(body.customer.productionCompany || ''),
          address: String(body.customer.address || ''),
          suburb: String(body.customer.suburb || ''),
          state: String(body.customer.state || ''),
          postcode: String(body.customer.postcode || ''),
          deliveryMethod: String(body.customer.deliveryMethod || 'express'),
          paymentMethod: String(body.customer.paymentMethod || 'invoice_link'),
          items: Array.isArray(body.items) ? body.items : [],
          grandTotal: Number(body.pricing?.grandTotal || 0),
          createdAt: new Date().toISOString(),
        });
      }

      const result = await processEmail(body);
      if (result.success) {
        return res.json({ success: true, message: result.message });
      }

      const status = result.code === 'SMTP_NOT_CONFIGURED' ? 503 : 500;
      return res.status(status).json({
        success: false,
        code: result.code || 'EMAIL_FAILED',
        error: result.message,
      });
    } catch (err: any) {
      console.error('Unhandled API send-email error:', err);
      return res.status(500).json({ success: false, code: 'INTERNAL_ERROR', error: 'Internal server error' });
    }
  });

  // API Route: Track Order Lookup
  app.post('/api/track-order', (req, res) => {
    const { orderNumber, email } = req.body || {};
    if (!orderNumber || !email) {
      return res.status(400).json({ error: 'Order Number and Email are required.' });
    }

    const cleanOrder = String(orderNumber).trim().toUpperCase();
    const cleanEmail = String(email).trim().toLowerCase();

    const stored = findOrder(cleanOrder, cleanEmail);
    if (stored) {
      return res.json({
        orderNumber: stored.orderNumber,
        email: stored.email,
        productionCompany: stored.productionCompany || 'Private Production',
        projectName: 'Submitted Studio Order',
        orderDate: new Date(stored.createdAt).toLocaleDateString('en-AU', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }),
        estimatedDelivery: stored.deliveryMethod === 'express' ? '1–2 Business Days (Awaiting Payment / Dispatch)' : '2–4 Business Days',
        carrier: stored.deliveryMethod === 'express' ? 'StarTrack / AusPost Express' : 'Australia Post Tracked Parcel',
        trackingNumber: 'PENDING-DISPATCH',
        status: 'processing',
        statusBadge: 'Order Logged • Awaiting Dispatch',
        statusDescription: 'Order received by our Melbourne logistics desk. Tracking activates upon carrier collection.',
        dispatchFacility: {
          name: 'Central Prop Vault & Dispatch',
          address: '113 Parkes Road',
          city: 'Melbourne',
          state: 'Victoria',
          postcode: '3000',
        },
        deliveryAddress: {
          recipient: stored.fullName,
          productionCompany: stored.productionCompany || stored.fullName,
          facility: stored.productionCompany || 'Delivery Address',
          street: stored.address,
          suburb: stored.suburb,
          state: stored.state,
          postcode: stored.postcode,
        },
        items: stored.items.map((item, idx) => ({
          id: item.id || `item-${idx}`,
          name: item.name,
          denomination: item.denomination,
          notesCount: item.notesCount,
          quantity: item.quantity,
          securityBatch: 'ALLOCATING-BATCH',
          serialPrefix: 'PENDING-SEAL',
        })),
        timeline: [
          {
            id: 't-0',
            date: 'Today',
            time: new Date(stored.createdAt).toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' }),
            location: 'AUS PROP CASH Production Portal',
            title: 'Order Logged & Invoice Requested',
            description: 'Awaiting settlement confirmation and Melbourne prop vault allocation.',
            status: 'processing',
            completed: true,
          },
        ],
        tamperSealId: 'ASSIGNED-AT-PACKING',
        rbaComplianceRef: `RBA-${stored.state || 'VIC'}-${stored.orderNumber}`,
        customsDeclarationNote: 'Certified non-negotiable theatrical cinema prop currency.',
      });
    }

    // No newly submitted order matched; return 404 so client checks verified demo orders
    return res.status(404).json({ found: false });
  });

  // API Route: Health check
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'AUS PROP CASH Email & Order Server',
      smtpConfigured: Boolean(process.env.SMTP_PASS),
    });
  });

  // Technical SEO Route: robots.txt
  app.get('/robots.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(generateRobotsTxt());
  });

  // Technical SEO Route: sitemap.xml
  app.get('/sitemap.xml', (_req, res) => {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(generateSitemapXml());
  });

  // Canonical redirect from plural /products/:slug page route to /product/:slug
  // (Static assets like /products/*.jpg have file extensions and are excluded)
  app.get('/products/:slug', (req, res, next) => {
    const { slug } = req.params;
    if (!slug || /\.[a-z0-9]+$/i.test(slug)) {
      return next();
    }
    return res.redirect(301, `/product/${encodeURIComponent(slug)}`);
  });

  // Serve Vite in dev or static in prod with SSR & Dynamic Metadata Injection
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });

    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        const seo = resolveRouteSeo(url);
        const html = injectSeoIntoHtml(template, seo);
        res.status(seo.statusCode).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, { index: false }));

    app.get('*', (req, res) => {
      try {
        const url = req.originalUrl;
        const template = fs.readFileSync(path.resolve(distPath, 'index.html'), 'utf-8');
        const seo = resolveRouteSeo(url);
        const html = injectSeoIntoHtml(template, seo);
        res.status(seo.statusCode).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
      } catch (err) {
        res.status(500).send('Error rendering page');
      }
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`🎬 AUS PROP CASH Server active on http://0.0.0.0:${PORT}`);
  });
}

startServer();

