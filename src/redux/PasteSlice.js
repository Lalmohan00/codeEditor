import { createSlice } from '@reduxjs/toolkit';
import toast from 'react-hot-toast';

const storageKey = 'pastes';
export const languages = {
  javascript: ['JavaScript', 'js'],
  typescript: ['TypeScript', 'ts'],
  python: ['Python', 'py'],
  java: ['Java', 'java'],
  text: ['Plain text', 'txt'],
};
export function clean(value) {
  if (
    !value ||
    typeof value.title !== 'string' ||
    typeof value.content !== 'string'
  )
    throw Error('Invalid snippet');
  return {
    title: value.title,
    content: value.content,
    language:
      typeof value.language === 'string' &&
      Object.hasOwn(languages, value.language)
        ? value.language
        : 'javascript',
  };
}
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(data)) throw Error();
    const seen = new Set();
    const items = data.map((x) => {
      if (typeof x._id !== 'string' || !x._id || seen.has(x._id)) throw Error();
      seen.add(x._id);
      return { ...x, ...clean(x) };
    });
    return { items, blocked: false };
  } catch {
    return { items: [], blocked: true };
  }
}
const slice = createSlice({
  name: 'paste',
  initialState: load(),
  reducers: { replace: (_, action) => action.payload },
});
export const reload = () => (dispatch) =>
  dispatch(slice.actions.replace(load()));
export const commit = (action, item) => (dispatch, getState) => {
  const old = getState().paste.items;
  const current = load();
  if (current.blocked) {
    toast.error(
      'Browser storage is unavailable or damaged. No data was changed.',
    );
    return false;
  }
  if (JSON.stringify(old) !== JSON.stringify(current.items)) {
    dispatch(slice.actions.replace(current));
    toast.error('Library changed in another tab. Review before saving.');
    return false;
  }
  const others = old.filter((x) => x._id !== item._id);
  if (action !== 'create' && others.length === old.length) {
    toast.error('This snippet no longer exists.');
    return false;
  }
  const items = action === 'delete' ? others : [item, ...others];
  try {
    localStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    toast.error('Storage full or disabled. Download a copy first.');
    return false;
  }
  dispatch(slice.actions.replace({ items, blocked: false }));
  toast.success(action === 'delete' ? 'Snippet deleted' : 'Snippet saved');
  return true;
};
export default slice.reducer;
