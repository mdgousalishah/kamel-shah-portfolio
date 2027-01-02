/** Vercel function — POST /api/chat (the portfolio assistant). Logic: src/server/chatCore.ts */
// The .js extensions are required for Node ESM on Vercel; TypeScript and Vite map them to the .ts sources.
import { handleChat } from '../src/server/chatCore.js';
import { createJsonPostHandler } from '../src/server/http.js';

export default createJsonPostHandler(handleChat, {
  name: 'ChatAPI',
  failMessage: 'The assistant is unavailable right now. Please try again.',
});
