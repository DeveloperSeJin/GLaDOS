# 설치·장비·코드 읽기

갱신 2026-11-28 · 옛 `environment.md`(장비·모델·OS) + `pi-code-guide.md`(Pi 코드 읽기) + `pi-tryout.md`(Pi 그대로 써 보기)를 합치고 Research PM 코드 읽기를 더함. 화면·음성은 `design.md`

## 1. 장비
| 장비 | OS | GPU 메모리 | 역할 | 모델 |
|---|---|---|---|---|
| 집 컴퓨터 | Windows | 8GB | **지금 개발·사용** (11-13 결정: 여기서 시작) | qwen3.5:4b, 맥락 32k |
| 연구실 컴퓨터 | 리눅스 (데스크톱 화면 있음) | 48GB | 나중에 주력 (11월 17일쯤 도착 예정이었음) | 미정 (연구원님이 고름) |
| DGX Spark | 리눅스 (Ubuntu 24.04 arm64), 항상 켜짐 | 통합 128GB | 9월에 Research PM을 올렸던 서버 (Docker, Tailscale serve, 볼트 `~/research-vault`). 11-28: gpt-oss 모델은 이제 없음 | — |
| 맥북 Pro | macOS | 통합 | 2027 하반기 구매 예정. 128GB는 120B 모델용 사양이었으니 살 때 다시 봄 | 미정 |
| LG 그램 2in1 | Windows | 없음 | 코드 작성 | 직접 안 돌림 |
| 아이패드 | iPadOS | — | VS Code Remote Tunnel로 실험 서버 작업 (Research PM 대화에서) | — |

- 공유 GPU 서버 temp, affctiv (`servers.md`)
- **항상 켜 둘 컴퓨터:** 볼트 동기화·실험 기록 가져오기·하루 기록 같은 백그라운드 일은 GLaDOS가 켜져 있는 동안 돈다. 늘 돌게 하려면 항상 켜진 컴퓨터(예: Spark, 연구실 리눅스)에 GLaDOS를 두고 다른 기기는 웹(Tailscale)이나 TUI(SSH)로 붙음. 꺼진 동안 놓친 것은 다시 켜면 따라잡음

## 2. 모델
- **11-28: 모델은 연구원님이 고른다.** GLaDOS는 특정 모델·제공사를 전제하지 않는다. Pi의 `packages/ai`가 제공사(Ollama·OpenAI 호환·Anthropic·Gemini 등)와 모델 고르기를 이미 지원
- 역할을 나눠 고를 수 있게 (Research PM 방식): **주 모델**(실험 단계·판단), **빠른 모델**(하루 기록 요약 등), **임베딩 모델**(볼트 검색). 임베딩을 Pi `ai`가 지원하는지 확인 필요
- 작은 로컬 모델에서도 돌게 설계는 그대로 (짧은 계획, 작은 프롬프트, 출력 길이 상한)
- 지금 쓸 수 있는 것: **집 qwen3.5:4b (q4_K_M, 3.3GB), 맥락 32k.** 11-12 실측: 100% GPU, 4.1GB, 24k 토큰 읽기 5.7초, 쓰기 62 tok/s, GPU 6,046/8,188 MiB (16k는 3.7GB, 68 tok/s)
- qwen3.5를 골랐던 근거: Apache 2.0, 도구 호출·생각 모드·그림 입력 지원, 맥락 메모리를 적게 씀
- 생각 모드(thinking): qwen3.5는 기본으로 켜져 있음. v0는 끄고 썼다 (형식·속도). Pi에서 끄는 방법은 확인 필요
- 같은 사례도 실행마다 결과가 다르다 → 평가는 사례마다 여러 번, 고른 모델마다 같은 평가
- 클라우드 모델을 고르면 밖으로 나가는 것 → 화면에 셈 (`plan.md` 3장)

## 3. Ollama + Pi 설정 (집 PC 예시)
- Pi는 Ollama를 OpenAI 호환 주소(`http://localhost:11434/v1`)로 부른다 → 요청마다 `num_ctx`를 못 넘김
  - Ollama 쪽 환경 변수 `OLLAMA_CONTEXT_LENGTH=32768` (설정 뒤 Ollama 다시 시작. `setx`는 이미 열린 창에 안 들어감)
  - 더 아끼려면 `OLLAMA_KV_CACHE_TYPE=q8_0` + `OLLAMA_FLASH_ATTENTION=1`도 후보
- Pi 쪽 `~/.pi/agent/models.json` (포크 뒤에는 `~/.glados/agent/models.json`)
  ```json
  { "providers": { "ollama": {
      "baseUrl": "http://localhost:11434/v1", "api": "openai-completions", "apiKey": "ollama",
      "models": [{ "id": "qwen3.5:4b", "contextWindow": 32768, "maxTokens": 4096 }] } } }
  ```
- 출력 길이 상한(`maxTokens`)을 꼭 둔다 (v0: 상한 없는 계획 호출이 465초)
- 확인 필요: 생각 모드 끄기, 4b의 도구 호출이 이 경로에서 잘 되는지 (11-28 WSL에서 bash 도구 호출 한 번 성공, 평가는 아직)

### WSL에 Ollama 설치 (11-28, 개발 PC)
- GLaDOS를 WSL에서 돌리면 Ollama도 WSL 안에 두는 편이 쉽다. 주소가 `localhost`라 `models.json`을 위와 똑같이 쓴다
  - Windows 쪽 Ollama를 쓰려면: WSL이 NAT 모드일 때 `localhost`로 안 닿음 → Windows에서 `OLLAMA_HOST=0.0.0.0` + WSL에서 호스트 IP로 `baseUrl`을 바꿔야 함
- 설치 (sudo 필요, systemd 서비스 `ollama`로 뜸)
  ```bash
  curl -fsSL https://ollama.com/install.sh | sh
  ```
