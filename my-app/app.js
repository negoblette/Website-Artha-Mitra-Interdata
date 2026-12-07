/**
 * Passenger / LiteSpeed (cPanel) Entry Point
 *
 * cPanel menjalankan aplikasi Node.js lewat LiteSpeed "lsnode" (pengganti Phusion Passenger).
 * File ini adalah startup file yang dipanggil lsnode.
 *
 * For local development, use `npm run dev` instead.
 */

const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.HOSTNAME || '0.0.0.0';
const port = parseInt(process.env.PORT, 10) || 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// lsnode mengalihkan stdout (console.log) ke /dev/null; hanya stderr (console.error) yang masuk stderr.log.
const log = (...args) => console.error('[app.js]', ...args);

// Build (.next) dan Next.js yang terpasang di server WAJIB versi yang sama persis.
// Run NPM Install di cPanel tidak selalu mengikuti package-lock.json, jadi versi "next" dikunci tanpa ^
// di package.json dan dicek di sini. Beda versi = halaman gagal dibuat ulang (mis. "Error: Invalid URL").
try {
  const expectedNext = require('./package.json').dependencies.next;
  const installedNext = require('next/package.json').version;
  if (expectedNext !== installedNext) {
    log(`PERINGATAN: Next.js terpasang ${installedNext}, package.json meminta ${expectedNext}. ` +
      'Jalankan "Run NPM Install" lalu Restart, atau build ulang dengan versi yang sama.');
  } else {
    log(`Next.js ${installedNext} (sesuai package.json)`);
  }
} catch (err) {
  log('tidak bisa memeriksa versi Next.js:', err.message);
}

// Diagnosis bisa dimatikan dengan environment variable APP_URL_GUARD_LOG=0.
const DIAG_ENABLED = process.env.APP_URL_GUARD_LOG !== '0';
const DIAG_MAX_PER_PROCESS = 20;
let diagCount = 0;

/**
 * Di staging (LiteSpeed lsnode + Next.js 16.4) pembuatan ulang halaman (ISR) gagal dengan
 * "Error: Invalid URL" karena req.url ternyata kosong saat halaman dirender ulang.
 * Penjaga ini membuat req.url tidak bisa diisi nilai kosong:
 *  - nilai string yang valid tetap diterima (Next.js memang menulis ulang req.url secara normal);
 *  - nilai kosong (undefined / null / '') ditolak, URL terakhir yang valid dipertahankan,
 *    dan asal penulisannya (stack trace) dicatat ke stderr.log untuk diagnosis.
 */
function guardRequestUrl(req) {
  const initialUrl = req.url;
  let currentUrl = initialUrl;

  Object.defineProperty(req, 'url', {
    configurable: true,
    enumerable: true,
    get() {
      return currentUrl;
    },
    set(value) {
      if (typeof value === 'string' && value.length > 0) {
        currentUrl = value;
        return;
      }
      if (DIAG_ENABLED && diagCount < DIAG_MAX_PER_PROCESS) {
        diagCount += 1;
        log(
          `req.url hendak diisi ${JSON.stringify(value)} (awal: ${initialUrl}, sekarang: ${currentUrl}); nilai lama dipertahankan.`,
          new Error('asal penulisan req.url').stack
        );
      }
    },
  });
}

app.prepare().then(() => {
  createServer(async (req, res) => {
    if (typeof req.url !== 'string' || req.url.length === 0) {
      // Seharusnya tidak pernah terjadi; dicatat supaya kelihatan bila lsnode mengirim request tanpa URL.
      log(`request masuk tanpa URL (method ${req.method}).`);
    }
    guardRequestUrl(req);

    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error handling request:', err);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.end('Internal Server Error');
      } else {
        res.end();
      }
    }
  }).listen(port, hostname, () => {
    log(`ready (NODE_ENV=${process.env.NODE_ENV || 'development'})`);
  });
});
