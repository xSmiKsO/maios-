# MAIOS V0 Technical Debt

## TypeScript 6 deprecation bridge

The repo currently keeps `compilerOptions.ignoreDeprecations = "6.0"` in `tsconfig.base.json` so the existing workspace can typecheck under TypeScript 6 without blocking on the `baseUrl` deprecation warning.

This is a temporary compatibility measure. The preferred follow-up is to remove the need for `baseUrl`/`paths` in the shared base config or update the workspace TypeScript configuration once the toolchain is standardized again.

## Sandbox UI smoke fallback

`pnpm smoke:ui` prefers real HTTP checks against `http://localhost:3001`. In some sandbox environments, local HTTP connections are blocked with `EPERM`, so the script must print a clear diagnostic instead of pretending the HTTP checks passed.

Local developer machines should always use the real HTTP path and treat `200` responses as the primary success criterion.

Several dependencies are still pinned to "latest" in MAIOS V0. This is acceptable during early bootstrap, but should be pinned before production or shared team development.
