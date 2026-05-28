const privacyRules = [
  "DeskLoop Agent は医療診断ツールではありません。",
  "カメラ映像は保存せず、サーバーへ送信しません。",
  "健康データは本人のセルフマネジメントのためだけに使います。",
  "Slackへの投稿は、ユーザーが内容を確認し、承認した場合にのみ行います。",
  "会社・上司・管理者向けの個人生産性スコアは提供しません。"
];

export function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f4] px-4 py-6 text-zinc-950">
      <div className="mx-auto max-w-3xl rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
        <a
          className="text-sm font-medium text-zinc-600 hover:text-zinc-950"
          href="/"
        >
          Dashboard
        </a>
        <h1 className="mt-4 text-3xl font-semibold tracking-normal">
          Privacy
        </h1>
        <p className="mt-3 leading-7 text-zinc-600">
          DeskLoop Agent は、本人が自分の働き方を整えるためのセルフマネジメント支援です。
          監視、医療診断、人事評価には使いません。
        </p>
        <ul className="mt-6 space-y-3">
          {privacyRules.map((rule) => (
            <li
              className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-sm leading-6 text-zinc-700"
              key={rule}
            >
              {rule}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