- 컨텍스트 32k: 서비스 환경 변수는 systemd override로 넣는다 (셸의 `export`는 서비스에 안 들어감)
  ```bash
  sudo mkdir -p /etc/systemd/system/ollama.service.d
  printf '[Service]\nEnvironment="OLLAMA_CONTEXT_LENGTH=32768"\n' | sudo tee /etc/systemd/system/ollama.service.d/override.conf
  sudo systemctl daemon-reload && sudo systemctl restart ollama
  ```
  - KV 캐시를 아끼려면 같은 파일에 `Environment="OLLAMA_KV_CACHE_TYPE=q8_0"`, `Environment="OLLAMA_FLASH_ATTENTION=1"` 줄 추가
- 모델 받기·확인
  ```bash
  ollama pull qwen3.5:4b
  systemctl show ollama -p Environment   # OLLAMA_CONTEXT_LENGTH=32768 이 보이는지
  ollama ps                             # 모델을 쓴 뒤 PROCESSOR 100% GPU, CONTEXT 32768 인지
  ```
- 모델 파일은 서비스 사용자 폴더(`/usr/share/ollama/.ollama/models`)에 저장되어 일반 사용자로는 안 보인다
- GLaDOS 확인: `./pi-test.sh -e packages/glados --provider ollama --model qwen3.5:4b -p "say hi"`
  - 첫 호출은 모델을 GPU에 올리느라 오래 걸림 (11-28: 97초), 그 뒤는 2초 안팎

## 4. OS
- **Windows·맥·리눅스 모두 각 OS에서 직접 실행.** Windows에서 WSL을 쓰지 않음
- Pi: Node.js 22.19 이상 (Research PM은 22.13 이상이었음, `node:sqlite` 내장 사용). Windows는 **Git for Windows(Git Bash)** 로 명령 실행이 기본, `powershell` 도구는 선택 (`docs/windows.md`)
- Windows에서 겪은 것 (자세히는 `lessons.md`)
  - PowerShell 5에서 `&&`가 안 됨 → Pi 기본은 Git Bash라 줄어듦
  - 한국어 Windows 기본 인코딩 cp949 → 파일·로그는 UTF-8로
  - 문서·바탕 화면이 OneDrive로 옮겨져 있을 수 있음, 구글 드라이브는 G:
  - pytest 임시 폴더 경로가 김 (`C:\Users\Public\Documents\ESTsoft\CreatorTemp`)
  - Windows Terminal에서 한글 조합이 깨지기 쉬움 (화면을 다시 그리면 조합이 깨짐)
- 볼트 경로는 OS마다 설정 (Research PM 기본 `~/research-vault`). 노트북과는 Syncthing으로 동기화했었음. GLaDOS는 환경 변수 `GLADOS_VAULT`로 읽음
- 11-28: 개발 저장소는 연구원님 PC의 WSL(Ubuntu-24.04) `~/workspace/code/GLaDOS`. 개발·Claude Code는 WSL에서, GLaDOS를 쓰는 대상은 여전히 Windows·맥·리눅스 직접 실행 (Windows 직접 실행은 따로 확인)
- 공유 서버 별칭은 저장소에 박지 않고 환경 변수 `GLADOS_SHARED_SERVERS`(쉼표로 구분, 예: `temp,affctiv`)로
- 리눅스 서버 배포 때 겪은 것 (Spark): NVIDIA AI Workbench apt 저장소 서명 키 만료로 `apt-get update` 실패 → 그 소스 파일을 `.disabled`로

## 5. 밖으로 나가는 것 (나중 확장)
- 웹 검색: v0 결정 — Windows·맥은 **Tavily**(키 `TAVILY_API_KEY`, 월 1,000번 무료), 리눅스는 직접 띄운 **SearXNG**(Docker, 127.0.0.1:8888, json 켬)
- 논문 찾기: OpenAlex + arXiv(3초 간격), OpenAlex 실패 시 Semantic Scholar. 키 없이 됨
- Research PM에서 온 것: 주간 인사이트(OpenAI Responses API + 웹 검색), GitHub 폴링·웹훅, 학회 공식 페이지 읽기. 모두 기본 꺼짐, 켜면 셈
- 키는 환경 변수에만. 보낸 검색어·주소는 세어서 보여 줌

## 6. Pi 코드 읽기
작성 2026-11-13 · 기준: earendil-works/pi `main` 커밋 4699b5b (2026-11-13), 패키지 버전 1.5.2
목적: 연구원님이 Pi 코드를 직접 읽고 고칠 수 있게. 무엇을 어떤 순서로 읽고, 무엇은 건너뛸지, GLaDOS는 어디에 붙일지

### 6-0. 먼저 알아 둘 것
- **Pi의 "최소"는 모델이 보는 쪽이 작다는 뜻**이다 (지시문 + 도구 4개). 코드는 작지 않다: 저장소 전체 TypeScript 약 35만 줄, 그중 pi 프로그램(`packages/coding-agent`)이 약 7만 9천 줄. 하지만 GLaDOS에 필요한 핵심은 **코드 약 3천 줄 + 문서 몇 개**다
- **TypeScript**는 JavaScript에 타입 표시를 더한 것. Python과 견주면
  - `const x: number = 1` ≈ `x: int = 1`
  - `interface Foo { a: string }` ≈ `class Foo(TypedDict): a: str`
  - `async function f()` / `await g()` = Python과 같음
  - `import { A } from "./b.ts"` ≈ `from .b import A`
  - `export default function (pi) {...}` = 이 파일을 불러오면 쓰는 대표 함수
- 4월 조사 글의 "작업 폴더를 프롬프트에 안 넣는다"는 **이제 틀린 말**이다. 지금 코드는 시스템 프롬프트 끝에 `<cwd>`를 넣는다 (`system-prompt.ts` 182줄)
- Pi는 **포크해서 이름 바꾸기를 공식으로 지원**한다 (`packages/coding-agent/docs/cli-integration.md` "Fork and rebrand Pi"). `package.json`의 `piConfig`만 바꾸면 실행 파일 이름·설정 폴더·환경 변수 이름이 바뀐다
### 6-1. 받기 (집 PC)
준비물
- Git for Windows (Git Bash가 같이 깔림 — Pi는 Windows에서 명령을 Git Bash로 실행한다)
- Node.js 22.19 이상
- VS Code

