import { next } from '@vercel/functions';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { loginPage } from './login-page.js';

export const config = { runtime: 'nodejs' };

const username = 'minverso';
const cookieName = '__Host-mina-session';
const sessionAge = 8 * 60 * 60;
const usernameCookie = '__Host-mina-username';
const usernameAge = 30 * 24 * 60 * 60;
const privateHeaders = { 'Cache-Control': 'private, no-store' };
const hash = value => createHash('sha256').update(value).digest();
const matches = (actual, expected) => timingSafeEqual(hash(actual), hash(expected));
const signature = (expires, secret, password) =>
  createHmac('sha256', secret).update(`mina:${expires}:${password}`).digest('base64url');

function readCookie(request, name) {
  return (request.headers.get('cookie') ?? '').split(/;\s*/)
    .find(value => value.startsWith(name + '='))?.slice(name.length + 1);
}

function validSession(request, secret, password) {
  const token = readCookie(request, cookieName)?.match(/^(\d{10,12})\.([\w-]{43})$/);
  return token && Number(token[1]) > Date.now() / 1000
    && matches(token[2], signature(token[1], secret, password));
}

function showLogin(rememberedUsername, failed = false, remember = Boolean(rememberedUsername)) {
  return new Response(loginPage({ failed, rememberedUsername, remember }), {
    status: failed ? 401 : 200,
    headers: {
      ...privateHeaders,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export default async function middleware(request) {
  const url = new URL(request.url);
  if (url.pathname === '/assets/minverso-logo.png') return next();
  const password = process.env.MINA_ACCESS_PASSWORD;
  const secret = process.env.MINA_SESSION_SECRET;
  if (!password || !secret) {
    return new Response('Acceso temporalmente no disponible.', { status: 503, headers: privateHeaders });
  }

  const page = url.pathname === '/' || url.pathname === '/index.html';
  const rememberedUsername = readCookie(request, usernameCookie) === username ? username : '';
  if (page && request.method === 'POST') {
    if (request.headers.get('origin') !== url.origin) {
      return new Response(null, { status: 403, headers: privateHeaders });
    }
    const form = await request.formData().catch(() => null);
    const remember = form?.get('remember-username') === 'yes';
    if (form?.get('username') !== username || !matches(String(form.get('password') ?? ''), password)) {
      return showLogin(form?.get('username') === username ? username : rememberedUsername, true, remember);
    }
    const expires = String(Math.floor(Date.now() / 1000) + sessionAge);
    const headers = new Headers({
      ...privateHeaders,
      Location: '/' + url.search,
    });
    const cookieOptions = 'Path=/; Secure; HttpOnly; SameSite=Lax';
    headers.append('Set-Cookie', `${cookieName}=${expires}.${signature(expires, secret, password)}; Max-Age=${sessionAge}; ${cookieOptions}`);
    headers.append('Set-Cookie', `${usernameCookie}=${remember ? username : ''}; Max-Age=${remember ? usernameAge : 0}; ${cookieOptions}`);
    return new Response(null, { status: 303, headers });
  }

  const authorization = request.headers.get('authorization') ?? '';
  const credentials = authorization.match(/^Basic ([A-Za-z0-9+/]+={0,2})$/i)?.[1] ?? '';
  const expected = Buffer.from(`${username}:${password}`).toString('base64');
  if (validSession(request, secret, password) || matches(credentials, expected)) {
    if (/^\/assets\/mina-v8-textures\/[a-f0-9]{64}\.png$/.test(url.pathname)) return next({headers:{'Cache-Control':'private, max-age=3600, immutable'}});
    return next({ headers: privateHeaders });
  }
  // The original Android APK handles the HTTP challenge in its native dialog.
  const androidWebView = /\bAndroid\b.*; wv\)/i.test(request.headers.get('user-agent') ?? '');
  if (page && !androidWebView) return showLogin(rememberedUsername);
  const headers = { ...privateHeaders, 'Content-Type': 'text/plain; charset=utf-8' };
  if (androidWebView) headers['WWW-Authenticate'] = 'Basic realm="Visor Mina", charset="UTF-8"';
  return new Response('Ingresa al visor Mina para continuar.', { status: 401, headers });
}
