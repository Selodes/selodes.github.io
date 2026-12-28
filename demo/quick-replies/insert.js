// Runs in the page. Finds the text box the cursor was in and types the reply there.
globalThis.QuickReplies = (() => {
  const TYPES = ['text', 'search', 'url', 'tel'];

  function focused() {
    let el = document.activeElement;
    while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
    return el;
  }

  function isTextBox(el) {
    if (!el) return false;
    if (el.isContentEditable) return true;
    if (el.disabled || el.readOnly) return false;
    return el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && TYPES.includes(el.type));
  }

  // "box": the cursor is here. "frame": it is in a frame inside this one.
  function look() {
    const el = focused();
    if (isTextBox(el)) return 'box';
    return el?.tagName === 'IFRAME' ? 'frame' : '';
  }

  function insert(text) {
    const el = focused();
    if (!isTextBox(el)) return false;
    el.focus();
    // execCommand keeps the page's own undo working and tells the page about the change.
    if (document.execCommand('insertText', false, text)) return true;
    if (el.isContentEditable) return false;
    el.setRangeText(text, el.selectionStart, el.selectionEnd, 'end');
    el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
    return true;
  }

  return { look, insert };
})();
