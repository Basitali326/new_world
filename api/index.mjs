// Vercel function for every /api/* request (see vercel.json rewrites).
// The handler is bundled by `pnpm run build` into artifacts/api-server/dist.
export { default } from "../artifacts/api-server/dist/vercel.mjs";
