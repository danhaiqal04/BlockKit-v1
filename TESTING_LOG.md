# Testing log
Entries record the scope, actual checks and limitations for each milestone. The latest Page 01 results follow the earlier shell and certificate checks.

## 28 November 2026 · Detail card placement and diagram titles

- Lint, the TypeScript/Vite production build, and all 48 tests passed. The layout regression verifies the new diagram titles, full-size diagrams, keyboard zoom and reset, and card placement beside the diagram on desktop and below it in phone emulation.
- Chrome checks at 1440, 1024, 768, 390 and 320 CSS px found no diagram overlap or horizontal overflow on Pages 05–08. The narrow phone checks used emulation. [Consensus desktop](references/screenshots/diagram-details-panel/page06-desktop.png) · [Phone panel](references/screenshots/diagram-details-panel/page06-phone-details.png)

## 28 November 2026 · Full-height tabletops on Pages 06–08

- `npm run lint` passed. The production build and all 48 tests passed with `npm test -- --reporter=list`. The new regression verifies standard diagram height, a card below the diagram and keyboard zoom and reset on desktop and narrow screens.
- Chrome checked the opening and a later view on each affected page at 1440, 1024, 390 and 320 CSS px. The diagram height stayed fixed, the later models fit, and the card stayed below the diagram. The two narrow widths used phone emulation. [Consensus](references/screenshots/full-size-tabletops/page06-desktop.png) · [Ledger](references/screenshots/full-size-tabletops/page07-desktop.png) · [Failure](references/screenshots/full-size-tabletops/page08-desktop.png)

## 28 November 2026 · Detail cards on Pages 05–08

- `npm run lint` passed. The production build and all 47 tests passed in 59.5 seconds. After adjusting the Page 05 Batch ID caption, the production build and all 15 Page 04 and 05 regression tests passed in 24.7 seconds.
- Audited 424 diagram states at 1440, 1024, 390 and 320 CSS px, including both committed and withheld outcomes in the browser suite and all eleven failure scenarios in the layout audit. The cards stayed clear of the models and routes. A separate check confirmed the revised Page 05 caption cleared the artwork at all four widths. Phone checks used Chrome emulation.
- [Page 05 candidate](references/screenshots/detail-card-rollout/page05-desktop-candidate.png) · [Page 06 request](references/screenshots/detail-card-rollout/page06-desktop-request.png) · [Page 07 lookup](references/screenshots/detail-card-rollout/page07-desktop-trace.png) · [Page 08 withheld block](references/screenshots/detail-card-rollout/page08-desktop-withheld.png)

## 28 November 2026 · Page 04 detail cards and connector corners

- Lint passed. `npm test -- --reporter=list` rebuilt the production app and passed all 47 tests in 56.7 seconds. Tests covered card contents, the receiving model, twelve-piece inspection, playback, touch, and the straight and rounded path geometry.
- A Chrome browser audit checked 399 diagram states and 765 routes at 1440, 390 and 320 CSS px. It found 89 circular quarter turns and no route intersections with artwork, nameplates or the desktop cards in those states. The phone checks used emulation.
- [Step 1 Batch ID card](references/screenshots/page04/detail-cards-and-routes/desktop-batch.png) · [Step 2 receiving card](references/screenshots/page04/detail-cards-and-routes/desktop-receiving.png) · [Full kit](references/screenshots/page04/detail-cards-and-routes/desktop-full-kit.png) · [Phone consensus reply](references/screenshots/page04/detail-cards-and-routes/phone-consensus-reply.png) · [Phone ledger trace](references/screenshots/page04/detail-cards-and-routes/phone-ledger-trace.png)

## 28 November 2026 · Plain-language walkthrough rollout

- `npm run lint` passed. `npm test -- --reporter=list` passed all 46 tests in 57.9 seconds, including the TypeScript and production build. After tightening three Page 04 descriptions, `npm test -- tests/kit-review.spec.ts --reporter=list` rebuilt the app and passed all nine Page 04 regressions.
- An additional Chrome walkthrough checked 132 guided step states at 390 CSS px across all eight pages, both Page 03 evidence methods, and all seven steps of each of the eleven failure scenarios. Every checked panel had a bullet list with bold labels and the page fit the viewport horizontally. The full suite also covered 320 px layouts, keyboard navigation, touch interaction and reduced motion. Phone verification used emulation.
- [Page 04 checks](references/screenshots/plain-language-walkthrough/page04-desktop-checks.png) · [Page 03 assisted monitoring](references/screenshots/plain-language-walkthrough/page03-phone-monitoring.png) · [Page 06 Commit](references/screenshots/plain-language-walkthrough/page06-phone-commit.png) · [Page 08 two silent validators](references/screenshots/plain-language-walkthrough/page08-phone-two-silent.png)

## 28 November 2026 · Plain-language walkthrough preview

- Lint and the TypeScript/Vite production build passed. All 14 Page 04 and Page 05 tests passed in 24.5 seconds using `npm test -- tests/kit-review.spec.ts tests/transaction-lesson.spec.ts --reporter=list`.
- Chrome checks at 1440, 390 and 320 CSS px verified the two opening bullets, the panel width, and Next and Back navigation. Phone checks used emulation. [Desktop preview](references/screenshots/page04/plain-language/desktop-context.png) · [Phone panel](references/screenshots/page04/plain-language/phone-panel.png)

## 28 November 2026 · Smaller vertical tag and Supplier trace

- `npm run lint` passed. `npm test -- --reporter=list` passed all 46 tests, including the TypeScript check and production build.
- Browser tests verified the smaller vertical tag, upright batch and quantity lettering, and the updated Trace to Supplier arrow. The desktop and emulated phone layouts at 1440, 390 and 320 CSS px kept a clear gap from the arrowhead to the farm. [Batch view](references/screenshots/page04/supplier-tag-refinement/desktop-batch.png) · [Trace endpoint](references/screenshots/page04/supplier-tag-refinement/desktop-trace-supplier.png) · [Phone view](references/screenshots/page04/supplier-tag-refinement/phone-batch.png)

