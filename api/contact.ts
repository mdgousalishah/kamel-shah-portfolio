/**
 * Vercel function — POST /api/contact. Logic: src/server/contactCore.ts
 *
 * Configure CONTACT_SMTP_* (and optionally CONTACT_TO_EMAIL) in
 * Vercel → Project → Settings → Environment Variables, then redeploy.
 */
// The .js extensions are required for Node ESM on Vercel; TypeScript and Vite map them to the .ts sources.
import { handleContactSubmission } from '../src/server/contactCore.js';
import { createJsonPostHandler } from '../src/server/http.js';

export default createJsonPostHandler(handleContactSubmission, {
  name: 'ContactAPI',
  failMessage: 'Message could not be sent. Please try again or contact me directly.',
});
