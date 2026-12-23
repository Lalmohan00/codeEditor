import toast from 'react-hot-toast';
import { languages, clean } from './redux/PasteSlice';
export async function copy(value, label = 'Code copied') {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(label);
  } catch {
    window.prompt('Copy this text manually', value);
  }
}
export function download(item) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([item.content], { type: 'text/plain;charset=utf-8' }),
  );
  a.download =
    (item.title
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .slice(0, 80) || 'snippet') +
    '.' +
    languages[item.language][1];
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export function share(item) {
  const bytes = new TextEncoder().encode(JSON.stringify(clean(item)));
  if (bytes.length > 5500)
    return toast.error(
      'Too large for a link. Download and share the file instead.',
    );
  if (
    !confirm(
      'Anyone with this link can read a copy of the code, even after you delete it. Never share secrets. Continue?',
    )
  )
    return;
  const url = new URL(location.href);
  url.search = '';
  url.hash =
    '/share/' +
    btoa(String.fromCharCode(...bytes))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replace(/=+$/, '');
  copy(url.href, 'Snapshot link copied');
}
export function readShared(token) {
  try {
    if (!token || token.length > 7500) return null;
    const bytes = Uint8Array.from(
      atob(token.replaceAll('-', '+').replaceAll('_', '/')),
      (c) => c.charCodeAt(0),
    );
    return clean(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}
export const editURL = (id) => '/?pasteId=' + encodeURIComponent(id);
export const viewURL = (id) => '/pastes/' + encodeURIComponent(id);
