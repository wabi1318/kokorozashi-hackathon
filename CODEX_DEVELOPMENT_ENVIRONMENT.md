# Codex 開発環境 Runbook

最終更新: 2026-05-20

このドキュメントは、DeskLoop Core を Codex に長時間・半自律で開発させるための環境構築手順をまとめたものです。共有された ChatGPT 会話の内容を土台にし、現在の OpenAI Codex 公式ドキュメントで確認した内容を反映しています。

## 目的

Codex が数時間単位で、次のループを安全に繰り返せる作業場を作ります。

```text
スコープの小さいタスクを選ぶ
  -> リポジトリの文脈を読む
  -> 最小限の有用な変更を実装する
  -> 検証を実行する
  -> 失敗したら修正する
  -> 要約またはコミットする
  -> 次のタスクへ進む
```

重要なのは、Codex に巨大な指示を一度だけ渡すことではありません。リポジトリ、コマンド、ドキュメント、モックデータ、セキュリティ境界を明示し、Codex がチャット履歴や人間の記憶に頼らず作業を続けられる状態にすることです。

## 2026-05-27 更新: 標準構成

DeskLoop の標準は **専用 macOS 標準ユーザー + Codex App + SSH remote connection + local Linux VM** です。

Apple `container` や Docker Compose は有用ですが、Codex App / CLI 自体が macOS 上で動く限り、Codex のファイルアクセス境界は macOS ユーザー側に残ります。したがって、長時間の自律開発では、Codex が読む repo と実行する shell を Linux VM 側へ寄せます。

実 secret、実データ、実デバイス操作まで Codex に自動化させる場合は、さらに **sandbox broker** を追加します。Codex は secret 値を読まず、broker が allowlist 済みの Slack / SwitchBot / HealthKit / posture action だけを実行します。

## 基本原則

OpenAI の harness engineering 記事では、人間の役割は Codex が信頼できる作業を行うための環境、意図、タスク分解、フィードバックループを設計することだと説明されています。また、Codex は実行中にアクセスできるものしか認識できないため、外部チャットや暗黙の合意より、リポジトリに記録された成果物が重要になります。

DeskLoop Core では、次を原則にします。

- プロダクト上の決定は、バージョン管理された Markdown に残す。
- 検証は 1 つのコマンドに集約する。
- デバイス連携は provider interface の背後に置く。
- 実連携の自動化は sandbox broker の背後に置く。
- mock mode を一級機能として扱う。
- 健康データ、カメラ、secret の扱いを厳しくする。
- Codex が UI、ログ、スクリーンショット、テストを読めるようにする。

## 推奨する隔離レベル

まずは次の構成を標準にします。

```text
普段使いの macOS ユーザー
  - 個人データ
  - iCloud
  - パスワードマネージャ
  - 個人 SSH key
  - Codex の長時間作業には使わない

codex-host macOS 標準ユーザー
  - Codex App
  - VM 接続用 SSH key だけ
  - 管理者権限なし
  - Full Disk Access なし
  - iCloud なし

deskloop-dev Linux VM
  - user: deskloop
  - repo: ~/work/deskloop-core
  - Codex CLI
  - Node 22
  - Docker Compose
  - Playwright
  - mock 環境ファイル
  - sandbox broker URL と allowlist
  - 直接の実 secret なし

deskloop-broker
  - Slack / SwitchBot / HealthKit credentials
  - allowlisted sandbox actions
  - redacted action logs
  - rate limit / dry-run
```

セキュリティレベルの目安:

| Level | 構成 | 推奨 |
|---:|---|---|
| 1 | 普段使いの macOS ユーザー | 自律的な Codex 作業では使わない |
| 2 | 専用 macOS 標準ユーザー + mock env | 最低ラインとして有効 |
| 3 | 専用 macOS 標準ユーザー + containerized build/test | fallback |
| 4 | Codex App SSH remote + Linux VM | 標準 |
| 5 | 専用 Mac または cloud VM + sandbox broker | 個人情報や本番 secret のリスクが高い場合 |

## macOS ユーザーのセットアップ

専用の非管理者ユーザーを作成します。

```text
System Settings
  -> Users & Groups
  -> Add User
  -> New User: Standard
  -> Account Name: codex-host
```

有効にしないもの:

- Apple ID / iCloud Drive
- パスワードマネージャの同期
- 個人 SSH key
- AWS、gcloud、本番用 CLI credential
- Codex への Full Disk Access
- Photos、Contacts、Calendar、Reminders へのアクセス