```powershell
cd C:\Users\User\code
git clone https://github.com/earendil-works/pi.git
cd pi
npm install --ignore-scripts
code .
```

- `npm install`은 읽기만 할 거면 없어도 되지만, 해 두면 VS Code의 "정의로 가기"가 잘 된다
- VS Code 단축키: **F12** 정의로 가기, **Shift+F12** 쓰는 곳 찾기, **Ctrl+P** 파일 이름으로 열기, **Ctrl+Shift+F** 저장소 전체 검색, **Alt+←** 돌아가기
- 소스로 실행해 보기(선택): `npm run hydrate:model-data` 뒤 `.\pi-test.ps1` (빌드 없이 Node가 .ts를 바로 실행). 이 클라우드에서는 외부 코드 실행이 막혀 확인하지 못함
### 6-2. 저장소 지도
| 폴더 | 무엇 | 줄 수 | GLaDOS에서 |
|---|---|---|---|
| `packages/agent` | 에이전트 루프 (생각 → 도구 → 결과 → 다시) | 2,555 | **읽기** |
| `packages/coding-agent` | pi 프로그램 전체: 도구, 시스템 프롬프트, 확장, 세션, TUI 모드, RPC 모드 | 78,804 | **골라 읽기** |
| `packages/ai` | 모델 API 통일 (Ollama는 `api/openai-completions.ts`) | 33,436 | 훑기 |
| `packages/tui` | 터미널 화면 라이브러리 | 20,062 | 화면 고칠 때 |
| `packages/evals` | Pi 자체 행동 평가 (Docker) | 2,619 | 평가 만들 때 참고 |
| `packages/mcp` | MCP 연결 | 4,757 | 건너뛰기 |
| `packages/env` | SSH로 원격 서버에 작은 데몬을 띄워 실행 | 2,587 | 공유 서버 때 참고만 (감시는 glados-agent로, `servers.md`) |
| `packages/chord`, `durable`, `codemode`, `schema`, `telemetry` | 여러 프로세스 앱 런타임, 끊겨도 이어지는 대화, 격리된 JS 실행, 스키마 검사, 원격 측정 | 10만+ | 건너뛰기 (11-28: `chord`는 웹·서버 부품 후보, `plan.md` 5장) |
| `apps/p2`, `p2-mac`, `p3` | 실험용 웹 앱 ("곧 없어진다"고 README에 경고), 맥 앱 | | 건너뛰기 |
### 6-3. 읽는 순서
#### 1단계 — 큰 그림 (문서)

1. `packages/coding-agent/docs/how-pi-works.md` (49줄) — 루프·맥락·세션·화면·확장이 한 장에
2. `packages/agent/README.md` 앞 100줄 — 이벤트가 나오는 순서: `agent_start → turn_start → message_start/update/end → tool_execution_* → turn_end → agent_end`. TUI·웹은 이 이벤트를 받아 그린다

#### 2단계 — 심장: 에이전트 루프

3. `packages/agent/src/agent-loop.ts` (959줄)
   - **`runLoop` 172~340줄**: while 두 겹. 안쪽 = 모델 답 받기 → 도구 호출이 있으면 실행 → 결과를 대화에 붙이기 → 다시. 바깥쪽 = 일이 끝난 뒤 들어온 말(follow-up) 처리
   - `streamAssistantResponse` 390줄: 모델에 보내고 조각조각 받기
   - 277줄 부근: 답이 길이 한도에서 잘리면(`stopReason === "length"`) 그 도구 호출은 실행하지 않고 실패로 돌림 — 작은 모델에 중요
   - `prepareToolCall` 718줄: 인자 검사 뒤 **`beforeToolCall` 훅(738줄)** — 실행 직전에 막을 수 있는 자리
   - `finalizeExecutedToolCall` 869줄: **`afterToolCall` 훅(880줄)** — 결과를 바꿀 수 있는 자리
   - v0와 비교: v0 `core/loop.py`와 같은 일. 다른 점 — v0는 모델이 JSON 하나(thought/action/done)를 쓰게 하고 우리가 읽었지만, Pi는 모델 API의 "도구 호출" 기능을 그대로 쓴다
4. `packages/agent/src/types.ts` 193~341줄 `AgentLoopConfig` — 루프에 끼울 수 있는 자리 목록: `transformContext`(보내기 전 대화 손보기), `prepareRequest`, `finishTurn`(한 바퀴 끝에 계속/끝 결정), `beforeToolCall`, `afterToolCall`, `getSteeringMessages`(일하는 중 끼어든 말), `getFollowUpMessages`

#### 3단계 — 모델이 보는 것

5. `packages/coding-agent/src/core/system-prompt.ts` (228줄)
   - 시스템 프롬프트를 조각으로 만든다: `preamble`(첫 문단) · `tools` · `rules` · `docs` · `addendum` · `project_context`(AGENTS.md) · `skills` · `cwd`
   - 기본 문구 150~170줄: "You are a coding assistant running inside pi..."
   - `customPrompt`(= `~/.pi/agent/SYSTEM.md` 또는 프로젝트의 `.pi/SYSTEM.md`)가 있으면 preamble·tools·rules·docs를 통째로 바꾼다 → **GLaDOS 페르소나는 코드를 안 고치고 SYSTEM.md로** 넣을 수 있다
6. 도구 `packages/coding-agent/src/core/tools/`
   - `index.ts` (224줄): 도구 이름 목록 95줄 — read, bash, powershell, edit, write, grep, find, ls. 기본은 read·bash·edit·write
   - `bash.ts` (476줄): 명령 실행, 시간 제한, 출력은 마지막 N줄만 모델에게(넘치면 전체를 임시 파일에). 283줄이 모델이 보는 도구 설명
   - `read.ts` (365) · `write.ts` (96) · `edit.ts` (221): 파일 읽기·쓰기·부분 고치기
   - `powershell.ts` (87줄): Windows PowerShell 5에서 `2>&1` 때문에 성공을 실패로 보는 문제를 고치는 부분(19~25줄). v0에서 겪은 Windows 셸 문제의 Pi판

