# GLaDOS

**Grounded Logic and Desktop Orchestration System** — an experiment assistant that runs on your own machine.

> Grounded in your machine.

**Status: early development. Not usable yet.**

Given a goal, GLaDOS forms a hypothesis, designs an experiment, tests the method on cases with known answers, runs it, and concludes only from the results. Research records live in an Obsidian vault as plain Markdown. It uses every tool on your computer and asks only before something irreversible: permanent deletion, sending data out, or starting a run on a shared server.

## Based on Pi

GLaDOS is a fork of [Pi](https://github.com/earendil-works/pi) (MIT). Pi's original README is kept as [`PI-README.md`](PI-README.md). GLaDOS-specific code lives in [`packages/glados`](packages/glados).

## Development

Requirements: Node.js 22.19 or newer, git.

```bash
npm install --ignore-scripts         # install dependencies without lifecycle scripts
npm run build                        # refresh model data and build all packages
./pi-test.sh -e packages/glados      # run from source with the GLaDOS extension
(cd packages/glados && npm test)
npm run check
```

Design documents are in [`docs/`](docs) (Korean).

## Name

Inspired by GLaDOS from Valve's *Portal*. This project is not affiliated with Valve and does not use Portal's logo, artwork, dialogue, or voice.

## License

MIT. Pi's copyright notice is kept in [`LICENSE`](LICENSE).
