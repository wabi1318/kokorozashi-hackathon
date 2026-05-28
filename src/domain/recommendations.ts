import type {
  AgentContext,
  AgentRecommendation,
  ProductivityBottleneck,
  RemoteWorkReadinessScore
} from "./types";

type RecommendationFactory = (
  context: AgentContext,
  score: RemoteWorkReadinessScore
) => AgentRecommendation;

const safetyNote =
  "これは医療診断や人事評価ではありません。本人が働き方を整えるための提案です。";

const createSlackConsultationDraft = (context: AgentContext): string =>
  [
    "相談依頼です。",
    `今、詰まりタスクが${context.work.blockedTaskCount}件あり、レビュー待ちも${context.work.pendingReviews}件あります。`,
    "一人で粘るより、責務分割や次の一手を10分だけ相談したいです。",
    "作業上の詰まりだけ共有しています。"
  ].join("\n");

const factories: Record<ProductivityBottleneck, RecommendationFactory> = {
  environment_load: (context) => ({
    bottleneck: "environment_load",
    summary: "環境負荷が集中を押し下げています。",
    explanation: `CO2が${context.environment.co2Ppm}ppmで、空気の重さが作業負荷になっています。短い換気を先に入れると次の行動が軽くなります。`,
    primaryAction: {
      label: "窓を開けて2分歩く",
      durationMinutes: 2,
      reason: "CO2と座位継続を同時に下げられるため",
      expectedEffect: "集中再開の負荷を下げる"
    },
    alternatives: [
      {
        label: "換気だけ先に行う",
        reason: "外に出られない場合でも環境負荷を下げられる"
      }
    ],
    safetyNote
  }),
  recovery_debt: (context) => ({
    bottleneck: "recovery_debt",
    summary: "回復負債が意思決定を重くしています。",
    explanation: `昨夜の睡眠は${context.health.sleepMinutesLastNight ?? "不明"}分で、座位も続いています。長い休憩ではなく、短い回復ブロックから始めます。`,
    primaryAction: {
      label: "水を飲んで3分だけ離席する",
      durationMinutes: 3,
      reason: "低コストで身体の状態を切り替えられるため",
      expectedEffect: "次の判断の重さを下げる"
    },
    alternatives: [
      {
        label: "立ったまま次のTODOを1つだけ書く",
        reason: "作業を止めすぎずに回復動作を入れられる"
      }
    ],
    safetyNote
  }),
  posture_fixation: () => ({
    bottleneck: "posture_fixation",
    summary: "姿勢固定が続いています。",
    explanation: "長い座位と前傾が続いています。カメラ映像は保存せず、集計された姿勢イベントだけで判断しています。",
    primaryAction: {
      label: "肩を回して立ち上がる",
      durationMinutes: 2,
      reason: "姿勢固定を短時間で解除できるため",
      expectedEffect: "身体負荷と集中疲労を下げる"
    },
    alternatives: [
      {
        label: "机の高さを調整する",
        reason: "前傾の再発を減らせる"
      }
    ],
    safetyNote
  }),
  focus_fatigue: (context) => ({
    bottleneck: "focus_fatigue",
    summary: "集中疲労で詰まりが強くなっています。",
    explanation: `${context.work.focusBlockMinutes}分の連続作業と${context.work.breakSkippedMinutes}分の休憩不足があります。粘るより、短く切って再開条件を作ります。`,
    primaryAction: {
      label: "5分休んで詰まりを1行で書く",
      durationMinutes: 5,
      reason: "集中を戻す前に、詰まりを外に出す必要があるため",
      expectedEffect: "再開時の迷いを減らす"
    },
    alternatives: [
      {
        label: "次の15分でやることを1つに絞る",
        reason: "作業単位を小さくすると再開しやすい"
      }
    ],
    optionalSlackDraft: {
      text: createSlackConsultationDraft(context),
      target: "channel",
      requiresUserApproval: true
    },
    safetyNote
  }),
  collaboration_stall: (context) => ({
    bottleneck: "collaboration_stall",
    summary: "協働の詰まりが進んでいます。",
    explanation: `レビュー待ちが${context.work.pendingReviews}件あり、Slack相談はまだ行われていません。本人が承認した相談文だけをSlackに出します。`,
    primaryAction: {
      label: "Slack相談文を確認してコピーする",
      durationMinutes: 2,
      reason: "相談の心理的コストを下げるため",
      expectedEffect: "レビューと詰まり共有のループを再開する"
    },
    alternatives: [
      {
        label: "レビュー依頼だけ先に送る",
        reason: "相談より軽い協働アクションから始められる"
      }
    ],
    optionalSlackDraft: {
      text: createSlackConsultationDraft(context),
      target: "channel",
      requiresUserApproval: true
    },
    safetyNote
  }),
  boundary_drift: () => ({
    bottleneck: "boundary_drift",
    summary: "終業境界が曖昧になっています。",
    explanation: "進捗共有がないまま作業が長引くと、明日の再開条件も曖昧になります。短い終業メモに切り替えます。",
    primaryAction: {
      label: "終業前サマリーを作る",
      durationMinutes: 4,
      reason: "明日の再開条件を残して作業を閉じるため",
      expectedEffect: "終業後に仕事を引きずりにくくする"
    },
    alternatives: [
      {
        label: "明日の最初のTODOを1つ書く",
        reason: "終業後の不安を減らせる"
      }
    ],
    optionalSlackDraft: {
      text: [
        "今日はここで終業します。",
        "進捗: DeskLoop AgentのMVP実装を進めました。",
        "残り: Playwright smokeとUIの最終確認です。",
        "明日は最初に検証結果を確認します。"
      ].join("\n"),
      target: "channel",
      requiresUserApproval: true
    },
    safetyNote
  })
};

export const createRecommendation = (
  bottleneck: ProductivityBottleneck,
  context: AgentContext,
  score: RemoteWorkReadinessScore
): AgentRecommendation => factories[bottleneck](context, score);
