# GLaDOS — Claude Code 작업 규칙

이 저장소는 Pi(earendil-works/pi, MIT)의 포크다. **GLaDOS** = 연구원님 컴퓨터에서 도는 실험 전문 하네스. 목표를 받으면 가설 → 설계 → 구현 → 테스트 → 실행 → 분석 → 결론을 거치고, 결론은 결과로만 낸다. 연구 기록은 Obsidian 볼트에 둔다.

설계와 결정은 모두 `docs/`(한국어)에 있다. 새 작업을 시작하면 `docs/README.md` → `docs/plan.md` 순서로 읽고, 맡은 일에 맞는 문서를 더 읽는다.

| 문서 | 내용 |
|---|---|
| `docs/plan.md` | 철학, 정한 것(1~11), 아직 정할 것, 단계(0~6), 공개 체크리스트 |
| `docs/experiment.md` | 실험 7단계, AUTO/PILOT, plan.md 형식, 평가 사례 |
| `docs/record.md` | 볼트·할 일·연구노트·검색·논문 읽기 (Research PM에서 가져올 기능) |
| `docs/servers.md` | 공유 GPU 서버 규칙, 감시 에이전트 |
| `docs/design.md` | 브랜드, 웹 화면 v4, TUI, 말투, 웹 보안 |
| `docs/setup.md` | 장비·모델·설정, Pi 코드 읽기 안내, Pi 써 보기 시나리오 |
| `docs/lessons.md` | 지난 시도(v0~M9, Research PM)에서 배운 것 |

## 연구원님과 말하기

- 한국어, 짧고 쉬운 말. 비유 없이 일반적인 단어로, 전문 용어는 영어 원문 그대로
- 정할 것은 물어보고 진행한다. 추천이 있으면 하나 먼저. 짧은 답("ㄱㄱ", "ㅇㅇ")은 계속하라는 뜻
- 연구원님이 코드를 직접 읽고 고친다: 바꾼 곳은 파일·줄 단위로 알려 준다
- 땜질 금지: 실수마다 규칙 한 줄·낱말 목록을 붙이지 말고, 실패 사례를 평가로 만들어 재고 구조로 고친다 (`docs/lessons.md` 2장)

## 저장소

- Pi 원본은 `upstream` remote (포크 기준 `main` 071c1e0, 1.5.2 → 11-28에 356d346e4, 1.7.0 merge). Pi 새 버전은 upstream에서 merge
- GLaDOS 코드는 `packages/glados/` (Pi 확장 패키지, `packages/glados/README.md`). Pi 코어(`packages/agent`, `packages/coding-agent` 등)는 확장으로 안 될 때만 고치고, 고친 곳을 `docs/plan.md`에 적는다 (upstream merge 때문)
- 이름: `packages/coding-agent/package.json`의 `piConfig` = `glados` / `.glados`, 실행 파일 `glados`. Pi 원래 README는 `PI-README.md`
- Pi 개발 규칙(코드 스타일, erasable TypeScript, `npm run check`, 테스트 돌리는 법, 의존성 보안)은 `AGENTS.md`를 따른다. 말하는 언어만 위 규칙(한국어)
- 소스로 실행: `./pi-test.sh -e packages/glados`. GLaDOS 시험: `cd packages/glados && npm test`. 코드를 바꾸면 `npm run check`
- 커밋·push는 연구원님이 말할 때만. README·커밋 메시지는 영어, 코드 주석·화면 글·`docs/`는 한국어
- `docs/`를 고치면 연구원님께 알린다 (같은 문서가 claude.ai 프로젝트 "GLaDOS"에도 있다)

## 꼭 지킬 것

1. **권한:** 이 컴퓨터의 모든 권한을 쓰고, 되돌릴 수 없는 것만 묻는다 — 영구 삭제, 밖으로 보내기(git push·업로드·메일), 공유 서버 실행 시작. 실험 계획의 되돌릴 수 없는 일은 계획 승인 때 한 번에. 설정에서 켠 매일 스냅샷 push는 미리 받은 허락 (`docs/plan.md` 4장 2번)
2. **공유 GPU 서버 규칙은 모델이 아니라 코드로 막는다** (`docs/servers.md` 3장). 규칙 확장이 생기기 전에는 공유 서버(temp, affctiv)에 명령을 보내지 않는다
3. **볼트가 원본**, DB는 캐시. 볼트에 쓸 때는 추적 쓰기(해시·출처)로. AI는 빈 칸만 채우고 연구원님 글을 덮어쓰지 않는다 (`docs/record.md`)
4. **모델은 연구원님이 고른다.** 특정 모델을 전제하지 말고, 작은 로컬 모델(qwen3.5:4b, 32k)에서도 돌게 짧은 프롬프트·출력 길이 상한 (`docs/setup.md` 2장)
5. 모델은 영어로 생각·작업하고 화면에서만 번역한다. 말투는 `docs/design.md` 12장
6. 비밀번호·키는 저장하지 않는다. API 키는 환경 변수에만
7. 웹은 127.0.0.1에만 + 토큰 + Host·Origin 검사, 밖에서는 Tailscale `serve`만 (`docs/design.md` 10장)
8. 화면은 v4 (`docs/design.md` 8장): 가운데 한 열, 입력창 하나, 어두운 화면만, 코발트는 연구원님이 정할 때만
9. **공개 저장소 주의:** 서버 이름·사용자 이름·경로·tailnet 주소를 코드에 박지 않는다 (환경 변수·설정으로). `docs/`는 연구원님 계획 문서라 공개 전에 정리한다 (`docs/plan.md` 7장)
10. Research PM 코드는 이 저장소에 없다. 다시 구현할 때 동작은 `docs/record.md`·`docs/servers.md`를 기준으로 하고, 원본이 필요하면 연구원님께 묻는다

## 지금 있는 것

`packages/glados`의 첫 판: 되돌릴 수 없는 명령만 묻는 `tool_call` 훅, GLaDOS 말투 섹션, 실험 `plan.md` 읽기·쓰기, `/exp` 명령, 볼트 경로 규칙, 시험 10개. 자세히는 `packages/glados/README.md`

## 다음 순서 (`docs/plan.md` 6장)

1. ~~포크 마무리~~ (11-28 끝: upstream 1.7.0 merge, `npm run check` 통과, 로컬 모델 `say hi` 확인). merge 뒤에는 `npm ci --ignore-scripts` → `npm run build` → `npm run check`
2. 기준선: 고치지 않은 상태로 `docs/experiment.md` 6장 평가 사례를 사례마다 3번 (`docs/setup.md` 8장 시나리오 12의 json 모드)
3. GLaDOS답게: 페르소나·영어 속말·화면 번역, 평가 스크립트
4. 볼트: 구조·양방향 동기화·tasks.md·연구노트 (AI 없이 동작)
5. 실험(로컬): 7단계, plan.md, 테스트 단계, AUTO/PILOT
6. 공유 서버: glados-agent(감시) + 규칙
7. 웹: 화면 v4
