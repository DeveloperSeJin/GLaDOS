# GLaDOS 계획과 결정

갱신 2026-11-28 · 시작 안내는 `README.md`. 이 문서는 예전 `fork-plan.md`를 옮기고 정리한 것

## 1. 무엇을 만드나

- **GLaDOS = Grounded Logic and Desktop Orchestration System.** 연구원님 컴퓨터(Windows·맥·리눅스)에서 도는 **실험 전문 하네스**
- 목표를 받으면 가설을 세우고, 설계하고, 실행하고, **결과로만** 결론을 낸다
- 바탕: **Pi** (earendil-works/pi, MIT, TypeScript)를 포크해 GLaDOS로 이름을 바꾸고 고친다. GitHub에 공개, 판매하지 않음
- **11-28: Research PM을 합친다.** 연구원님이 9월에 만든 1인용 연구 관리 웹앱의 기능(Obsidian 볼트 = 연구 기록, 할 일, 연구노트 달력, 검색·질문, 논문 자동 읽기, 학회 일정, 실험 서버 감시·하루 기록)을 GLaDOS 안에서 다시 구현 (`record.md`)
- 화면: **TUI + 웹**. 모델: **연구원님이 고름** (지금 쓸 수 있는 것은 집 Windows qwen3.5:4b·32k)
- 태그라인: "Grounded in your machine."

## 2. 왜 다시 시작했나 (2026-11-13)

- 직접 만든 엔진 v0~M9(`C:\Users\User\code\glados`, Python, 시험 689개)는 M9 평가에서 qwen3.5:4b로 15개 중 7개 통과
- 직접 만든 루프에 구조를 계속 덧대기보다 다듬어진 하네스를 고치는 편이 낫다는 연구원님 판단
- 가져가는 것은 **철학·교훈·자료**뿐, 코드는 가져가지 않음
- 바뀐 철학 두 가지: **이 컴퓨터의 모든 권한을 쓴다**(v0의 "모든 호출은 정책 엔진을 거친다"를 내려놓음), **실험 전문**(파일 찾기·문서·웹 같은 범용 작업은 중심이 아님)

## 3. 철학

| 무엇 | 내용 |
|---|---|
| 정체 | 연구원님의 실험 담당. 가설·설계·실행·분석, 결론은 결과에서만 |
| 권한 | 이 컴퓨터의 모든 권한. **되돌릴 수 없는 것만 묻는다.** 설정에서 켠 반복 작업(매일 자동 push)은 미리 받은 허락으로 보고 화면에 늘 보여 줌 |
| 볼트가 원본 | 연구 기록(노트·할 일·실험 계획·결과)은 마크다운 파일(Obsidian 볼트)로 남기고, DB는 캐시. AI는 빈 칸만 채우고 연구원님 글을 덮어쓰지 않음. 핵심 기능은 AI 없이도 동작 (11-28, Research PM에서) |
| 모델 | 연구원님이 고름. 특정 모델·제공사에 묶이지 않음. 작은 로컬 모델에서도 돌게 짧은 계획·작은 프롬프트로 설계. 밖으로 나가는 것(클라우드 모델, 웹 검색어, 읽은 주소)은 세어서 보여 줌 |
| 비공개 | 127.0.0.1에만 열고, 밖에서는 Tailscale `serve`(tailnet 안)만. 가입은 첫 계정 뒤 잠금 |
| 기록·재현 | 모든 행동을 기록. 같은 실험을 다시 돌릴 수 있어야 함 |
| 모델은 틀린다 | 형식은 검증하고 정해진 횟수만 다시. 판단은 평가로 재 보고 구조로 고친다 (땜질 금지) |
| 엔진·화면 분리 | 엔진은 화면 없이도 돈다. TUI와 웹이 같은 엔진을 봄 (Pi의 SDK·RPC) |
| 말투 | 차갑게 공손, 사실·숫자 먼저, 건조한 위트는 영어 한 문장까지(맞을 때만), 호칭 "연구원님"/"Researcher", 모르면 모른다 (`design.md` 12장) |
| 대화 | 원하는 것을 모르면 짐작하지 말고 묻는다. 물었으면 기다린다. 오래 걸리면 중간에 돌아와 말한다 |
| 언어 | 모델은 전부 영어로 생각·작업·답하고, 화면에 낼 때만 연구원님의 언어로 번역 (한국어는 번역투여도 됨) |
| 실험 | 7단계(가설 → 설계 → 구현 → 테스트 → 실행 → 분석 → 결론), AUTO / PILOT (`experiment.md`) |
| 비밀 | 비밀번호·카드·키는 기억하지 않음. API 키는 환경 변수에만 |
| 브랜드 | 점자 리사주 로고, 코발트, Portal의 목소리·로고·그림·대사는 쓰지 않음 (`design.md`) |

