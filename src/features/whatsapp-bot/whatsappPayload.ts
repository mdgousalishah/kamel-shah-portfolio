import type { Inbound, OutMessage } from './types.js';

/**
 * Converts the engine's messages to and from the WhatsApp Cloud API format.
 * Used by the real webhook to send replies, and by the demo to show the exact payloads.
 */

/** Body for POST /{phone_number_id}/messages (WhatsApp Cloud API, sent through Kapso). */
export function toCloudApiMessage(message: OutMessage, to: string): Record<string, unknown> {
  const base = { messaging_product: 'whatsapp', recipient_type: 'individual', to };
  const header = (text?: string) => (text ? { header: { type: 'text', text: text.slice(0, 60) } } : {});
  const footer = (text?: string) => (text ? { footer: { text: text.slice(0, 60) } } : {});

  switch (message.kind) {
    case 'text':
      return { ...base, type: 'text', text: { body: message.body.slice(0, 4096), preview_url: false } };
    case 'buttons':
      return {
        ...base,
        type: 'interactive',
        interactive: {
          type: 'button',
          ...header(message.header),
          body: { text: message.body.slice(0, 1024) },
          ...footer(message.footer),
          action: {
            buttons: message.buttons.slice(0, 3).map((b) => ({ type: 'reply', reply: { id: b.id, title: b.title.slice(0, 20) } })),
          },
        },
      };
    case 'list':
      return {
        ...base,
        type: 'interactive',
        interactive: {
          type: 'list',
          ...header(message.header),
          body: { text: message.body.slice(0, 4096) },
          ...footer(message.footer),
          action: {
            button: message.button.slice(0, 20),
            sections: message.sections.map((s) => ({
              title: s.title.slice(0, 24),
              rows: s.rows.map((r) => ({
                id: r.id.slice(0, 200),
                title: r.title.slice(0, 24),
                ...(r.description ? { description: r.description.slice(0, 72) } : {}),
              })),
            })),
          },
        },
      };
  }
}

/** The part of an incoming WhatsApp message the bot understands, or undefined for media etc. */
export function fromCloudApiMessage(message: unknown): Inbound | undefined {
  if (!message || typeof message !== 'object') return undefined;
  const m = message as {
    type?: string;
    text?: { body?: unknown };
    interactive?: {
      type?: string;
      button_reply?: { id?: unknown; title?: unknown };
      list_reply?: { id?: unknown; title?: unknown };
    };
    button?: { payload?: unknown; text?: unknown };
  };
  if (m.type === 'text' && typeof m.text?.body === 'string') return { kind: 'text', text: m.text.body.slice(0, 1000) };
  if (m.type === 'interactive') {
    const r = m.interactive?.type === 'list_reply' ? m.interactive.list_reply : m.interactive?.button_reply;
    if (r && typeof r.id === 'string') return { kind: 'reply', id: r.id, title: typeof r.title === 'string' ? r.title : undefined };
  }
  // Quick-reply buttons on approved template messages arrive as type "button".
  if (m.type === 'button' && typeof m.button?.text === 'string') return { kind: 'text', text: m.button.text };
  return undefined;
}

/** The webhook-side shape of a tap, as WhatsApp delivers it — used by the demo's event log. */
export function inboundAsCloudApi(inbound: Inbound, choiceKind: 'button' | 'list' = 'button'): Record<string, unknown> {
  if (inbound.kind === 'text') return { type: 'text', text: { body: inbound.text } };
  const key = choiceKind === 'list' ? 'list_reply' : 'button_reply';
  return { type: 'interactive', interactive: { type: key, [key]: { id: inbound.id, title: inbound.title ?? '' } } };
}
