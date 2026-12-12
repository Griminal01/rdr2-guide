import '@testing-library/jest-dom/vitest';

// jsdom has no layout, so it does not implement scrolling; the app calls
// scrollTo when tabs and sheets change. Record the calls instead of failing.
if (typeof window !== 'undefined') {
  window.scrollTo = (() => {}) as typeof window.scrollTo;
}