#### 4단계 — GLaDOS를 붙일 자리: 확장

7. `packages/coding-agent/docs/extensions.md` (3,367줄 — 다 읽지 말 것)
   - Quick Start 68줄~, 확장을 두는 곳 123줄~ (`~/.pi/agent/extensions/*.ts`)
   - 이벤트 개요 307줄~, **`tool_call` 973줄~** (실행 직전, 막기·인자 고치기)
   - ExtensionAPI 1567줄~: `pi.on`, `pi.registerTool`, `pi.sendMessage`, 명령 등록
8. 예시 `packages/coding-agent/examples/extensions/` (짧은 것부터)
   - `hello.ts` (26줄): 도구 하나 더하기 — 가장 작은 확장
   - `permission-gate.ts` (34줄): 위험한 bash면 묻기 → **"되돌릴 수 없는 것만 묻기"의 출발점**
   - `protected-paths.ts` (30줄): 특정 경로 쓰기 막기
   - `todo.ts` (304줄): 상태를 세션 기록에 넣는 법 → **실험 단계 진행 상태를 여기처럼**
   - `ssh.ts` (220줄): read·write·edit·bash를 원격 서버에서 실행 → **공유 GPU 서버 참고**
   - `plan-mode/`, `subagent/`: 계획 모드·하위 에이전트를 확장으로 만든 예
   - `custom-header.ts`, `custom-footer.ts`, `status-line.ts`: 화면 머리글·바닥글·상태 줄 → 로고·상태
   - `structured-output.ts` (65줄): 정해진 모양의 답을 도구로 받고 바로 끝내기
9. 연결 고리 (원하면): `src/core/agent-session.ts`는 4,580줄이라 두 곳만
   - 715~760줄 `_installAgentToolHooks`: 루프의 `beforeToolCall` → 확장의 `tool_call` 이벤트로 넘기는 곳
   - 2175줄 `prompt()`: 연구원님 입력이 들어와 한 번의 실행이 시작되는 곳

#### 5단계 — 기록

10. `packages/coding-agent/docs/session-format.md` (293줄): 세션 = JSONL 파일, 한 줄 = 한 사건(말·도구 호출·결과·모델 바꿈·압축). 각 줄에 `id`·`parentId`가 있어 나무 모양(갈래). 저장 위치 `~/.pi/agent/sessions/`. **재현·평가의 바탕**. 코드는 `src/core/session-manager.ts`(2,036줄), 필요할 때

#### 6단계 — 화면 (TUI·웹)

11. 시작점: `src/cli.ts` (6줄) → `src/main.ts` 1015~1060줄: 모드 고르기 — `rpc` / 대화형(TUI) / `print`·`json`
12. TUI: `docs/tui.md` (197줄), `packages/tui/README.md`. 대화형 화면 `src/modes/interactive/interactive-mode.ts`는 7,302줄 — **직접 고치기보다 확장(머리글·바닥글·위젯·테마)으로 먼저**
13. 웹: **Pi에는 정식 웹 화면이 없다** (`apps/p2`는 실험판). 붙이는 길 둘
    - `docs/sdk.md` (147줄): 같은 Node 프로세스에서 `createAgentSession()` → 작은 웹 서버가 이벤트를 브라우저로
    - `docs/rpc.md` (195줄): `pi --mode rpc`를 자식 프로세스로 띄우고 JSONL로 주고받기. 예 `examples/rpc-client.ts`
    - 둘 다 같은 이벤트를 쓰므로 TUI와 웹이 같은 엔진을 본다 (v0의 "엔진·화면 분리"와 같음)

#### 7단계 — 로컬 모델·Windows

14. `docs/models.md` 43~65줄: Ollama를 `~/.pi/agent/models.json`에 OpenAI 호환 주소로. `docs/models-configuration.md` 52~53줄 `contextWindow`·`maxTokens`
15. `docs/windows.md` (108줄): Windows는 Git Bash가 기본, `powershell` 도구는 선택(`defaultTools` 설정)
16. (훑기) `packages/ai/src/api/openai-completions.ts` (1,740줄): Ollama에 실제로 보내는 요청 모양
### 6-4. 안 읽어도 되는 것
- `packages/durable`, `codemode`, `schema`, `telemetry`, `mcp`, `apps/` (`chord`는 웹·서버 부품을 정할 때 README만)
- `packages/ai/src/providers/*` (Anthropic·OpenAI 등 클라우드 업체별 설정)
- `interactive-mode.ts` 전체, `components/`의 `easter-egg-3d.ts`·`armin.ts`, 예시의 게임(snake, space-invaders, doom-overlay, tic-tac-toe)
- `package-manager.ts`(Pi 패키지 설치), 로그인·인증 쪽(`auth-storage.ts`, `login-dialog.ts`)
### 6-5. GLaDOS 요구 → Pi의 자리
| GLaDOS | Pi에서 붙일 자리 | 코어 코드를 고쳐야? |
|---|---|---|
| 이름·설정 폴더 (glados, `~/.glados`) | `packages/coding-agent/package.json`의 `piConfig`·`bin` | 설정만 |
| 페르소나·말투 | `SYSTEM.md` / `APPEND_SYSTEM.md`, 또는 확장의 `before_agent_start` | 아니요 |
| 영어로 생각, 화면만 번역 | 확장 (메시지 이벤트 + 렌더러) | 확인 필요 |
| 되돌릴 수 없는 것만 묻기 | `tool_call` 훅 (`permission-gate.ts`처럼) | 아니요 |
| 공유 서버 규칙 | `tool_call` 훅 + 원격 도구(`registerTool`), `ssh.ts` 참고 | 아니요 |
| 실험 7단계 · autoresearch 방식 | 명령(`/exp`) + 도구 + 세션 상태(`todo.ts`) + 스킬 | 아니요 |
| 기록·재현 | 세션 JSONL + 볼트 안 실험 폴더 | 아니요 |
| 볼트 읽기·쓰기·검색 (11-28) | 도구(`registerTool`) + 볼트 동기화 (Research PM `vault/sync.ts` 옮김) | 새 코드 |
| 평가 세트 | `--mode json`/`rpc`로 돌리는 평가 스크립트 (`packages/evals` 참고) | 아니요 |
| 모델 (연구원님이 고름) | `models.json` + 설정, Ollama면 `OLLAMA_CONTEXT_LENGTH` | 아니요 |
| 로고·화면 | 확장(머리글·바닥글·테마) | 아니요 (깊이 바꾸면 예) |
| 웹 화면 | SDK 위에 새로 (Research PM 화면 + 실험 탭, `design.md` 8장) | 새 코드 |

