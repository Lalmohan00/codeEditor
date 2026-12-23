import CodeMirror from '@uiw/react-codemirror';
import { EditorView } from '@codemirror/view';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { oneDark } from '@codemirror/theme-one-dark';
import { FiCopy, FiDownload, FiLink, FiFileText } from 'react-icons/fi';
import { copy, download, share } from '../utils';
import { languages } from '../redux/PasteSlice';
const modes = {
  javascript: [javascript()],
  typescript: [javascript({ typescript: true })],
  python: [python()],
  java: [java()],
  text: [],
};
for (const extensions of Object.values(modes))
  extensions.push(EditorView.lineWrapping);
export default function Code({ item, onChange }) {
  const { content, language, title } = item;
  const [label, extension] = languages[language];
  return (
    <section className="code">
      <div className="bar">
        <span className="filename">
          <FiFileText />
          {title.trim() || 'untitled'}.{extension}
        </span>
        <div className="actions">
          <button
            title="Copy code"
            aria-label="Copy code"
            disabled={!content}
            onClick={() => copy(content)}
          >
            <FiCopy />
            <span>Copy</span>
          </button>
          <button
            title="Download file"
            aria-label="Download file"
            disabled={!content}
            onClick={() => download(item)}
          >
            <FiDownload />
            <span>Download</span>
          </button>
          <button
            title="Share snapshot"
            aria-label="Share snapshot"
            disabled={!content}
            onClick={() => share(item)}
          >
            <FiLink />
            <span>Share</span>
          </button>
        </div>
      </div>
      <CodeMirror
        theme={oneDark}
        value={content}
        extensions={modes[language]}
        editable={!!onChange}
        readOnly={!onChange}
        onChange={onChange}
        height="100%"
        placeholder="Start typing or paste code here…"
        basicSetup={{ foldGutter: true, highlightActiveLine: !!onChange }}
      />
      <div className="status">
        <span>{label}</span>
        <span>
          {content.split('\n').length} lines · {content.length} characters
        </span>
      </div>
    </section>
  );
}
