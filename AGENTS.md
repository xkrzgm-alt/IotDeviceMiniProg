# AGENTS.md

## Project overview

This repository contains a native WeChat Mini Program written in TypeScript, WXML, and Sass. It is intended to be opened and run with WeChat DevTools.

- `miniprogram/` contains the application source.
- `miniprogram/pages/` contains page bundles (`.ts`, `.wxml`, `.scss`, and `.json`).
- `miniprogram/components/` contains reusable component bundles.
- `miniprogram/utils/` contains shared utilities.
- `typings/` contains WeChat API type declarations.
- `project.config.json` contains shared WeChat DevTools settings.
- `project.private.config.json` contains machine-specific settings; avoid changing it unless explicitly requested.

## Development guidelines

- Use native Mini Program APIs and lifecycle methods (`Page`, `Component`, `App`, and `wx.*`).
- Keep each page or component's TypeScript, template, styles, and configuration together in its existing directory.
- Register new pages in `miniprogram/app.json`.
- Use two-space indentation, matching the project configuration.
- Keep TypeScript compatible with the strict options in `tsconfig.json`; avoid introducing `any` when a practical type is available.
- Use `this.setData(...)` for values rendered by WXML. Do not mutate rendered page data directly.
- Prefer shared helpers in `miniprogram/utils/` when logic is used by more than one page.
- Keep API tokens and credentials out of source control. Authentication tokens currently belong in WeChat storage, following the existing `octopus_token` convention.
- Preserve the existing API request headers and authentication behavior unless the task specifically changes the backend contract.

## Text and encoding

- Save source files as UTF-8.
- Some existing Chinese strings appear to have encoding corruption. Do not propagate or broadly rewrite those strings as part of unrelated work.
- When editing a corrupted string, restore only the text whose intended meaning is clear and verify it in WeChat DevTools.

## Validation

There are currently no npm scripts or automated tests. Before handing off a change:

1. Check TypeScript with `npx tsc --noEmit` when dependencies are installed.
2. Open the project root in WeChat DevTools and compile the Mini Program.
3. Review the DevTools console for runtime, request, and WXML binding errors.
4. Exercise the affected flow in the simulator, including loading, empty, success, failure, and expired-token states where relevant.
5. For UI changes, check common phone widths and verify that navigation and input interactions still work.

Do not claim automated test coverage when only compilation or manual simulator checks were performed.

## Change hygiene

- Inspect `git status` before editing and preserve unrelated user changes.
- Keep changes scoped to the requested task.
- Do not edit generated declarations under `typings/types/wx/`.
- Do not commit, push, upload the Mini Program, or modify the configured AppID unless explicitly requested.
- In the final handoff, list changed files and state exactly which validation was performed.