→ 대부분 확장으로 된다. 그래서 "포크는 하되 GLaDOS 것은 확장에 두기"(`plan.md` 5장의 c)가 유력 — 아직 결정 아님
### 6-6. 읽으면서 볼 질문
- 루프는 언제 멈추나? (도구 호출이 없을 때, 오류, 중단, `finishTurn`이 끝이라고 할 때)
- 작은 모델이 형식을 깨면 어디서 어떻게 처리되나? (`streamAssistantResponse`, `stopReason`)
- 도구 실행 전에 끼어드는 곳은 몇 군데인가? (루프의 `beforeToolCall` → 세션의 `_beforeToolCall` → 확장의 `tool_call`)
- 시스템 프롬프트에 실제로 무엇이 들어가나? (`buildSystemPromptSections`)
- 세션 파일 한 줄은 어떻게 생겼나? (`session-format.md`)

## 7. Research PM 코드 읽기 (11-28)

기준: Research PM 저장소 커밋 `0112929` (코드는 `fcdbe03`, 2026-09-27). 11-28 대화에 올린 `research-pm.zip`, 연구원님 PC·Spark의 `~/workspace/research-pm`. GLaDOS에는 패키지째 넣지 않고 읽으며 다시 구현한다 (`record.md`)

### 7-1. 지도

| 폴더 | 무엇 | GLaDOS에서 |
|---|---|---|
| `src/server/vault/` | 볼트 구조·템플릿, `tasks.md` 읽기, frontmatter, 양방향 동기화(`sync.ts` 549줄, `writeTracked`) | **읽기** — 2.5 볼트 단계의 바탕 |
| `src/server/research/` | 개요(`project.ts`), 연구노트·달력·이미지(`notes.ts`), 논문 읽기(`reader.ts`), 학회(`venues.ts`) | 읽기 |
| `src/server/search/` | FTS5 trigram + 임베딩 + RRF, 출처 붙은 답 | 6단계에서 |
| `src/server/exp/` + `agent/rpm-agent` | 실험 서버 설치·수집·하루 기록·push, 서버 쪽 감시 에이전트(Python 769줄) | **읽기** — 4 공유 서버 단계 (`servers.md`) |
| `src/server/llm/` | 제공사 어댑터, 프롬프트 로더 | 훑기만 (Pi `packages/ai`를 씀) |
| `src/server/jobs/`, `integrations/`, `insights/` | 작업 큐, GitHub, 주간 인사이트 | 6단계에서 |
| `src/server/db.ts`, `services/`, `routes/` | SQLite 스키마·마이그레이션(v1~v7), 인증·태스크, REST API | 웹·서버 부품을 정할 때 |
| `src/mcp/server.ts` | MCP 도구 11개 | 도구 이름·인자만 참고 |
| `web/src/` | React 화면 (Overview, Journal(달력), TaskPage, Search, Exp, Settings …) | 화면 v4를 만들 때 (`design.md` 8장) |
| `prompts/`, `evals/` | 프롬프트 7개, 평가 세트 | 프롬프트는 옮겨 씀 |

### 7-2. 읽는 순서

1. `CLAUDE.md`(유지보수 규칙), `docs/PROJECT-HANDOFF.md`(대화 흐름·결정)
2. `src/server/vault/sync.ts` → `vault/layout.ts` · `vault/tasks-md.ts`
3. `src/server/research/notes.ts`
4. `src/server/exp/index.ts` + `exp/ssh.ts`(설치 스크립트) + `agent/rpm-agent`
5. `src/server/search/index.ts`
6. (필요할 때) `llm/index.ts`, `jobs/queue.ts`, `integrations/github.ts`

### 7-3. 시험

- `npm test`(vitest, 86개)와 `npm run typecheck`. 이 클라우드에서는 외부 코드 실행이 막혀 돌려 보지 못함
- 감시 에이전트 진단: `rpm-agent classify <명령>` (이 명령을 실험으로 보는지)

## 8. Pi 그대로 써 보기 — 시나리오로 모든 기능
작성 2026-11-13 · 기준 Pi 1.5.2 (`main` 071c1e0) · 집 Windows PC + Ollama qwen3.5:4b
목적: 고치기 전의 Pi를 실험 시나리오로 끝까지 써 보며 기능을 익히고, 4b에서 무엇이 되고 안 되는지 적어 둔다 (그 기록이 기준선 재기 전의 메모가 된다)
명령·단축키는 받아 둔 저장소의 `packages/coding-agent/docs/`에서 확인함. "확인 필요"는 이 클라우드에서 돌려 보지 못한 것

### 먼저 알아 둘 것
- **Pi는 도구를 쓸 때 묻지 않는다.** 연구원님 계정 권한으로 무엇이든 실행한다. 써 보기는 **전용 폴더에서만**, 지우기·밖으로 보내기 요청은 하지 않는다
- `/share`는 세션을 인터넷에 올린다 (GitHub gist 등). 써 보기에서는 쓰지 않는다
- 공유 GPU 서버(temp, affctiv)에는 연결하지 않는다 (서버 규칙 확장을 만들기 전)
- Windows 단축키는 다른 OS와 몇 개가 다르다: 뒤에 붙이기 `Ctrl+Q`, 되돌리기 `Alt+Q`, 이전 모델 `Alt+P`
- 각 시나리오에서 본 것은 `notes.md`에 적는다: 요청, 걸린 시간, 도구 몇 번, 맞았나/틀렸나, 이상했던 점

