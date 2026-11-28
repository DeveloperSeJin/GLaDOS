// plan.md 읽기·쓰기 시험. 예시는 docs/experiment.md 8-1의 EXP-08.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatPlan, nextStep, parsePlan } from "../src/experiment/plan-file.ts";

const EXAMPLE = `---
exp: EXP-08
goal: lr 3e-4 · 1e-3 · 3e-3 중 dev acc가 가장 높은 것을 시드 3개로 확인한다
mode: auto            # auto = 끝까지, pilot = 한 단계씩
approved: 2026-11-28 14:02   # 계획 승인 시각, 비어 있으면 아직
---
## 01 가설
- [x] (연구원님) 가설과 기각 조건 정하기 → hypothesis.json
## 02 설계
- [x] (GLaDOS) 변수·지표·시드·예산·비교 방법 정하기 → design.json
## 03 구현
- [x] (GLaDOS) sweep.sh 쓰기 (code/sentiment의 train.py 사용) → sweep.sh
## 04 테스트
- [x] (GLaDOS) 답을 아는 경우로 먼저: lr = 0, 데이터 16개 과적합 → test.json
## 05 실행
- [/] (GLaDOS) ⚠ temp GPU 1에서 9개 실행 → results.tsv
## 06 분석
- [ ] (GLaDOS) lr별 dev acc 평균 ± 표준편차, 이상한 값 확인 → analysis.json
## 07 결론
- [ ] (연구원님) 판정 해석과 다음 가설 → conclusion.json
`;

describe("parsePlan", () => {
	it("reads the EXP-08 example", () => {
		const plan = parsePlan(EXAMPLE);
		assert.equal(plan.exp, "EXP-08");
		assert.equal(plan.mode, "auto");
		assert.equal(plan.approved, "2026-11-28 14:02");
		assert.equal(plan.steps.length, 7);
		assert.deepEqual(plan.steps[4], {
			stage: "05 실행",
			status: "running",
			actor: "glados",
			irreversible: true,
			task: "temp GPU 1에서 9개 실행",
			output: "results.tsv",
		});
		assert.equal(plan.steps[0].actor, "researcher");
		assert.equal(nextStep(plan)?.stage, "05 실행");
	});

	it("rejects a line it does not understand instead of dropping it", () => {
		const broken = EXAMPLE.replace("- [ ] (GLaDOS) lr별", "메모: lr별");
		assert.throws(() => parsePlan(broken), /18줄/);
	});

	it("rejects an unknown status mark", () => {
		assert.throws(() => parsePlan(EXAMPLE.replace("- [x] (연구원님)", "- [q] (연구원님)")), /단계 줄 모양/);
	});

	it("rejects an unknown mode", () => {
		assert.throws(() => parsePlan(EXAMPLE.replace("mode: auto", "mode: fast")), /mode/);
	});
});

describe("formatPlan", () => {
	it("writes back what it read (header comments are dropped)", () => {
		const plan = parsePlan(EXAMPLE);
		const written = formatPlan(plan);
		assert.deepEqual(parsePlan(written), plan);
		assert.equal(formatPlan(parsePlan(written)), written);
	});
});
