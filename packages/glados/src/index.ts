// GLaDOS 확장의 시작점: 권한 확인, 말투, 실험 명령을 Pi에 붙인다.
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { registerExperimentCommands } from "./experiment/command.ts";
import { registerPermissionGate } from "./permissions.ts";
import { registerPersona } from "./persona.ts";

/** Pi가 GLaDOS 확장을 불러올 때 한 번 부른다. */
export default function glados(pi: ExtensionAPI): void {
	registerPermissionGate(pi);
	registerPersona(pi);
	registerExperimentCommands(pi);
}
