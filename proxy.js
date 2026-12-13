import { next } from '@vercel/functions';

/**
 * Qlik Studio Colanta · canonicalizar enlaces de entrada.
 * Eliminar únicamente utm_source sin perder filtros de URL,
 * parámetros de autenticación, ruta ni consultas del usuario.
 * Ejecuta antes de entregar index.html, evitando que la app
 * aparezca cargada con ?utm_source=chatgpt.com en la barra.
 */
export default function proxy(request) {
  const url = new URL(request.url);
  if (!url.searchParams.has('utm_source')) {
    return next();
  }

  url.searchParams.delete('utm_source');
  return new Response(null, {
    status: 307,
    headers: {
      Location: url.pathname + url.search,
      'Cache-Control': 'no-store',
    },
  });
}
