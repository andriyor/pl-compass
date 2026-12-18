import { useState } from "react";
import { BrandIcon } from "../../components/BrandIcon.tsx";
import { DetailStack, FitList, type Question, Questions } from "../../components/Picker.tsx";
import { KIND_LABEL, PLATFORMS, SCALE_LABEL } from "../platforms.ts";
import { type Answers, recommend, type Scored } from "../recommend.ts";

const QUESTIONS: Question<Answers>[] = [
  {
    key: "where",
    label: "Which cloud are you on?",
    options: [
      ["aws", "AWS"],
      ["azure", "Azure"],
      ["gcp", "Google Cloud"],
      ["none", "None yet"],
    ],
  },
  {
    key: "what",
    label: "What will it do?",
    wide: true,
    options: [
      ["api", "Serve an API"],
      ["events", "React to queue messages and files"],
      ["long", "Run long jobs, or busy all day"],
      ["edge", "Answer fast, anywhere in the world"],
      ["site", "Back end for a front-end site"],
    ],
  },
  {
    key: "code",
    label: "What do you have?",
    options: [
      ["functions", "We'll write handlers"],
      ["container", "A server in a container"],
    ],
  },
  {
    key: "ops",
    label: "Who runs the platform?",
    options: [
      ["managed", "The provider"],
      ["kubernetes", "Us, on Kubernetes"],
    ],
  },
];

const link = "text-ink-2 underline decoration-axis underline-offset-2 hover:text-ink";

function Detail({ s }: { s: Scored }) {
  const { p } = s;
  return (
    <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
      <div className="flex items-center gap-3">
        <BrandIcon id={`faas-${p.id}`} name={p.name} size={32} />
        <div>
          <p className="text-lg font-semibold text-ink">{p.name}</p>
          <p className="text-xs text-muted">{KIND_LABEL[p.kind]}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-ink-2">{p.verdict}</p>
      <ul className="mt-4 space-y-1 text-sm">
        {s.why.map((w) => (
          <li key={w} className={w.startsWith("+") ? "text-ink-2" : "text-muted"}>
            <span className={`mr-1.5 font-mono ${w.startsWith("+") ? "text-own" : "text-ch"}`}>{w[0]}</span>
            {w.slice(2)}
          </li>
        ))}
      </ul>
      <dl className="mt-4 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 text-xs">
        {[
          ["Runtimes", p.runtimes],
          ["Longest run", p.maxDuration || "—"],
          ["Cold start", p.coldStart],
          ["Scales to zero", SCALE_LABEL[p.scaleToZero]],
          ["Pricing", p.pricing],
        ].map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className="text-ink-2">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex gap-4 text-xs">
        {p.repo && (
          <a href={p.repo} target="_blank" rel="noopener noreferrer" className={link}>
            GitHub
          </a>
        )}
        {p.site && (
          <a href={p.site} target="_blank" rel="noopener noreferrer" className={link}>
            Website
          </a>
        )}
      </div>
    </div>
  );
}

export function Chooser() {
  const [answers, setAnswers] = useState<Answers>({ where: "aws", what: "events", code: "functions", ops: "managed" });
  const results = recommend(answers);
  const [selected, setSelected] = useState<string | null>(null);
  // Until a platform is picked, the panel follows the best fit as the answers change.
  const shown = selected ?? results[0].p.id;
  const byId = Object.fromEntries(results.map((s) => [s.p.id, s]));
  return (
    <>
      <Questions
        answers={answers}
        onChange={(a) => {
          setAnswers(a);
          setSelected(null);
        }}
        questions={QUESTIONS}
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <FitList
          fits={results.map(({ p, score, why }) => ({ id: p.id, name: p.name, icon: `faas-${p.id}`, score, why }))}
          selected={shown}
          onPick={setSelected}
          top={8}
          empty="No platform fits these answers."
        />
        <DetailStack ids={PLATFORMS.map((p) => p.id)} selected={shown}>
          {(id) => <Detail s={byId[id]} />}
        </DetailStack>
      </div>
    </>
  );
}
