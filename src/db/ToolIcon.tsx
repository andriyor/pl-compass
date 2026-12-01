import { siApachecassandra, siApachekafka, siClickhouse, siCockroachlabs, siDuckdb, siElasticsearch, siInfluxdb, siMongodb, siMysql, siNeo4j, siPostgresql, siQdrant, siRedis, siSqlite, siTimescale } from 'simple-icons'
import type { ToolId } from './tools.ts'

// Cube has no Simple Icons entry, so a plain isometric cube outline stands in.
const CUBE = 'M12 1.5 21.5 7v10L12 22.5 2.5 17V7zm0 2.3L5.4 7.6 12 11.4l6.6-3.8zM4.5 9.3v6.6l6.5 3.8v-6.6zm15 0L13 13.1v6.6l6.5-3.8z'

// Brand colours from Simple Icons, except where they vanish on the dark surface (< 3:1):
// SQLite navy -> its logo's lighter blue, Kafka black -> ink, Elastic navy -> its teal. Cube has no entry; its brand purple.
// The databases after Kafka appear only on the timeline; pgvector has no logo and borrows the Postgres elephant.
export type IconId = ToolId | 'kafka' | 'redis' | 'mongodb' | 'neo4j' | 'elasticsearch' | 'cassandra' | 'influxdb' | 'qdrant' | 'cockroachdb' | 'pgvector'
const COLORS: Record<IconId, string> = {
  sqlite: '#0f80cc',
  postgres: `#${siPostgresql.hex}`,
  mysql: `#${siMysql.hex}`,
  timescale: `#${siTimescale.hex}`,
  clickhouse: `#${siClickhouse.hex}`,
  duckdb: `#${siDuckdb.hex}`,
  cube: '#7a77ff',
  kafka: '#f0efec',
  redis: `#${siRedis.hex}`,
  mongodb: `#${siMongodb.hex}`,
  neo4j: `#${siNeo4j.hex}`,
  elasticsearch: '#00bfb3',
  cassandra: `#${siApachecassandra.hex}`,
  influxdb: `#${siInfluxdb.hex}`,
  qdrant: `#${siQdrant.hex}`,
  cockroachdb: '#8f6bff',
  pgvector: `#${siPostgresql.hex}`,
}

const PATHS: Record<IconId, string> = {
  sqlite: siSqlite.path,
  postgres: siPostgresql.path,
  mysql: siMysql.path,
  timescale: siTimescale.path,
  clickhouse: siClickhouse.path,
  duckdb: siDuckdb.path,
  cube: CUBE,
  kafka: siApachekafka.path,
  redis: siRedis.path,
  mongodb: siMongodb.path,
  neo4j: siNeo4j.path,
  elasticsearch: siElasticsearch.path,
  cassandra: siApachecassandra.path,
  influxdb: siInfluxdb.path,
  qdrant: siQdrant.path,
  cockroachdb: siCockroachlabs.path,
  pgvector: siPostgresql.path,
}

// Works both in HTML and nested inside another <svg> (x/y position it there).
export function ToolIcon({ id, size = 16, x, y, className }: { id: IconId; size?: number; x?: number; y?: number; className?: string }) {
  if (!PATHS[id]) return null
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 24 24" fill={COLORS[id]} aria-hidden className={className}>
      <path d={PATHS[id]} fillRule="evenodd" />
    </svg>
  )
}
