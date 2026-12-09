/* Parse fetched RSI pages without attaching their markup to the live document. */
(function (root) {
  'use strict';
  const removedElements = ['script', 'style', 'iframe', 'object', 'embed', 'template',
    'svg', 'math', 'img', 'video', 'audio', 'source', 'link', 'base', 'meta'];
  function parse(html) {
    if (typeof Document.parseHTML === 'function') {
      return Document.parseHTML(html, {
        sanitizer: { removeElements: removedElements, attributes: ['class', 'href'] },
      });
    }
    // Chromium 121–145: bundled, unmodified DOMPurify. Firefox requires the native API.
    if (!root.DOMPurify?.isSupported) throw new Error('SANITIZER_UNAVAILABLE');
    return root.DOMPurify.sanitize(html, {
      RETURN_DOM_FRAGMENT: true,
      FORBID_TAGS: removedElements,
      ALLOWED_ATTR: ['class', 'href'],
      ALLOW_DATA_ATTR: false,
      ALLOW_ARIA_ATTR: false,
    });
  }
  root.HangarRsiHtml = { parse };
})(globalThis);
