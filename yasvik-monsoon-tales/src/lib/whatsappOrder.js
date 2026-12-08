import { YASVIK_WHATSAPP_NUMBER } from '@/lib/storeLocation';

export function whatsappHref(message) {
  return `https://wa.me/${YASVIK_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function lineLabel(item = {}) {
  const title = String(item.title || item.name || 'Yasvik product').trim();
  const variant = String(item.variantLabel || item.variant_label || item.size || item.unit || '').trim();
  const qty = Math.max(1, Number(item.qty || item.quantity || 1));
  const price = Number(item.price);
  const lineTotal = Number.isFinite(price) ? Math.round(price * qty) : null;
  const pack = variant ? ` (${variant})` : '';
  const money = lineTotal != null ? ` — ₹${lineTotal}` : '';
  return `• ${title}${pack} x${qty}${money}`;
}

/** Prefill for ordering the full cart on WhatsApp (pickup / delivery). */
export function buildCartWhatsAppMessage(items = [], totalPrice = 0) {
  const lines = (items || []).map(lineLabel).filter(Boolean);
  const total = Number(totalPrice);
  const totalLine = Number.isFinite(total) && total > 0 ? `\nTotal: ₹${Math.round(total)}` : '';
  return [
    'Hi Yasvik! I want to place an order from yasvik.com:',
    '',
    ...lines,
    totalLine,
    '',
    'Please confirm availability. I can do store pickup or home delivery.',
  ].filter((line, index, arr) => !(line === '' && arr[index - 1] === '')).join('\n').trim();
}

/** Prefill for ordering one product pack. */
export function buildProductWhatsAppMessage({ title, size, qty = 1, price } = {}) {
  const pack = size ? ` (${size})` : '';
  const count = Math.max(1, Number(qty) || 1);
  const money = Number.isFinite(Number(price)) ? ` at ₹${Math.round(Number(price) * count)}` : '';
  return `Hi Yasvik! I want to order ${title || 'this product'}${pack} x${count}${money} from yasvik.com. Please confirm availability for pickup or delivery.`;
}

export function cartWhatsAppHref(items, totalPrice) {
  return whatsappHref(buildCartWhatsAppMessage(items, totalPrice));
}

export function productWhatsAppOrderHref(product) {
  return whatsappHref(buildProductWhatsAppMessage(product));
}
