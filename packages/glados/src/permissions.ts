// 되돌릴 수 없는 명령만 실행 전에 연구원님께 묻는 tool_call 훅. 나머지는 묻지 않는다 (docs/plan.md 4장 2번).
import { type ExtensionAPI, isToolCallEventType } from "@earendil-works/pi-coding-agent";
import { classifyCommand, sharedServersFromEnv } from "./irreversible.ts";

/** bash·powershell 명령이 되돌릴 수 없으면 실행 전에 묻고, 화면이 없으면(평가·RPC) 막는다. */
export function registerPermissionGate(pi: ExtensionAPI): void {
	pi.on("tool_call", async (event, ctx) => {
		if (!isToolCallEventType("bash", event) && !isToolCallEventType("powershell", event)) return undefined;
		const command = event.input.command;
		const found = classifyCommand(command, sharedServersFromEnv(process.env));
		if (found === undefined) return undefined;
		// 모델은 영어로 일하므로 모델에게 돌려주는 까닭은 영어, 연구원님께 보이는 창은 한국어
		if (!ctx.hasUI) return { block: true, reason: `Irreversible (${found.kind}) and no one is here to approve it.` };
		// 처음 자리는 "실행하지 않음" (docs/design.md 7장 허락 카드)
		const choice = await ctx.ui.select(`되돌릴 수 없는 일입니다. ${found.reason}.\n\n  ${command}\n\n실행할까요?`, [
			"실행하지 않음",
			"실행",
		]);
		return choice === "실행" ? undefined : { block: true, reason: `The Researcher did not approve (${found.kind}).` };
	});
}
