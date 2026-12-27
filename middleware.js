// superos.nxtcoreee3.online shows the page in /superos. Every other domain gets the normal homepage.
export const config = { matcher: '/' };

export default function middleware(request) {
  if (request.headers.get('host') !== 'superos.nxtcoreee3.online') return;
  return new Response(null, {
    headers: { 'x-middleware-rewrite': new URL('/superos/index.html', request.url).href },
  });
}
