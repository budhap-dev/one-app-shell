// The small shop page used when a tab has no web address, so the demo works with no network.
import { customerById, money, productPicture, products, tabs, tabTitle } from '../../config';
import type { Theme } from '../../theme/themes';
import { appColour, appTint, color, radius } from '../../theme/tokens';
import { productSvg } from '../../ui/art';

const safe = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function shopPage(id: string, customerId: string, theme: Theme) {
  const pair = appColour(id);
  const picks = customerById(customerId).picks.map((pick) => pick.product);
  const rank = (product: string) => (picks.includes(product) ? picks.indexOf(product) : picks.length);
  const shown = Object.values(products).filter((p) => p.app === id).sort((a, b) => rank(a.id) - rank(b.id)).slice(0, 4);
  // The drawing shows until the picture for the barcode has loaded, and stays if it can't.
  const fetched = (product: string) => {
    const address = productPicture(product);
    return address ? `<img src="${safe(address)}" alt="" onload="this.parentNode.classList.add('loaded')">` : '';
  };
  const items = shown.map((p) => `
    <li>
      <div class="picture" aria-hidden="true">${productSvg(p.id) ?? ''}${fetched(p.id)}</div>
      <h2>${safe(p.name)}</h2>
      <p>${safe(p.detail)}</p>
      <strong>${safe(money(p.price))}</strong>
      <button data-id="${safe(p.id)}" aria-label="Add ${safe(p.name)} to list">Add to list</button>
    </li>`).join('');
  return `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safe(tabTitle(id))}</title>
<style>
  * { box-sizing: border-box; margin: 0 }
  body { font: 16px/1.45 system-ui, -apple-system, Roboto, sans-serif; color: ${color.text}; background: ${color.page} }
  header { background: ${pair.main}; color: ${pair.on}; padding: 24px 16px }
  h1 { font-size: 28px; line-height: 1.2 }
  ul { list-style: none; padding: 16px; display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); max-width: 1040px; margin: auto }
  li { background: ${color.surface}; border: 1px solid ${color.divider}; border-radius: ${radius.l}px; padding: 12px; display: flex; flex-direction: column; gap: 4px }
  .picture { background: ${appTint(id)}; border-radius: ${radius.m}px; padding: 12px; min-height: 110px; display: grid; place-items: center }
  .picture svg { width: 88px; height: 88px }
  .picture img { display: none; width: 100%; height: 88px; object-fit: contain }
  .loaded { background: ${color.surface} }
  .loaded svg { display: none }
  .loaded img { display: block }
  h2 { font-size: 16px; line-height: 1.3; margin-top: 4px }
  p { color: ${color.textMuted}; font-size: 14px }
  button { margin-top: auto; min-height: 48px; border: 0; border-radius: 24px; background: ${theme.action}; color: ${theme.onAction}; font: inherit; font-weight: 700; padding: 8px }
  button:focus-visible { outline: 3px solid ${color.text}; outline-offset: 2px }
  button[aria-disabled=true] { background: ${color.successSoft}; color: ${color.success} }
</style></head>
<body>
<header><p id="hello" style="color:inherit">Welcome</p><h1>${safe(tabs[id]?.pageHeading ?? tabTitle(id))}</h1></header>
<main><ul>${items}</ul></main>
<script>
  const tell = (message) => {
    const text = JSON.stringify(message);
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(text);
    else parent.postMessage(text, '*');
  };
  addEventListener('message', (event) => {
    try {
      const message = JSON.parse(event.data);
      if (message.type === 'session') document.getElementById('hello').textContent = 'Hello ' + message.firstName + ', you are signed in';
    } catch {}
  });
  document.querySelectorAll('button').forEach((button) => button.addEventListener('click', () => {
    if (button.getAttribute('aria-disabled')) return;
    tell({ type: 'added-to-list', productId: button.dataset.id });
    button.textContent = '✓ Added';
    button.setAttribute('aria-disabled', 'true');
  }));
  tell({ type: 'session-needed' });
</script>
</body></html>`;
}
