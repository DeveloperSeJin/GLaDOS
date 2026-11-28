# 연구 기록: 볼트 · 할 일 · 연구노트 · 검색 · 논문 · 학회 · 인사이트

갱신 2026-11-28 (옛 `research-pm.md`) · Research PM(연구원님이 9월에 만든 1인용 연구 관리 웹앱)을 GLaDOS에 합치는 결정, 가져올 기능, GLaDOS 안의 자리. 감시 에이전트·공유 서버는 `servers.md`, 화면은 `design.md` 8장, 코드 읽기는 `setup.md` 7장, 배운 것은 `lessons.md` 9장
원본: Research PM 저장소 커밋 `0112929`(코드 기준 `fcdbe03`, 2026-09-27) + 인수인계 문서(11-23). 11-28 대화에 올린 `research-pm.zip`. TypeScript 약 1만 줄(Node 22, Hono, React 19, `node:sqlite`) + 실험 서버 에이전트 `agent/rpm-agent`(Python 표준 라이브러리, 769줄), 시험 86개

## 1. 결정 (11-28, 연구원님)
1. **GLaDOS 저장소 하나로 합친다.** Research PM 코드를 패키지째 넣지 않고, **GLaDOS 구조 안에서 기능을 다시 구현**한다. Research PM 코드는 읽고 옮겨 쓰는 참고 자료
2. **모델은 연구원님이 고른다** (설정). Spark의 gpt-oss 모델은 이제 없음. GLaDOS는 특정 모델을 전제하지 않는다
3. **실험 서버 감시 에이전트(rpm-agent 방식) 유지.** 공유 서버에도 감시 프로그램을 상주시킨다. 11-11 "서버에 상주 프로그램을 두지 않는다"를 바꿈 (`servers.md`)
4. **매일 자동 push는 설정에서 켜면 미리 받은 허락으로 본다.** 켜져 있다는 것을 화면에 늘 보여 준다. 그 밖의 push는 계속 매번 묻는다

