import app from '../server.js';

/**
 * Vercel Serverless Function entrypoint wrapping the Express app.
 * Normalizes `/api/...` paths so all Express routes work seamlessly under `/api`.
 */
export default function handler(req, res) {
  const url = new URL(req.url || '/', 'http://localhost');
  const rewrittenPath = url.searchParams.get('__vercel_path');

  if (rewrittenPath !== null) {
    url.searchParams.delete('__vercel_path');
    const query = url.searchParams.toString();
    const normalizedPath = rewrittenPath.startsWith('/') ? rewrittenPath : `/${rewrittenPath}`;
    req.url = normalizedPath + (query ? `?${query}` : '');
  } else if (url.pathname === '/api' || url.pathname === '/api/' || url.pathname.startsWith('/api/index')) {
    const query = url.searchParams.toString();
    req.url = '/' + (query ? `?${query}` : '');
  } else if (url.pathname.startsWith('/api/')) {
    const query = url.searchParams.toString();
    req.url = (url.pathname.slice(4) || '/') + (query ? `?${query}` : '');
  }

  return app(req, res);
}