## 4. 정한 것 (연구원님)

1. **기반: Pi** (v1.5.2, 커밋 4699b5b). 하네스 18개 + OpenJarvis를 비교한 뒤 고름. 까닭: 모델이 보는 지시문과 도구가 작아(1천 토큰 안팎) 4b·32k에 유리, 승인 없음이 기본이라 "모든 권한"과 맞음, 확장·훅으로 GLaDOS를 붙이기 쉬움, Windows 직접 지원, MIT, 활발함. 마지막 후보였던 mini-swe-agent(Python, 100줄)·goose(Rust, 레시피)는 8장. Open Interpreter는 2026년에 Rust 코딩 에이전트로 바뀌어 뺌
2. **권한: 되돌릴 수 없는 것만 묻는다** — 영구 삭제, 밖으로 보내기(git push·업로드·메일), 공유 서버에서 실행 시작. 나머지는 묻지 않음 (Pi의 `tool_call` 훅으로). 11-28: 실험 계획의 되돌릴 수 없는 일은 계획 승인 때 한 번에(`experiment.md` 8장), 매일 자동 push는 설정에서 켜면 허락(9번)
3. **공유 GPU 서버(temp, affctiv): v0 규칙 전부 유지, 코드로 막음** (`servers.md`). 11-28: 감시 에이전트 상주는 허용(9번)
4. **모델:** 11-13 "집 Windows qwen3.5:4b·32k로 시작" → **11-28: 연구원님이 고르는 것으로 바꿈.** GLaDOS는 특정 모델을 전제하지 않음 (`setup.md`)
5. **목표 환경: Windows·맥·리눅스, 화면은 TUI + 웹**
6. **진행 방식: 연구원님이 코드를 읽고 고칠 수 있게** — 먼저 Pi 코드를 읽고(`setup.md` 6장) 시작
7. 기본안 (다르면 연구원님이 말함)
   - 파일 색인·OCR·문서는 처음부터 안 넣음. 논문 찾기·웹 읽기만 나중에 확장으로 (11-28: 볼트 검색과 논문 PDF 읽기는 Research PM에서 들어옴)
   - 새 공개 저장소 `glados`, 지금 저장소는 `glados-v0`로 이름 바꿔 보관
8. **11-16 확인: GLaDOS는 Pi 위의 연구 특화 에이전트로 계속 간다.** "Pi 확장이라 재미없다"는 고민 끝에 연구원님이 정함. 연구원님이 따로 하고 싶은 에이전트 연구(선호·관계·증거 해석)는 GLaDOS와 섞지 않고 별도 프로젝트로 (9장)
9. **11-28: Research PM을 GLaDOS에 합친다** (`record.md`)
   - GLaDOS 저장소 하나로. Research PM 코드를 패키지째 넣지 않고 GLaDOS 구조 안에서 기능을 다시 구현
   - 모델은 연구원님이 고름 (4번). Spark의 gpt-oss 모델은 이제 없음
   - 실험 서버 감시 에이전트(rpm-agent → glados-agent) 유지, 공유 서버에도 상주 허용
   - 매일 자동 push는 설정에서 켜면 미리 받은 허락
10. **11-28: 화면은 프로젝트 중심, GLaDOS 모양(어두운 화면만)** — 왼쪽 메뉴 오늘 · 검색 · 프로젝트 · 설정, 프로젝트 탭 개요 · 연구노트 · 실험 · 할 일, 입력창은 모든 화면 아래 하나 (`design.md` 8장, 화면 v4). 같은 날 프로젝트 문서를 기능별 8개로 합침 (`README.md`)
11. **11-28: 고치는 방식 = Pi 포크 + `packages/glados`** (아래 5장의 c안). Pi `main` 071c1e0(1.5.2)에서 포크하고 원래 저장소는 `upstream` remote로 둠. 이름·설정 폴더는 `piConfig`(glados, `.glados`) + `bin`(glados). GLaDOS 코드는 `packages/glados`(Pi 확장 패키지)에서 시작하고, 확장으로 안 되는 코어(루프 등)만 Pi 코드를 직접 고치며 고친 곳을 기록. 저장소는 연구원님 PC의 WSL `~/workspace/code/GLaDOS`, 이후 개발은 Claude Code로 (`CLAUDE.md`). Research PM 코드는 저장소에 넣지 않음 (`record.md`·`servers.md`를 기준으로 구현). 같은 날 upstream `main` 356d346e4(1.7.0)를 merge (충돌 없음), Pi 코어는 아직 고친 곳 없음 (`packages/coding-agent/package.json`의 이름·`bin`만)

## 5. 아직 정할 것

