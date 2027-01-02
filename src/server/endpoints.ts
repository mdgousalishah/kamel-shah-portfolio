/**
 * The site's JSON endpoints as plain (req, res) handlers, used by Vite's dev/preview server and
 * by server.ts. On Vercel each one is deployed from its own file in api/, built from the same parts.
 */
import chat from '../../api/chat.js';
import contact from '../../api/contact.js';
import github from '../../api/github.js';
import resume from '../../api/resume.js';

export const ENDPOINTS = {
  '/api/chat': chat,
  '/api/contact': contact,
  '/api/github': github,
  '/api/resume': resume,
} as const;
