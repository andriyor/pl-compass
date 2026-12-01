import type { TimelineItem } from '../StarsTimeline.tsx'

// First stable/public release year; stars from the GitHub API on 2026-12-01.
// `lang` is the language each database is written in (the timeline shows its icon).
// SQLite, PostgreSQL and MySQL predate GitHub: their repos are read-only mirrors, so their stars undercount.
const ROWS: [id: string, name: string, lang: TimelineItem['lang'], year: number, stars: number, lastPush: string][] = [
  ['sqlite', 'SQLite', 'c', 2000, 11210, '2026-12-01'],
  ['postgres', 'PostgreSQL', 'c', 1996, 23021, '2026-12-01'],
  ['mysql', 'MySQL', 'cpp', 1995, 12540, '2026-11-26'],
  ['timescale', 'TimescaleDB', 'c', 2017, 23915, '2026-12-01'],
  ['clickhouse', 'ClickHouse', 'cpp', 2016, 51270, '2026-12-01'],
  ['duckdb', 'DuckDB', 'cpp', 2019, 43544, '2026-12-01'],
  ['cube', 'Cube', 'rust', 2019, 21323, '2026-12-01'],
  ['kafka', 'Kafka', 'java', 2011, 34394, '2026-12-01'],
  ['redis', 'Redis', 'c', 2009, 77851, '2026-12-01'],
  ['mongodb', 'MongoDB', 'cpp', 2009, 28772, '2026-12-01'],
  ['cassandra', 'Cassandra', 'java', 2008, 10174, '2026-11-27'],
  ['neo4j', 'Neo4j', 'java', 2007, 17518, '2026-11-23'],
  ['influxdb', 'InfluxDB', 'rust', 2013, 31841, '2026-11-30'],
  ['elasticsearch', 'Elasticsearch', 'java', 2010, 78892, '2026-12-01'],
  ['qdrant', 'Qdrant', 'rust', 2021, 35815, '2026-12-01'],
  ['pgvector', 'pgvector', 'c', 2021, 23888, '2026-11-30'],
]

export const DB_STARS: TimelineItem[] = ROWS.map(([id, name, lang, year, stars, lastPush]) => ({ id, name, lang, year, stars, lastPush, starsAsOf: '2026-12-01' }))
