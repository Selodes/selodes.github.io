// Runs inside the page. Defines the filler; popup.js then calls it with a profile.
globalThis.FormFiller = (() => {
  // Standard autocomplete tokens are the most reliable signal, so they go first.
  const AUTOCOMPLETE = {
    'given-name': 'firstName', 'family-name': 'lastName', name: 'fullName', email: 'email',
    tel: 'phone', 'tel-national': 'phone', organization: 'company', 'organization-title': 'jobTitle',
    url: 'website', 'street-address': 'address1', 'address-line1': 'address1', 'address-line2': 'address2',
    'address-level2': 'city', 'address-level1': 'state', 'postal-code': 'zip',
    country: 'country', 'country-name': 'country',
  };

  // Order matters: specific patterns come before general ones.
  const PATTERNS = [
    ['firstName', /\b(first|given|fore) ?name\b|\bfname\b/],
    ['lastName', /\b(last|family) ?name\b|\bsurname\b|\blname\b/],
    ['company', /\b(company|organi[sz]ation|business|employer)\b/],
    ['jobTitle', /\b(job ?title|position|role|occupation)\b/],
    ['email', /\be ?mail\b/],
    ['phone', /\b(phone|mobile|tel|telephone|cell)\b/],
    ['website', /\b(website|web ?site|homepage|url)\b/],
    ['address2', /\b(address ?(line)? ?2|apt|apartment|suite|unit|floor)\b/],
    ['zip', /\b(zip|post ?code|postal)\b/],
    ['city', /\b(city|town)\b/],
    ['state', /\b(state|province|region|county)\b/],
    ['country', /\bcountry\b/],
    ['address1', /\b(address|street)\b/],
    ['notes', /\b(message|notes?|comments?|enquiry|inquiry|details)\b/],
    ['fullName', /\b(full ?name|your name|contact name|name)\b/],
  ];

  // Passwords, cards and one-time codes are never touched, whatever the profile says.
  const SECRET = /\b(password|passcode|pin|cvv|cvc|csc|card|iban|account number|ssn|social security|otp|captcha|security code)\b/;
  const SKIP_TYPES = new Set(['password', 'hidden', 'file', 'submit', 'button', 'reset', 'image', 'checkbox', 'radio', 'range', 'color']);

  const words = (s) =>
    (s || '')
      .replace(/([a-z])([A-Z0-9])/g, '$1 $2')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
      .toLowerCase();

  const clues = (el) => {
    const labelledBy = (el.getAttribute('aria-labelledby') || '')
      .split(/\s+/)
      .map((id) => id && document.getElementById(id)?.textContent);
    return {
      label: words([...(el.labels || [])].map((l) => l.textContent).concat(labelledBy, el.getAttribute('aria-label') || '').join(' ')),
      attrs: [el.name, el.id, el.placeholder].map(words).filter(Boolean),
    };
  };

  function keyFor(el) {
    const { label, attrs } = clues(el);
    const auto = (el.getAttribute('autocomplete') || '').toLowerCase().split(/\s+/).pop();
    if (/^(cc-|one-time-code|current-password|new-password)/.test(auto)) return null;
    if (SECRET.test(`${label} ${attrs.join(' ')}`)) return null;
    if (AUTOCOMPLETE[auto]) return AUTOCOMPLETE[auto];
    for (const text of [label, ...attrs]) {
      const hit = text && PATTERNS.find(([, re]) => re.test(text));
      if (hit) return hit[0];
    }
    if (el.type === 'email') return 'email';
    if (el.type === 'tel') return 'phone';
    if (el.type === 'url') return 'website';
    return null;
  }

  function customFor(el, custom) {
    const { label, attrs } = clues(el);
    if (SECRET.test(`${label} ${attrs.join(' ')}`)) return undefined;
    return custom.find(({ match, value }) => {
      const m = words(match);
      return m && value && [label, ...attrs].some((t) => ` ${t} `.includes(` ${m} `));
    })?.value;
  }

  function setValue(el, value) {
    if (el.tagName === 'SELECT') {
      const want = words(value);
      const options = [...el.options].filter((o) => !o.disabled);
      const option =
        options.find((o) => words(o.textContent) === want || words(o.value) === want) ||
        options.find((o) => want.length > 2 && words(o.textContent).startsWith(want));
      if (!option) return false;
      el.value = option.value;
    } else {
      // The native setter makes React and similar frameworks notice the change.
      const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement;
      Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(el, value);
      if (el.value === '' && value !== '') return false;
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  function flash(el) {
    el.animate([{ boxShadow: '0 0 0 3px #2b5fb8' }, { boxShadow: '0 0 0 3px transparent' }], { duration: 1600 });
  }

  function fill(profile, overwrite) {
    const v = profile.values;
    const values = { ...v, fullName: [v.firstName, v.lastName].filter(Boolean).join(' ') };
    const result = { fields: 0, filled: 0, kept: 0 };
    for (const el of document.querySelectorAll('input, select, textarea')) {
      if (SKIP_TYPES.has(el.type) || el.disabled || el.readOnly || !el.getClientRects().length) continue;
      result.fields++;
      const value = customFor(el, profile.custom || []) ?? values[keyFor(el)];
      if (!value) continue;
      const hasValue = el.tagName === 'SELECT' ? el.selectedIndex > 0 : el.value !== '';
      if (hasValue && !overwrite) {
        result.kept++;
        continue;
      }
      if (setValue(el, value)) {
        result.filled++;
        flash(el);
      }
    }
    return result;
  }

  return { fill, keyFor };
})();
