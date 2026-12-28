// Replies can hold blanks such as {customer name}. This finds them and fills them in.
globalThis.Template = (() => {
  const BLANK = /\{([^{}\n]{1,40})\}/g;
  const key = (name) => name.trim().toLowerCase();

  function blanks(text) {
    const found = new Map();
    for (const [, name] of text.matchAll(BLANK)) {
      if (key(name) && !found.has(key(name))) found.set(key(name), name.trim());
    }
    return [...found.values()];
  }

  // Blanks without a value stay visible, so a preview shows what is still missing.
  function fill(text, values) {
    const byKey = new Map(Object.entries(values).map(([name, value]) => [key(name), value.trim()]));
    return text.replace(BLANK, (whole, name) => byKey.get(key(name)) || whole);
  }

  return { blanks, fill };
})();