## 28 November 2026 · Page 04 Supplier and Batch ID preview

- `npm run lint` passed. `npm test -- --reporter=list` passed all 46 tests, including TypeScript and the production build.
- Page 04 browser tests verified the Supplier farm and smaller tag in Batch, the matching Batch 2411 ID on the receiving clipboard, label and route clearance through all eight steps, and keyboard inspection in Full kit. Narrow layout checks used Chrome phone emulation.
- A separate geometry check verified the Trace arrow ends beside the tag at 1440, 390 and 320 CSS px. [Desktop Batch](references/screenshots/page04/supplier-and-batch/desktop-batch.png) · [Desktop Evidence](references/screenshots/page04/supplier-and-batch/desktop-evidence.png) · [Phone Evidence](references/screenshots/page04/supplier-and-batch/phone-evidence.png)

## 28 November 2026 · Page 04 ledger spacing

- `npm run lint` and the production build passed. All 14 Page 04 and Page 05 tests passed in 26 seconds using `npm test -- tests/kit-review.spec.ts tests/transaction-lesson.spec.ts --reporter=list`.
- Chrome geometry checks verified clear space between the ledger blocks, shadow and nameplate in Append, Trace and Full kit at 1440, 390 and 320 CSS px. Phone checks used emulation. [Desktop](references/screenshots/page04/ledger-spacing/desktop.png) · [Phone](references/screenshots/page04/ledger-spacing/phone.png)

## 28 November 2026 · Linked ledger redesign

- `npm run lint` passed. `npm test -- --reporter=list` built the production app, including TypeScript, and all 46 tests passed in 56.6 seconds.
- Page 04 has three separated numbered blocks and both previous-hash arrows in Trace. Page 07 follows the committed and withheld paths and shows the appropriate blocks and links. A separate browser fixture verified that the legacy dispatch without a previous hash leaves the gap visible.
- Reviewed Chrome captures at 1440 px and 390 px, including arrow clearance and placement between the blocks. Narrow checks used phone emulation. [Page 04 desktop](references/screenshots/page04/linked-ledger/desktop-trace.png) · [Phone](references/screenshots/page04/linked-ledger/phone-trace.png) · [Page 07 desktop](references/screenshots/page04/linked-ledger/desktop-history.png)

## 28 November 2026 · Text-only flock ID tag

- `npm run lint` passed. `npm test -- --reporter=list` passed all 46 tests in 55.5 seconds, including the TypeScript check and production build.
- Page 04 Chrome checks at 1440, 390 and 320 CSS px confirmed both fields fit inside the tag and only the two outline paths remain. Narrow checks used phone emulation. [Desktop face](references/screenshots/page04/plain-flock-tag/desktop.png) · [Phone face](references/screenshots/page04/plain-flock-tag/phone.png)

## 28 November 2026 · Page 04 artwork and focused camera

- `npm run lint` and `npm run build` passed. The build included TypeScript. All 46 tests in `npm test -- --reporter=list` passed in 58.1 seconds.
- Chrome verified cumulative model and route geometry, the fixed stage, Agree and later framing, mouse drag back to the flock tag, restored contrast when panning, keyboard panning, reset, Full kit and backward navigation. The phone checks at 320 and 390 CSS px covered layout and touch navigation, and at 390 px verified touch drag and reset.
- A separate live Chrome check sampled intermediate camera frames from Propose to Agree with motion enabled. The reduced-motion browser tests verified the final frames directly. [Desktop Agree](references/screenshots/page04/art-and-focus/desktop-agree.png) · [Phone Agree](references/screenshots/page04/art-and-focus/phone-agree.png) · [Batch tag](references/screenshots/page04/art-and-focus/desktop-batch.png) · [Evidence store and pending tray](references/screenshots/page04/art-and-focus/desktop-queue.png)
- Phone checks used Chrome emulation. Physical phone hardware and other browsers were outside these checks.

## 27 November 2026 · Phase 0 reference checks

Playwright with Chrome at 1440 × 900. On the public Designed to Scale request lesson, Next reached step 2, the timeline reached step 3, Pause changed to Play and a packet group's SVG position changed between samples during playback. On the public Protocol Explorer HTTP lesson, selecting DNS resolution showed step 2, the query and reply, and the Sequence tab accepted selection. Both sampled diagrams contained SVG geometry and the pages contained zero canvas elements. Captures are linked in DEVELOPMENT_PROGRESS.md. These checks concern the references only. POH acceptance tests are pending implementation.

## 27 November 2026 · Page 01 shell

Scope: presentation shell, zero lesson steps and zero model instances. Chrome 158 on Windows, Playwright, WebGL 2, production Vite preview on loopback. Browser launch allowed software rendering.

| Command or check | Expected and observed |
| --- | --- |
| `npm run typecheck`, included in `npm run build` | TypeScript passed. Corrected the camera change listener to request one render. |
| `npm run lint` | ESLint exited successfully. |
| `npm run build` | Vite emitted the static app. The 3D scene loads on demand. Its approximately 928 kB minified chunk (250 kB gzip) triggers Vite’s default size warning. |
| `npm test` | Five browser tests passed. Exactly one current module, seven disabled modules, five disabled steps, inactive playback, working inspector, real WebGL 2 context, and zero console errors or page exceptions in the normal opening flow. |
| Camera and accessibility checks in `npm test` | Mouse orbit, pan, wheel, zoom button and keyboard controls changed the rendered image. Reset restored the original. Skip link, keyboard inspector selection and return worked. An idle scene in reduced motion produced identical captures. |
| Responsive checks in `npm test` | No horizontal document overflow at 320, 390, 768, 1024 and 1366 CSS pixels. The mobile module menu exposed the locked pages. |
| Touch regression | Verified a single finger orbit and tap on Reset view with simulated touch input. After correcting the touch test to use realistic contact durations, the full suite passed. The isolated test also passed three consecutive runs with `npm test -- --grep "touch instructions" --repeat-each 3`. |
| WebGL unavailable in `npm test` | Blocking WebGL context creation displayed the fallback, disabled camera controls and left the overview readable. |

