import { BrandIcon } from '../components/BrandIcon.tsx'
import { Section } from '../components/Section.tsx'
import { Compare } from './sections/Compare.tsx'
import { Modes } from './sections/Modes.tsx'
import { Partitions } from './sections/Partitions.tsx'
import { Replicas } from './sections/Replicas.tsx'

// Sections 02 and 03 are about Kafka specifically; the others cover every tool.
const KAFKA = <BrandIcon id="mq-kafka" name="Kafka" size={22} />

export function QueuesPage() {
  return (
    <>
      <Section n="01" title="Queue, log or pub/sub" lead="Message tools differ in one thing above all: what happens to a message once it is read. A queue deletes it, a log keeps it, pub/sub never stored it. Step through each with two consumers.">
        <Modes />
      </Section>

      <Section n="02" title="Partitions and consumer groups" icon={KAFKA} lead="A Kafka topic is split into partitions, each its own log. The message key picks the partition; a consumer group splits the partitions between its consumers. Send some orders and change the group size.">
        <Partitions />
      </Section>

      <Section n="03" title="Brokers, leaders and replicas" icon={KAFKA} lead="Brokers are the servers of a Kafka cluster. Every partition is copied to more than one of them, and one copy leads. Stop a broker and watch leadership move.">
        <Replicas />
      </Section>

      <Section n="04" title="Compare the tools" lead="Every queue, broker and stream in my notes, grouped by kind: what delivery they promise, what order they keep, whether you can read old messages again, and how consumers get them.">
        <Compare />
      </Section>
    </>
  )
}
