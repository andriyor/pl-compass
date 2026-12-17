import { useState } from "react";
import { Section } from "../components/Section.tsx";
import { Alerting } from "./sections/Alerting.tsx";
import { Chooser } from "./sections/Chooser.tsx";
import { Compare } from "./sections/Compare.tsx";
import { Matrix } from "./sections/Matrix.tsx";
import { Signals } from "./sections/Signals.tsx";

export function ObservabilityPage() {
  // One hovered tool, shared so the matrix row and its table row light up together.
  const [hover, setHover] = useState<string | null>(null);
  return (
    <>
      <Section
        n="01"
        title="Metrics, logs and traces"
        lead="Three kinds of data answer three different questions about the same failure, and cost very different amounts to keep. Switch between them for one failing checkout."
      >
        <Signals />
      </Section>

      <Section
        n="02"
        title="Knowing when something is broken"
        lead="An alarm is a rule over a metric, checked every period. Which rule you pick decides whether a consumer failing every message for hours wakes anyone. Pick the traffic and what goes wrong, and see which alarm notices. The alarm's own history is short-lived too: CloudWatch keeps it for 30 days."
      >
        <Alerting />
      </Section>

      <Section
        n="03"
        title="Which one for me?"
        lead="Answer four questions; the list re-ranks as you go. Scores come from what each tool covers, how you can run it and how it is priced, from my notes."
      >
        <Chooser />
      </Section>

      <Section
        n="04"
        title="What each tool covers"
        lead="Few tools do everything themselves. Many are one part of a stack: Prometheus for metrics, Loki for logs, Grafana to look at both. Rings mark what a tool covers only with a companion product."
      >
        <Matrix hover={hover} onHover={setHover} />
      </Section>

      <Section
        n="05"
        title="Compare the tools"
        lead="Every observability tool in my notes, grouped by who runs it: how you query it, how long it keeps data by default, and how it is priced."
      >
        <Compare hover={hover} onHover={setHover} />
      </Section>
    </>
  );
}
