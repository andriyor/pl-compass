import type { ImportForm } from '../components/ImportForms.tsx'

// Ways to import in Python. Behaviour checked by hand on CPython 3.10, 3.12, 3.14 and 3.15.
const PY = 'https://docs.python.org/3/'
const STMT: [string, string] = ['Python: the import statement', `${PY}reference/simple_stmts.html#the-import-statement`]

export const FORMS: ImportForm[] = [
  {
    id: 'module',
    title: 'import module',
    from: { file: 'helpers.py', code: 'TAX = 0.2\n\ndef total(price):\n    return price * (1 + TAX)' },
    to: { file: 'app.py', code: 'import helpers\nimport os.path   # binds os, loads os.path\n\nhelpers.total(10)' },
    get: 'One name, the module object; you reach everything through it. A dotted import binds the top name (os), not the last one.',
    note: 'The default in most style guides: helpers.total says where total comes from, and attribute lookups happen at call time, so you always see the module’s current values (like import * as in JavaScript).',
    links: [STMT, ['Python tutorial: modules', `${PY}tutorial/modules.html`]],
  },
  {
    id: 'from',
    title: 'from … import',
    from: { file: 'counter.py', code: 'count = 0\n\ndef bump():\n    global count\n    count += 1' },
    to: { file: 'app.py', code: 'from counter import count, bump\nimport counter\n\nbump()\ncount          # 0: a copy taken at import\ncounter.count  # 1' },
    get: 'The objects themselves, bound to names in your module at the moment of the import.',
    note: 'Unlike JavaScript’s live bindings, a value the module later reassigns doesn’t reach you; mutating a shared list or dict does. In a circular import it fails with “cannot import name … from partially initialized module”.',
    links: [STMT],
  },
  {
    id: 'as',
    title: 'Alias (as)',
    from: { file: 'numpy', code: '# a package with a long name\n# and a well-known short one' },
    to: { file: 'app.py', code: 'import numpy as np\nimport matplotlib.pyplot as plt\nfrom datetime import datetime as dt' },
    get: 'The same module or object under a name you choose.',
    note: 'Stick to the community’s aliases (np, pd, plt) so code reads the same everywhere; use it otherwise only to avoid a clash.',
    links: [STMT],
  },
  {
    id: 'star',
    title: 'Star (*)',
    from: { file: 'shapes.py', code: '__all__ = ["Circle", "Square"]\n\nclass Circle: ...\nclass Square: ...\nclass _Base: ...' },
    to: { file: 'app.py', code: 'from shapes import *\n\nCircle()   # where did this come from?' },
    get: 'Every name in __all__, or without it every name not starting with _.',
    note: 'Fine in the REPL, avoided in code: readers and tools can’t tell where a name came from, and a new name in the module can silently shadow yours. Only allowed at module level; Ruff flags it (F403, F405).',
    links: [STMT, ['Ruff: F405', 'https://docs.astral.sh/ruff/rules/undefined-local-with-import-star/']],
  },
  {
    id: 'relative',
    title: 'Relative (from .)',
    from: { file: 'shop/helpers.py', code: 'def total(price):\n    return price * 1.2' },
    to: { file: 'shop/cart.py', code: 'from . import helpers\nfrom .helpers import total\nfrom ..core import db   # one package up' },
    get: 'Modules found relative to the current package, not to the file or the working directory.',
    note: 'Works only when the file was imported as part of a package. Run it as python shop/cart.py and it fails; see “Will this import work?” below. Many teams use absolute imports everywhere instead.',
    links: [['Python: package relative imports', `${PY}reference/import.html#package-relative-imports`]],
  },
  {
    id: 'package',
    title: 'Package (__init__.py)',
    from: { file: 'shop/__init__.py', code: 'from .cart import Cart\nfrom .helpers import total\n\n__all__ = ["Cart", "total"]' },
    to: { file: 'app.py', code: 'import shop\n\nshop.Cart()        # re-exported\nfrom shop import Cart' },
    get: 'import shop runs shop/__init__.py once and gives you its names.',
    note: 'A package’s public face, like a JavaScript index.js. Keep it light: everything it imports loads with the package. A folder without __init__.py still imports, as a namespace package.',
    links: [['Python tutorial: packages', `${PY}tutorial/modules.html#packages`], ['PEP 420: namespace packages', 'https://peps.python.org/pep-0420/']],
  },
  {
    id: 'function',
    title: 'Inside a function',
    from: { file: 'pandas', code: '# a library that takes\n# a second to import' },
    to: { file: 'cli.py', code: 'def export(rows):\n    import pandas as pd   # only when export runs\n    pd.DataFrame(rows).to_csv("out.csv")' },
    get: 'The import runs when the function is first called; later calls find it in sys.modules.',
    note: 'The classic way to keep a CLI starting fast or to break an import cycle. From 3.15, lazy import does the same at the top of the file.',
    links: [STMT],
  },
  {
    id: 'lazy',
    title: 'lazy import (3.15)',
    from: { file: 'json', code: '# any module' },
    to: { file: 'app.py', code: 'lazy import json\nlazy from pathlib import Path\n\ndef save(data):\n    json.dumps(data)   # loaded here, on first use' },
    get: 'A name that loads its module the first time you use it.',
    note: 'New in Python 3.15 (PEP 810). Only at module level: a SyntaxError inside a function, a try block or with *. python -X lazy_imports=all makes every import lazy to try it on existing code.',
    links: [['PEP 810: explicit lazy imports', 'https://peps.python.org/pep-0810/']],
  },
  {
    id: 'dynamic',
    title: 'importlib',
    from: { file: 'plugins/csv_export.py', code: 'def run(rows):\n    ...' },
    to: { file: 'app.py', code: 'import importlib\n\nname = f"plugins.{fmt}_export"\nplugin = importlib.import_module(name)\nplugin.run(rows)' },
    get: 'A module chosen by a string at run time.',
    note: 'For plugins and optional backends. Synchronous, unlike JavaScript’s import(). Prefer it to the low-level __import__.',
    links: [['Python: importlib', `${PY}library/importlib.html`]],
  },
  {
    id: 'optional',
    title: 'Optional (try/except)',
    from: { file: 'simplejson', code: '# a json-compatible library,\n# maybe not installed' },
    to: { file: 'app.py', code: 'try:\n    import simplejson as json\nexcept ImportError:\n    import json\n\nimport sys\nif sys.version_info >= (3, 11):\n    import tomllib\nelse:\n    import tomli as tomllib' },
    get: 'Whichever module is available, under one name.',
    note: 'For optional speed-ups and backports. Catch ImportError, not Exception, or a bug inside the module looks like it’s missing. Type checkers understand the sys.version_info form.',
    links: [STMT],
  },
  {
    id: 'type-checking',
    title: 'TYPE_CHECKING',
    from: { file: 'models.py', code: 'from orders import Order   # orders imports models too\n\nclass User: ...' },
    to: { file: 'orders.py', code: 'from typing import TYPE_CHECKING\nif TYPE_CHECKING:\n    from models import User\n\ndef assign(order, user: User) -> None: ...' },
    get: 'Names the type checker sees and the running program never imports.',
    note: 'Breaks cycles that exist only for type hints. Before 3.14 the annotation must be quoted ("User") or use from __future__ import annotations; from 3.14 annotations are evaluated lazily (PEP 649), so plain User works.',
    links: [['typing.TYPE_CHECKING', `${PY}library/typing.html#typing.TYPE_CHECKING`], ['PEP 649', 'https://peps.python.org/pep-0649/']],
  },
]

