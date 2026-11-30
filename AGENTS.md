# LinuxLab

- Keep student commands in the browser guest. The app has no backend, SSH bridge, host mount, Docker socket, or bundled network proxy.
- Use Node.js 24+, strict TypeScript, React, Vite, and Tailwind. Keep deployment origin and path in configuration. Use Vite's base path for assets and React Router.
- UI features use `LinuxRuntime`. Unkernel SDK calls belong in the adapter. Verify SDK signatures against the pinned package when upgrading. Match its distro release, checksums, and license notices during upgrades.
- Keep course metadata and Markdown and shell scripts under `content/courses`. Course and exercise IDs are persisted. Use an explicit migration if changing an ID or a storage schema.
- Use semantic, keyboard-accessible controls, Dutch learner-facing copy, and the shared theme tokens. Support touch, keyboard, and regular desktop input.
- Keep exercise files scoped to their dedicated working directories. Use idempotent setup and real-state validation. Only execute reviewed, bundled course scripts.
- Store course progress separately from IndexedDB guest storage. Only persist text from the terminal after an explicit capture action.
- Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`, and `npm run build` before release. Update the real Chromium practical-lab fixture when adding or renaming an available practical exercise. Mock-based unit coverage does not verify the Linux runtime.
- For serving changes, run the root and subdirectory Playwright projects. When touching Nginx or reverse-proxy behavior, run them against Compose deployments with a prefix-stripping test proxy.
- Leave generated runtime binaries, reports, and build output out of Git. Keep third-party notices paired with runtime releases.