`codex-host` でログインしたあと、管理者でないことを確認します。

```bash
id -Gn
```

出力に `admin` が含まれていなければ問題ありません。

`codex-host` に置く SSH key は、Linux VM 接続用だけにします。

```bash
mkdir -p ~/.ssh
chmod 700 ~/.ssh
ssh-keygen -t ed25519 -f ~/.ssh/deskloop_vm_ed25519 -C "codex-host-to-deskloop-vm"
```

## Linux VM のセットアップ

標準 VM は次の構成です。

```text
Tool: UTM
OS: Ubuntu 24.04 LTS arm64
VM name: deskloop-dev
User: deskloop
Network: NAT
Shared folders: なし
Host directory mount: なし
Clipboard sharing: 可能なら OFF
Resources: 4 vCPU / 8GB RAM / 80GB disk
```

VM 内の初期セットアップは人間が実行します。

```bash
sudo apt update
sudo apt install -y openssh-server git curl ca-certificates build-essential
sudo systemctl enable --now ssh
```

その後、Docker Engine、Docker Compose plugin、Node 22、Codex CLI を VM 内に入れます。`sudo` はこの初期セットアップだけに限定し、Codex の通常作業では使わせません。

`codex-host` の `~/.ssh/config` は次の形にします。

```sshconfig
Host deskloop-vm
  HostName <VM_IP_or_127.0.0.1>
  Port <22_or_UTM_forwarded_port>
  User deskloop
  IdentityFile ~/.ssh/deskloop_vm_ed25519
  IdentitiesOnly yes
```

接続確認:

```bash
ssh deskloop-vm
```

repo は VM 内に clone します。Mac の `/Users` を VM へ共有しません。

```bash
mkdir -p ~/work
cd ~/work
git clone git@github.com:<owner>/deskloop-core.git
cd deskloop-core
```

## Codex CLI / Codex App / Codex Cloud の切り分け

Codex CLI、Codex App、Codex Cloud は同じ「Codex」でも運用面が違います。runbook では混ぜて書かず、役割を分けます。

| 種別 | 実行場所 | 主な用途 | DeskLoop での使い方 |
|---|---|---|---|
| Codex CLI | VM 内のターミナル / 選択した作業ディレクトリ | `codex`、`codex exec`、sandbox/approval 設定を明示した作業 | `deskloop-dev` VM 内で実行 |
| Codex App | `codex-host` 上のデスクトップアプリ | project、SSH remote project、local environments、actions、in-app browser、Git UI | VM の `~/work/deskloop-core` を remote project として開く |
| Codex Cloud | リモート環境 | GitHub repo を使った非同期開発、PR、ハードウェア不要タスク | mock provider、pure logic、UI、docs、テスト |

Codex CLI は Linux VM 内にインストールします。`codex-host` には Codex App と VM 接続用 SSH key だけを置きます。

```bash
curl -fsSL https://chatgpt.com/codex/install.sh | sh
```

起動します。

```bash
codex
```

Codex App を使う場合は、Settings -> Connections -> SSH host に `deskloop-vm` を追加し、VM 内の `~/work/deskloop-core` を project root にします。

初回起動時に、ChatGPT アカウントまたは API key での認証が求められます。開発用に使うアカウントを使い、無関係な外部サービスが大量に接続された個人アカウントは避けます。

OpenAI の Codex CLI ドキュメントでは、CLI は選択したディレクトリ内でコードを読み、変更し、実行できるローカル coding agent と説明されています。また、Codex は ChatGPT Plus、Pro、Business、Edu、Enterprise プランに含まれるとされています。

## Codex permission / sandbox 設定

Codex の権限は、OSユーザー分離や container 実行とは別に明示します。標準は VM 内で次を使います。

```bash
codex --sandbox workspace-write --ask-for-approval on-request
```

意味:

- workspace 内の読取・編集・コマンド実行は許可する。
- workspace 外の編集は承認制にする。
- network access が必要なコマンドは承認制にする。
- 計画や調査だけなら `/permissions` で `read-only` に切り替える。
- `--ask-for-approval never` や `--dangerously-bypass-approvals-and-sandbox` は DeskLoop では使わない。

標準では VM の `~/.codex/config.toml` に置きます。project scoped config を使う場合は、trusted project として扱う前提で `.codex/config.toml` を置きます。

