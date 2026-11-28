# packages/glados

GLaDOS 확장 패키지. Pi에 GLaDOS 기능을 붙이는 곳이다 (`docs/plan.md` 4장 11번).

## 돌려 보기

```bash
# 저장소 맨 위에서. 처음 한 번: npm install --ignore-scripts && npm run build (모델 데이터)
export GLADOS_VAULT=~/research-vault            # Obsidian 볼트 폴더 (/exp가 읽음)
export GLADOS_SHARED_SERVERS=temp,affctiv       # 공유 서버 별칭 (ssh로 명령을 보내면 묻는다)
./pi-test.sh -e packages/glados

# 시험 (node:test, 의존성 없음)
cd packages/glados && npm test
```

## 지금 있는 것

| 파일 | 하는 일 |
|---|---|
| `src/index.ts` | 확장 시작점. 아래 셋을 Pi에 붙인다 |
| `src/irreversible.ts` | 셸 명령이 되돌릴 수 없는 일(영구 삭제, 밖으로 보내기, 공유 서버 실행 시작)인지 가리는 순수 함수 |
| `src/permissions.ts` | `tool_call` 훅: 위에 걸리는 bash·powershell 명령만 실행 전에 묻는다. 화면이 없으면 막는다 |
| `src/persona.ts` | 시스템 프롬프트에 GLaDOS 말투 섹션(`glados_persona`)을 넣는다 (`docs/design.md` 12장) |
| `src/vault/paths.ts` | 볼트 위치(`GLADOS_VAULT`)와 폴더 이름 규칙 |
| `src/experiment/plan-file.ts` | 실험 `plan.md` 읽기·쓰기 (`docs/experiment.md` 8-1) |
| `src/experiment/command.ts` | `/exp`: 볼트의 실험 목록과 진행 |
| `test/*.test.ts` | 위 순수 함수 시험 |

## 알아 둘 것

- 첫 판이다. `irreversible.ts`의 규칙은 평가 사례로 재고 고친다 (실수마다 규칙 한 줄 붙이기 금지, `docs/lessons.md` 2장)
- 서버 이름·경로·사용자 이름은 코드에 박지 않고 환경 변수·설정으로 (공개 저장소)
- 허락 창의 "뜬 뒤 0.8초는 누름을 받지 않음"(`docs/design.md` 7장)은 아직 없음
- 확장으로 안 되는 일(루프 고치기 등)은 Pi 코어를 고치고, 고친 곳을 `docs/plan.md`에 적는다
