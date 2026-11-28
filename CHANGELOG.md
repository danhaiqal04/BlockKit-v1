# Changelog
2026-11-27 — Planning baseline: confirmed POH identity, sequential development, eight-page roadmap, proposed 12-group simplified kit, reference screenshots and original assignment sources bundled. Earlier master brief/diagrams retained under archive, not controlling current scope. No code or implementation approvals yet. Future changes require explicit approval and affected-file notes.

27 November 2026 · Reviewed the public references and original course materials. Added two browser captures and updated the progress and testing logs. Danish cancelled the written report. Page 01 shell approval is pending.

## 27 November 2026 · Page 01 shell ready for review

Added the local Vite/TypeScript setup and dependency lock, React shell and Page 01 metadata in `src/`, a procedural R3F tabletop and camera controls, the original POH header treatment, shared shell styles, and a browser test suite. Added desktop and mobile screenshots under `references/screenshots/page01/` and the M03 proposal in `specs/MODEL_REGISTRY.md`. Updated progress and testing records. No lesson model, deployed site or lesson step in this milestone.

## 27 November 2026 · First M03 part

Added the reusable certificate body in `src/models/CertificateBody.tsx`. Registered its ID in `src/lesson.ts`, rendered the body in `src/Tabletop.tsx` and updated the caption and inspector copy in `src/App.tsx`. Updated `tests/shell.spec.ts`, the model registry, progress and test logs. Three review images are under `references/screenshots/page01/m03-body/`. Awaiting body approval.

## 27 November 2026 · M03 face markings

Added flat lettering to the existing `src/models/CertificateBody.tsx` model. The face, caption and accessible description share the three field values defined in `src/lesson.ts` through `src/App.tsx` and `src/Tabletop.tsx`. Updated `tests/shell.spec.ts` for the caption and WebGL fallback. Updated the registry, progress and test log. Current captures are in `references/screenshots/page01/m03-face-markings/`. The raised seal awaits approval.

## 27 November 2026 · Page 01 introduction ready for page review

- Completed the [M03 certificate](src/models/CertificateBody.tsx), [M04 receipt](src/models/TransactionDocument.tsx) and [M01 batch tag](src/models/BatchCard.tsx). Shared platforms, record outlines and printed faces live in `src/models/`. The new presentation follows Danish’s request for clearer forms, colours and directional lines.
- Connected the [five lesson snapshots](src/lesson.ts) to the [3D tabletop](src/Tabletop.tsx), [reference paths](src/models/SceneFlow.tsx), [lesson clock](src/useLessonPlayer.ts), timeline and component inspectors. The three record modules in `src/` implement credential checks, receipt hashing and custody comparisons.
- Updated [Page 01 progress](DEVELOPMENT_PROGRESS.md), the [model registry](specs/MODEL_REGISTRY.md), design notes and local run instructions. The [test log](TESTING_LOG.md) includes browser checks, domain checks and six review images. Danish’s next decision is Page 01 acceptance.

## 27 November 2026 · Page 01 approved and Page 02 farm proposed