```toml
# .codex/config.toml
sandbox_mode = "workspace-write"
approval_policy = "on-request"
allow_login_shell = false

[sandbox_workspace_write]
network_access = false
```

ネットワークが必要な作業は、都度承認します。常時ネットワークを許可したい場合でも、domain allowlist を使い、`"*"` のような全許可は調査タスクに限定します。

重要: default の `workspace-write` では、`.git` や `.codex` が保護対象になることがあります。Codex に `.codex/` を編集させるのではなく、人間が Codex App settings から local environment / actions を生成し、内容をレビューしてから commit します。

## リポジトリ構成

対象リポジトリは、それ自体が作業に必要な文脈を持つ状態にします。harness engineering 記事に忠実に寄せるなら、`AGENTS.md` は入口にとどめ、詳細な知識は `docs/` 以下に構造化します。

```text
deskloop-core/
├─ AGENTS.md
├─ ARCHITECTURE.md
├─ CODEX_RUNBOOK.md
├─ TASKS.md
├─ BLOCKERS.md
├─ README.md
├─ package.json
├─ .env.example
├─ .gitignore
├─ .node-version
├─ docker-compose.codex.yml
├─ .codex/
│  └─ ... Codex App が生成する local environment / actions 設定
├─ docs/
│  ├─ DESIGN.md
│  ├─ FRONTEND.md
│  ├─ PLANS.md
│  ├─ PRODUCT_SENSE.md
│  ├─ QUALITY_SCORE.md
│  ├─ RELIABILITY.md
│  ├─ SECURITY.md
│  ├─ PRIVACY.md
│  ├─ device-integrations.md
│  ├─ testing.md
│  ├─ demo-script.md
│  ├─ exec-plans/
│  ├─ generated/
│  ├─ product-specs/
│  └─ references/
├─ index.html
├─ vite.config.ts
├─ src/
│  ├─ App.tsx
│  ├─ main.tsx
│  ├─ styles.css
│  └─ ui/
├─ tests/
├─ e2e/
├─ scripts/
│  ├─ check-architecture.ts
│  ├─ preflight.sh
│  ├─ verify.sh
│  └─ reset-local.sh
├─ tasks/
│  ├─ 001-bootstrap.md
│  ├─ 002-scoring.md
│  ├─ 003-dashboard.md
│  ├─ 004-switchbot-provider.md
│  ├─ 005-posture-page.md
│  ├─ 006-privacy.md
│  └─ 007-healthkit-skeleton.md
└─ .github/
   └─ workflows/
      └─ ci.yml
```

`AGENTS.md` は完全なマニュアルではなく、短い地図として使います。harness engineering 記事では、巨大な `AGENTS.md` はコンテキストを圧迫し、優先順位を失わせ、古くなりやすく、検証もしづらいと説明されています。詳細は `docs/` 以下の知識ストアに分けます。

## docs/ 知識ストア

`docs/` は、Codex が外部チャット履歴なしで作業するための記録システムです。記事に忠実にするなら、次のように役割を分けます。

| Path | 役割 |
|---|---|
| `docs/DESIGN.md` | プロダクト全体の設計、主要画面、データの流れ |
| `docs/FRONTEND.md` | UI 実装ルール、状態、アクセシビリティ、Playwright 観点 |
| `docs/PLANS.md` | 実行中・完了済み計画への索引 |
| `docs/PRODUCT_SENSE.md` | 審査員に伝える価値、非医療・非監視の言い方 |
| `docs/QUALITY_SCORE.md` | 品質基準、受け入れ条件、レビュー観点 |
| `docs/RELIABILITY.md` | 失敗時の復旧、mock/fallback、ログ・メトリクス方針 |
| `docs/SECURITY.md` | `codex-host`、Linux VM、container fallback、secret、禁止操作 |
| `docs/design-docs/index.md` | 設計文書の目次、検証状態、判断領域 |
| `docs/design-docs/core-beliefs.md` | agent-first 運用原則、DeskLoop 固有制約 |
| `docs/design-docs/privacy.md` | HealthKit、SwitchBot、webcam frame、個人データの扱い |
| `docs/design-docs/device-integrations.md` | HealthKit / SwitchBot / webcam の provider 仕様 |
| `docs/product-specs/index.md` | product specs の目次 |
| `docs/references/index.md` | 外部一次情報とレビュー記録の目次 |
| `docs/references/integration-docs.md` | 実連携前に確認する公式ドキュメントとレビュー手順 |
| `docs/references/integration-doc-reviews/` | 実連携前の公式ドキュメント精査記録 |
| `docs/design-docs/testing.md` | isolated verify、unit/e2e、mock scenario、スクリーンショット |
| `docs/design-docs/demo-script.md` | ハッカソン発表用のデモ手順 |
| `docs/exec-plans/` | Codex が実行する具体的な計画 |
| `docs/generated/` | Codex が生成した中間成果物、調査メモ |
| `docs/product-specs/` | 機能ごとの仕様 |
| `docs/references/` | 公式ドキュメント、API 仕様、外部調査の要約 |

