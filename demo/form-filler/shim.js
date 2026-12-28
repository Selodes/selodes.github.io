// Lets a real extension popup run inside a normal web page.
// It answers the few chrome.* calls the popups make and points them at the sample page next to them.
(() => {
  const popup = document.documentElement.dataset.demo;
  const seed = {
    'table-exporter': {},
    'form-filler': {
      lastId: 'a',
      profiles: [
        { id: 'a', name: 'Casa Olmo (Spain)', custom: [{ match: 'VAT', value: 'ESB1234567' }], values: { firstName: 'Inés', lastName: 'Vidal', email: 'hola@casaolmo.example', phone: '+34 600 000 000', company: 'Casa Olmo', address1: 'Calle Mayor 12', city: 'Madrid', zip: '28013', country: 'Spain' } },
        { id: 'b', name: 'Dorn Handwerk (Germany)', custom: [{ match: 'VAT', value: 'DE123456789' }], values: { firstName: 'Jonas', lastName: 'Weiß', email: 'kontakt@dorn.example', phone: '+49 30 000000', company: 'Dorn Handwerk', address1: 'Lindenweg 4', city: 'Berlin', zip: '10115', country: 'Germany' } },
      ],
    },
    'quick-replies': {
      replies: [
        ['Order is on its way', 'Hi {customer name},\n\nyour order {order number} left our workshop today and should arrive by {delivery day}.\n\nKind regards,\nHarbor & Pine'],
        ['Damaged item', 'Hi {customer name},\n\nI am sorry your {item} arrived damaged. Could you send us a photo? We will ship a new part right away.'],
        ['Change of address', 'We can still change the address until the parcel leaves us. Where should it go?'],
        ['Return instructions', 'You can return any item within 30 days. The label is in the box.'],
      ].map(([title, text], i) => ({ id: String(i), title, text })),
    },
  }[popup];

  const pageReady = async () => {
    const frame = parent.document.getElementById('page');
    for (;;) {
      const w = frame.contentWindow;
      if (w && w.location.href !== 'about:blank' && w.document.readyState === 'complete') return w;
      await new Promise((r) => setTimeout(r, 50));
    }
  };

  globalThis.chrome = {
    tabs: { query: async () => [{ id: 1 }] },
    scripting: {
      async executeScript({ files, func, args = [] }) {
        const page = await pageReady();
        // Moving to this frame can drop the cursor on the sample page, so put it back in the reply box.
        const { activeElement, body } = page.document;
        if (activeElement === body) page.document.getElementById('reply')?.focus({ preventScroll: true });
        const code = files ? await (await fetch(files[0])).text() : `(${func})(...${JSON.stringify(args)})`;
        return [{ frameId: 0, result: page.eval(code) }];
      },
    },
    storage: { local: { get: async () => structuredClone(seed), set: async (v) => void Object.assign(seed, structuredClone(v)) } },
    runtime: { openOptionsPage() {} },
  };

  // Keep the portfolio page still when a popup puts the cursor in its search box.
  const focus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function () { focus.call(this, { preventScroll: true }); };
  // A real popup closes after inserting. This one goes back to its list.
  window.close = () => globalThis.openList?.();

  addEventListener('DOMContentLoaded', () => {
    const fit = () => { frameElement.style.height = `${Math.ceil(document.body.getBoundingClientRect().height)}px`; };
    new ResizeObserver(fit).observe(document.body);
    fit();
  });
})();