- ~~고치는 방식~~ → 11-28 (c)로 정함 (4장 11번). 남은 확인: 설정 폴더 `~/.glados/agent`, 환경 변수 `GLADOS_CODING_AGENT_DIR`가 v0의 `.glados`와 겹치지 않는지
- **웹·서버 부품:** 엔진과 웹 서버를 같은 Node 프로세스에(SDK) 두는 쪽으로 기울어짐 (Research PM이 상주 서버라서). 부품은 Research PM의 Hono + React를 옮길지, Pi의 `packages/chord`(HTTP·웹·TUI 화면, SQLite, jobs, owner 로그인, 실험 단계)를 쓸지
- **실험 단계를 어디까지 엔진이 강제할지:** v0 M9의 단계 조건 확인은 반반이었음 (`lessons.md`)
- Research PM을 합치며 생긴 것 (`record.md` 4장)
  - `plan.md` 체크박스가 Obsidian Tasks 목록에 섞이는 문제
  - 서버 실행 기록 폴더: glados-agent `~/.rpm/events` 방식과 v0 `<작업 폴더>/.glados/runs/EXP-NN/`를 하나로
  - API 키를 웹에서 넣는 기능을 둘지 (원칙은 환경 변수에만)

## 6. 단계 (제안, 확정 아님)

| 단계 | 할 일 | 끝났다고 볼 때 |
|---|---|---|
| 0 · 읽기·기준선 | Pi 코드 읽기 + Research PM 코드 읽기(`setup.md` 7장 순서), 집 PC에서 고치지 않은 Pi + qwen3.5:4b로 실험 평가 세트 (사례마다 3번) | 기준선 통과율이 나옴 |
| 1 · 포크 | 저장소 `glados`, 이름·설정 폴더, 모델 고르기 설정, 권한 확장(되돌릴 수 없는 것만 묻기) | 집 PC에서 `glados`로 대화·명령 실행 |
| 2 · GLaDOS답게 | 페르소나(SYSTEM.md), 영어 속말 + 화면 번역, 평가 스크립트 | 기준선보다 통과율이 오름 |
| 2.5 · 볼트 | Research PM의 볼트 구조·양방향 동기화·`tasks.md`·연구노트 (AI 없이 동작) | Obsidian에서 고친 것이 GLaDOS에 반영되고 반대도 됨 |
| 3 · 실험 (로컬) | 7단계, 볼트 안 실험 폴더·`plan.md`·기록, 테스트 단계, AUTO/PILOT | 집 PC에서 가설부터 결론까지, 결과로만 결론 |
| 4 · 공유 서버 | glados-agent(rpm-agent 옮김) 감시·하루 기록·스냅샷 push + 원격 실행·규칙 (v0 M4·M5 다시) | 공유 규칙 위반 0, 직접 띄운 실행도 기록, 다시 켜면 따라잡기 |
| 5 · 웹 | 화면 v4: 오늘 · 검색 · 프로젝트(개요 · 연구노트 · 실험 · 할 일) · 설정, 입력창 하나 (`design.md` 8장) | TUI와 웹이 같은 작업을 봄 |
| 6 · 그 뒤 | 볼트 검색·질문, 논문 자동 읽기, 학회 일정, 주간 인사이트·리포트, GitHub, 웹 읽기, 트레이·빠른 호출, 영어 음성, 맥 | 미정 |

## 7. GitHub 공개 체크리스트 (판매 없음)

- Pi는 MIT: LICENSE의 저작권 표시(Copyright (c) 2025 Mario Zechner)를 그대로 둔다. README에 "Pi(earendil-works/pi)를 바탕으로 만듦"
- 원작 이름·로고는 쓰지 않는다. 이름을 GLaDOS로 바꾸는 것이 맞는 방식
- README에 "Valve의 GLaDOS에서 영감받음" 한 줄과 이름 풀이
- Portal의 로고·그림·대사·목소리는 쓰지 않는다 (저작권)
- 같은 이름의 공개 프로젝트(dnhkng/GLaDOS, 음성 비서)가 있다. 이름을 바꿔 달라는 요청이 오면 바꾼다
- Research PM의 인수인계 문서와 git 기록(Spark 주소·사용자 이름)은 넣지 않는다. 서버 이름·tailnet 주소·볼트 경로는 예시 값으로
- (변호사의 판단이 아님. 판매·홍보로 넓히면 상표 검색 USPTO TSDR·KIPRIS 또는 전문가 확인)

## 8. 버린 것 (다시 꺼내지 않기)

