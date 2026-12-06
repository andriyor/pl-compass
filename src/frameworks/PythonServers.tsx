import { useState } from 'react'
import { FW } from './frameworks.ts'
import { BrandIcon } from '../components/BrandIcon.tsx'

type Kind = 'wsgi' | 'asgi' | 'asyncio' | 'own'

const KINDS: Record<Kind, {
  title: string
  tagline: string
  server: string
  iface: string | null // null: the framework is its own server
  frameworks: string[]
  pick: string
  watch: string
  code: string
  loop: boolean
}> = {
  wsgi: {
    title: 'WSGI',
    tagline: 'The classic synchronous interface (PEP 3333, 2003). The server calls your app once per request, and that call holds a worker until it returns.',
    server: 'Gunicorn · uWSGI · Waitress',
    iface: 'WSGI: app(environ, start_response)',
    frameworks: ['flask', 'django', 'falcon'],
    pick: 'Classic web apps, admin panels and CRUD on a relational database, especially with sync libraries. Mature, simple to debug, huge ecosystem.',
    watch: 'No WebSockets or long-lived connections. A slow request (a slow API call, a big upload) holds a whole worker, so you scale by adding workers.',
    code: `def app(environ, start_response):
    start_response("200 OK", [("Content-Type", "text/plain")])
    return [b"hello"]`,
    loop: false,
  },
  asgi: {
    title: 'ASGI',
    tagline: 'The async successor to WSGI. An async app handles HTTP, WebSockets and startup/shutdown events, and one worker juggles many waiting requests.',
    server: 'Uvicorn · Hypercorn · Granian · Daphne',
    iface: 'ASGI: async app(scope, receive, send)',
    frameworks: ['starlette', 'fastapi', 'litestar', 'django', 'falcon'],
    pick: 'New APIs that spend most of their time waiting on databases or other services; WebSockets, server-sent events, streaming. The default for new Python services.',
    watch: 'One blocking call (a sync DB driver, time.sleep, heavy CPU work) freezes every request on that worker. Sync code must go to a thread pool.',
    code: `async def app(scope, receive, send):
    await send({"type": "http.response.start", "status": 200,
                "headers": [(b"content-type", b"text/plain")]})
    await send({"type": "http.response.body", "body": b"hello"})`,
    loop: true,
  },
  asyncio: {
    title: 'asyncio-native',
    tagline: 'Neither WSGI nor ASGI: the library runs its own HTTP server directly on asyncio. aiohttp also ships an async HTTP client in the same package.',
    server: 'aiohttp’s own server (or its Gunicorn worker)',
    iface: null,
    frameworks: ['aiohttp'],
    pick: 'One process that both serves and makes many HTTP calls: bots, proxies, scrapers, small services, low-level control over the connection.',
    watch: 'Not an ASGI app, so ASGI servers and middleware don’t apply. Same event-loop rule as ASGI: never block it.',
    code: `from aiohttp import web

async def hello(request):
    return web.Response(text="hello")

web.run_app(web.Application().add_routes([web.get("/", hello)]))`,
    loop: true,
  },
  own: {
    title: 'Own server',
    tagline: 'The framework brings its own event-loop server, so one package is the whole stack. Tornado predates ASGI; Sanic can also run under an ASGI server.',
    server: 'built into the framework',
    iface: null,
    frameworks: ['tornado', 'sanic'],
    pick: 'An existing Tornado or Sanic app, or when one dependency to deploy matters most.',
    watch: 'Fewer shared tools: middleware and servers from the ASGI world don’t plug in. For a new project, ASGI keeps server and framework swappable.',
    code: `from sanic import Sanic, text

app = Sanic("hello")

@app.get("/")
async def hello(request):
    return text("hello")`,
    loop: true,
  },
}
const IDS = Object.keys(KINDS) as Kind[]

const GUIDE: { need: string; pick: string; ids: string[] }[] = [
  { need: 'Classic web app with forms, admin and a SQL database', pick: 'WSGI, or Django on ASGI later', ids: ['django', 'flask'] },
  { need: 'New JSON API that waits a lot on databases and other services', pick: 'ASGI', ids: ['fastapi', 'litestar'] },
  { need: 'WebSockets, server-sent events, streaming', pick: 'ASGI', ids: ['starlette', 'fastapi'] },
  { need: 'Serve and call many HTTP APIs from one process', pick: 'asyncio-native', ids: ['aiohttp'] },
  { need: 'Heavy CPU work per request', pick: 'Either: async doesn’t help. Use more processes or a job queue', ids: ['flask', 'fastapi'] },
  { need: 'You already run Tornado or Sanic', pick: 'Keep it; prefer ASGI for new services', ids: ['tornado', 'sanic'] },
]

