# GLaDOS — 여기서 시작

갱신 2026-11-28 · 새 채팅은 이 파일 → `plan.md` 순서로 읽는다

**한 줄:** 연구원님 컴퓨터(Windows·맥·리눅스)에서 도는 **실험 전문 하네스**. Pi(earendil-works/pi, MIT)를 포크해 GLaDOS로 고치고 GitHub에 공개한다. 이 컴퓨터의 모든 권한을 쓰고, 되돌릴 수 없는 것만 묻는다. 연구 기록은 Obsidian 볼트(Research PM에서 합침). 화면은 TUI + 웹, 모델은 연구원님이 고름 (지금은 집 Windows qwen3.5:4b·32k)

## 지금 상태 (2026-11-28)

- 기반을 **Pi**로 정함 (18개 하네스 + OpenJarvis 비교 뒤). 코드 받아 구조 파악함 (v1.5.2, 커밋 4699b5b)
- 연구원님이 Pi 코드를 읽는 중 (`setup.md` 6장)
- 직접 만든 v0~M9 엔진(`C:\Users\User\code\glados`)은 멈춤. 가져가는 것은 철학·교훈·자료뿐
- 11-16: GLaDOS는 Pi 위의 **연구 특화 에이전트**로 계속 가기로 다시 확인. 연구원님의 다른 에이전트 연구(선호·관계·증거 해석)는 별도 프로젝트로 (`plan.md` 9장에 아이디어 보관)
- 11-28: Cocoa 논문에서 계획 방식 5개(1·2·3·4·7)를 채택 (`experiment.md` 8장)
- 11-28: **Research PM을 GLaDOS에 합치기로 함.** 패키지째 넣지 않고 GLaDOS 안에서 기능을 다시 구현. 모델은 연구원님이 고름(Spark gpt-oss는 없음), 감시 에이전트 상주 허용, 매일 자동 push는 설정 = 허락 (`record.md`)
- 11-28: **화면 v4 — 프로젝트 중심** (왼쪽 메뉴 오늘 · 검색 · 프로젝트 · 설정, 프로젝트 탭 개요 · 연구노트 · 실험 · 할 일, 입력창 하나, 어두운 화면만, `design.md` 8장). 프로젝트 문서 11개를 기능별 8개로 합침
- 11-28: **고치는 방식 = Pi 포크 + `packages/glados`** (`plan.md` 4장 11번). 연구원님 PC WSL `~/workspace/code/GLaDOS`에 저장소·문서·초기 코드를 만드는 스크립트(`glados-bootstrap.sh`)를 전달. 이후 개발은 Claude Code로, 저장소의 `CLAUDE.md`부터 읽음
- 아직 정할 것: 웹·서버 부품(Research PM의 Hono+React vs Pi chord), Research PM을 합치며 생긴 것 3개 (`plan.md` 5장)

## 다음 할 일

1. Pi 코드 읽기 (`setup.md` 6장 순서) + 그대로 써 보기 (`setup.md` 8장, 본 것은 `notes.md`에) + Research PM 코드 읽기 (`setup.md` 7장)
2. 기준선: 집 PC에서 고치지 않은 Pi + qwen3.5:4b로 실험 평가 사례(`experiment.md` 6장)를 사례마다 3번
3. 저장소 만들기: WSL에서 `bash glados-bootstrap.sh ~/workspace/code/GLaDOS` → `npm install` → `./pi-test.sh -e packages/glados`로 확인 → `npm run check` → 첫 커밋 (여기부터 Claude Code)
4. 첫 확장: 권한(되돌릴 수 없는 것만 묻기, 첫 판 있음) → 페르소나·영어 속말·번역 → 볼트 → 실험 단계 → 공유 서버(감시 에이전트·규칙) → 웹 (`plan.md` 6장)
5. 저장소의 `CLAUDE.md`(작업 규칙·꼭 지킬 것·다음 순서)와 `docs/`(아래 8개 문서)가 Claude Code의 출발점. 문서를 바꾸면 이 프로젝트에도 반영

## 문서 지도 (8개)