## 2. Research PM이 하던 것 (다시 만들 요구)
| 기능 | 핵심 동작 | 원본 코드 |
|---|---|---|
| 볼트 = 원본 | Obsidian 볼트(마크다운 폴더)가 원본, DB는 캐시. 모든 변경에 출처(origin)를 붙여 온 곳으로 되돌려 쓰지 않음, 앱이 쓴 파일은 해시를 기록해 같은 내용이면 건너뜀, 3초마다 스캔, 웹 편집 중 바깥에서 바뀌면 덮어쓰지 않고 409 | `vault/sync.ts`(549줄, `writeTracked`), `vault/layout.ts` |
| 볼트 구조 | `00_Dashboard·Inbox·Guide·Calendar.md`, `10_Projects/<연구>/`(`_project.md` 속성 + 목표 — 목표는 여기에만, `tasks.md`, `calendar.md`, `log/`, `attachments/`, `experiments/`, `papers/`, `literature/`, `meetings/ notes/ drafts/`), `20_Reports/`, `30_Daily/`, `40_Venues/`, `90_Templates/`, `99_Archive/` | `vault/layout.ts` |
| 할 일 | `tasks.md`, Obsidian Tasks 형식 `- [/] EEG 전처리 #실험 ⏫ 📅 2026-10-01 🆔 rpm-12`. 상태 `[ ]` 할 일 · `[/]` 진행 · `[r]` 검토 · `[x]` 완료. 들여쓴 줄 = 설명. 할 일 페이지 = 설명 + 그 할 일로 쓴 연구노트 목록 | `vault/tasks-md.ts`, `services/tasks.ts` |
| 프로젝트 개요 | 속성, 목표(RQ·가설·기여), To-do 최대 7, key paper(PDF 배너), 다가오는 일정, 최근 연구노트. 나머지는 탭·설정으로 (정보는 지우지 않음) | `research/project.ts`, `web/pages/Overview.tsx` |
| 연구노트 달력 | `log/<YYYY-MM-DD> <할 일 제목>.md`(frontmatter `date`, `task`), 하루 여러 개. 달력 날짜를 누르면 그날 노트. 노트 수만큼 점이 진해짐(3단계). 일정 `- 2026-09-29 14:00 중간발표 #발표`, `- 매주 화 14:00 랩미팅 #랩미팅`, 기간 `A ~ B`, 반복 종료 `~until`, 종류별 색 링. 인라인 이미지 → `attachments/`, `![[파일.png]]`, 1초 자동 저장 + 충돌 감지 | `research/notes.ts`, `web/pages/Journal.tsx`, `components/MdEditor.tsx`(CodeMirror 6) |
| 검색·질문 | 마크다운·PDF를 잘라 색인. 키워드 = SQLite FTS5 trigram, 2글자 한국어는 LIKE, 조사를 떼서 검색어. 임베딩 검색과 RRF로 합침. 답은 찾은 자료만 근거로 `[n]` 출처, 누르면 노트·PDF 쪽이 열림 | `search/index.ts` |
| 논문 자동 읽기 | `pdftotext` → 모델이 읽고 문헌 노트의 **빈 칸만** 채움(한 줄 요약·문제·방법·결과·한계·인용할 문장·내 연구와의 관계), Obsidian callout, frontmatter `ai_read` | `research/reader.ts`, `prompts/read-paper.md` |
| 학회·저널 일정 | 기본 ICLR, AAAI, NeurIPS, ACII, TNSRE, JNE, TAFFC, JBHI. 공식 페이지를 읽어 **실제로 있는 날짜만** 반영 | `research/venues.ts`, `prompts/extract-deadlines.md` |
| 실험 서버 감시 · 하루 기록 · 스냅샷 push | 서버의 감시 에이전트(rpm-agent v2.0.0)가 내 실행을 모두 기록하고, 10분마다 가져와 매일 볼트에 `experiments/<날짜> 실험 기록.md`(빠른 모델 요약)를 쓰고 `auto/<브랜치>`에 스냅샷 push. 자세히는 `servers.md` 4장 | `agent/rpm-agent`, `exp/index.ts`, `exp/ssh.ts` |
| 코드·diff 보기 | 그날 커밋 목록, 커밋 diff, 실행 당시 커밋 안 된 변경 | `/exp/diff`, `/exp/patch`, `web/components/ExpDay.tsx` |
| 주간 인사이트 | 요일·시각을 정해 OpenAI Responses API + 웹 검색으로 실행(클라우드), 놓친 실행은 3일 안이면 따라잡음, "내 연구 목록 함께 보내기"면 `_project.md`의 연구 질문 참고. ChatGPT 결과 붙여넣기·`POST /api/insights`·iPhone 단축어 | `insights/index.ts` |
| 주간 리포트 | 프로젝트·태그 범위로 진행 요약 (AI 없으면 기본 형식) | `prompts/weekly-report.md` |
| GitHub | 2분마다 폴링. 이슈 ↔ 할 일, PR은 `RPM-123` 표기로 연결(열림 = 검토, 머지 = 완료). 선택적 웹훅 | `integrations/github.ts` |
| 문서에서 할 일 뽑기 | 노트에서 AI가 할 일 후보를 뽑음 | `prompts/extract-tasks.md`, `evals/extract-tasks.json` |
| MCP 서버 | 11개: `list_projects`, `my_tasks`, `project_tasks`, `create_task`, `update_task`, `add_note`, `weekly_report`, `latest_insights`, `save_insight`, `search_vault`, `ask_vault` | `src/mcp/server.ts` |
| 인증·접속 | `127.0.0.1:8787`에만, 밖에서는 Tailscale `serve`(funnel 금지). 첫 계정 뒤 가입 잠금, 로그인 시도 제한, 비밀번호 재설정 스크립트, `rpm_` API 토큰, 세션 쿠키(SameSite=Lax) | `app.ts`, `services/auth.ts` |
| LLM 계층 | 제공사 비종속(HTTP 직접, SDK 없음), 역할 3개(강한·빠른·임베딩), JSON 느슨하게 파싱, 프롬프트는 파일, 평가 세트 | `llm/index.ts`, `prompts/`, `evals/` |
| 작업 큐·배포 | DB 기반 작업 큐(재시도·지연·중복 제거·429 대응), 단일 인스턴스 전제. Docker(`network_mode: host`, 내 UID/GID), Syncthing으로 노트북 볼트 동기화, 백업 스크립트 | `jobs/queue.ts`, `scripts/` |

