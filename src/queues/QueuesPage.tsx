import { useState } from 'react'
import { BrandIcon } from '../components/BrandIcon.tsx'
import { Section } from '../components/Section.tsx'
import { Cdc } from './sections/Cdc.tsx'
import { CdcTools } from './sections/CdcTools.tsx'
import { Chooser } from './sections/Chooser.tsx'
import { Compare } from './sections/Compare.tsx'
import { Matrix } from './sections/Matrix.tsx'
import { Venn } from './sections/Venn.tsx'
import { Modes } from './sections/Modes.tsx'
import { Partitions } from './sections/Partitions.tsx'
import { Replicas } from './sections/Replicas.tsx'
import { Shapes } from './sections/Shapes.tsx'

// Sections 02 and 03 are about Kafka specifically; the others cover every tool.
const KAFKA = <BrandIcon id="mq-kafka" name="Kafka" size={22} />

export function QueuesPage() {
  // One hovered tool, shared so the matrix row and its table row light up together.
  const [hover, setHover] = useState<string | null>(null)
  return (
    <>
      <Section n="01" title="Queue, log or pub/sub" lead="Message tools differ in one thing above all: what happens to a message once it is read. A queue deletes it, a log keeps it, pub/sub never stored it. Step through each with two consumers.">
        <Modes />
      </Section>

      <Section n="02" title="Which one for my project?" lead="Answer four questions; the list re-ranks as you go. Scores come from each tool’s patterns, delivery guarantees and protocols in my notes, plus a few hand-kept facts: which tools have hosted versions, which only work from one language, and which are winding down.">
        <Chooser />
      </Section>

      <Section n="03" title="Partitions and consumer groups" icon={KAFKA} lead="A Kafka topic is split into partitions, each its own log. The message key picks the partition; a consumer group splits the partitions between its consumers. Send some orders and change the group size.">
        <Partitions />
      </Section>

      <Section n="04" title="Brokers, leaders and replicas" icon={KAFKA} lead="Brokers are the servers of a Kafka cluster. Every partition is copied to more than one of them, and one copy leads. Stop a broker and watch leadership move.">
        <Replicas />
      </Section>

      <Section n="05" title="What each tool can be" lead="Most tools are built around one pattern and can stretch to others. The diagram shows which patterns each tool reaches; the matrix below adds what it guarantees, with filled dots for what a tool is and does by default and rings for what it can also do, usually with an add-on.">
        <Venn hover={hover} onHover={setHover} />
        <div className="mt-6" />
        <Matrix hover={hover} onHover={setHover} />
      </Section>

      <Section n="06" title="Compare the tools" lead="Every queue, broker and stream in my notes, grouped by main kind: what delivery they promise, what order they keep, whether you can read old messages again, and how consumers get them.">
        <Compare hover={hover} onHover={setHover} />
      </Section>

      <Section n="07" title="Producers, consumers and common shapes" lead="Anything that writes a message is a producer and anything that reads one is a consumer: services, databases, functions, connectors, devices. Most systems combine a few of the same shapes. Pick one to see it, and what tends to go wrong.">
        <Shapes />
      </Section>

      <Section n="08" title="Getting database changes onto a topic" lead="A service that saves a row and also publishes an event has two writes that can fail apart. Change data capture (CDC) publishes from the database's own log instead, and an outbox table decides what the event looks like. Step through all three.">
        <Cdc />
      </Section>

      <Section n="09" title="Debezium and the alternatives" lead="Every CDC tool in my notes, grouped by how much you run: connectors that publish to a broker, pipelines with their own runtime, managed services, and the change streams some databases have built in. Pick your database to narrow the list.">
        <CdcTools />
      </Section>
    </>
  )
}
