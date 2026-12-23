'use client';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { EditorView } from '@codemirror/view';
const modes: Record<string, any[]> = {
  React: [javascript({ jsx: true })],
  TypeScript: [javascript({ typescript: true })],
  JavaScript: [javascript()],
  HTML: [html()],
  CSS: [css()],
  Python: [python()],
  Java: [java()],
  Text: [],
};
Object.values(modes).forEach((a) => a.push(EditorView.lineWrapping));
export default function Code({ mode, code, change }: any) {
  return (
    <CodeMirror
      theme="dark"
      value={code}
      height="490px"
      extensions={modes[mode]}
      onChange={change}
    />
  );
}