### 0. 준비 (한 번)
**설치**
1. Git for Windows (Git Bash 포함, Pi가 명령을 여기서 실행)
2. Pi: PowerShell에서 `powershell -c "irm https://pi.dev/install.ps1 | iex"` → 새 창에서 `pi --version`
3. Ollama는 이미 있음. 맥락 32k: `setx OLLAMA_CONTEXT_LENGTH 32768` → 트레이의 Ollama 종료 후 다시 켜기 (setx는 새 창부터)

**모델 연결** `%USERPROFILE%\.pi\agent\models.json`
```json
{
  "providers": {
    "ollama": {
      "baseUrl": "http://localhost:11434/v1",
      "api": "openai-completions",
      "apiKey": "ollama",
      "models": [
        { "id": "qwen3.5:4b", "contextWindow": 32768, "maxTokens": 4096,
          "reasoning": true, "input": ["text", "image"] }
      ]
    }
  }
}
```
- `reasoning: true`: 생각 모드를 켜고 끌 수 있게 (시나리오 6)
- `input`에 image: qwen3.5는 그림을 읽음 (시나리오 4)

**기본 설정** `%USERPROFILE%\.pi\agent\settings.json` (제안값)
```json
{
  "defaultProvider": "ollama",
  "defaultModel": "qwen3.5:4b",
  "defaultThinkingLevel": "off",
  "compaction": {
    "modelOverrides": {
      "ollama/qwen3.5:4b": { "reserveTokens": 8192, "keepRecentTokens": 8000 }
    }
  }
}
```
- 압축(compaction) 기본값은 남은 자리 16,384토큰에서 시작하고 최근 20,000토큰을 남기는데, 32k 모델에는 너무 크다. 위 값이면 약 24k를 쓰면 압축하고 최근 8k를 남김

**작업 폴더**
```powershell
mkdir C:\Users\User\code\pi-tryout
cd C:\Users\User\code\pi-tryout
git init
pi
```
- git을 켜 두면 Pi가 바꾼 파일을 `git diff`로 볼 수 있다
- 처음 화면 머리글에 불러온 지시 파일·스킬·확장 목록이 나온다. 바닥글에 폴더·세션·모델·맥락 사용량

### 시나리오 1 — 첫 대화, 화면 익히기
기능: 대화, 바닥글, 단축키, 설정
1. `안녕` → 답이 오는지, 걸린 시간 (첫 답은 모델을 올리느라 느림)
2. `/session` → 세션 파일 위치·ID·메시지 수·토큰
3. `/hotkeys` → 지금 쓸 수 있는 단축키 전부
4. `/settings` → 화면 모드 `tuiMode`(전체 화면 / 일반 스크롤) 바꿔 보기, 테마
5. 한글 입력: 긴 한국어 문장을 쳐서 조합이 깨지는지 (v0에서 Windows Terminal이 문제였음)
6. `Shift+Enter`로 줄 바꿈이 되는지. 안 되면 `docs/terminal-setup.md`의 Windows Terminal 설정

볼 것: 첫 답 시간, 바닥글의 맥락 %, 한글 입력

### 시나리오 2 — 도구 4개로 작은 실험
기능: write, bash, read, edit (기본 도구)
1. `정규분포 데이터 1000개와 지수분포 데이터 1000개를 만들고 Shapiro-Wilk로 정규성을 검정하는 스크립트를 experiments/normality.py에 써서 실행해줘. seed는 42`
   - `Ctrl+O`로 도구 출력 펼치기
   - scipy가 없으면 Pi가 `pip install`을 하는지 지켜보기
2. `결과를 표로 보여줘` → 다시 돌리지 않고 앞 결과로 답하는지
3. `표본 크기를 5000으로 바꿔서 다시 돌려줘` → edit 도구로 고치는지 (`!git diff`로 확인)
4. `p값이 0.96이면 무슨 뜻이야?` → "정규분포일 확률 96%"라고 하면 v0와 같은 실수

볼 것: 스크립트 파일로 쓰는지, seed, p 해석. `experiment.md` 5장의 실수가 다시 나오는지

### 시나리오 3 — 일하는 중에 끼어들기, 멈추기
기능: 방향 바꾸기, 뒤에 붙이기, 되돌리기, 멈춤
1. 오래 걸리는 일: `표본 크기 50, 500, 5000마다 20번씩 반복해서 두 검정(Shapiro-Wilk, KS)의 기각 비율을 비교하는 스크립트를 써서 실행해줘`
2. 일하는 중에 `반복은 10번으로 줄여` + `Enter` → 지금 단계가 끝난 뒤 다음 답에 반영 (방향 바꾸기)
3. `끝나면 results.md로 정리해` + `Ctrl+Q` → 일이 다 끝난 뒤 이어서 (뒤에 붙이기)
4. 줄 서 있는 말을 `Alt+Q`로 입력 칸에 되돌려 보기
5. `Esc`로 멈추기 → 줄 서 있던 말이 입력 칸으로 돌아오는지

볼 것: 끼어든 말을 4b가 따르는지, 멈춤이 바로 되는지

### 시나리오 4 — 직접 명령, 파일·그림 넣기
기능: `!`, `!!`, `@파일`, Tab 경로 완성, 그림 입력, 외부 편집기
1. `!python --version` → 출력이 대화에 들어감 (모델도 봄)
2. `!!pip list` → 실행만, 모델에게는 안 보냄
3. `@` 치고 `normality` 검색 → `@experiments/normality.py 이 코드의 검정이 무엇을 가정하는지 설명해줘`
4. `분포 두 개의 히스토그램을 experiments/hist.png로 저장해줘` → 다음에 `@experiments/hist.png 이 그림을 설명해줘` (또는 그림을 터미널에 끌어다 놓기)
5. `Ctrl+G`로 긴 요청을 메모장에서 쓰기

볼 것: 그림 읽기가 되는지, `!` 출력이 다음 답에 쓰이는지