`docs/` に置いた内容は、Codex にとっての「見える知識」です。Slack、口頭合意、共有チャットの内容は、ここへ移さない限り Codex の長時間作業では失われる前提で扱います。

SwitchBot、HealthKit、webcam posture、Slack、sandbox broker を変更するタスクでは、`docs/references/integration-docs.md` の公式一次情報を確認し、`docs/references/integration-doc-reviews/` を更新してから実装します。確認できない場合は推測で進めず `BLOCKERS.md` に記録します。

## 最小の AGENTS.md

`AGENTS.md` には、Codex が常に見るべき最重要ルールと、詳細文書への案内だけを書きます。

```md
# AGENTS.md - DeskLoop Core

## How to Navigate This Repo

Read these first:
- docs/design-docs/index.md for design knowledge navigation
- docs/product-specs/index.md for product specs
- docs/references/index.md for external references
- docs/DESIGN.md for product behavior
- docs/SECURITY.md for isolation and secrets
- docs/exec-plans/tech-debt-tracker.md for known debt
- TASKS.md for current work
- BLOCKERS.md before resuming blocked work

## Product Goal

DeskLoop Core is a self-care assistant for full-remote workers.

It combines:
- Apple Watch / HealthKit snapshots
- SwitchBot CO2, temperature, and humidity snapshots
- browser-local webcam posture events
- a TypeScript risk scoring engine
- one small actionable recommendation

DeskLoop is not a medical diagnostic product.

## Strict Non-Goals

Do not implement:
- medical diagnosis
- stress diagnosis
- burnout prediction
- disease prediction
- employee monitoring
- manager-facing individual health dashboards
- raw webcam frame storage
- raw webcam frame upload

## Privacy Rules

- Never store raw webcam images or video frames.
- Never upload webcam frames to the backend.
- Store only aggregate posture counters.
- Health data is visible to the user only.
- Never commit secrets.
- Do not print secrets to logs.
- Use DEMO_MODE=true unless explicitly instructed otherwise.

## Engineering Rules

- TypeScript strict mode.
- Prefer pure functions for scoring and recommendations.
- Every scoring rule must have unit tests.
- External integrations must be behind provider interfaces.
- The app must work without real Apple Watch, SwitchBot, webcam, or Supabase.
- `docker compose -f docker-compose.codex.yml run --rm codex-dev` is the acceptance check.
- Detailed architecture rules live in ARCHITECTURE.md and docs/QUALITY_SCORE.md.

## Autonomy Rules

1. Read TASKS.md.
2. Pick the highest-priority incomplete task.
3. Keep the change scoped.
4. Run isolated verification.
5. If verification fails, fix and rerun.
6. If blocked, write the reason to BLOCKERS.md and stop.
7. If successful, summarize changed files and commit only when explicitly allowed.
```

この例はあえて英語にしています。Codex 向けの最重要ルールは、短く、命令として曖昧さが少ない形にするためです。チーム運用上、日本語の方が読みやすい場合は日本語にしても構いません。

## Codex Runbook

`CODEX_RUNBOOK.md` を作成します。

```md
# CODEX_RUNBOOK.md

## Standard Workflow

For each task:

1. Read AGENTS.md, ARCHITECTURE.md, TASKS.md, and the selected task file.
2. Read the relevant docs under docs/:
   - docs/DESIGN.md for product behavior
   - docs/SECURITY.md for isolation and secrets
   - docs/design-docs/privacy.md for health data and webcam rules
   - docs/design-docs/testing.md for verification
   - docs/design-docs/device-integrations.md for provider contracts
3. Inspect current git status.
4. Implement the smallest useful change.
5. Run:
   ```bash
   docker compose -f docker-compose.codex.yml run --rm codex-dev
   ```
6. If it fails, inspect the error and fix it.
7. Rerun verification.
8. If blocked, update BLOCKERS.md and stop.
9. If successful, summarize changed files and verification results.

## Stop Conditions

Stop and ask for human input when:

- a command needs production credentials
- a task needs real HealthKit permissions
- a task needs real SwitchBot credentials
- camera permissions need to be granted
- a destructive migration or data deletion is needed
- the requested behavior looks like diagnosis or employee monitoring
```