Review images: [desktop at 1440 px](references/screenshots/page01/desktop.png), [phone at 390 px](references/screenshots/page01/mobile.png). Mobile evidence uses emulation. Physical devices, Safari, Firefox, screen readers and GPU performance benchmarks were outside the completed checks. M03 tests in the registry are proposals only.

## 27 November 2026 · Page 01 / M03 document body

One model body, zero active lesson steps. `npm run lint` passed. `npm test` rebuilt the production app, including TypeScript, and all five Chrome tests passed in 13.9 seconds. Checks covered the current count and accessible canvas name, camera orbit/pan/zoom/reset, locked steps, inspector, responsive layout, idle reduced motion, WebGL fallback and emulated touch. Vite retained the existing 3D chunk size warning.

Visual checks at [1440 px desktop](references/screenshots/page01/m03-body/desktop.png) and [390 px emulated phone](references/screenshots/page01/m03-body/mobile.png) showed one blank, ivory, clipped-corner sheet centered on the board. The [orbited detail](references/screenshots/page01/m03-body/detail.png) shows its dark rim and thickness. A pointer click on the document left the overview and inactive step in place. Physical phone hardware was not tested.

## 27 November 2026 · Page 01 / M03 face markings

- `npm run lint` passed. `npm test` ran the TypeScript check, produced the Vite production build and passed all five Chrome tests in 15.2 seconds. The existing 3D chunk size warning remains.
- The accessibility check found the three approved fields in the canvas description. The WebGL fallback test confirmed their caption stays visible without a 3D context. Camera reset, keyboard controls, reduced motion, locked steps and emulated touch passed their regressions.
- Visual review found DEMO, the activity and the complete credential ID on the same clipped sheet at the [zoomed camera angle](references/screenshots/page01/m03-face-markings/detail.png). The [1440 px desktop view](references/screenshots/page01/m03-face-markings/desktop.png) and [390 px phone view](references/screenshots/page01/m03-face-markings/mobile.png) showed one model. The fine print is small in the normal phone view, where the caption provides the same fields at reading size.
- Clicking the center of the marked sheet after orbit and zoom kept the overview visible, the active step at “None yet” and all five steps disabled. Phone evidence uses Chrome touch emulation. No physical phone was tested.

## 27 November 2026 · Page 01 component set and visual revision

