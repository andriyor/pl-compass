import { LOGOS } from './brands.ts'

// A tool's logo, or a neutral badge with its first letter when Simple Icons has none. Works in HTML and inside an <svg> via x/y.
// `logo` overrides the lookup for data that carries its own (the Setup tab).
export function BrandIcon({ id, name, size = 14, x, y, logo = LOGOS[id] }: { id: string; name: string; size?: number; x?: number; y?: number; logo?: (typeof LOGOS)[string] }) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 24 24" aria-hidden className="pointer-events-none shrink-0">
      {logo && 'img' in logo ? (
        <image href={logo.img} width={24} height={24} />
      ) : logo ? (
        <path d={logo.path} fill={logo.color} />
      ) : (
        <>
          <rect x={1} y={1} width={22} height={22} rx={5} fill="#383835" />
          <text x={12} y={17} fontSize={15} fontWeight={700} textAnchor="middle" fill="#f0efec">{name[0]}</text>
        </>
      )}
    </svg>
  )
}