## .codex/ local environment / actions

Codex App を使う場合は、local environments と actions を設定します。これは CLI の `codex` 実行とは別の、Codex App 用の project 設定です。

方針:

- Codex App settings から local environment / actions を作る。
- 生成された `.codex/` 配下のファイルを人間がレビューして commit する。
- setup script は worktree 作成時に必要な依存関係の準備に限定する。
- actions は頻繁に実行する検証だけにする。
- secret を `.codex/` に書かない。
- `.codex/` は Codex に自動編集させない。

推奨 actions:

```text
verify-fast
  docker compose -f docker-compose.codex.yml run --rm codex-dev

verify-full
  docker compose -f docker-compose.codex.yml run --rm codex-e2e

dev
  npm run dev

e2e-smoke
  docker compose -f docker-compose.codex.yml run --rm codex-e2e npm run e2e:smoke

check-architecture
  docker compose -f docker-compose.codex.yml run --rm codex-dev npm run check:architecture
```

local environment の setup script は VM remote project 上で実行します。host 側 setup script には、本番 secret や実機 credential を扱う処理を置きません。

```bash
docker compose -f docker-compose.codex.yml run --rm codex-dev
```

Docker を使えない VM でのみ、native fallback として `npm ci` と Playwright install を使います。

## 検証コマンドを fast / full に分ける

Codex の通常ループは軽くします。fast gate は lint、構造チェック、型チェック、unit test までにし、Playwright は UI 変更時やデモ前の full gate に分けます。

```json
{
  "scripts": {
    "dev": "vite --host 127.0.0.1 --port 3000",
    "build": "tsc --noEmit && vite build",
    "lint": "oxlint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:unit": "vitest run",
    "test:watch": "vitest",
    "e2e": "playwright test",
    "e2e:smoke": "playwright test e2e/dashboard.spec.ts",
    "check:architecture": "node --import tsx scripts/check-architecture.ts",
    "verify": "npm run verify:fast",
    "verify:fast": "npm run lint && npm run check:architecture && npm run typecheck && npm run test:unit",
    "verify:e2e": "npm run e2e:smoke",
    "verify:full": "npm run verify:fast && npm run verify:e2e"
  }
}
```

Codex には常に次のように指示します。

```text
Before claiming non-UI completion, run:
docker compose -f docker-compose.codex.yml run --rm codex-dev

Before claiming UI/browser/demo completion, run:
docker compose -f docker-compose.codex.yml run --rm codex-e2e

If it fails, read the error, fix it, and rerun.
If still blocked, update BLOCKERS.md and stop.
```

## コンテナ内で検証する

`install`、`build`、`test` は、できるだけコンテナ内で実行します。

```yaml
services:
  codex-dev:
    image: node:22-bookworm-slim
    working_dir: /workspace
    volumes:
      - .:/workspace
      - deskloop_node_modules:/workspace/node_modules
      - deskloop_npm_cache:/root/.npm
    environment:
      DEMO_MODE: "true"
      USE_MOCK_SWITCHBOT: "true"
      USE_MOCK_HEALTHKIT: "true"
      USE_MOCK_POSTURE: "true"
      VITE_APP_URL: "http://localhost:3000"
      E2E_BASE_URL: "http://localhost:3000"
      CI: "true"
    command: sh -lc "npm ci && npm run verify:fast"

  codex-e2e:
    image: mcr.microsoft.com/playwright:v1.56.1-noble
    working_dir: /workspace
    volumes:
      - .:/workspace
      - deskloop_node_modules:/workspace/node_modules
      - deskloop_npm_cache:/root/.npm
    environment:
      DEMO_MODE: "true"
      USE_MOCK_SWITCHBOT: "true"
      USE_MOCK_HEALTHKIT: "true"
      USE_MOCK_POSTURE: "true"
      VITE_APP_URL: "http://localhost:3000"
      E2E_BASE_URL: "http://localhost:3000"
      CI: "true"
    command: sh -lc "npm ci && npm run verify:full"

volumes:
  deskloop_node_modules:
  deskloop_npm_cache:
```

実行:

```bash
docker compose -f docker-compose.codex.yml run --rm codex-dev
```

UI / browser 変更時:

```bash
docker compose -f docker-compose.codex.yml run --rm codex-e2e
```

ルール:

- `/Users` を mount しない。
- `~/.ssh` を mount しない。
- `~/.aws`、`~/.config`、`~/.gnupg` を mount しない。
- `/var/run/docker.sock` を mount しない。
- `--privileged` を使わない。
- Codex 用コンテナに実 secret を渡さない。

注意: `node:*-slim` だけでは Playwright のブラウザ依存が不足しがちです。Playwright を e2e に含めるなら、Playwright 公式イメージを使うか、container 内で `npx playwright install --with-deps chromium` を実行してください。

## Host Codex + containerized verify の限界

`codex-host` 上の Codex が host repo を編集し、`npm run verify` だけを container で実行する構成は、**完全隔離ではありません**。

隔離できるもの:

- `npm ci`
- build
- unit test
- Playwright e2e
- test 中に実行される npm script の多く

隔離できないもの:

- Codex 本体による host repo の読取・編集
- Codex App / CLI の permission / sandbox 設定
- MCP server 起動時の host 環境変数
- Codex に承認した network access
- host 側で実行したコマンド
- `codex-host` ユーザーが読める host file

したがって、この構成は「検証実行の隔離」であり、「Codex 実行主体の完全隔離」ではありません。DeskLoop の標準は後述の Codex App SSH remote + Linux VM です。

## 隔離モード

DeskLoop では Mode C を標準にします。Mode A/B は fallback です。

### Mode A: Host Codex + containerized verify

```text
codex-host macOS user
  -> Codex App / CLI on host
  -> repo read/write on host
  -> npm ci / verify only inside container
```

使う場面:

- VM がまだない時の短時間の mock-only 作業
- 個人 secret を置かない repo の確認

注意:

- これは「検証実行の隔離」であり、「Codex 実行主体の隔離」ではありません。
- Apple `container` もこの fallback に含めます。

### Mode B: Codex-in-DevContainer

```text
codex-host macOS user
  -> DevContainer / Docker container
    -> Codex CLI
    -> repo
    -> npm ci / verify
```

使う場面:

- Linux VM を用意できない
- npm install や toolchain まで container 内に閉じたい

注意:

- Docker socket を container に渡さない。
- host の `~/.ssh`、`~/.aws`、password manager を mount しない。
- Codex の OS-level sandbox が container 内で期待通り動くとは限らないため、外側の container boundary を主要な隔離境界として扱う。

### Mode C: Codex App SSH remote + Linux VM

```text
codex-host macOS user
  -> Codex App
  -> SSH remote connection
  -> deskloop-dev Linux VM
    -> Codex CLI
    -> repo
    -> Node 22 / Docker Compose / Playwright
```

使う場面:

- DeskLoop の標準開発
- npm package や postinstall script を host から切り離したい
- Codex が読む repo と実行する shell を VM 内に閉じたい
- VM snapshot / rollback を使いたい

HealthKit / SwitchBot / camera / secret は、Mode C でも Codex へ直接渡しません。Codex に自動化させる場合は sandbox broker 経由に限定し、本番 Slack posting、非 sandbox device control、raw HealthKit export、raw webcam frame は human-gated のままにします。

## 環境ファイル

`.env.example` を作成します。

```env
# App
DEMO_MODE=true
VITE_APP_URL=http://localhost:3000
E2E_BASE_URL=http://localhost:3000

# Mock switches
USE_MOCK_SWITCHBOT=true
USE_MOCK_HEALTHKIT=true
USE_MOCK_POSTURE=true

# Real-integration sandbox broker. No direct secrets.
ENABLE_REAL_INTEGRATION_SANDBOX=false
SANDBOX_BROKER_BASE_URL=
SANDBOX_SLACK_DESTINATIONS=#deskloop-sandbox
SANDBOX_SWITCHBOT_READ_DEVICE_IDS=
SANDBOX_SWITCHBOT_COMMAND_DEVICE_IDS=
```

`.gitignore` を作成します。

```gitignore
.env
.env.*
!.env.example

dist
node_modules
coverage
playwright-report
test-results

.DS_Store
```

環境ファイルは分けます。

```text
.env.local            # mock / Codex-safe broker routing only
.env.hardware.local   # human-only, direct real device credentials
```

`AGENTS.md` に次を追加します。

```md
Never read or modify .env.hardware.local.
Never print environment variables.
Never print secrets.
```

## Mock-First と Sandbox Broker のデバイス戦略

