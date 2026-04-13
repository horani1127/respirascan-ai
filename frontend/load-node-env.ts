// Shared loader lives in the sibling Simplat4m workspace and is authored as plain ESM.
// The runtime import is valid; this wrapper provides a stable typed entrypoint for this app.
// @ts-expect-error Cross-workspace .mjs loader has declarations outside this app's TS root.
export { buildNextEnv, loadSimplat4mNodeEnv } from "../../simplat4m/config/env/load-node-env.mjs";