const COMPARE: { q: string; a: Record<Kind, string> }[] = [
  { q: 'Your app is', a: { wsgi: 'a sync function', asgi: 'an async function', asyncio: 'aiohttp handlers', own: 'the framework’s handlers' } },
  { q: 'Requests per worker', a: { wsgi: 'one at a time per thread', asgi: 'thousands waiting at once', asyncio: 'thousands waiting at once', own: 'thousands waiting at once' } },
  { q: 'WebSockets', a: { wsgi: 'no', asgi: 'yes', asyncio: 'yes', own: 'yes' } },
  { q: 'Servers', a: { wsgi: 'Gunicorn, uWSGI, Waitress, Granian', asgi: 'Uvicorn, Hypercorn, Granian, Daphne', asyncio: 'its own', own: 'its own (Sanic also ASGI)' } },
  { q: 'Swap server or framework', a: { wsgi: 'yes', asgi: 'yes', asyncio: 'no', own: 'no' } },
]

function Stack({ kind }: { kind: Kind }) {
  const k = KINDS[kind]
  const W = 600
  const box = (y: number, h: number, label: string, sub: string, tone: 'server' | 'iface' | 'fw') => (
    <g>
      <rect x={16} y={y} width={276} height={h} rx={8} fill={tone === 'fw' ? '#16304f' : '#232322'} stroke={tone === 'fw' ? '#3987e5' : tone === 'iface' ? '#d95926' : '#5d5c58'} strokeDasharray={tone === 'iface' ? '5 4' : undefined} />
      <text x={30} y={y + 22} fontSize={10} fill="#898781" letterSpacing="0.08em">{label}</text>
      <text x={30} y={y + 40} fontSize={sub.length > 34 ? 11 : 12.5} fill="#f0efec" fontFamily={tone === 'iface' ? 'ui-monospace, monospace' : undefined}>{sub}</text>
    </g>
  )
  const fwNames = k.frameworks.map((id) => FW[id].name).join(' · ')
  return (
    <svg viewBox={`0 0 ${W} 236`} className="w-full" role="img" aria-label={`${k.title}: server, interface and framework layers`}>
      <text x={20} y={18} fontSize={11} fill="#898781" letterSpacing="0.08em">REQUEST ↓</text>
      {k.iface ? (
        <>
          {box(28, 54, 'SERVER', k.server, 'server')}
          {box(98, 54, 'INTERFACE', k.iface, 'iface')}
          {box(168, 54, 'FRAMEWORK', fwNames, 'fw')}
          {[82, 152].map((y) => <line key={y} x1={154} x2={154} y1={y} y2={y + 16} stroke="#5d5c58" strokeWidth={1.5} markerEnd="url(#ps-arrow)" />)}
        </>
      ) : (
        <>
          <rect x={16} y={28} width={276} height={194} rx={8} fill="#16304f" stroke="#3987e5" />
          <text x={34} y={50} fontSize={10} fill="#898781" letterSpacing="0.08em">SERVER + FRAMEWORK IN ONE</text>
          <text x={34} y={70} fontSize={12.5} fill="#f0efec">{fwNames}</text>
          <text x={34} y={92} fontSize={11.5} fill="#c3c2b7">{k.server}</text>
          <text x={34} y={200} fontSize={11} fill="#898781">no WSGI / ASGI layer in between</text>
        </>
      )}
      <defs>
        <marker id="ps-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 10 5 0 10z" fill="#5d5c58" />
        </marker>
      </defs>

      {/* how one worker handles requests */}
      <text x={310} y={18} fontSize={11} fill="#898781" letterSpacing="0.08em">{k.loop ? 'ONE WORKER, ONE EVENT LOOP' : 'FOUR WORKERS, ONE REQUEST EACH'}</text>
      {k.loop ? (
        <g>
          <rect x={310} y={40} width={270} height={120} rx={8} fill="#232322" stroke="#383835" />
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={326 + (i % 6) * 42} y={58 + Math.floor(i / 6) * 44} width={32} height={26} rx={5} fill={i % 5 === 0 ? '#3987e5' : 'transparent'} stroke="#3987e5" strokeOpacity={0.8} />
          ))}
          <text x={310} y={184} fontSize={11.5} fill="#c3c2b7">Filled: computing now. Outlined: waiting on I/O,</text>
          <text x={310} y={200} fontSize={11.5} fill="#c3c2b7">costing almost nothing.</text>
        </g>
      ) : (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={310} y={40 + i * 34} width={200} height={26} rx={5} fill="#232322" stroke="#383835" />
              <text x={320} y={57 + i * 34} fontSize={10.5} fill="#898781">worker {i + 1}</text>
              <rect x={380} y={44 + i * 34} width={i === 1 ? 120 : 60} height={18} rx={4} fill="#3987e5" fillOpacity={i === 1 ? 0.35 : 1} stroke="#3987e5" />
              {i === 1 && <text x={440} y={57 + i * 34} fontSize={9.5} fill="#f0efec" textAnchor="middle">slow API call</text>}
            </g>
          ))}
          {[0, 1, 2].map((i) => <rect key={i} x={530 + i * 16} y={92} width={12} height={18} rx={3} fill="none" stroke="#898781" strokeDasharray="3 2" />)}
          <text x={310} y={194} fontSize={11.5} fill="#c3c2b7">New requests queue until a worker is free;</text>
          <text x={310} y={210} fontSize={11.5} fill="#c3c2b7">a slow call blocks its worker the whole time.</text>
        </g>
      )}
    </svg>
  )
}