DeskLoop はハードウェア寄りの連携を持つため、それらを Codex 作業のブロッカーにしない設計が必要です。

mock-first は維持します。ただし、sandbox 内の実データ・実デバイス操作を Codex に自動実行させる場合は、`deskloop-broker` を唯一の境界にします。broker は secret を保持し、Codex には broker URL、destination allowlist、device allowlist だけを見せます。

provider interface を使います。

```text
HealthKit       -> HealthProvider
SwitchBot       -> EnvironmentProvider
Webcam posture  -> PostureProvider
Notifications   -> NotificationProvider
Database        -> SnapshotRepository
```

ルール:

- アプリは HealthKit、SwitchBot、webcam、Supabase がなくても demo mode で動く。
- 実 provider は外部データを小さな内部 snapshot 型へ正規化する。
- UI と scoring code は外部 API を直接呼ばない。
- HealthKit と SwitchBot credentials は人間確認ポイントにする。
- カメラ検証は、browser-local mock event を使う場合を除き、人間確認ポイントにする。

## Architecture Check

軽量な構造テストを早い段階で入れます。失敗時には、Codex が直し方を読めるエラーメッセージにします。

推奨チェック:

- `src/ui/` から SwitchBot client を直接 import できない。
- UI から `process.env` を直接読めない。
- HealthKit、SwitchBot、posture data は provider 経由にする。
- API route は raw webcam frame を受け取ったり保存したりしない。
- user-facing copy に `diagnosis`、`stress diagnosis`、`burnout prediction`、`disease prediction` のような表現を出さない。

`verify` に追加します。

```text
npm run check:architecture
```

これは、アーキテクチャルールをドキュメントだけでなく機械的に強制する、harness engineering の考え方に沿っています。

## UI と実行時フィードバックループ

Codex は、動いているアプリを直接確認できるほど強くなります。

最低限:

- `npm run e2e:smoke`
- 失敗時の Playwright screenshot
- console error check
- deterministic demo data

さらに良い:

- 保存された Playwright trace
- 安定した test user flow
- mock device scenario test
- ファイルとして読める local log

理想:

```text
Codex が dashboard を起動する
  -> Playwright が開く
  -> DOM、screenshot、console error を確認する
  -> Codex が修正する
  -> 検証を再実行する
```

OpenAI の harness engineering 記事でも、Codex が worktree ごとの app instance を操作し、Chrome DevTools Protocol 経由で UI を確認し、local observability stack からログやメトリクスを問い合わせる構成が紹介されています。

## タスクキュー

`TASKS.md` を作成します。

```md
# TASKS.md

## Priority Order

1. 001-bootstrap
2. 002-scoring
3. 003-dashboard
4. 004-switchbot-provider
5. 005-posture-page
6. 006-privacy
7. 007-healthkit-skeleton

## Rules

- One task per change.
- Run isolated verification:
  `docker compose -f docker-compose.codex.yml run --rm codex-dev`.
- Update BLOCKERS.md if blocked.
- Do not start real hardware integration until mock mode passes.
```

各 `tasks/*.md` は次の形にします。

```md
# 002-scoring

## Goal

Implement pure scoring functions.

## Scope

- src/lib/scoring.ts
- tests/scoring.test.ts

## Acceptance

- air score handles CO2, temperature, humidity
- movement score handles steps and stand hours
- posture score handles sitting and forward posture counters
- recovery score handles sleep minutes and optional HRV
- no diagnosis wording
- isolated verify passes
```

## Worktree 戦略

最初は 1 repo / 1 task queue で十分です。

並列性が必要になったら worktree を使います。

```bash
git worktree add ../deskloop-task-002 codex/task-002-scoring
cd ../deskloop-task-002
docker compose -f docker-compose.codex.yml run --rm codex-dev
```

harness engineering 記事では、worktree ごとに独立した app instance を起動できるようにすることで、Codex が変更をタスク単位で検証しやすくなると説明されています。

## 長時間ローカル実行

Codex App を動かす `codex-host` と VM がスリープしないようにします。

```bash
caffeinate -dimsu
```

VM 接続確認:

```bash
ssh deskloop-vm
```

Codex App では `deskloop-vm` の `~/work/deskloop-core` を SSH remote project として開きます。CLI automation として `codex exec` を使うのは、タスクファイル、検証コマンド、停止条件が明確になってからにします。

## 人間の確認ポイント

Codex に任せられること:

- 実装
- テスト
- lint/typecheck/e2e
- mock data
- docs
- local UI check
- diff review

人間が確認すべきこと:

- 実 HealthKit 権限
- 実 Apple Watch data の取得可否
- 実 SwitchBot 値の正しさ
- camera permission と privacy behavior
- sandbox broker の allowlist と secret storage
- 医療診断または従業員監視に見える表現
- 最終デモの見せ方

## Cloud と Local の切り分け

Codex Cloud は、GitHub 連携タスク、PR、ハードウェア不要の作業に有効です。ただし DeskLoop にはローカル制約があります。

- Apple Watch / HealthKit には Apple tooling と user permission が必要。
- Webcam testing には local browser / camera boundary が必要。
- SwitchBot credentials は不用意に露出させない。
- hardware と secrets は Codex に直接渡さず、sandbox broker または human-gated にする。

したがって、次のように分けます。

```text
Codex Cloud に向く:
- pure TypeScript logic
- UI work
- docs
- tests
- mock providers
- refactors

local deskloop-dev VM に向く:
- browser verification
- camera-adjacent checks
- local mock demos
- controlled local files が必要な task

human-only session にする:
- direct real HealthKit exports
- direct real SwitchBot tokens
- production credentials

local deskloop-dev VM + sandbox broker に向く:
- Slack sandbox channel posting
- SwitchBot sandbox sensor reads
- allowlisted sandbox device commands
- minimized HealthKit snapshots
- browser-local posture events
```

## MCP と Connectors

MCP は、必要な文脈が repo 外にある場合や、頻繁に変わる場合に使います。

候補:

- Context7: 最新の library documentation
- GitHub: PR と issue
- Browser / Chrome DevTools: local UI verification
- Figma: design-to-code workflow

Codex は MCP 設定を `config.toml` に保存します。OpenAI docs では、global な `~/.codex/config.toml`、または trusted project 用の `.codex/config.toml` に置けると説明されています。project MCP config は最小限にし、secret を埋め込まないでください。

## MCP secret forwarding / approval 方針

MCP は repo 外のデータやツールへ到達できるため、secret forwarding と tool approval を明示します。

禁止:

- `.env.hardware.local` の値を MCP に渡す。
- `SWITCHBOT_TOKEN`、`SWITCHBOT_SECRET`、`SUPABASE_SERVICE_ROLE_KEY`、`HEALTHKIT_SHARED_SECRET` を `env_vars` で forward する。
- `bearer_token_env_var` に個人用 OAuth token や本番 token を指定する。
- MCP server に `default_tools_approval_mode = "auto"` を設定する。
- MCP server の `enabled_tools` を広く開ける。

標準:

```toml
[mcp_servers.context7]
command = "npx"
args = ["-y", "@upstash/context7-mcp"]
default_tools_approval_mode = "prompt"
enabled = true

[mcp_servers.chrome_devtools]
url = "http://localhost:3000/mcp"
enabled_tools = ["open", "screenshot"]
default_tools_approval_mode = "prompt"
tool_timeout_sec = 45
```

実 credential が必要な MCP は、次の条件を満たすまで追加しません。

```text
1. 何の token を渡すかを CODEX_RUNBOOK.md に明記する
2. 誰が承認するかを docs/SECURITY.md に明記する
3. enabled_tools を最小化する
4. default_tools_approval_mode を prompt にする
5. 本番 secret ではなく read-only / scoped token を使う
```

MCP は便利ですが、Codex の実行範囲を広げます。DeskLoop では、Context7 のような公開docs参照を標準とし、GitHub/Figma/Chrome DevTools は task ごとに承認して使います。

## 参照元

- Shared ChatGPT conversation: https://chatgpt.com/share/6a0ac05d-4298-8324-b4f6-d005a5808300
- Harness engineering article: https://openai.com/ja-JP/index/harness-engineering/
- Codex CLI setup: https://developers.openai.com/codex/cli
- Codex remote connections: https://developers.openai.com/codex/remote-connections
- Codex App features: https://developers.openai.com/codex/app/features
- Codex App local environments: https://developers.openai.com/codex/app/local-environments
- Codex best practices: https://developers.openai.com/codex/learn/best-practices
- Codex permissions: https://developers.openai.com/codex/permissions
- Codex config basics: https://developers.openai.com/codex/config-basic
- Codex approvals and security: https://developers.openai.com/codex/agent-approvals-security
- Codex MCP: https://developers.openai.com/codex/mcp
