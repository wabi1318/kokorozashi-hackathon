import { Check, Copy, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import type { AgentRun, UserFeedback } from "@/src/domain/types";

type Props = {
  agentRun: AgentRun;
};

const feedbackLabels: Record<UserFeedback, string> = {
  done: "やった",
  later: "後で",
  not_needed: "不要"
};

const bottleneckLabels: Record<string, string> = {
  environment_load: "環境負荷",
  recovery_debt: "回復負債",
  posture_fixation: "姿勢固定",
  focus_fatigue: "集中疲労",
  collaboration_stall: "協働詰まり",
  boundary_drift: "終業境界"
};

const formatMinutes = (minutes: number | undefined): string => {
  if (minutes === undefined) {
    return "不明";
  }

  const hours = Math.floor(minutes / 60);
  const restMinutes = minutes % 60;

  return `${hours}h ${restMinutes}m`;
};

export function Dashboard({ agentRun }: Props) {
  const [feedback, setFeedback] = useState<UserFeedback | undefined>();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle"
  );

  const slackDraft = agentRun.recommendation.optionalSlackDraft?.text;
  const metrics = useMemo(
    () => [
      {
        label: "Focus Readiness",
        value: agentRun.score.focusReadiness,
        tone: "bg-emerald-600"
      },
      {
        label: "Collaboration Flow",
        value: agentRun.score.collaborationFlow,
        tone: "bg-sky-600"
      },
      {
        label: "Recovery Debt",
        value: agentRun.score.recoveryDebt,
        tone: "bg-amber-600"
      },
      {
        label: "Environment Load",
        value: agentRun.score.environmentLoad,
        tone: "bg-rose-600"
      },
      {
        label: "Boundary Drift",
        value: agentRun.score.boundaryDrift,
        tone: "bg-zinc-700"
      }
    ],
    [agentRun]
  );

  const copySlackDraft = async () => {
    if (!slackDraft) {
      return;
    }

    try {
      await navigator.clipboard.writeText(slackDraft);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f7f4] text-zinc-950">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 md:grid-cols-[280px_1fr] lg:px-6">
        <aside className="flex flex-col gap-4">
          <section className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-medium text-zinc-500">DeskLoop Agent</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-normal">
              今日の働きやすさ
            </h1>
            <div className="mt-5 flex items-end gap-2">
              <span className="text-6xl font-semibold leading-none">
                {agentRun.score.total}
              </span>
              <span className="pb-2 text-sm text-zinc-500">/ 100</span>
            </div>
            <p className="mt-4 text-sm leading-6 text-zinc-600">
              集中・協働・回復・終業のループを、本人のために整えるデモモードです。
            </p>
          </section>

          <section className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-zinc-900">Observed</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-zinc-500">CO2</dt>
                <dd className="font-medium">
                  {agentRun.observed.environment.co2Ppm} ppm
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-zinc-500">Sitting</dt>
                <dd className="font-medium">
                  {Math.round(
                    agentRun.observed.posture.stillSittingSeconds / 60
                  )}{" "}
                  min
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-zinc-500">Sleep</dt>
                <dd className="font-medium">
                  {formatMinutes(agentRun.observed.health.sleepMinutesLastNight)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-zinc-500">Reviews</dt>
                <dd className="font-medium">
                  {agentRun.observed.work.pendingReviews}
                </dd>
              </div>
            </dl>
          </section>
        </aside>

        <div className="flex flex-col gap-6">
          <section className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm md:p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-500">
                  Primary Bottleneck
                </p>
                <h2 className="mt-1 text-2xl font-semibold tracking-normal">
                  {bottleneckLabels[agentRun.recommendation.bottleneck]}
                </h2>
              </div>
              <a
                className="inline-flex h-10 items-center justify-center rounded-md border border-zinc-300 px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                href="/privacy"
              >
                Privacy
              </a>
            </div>

            <p className="mt-4 max-w-3xl text-base leading-7 text-zinc-700">
              {agentRun.recommendation.explanation}
            </p>

            <div className="mt-5 grid gap-3 md:grid-cols-5">
              {metrics.map((metric) => (
                <div
                  className="rounded-lg border border-zinc-200 bg-zinc-50 p-3"
                  key={metric.label}
                >
                  <p className="min-h-10 text-sm font-medium text-zinc-600">
                    {metric.label}
                  </p>
                  <div className="mt-3 h-2 rounded-md bg-zinc-200">
                    <div
                      aria-label={`${metric.label}: ${metric.value}`}
                      className={`h-2 rounded-md ${metric.tone}`}
                      style={{ width: `${metric.value}%` }}
                    />
                  </div>
                  <p className="mt-2 text-2xl font-semibold">{metric.value}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm md:p-5">
              <h2 className="text-lg font-semibold">Recommendation</h2>
              <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-xl font-semibold text-emerald-950">
                  {agentRun.recommendation.primaryAction.label}
                </p>
                <p className="mt-2 text-sm leading-6 text-emerald-900">
                  {agentRun.recommendation.primaryAction.reason}
                </p>
                <p className="mt-3 text-sm font-medium text-emerald-950">
                  {agentRun.recommendation.primaryAction.durationMinutes} min
                </p>
              </div>

              <h3 className="mt-5 text-sm font-semibold text-zinc-700">
                Agent Run Trace
              </h3>
              <ol className="mt-3 space-y-3">
                {agentRun.trace.map((step) => (
                  <li
                    className="rounded-lg border border-zinc-200 bg-zinc-50 p-3"
                    key={step.phase}
                  >
                    <p className="text-sm font-semibold text-zinc-900">
                      {step.title}
                    </p>
                    <ul className="mt-2 space-y-1 text-sm leading-6 text-zinc-600">
                      {step.details.map((detail) => (
                        <li key={detail}>{detail}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex flex-col gap-6">
              <section className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm md:p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold">Slack Draft Preview</h2>
                  <button
                    aria-label="Slack下書きをコピー"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-zinc-300 text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={!slackDraft}
                    onClick={copySlackDraft}
                    title="Slack下書きをコピー"
                    type="button"
                  >
                    {copyState === "copied" ? (
                      <Check aria-hidden="true" size={18} />
                    ) : (
                      <Copy aria-hidden="true" size={18} />
                    )}
                  </button>
                </div>
                <textarea
                  className="mt-4 min-h-48 w-full resize-none rounded-md border border-zinc-300 bg-zinc-50 p-3 text-sm leading-6 text-zinc-800"
                  readOnly
                  value={slackDraft ?? "このAgent RunではSlack下書きは不要です。"}
                />
                <p className="mt-2 min-h-5 text-sm text-zinc-500">
                  {copyState === "copied" &&
                    "コピーしました。送信前に内容を確認してください。"}
                  {copyState === "failed" &&
                    "コピーできませんでした。手動で選択してください。"}
                </p>
              </section>

              <section className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm md:p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold">Feedback</h2>
                  <button
                    aria-label="フィードバックをリセット"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-300 text-zinc-700 hover:bg-zinc-50"
                    onClick={() => setFeedback(undefined)}
                    title="フィードバックをリセット"
                    type="button"
                  >
                    <RotateCcw aria-hidden="true" size={16} />
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {Object.entries(feedbackLabels).map(([value, label]) => (
                    <button
                      className={`h-11 rounded-md border px-2 text-sm font-medium ${
                        feedback === value
                          ? "border-zinc-900 bg-zinc-900 text-white"
                          : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                      }`}
                      key={value}
                      onClick={() => setFeedback(value as UserFeedback)}
                      type="button"
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <p className="mt-3 min-h-6 text-sm text-zinc-600">
                  {feedback
                    ? `記録: ${feedbackLabels[feedback]}`
                    : "実行後の反応を選ぶと、次回提案の材料になります。"}
                </p>
              </section>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
