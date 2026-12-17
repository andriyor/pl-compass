import { useState } from "react";
import { BrandIcon } from "../../components/BrandIcon.tsx";
import { DetailStack, FitList, type Question, Questions } from "../../components/Picker.tsx";
import { type Answers, recommend, type Scored } from "../recommend.ts";
import { KIND_LABEL, TOOLS } from "../tools.ts";

const QUESTIONS: Question<Answers>[] = [
  {
    key: "where",
    label: "Where does it run?",
    options: [
      ["aws", "AWS"],
      ["azure", "Azure"],
      ["gcp", "Google Cloud"],
      ["servers", "Our own servers"],
    ],
  },
  {
    key: "who",
    label: "Who runs the monitoring?",
    options: [
      ["hosted", "Someone else"],
      ["self", "Us; data stays with us"],
      ["any", "No preference"],
    ],
  },
  {
    key: "need",
    label: "What do you need most?",
    wide: true,
    options: [
      ["everything", "Metrics, logs and traces together"],
      ["servers", "Charts and alerts for a few servers"],
      ["logs", "Searching logs"],
      ["traces", "Following slow requests"],
      ["errors", "Catching exceptions"],
    ],
  },
  {
    key: "budget",
    label: "Budget",
    options: [
      ["free", "Free, we run it"],
      ["paid", "We can pay"],
    ],
  },
];

function Detail({ s }: { s: Scored }) {
  const { t } = s;
  return (
    <div className="rounded-xl bg-surface p-5 ring-1 ring-white/10">
      <div className="flex items-center gap-3">
        <BrandIcon id={`obs-${t.id}`} name={t.name} size={32} />
        <div>
          <p className="text-lg font-semibold text-ink">{t.name}</p>
          <p className="text-xs text-muted">{KIND_LABEL[t.kind]}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-ink-2">{t.verdict}</p>
      <ul className="mt-4 space-y-1 text-sm">
        {s.why.map((w) => (
          <li key={w} className={w.startsWith("+") ? "text-ink-2" : "text-muted"}>
            <span className={`mr-1.5 font-mono ${w.startsWith("+") ? "text-own" : "text-ch"}`}>
              {w[0]}
            </span>
            {w.slice(2)}
          </li>
        ))}
      </ul>
      <dl className="mt-4 grid grid-cols-[6rem_1fr] gap-x-3 gap-y-1.5 text-xs">
        {[
          ["Covers", [...t.signals, ...t.addon.map((a) => `${a.key} (add-on)`)].join(", ")],
          ["Query", t.query],
          ["Retention", t.retention || "—"],
          ["Pricing", t.pricing],
        ].map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className="text-ink-2">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex gap-4 text-xs">
        {t.repo && (
          <a
            href={t.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink-2 underline decoration-axis underline-offset-2 hover:text-ink"
          >
            GitHub
          </a>
        )}
        {t.site && (
          <a
            href={t.site}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink-2 underline decoration-axis underline-offset-2 hover:text-ink"
          >
            Website
          </a>
        )}
      </div>
    </div>
  );
}

export function Chooser() {
  const [answers, setAnswers] = useState<Answers>({
    where: "aws",
    who: "any",
    need: "everything",
    budget: "paid",
  });
  const results = recommend(answers);
  const [selected, setSelected] = useState<string | null>(null);
  // Until a tool is picked, the panel follows the best fit as the answers change.
  const shown = selected ?? results[0].t.id;
  const byId = Object.fromEntries(results.map((s) => [s.t.id, s]));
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
          fits={results.map(({ t, score, why }) => ({
            id: t.id,
            name: t.name,
            icon: `obs-${t.id}`,
            score,
            why,
          }))}
          selected={shown}
          onPick={setSelected}
          top={8}
          empty="No tool fits these answers."
        />
        <DetailStack ids={TOOLS.map((t) => t.id)} selected={shown}>
          {(id) => <Detail s={byId[id]} />}
        </DetailStack>
      </div>
    </>
  );
}
