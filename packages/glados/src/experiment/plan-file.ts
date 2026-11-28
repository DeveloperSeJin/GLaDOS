// 실험 계획 파일 plan.md를 읽고 쓴다. 형식은 docs/experiment.md 8-1.
// 연구원님이 Obsidian·VS Code에서 고친 내용을 잃지 않도록, 모르는 줄이 있으면 고치지 않고 오류로 알린다.

/** 단계 상태: 대기 · 진행 · 입력 필요(연구원님 차례) · 완료 · 낡음(다시 해야 함) · 건너뜀. */
export type StepStatus = "waiting" | "running" | "input" | "done" | "stale" | "skipped";

/** 단계를 맡는 사람. */
export type Actor = "glados" | "researcher";

/** 실행 방식: 끝까지(auto) 또는 한 단계씩(pilot). */
export type PlanMode = "auto" | "pilot";

/** 한 단계: `## 01 가설` 아래의 `- [x] (연구원님) ⚠ 할 일 → 출력` 한 줄. */
export interface PlanStep {
	stage: string;
	status: StepStatus;
	actor: Actor;
	irreversible: boolean;
	task: string;
	output: string | undefined;
}

/** plan.md 전체. */
export interface Plan {
	exp: string;
	goal: string;
	mode: PlanMode;
	approved: string | undefined;
	steps: PlanStep[];
}

const STATUS_BY_MARK: Record<string, StepStatus> = {
	" ": "waiting",
	"/": "running",
	"?": "input",
	x: "done",
	"!": "stale",
	"-": "skipped",
};

const MARK_BY_STATUS: Record<StepStatus, string> = {
	waiting: " ",
	running: "/",
	input: "?",
	done: "x",
	stale: "!",
	skipped: "-",
};

const ACTOR_BY_LABEL: Record<string, Actor> = { GLaDOS: "glados", 연구원님: "researcher" };
const LABEL_BY_ACTOR: Record<Actor, string> = { glados: "GLaDOS", researcher: "연구원님" };

const STEP_LINE = /^- \[(.)\] \((GLaDOS|연구원님)\) (⚠ )?(.+?)(?: → (.+))?$/;

/** plan.md 글을 읽는다. 형식이 틀리면 몇째 줄인지 담은 Error. */
export function parsePlan(text: string): Plan {
	const lines = text.replace(/\r\n/g, "\n").split("\n");
	if (lines[0] !== "---") throw new Error("plan.md 1줄: 머리말은 --- 로 시작해야 합니다");
	const headEnd = lines.indexOf("---", 1);
	if (headEnd < 0) throw new Error("plan.md: 머리말이 --- 로 닫히지 않았습니다");

	const head = new Map<string, string>();
	for (const line of lines.slice(1, headEnd)) {
		// "mode: auto   # 설명" 처럼 뒤에 붙은 # 설명은 버린다
		const match = /^(\w+):\s*(.*?)(?:\s+#.*)?$/.exec(line);
		if (match) head.set(match[1], match[2]);
	}
	const exp = head.get("exp");
	const goal = head.get("goal");
	const mode = head.get("mode");
	if (!exp || !goal) throw new Error("plan.md 머리말: exp와 goal이 있어야 합니다");
	if (mode !== "auto" && mode !== "pilot") throw new Error(`plan.md 머리말: mode는 auto 또는 pilot (지금: ${mode})`);

	const steps: PlanStep[] = [];
	let stage: string | undefined;
	for (let i = headEnd + 1; i < lines.length; i++) {
		const line = lines[i];
		if (line.trim() === "") continue;
		if (line.startsWith("## ")) {
			stage = line.slice(3).trim();
			continue;
		}
		const match = STEP_LINE.exec(line);
		const status = match ? STATUS_BY_MARK[match[1].toLowerCase()] : undefined;
		if (!match || status === undefined || stage === undefined) {
			throw new Error(`plan.md ${i + 1}줄: 단계 줄 모양이 아닙니다: ${line}`);
		}
		steps.push({
			stage,
			status,
			actor: ACTOR_BY_LABEL[match[2]],
			irreversible: match[3] !== undefined,
			task: match[4],
			output: match[5],
		});
	}
	return { exp, goal, mode, approved: head.get("approved") || undefined, steps };
}

/** Plan을 plan.md 글로 쓴다. 단계는 단계 이름(## 줄) 아래에 차례대로. */
export function formatPlan(plan: Plan): string {
	const out = ["---", `exp: ${plan.exp}`, `goal: ${plan.goal}`, `mode: ${plan.mode}`];
	if (plan.approved !== undefined) out.push(`approved: ${plan.approved}`);
	out.push("---");
	let stage: string | undefined;
	for (const step of plan.steps) {
		if (step.stage !== stage) {
			stage = step.stage;
			out.push(`## ${stage}`);
		}
		const risk = step.irreversible ? "⚠ " : "";
		const output = step.output === undefined ? "" : ` → ${step.output}`;
		out.push(`- [${MARK_BY_STATUS[step.status]}] (${LABEL_BY_ACTOR[step.actor]}) ${risk}${step.task}${output}`);
	}
	return `${out.join("\n")}\n`;
}

/** 다음에 할 단계: 완료·건너뜀이 아닌 첫 단계. 다 끝났으면 undefined. */
export function nextStep(plan: Plan): PlanStep | undefined {
	return plan.steps.find((step) => step.status !== "done" && step.status !== "skipped");
}
