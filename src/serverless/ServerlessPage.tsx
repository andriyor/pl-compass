import { Section } from "../components/Section.tsx";
import { Chooser } from "./sections/Chooser.tsx";
import { ColdStart } from "./sections/ColdStart.tsx";
import { Compare } from "./sections/Compare.tsx";
import { Cost } from "./sections/Cost.tsx";
import { Triggers } from "./sections/Triggers.tsx";

export function ServerlessPage() {
  return (
    <>
      <Section
        n="01"
        title="How a function runs"
        lead="There is no server waiting for you: the platform starts an instance when a request arrives, reuses it while requests keep coming, and freezes or discards it when they stop. Step through five moments, and see how a burst changes when one instance can take many requests."
      >
        <ColdStart />
      </Section>
      <Section
        n="02"
        title="What starts a function"
        lead="An HTTP request is only one trigger. Lambda’s strength is the others: a message on a queue, a file in a bucket, a changed row. Which platform can be started by what, from my notes."
      >
        <Triggers />
      </Section>
      <Section
        n="03"
        title="Function or server?"
        lead="Lambda bills each request and each millisecond of memory; a server bills every hour whether busy or not. Set your traffic and see which is cheaper, and where they cross."
      >
        <Cost />
      </Section>
      <Section
        n="04"
        title="Which one for me?"
        lead="Answer four questions; the list re-ranks as you go. Scores come from each platform’s triggers, limits, scaling and licence, from my notes."
      >
        <Chooser />
      </Section>
      <Section
        n="05"
        title="Compare the platforms"
        lead="Every serverless platform in my notes, from cloud functions to containers that scale to zero and Kubernetes add-ons: what runs, for how long, how it starts and how it is priced."
      >
        <Compare />
      </Section>
    </>
  );
}