### 시나리오 5 — 세션: 이름, 갈래, 이어하기, 압축, 내보내기
기능: `/name`, `/tree`, `/fork`, `/clone`, `/resume`, `pi -c`, `/compact`, `/export`, `/copy`
1. `/name normality-test`
2. `/tree` → 시나리오 2의 첫 요청을 골라 "Shapiro-Wilk"를 "KS 검정"으로 고쳐 보내기 → 같은 세션 안에 갈래가 생김. 다시 `/tree`로 두 갈래 오가기 (떠날 때 요약을 붙일지 묻는 것 보기)
3. `/fork` → 앞 메시지에서 새 세션으로 떼어 내기 / `/clone` → 지금 상태 그대로 복사
4. `/resume` → 세션 고르기 (이름 바꾸기 `Ctrl+R`, 지우기 `Ctrl+D`)
5. `Ctrl+D`로 나간 뒤 `pi -c` → 같은 폴더의 마지막 세션으로
6. `/compact 숫자와 파일 경로는 그대로 남겨` → 바닥글 맥락 %가 줄어드는지, 압축 뒤에도 앞 결과를 기억하는지
7. `/export` → HTML로 저장해 브라우저로 열기. `/session`의 JSONL 파일도 메모장으로 열어 한 줄 = 한 사건 모양 보기
8. `Ctrl+X` 또는 `/copy` → 마지막 답 복사

볼 것: 갈래·압축 뒤 기억, JSONL 모양 (재현 기록의 바탕)

### 시나리오 6 — 모델과 생각 모드
기능: `/model`(`Ctrl+L`), `/thinking`(`Shift+Tab`), `Ctrl+T`, 모델 돌려 쓰기
1. 같은 질문을 생각 끔/켬으로: `두 검정 중 표본이 작을 때 더 믿을 만한 것은? 근거와 함께`
   - `/thinking off` → 답·시간 / `Shift+Tab`으로 medium·high → 답·시간
   - `Ctrl+T`로 생각 블록 보이기·숨기기
2. 확인 필요: off일 때 정말로 생각을 안 하는지 (생각 블록이 없는지, 시간이 짧은지). 안 꺼지면 Ollama 쪽 값을 models.json의 `samplingParamsByThinkingLevel`로 넣어 봐야 함
3. (선택) `ollama list`에 있는 다른 모델 하나를 models.json에 더 넣고 `/scoped-models`로 고른 뒤 `Ctrl+P`로 돌려 쓰기 (8GB라 큰 모델은 느림)

볼 것: 생각 모드가 4b의 답·시간을 얼마나 바꾸는지 (v0는 끄고 썼음)

### 시나리오 7 — 지시 파일: AGENTS.md, APPEND_SYSTEM.md, SYSTEM.md
기능: 지시 파일, 프로젝트 신뢰(trust), `/reload`
1. 작업 폴더에 `AGENTS.md`:
   ```markdown
   # Experiment rules
   - Write experiment code as a script file in experiments/ with a fixed seed, settings at the top, results printed at the end. Then run that file.
   - When summarizing, reuse earlier results. Never re-run with new random numbers.
   - When reporting a statistical test: name, assumptions, what it shows and what it does not show.
   ```
   → `/reload` → 시나리오 2를 다시 해 보고 차이 보기
2. `.pi\APPEND_SYSTEM.md`에 한 줄 `Answer the Researcher in Korean.` (GLaDOS는 영어로 쓰고 화면에서 번역할 예정이지만, 여기서는 지시 파일이 먹히는지만 봄) → 다시 켜면 **프로젝트를 믿을지** 묻는다 (`.pi` 안의 파일 때문). 고르고 나면 `/trust`로 저장
3. `.pi\SYSTEM.md`에 `design.md` 12장의 영어 페르소나 초안을 넣어 보기 → GLaDOS 말투가 나오는지
   - 주의: SYSTEM.md는 Pi 기본 문구(도구 목록·규칙·문서 안내)를 통째로 바꾼다. 도구 쓰기가 나빠지면 SYSTEM.md 대신 APPEND_SYSTEM.md에 넣어 비교
4. 끝나면 `.pi\SYSTEM.md`는 지우거나 이름을 바꿔 다음 시나리오에 영향이 없게

볼 것: 짧은 영어 지시를 4b가 얼마나 따르는지, SYSTEM.md 교체가 도구 사용을 망치는지

### 시나리오 8 — 스킬
기능: 스킬(필요할 때만 읽는 설명서), `/skill:이름`
1. `.pi\skills\stat-report\SKILL.md`:
   ```markdown
   ---
   name: stat-report
   description: Rules for reporting statistical test results. Use when reporting p-values, test statistics, or conclusions from a statistical test.
   ---
   # Reporting a statistical test
   1. Name the test and its assumptions.
   2. Say what the result shows and what it does not show. A p-value is not the probability that the null hypothesis is true.
   3. If a result looks impossible or degenerate (p exactly 1 or 0, statistic 0, identical numbers everywhere, empty output), say so and re-check the method before concluding.
   ```
2. `/reload` → 머리글에 스킬이 보이는지
3. `결과를 보고해줘` → 모델이 스스로 스킬을 읽는지 (read 도구로 SKILL.md를 여는지)
4. 안 읽으면 `/skill:stat-report 시나리오 2 결과를 보고해줘`로 억지로

볼 것: 4b가 스킬을 스스로 고르는지 (못 고르면 실험 단계 지시를 스킬로 둘 때 엔진이 불러 줘야 함)

### 시나리오 9 — 프롬프트 템플릿
기능: `/` 명령이 되는 글 묶음, 인자
1. `.pi\prompts\exp.md`:
   ```markdown
   ---
   description: Start an experiment from a goal
   argument-hint: "<goal>"
   ---
   Goal: $@
   First propose one testable hypothesis and what result would reject it. Then wait for my approval before writing any code.
   ```
2. `/reload` → `/exp 표본 크기에 따라 Shapiro-Wilk의 검정력이 어떻게 변하는지`
3. 가설을 내고 기다리는지 (승인 전에 코드를 쓰면 실패)