## 3. GLaDOS 안의 자리
| Research PM | GLaDOS에서 |
|---|---|
| 볼트 | **GLaDOS의 연구 기록 공간.** 실험 폴더는 볼트 안 `10_Projects/<연구>/experiments/EXP-NN_<이름>/`(`plan.md` 포함). `experiment.md` 4장의 `<작업 공간>/experiments/`를 이것으로 바꿈. Obsidian에서도 `plan.md`를 고칠 수 있게 됨 |
| 볼트 읽기·쓰기·검색, MCP 도구 11개 | GLaDOS 내장 도구로 (Pi 확장 `registerTool`): 볼트 검색·질문, 노트 쓰기, 할 일 읽기·고치기. 밖의 앱(Claude Desktop 등)이 볼트를 보게 하는 MCP 서버는 선택 |
| LLM 계층 | Pi `packages/ai`(제공사·모델 고르기가 이미 있음)를 씀. Research PM `llm/index.ts`는 옮기지 않음. 역할(주 모델·빠른 모델·임베딩)은 GLaDOS 설정. 임베딩을 Pi ai가 지원하는지 확인 필요 |
| 프롬프트 (`prompts/*.md` 7개) | GLaDOS 프롬프트 파일·스킬 (실험 단계 지시와 같은 방식) |
| rpm-agent | **glados-agent**로 이름·폴더를 바꿔 옮김 (Python 표준 라이브러리 그대로 — 서버에 Node가 없을 수 있음). GLaDOS가 띄운 실행(tmux `glados-<사용자>-EXP-NN`)과 연구원님이 직접 띄운 실행을 같은 기록으로 모음 → `experiment.md` 2장의 "직접 한 작업도 기록(나중)"이 여기서 해결 |
| 기록 가져오기·하루 기록·스냅샷 push | GLaDOS 백그라운드 일. 자동 push는 결정 4 |
| 웹 (React, 페이지: 홈 · 검색·질문 · 인사이트 · 프로젝트[개요 · 연구노트 · 보드 · 문서 · 설정] · 설정) | GLaDOS 웹 하나로 (화면 v4, `design.md` 8장). 왼쪽 메뉴 오늘 · 검색 · 프로젝트 · 설정, 프로젝트 탭 개요 · 연구노트 · 실험 · 할 일. 모양은 GLaDOS(어두운 화면만) |
| 서버 (Hono + `node:sqlite`) | GLaDOS 엔진과 웹 서버를 같은 Node 프로세스에 (Pi SDK). `plan.md` 5장의 "SDK vs RPC"는 SDK 쪽으로 기울어짐. 부품은 정할 것: Research PM의 Hono + React를 옮김 vs Pi의 `packages/chord`(HTTP·웹·TUI 화면, SQLite 저장소, jobs, owner 로그인 — 실험 단계 패키지) |
| 백그라운드 일 (볼트 스캔 3초, GitHub 2분, 실험 기록 10분, 하루 기록, 주간 인사이트) | GLaDOS가 켜져 있는 동안 돌고, 꺼진 동안 놓친 것은 다시 켜면 따라잡음 (v0 원칙과 같음). 항상 켜 둘 컴퓨터가 있으면 거기에 GLaDOS를 둠. 한 번에 한 프로세스만 돌게 잠금 |
| 접속 | 127.0.0.1 + 밖에서는 Tailscale `serve`. 가입 잠금 + GLaDOS 웹 보안(토큰 + Host·Origin 검사)을 더함 — 웹에서 명령을 실행하는 에이전트가 붙기 때문 |
| TUI | 볼트·할 일·실험 기록도 TUI에서 (대부분 말로: "오늘 실험 기록 보여줘") |

## 4. 부딪히는 것과 정리
| # | 부딪히는 것 | 정리 |
|---|---|---|
| 1 | 공유 서버 상주 프로그램 | 허용 (결정 3). 내 uid 프로세스만 보고, 다른 사람 프로세스는 기록하지 않음 |
| 2 | 자동 push vs "push는 매번 묻기" | 설정에서 켜면 허락 (결정 4) |
| 3 | 모델 전제 (GLaDOS 설계는 4b, Research PM은 120b) | 연구원님이 고름 (결정 2). 작은 모델에서도 돌게 짧은 계획·작은 프롬프트 설계는 유지 |
| 4 | 웹 보안: Research PM은 쿠키만 확인 | Host·Origin 검사 + 토큰 추가 |
| 5 | 진행 표시: `plan.md` `[~]` vs `tasks.md`·Obsidian Tasks `[/]` | `plan.md`도 `[/]`로 맞춤. `plan.md` 체크박스가 Obsidian Tasks 목록에 섞이는 문제는 정할 것 (Tasks 전역 필터, 또는 `plan.md` 단계를 체크박스가 아닌 형식으로) |
| 6 | 화면 모양: Notion풍 밝은/어두운 테마(파랑 #3b5bdb) vs GLaDOS 검정·코발트 | GLaDOS 모양, 어두운 화면만 (11-28 결정) |
| 7 | 공개 저장소 | Research PM 인수인계 문서와 git 기록에 Spark 주소(tailnet 이름)·사용자 이름이 있음. 다시 구현하므로 Research PM git 기록과 인수인계 문서는 GLaDOS 저장소에 넣지 않음. 비밀 파일(.env, 키, DB)은 원래 커밋되어 있지 않음 |
| 8 | 비밀 저장: Research PM은 API 키를 DB에 암호화 저장(`APP_SECRET`) | GLaDOS 원칙은 "키는 환경 변수에만". 웹에서 키를 넣는 기능을 둘지 정할 것 |
| 9 | 밖으로 나가는 것: 주간 인사이트(OpenAI 웹 검색), GitHub | 기본 꺼짐, 켜면 보낸 횟수를 화면에 셈 (GLaDOS 원칙) |
| 10 | 상태 이름: 할 일 `[r]` 검토 | GLaDOS 실험 단계에는 없음. 할 일에만 씀 |

## 5. 순서 · 코드 읽기 · 배운 것

- 단계는 `plan.md` 6장(0 읽기 → 2.5 볼트 → 3 실험 → 4 공유 서버 → 5 웹 → 6 검색·논문·학회·인사이트·GitHub)
- Research PM 코드 지도와 읽는 순서는 `setup.md` 7장
- Research PM에서 배운 것은 `lessons.md` 9장