- 직접 만든 엔진을 계속 키우기 (11-13)
- 모든 도구 호출을 정책 엔진에 통과시키기, 명령마다 승인, 보호 위치·안전장치 폴더 (11-13, "모든 권한"으로)
- 범용 작업 중심(파일 찾기 색인·OCR·문서·앱 조작) (11-13, "실험 전문"으로)
- 실수마다 규칙 한 줄·낱말 목록 덧붙이기 (11-12, "하드코딩·땜질")
- 문서 종류 판단을 코드 규칙으로 박기 (11-11)
- GLaDOS가 Claude에게 일을 맡기는 기능
- Portal GLaDOS 목소리·대사·캐릭터, 카메라·얼굴 추적
- 오디오를 직접 알아듣는 모델 (받아쓰기 → 글 구조 유지)
- Swift 화면, mlx-audio, ssh ControlMaster, Windows에서 WSL로 실행
- 120B 과학자 모델 계획, 3모델 배치
- Open Interpreter (2026년 Rust로 새로 씀), opencode·goose·mini-swe-agent·OpenJarvis (11-13 비교 뒤 Pi로)
- Research PM을 따로 두기, Research PM 코드를 패키지째 넣기 (11-28, GLaDOS 안에서 다시 구현)
- 공유 서버에 상주 프로그램을 두지 않기 (11-11 결정, 11-28에 바꿈)
- Research PM의 Notion 연동 (9월에 Obsidian으로 바꿀 때 이미 걷어냄)

## 9. 따로 할 것: 관계 에이전트 연구 (별도 프로젝트, 11-16)

연구원님이 하고 싶은 연구: **자기 선호를 갖고, 관계에 따라 같은 증거를 다르게 받아들이며, 그 차이가 실제 행동에 드러나는 에이전트.** GLaDOS("누가 말했든 결과로만 판단")와 방향이 반대라 따로 만든다. 새 프로젝트를 열 때 이 칸을 옮겨 갈 것

- 핵심은 루프가 아니라 에이전트 안쪽 구조: 선호를 어디에 두나, 상대마다 관계를 어떻게 기억·갱신하나, 증거를 받아들일 때 관계가 어디서 끼어드나
- 정해야 할 것
  1. 선호: 무엇에 대한 선호인가, 어떻게 재나 (말로 물은 선호 vs 실제로 고른 것)
  2. 관계: 상대마다 무엇을 기억하나 (신뢰·호감·지난 일), 어떻게 바뀌나
  3. 같은 증거, 다른 해석: 같은 증거를 관계만 다른 상대가 내밀 때 믿음이 얼마나 다르게 바뀌나 (확률로 답하기, 내기)
  4. 행동: 믿음 차이가 말이 아니라 선택으로 이어지나 ("말만 다르고 행동은 같다"와 구별)
  5. 걸림돌: LLM이 원래 가진 아첨(sycophancy)과 설계한 관계 효과를 구별할 대조 조건
- 먼저 정할 질문 (아직 답 없음): 목표가 **사람처럼 관계에 따라 치우치는 판단을 재현**(사람 모델링)인가, **상대의 기록으로 신뢰를 배워 더 잘 판단**(더 나은 에이전트)인가
- 참고 흐름: Generative Agents (Park et al., 2023), LLM 아첨 연구 (Sharma et al., 2023), 인식적 경계 epistemic vigilance (Sperber et al., 2010), 드러난 선호 revealed preference
- GLaDOS와의 관계: 나중에 GLaDOS가 이 에이전트들에게 실험을 돌리고 기록·분석하는 실험 담당이 될 수 있음
- 루프는 작은 부분이라 Pi 부품(`pi-agent-core`)을 쓰든 Python으로 직접 짜든 상관없음

## 10. v0~M9의 마지막 상태 (참고)

- 코드 `C:\Users\User\code\glados`, 설정·기록 `C:\Users\User\code\.glados`
- 마지막으로 넣은 것: M9 (평가 세트·역할·답 점검·진행 장부·실험 단계·판단 모델). 시험 689개, Windows에서 1개는 임시 폴더 경로가 길어 실패 (`uv run pytest --basetemp=C:\t`면 통과)
- 커밋 메시지 `C:\Users\User\code\.glados\push-message-M8.4-M9.txt` (`git rm src\glados\core\guards.py` 먼저). 커밋했는지는 연구원님 확인
- 가져갈 자료: 평가 사례 15개 `src/glados/defaults/evals.toml`, 평가 결과 `C:\Users\User\code\.glados\evals\*.md`, 서버 정보 `C:\Users\User\code\.glados\servers.toml`
- v0~M9 문서(handoff·m9-design·integration-decisions·v0-brief·kickoff-plan·engine-design·tasks-10·hardware-notes)는 11-13에 지움. 남길 것은 `lessons.md`·`experiment.md`·`servers.md`·`setup.md`로 옮김. 코드의 git 기록과 `C:\Users\User\code\.glados\push-message-*.txt`에 단계별 기록이 남아 있음
