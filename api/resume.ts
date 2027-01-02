/**
 * Vercel function — POST /api/resume. Logic: src/server/resumeCore.ts
 * Emails the resume link to a visitor who asks for it, and tells Kamel who asked.
 * Uses the same CONTACT_SMTP_* settings as the contact form.
 */
// The .js extensions are required for Node ESM on Vercel; TypeScript and Vite map them to the .ts sources.
import { createJsonPostHandler } from '../src/server/http.js';
import { handleResumeRequest } from '../src/server/resumeCore.js';

export default createJsonPostHandler(handleResumeRequest, {
  name: 'ResumeAPI',
  failMessage: 'The email could not be sent. Please download the resume directly.',
});
