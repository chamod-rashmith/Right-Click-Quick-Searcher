/**
 * Right-Click Quick Searcher - Shared Constants
 */

const DEFAULT_ENGINES = [
  { id: "google", name: "Google", url: "https://www.google.com/search?q=%s", enabled: true, isDefault: true },
  { id: "wikipedia", name: "Wikipedia", url: "https://en.wikipedia.org/wiki/Special:Search?search=%s", enabled: true, isDefault: true },
  { id: "youtube", name: "YouTube", url: "https://www.youtube.com/results?search_query=%s", enabled: true, isDefault: true },
  { id: "duckduckgo", name: "DuckDuckGo", url: "https://duckduckgo.com/?q=%s", enabled: true, isDefault: true }
];

const PRESET_ENGINES = [
  { name: "Reddit", url: "https://www.reddit.com/search/?q=%s" },
  { name: "Stack Overflow", url: "https://stackoverflow.com/search?q=%s" },
  { name: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/search?q=%s" },
  { name: "GitHub", url: "https://github.com/search?q=%s" },
  { name: "MathWorks", url: "https://www.mathworks.com/search/site_search.html?q=%s" },
  { name: "Amazon", url: "https://www.amazon.com/s?k=%s" }
];
