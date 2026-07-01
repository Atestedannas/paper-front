final result: passed

Checked against selected direction 2, "提交前流程页".

- Desktop 1440x1024: passed. Top navigation only, no left sidebar, hero + summary + workflow + upload/report panels visible.
- Mobile 390x844: passed. Content stacks without horizontal page overflow.
- Build: passed with `.\node_modules\.bin\vite.cmd build`.
- Tests: passed with `.\node_modules\.bin\vitest.cmd run`.

P3 follow-up: command sample scrolls horizontally on narrow mobile screens; acceptable for a code-like block.
