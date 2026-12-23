const examples = [
  [
    'Searchable data table',
    'Tables',
    'Search, sort and page through a team directory.',
    'table',
    "\n  const [q, search] = useState(''),\n    [asc, sort] = useState(true),\n    [page, go] = useState(0);\n  const data = [\n    'Anika',\n    'Mira',\n    'Arun',\n    'Neha',\n    'Rohan',\n    'Aditi',\n    'Dev',\n    'Kiran',\n    'Ravi',\n    'Tara',\n    'Sam',\n    'Maya',\n  ].map((name, i) => ({\n    Name: name,\n    Team: ['Design', 'Product', 'Engineering'][i % 3],\n    Status: i % 3 ? 'Active' : 'Away',\n  }));\n  const rows = data\n    .filter((r) =>\n      Object.values(r).join(' ').toLowerCase().includes(q.toLowerCase()),\n    )\n    .sort((a, b) => a.Name.localeCompare(b.Name) * (asc ? 1 : -1));\n  return (\n    <>\n      <input\n        placeholder=\"Search people or teams\"\n        value={q}\n        onChange={(e) => {\n          search(e.target.value);\n          go(0);\n        }}\n      />\n      <div className=\"scroll\">\n        <table>\n          <thead>\n            <tr>\n              {columns.map((c) => (\n                <th key={c}>\n                  {c === 'Name' ? (\n                    <button onClick={() => sort(!asc)}>\n                      Name {asc ? '↑' : '↓'}\n                    </button>\n                  ) : (\n                    c\n                  )}\n                </th>\n              ))}\n            </tr>\n          </thead>\n          <tbody>\n            {rows.slice(page * size, (page + 1) * size).map((r) => (\n              <tr key={r.Name}>\n                {columns.map((c) => (\n                  <td key={c}>{r[c]}</td>\n                ))}\n              </tr>\n            ))}\n          </tbody>\n        </table>\n      </div>\n      <p>\n        {rows.length} matches · Page {page + 1}\n      </p>\n      <button disabled={!page} onClick={() => go(page - 1)}>\n        Previous\n      </button>\n      <button\n        disabled={(page + 1) * size >= rows.length}\n        onClick={() => go(page + 1)}\n      >\n        Next\n      </button>\n    </>\n  );",
  ],
  [
    'Editable inventory',
    'Tables',
    'Change item quantities and recalculate total stock.',
    'table',
    '\n  const [items, set] = useState([8, 12, 4]);\n  return (\n    <>\n      <table>\n        <tbody>\n          {items.map((n, i) => (\n            <tr key={i}>\n              <td>{[\'Monitor\', \'Keyboard\', \'Mouse\'][i]}</td>\n              <td>\n                <input\n                  aria-label="Quantity"\n                  type="number"\n                  min="0"\n                  value={n}\n                  onChange={(e) =>\n                    set(\n                      items.map((v, j) =>\n                        i === j ? Math.max(0, +e.target.value) : v,\n                      ),\n                    )\n                  }\n                />\n              </td>\n            </tr>\n          ))}\n        </tbody>\n      </table>\n      <b>Total stock · {items.reduce((a, b) => a + b, 0)}</b>\n    </>\n  );',
  ],
  [
    'Expandable orders',
    'Tables',
    'Reveal item and delivery details for each order.',
    'table',
    "\n  return ['Desk lamp', 'Headphones', 'Notebook'].map((name, i) => (\n    <details key={name}>\n      <summary>\n        Order #{108 + i} · {name}\n      </summary>\n      <p>\n        {i + 1} units · {['Packed', 'In transit', 'Delivered'][i]}\n      </p>\n    </details>\n  ));",
  ],
  [
    'Bulk selection',
    'Tables',
    'Select individual rows or the entire list.',
    'table',
    "\n  const names = ['Avery', 'Meera', 'David', 'Jo'],\n    [ids, set] = useState([]);\n  return (\n    <>\n      <button\n        onClick={() => set(ids.length === names.length ? [] : names)}\n      >\n        {ids.length === names.length ? 'Clear' : 'Select all'}\n      </button>{' '}\n      {ids.length} selected\n      {names.map((n) => (\n        <label key={n}>\n          <input\n            type=\"checkbox\"\n            checked={ids.includes(n)}\n            onChange={() =>\n              set(\n                ids.includes(n) ? ids.filter((i) => i !== n) : [...ids, n],\n              )\n            }\n          />\n          {n}\n        </label>\n      ))}\n    </>\n  );",
  ],
  [
    'Login form',
    'Forms',
    'Validate credentials locally and toggle password visibility.',
    'form',
    '\n  const [visible, toggle] = useState(false),\n    [ok, set] = useState(false);\n  return (\n    <form\n      onSubmit={(e) => {\n        e.preventDefault();\n        set(true);\n      }}\n    >\n      <p>Demo only. Use test credentials.</p>\n      <input type="email" required placeholder="Email" />\n      <input\n        required\n        type={visible ? \'text\' : \'password\'}\n        minLength={8}\n        placeholder="8+ characters"\n      />\n      <button type="button" onClick={() => toggle(!visible)}>\n        {visible ? \'Hide\' : \'Show\'}\n      </button>\n      <button>Validate</button>\n      {ok && <p>Form valid. No login request sent.</p>}\n    </form>\n  );',
  ],
  [
    'Step-by-step signup',
    'Forms',
    'Move between steps without losing field values.',
    'form',
    "\n  const [step, go] = useState(0),\n    [fields, set] = useState(['', '']);\n  return step === 2 ? (\n    <>\n      <p>{fields.join(' · ')}</p>\n      <button onClick={() => go(0)}>Edit</button>\n    </>\n  ) : (\n    <>\n      <p>Step {step + 1} of 2</p>\n      <input\n        value={fields[step]}\n        placeholder={['Your name', 'Company'][step]}\n        onChange={(e) =>\n          set(fields.map((v, i) => (i === step ? e.target.value : v)))\n        }\n      />\n      <button disabled={!step} onClick={() => go(step - 1)}>\n        Back\n      </button>\n      <button disabled={!fields[step].trim()} onClick={() => go(step + 1)}>\n        Next\n      </button>\n    </>\n  );",
  ],
  [
    'OTP input',
    'Forms',
    'Enter a six-digit code with automatic focus.',
    'form',
    "\n  const [v, set] = useState(''),\n    ref = React.useRef(null);\n  return (\n    <>\n      <input\n        ref={ref}\n        inputMode=\"numeric\"\n        placeholder=\"000000\"\n        style={{ letterSpacing: 12, fontSize: 23 }}\n        value={v}\n        onChange={(e) =>\n          set(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))\n        }\n      />\n      <p>\n        {v.length === 6\n          ? 'Ready for server verification'\n          : 6 - v.length + ' digits remaining'}\n      </p>\n      <button\n        onClick={() => {\n          set('');\n          ref.current.focus();\n        }}\n      >\n        Reset\n      </button>\n    </>\n  );",
  ],
  [
    'Contact form',
    'Forms',
    'Validate an email and limit message length.',
    'form',
    '\n  const [v, set] = useState(\'\'),\n    [sent, done] = useState(false);\n  return (\n    <form\n      onSubmit={(e) => {\n        e.preventDefault();\n        done(true);\n      }}\n    >\n      <input type="email" required placeholder="Work email" />\n      <textarea\n        required\n        maxLength={240}\n        placeholder="Your message"\n        value={v}\n        onChange={(e) => {\n          set(e.target.value);\n          done(false);\n        }}\n      />\n      <p>{v.length}/240</p>\n      <button>Check message</button>\n      {sent && <p>Valid message. Connect your API to send.</p>}\n    </form>\n  );',
  ],
  [
    'File drop zone',
    'Forms',
    'Drop a file to inspect its size and type locally.',
    'upload',
    '\n  const [file, set] = useState(null);\n  return (\n    <label\n      style={{ border: \'2px dashed #aab\', padding: 32 }}\n      onDragOver={(e) => e.preventDefault()}\n      onDrop={(e) => {\n        e.preventDefault();\n        set(e.dataTransfer.files[0]);\n      }}\n    >\n      Drop a file here\n      <input type="file" onChange={(e) => set(e.target.files[0])} />\n      {file && (\n        <b>\n          {file.name} · {file.size} bytes · {file.type}\n        </b>\n      )}\n    </label>\n  );',
  ],
  [
    'Image picker',
    'Forms',
    'Preview and remove a selected local image.',
    'upload',
    '\n  const [url, set] = useState(\'\');\n  React.useEffect(\n    () => () => {\n      if (url) URL.revokeObjectURL(url);\n    },\n    [url],\n  );\n  return url ? (\n    <>\n      <img width="100%" alt="Selected" src={url} />\n      <button onClick={() => set(\'\')}>Remove</button>\n    </>\n  ) : (\n    <input\n      type="file"\n      accept="image/*"\n      onChange={(e) => {\n        const f = e.target.files[0];\n        if (f) set(URL.createObjectURL(f));\n      }}\n    />\n  );',
  ],
  [
    'Responsive navbar',
    'Navigation',
    'Use a compact menu on smaller screens.',
    'nav',
    "\n  const [open, toggle] = useState(false),\n    [active, set] = useState('Home');\n  return (\n    <>\n      <style>\n        {\n          '@media(min-width:480px){.links{display:inline!important}.toggle{display:none}}'\n        }\n      </style>\n      <button className=\"toggle\" onClick={() => toggle(!open)}>\n        Menu\n      </button>\n      <span className=\"links\" style={{ display: open ? 'block' : 'none' }}>\n        {['Home', 'Work', 'About'].map((x) => (\n          <button\n            key={x}\n            onClick={() => {\n              set(x);\n              toggle(false);\n            }}\n          >\n            {x}\n          </button>\n        ))}\n      </span>\n      <h2>{active}</h2>\n    </>\n  );",
  ],
  [
    'Collapsible sidebar',
    'Navigation',
    'Collapse the side menu and switch workspaces.',
    'nav',
    "\n  const [wide, toggle] = useState(true),\n    [active, set] = useState('Workspace');\n  return (\n    <div style={{ display: 'flex', gap: 20 }}>\n      <aside style={{ width: wide ? 140 : 55 }}>\n        <button onClick={() => toggle(!wide)}>☰</button>\n        {['Inbox', 'Tasks', 'Reports'].map((t) => (\n          <div key={t}>\n            <button title={t} onClick={() => set(t)}>\n              {wide ? t : t[0]}\n            </button>\n          </div>\n        ))}\n      </aside>\n      <h3>{active}</h3>\n    </div>\n  );",
  ],
  [
    'Content tabs',
    'Navigation',
    'Switch between profile, security and billing panels.',
    'nav',
    "\n  const [tab, set] = useState(0);\n  return (\n    <>\n      {['Profile', 'Security', 'Billing'].map((x, i) => (\n        <button\n          aria-pressed={tab === i}\n          key={x}\n          disabled={tab === i}\n          onClick={() => set(i)}\n        >\n          {x}\n        </button>\n      ))}\n      <p>\n        {\n          [\n            'Personal information',\n            'Password and two-factor settings',\n            'Invoices and subscriptions',\n          ][tab]\n        }\n      </p>\n    </>\n  );",
  ],
  [
    'Breadcrumb trail',
    'Navigation',
    'Move back through nested folders.',
    'nav',
    "\n  const path = ['Home', 'Projects', 'DevForge', 'Assets'],\n    [i, set] = useState(3);\n  return (\n    <>\n      {path.slice(0, i + 1).map((n, j) => (\n        <span key={n}>\n          {j > 0 ? ' / ' : ''}\n          <button onClick={() => set(j)}>{n}</button>\n        </span>\n      ))}\n      <p>Viewing {path[i]}</p>\n      {i < 3 && (\n        <button onClick={() => set(i + 1)}>Open {path[i + 1]}</button>\n      )}\n    </>\n  );",
  ],
  [
    'Pagination',
    'Navigation',
    'Browse a list with numbered page controls.',
    'nav',
    '\n  const [page, set] = useState(1);\n  return (\n    <>\n      <h2>Page {page}</h2>\n      {[1, 2, 3].map((i) => (\n        <p key={i}>Record {(page - 1) * 3 + i}</p>\n      ))}\n      {[1, 2, 3, 4, 5].map((n) => (\n        <button key={n} disabled={n === page} onClick={() => set(n)}>\n          {n}\n        </button>\n      ))}\n    </>\n  );',
  ],
  [
    'Revenue overview',
    'Dashboards',
    'Compare revenue periods on an interactive chart.',
    'chart',
    "\n  const [year, set] = useState(0);\n  const values = [\n    [21, 45, 32, 58, 44, 79],\n    [45, 34, 61, 45, 80, 92],\n  ][year];\n  return (\n    <>\n      <button onClick={() => set(1 - year)}>\n        {year ? 'Previous' : 'Current'} period\n      </button>\n      <h2>₹{values.reduce((a, b) => a + b, 0) * 1000}</h2>\n      {values.map((n, i) => (\n        <div key={i}>\n          {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][i]}{' '}\n          <progress max={100} value={n} /> {n}k\n        </div>\n      ))}\n    </>\n  );",
  ],
  [
    'Task board',
    'Dashboards',
    'Add tasks and move them through three stages.',
    'board',
    "\n  const [tasks, set] = useState([\n      { name: 'Review wireframes', stage: 0 },\n      { name: 'Plan QA', stage: 1 },\n    ]),\n    [v, type] = useState('');\n  return (\n    <>\n      <form\n        onSubmit={(e) => {\n          e.preventDefault();\n          if (v.trim()) set([...tasks, { name: v, stage: 0 }]);\n          type('');\n        }}\n      >\n        <input\n          placeholder=\"Add task and press Enter\"\n          value={v}\n          onChange={(e) => type(e.target.value)}\n        />\n      </form>\n      {tasks.map((t, i) => (\n        <p key={i}>\n          <button\n            onClick={() =>\n              set(\n                tasks.map((x, j) =>\n                  i === j ? { ...x, stage: (x.stage + 1) % 3 } : x,\n                ),\n              )\n            }\n          >\n            {['To do', 'In progress', 'Done'][t.stage]}\n          </button>\n          {t.name}\n        </p>\n      ))}\n    </>\n  );",
  ],
  [
    'Expense tracker',
    'Dashboards',
    'Add expenses and review a running total.',
    'chart',
    "\n  const [list, set] = useState([250, 180]),\n    [v, type] = useState('');\n  return (\n    <>\n      <h2>Total ₹{list.reduce((a, b) => a + b, 0)}</h2>\n      <input\n        type=\"number\"\n        placeholder=\"Amount\"\n        value={v}\n        onChange={(e) => type(e.target.value)}\n      />\n      <button\n        disabled={!(+v > 0)}\n        onClick={() => {\n          set([...list, +v]);\n          type('');\n        }}\n      >\n        Add\n      </button>\n      {list.map((n, i) => (\n        <p key={i}>\n          ₹{n}{' '}\n          <button onClick={() => set(list.filter((_, j) => i !== j))}>\n            Remove\n          </button>\n        </p>\n      ))}\n    </>\n  );",
  ],
  [
    'Progress dashboard',
    'Dashboards',
    'Track checklist completion as a percentage.',
    'chart',
    "\n  const [flags, set] = useState([true, false, false, false]),\n    n = flags.filter(Boolean).length * 25;\n  return (\n    <>\n      <h2>{n}% complete</h2>\n      <progress max={100} value={n} />\n      {['Plan', 'Develop', 'Test', 'Release'].map((x, i) => (\n        <label key={x}>\n          <input\n            type=\"checkbox\"\n            checked={flags[i]}\n            onChange={() => set(flags.map((v, j) => (i === j ? !v : v)))}\n          />\n          {x}\n        </label>\n      ))}\n    </>\n  );",
  ],
  [
    'Debounced search',
    'Search',
    'Delay filtering until typing pauses for 350 ms.',
    'search',
    "\n  const [term, type] = useState(''),\n    [q, set] = useState('');\n  React.useEffect(() => {\n    const timer = setTimeout(() => set(term), 350);\n    return () => clearTimeout(timer);\n  }, [term]);\n  const hits = ['React', 'Redux', 'Express', 'Angular', 'Vue'].filter(\n    (x) => x.toLowerCase().includes(q.toLowerCase()),\n  );\n  return (\n    <>\n      <input\n        placeholder=\"Search frameworks\"\n        value={term}\n        onChange={(e) => type(e.target.value)}\n      />\n      <p>{term !== q ? 'Searching…' : hits.join(' · ') || 'No results'}</p>\n    </>\n  );",
  ],
  [
    'City autocomplete',
    'Search',
    'Pick a matching suggestion as you type.',
    'search',
    "\n  const [q, set] = useState('');\n  return (\n    <>\n      <input\n        placeholder=\"Start typing a city\"\n        value={q}\n        onChange={(e) => set(e.target.value)}\n      />\n      {q &&\n        ['Ranchi', 'Raipur', 'Delhi', 'Dehradun', 'Mumbai']\n          .filter(\n            (c) => c.toLowerCase().startsWith(q.toLowerCase()) && q !== c,\n          )\n          .map((c) => (\n            <button key={c} onClick={() => set(c)}>\n              {c}\n            </button>\n          ))}\n    </>\n  );",
  ],
  [
    'Product filters',
    'Search',
    'Combine category and maximum price filters.',
    'search',
    "\n  const [kind, set] = useState('All'),\n    [price, update] = useState(900);\n  return (\n    <>\n      <select onChange={(e) => set(e.target.value)}>\n        {['All', 'Office', 'Home'].map((x) => (\n          <option key={x}>{x}</option>\n        ))}\n      </select>\n      Up to ₹{price}\n      <input\n        type=\"range\"\n        min=\"0\"\n        max=\"1500\"\n        value={price}\n        onChange={(e) => update(+e.target.value)}\n      />\n      {[\n        ['Lamp', 800, 'Home'],\n        ['Mug', 250, 'Home'],\n        ['Chair', 1300, 'Office'],\n        ['Mouse', 400, 'Office'],\n      ]\n        .filter(([, p, c]) => p <= price && (kind === 'All' || kind === c))\n        .map(([n, p]) => (\n          <p key={n}>\n            {n} · ₹{p}\n          </p>\n        ))}\n    </>\n  );",
  ],
  [
    'Pricing page',
    'Pages',
    'Toggle monthly and annual rates and select a plan.',
    'page',
    "\n  const [annual, set] = useState(false),\n    [tier, choose] = useState('');\n  return (\n    <>\n      <label>\n        <input\n          type=\"checkbox\"\n          checked={annual}\n          onChange={() => set(!annual)}\n        />\n        Annual · two months free\n      </label>\n      {['Starter', 'Team', 'Pro'].map((t, i) => (\n        <p key={t}>\n          <button onClick={() => choose(t)}>{t}</button> ₹\n          {[99, 249, 499][i] * (annual ? 10 : 1)} /{' '}\n          {annual ? 'year' : 'month'}\n        </p>\n      ))}\n      {tier && <b>{tier} selected</b>}\n    </>\n  );",
  ],
  [
    'Landing page',
    'Pages',
    'Show a hero, call to action and feature highlights.',
    'page',
    "\n  const [open, set] = useState(false);\n  return (\n    <>\n      <small>FIELD NOTES</small>\n      <h1>Keep your ideas together.</h1>\n      <p>Collect notes and search your personal archive.</p>\n      <button onClick={() => set(!open)}>\n        {open ? 'Close' : 'Explore features'}\n      </button>\n      {open && (\n        <ul>\n          <li>Organize by topic</li>\n          <li>Find notes instantly</li>\n        </ul>\n      )}\n    </>\n  );",
  ],
  [
    'FAQ section',
    'Pages',
    'Expand answers one at a time.',
    'page',
    "\n  const [active, set] = useState(0);\n  return [\n    ['Can I export?', 'Use Download in the editor.'],\n    ['Where are drafts kept?', 'In this browser.'],\n    ['Can I edit?', 'Open a saved copy.'],\n  ].map(([q, a], i) => (\n    <div key={q}>\n      <button\n        aria-expanded={active === i}\n        onClick={() => set(active === i ? -1 : i)}\n      >\n        {q}\n      </button>\n      {active === i && <p>{a}</p>}\n    </div>\n  ));",
  ],
  [
    'Error recovery',
    'Pages',
    'Show a failure state and retry a simulated request.',
    'page',
    "\n  const [state, set] = useState('Failed');\n  return (\n    <>\n      <h2>{state === 'Failed' ? 'Unable to load page' : state}</h2>\n      <button\n        disabled={state === 'Loading…'}\n        onClick={() => {\n          if (state === 'Ready') set('Failed');\n          else {\n            set('Loading…');\n            setTimeout(() => set('Ready'), 800);\n          }\n        }}\n      >\n        {state === 'Ready' ? 'Simulate failure' : 'Retry'}\n      </button>\n    </>\n  );",
  ],
  [
    'Currency formatter',
    'Utilities',
    'Format amounts for three locales without conversion.',
    'tools',
    "\n  const [amount, set] = useState(120045),\n    [c, choose] = useState('INR');\n  return (\n    <>\n      <input\n        type=\"number\"\n        value={amount}\n        onChange={(e) => set(e.target.value)}\n      />\n      <select onChange={(e) => choose(e.target.value)}>\n        {['INR', 'USD', 'EUR'].map((x) => (\n          <option key={x}>{x}</option>\n        ))}\n      </select>\n      <h2>\n        {new Intl.NumberFormat(\n          { INR: 'en-IN', USD: 'en-US', EUR: 'de-DE' }[c],\n          { style: 'currency', currency: c },\n        ).format(+amount)}\n      </h2>\n    </>\n  );",
  ],
  [
    'Date formatter',
    'Utilities',
    'Display a date in several regional formats.',
    'tools',
    "\n  const [v, set] = useState('2026-12-23');\n  return (\n    <>\n      <input type=\"date\" value={v} onChange={(e) => set(e.target.value)} />\n      {v &&\n        ['en-IN', 'en-US', 'hi-IN'].map((l) => (\n          <p key={l}>\n            {l} ·{' '}\n            {new Intl.DateTimeFormat(l, {\n              dateStyle: 'full',\n              timeZone: 'UTC',\n            }).format(new Date(v))}\n          </p>\n        ))}\n    </>\n  );",
  ],
  [
    'JSON inspector',
    'Utilities',
    'Validate, indent or compact a JSON value.',
    'tools',
    "\n  const [v, set] = useState('{\"ready\":true}');\n  let valid = true,\n    data;\n  try {\n    data = JSON.parse(v);\n  } catch {\n    valid = false;\n  }\n  return (\n    <>\n      <textarea value={v} onChange={(e) => set(e.target.value)} />\n      <p>{valid ? 'Valid JSON' : 'Invalid JSON'}</p>\n      {[0, 2, 4].map((n) => (\n        <button\n          key={n}\n          disabled={!valid}\n          onClick={() => set(JSON.stringify(data, null, n))}\n        >\n          {n ? n + ' spaces' : 'Compact'}\n        </button>\n      ))}\n    </>\n  );",
  ],
  [
    'Async data panel',
    'Utilities',
    'Test loading, success and error states with a mock API.',
    'tools',
    "\n  const [result, set] = useState('Click a request');\n  async function request(fail) {\n    set('Loading…');\n    try {\n      const rows = await new Promise((resolve, reject) =>\n        setTimeout(\n          () =>\n            fail\n              ? reject(Error('Request failed'))\n              : resolve(['Ranchi', 'Pune', 'Kolkata']),\n          700,\n        ),\n      );\n      set(rows.join(', '));\n    } catch (e) {\n      set(e.message);\n    }\n  }\n  return (\n    <>\n      <button onClick={() => request(false)}>Load cities</button>\n      <button onClick={() => request(true)}>Test error</button>\n      <p>{result}</p>\n    </>\n  );",
  ],
];
export const catalog = examples.map(
  ([title, category, description, icon, body], i) => ({
    _id: 'ui-' + (i + 1),
    title,
    category,
    description,
    icon,
    body,
    mode: 'React',
    tags: category + ', React',
  }),
);
export const colors = ['#087f70', '#5145cd', '#c04a1b', '#2059be', '#ac3066'];
export function source(
  row,
  accent = colors[0],
  size = 4,
  columns = ['Name', 'Team', 'Status'],
  radius = 10,
) {
  const css = `.df{--accent:${accent};font:15px/1.55 system-ui;color:#1b2838;max-width:760px;margin:24px auto;padding:22px;border:1px solid #dce3eb;border-radius:${radius}px;background:white;overflow-wrap:anywhere}.df *{box-sizing:border-box;accent-color:var(--accent)}.df h2{margin:0 0 18px;letter-spacing:-.03em}.df button,.df input:not([type=checkbox]),.df select,.df textarea{font:inherit;padding:9px 12px;border-radius:${radius}px;border:1px solid #d6dfea;margin:5px 4px 8px 0;max-width:100%}.df button{background:var(--accent);color:white;cursor:pointer;border:0;font-weight:600}.df button:disabled{opacity:.48}.df input:not([type=checkbox]),.df textarea,.df select,.df label{display:block;width:100%;margin-bottom:12px}.df textarea{min-height:130px}.df .scroll{overflow:auto}.df table{width:100%;text-align:left;border-collapse:collapse}.df td,.df th,.df details{padding:10px;border-bottom:1px solid #dde4ee}.df th{background:#f5f8fb}.df summary{cursor:pointer}.df progress{width:65%}`;
  return `import React, { useState } from 'react'

export default function App() {
  return <section className="df">
    <style>{${JSON.stringify(css)}}</style>
    <h2>${row.title}</h2>
    <Example />
  </section>
}

function Example() {${row._id === 'ui-1' ? '\nconst size=' + size + ', columns=' + JSON.stringify(columns) : ''}
${row.body.trimEnd()}
}`;
}
