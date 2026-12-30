const anchors = new Map();

/** Register a function that returns the scroll position for a menu target. */
export function setAnchor(name, fn) {
  anchors.set(name, fn);
}

/** Returns the scroll position for a menu target, or null when unknown. */
export function getAnchor(name) {
  const fn = anchors.get(name);
  if (typeof fn !== 'function') return null;
  try {
    const y = fn();
    return Number.isFinite(y) ? y : null;
  } catch (err) {
    return null;
  }
}