// How `import x` finds x, in order.
export const LOOKUP: { step: string; what: string }[] = [
  { step: 'sys.modules', what: 'The cache. A module runs once per process; every later import gets the same object back. That’s also why editing a file doesn’t change a running REPL.' },
  { step: 'Built-in modules', what: 'Modules compiled into the interpreter, such as sys and builtins.' },
  { step: 'sys.path[0]', what: 'The script’s folder for python app.py, or the current directory for python -m and the REPL. Runs before the standard library, so a local random.py hides the real one (3.13+ says so in the error). python -P skips this entry.' },
  { step: 'PYTHONPATH', what: 'Any folders in the environment variable, in order.' },
  { step: 'Standard library', what: 'The rest of the stdlib, from the Python install.' },
  { step: 'site-packages', what: 'What pip or uv installed into the active environment, including editable installs of your own project (pip install -e ., uv sync).' },
]
export const LOOKUP_NOTE = 'The first match wins. Compiled bytecode is cached in __pycache__ next to each source file.'

export type Run = 'script' | 'module' | 'installed'
export type Style = 'absolute' | 'relative' | 'sibling'
export const RUNS: { v: Run; text: string }[] = [
  { v: 'script', text: 'python shop/main.py' },
  { v: 'module', text: 'python -m shop.main' },
  { v: 'installed', text: 'installed (uv run, pip install -e)' },
]
export const STYLES: { v: Style; text: string; code: string }[] = [
  { v: 'absolute', text: 'from shop import helpers', code: 'from shop import helpers' },
  { v: 'relative', text: 'from . import helpers', code: 'from . import helpers' },
  { v: 'sibling', text: 'import helpers', code: 'import helpers' },
]

