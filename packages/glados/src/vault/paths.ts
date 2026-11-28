// 볼트(Obsidian 마크다운 폴더) 위치와 폴더 이름 규칙. 구조는 Research PM과 같다 (docs/record.md 2장).
import { join } from "node:path";

/** 연구 프로젝트 폴더들이 있는 곳: <볼트>/10_Projects/<프로젝트>/. */
export const PROJECTS_DIR = "10_Projects";

/** 프로젝트 안 실험 폴더: <프로젝트>/experiments/EXP-NN_<이름>/plan.md. */
export const EXPERIMENTS_DIR = "experiments";

/** 볼트 폴더. 환경 변수 GLADOS_VAULT에서 읽고, 없으면 undefined (기본 경로를 짐작하지 않는다). */
export function vaultRootFromEnv(env: NodeJS.ProcessEnv): string | undefined {
	const root = env.GLADOS_VAULT?.trim();
	return root ? root : undefined;
}

/** 프로젝트 하나의 실험 폴더 경로. */
export function experimentsDir(vaultRoot: string, project: string): string {
	return join(vaultRoot, PROJECTS_DIR, project, EXPERIMENTS_DIR);
}