Environment: Windows, Chrome 158.0.8127.38, Playwright and a production Vite preview bound to loopback. The visual reference was inspected in a JavaScript-enabled browser at its [news-feed step 8](https://designed-to-scale.vercel.app/#/design-news-feed/8). All captures below are from the original POH implementation.

| Check | Observed result |
| --- | --- |
| Static checks and build | `npm run lint` and TypeScript passed. `npm test -- --reporter=list` ran `npm run build` before opening Chrome. Vite produced the app and flagged the lazy 3D bundle at about 941 kB minified. |
| Production regression suite | 14 tests passed, comprising three record-logic tests and eleven browser tests. Seven future modules, Continue and Launch BlocKit stayed locked. |
| Certificate | The registered example passed. Missing ID or registry entry, untrusted issuer, changed signed data, wrong premises or activity, revocation and an event outside the validity window each produced the expected result. The normal and copied examples use the same seal. |
| Receipt | The original 100-bird record matched the fixed SHA-256 reference. Editing it to 90 changed the computed digest. When browser hashing was unavailable the inspector reported unverified integrity. |
| Batch | Both copies identified CHK-001. Removing the dispatch kept registration and receipt visible and left the handover unconfirmed. Restoring the linked history restored all three records. |
| Lesson and playback | The five steps opened with their own explanations and initial examples. Per-step choices persisted when revisited. Play advanced the timeline, Pause held the step, Replay stopped on the current step, and the last step stopped automatically. Reset restored the opening state and original examples. |
| Interaction and accessibility | Real mesh picks opened all three inspectors. A drag returning to its start was ignored as a selection. An orbited certificate could still be picked. Keyboard activation opened the same inspector, return restored focus, and mouse, toolbar and keyboard camera reset restored the original image. |
| Layout and motion | Nameplates fit without overlap at 320, 390, 680, 768, 1024 and 1440 CSS px. Packets moved during ordinary playback. Reduced motion kept the scene still while the timeline advanced. With WebGL disabled, all three component buttons, the step text and timeline remained available. |
| Touch | On an emulated 390 px phone, a one-finger drag orbited the scene, tapping Reset restored the view and tapping the physical flock tag opened the batch inspector. |

An initial browser run caught a one-frame delay between camera movement and label projection. Updating the camera matrix before placing the labels fixed the issue. The touch regression now starts on an exposed part of the grid and separately exercises a model tap.

Review evidence: [connected tabletop](references/screenshots/page01/complete/tabletop.png), [1440 px desktop](references/screenshots/page01/complete/desktop.png), [390 px phone](references/screenshots/page01/complete/mobile.png), [copied certificate](references/screenshots/page01/complete/certificate-seal.png), [receipt comparison](references/screenshots/page01/complete/linked-receipt.png) and [missing handover](references/screenshots/page01/complete/record-gap.png). Physical phones, Safari, Firefox and screen-reader software have not been tested.

## 27 November 2026 · Page 01 acceptance and Page 02 farm specification

- Ran `npm run lint` successfully. `npm test -- --reporter=list` rebuilt the production app, passed TypeScript and passed all 14 existing tests in 25.5 seconds. The build retained its 3D chunk size warning. This establishes the approved Page 01 baseline.
- Loaded [the batch history](src/batch.ts) and [opening lesson](src/lesson.ts) with Vite and checked the proposed values using Node assertions. CHK-001 has origin FARM-001 and 100 birds. EV-REG-001 lists FARM-001 at both ends at 00:00 UTC. Filtering the linked history at that instant returns only registration. Dispatch and receipt follow at 02:30 and 04:00 UTC.
- The [farm specification](specs/MODEL_REGISTRY.md#poultry-farm-on-page-02) lists the visual, keyboard, touch, fallback and playback checks to run against the future implementation. Page 02 is at design review.
- Visually checked the [design sketch](references/concepts/page02-farm.png). The coop is labelled FARM-001, the tag reads CHK-001 and 100 birds, and the arrow labelled “Registration record” points to the tag. This is concept art. Interaction checks for the farm begin with its approved implementation.

## 28 November 2026 · Page 04 Step 01

- `npm run lint` passed. `npm test -- --reporter=list` passed TypeScript, built the production app and passed all 21 Chrome tests in 33.1 seconds. Vite retained its 3D bundle size warning.
- Step 01 showed exactly one model name and no whole-board controls in its inspector. Pointer and keyboard attempts to rotate left the canvas unchanged. Zoom changed the projected nameplate position and Reset restored it. Clicking the mesh or pressing Enter on its nameplate opened M01. Returning restored focus. **Full kit** switched between one and twelve nameplates.
- The opening label fit and the page had no horizontal overflow at 320 and 390 px. With WebGL disabled, M01 remained inspectable in the opening view and all twelve names were available in the overview. A separate emulated phone session verified tapping the nameplate and returning. The opening scene was visually checked at desktop and phone widths. [Desktop](references/screenshots/page04/step01/desktop.png) · [Phone](references/screenshots/page04/step01/mobile.png)
- Page 01 and the existing later Page 04 snapshots passed their regressions. Physical phone hardware and other browsers were outside this check.

## 28 November 2026 · Page 04 eight-step guided flow

- `npm run lint` passed. `npm test -- --reporter=list` passed TypeScript, built the production app and passed all 22 Chrome tests in 35.9 seconds. Vite retained its 3D bundle size warning.
- The browser walked forward through all eight scenes and checked each set of visible pieces, automatic explanation and receipt status. Keyboard timeline selection, Previous, Play, Pause, Replay and Reset were exercised. The receipt stayed pending through candidate and peer agreement and changed to recorded on Append.
- Chrome touch emulation stepped through all eight scenes at 320 and 390 CSS px and found no overlapping or clipped nameplates. Desktop visual checks found two elevated pieces too close to the canvas edge and a route passing behind a nameplate. The final captures show extra headroom and the rerouted arrow. [Evidence](references/screenshots/page04/flow/evidence.png) · [Candidate](references/screenshots/page04/flow/propose.png) · [Append](references/screenshots/page04/flow/append.png) · [Phone](references/screenshots/page04/flow/phone-evidence.png)
- Reduced motion used static cues. Without WebGL the current explanation and piece names stayed accessible. The full-kit inspector, twenty-one earlier test cases as updated for the guided view, and Page 01 regression coverage passed. Physical phones and additional browser engines remain outside this run.

## 28 November 2026 · Page 04 Step 02 evidence handoff

- Lint passed. The final production run passed TypeScript, built the app and passed all 23 Chrome tests in 36.0 seconds. Vite retained its existing size warning.
- The browser checked that CHK-001 carries into Step 02, the certificate ID and scope appear automatically, the receipt stays pending and the scope panel clears on Sign. Full kit still allows inspection of the original certificate.
- Narrow layout checks initially found colliding labels. The final run passed at both 320 and 390 CSS px in Chrome touch emulation. [Desktop](references/screenshots/page04/step02-handoff/desktop.png) · [390 px](references/screenshots/page04/step02-handoff/phone.png) · [320 px](references/screenshots/page04/step02-handoff/narrow.png)

## 28 November 2026 · Page 04 illustrated redesign

- Clicked through News Feed steps 1–5 in the live reference and sampled each SVG after clicking and after settling. Steps 1, 3 and 5 changed the frame. The running diagram kept and added scene objects according to the selected step. [Designed to Scale](https://designed-to-scale.vercel.app/#/design-news-feed/5)
- Lint passed. The final `npm test -- --reporter=list` run passed TypeScript, built the production app and passed all 22 Chrome tests in 31.4 seconds. Vite still warns about the shared 3D chunk used by Page 01.
- Verified all eight sets of illustrated pieces, links and receipt states. Verified the tag stays mounted into Evidence, the certificate scope appears, and the new paths complete their draw animation. Page 04 also rendered with WebGL blocked. Keyboard and pointer inspection, zoom and reset, playback and reduced motion passed.
- Verified touch navigation through all eight steps and nonoverlapping labels in Full kit at 320 and 390 CSS px in Chrome emulation. Physical phones and other browser engines were outside this run. [Evidence desktop](references/screenshots/page04/illustrated/evidence.png) · [Phone](references/screenshots/page04/illustrated/phone-evidence.png) · [Full kit](references/screenshots/page04/illustrated/whole-kit.png)

## 28 November 2026 · Page 04 cumulative walkthrough

- Inspected the settled DNS exchange in the live reference. Its request/reply path had a marker at both ends. The POH diagram uses that convention for peer messages and a single direction for the proposal and receipt handoffs. [Reference DNS step](https://designed-to-scale.vercel.app/#/request-lifecycle/2)
- Lint, TypeScript and the production build passed. `npm test -- --reporter=list` passed all 22 Chrome tests in 30.9 seconds. Vite retained its existing 3D chunk warning.
- Verified retained nodes and paths, current versus earlier connectors, bidirectional peer arrows, the final trace route, Back, Replay and reduced motion. Tests sampled paths for nameplate intersections and clipping. The visual check led to a reroute below the pending-tray nameplate. Final desktop and emulated phone captures showed all twelve pieces.
- At 320 and 390 CSS px, all eight steps passed touch navigation, fit, and visibility of the currently focused piece. Physical devices and other browsers remain outside this test run. [Signature](references/screenshots/page04/cumulative/sign.png) · [Peers](references/screenshots/page04/cumulative/agree.png) · [Desktop trace](references/screenshots/page04/cumulative/trace.png) · [Phone trace](references/screenshots/page04/cumulative/phone-trace.png)

## 28 November 2026 · Page 04 angled Evidence → Sign preview

- Lint, TypeScript and the production build passed. All 22 Chrome tests passed in 31.0 seconds, including Page 01 regressions. The existing Vite 3D chunk warning remains.
- Confirmed that Evidence pieces keep their coordinates when advancing to Sign and that the three new arrows follow the projected pitch. At 1440, 768, 390 and 320 CSS px the final layout check found no clipped or overlapping labels and no arrows through illustrations or labels in the two preview scenes. The phone checks used Chrome emulation. [Evidence](references/screenshots/page04/angled-preview/evidence.png) · [Sign](references/screenshots/page04/angled-preview/sign.png) · [Phone](references/screenshots/page04/angled-preview/phone-sign.png)

## 28 November 2026 · Page 04 label and artwork corrections

- Lint, TypeScript and the production build passed. All 22 Chrome tests passed in 30.9 seconds. Vite emitted its existing 3D chunk warning.
- Verified that the store nameplate sits above the cylinder and that connector captions match their arrow slopes. The collision test checks the actual rotated text bounds. A narrow phone check caught the signature label brushing the receipt name, which was given more space before the final pass. Tested 320 and 390 CSS px in Chrome emulation. [Evidence](references/screenshots/page04/angled-labels/evidence.png) · [Sign](references/screenshots/page04/angled-labels/sign.png) · [Phone](references/screenshots/page04/angled-labels/phone-sign.png)

## 28 November 2026 · Full angled Page 04 walkthrough

- `npm run lint` passed. `npm test -- --reporter=list` passed TypeScript, built the production app and passed all 22 Chrome tests in 31.0 seconds. Vite retained its existing 3D chunk warning for Page 01.
- Verified all eight steps retain each earlier model position and arrow path. Evidence explains when the certificate connects. The candidate and peer exchanges precede the first recorded receipt, and Trace returns to the same batch tag. Full kit inspection and reduced-motion playback pass.
- Checked for overlaps among models, captions, arrows and zoom controls at 1440, 768, 390 and 320 CSS px. The later scenes use a taller phone layout. Phone checks used emulation. [Desktop](references/screenshots/page04/angled-walkthrough/trace.png) · [Phone](references/screenshots/page04/angled-walkthrough/phone-trace.png)


## 28 November 2026 · Page 04 walkthrough roles

Lint, TypeScript and the production build passed. All 22 Chrome tests passed in 30.1 seconds. The Page 04 browser test verifies the bold actor and matching explanation for each step. An additional layout check confirmed the receiver renders at weight 700 at 1440 and 390 CSS px. [Desktop](references/screenshots/page04/actor-labels/desktop.png) · [Phone](references/screenshots/page04/actor-labels/phone.png)


## 28 November 2026 · Page 04 company roles and chicken count

`npm run lint` and `npm test -- --reporter=list` passed. The latter ran TypeScript, built the production app and passed all 22 Chrome tests in 30.4 seconds, with the existing chunk-size warning. The browser tests cover the A-to-B handoff, the bold actors across all eight steps and the 100-chicken label. Checked the Batch, Evidence and Trace copy at 1440, 390 and 320 CSS px in Chrome. Phones were emulated. [Batch](references/screenshots/page04/company-example/desktop-batch.png) · [Phone Trace](references/screenshots/page04/company-example/phone-trace.png)

## 28 November 2026 · Page 04 tabletop company labels

`npm run lint` and `npm test -- --reporter=list` passed. The latter checked TypeScript, built the production app and passed all 22 Chrome tests in 30.0 seconds. The existing Vite chunk-size warning remains. The browser suite verifies reveal and back navigation, Full kit inspection, keyboard access, reduced motion, and guidance to Company C on phones. After adjusting the Trace caption and plate placement, the checked company labels and arrows cleared the surrounding artwork at 1440, 1024, 768, 390 and 320 CSS px. Phone checks used Chrome emulation. [Evidence](references/screenshots/page04/company-nameplates/desktop-2.png) · [Trace](references/screenshots/page04/company-nameplates/desktop-8.png) · [Phone Trace](references/screenshots/page04/company-nameplates/phone-8.png)

## 28 November 2026 · Page 04 Trace correction and component explanations

`npm run lint` and `npm test -- --reporter=list` passed. TypeScript and the production build passed, and Chrome passed all 22 tests in 31.0 seconds. Vite retained its existing chunk-size warning. Verified the current-step explanations, keyboard and touch navigation, reduced motion and Full kit inspection. Checked every step’s copy and the Trace caption clearance at 1440, 1024, 768, 390 and 320 CSS px. Phone checks used Chrome emulation. [Evidence](references/screenshots/page04/component-explanations/desktop-2.png) · [Propose](references/screenshots/page04/component-explanations/desktop-5.png) · [Trace](references/screenshots/page04/component-explanations/desktop-8.png) · [Phone Trace](references/screenshots/page04/component-explanations/phone-8.png)

## 28 November 2026 · Page 04 lookup lane and reverse transitions

`npm run lint` and `npm test -- --reporter=list` passed. The final TypeScript and production build passed, and Chrome passed all 22 tests in 30.5 seconds. The existing Vite chunk-size warning remains. Checked that departing pieces and links fade, the tag stays mounted, forward keyboard navigation replays the entrance, and reduced motion removes pieces immediately. Sampled the fade and upward movement in Chrome and switched quickly between Steps 8, 1, 8 and 3 to verify the final state. Checked lookup caption clearance at 1440, 1024, 768, 390 and 320 CSS px. Phone checks used Chrome emulation. [Desktop Trace](references/screenshots/page04/trace-and-rewind/desktop-trace.png) · [Phone Trace](references/screenshots/page04/trace-and-rewind/phone-trace.png)

## 28 November 2026 · Page 04 wider framing and nameplates

`npm run lint` and `npm test -- --reporter=list` passed. TypeScript and the production build passed and all 22 Chrome tests passed in 31.5 seconds. The existing Vite chunk-size warning remains. Chrome checks at 1440, 1024, 768, 390 and 320 CSS px confirmed the wider default and reset zoom, the certificate nameplate centering, and clearance around Company C and its lookup. Phone checks used Chrome emulation. [Tabletop](references/screenshots/page04/wider-framing/tabletop.png) · [Phone Trace](references/screenshots/page04/wider-framing/phone-trace.png)

## 28 November 2026 · Page 04 roles, labels and ledger

`npm run lint` and `npm test -- --reporter=list` passed. TypeScript and the production build passed and all 22 Chrome tests passed in 32.1 seconds. The existing Vite chunk-size warning remains. Verified the three new role names, the receipt nameplate above the artwork, the two-line Contract checks nameplate, and label and arrow clearance. Checked Steps 3, 5 and 8 at 1440, 1024, 768, 390 and 320 CSS px in Chrome, with phone emulation at the two smallest widths. [Tabletop](references/screenshots/page04/role-and-label-layout/tabletop.png) · [Phone Trace](references/screenshots/page04/role-and-label-layout/phone-trace.png)

## 28 November 2026 · Page 04 Distributor caption

`npm run lint` and `npm test -- --reporter=list` passed. TypeScript and production build passed, and all 22 Chrome tests passed in 31.7 seconds. The existing Vite chunk-size warning remains. Verified the caption in Trace and Full kit and that the Trace to batch arrow still leads to M01. Checked label alignment, connector clearance and caption fit at 1440, 1024, 768, 390 and 320 CSS px. Phone checks used Chrome emulation. [Tabletop](references/screenshots/page04/distributor-caption/tabletop.png) · [Phone Trace](references/screenshots/page04/distributor-caption/phone-trace.png)

## 28 November 2026 · Page 04 fixed-frame walkthrough

`npm run typecheck`, `npm run lint` and `npm test -- --reporter=list` passed. The production build retained its existing Vite chunk-size warning. All 22 Chrome tests passed in 39.6 seconds. Verified that each of the eight steps holds the same viewport size and fits its shown pieces at 1440, 1024, 768, 390 and 320 CSS px. At 1440 × 900 the SVG stayed 826 × 540 CSS px. A normal-motion jump from Batch to Trace produced 27 distinct camera frames. Reduced motion, phone touch navigation and Full kit keyboard inspection passed. Phone checks used Chrome emulation. [Opening](references/screenshots/page04/fixed-frame/desktop-step-1.png) · [Trace](references/screenshots/page04/fixed-frame/desktop-step-8.png) · [Phone Trace](references/screenshots/page04/fixed-frame/phone-step-8.png)

## 28 November 2026 · Page 05 opening-step planning

`npm test -- --reporter=list tests/batch.spec.ts tests/receipt.spec.ts` passed TypeScript, the production build and both existing batch and receipt checks. The existing Vite chunk warning remains. Page 05 tests are defined in the first-step proposal and apply after implementation. [Acceptance criteria](DEVELOPMENT_PROGRESS.md#page-05-first-step-proposal--28-november-2026)

## 28 November 2026 · Page 05 setup and batch selection

`npm run lint` and the production TypeScript build passed. The 25-test Chrome suite passed, including Page 01 and Page 04 regressions. After adjusting the Page 05 opening camera, all three focused Page 05 tests passed again. They cover navigation, eligible and ineligible participants, keyboard selection and focus return, reset, planned steps, emulated phone touch with reduced motion, and HTML selection when WebGL is unavailable. Manual Chrome checks also selected the model itself by pointer at 1440 CSS px and verified nameplate fit and selection at 768, 390 and 320 CSS px. The existing Vite chunk warning remains. [Desktop](references/screenshots/page05/setup/desktop.png) · [Phone](references/screenshots/page05/setup/phone-selected.png)

## 28 November 2026 · Page 05 full illustrated walkthrough

Lint, TypeScript and the production build passed. All 29 tests passed in the full Chromium suite, including Page 01 and 04 regressions. The seven focused production and Page 05 tests passed again after aligning the classroom ledger index with Page 04. Checked independent SHA-256 calculations for both methods, invalid signatures, missing and altered evidence, unavailable evidence, candidate staging and invalidation. The Chrome walkthrough completed all seven steps at 1440, 1024, 768, 390 and 320 CSS px with stable frame height and no detected label or route collisions. Phone checks used Chrome emulation. Also confirmed the visible rejected and withheld states with altered modern evidence. The existing Vite chunk warning remains. [Validation](references/screenshots/page05/complete/desktop-step-6.png) · [Candidate](references/screenshots/page05/complete/desktop-step-7.png) · [Phone](references/screenshots/page05/complete/phone-step-7.png)


## 28 November 2026 · Page 06 Request planning

Reviewed the Page 05 candidate staging code and the original PBFT normal-case description against the Page 06 plan. This was a specification change. The Page 06 acceptance tests will apply when the Request step is built. [Request acceptance](DEVELOPMENT_PROGRESS.md#page-06-first-step-proposal--28-november-2026)

## 28 November 2026 · Page 06 full PBFT walkthrough

Lint, TypeScript and the production build passed. All 33 tests passed in the full Chromium suite in 41.9 seconds. The four focused PBFT tests passed again after adding explicit local replica tips. Checked distinct matching prepare and commit senders, valid replies, rejection of malformed candidate data, one- and two-withholding cases, and replay leaving the staged result intact. Ran the actual Page 05 workflow and opened Page 06 with the same candidate digest. The five phases kept a constant frame height without label or route collisions at 1440, 1024, 768, 390 and 320 CSS px. Phone checks used Chrome emulation. Verified that a normal-motion request packet moves and reduced motion renders static routes. The existing Vite chunk warning remains. [Commit](references/screenshots/page06/complete/desktop-step-4.png) · [No quorum](references/screenshots/page06/complete/desktop-no-quorum.png) · [Phone](references/screenshots/page06/complete/phone-step-5.png)

## 28 November 2026 · Page 06 final Reply and restart

`npm run lint` passed. `npm test -- --reporter=list` passed the TypeScript and production build and all 33 tests in Chrome in 47.5 seconds. Verified the applied counts, zero replies in the withheld run, keyboard focus on the result and after restart, replay and backward review preserving the result, and another scenario resetting the run. A manual Page 05 run produced the same digest in the Page 06 result. The reduced-motion 320 CSS px phone emulation showed the three-of-four outcome without horizontal overflow. The existing Vite chunk-size warning remains. [Applied](references/screenshots/page06/final-review/desktop-reply.png) · [Withheld](references/screenshots/page06/final-review/desktop-withheld.png) · [Phone](references/screenshots/page06/final-review/phone-reply.png)

## 28 November 2026 · Page 07 full ledger walkthrough

`npm run lint`, `npm run typecheck` and `npm test -- --reporter=list` passed. The test command built the production app and ran all 37 Chrome tests in 49.3 seconds. The Page 07 checks cover the exact digest from an actual Page 05 → 06 → 07 run, the original and sandbox SHA-256, the earlier dispatch anchor, rejected handoff data, validator tips, no quorum, one displayed append and a read-only trace. Verified keyboard focus, reduced motion, touch and reset. The eight scenes kept a fixed frame at 1440, 1024, 768, 390 and 320 CSS px with no detected label overlaps, clipping or connector crossings. Confirmed motion during normal replay. Phone checks used Chrome emulation and the Vite build retained its existing chunk-size warning. [Sandbox](references/screenshots/page07/complete/desktop-step-4.png) · [Appended](references/screenshots/page07/complete/desktop-step-6.png) · [Withheld](references/screenshots/page07/complete/desktop-withheld.png) · [Phone trace](references/screenshots/page07/complete/phone-trace.png)

## 28 November 2026 · Page 08 complete failure walkthrough

`npm run lint`, `npm run typecheck` and `npm test -- --reporter=list` passed. The test command built the production app and ran all 42 Chrome tests in 1.2 minutes. Page 08 coverage includes all eleven seven-step cases, both SC07 decisions, the appended block’s SHA-256 and previous hash, state isolation, the Page 07 entry link, keyboard focus, touch and reduced motion. A delayed-digest browser check confirmed that switching scenarios during evaluation discards the old result. Visual checks covered all eleven scenarios on desktop and six representative scenarios per width at 1024, 768, 390 and 320 CSS px. No clipping, label overlap, connector crossing or frame-height changes were detected. Normal replay animated a packet. Phone checks used Chrome emulation and the existing build chunk warning remains. [Rejected](references/screenshots/page08/complete/desktop-forged.png) · [Withheld](references/screenshots/page08/complete/desktop-two.png) · [Recall](references/screenshots/page08/complete/desktop-contamination.png) · [Phone](references/screenshots/page08/complete/phone-hold.png)

## 28 November 2026 · Lecturer mockup foundations

`npm run lint`, `npm run typecheck` and `npm test -- --reporter=list` passed. The full test command built the production app and ran all 43 Chrome tests in 55.6 seconds. Verified all eight routes, Page 01’s credential and SHA-256 comparisons, the custody gap, Page 02’s certification branch and lot lookup, both Page 03 evidence previews, the selected method in Page 05, focus return, playback, touch, and the WebGL-free and reduced-motion views. Checked all foundation scenes and both evidence branches at 1440, 1024, 768, 390 and 320 CSS px with fixed frame dimensions and no detected clipping, overlap, overflow or connector crossings. Normal replay moved a record packet. Phone checks used Chrome emulation. [New introduction](references/screenshots/page01/classroom-mockup/desktop-step-1.png) · [Authority](references/screenshots/page02/classroom-mockup/desktop-step-2.png) · [Evidence preview](references/screenshots/page03/classroom-mockup/desktop-assisted-step-6.png)

## 28 November 2026 · Foundation actor model refinement

Lint and TypeScript passed. The production build and all 43 Chrome tests passed. The eight focused foundations and introduction tests passed again after the final mobile route-spacing adjustment. Checked the seven scenes that use the new models at 1440, 1024, 768, 390 and 320 CSS px. The three label colours were distinct with no detected clipping, overlap, connector crossings or horizontal overflow. Verified keyboard and emulated phone touch inspection and focus return. [Tabletop detail](references/screenshots/page01/actor-models/tabletop.png) · [Phone](references/screenshots/page01/actor-models/phone.png)

## 28 November 2026 · Carrier, nameplates and connector review

Lint and the production build passed, including TypeScript. All 44 Chrome tests passed in 58.4 seconds. The new test makes sure the batch and certificate approach the receipt separately at desktop and phone widths. A separate browser audit checked 133 step and scenario views per width at 1440, 390 and 320 CSS px, including Full kit, both Page 03 tracks, all PBFT phases of the successful run and all eleven failure scenarios. The settled views had no detected artwork or nameplate crossings, clipping or horizontal overflow in the sampled routes. Phone checks used emulation. [Transport](references/screenshots/connector-review/page2-step5-1440.png) · [Trace](references/screenshots/connector-review/page4-step8-1440.png) · [Ledger on phone](references/screenshots/connector-review/page7-append-390.png)

## 28 November 2026 · Tabletop click feedback

Lint and the production build passed, including TypeScript. All 45 Chrome tests passed. Verified that the canvas click has no outline, each model hit area stays transparent, the zoom buttons suppress the touch flash, and keyboard focus marks the existing nameplate or zoom controls. Desktop mouse and emulated phone touch checks covered all eight diagrams, including Full kit. On Page 01, the tabletop screenshots matched pixel for pixel before and after clicking the canvas and selecting the Supplier at 1440 and 390 CSS px. [Desktop](references/screenshots/tabletop-click/desktop-selected.png) · [Phone](references/screenshots/tabletop-click/phone-selected.png)

The later hover refinement passed lint and all 45 Chrome tests, including the production build. Verified the underline appears on pointer entry, clears on exit and does not select the component. Additional desktop and emulated phone checks covered all eight modules. [Hover preview](references/screenshots/tabletop-hover/supplier-hover.png)

The artwork hover revision passed lint, the production build and all 45 Chrome tests. The updated test checks the halo, stable model bounds, a plain nameplate and clear click hit areas. Desktop Chrome and emulated phone checks covered all eight modules. [Artwork hover preview](references/screenshots/tabletop-artwork-hover/supplier-hover.png)

## 28 November 2026 · Advanced diagram card placement

`npm run lint` and `npm test -- --reporter=list` passed. The test command built the production app, including TypeScript, and ran all 48 tests. It checked full-height diagrams, keyboard zoom and reset, and the card after a Page 08 scenario change. A separate Chrome audit measured 388 step and scenario views at 1440, 1024, 390 and 320 CSS px, plus eight zoomed views. The measured cards cleared the visible models, labels and routes, and diagram height stayed fixed. Live resize and forward and backward consensus checks preserved the diagram geometry. Phone checks used emulation. [Forged certificate](references/screenshots/diagram-corner-cards/page08-desktop.png) · [Consensus replies](references/screenshots/diagram-corner-cards/page06-reply-desktop.png) · [Phone](references/screenshots/diagram-corner-cards/page08-phone.png)

## 28 November 2026 · Fixed-height Consensus cards

Lint, TypeScript, the production build and all 48 tests passed. The updated Page 06 test checks the upper-right cards, the full frame and the timeline position when entering Prepare and Reply. The phone test checks all five phases. A separate Chrome audit checked 99 layouts across eight browser sizes, including ordinary and withheld rounds, steps before and after actions, and zoomed Reply views. No card added height or covered the controls. At standard zoom, the cards cleared the measured artwork, labels and routes. At high zoom, parts of the artwork can pass behind a card. Phone checks used emulation. [Prepare](references/screenshots/page06/pinned-cards/desktop-prepare.png) · [Reply](references/screenshots/page06/pinned-cards/desktop-reply.png) · [Phone](references/screenshots/page06/pinned-cards/phone-prepare.png)

## 28 November 2026 · BlocKit guide, welcome and wheel zoom

`npm run lint`, the production build with TypeScript, and all 52 tests passed. Tests cover nine routes and existing handoffs, all 15 guide selections, the seven business modules and ten protocol rules, splash dismissal with Enter and Escape, reduced motion, and focused wheel zoom with normal scrolling. An additional Chrome run zoomed in and out on all nine canvases without changing canvas height. A visual audit measured 75 guide layouts at 1440, 1024, 768, 390 and 320 CSS px with no detected overlap or horizontal overflow at standard zoom. The production build served all nine routes, lazy assets, favicon and the guide handoff under a local repository subpath. Phone checks used emulation. [Guide](references/screenshots/welcome-and-kit-guide/guide-supplier.png) · [Phone](references/screenshots/welcome-and-kit-guide/guide-phone.png) · [Welcome](references/screenshots/welcome-and-kit-guide/welcome.png)

## 28 November 2026 · Beige welcome

Lint and the production build passed. All 53 tests passed, including the generated image, automatic dismissal, keyboard skip, reduced motion and the failed-image fallback. The browser audit checked the loader at 1440, 390 and 320 CSS px and confirmed that it appears after upgrading from the earlier splash. Phone checks used Chrome emulation. [Desktop](references/screenshots/welcome-beige/desktop.png) · [Phone](references/screenshots/welcome-beige/phone.png)

### ImageGen prompt

Built-in ImageGen produced the transparent logo. The web asset is an 11 KB WebP. [Logo](public/poh-blockchain.webp)

> Generate a single original transparent-background raster brand mark for Proof of Halal (POH), an educational blockchain kit. Show three chunky linked record blocks ascending from left to right, each a simple isometric cube drawn as clean flat 2D vector-like artwork. Use pastel sage, soft blue and pale lavender with consistent dark evergreen outlines and slightly darker side faces. Two short visible connectors clearly join the blocks; a tiny record notch on each top face gives the cubes character. Make it a balanced, compact silhouette about 1.8 times as wide as tall, crisp and readable at small sizes, centered with a small clean transparent margin. The mark will sit on a warm beige website. Absolutely no text, initials, wordmark, frame, box behind the mark, glow, cast shadow, gradients, coins, cryptocurrency symbols, badges or official halal seals. Output the logo artwork alone with real alpha transparency.


## Single-screen desktop lessons

Lint, TypeScript, the production build and all 54 tests passed. The desktop layout regression checks that the document fits the viewport and that the timeline and step controls are visible at 1366 × 768 and 1024 × 768. All nine opening views were also checked at 1440 × 900, 1366 × 768, 1280 × 720 and 1024 × 768. The browser walkthrough sampled 284 step states across four desktop dimensions. Dense record panels and some below-diagram cards still scroll inside their own areas. The phone checks used emulation. [Introduction](references/screenshots/desktop-single-screen/introduction.png) · [Overall BlocKit](references/screenshots/desktop-single-screen/overall.png) · [Consensus](references/screenshots/desktop-single-screen/consensus.png)


## 29 November 2026 · Page 04 preview fit

Checked all 15 company and component selections at six viewport sizes in Chrome. The card fit in the canvas and the preview had no vertical overflow in all 90 checks. A separate browser check at 125% display scale verified Zoom in, Reset view and Inspect Batch ID tag. The phone check used emulation. [Wide preview](references/screenshots/desktop-single-screen/guide-no-scrollbar.png)

Lint, the production build and all 54 tests passed on the final run. The desktop regression checks that the preview has no vertical overflow and keeps the Inspect action in view.

## 29 November 2026 · Pages 06–09 fixed-frame detail cards

Moved desktop step cards into open positions within the existing diagram surface, so a card does not create a second row or expand the scene. The placement responds to visible component and label bounds, zoom controls, step content and resize. Kept the compact layout behavior. Added a Page 06 Validate regression for bounded scene height and card containment. `npm test -- --reporter=list`: 54 passed. `npm run lint`: passed. `npm run build` (includes TypeScript): passed. Browser captures show Page 06 Validate, Page 07 Reply, Page 08 Append and Page 09 Outcome. Phone checks use Playwright mobile viewport emulation. [Page 06](references/screenshots/advanced-card-fit/page06.png) · [Page 07](references/screenshots/advanced-card-fit/page07.png) · [Page 08](references/screenshots/advanced-card-fit/page08.png) · [Page 09](references/screenshots/advanced-card-fit/page09.png)
