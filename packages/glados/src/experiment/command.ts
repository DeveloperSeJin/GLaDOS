// /exp 명령: 볼트에 있는 실험들과 각 실험의 진행(끝난 단계 수, 다음 단계)을 보여 준다.
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { EXPERIMENTS_DIR, PROJECTS_DIR, vaultRootFromEnv } from "../vault/paths.ts";
import { nextStep, type Plan, parsePlan } from "./plan-file.ts";

/** 볼트 안 실험 하나: 읽은 계획, 또는 읽지 못한 까닭. */
export type ExperimentEntry =
	| { kind: "plan"; project: string; folder: string; plan: Plan }
	| { kind: "error"; project: string; folder: string; message: string };

/** <볼트>/10_Projects/<프로젝트>/experiments/EXP-*\/plan.md를 모두 찾아 읽는다. */
export async function listExperiments(vaultRoot: string): Promise<ExperimentEntry[]> {
	const entries: ExperimentEntry[] = [];
	for (const project of await subfolders(join(vaultRoot, PROJECTS_DIR))) {
		const experimentsRoot = join(vaultRoot, PROJECTS_DIR, project, EXPERIMENTS_DIR);
		for (const folder of await subfolders(experimentsRoot)) {
			if (!folder.startsWith("EXP-")) continue;
			try {
				const text = await readFile(join(experimentsRoot, folder, "plan.md"), "utf8");
				entries.push({ kind: "plan", project, folder, plan: parsePlan(text) });
			} catch (error) {
				entries.push({ kind: "error", project, folder, message: (error as Error).message });
			}
		}
	}
	return entries;
}

/** 실험 하나를 한 줄로: "EXP-08 (감성 분석 모델) · 4/7 끝남 · 다음: 05 실행 (GLaDOS)". */
export function describeExperiment(entry: ExperimentEntry): string {
	if (entry.kind === "error") return `${entry.folder} (${entry.project}) · 읽지 못함: ${entry.message}`;
	const done = entry.plan.steps.filter((step) => step.status === "done").length;
	const next = nextStep(entry.plan);
	const nextText =
		next === undefined ? "모두 끝남" : `다음: ${next.stage} (${next.actor === "glados" ? "GLaDOS" : "연구원님"})`;
	return `${entry.plan.exp} (${entry.project}) · ${done}/${entry.plan.steps.length} 끝남 · ${nextText}`;
}

/** /exp 명령을 등록한다. 볼트 위치는 환경 변수 GLADOS_VAULT. */
export function registerExperimentCommands(pi: ExtensionAPI): void {
	pi.registerCommand("exp", {
		description: "볼트의 실험 목록과 진행 상태",
		handler: async (_args, ctx) => {
			const vaultRoot = vaultRootFromEnv(process.env);
			if (vaultRoot === undefined) {
				ctx.ui.notify(
					"볼트 위치를 모릅니다. 환경 변수 GLADOS_VAULT에 Obsidian 볼트 폴더를 넣어 주세요.",
					"warning",
				);
				return;
			}
			const entries = await listExperiments(vaultRoot);
			const text =
				entries.length === 0 ? `실험이 없습니다 (${vaultRoot})` : entries.map(describeExperiment).join("\n");
			ctx.ui.notify(text, "info");
		},
	});
}

// 폴더가 없으면(아직 프로젝트·실험이 없음) 빈 목록. 볼트는 연구원님 파일이라 여기가 확인할 경계다
async function subfolders(path: string): Promise<string[]> {
	try {
		const items = await readdir(path, { withFileTypes: true });
		return items.filter((item) => item.isDirectory()).map((item) => item.name);
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
		throw error;
	}
}