Danish accepted the revised introduction. The [farm specification](specs/MODEL_REGISTRY.md#poultry-farm-on-page-02) describes the first participant, reuse of M01, origin and custody at registration, the registration arrow, inspector wording and acceptance tests. The [development tracker](DEVELOPMENT_PROGRESS.md) records the approval and the next visual milestone.

## 28 November 2026 · Page 04 Step 01 ready for review

The [guided opening](src/components/KitReview.tsx) uses the existing batch tag on a dedicated tabletop view. [Page 04 framing](src/KitTabletop.tsx) and the [shared stage](src/TabletopStage.tsx) give the opening a fixed angle with zoom and reset. **Full kit** restores the overview of all twelve pieces. Updated [browser coverage](tests/kit-review.spec.ts) and captured the [opening scene](references/screenshots/page04/step01/desktop.png). The proposed evidence reveal awaits approval.

## 28 November 2026 · Page 04 walkthrough ready for flow review

Completed the eight [focused tabletop scenes](src/KitTabletop.tsx) with the original twelve pieces. The [walkthrough panel](src/components/KitReview.tsx) shows the current explanation automatically. The guided view uses [flat arrows](src/models/KitConnections.tsx) and a fixed angle. **Full kit** is available from each step for object inspection. Captures and the production browser run are in the [test log](TESTING_LOG.md).

## 28 November 2026 · Page 04 Step 02 evidence handoff

Carried CHK-001 into Evidence and connected it to the clipboard and document store. The Step 02 models sit directly on the grid. A flat certificate reference floats above the path and the walkthrough panel shows its fictional scope. [Step 02 review image](references/screenshots/page04/step02-handoff/desktop.png)

## 28 November 2026 · Page 04 illustrated redesign

Rebuilt all eight scenes and the twelve-piece overview as original [SVG illustrations](src/models/KitIllustration.tsx) on a shared grid. The [diagram](src/KitTabletop.tsx) holds carried pieces in view, brings new pieces down into place and draws rounded arrows between them. Replaced the guided labels with Batch 2411 and Receipt 1042 and added Dindings Poultry Processing as Malaysian industry context. The certificate appears as a sample document with fictional scope. [Evidence view](references/screenshots/page04/illustrated/evidence.png)

## 28 November 2026 · Page 04 cumulative walkthrough

Kept introduced pieces and connections on one board across all eight steps. Added labels to selected paths, two-way peer arrows and a trace route around the board’s edge. On phones, stepping or playback brings the current piece into view. [Completed diagram](references/screenshots/page04/cumulative/trace.png)

## 28 November 2026 · Page 04 angled tabletop pilot

Prototyped a fixed ground projection for Evidence and Sign in [KitTabletop](src/KitTabletop.tsx), using the existing art and cumulative flow. Arranged the inputs around the receipt with three diagonal connections and tested both desktop and narrow layouts. [Sign preview](references/screenshots/page04/angled-preview/sign.png)

## 28 November 2026 · Page 04 labels and illustration corrections

Moved the evidence-store nameplate above the store, angled connector captions along their arrows, and clarified the flock-tag and signing-wallet drawings. [Corrected Sign preview](references/screenshots/page04/angled-labels/sign.png)

## 28 November 2026 · Full angled Page 04 walkthrough

Extended the approved projection and path captions through the complete cumulative walkthrough and Full kit. Added the certificate timing cue in Evidence and routed Trace around the board back to the flock tag. [Completed board](references/screenshots/page04/angled-walkthrough/trace.png)


## 28 November 2026 · Page 04 walkthrough roles

Put the participant or system in bold at the start of each explanation and clarified the checks in the Propose step. [Evidence screenshot](references/screenshots/page04/actor-labels/desktop.png)


## 28 November 2026 · Page 04 company example

Named the supplier farm Company A, the receiving slaughterhouse Company B and the downstream buyer Company C. Preserved the industry reference and labeled the opening flock as 100 chickens.


## 28 November 2026 · Page 04 tabletop company labels

Added progressive nameplates for the supplier farm, receiving slaughterhouse, and distributor. Labeled the delivery and added a dashed ledger lookup for Company C. [Trace](references/screenshots/page04/company-nameplates/desktop-8.png)


## 28 November 2026 · Page 04 Trace and component explanations

Aligned the Trace lookup caption and attached the connector to Company C and the ledger. Added concise component explanations to each guided step, including separate notes for business checks and protocol rules.


## 28 November 2026 · Page 04 reverse navigation

Moved the continuous Company C lookup into the marked lane. Added reverse exit motion for departing models, nameplates and links. Clarified which intake records Company B provides and what the issuer and POH provide.


## 28 November 2026 · Page 04 home framing

Set the wider tabletop view as the opening and reset zoom. Repositioned Company C and its lookup connector and centered the Halal certificate nameplate.


## 28 November 2026 · Page 04 role and model labels

Replaced the lettered company names with Supplier, Slaughter House and Distributor. Moved the Intake receipt nameplate above the illustration, stacked Contract checks, tightened the ledger shadow and aligned the lookup arrow to the new nameplate and the ledger.


## 28 November 2026 · Page 04 Distributor caption

Replaced the separate Lookup connector with “Looks up Batch 2411” under Distributor, above the ledger. Retained the Trace to batch connector.


## 28 November 2026 · Page 04 fixed-frame camera

Kept the tabletop at a stable height during the walkthrough. The view now eases between progressively wider board frames while using the existing placements, routes and entrance and exit animations.


## 28 November 2026 · Page 05 planning

Moved planning to Transaction & Smart Contract at Danish’s request. Recorded the Step 01 proposal to select Batch 2411 and the Slaughter House, with Page 04 copy refinements deferred.


## 28 November 2026 · Page 05 setup

Opened Transaction & Smart Contract in the module library. Added the fixed orthographic tabletop, reusable Batch 2411 tag, participant selection, inspector and seven-step timeline. Steps 02–07 are marked as planned.


## 28 November 2026 · Page 05 complete illustrated walkthrough

Reused the Page 04 fixed-frame illustrations for all ten Page 05 pieces. Added evidence collection and SHA-256, transaction drafting, simulated signing, pending submission, SC03 and protocol checks, and candidate preparation. Kept non-applicable contract modules available as references and saved eligible proposals for the browser session.


## 28 November 2026 · Page 06 planning

Defined the Request step using the Page 05 candidate, the production request and the four existing validator illustrations. Proposed directional message packets and validator statuses as details of the existing validator group.


## 28 November 2026 · Page 06 PBFT walkthrough

Opened PBFT Consensus in the module library. Added the five-phase simulated exchange with animated packets, inspectable validators and message logs, three fault scenarios, Page 05 candidate verification, and per-replica application results.

## 28 November 2026 · Page 06 ready for review

Finished the Reply step in `src/components/ConsensusLesson.tsx` with applied replica counts, the withheld outcome and another-scenario action. The timeline shows completion. Added keyboard, restart and read-only review assertions to `tests/consensus.spec.ts`. Captures are in `references/screenshots/page06/final-review/`.

## 28 November 2026 · Page 07 Blockchain Ledger

Opened the eight-step ledger walkthrough with block inspection, canonical SHA-256 and sandbox verification, Page 06 outcome review, append animation, replica tips and batch trace. Added `src/ledger.ts`, `src/LedgerBoard.tsx`, `src/components/LedgerLesson.tsx` and `tests/ledger.spec.ts`. The shared classroom baseline now links to Genesis for new runs and recognises older dispatch-anchored sessions. Withheld runs store a review snapshot separately from successful application results. [Page 07 test log](TESTING_LOG.md)

## 28 November 2026 · Page 08 Contract Failure & Fraud

Opened eleven case studies with seven guided steps each. `src/failureScenarios.ts` describes the cases and `src/failure.ts` evaluates their sandbox outcomes with production checks, SHA-256 and simulated PBFT. Added the illustrated board, inspectors, hold and recall choices, a Page 07 handoff link and browser coverage in `tests/failure.spec.ts`.

## 28 November 2026 · Foundations mockup complete

Rebuilt Page 01 in the current illustrated style and opened all stages of Pages 02 and 03. `src/foundations.ts` holds the step content and source links. `FoundationLesson.tsx`, `FoundationBoard.tsx` and `FoundationArt.tsx` provide the shared view and actor illustrations. Added the consumer lookup, SHA-256 previews and Page 03 evidence-method handoff to Page 05. The current PBFT and contract rules remain the classroom simulation. Added coverage in `tests/foundations.spec.ts` and updated the introduction and navigation tests. [Review captures](DEVELOPMENT_PROGRESS.md#foundations-mockup-work-order--28-november-2026)

## 28 November 2026 · Supplier, Slaughter House and Distributor models

Replaced the three shared foundation actor illustrations with distinct projected geometry and sage, blue and apricot palettes. Matched their label tints and adjusted route ends to clear the wider footprints. [Desktop](references/screenshots/page01/actor-models/desktop.png) · [Phone](references/screenshots/page01/actor-models/phone.png)

## 28 November 2026 · Carrier and route refinement

Redrew the carrier in `SupplyActorArt.tsx`, spaced the company nameplates, refined the shared arrowheads and rounded bends, and gave the receipt and phone ledger clearer route approaches. Reviewed the diagrams across all eight pages. [Review details](DEVELOPMENT_PROGRESS.md#carrier-nameplate-and-connector-refinement--28-november-2026)

## 28 November 2026 · Clear tabletop interaction

Removed the canvas click outline, native tap flash and coloured hover and selection rectangles. Keyboard focus uses the existing nameplate or the zoom controls. Inspector selection and the model hit areas remain available across all eight pages.

Added a fine-pointer hover cue to inspectable models. Only the existing nameplate title is underlined.

Replaced the nameplate underline with a soft teal halo on the illustration.

## 28 November 2026 · BlocKit artwork and close framing

Redrew the hen on the flock ID tag, added an open receipt pocket to the pending tray and gave the evidence store a folder badge. Page 04 now follows the relevant components in Agree, Append and Trace. The stage supports drag and keyboard panning from those steps, with earlier pieces returning to normal contrast when the view pans. [Review captures](references/screenshots/page04/art-and-focus/)

## 28 November 2026 · Flock ID tag simplification

Removed the chicken illustration from the shared M01 tag, enlarged its batch ID and centered the two text fields beside the eyelet. [Updated tag](references/screenshots/page04/plain-flock-tag/desktop.png)

## 28 November 2026 · Linked ledger redesign

Redrew the shared ledger with separate numbered record blocks, previous-hash arrows and a sage highlight for the newly appended block. Reused the block artwork in the detailed history. The trace and sandbox ledgers use recorded hash references to determine where to show arrows. [Ledger screenshots](references/screenshots/page04/linked-ledger/)

## 28 November 2026 · Page 04 ledger spacing

Raised the Linked ledger nameplate and lowered the shadow in the tabletop. [Updated placement](references/screenshots/page04/ledger-spacing/desktop.png)

## 28 November 2026 · Supplier and batch handoff

Reused the Supplier farm on Page 04, placed the smaller Batch ID tag above it, and echoed Batch 2411 on the receiving clipboard. The delivery path starts at the farm and the trace path points back to the tag. [Delivery preview](references/screenshots/page04/supplier-and-batch/desktop-evidence.png)

## 28 November 2026 · Supplier tag refinement

Reduced the tag and rotated its outline downward with upright lettering. The Trace to Supplier arrow now ends beside the farm. [Updated endpoint](references/screenshots/page04/supplier-tag-refinement/desktop-trace-supplier.png)

## 28 November 2026 · Plain-language walkthrough preview

Rewrote Page 04 Step 1 as two short bullets naming the Supplier, Batch ID tag and Slaughter House. The component note explains why the tag is used at receiving. [Preview](references/screenshots/page04/plain-language/desktop-panel.png)

## 28 November 2026 · Plain-language walkthrough rollout

Applied the approved bullet format to the guided panels on Pages 01–08, including both production evidence methods and all eleven failure scenarios. Bold actor and component names match the tabletop. Technical records, rule checks and official reference links remain available. [Checks example](references/screenshots/plain-language-walkthrough/page04-desktop-checks.png)

## 28 November 2026 · Detail cards and connector corners

Moved the Page 04 Batch ID tag into its Step 1 detail card and added the Slaughter House building, count and clipboard card in Step 2. Standardized routed turns across the kit as circular right-angle corners, including the Trace loop, consensus reply lanes and phone ledger links. [Page 04 examples](references/screenshots/page04/detail-cards-and-routes/)

## 28 November 2026 · Detail cards on Pages 05–08

Reused the shared Page 04 card for the transaction stages, consensus messages, ledger lookup and failure outcomes. Reused the Supplier, Slaughter House and Distributor buildings where those actors appear. The card follows the current step and shows the results of the simulation. [Review captures](references/screenshots/detail-card-rollout/)

## 28 November 2026 · Full-height tabletops on Pages 06–08

Restored the standard diagram height and set the detail cards immediately below the tabletop. [Updated layout](references/screenshots/full-size-tabletops/page06-desktop.png)

## 28 November 2026 · Detail card placement and diagram titles

Moved the cards on Pages 05–08 into Step details and gave the diagrams lesson-specific titles. [Consensus flow](references/screenshots/diagram-details-panel/page06-desktop.png)

## 28 November 2026 · Cards inside the diagram on Pages 05–08

Returned the lesson cards to the diagram. The card prefers the lower right, moves to an open spot as needed, and sits below narrow or crowded views. The grid and zoom use the full diagram area. [Forged certificate](references/screenshots/diagram-corner-cards/page08-desktop.png) · [Consensus replies](references/screenshots/diagram-corner-cards/page06-reply-desktop.png)

## 28 November 2026 · Fixed-height Consensus cards

Pinned Prepare and Reply to the upper right of the canvas and kept all Page 06 cards inside the diagram. Compact views have stacked zoom controls on the left. [Prepare](references/screenshots/page06/pinned-cards/desktop-prepare.png) · [Reply](references/screenshots/page06/pinned-cards/desktop-reply.png)

## 28 November 2026 · BlocKit guide, wheel zoom and welcome

Added the Page 04 component guide and moved the overall walkthrough and the advanced lessons to Pages 05–09. The guide reuses the existing actor and record artwork. Added Ctrl + mouse-wheel zoom on focused diagrams, an animated welcome with the POH blockchain logo, and relative production asset paths for static hosting. [Guide](references/screenshots/welcome-and-kit-guide/guide-supplier.png) · [Welcome](references/screenshots/welcome-and-kit-guide/welcome.png)

## 28 November 2026 · Beige welcome

Replaced the welcome screen with a beige loader that opens the introduction automatically. The generated transparent blockchain logo is used for the splash, header and favicon. [Desktop](references/screenshots/welcome-beige/desktop.png) · [Phone](references/screenshots/welcome-beige/phone.png)

## 28 November 2026 · Single-screen desktop lessons

Fitted the shared desktop workspace to the viewport and applied JetBrains Mono to titles and navigation. The Page 04 guide keeps its extended notes within the right panel. [Introduction](references/screenshots/desktop-single-screen/introduction.png)

## 29 November 2026 · Page 04 preview fit

Sized the desktop canvas from the preview panel’s available height, eliminating the inner scrollbar. [Page 04 preview](references/screenshots/desktop-single-screen/guide-no-scrollbar.png)

## 29 November 2026 · Fixed-frame cards on Pages 06–09

Detail cards now fit within the existing desktop diagram surface without expanding its height or displacing the lesson timeline. Placement follows open diagram space as steps, scenarios, zoom and viewport change. Added a Page 06 bounded-canvas regression. [Page 06 Validate](references/screenshots/advanced-card-fit/page06.png) · [PBFT Reply](references/screenshots/advanced-card-fit/page07.png)
