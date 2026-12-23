import React from 'react';
import { createRoot } from 'react-dom/client';
import { transform } from 'sucrase';
const root = document.getElementById('root');
const output = document.getElementById('output');
function report(...args) {
  output.hidden = false;
  output.textContent = (
    output.textContent +
    args
      .map((x) => {
        try {
          return typeof x === 'string' ? x : (JSON.stringify(x) ?? String(x));
        } catch {
          return String(x);
        }
      })
      .join(' ') +
    '\n'
  ).slice(-6000);
}
console.log = console.error = console.info = console.warn = report;
addEventListener('error', (e) => report(e.message));
addEventListener('unhandledrejection', (e) => report(String(e.reason)));
const { mode, code } = JSON.parse(
  document.getElementById('payload').textContent,
);
try {
  if (mode === 'HTML') {
    const doc = new DOMParser().parseFromString(code, 'text/html');
    root.innerHTML = doc.body.innerHTML;
    for (const style of doc.head.querySelectorAll('style'))
      document.head.appendChild(style.cloneNode(true));
    for (const script of doc.querySelectorAll('script'))
      if (!script.src) new Function(script.textContent)();
  } else if (mode === 'CSS') {
    const style = document.createElement('style');
    style.textContent = code;
    document.head.append(style);
    root.innerHTML =
      '<div class="card"><h2>CSS preview</h2><p>Style .card, h2, p and button.</p><button>Try it</button></div>';
  } else if (mode === 'React') {
    const compiled = transform(code, {
      transforms: ['jsx', 'imports'],
      jsxRuntime: 'classic',
      production: true,
    }).code;
    const mod = {};
    const require = (name) => {
      if (name === 'react') return React;
      throw Error('Only React imports are available in this preview.');
    };
    new Function('React', 'exports', 'require', compiled)(React, mod, require);
    if (!mod.default) throw Error('Use export default function App() { … }');
    createRoot(root).render(React.createElement(mod.default));
  } else {
    const compiled =
      mode === 'TypeScript'
        ? transform(code, { transforms: ['typescript'] }).code
        : code;
    new Function(compiled)();
    if (output.hidden && !root.childNodes.length)
      report('Finished. Use console.log() to display results.');
  }
} catch (e) {
  report(String(e));
}