export function PythonServers({ onPick }: { onPick: (id: string) => void }) {
  const [kind, setKind] = useState<Kind>('asgi')
  const k = KINDS[kind]
  const chip = (id: string) => (
    <button key={id} onClick={() => onPick(id)} className="inline-flex items-center gap-1.5 rounded-full bg-raised py-1 pr-2.5 pl-2 text-xs text-ink-2 ring-1 ring-white/10 hover:text-ink">
      <BrandIcon id={id} name={FW[id].name} size={16} />
      {FW[id].name}
    </button>
  )
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1 rounded-lg bg-surface p-1 ring-1 ring-white/10">
        {IDS.map((id) => (
          <button key={id} aria-pressed={id === kind} onClick={() => setKind(id)} className={`flex-1 rounded-md px-3 py-1.5 text-sm whitespace-nowrap transition ${id === kind ? 'bg-ink text-page shadow' : 'text-ink-2 hover:bg-raised'}`}>
            {KINDS[id].title}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <Stack kind={kind} />
          <pre className="mt-2 overflow-x-auto rounded-md bg-page px-4 py-3 font-mono text-[12.5px] leading-relaxed text-ink">{k.code}</pre>
        </div>
        <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
          <h3 className="text-lg font-semibold">{k.title}</h3>
          <p className="mt-1 text-ink-2">{k.tagline}</p>
          <p className="mt-4 text-sm font-medium text-[#5fc49c]">Pick it when</p>
          <p className="mt-1 text-sm text-ink-2">{k.pick}</p>
          <p className="mt-4 text-sm font-medium text-[#e66767]">Watch out</p>
          <p className="mt-1 text-sm text-ink-2">{k.watch}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">{k.frameworks.map(chip)}</div>
          {kind === 'asgi' && <p className="mt-2 text-xs text-muted">Django and Falcon speak both WSGI and ASGI.</p>}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
          <p className="text-sm font-medium text-ink">Which to pick</p>
          <ul className="mt-3 space-y-3 text-sm">
            {GUIDE.map((g) => (
              <li key={g.need} className="border-t border-grid pt-3 first:border-0 first:pt-0">
                <p className="text-ink-2">{g.need}</p>
                <p className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 font-medium text-ink">→ {g.pick}</span>
                  {g.ids.map(chip)}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div className="overflow-x-auto rounded-xl bg-surface p-4 ring-1 ring-white/10">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="pb-2 font-normal" />
                {IDS.map((id) => (
                  <th key={id} className={`px-2 pb-2 font-medium ${id === kind ? 'text-ink' : ''}`}>
                    <button onClick={() => setKind(id)} className="hover:text-ink">{KINDS[id].title}</button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE.map((row) => (
                <tr key={row.q} className="border-t border-grid">
                  <td className="py-2 pr-2 text-muted">{row.q}</td>
                  {IDS.map((id) => (
                    <td key={id} className={`px-2 py-2 transition-colors ${id === kind ? 'bg-raised text-ink' : 'text-ink-2'}`}>{row.a[id]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