| 문서 | 내용 |
|---|---|
| `README.md` | 여기. 지금 상태, 다음 할 일, 문서 지도, 대화 방식 |
| `plan.md` | 무엇을·왜, 철학, 정한 것(1~10), 아직 정할 것, 단계(0~6), 공개 체크리스트, 버린 것, 따로 할 관계 에이전트 연구 |
| `experiment.md` | 실험: 7단계·단계 조건, AUTO/PILOT, autoresearch 방식, 기록·재현(볼트 안 실험 폴더), 통계 보고, 평가 사례, Cocoa 계획 방식(plan.md·맡는 사람·계획 승인·노트북식 실행·출력 모양) |
| `record.md` | 연구 기록 (Research PM에서): 볼트·할 일·연구노트 달력·검색·논문 자동 읽기·학회 일정·인사이트·GitHub, GLaDOS 안의 자리, 부딪히는 것과 정리 |
| `servers.md` | 공유 GPU 서버(temp, affctiv) 규칙, 감시 에이전트(rpm-agent → glados-agent), v0 원격 실행·감시 |
| `design.md` | 브랜드(로고·색·서체·컴포넌트), 웹 화면 v4, TUI, 웹 보안, 말투(SYSTEM.md 영어 초안 포함), 음성 |
| `setup.md` | 장비·모델·OS·Ollama 설정, Pi 코드 읽기, Research PM 코드 읽기, Pi 그대로 써 보기(시나리오 13개) |
| `lessons.md` | 배운 것: v0~M9(작은 모델, 고치는 방식, 맥락, 안전, 실험, Windows, TUI, 개발 방식) + Research PM |
| 화면 v4 시안 | https://claude.ai/artifact/48JDUTCRCUA1gvwWAeBfMg (웹 화면 8개 + TUI·시작 전 허락·화면 규칙) |
| 디자인 캔버스 v1 | https://claude.ai/artifact/3LXwDLw4EC5kCD9rwgcPU1 ("Final · v1.0", 로고·색·서체 원본) |

### 합치고 지운 문서 (11-28)

| 옛 문서 | 지금 |
|---|---|
| `research-pm.md` | `record.md` (배운 것은 `lessons.md` 9장, 코드 읽기는 `setup.md` 7장) |
| `shared-servers.md` | `servers.md` |
| `brand-identity.md`, `voice-guide.md` | `design.md` |
| `environment.md` | `setup.md` 1~5장 (화면·음성은 `design.md` 10·13장) |
| `pi-code-guide.md`, `pi-tryout.md` | `setup.md` 6장, 8장 |

### 그 전에 지운 문서

- 하네스 조사·비교(`harness-survey.md`)와 기초 용어(`glossary.md`)는 11-13 연구원님이 지움. Pi를 고른 까닭은 `plan.md` 4장에 한 줄로 남김
- v0~M9 문서 8개(handoff, m9-design, integration-decisions, v0-brief, kickoff-plan, engine-design, tasks-10, hardware-notes)는 **11-13 연구원님 결정으로 지움.** 남길 것은 옮김: 교훈 → `lessons.md`, 7단계·단계 조건·평가 사례 → `experiment.md`, 서버 → `servers.md`, 장비 → `setup.md`, 화면·음성 → `design.md`
- 예전 문서에 나오는 `fork-plan.md`는 지금 `plan.md`
- v0 코드와 기록은 연구원님 PC에 남아 있음: `C:\Users\User\code\glados`(git 기록), `C:\Users\User\code\.glados`(설정·평가 결과·커밋 메시지 `push-message-*.txt`)
- v0 시절 artifact (지우지 않음): 설계서 v0.3 https://claude.ai/artifact/S9pXwtJ4ajTqWctPMJsRNp · 레퍼런스 적용안 https://claude.ai/artifact/57ddHYGVeu1snbwFCP7Cxm · 맡길 일 10개 https://claude.ai/artifact/WtrzvEEZUSzZkeFDu4Bv9d · GLaDOS 서버 시험 목록 https://claude.ai/artifact/KcrrZsM1dNjFCVXT5S8BsL

## 대화 방식 (연구원님과)

- 한국어, 짧고 쉬운 말. 비유 없이 일반적인 단어로, 전문 용어는 영어 원문 그대로
- 모바일로 볼 때가 많음 → 중요한 건 채팅에도 요약
- 정할 것은 물어보고 진행. 추천이 있으면 하나 먼저
- 짧은 답("ㄱㄱ", "ㅇㅇ")은 계속 진행하라는 뜻
- 연구원님이 직접 코드를 읽고 고칠 수 있게 (새 프로젝트 방침): 바꾼 곳은 파일·줄 단위로 알려 줌
- 땜질 금지: 실수마다 규칙 한 줄 붙이지 말고 평가로 재고 구조로 고친다
- README와 커밋 메시지는 영어, 프로젝트 문서·화면 글은 한국어
- 연구원님 PC 연결: 이 클라우드 대화는 PC에 파일 읽기·쓰기만 되고 명령은 못 돌릴 때가 많음 → 설치·실행·커밋은 연구원님이