// shop/main.py imports shop/helpers.py, run from the project root. Results checked on CPython 3.10 and 3.15.
export function importResult(run: Run, style: Style): { ok: boolean; message: string; why: string } {
  if (run === 'script') {
    if (style === 'sibling') return { ok: true, message: 'works', why: 'python shop/main.py puts the shop folder itself on sys.path, so helpers is a top-level module. It breaks as soon as main is imported any other way.' }
    if (style === 'relative') return { ok: false, message: 'ImportError: attempted relative import with no known parent package', why: 'Run as a script, main.py is __main__, not shop.main, so there is no package for the dot to mean.' }
    return { ok: false, message: "ModuleNotFoundError: No module named 'shop'", why: 'sys.path[0] is the shop folder, not the project root, so there is no shop package to find inside it.' }
  }
  const how = run === 'module' ? 'python -m puts the current directory on sys.path and imports main as shop.main' : 'An installed package is on sys.path through site-packages, and its entry point imports main as shop.main'
  if (style === 'sibling') return { ok: false, message: "ModuleNotFoundError: No module named 'helpers'", why: `${how}, so helpers only exists as shop.helpers.` }
  return { ok: true, message: 'works', why: `${how}, so ${style === 'relative' ? 'the dot means shop' : 'shop is a package Python can find'}.` }
}

// Python's imports next to JavaScript's ES modules.
export const VS_JS: { topic: string; py: string; js: string }[] = [
  { topic: 'A module is', py: 'A .py file; a folder (with or without __init__.py) is a package', js: 'A file; a package is a folder with package.json' },
  { topic: 'Whole module', py: 'import json', js: "import * as json from './json.js'" },
  { topic: 'Some names', py: 'from json import dumps', js: "import { dumps } from './json.js'" },
  { topic: 'What you get', py: 'The object at import time; later reassignments in the module are not seen', js: 'Live, read-only bindings that follow the module' },
  { topic: 'Default export', py: 'None: every top-level name is importable', js: 'export default' },
  { topic: 'Public names', py: 'Everything; _private by convention, __all__ only limits *', js: 'Only what is exported' },
  { topic: 'Relative paths', py: 'from . import x, only inside a package', js: './x.js, from any file' },
  { topic: 'On demand', py: 'importlib.import_module (synchronous), import inside a function, lazy import (3.15)', js: 'await import() (asynchronous)' },
  { topic: 'Where names resolve', py: 'sys.path at run time', js: 'Paths and node_modules, resolved before the code runs' },
  { topic: 'Circular imports', py: 'from-import fails with “partially initialized module”', js: 'Using a binding before it’s set throws a ReferenceError' },
]

export const LOOKUP_LINKS: [string, string][] = [
  ['Python: the import system', `${PY}reference/import.html`],
  ['Python: sys.path initialization', `${PY}library/sys_path_init.html`],
  ['python -P', `${PY}using/cmdline.html#cmdoption-P`],
]
export const RESOLVER_LINKS: [string, string][] = [
  ['src layout vs flat layout', 'https://packaging.python.org/en/latest/discussions/src-layout-vs-flat-layout/'],
  ['Python: the -m switch', `${PY}using/cmdline.html#cmdoption-m`],
]
