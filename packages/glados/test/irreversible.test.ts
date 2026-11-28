// 되돌릴 수 없는 명령 가리기 시험.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { classifyCommand, sharedServersFromEnv } from "../src/irreversible.ts";

const SHARED = ["temp", "gpu.lab"];
const kindOf = (command: string) => classifyCommand(command, SHARED)?.kind;

describe("classifyCommand", () => {
	it("asks before permanent deletion", () => {
		assert.equal(kindOf("rm -rf outputs"), "delete");
		assert.equal(kindOf("cd runs && rm old.log"), "delete");
		assert.equal(kindOf("sudo rm x"), "delete");
		assert.equal(kindOf("find . -name '*.pyc' -delete"), "delete");
		assert.equal(kindOf("git clean -fd"), "delete");
		assert.equal(kindOf("git reset --hard HEAD~1"), "delete");
		assert.equal(kindOf("Remove-Item -Recurse out"), "delete");
	});

	it("asks before sending data out", () => {
		assert.equal(kindOf("git push origin main"), "send");
		assert.equal(kindOf("scp results.tsv other:~/"), "send");
		assert.equal(kindOf("rsync -av out/ user@host:/data/"), "send");
		assert.equal(kindOf("curl -X POST https://example.com/api"), "send");
		assert.equal(kindOf("curl -F file=@a.txt https://example.com"), "send");
		assert.equal(kindOf("npm publish"), "send");
	});

	it("asks before running something on a shared server", () => {
		assert.equal(kindOf("ssh temp python train.py"), "shared-server-run");
		assert.equal(kindOf("ssh -p 2222 me@temp 'tmux new -d -s run bash run.sh'"), "shared-server-run");
		assert.equal(kindOf("ssh gpu.lab nvidia-smi"), "shared-server-run");
	});

	it("does not ask for everyday commands", () => {
		for (const command of [
			"ls -la",
			"python train.py --lr 1e-3",
			"echo rm is a command",
			"git status && git diff",
			"curl https://example.com",
			"cat model.py",
			"ssh temp",
			"ssh other python train.py",
		]) {
			assert.equal(kindOf(command), undefined, command);
		}
	});
});

describe("sharedServersFromEnv", () => {
	it("reads a comma separated list and ignores blanks", () => {
		assert.deepEqual(sharedServersFromEnv({ GLADOS_SHARED_SERVERS: " temp, ,affctiv " }), ["temp", "affctiv"]);
		assert.deepEqual(sharedServersFromEnv({}), []);
	});
});
