# Mandatory POH development instructions
Apply throughout the repository and every Codex session. Read the current progress file before editing.

## Non-negotiable sequential workflow
- Only one active page. Start at Page 01. Future pages remain unimplemented until the preceding page receives explicit user approval. Navigation may list future pages as disabled, not pretend they are complete. The current approval and implementation state is recorded in DEVELOPMENT_PROGRESS.md.
- Within the active page, only one active new 3D model (or one model group, whose subobjects are built in sequence). First propose its specification: ID, entity, properties, visual geometry/material, rationale, inputs/outputs, interactions, animations, connections, failures, and explanation. User approval of specification precedes implementation. Reuse approved models instead of duplicating them.
- Work on one interaction or lesson step at a time; implement, test, report, and stop for approval before continuing. Do not silently batch subsequent steps. A model is approved only after all its required subobjects, information, interactions and tests are approved.
- Once all page models and steps are approved, integrate and test the page. Finish all information, animations, panel behavior and links relevant to the page. Request page approval, then stop. Never treat a successful build or an AI assertion as user approval.
- No automatic progression after an approval request. Only explicit user approval unlocks the next milestone. If blocked, describe the blocker and options, do not mark work complete.
- Do not build future pages, future models, or future simulation features in anticipation. Shared scaffolding only as needed by the current approved task. Future specifications are context, not authorization.
- Do not modify approved pages/models/logic except for a documented, approved correction. Run regression tests after shared changes. Do not overwrite user work, delete unknown files or reset a repository.

## Consistency
- Use a central model registry, reusable React/R3F components, shared design tokens and a shared typed scenario/state model. Keep identifiers and visual semantics consistent.
- Keep the approved nine-page roadmap, 12 model groups, seven proposed smart-contract modules, ten proposed protocol rules, and four-validator PBFT design. Do not add scope without approval.
- Page 04 introduces the actors, model groups, rules and PBFT. Page 05 is the connected overall diagram. Pages 06–08 focus on parts of it. Page 09 demonstrates failures. No duplicate visual metaphors, unnecessary city environment, mining or cryptocurrency.
- Use the latest illustrated, fixed-frame tabletop for new BlocKit work. Reuse the original Page 04 illustrations, stable diagram positions and eased camera framing. Reference websites are inspiration only. Keep labels accessible and animations meaningful.
- Right-side panel explains current step by default, selected component when clicked. Bottom timeline and playback stay synchronized. Distinguish selection from progression.
- Academic accuracy over aesthetics: distinguish business contract checks, protocol validity and consensus. PBFT is a protocol among peers, not a central machine. Candidate block exists before voting; only committed successful events alter shared batch state. No automatic claim of halal truth.
- Use fictional data/credentials/certificates and label all simulations. No actual credentials or personal data, no official seals or misleading claims of agency participation. Use real SHA-256 when in scope, simulated consensus clearly marked. Do not assert official halal requirements without validated sources.

## Acceptance and reporting
Before each milestone, document exact scope and acceptance criteria. Test only current scope plus regressions. When possible run typecheck, lint, test, production build and browser checks appropriate to current work; report commands, results and untested limitations. Capture screenshots of implemented visual changes if browser tooling permits. Verify desktop and narrow-screen behavior, keyboard accessibility, reduced motion, and correct button/panel state. Avoid fabricated test results.

For every milestone report: current page/model/step; changes/files; screenshot(s) if available; tests and results; known limitations; decision needed; next proposed task (not started). Update progress, registry, test log, changelog. Stop and wait for explicit approval. Keep a local version-control checkpoint if a repository exists and user permits; never push/deploy without permission.