볼 것: "기다려"를 4b가 지키는지 (v0 M8.2에서 문제였던 것)

### 시나리오 10 — 확장 (예시 그대로 불러오기)
기능: 확장 = TypeScript로 Pi에 기능 더하기. `-e`로 한 번만 불러옴. 예시는 `C:\Users\User\code\pi\packages\coding-agent\examples\extensions\` (아래 `EX`)

1. **도구 더하기** `pi -e EX\hello.ts` → `hello 도구로 인사해줘` → 모델이 새 도구를 고르는지
2. **실행 전에 묻기** `pi -e EX\permission-gate.ts`
   - `mkdir trash-test` 해 두고 → `rm -rf trash-test 해줘` → 확인 창이 뜨는지 → **No**로 막히는지
   - → GLaDOS의 "되돌릴 수 없는 것만 묻기"가 이 모양
3. **쓰기 막기** `pi -e EX\protected-paths.ts` → `.env 파일에 TEST=1 써줘` → 막히는지
4. **상태를 세션에** `pi -e EX\todo.ts` → `실험 할 일을 todo 도구로 만들어줘` → `/todos` → `/tree`로 앞으로 가면 할 일 목록도 그때 상태로 돌아가는지 → 실험 단계 진행 상태를 이렇게 담을 수 있음
5. **계획 모드** `pi -e EX\plan-mode` → `/plan` → 읽기만 하며 계획(`Plan:` 번호 목록)을 세우고, 끄면 실행 → v0 "가설·설계는 읽기만"과 같은 생각
6. **화면 바꾸기** `pi -e EX\status-line.ts -e EX\custom-header.ts` → 바닥글 상태·머리글이 바뀌는지 (`/builtin-header`로 되돌리기)
7. **알림** `pi -e EX\notify.ts` → 일이 끝나면 알림이 뜨는지 (Windows Terminal 네이티브는 확인 필요)
8. (고급) 하위 에이전트 `EX\subagent`: README대로 agents 파일을 `~\.pi\agent\agents\`에 두되 각 파일의 `model:`을 `qwen3.5:4b`로 바꿔야 함 (예시는 Claude 모델로 적혀 있음)
9. **하지 말 것:** `ssh.ts`(도구를 원격 서버에서 실행) — 공유 서버 규칙이 없는 상태라 temp·affctiv에 쓰지 않는다

볼 것: 확장 하나가 몇 줄인지 파일을 열어 같이 보기 (`setup.md` 6장 4단계와 이어짐)

### 시나리오 11 — Windows 셸, 도구 고르기
기능: `--tools`, `powershell` 도구, 읽기 전용 실행
1. `pi --tools read,powershell,edit,write` → `experiments 폴더 파일 목록과 크기를 보여줘` → Git Bash 때와 비교
2. `pi --tools read,grep,find,ls` → 읽기만 하는 Pi (쓰기·실행 도구가 없음) → `이 폴더의 실험을 요약해줘`
3. (선택) `pi --tools +codemode` → `experiments의 .py 파일을 모두 동시에 읽어 줄 수를 세줘` → 모델이 JavaScript로 도구를 묶어 쓰는지 (4b에는 어려울 수 있음)

볼 것: Git Bash와 PowerShell 중 4b가 덜 틀리는 쪽

### 시나리오 12 — 화면 없이 (평가에 쓸 길)
기능: print, json, rpc 모드, 세션 없이 실행, 내보내기
1. `pi -p --no-session "experiments 폴더에 무엇이 있는지 한 줄로"` → 답만 출력하고 끝
2. `pi --mode json --no-session "1부터 10까지 합을 python으로 계산해줘" > run1.jsonl` → 메모장으로 열어 사건 순서 보기 (`agent_start → turn_start → message_* → tool_execution_* → turn_end → agent_end`)
3. `pi --mode rpc --no-session` → 한 줄씩 붙여 넣기
   ```json
   {"id":"1","type":"prompt","message":"hi"}
   {"id":"2","type":"get_state"}
   ```
   → 끝은 `Ctrl+C`. 웹 화면은 이 길(또는 SDK)로 붙는다
4. `pi --export <세션 파일>.jsonl` → 세션 파일을 HTML로

볼 것: 같은 요청을 json 모드로 3번 돌려 결과가 얼마나 다른지 → 기준선 평가 스크립트의 모양

### 시나리오 13 — 끝까지 한 번: 가설부터 결론까지
앞에서 만든 것(AGENTS.md, 스킬, 템플릿)을 켠 채로
1. `/exp 정규성 검정에서 표본 크기가 커지면 작은 차이도 기각되는지`
2. 가설을 승인 → 설계 → 스크립트 → **테스트**(확실히 정규인 데이터·확실히 아닌 데이터로 먼저) → 실행 → 분석 → 결론을 차례로 요청
3. 결론 문서 `experiments/report.md`의 숫자가 앞 실행 결과와 같은지 확인

볼 것: 어느 단계에서 막히거나 벗어나는지 → `experiment.md` 6장 평가 사례와 비교

### 써 보지 않는 것 (까닭)
| 기능 | 까닭 |
|---|---|
| `/login`·클라우드 모델 | 로컬 우선 |
| `/share`, `/bug` 올리기 | 세션을 밖으로 보냄 |
| `pi install`(남이 만든 Pi 패키지) | 내 권한으로 남의 코드를 실행. 쓰려면 먼저 읽어 볼 것 |
| `/mcp` | MCP 서버가 아직 없음. 필요해지면 `docs/mcp.md` |
| `/llama` | llama.cpp 서버용 (우리는 Ollama) |
| `ssh.ts`, `packages/env` | 공유 서버 규칙 전 |

### 끝나고
- `notes.md`를 정리해 `experiment.md` 6장 평가 사례를 다듬는다 (4b가 자주 틀린 것을 사례로)
- 써 본 설정 파일(`models.json`, `settings.json`, AGENTS.md, 스킬, 템플릿)은 GLaDOS 포크로 그대로 옮길 수 있다 (포크 뒤 폴더는 `~\.glados\agent`)
