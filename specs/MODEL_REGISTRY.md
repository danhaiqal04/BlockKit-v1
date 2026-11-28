# Core model registry

The new Page 04 guide previews all twelve existing model groups and the three company illustrations. Cards show M01 for the Supplier, M11 for the Slaughter House and M10 for the Distributor lookup. M06, M07 and M08 link to separate explanations of business checks, network rules and simulated PBFT. Earlier entries below retain the page numbers used when they were written. The overall walkthrough is now Page 05, followed by Transaction on 06, PBFT on 07, Ledger on 08 and Failure on 09.

The [welcome blockchain logo](../public/poh-blockchain.webp) is project branding outside the twelve instructional models.

The shared desktop layout fits the illustrated models and timeline to the viewport. The model guide puts extended business, protocol and PBFT explanations in its right panel. Its preview fits the model, card and Inspect action in the remaining height.

Twelve groups are the current baseline; subentities still get their own explanation. All are procedural 3D geometry, pastel with dark outlines, sized consistently, clickable. Choose one model at a time; add user approval/status and actual component path after review. For each group, use a familiar metaphor inspired by Dr. Irni, not a literal implementation claim.

| ID / model | Appearance and entity represented | Key properties / rationale | Interaction, input → output, failure |
|---|---|---|---|
| M01 Poultry batch card | Sturdy rectangular card, batch ID/QR-like marker and quantity badge; non-monetary digital asset identity | Identifiable, traceable, portable reference, verifiable; card makes provenance inspectable, not a coin or bearer money | Select batch → inspect origin, current custodian, quantities/lineage/status; status changes only on committed event; duplicate registration blocked |
| M02 Wallet & keys | Transparent lockbox, lid, padlock, public-key card, protected private-key compartment | Credential management and protected access; public key shareable, private key secret, password local protection; never show real secrets | Demo unlock → sign transaction via private key; public key verifies; wrong password prevents demo unlock; mutation invalidates signature |
| M03 Halal certificate | Document with fictional seal and label DEMO, issuer/ID/validity/scope/signature | Verifiable issuer and authenticity, durable reference; no real halal logo; signature is not physical truth | Click/open → inspect registry status, signature and scope; forged/expired/revoked or scope mismatch fails applicable check |
| M04 Transaction | Blue document card/moving data packet, signed stamp and timestamp | Structured, attributable, integrity-checkable, ordered; envelope for event data | Create from batch/evidence → sign and submit; show fields and evidence hash; modified signed payload fails |
| M05 Pending transaction pool | Open translucent tray holding cards | Temporary queue, part-whole; not committed history; implementation choice, not PBFT requirement | Signed requests enter → eligible request selected for proposal; reject malformed requests, no claim queued means valid |
| M06 Smart contract | Compact programmable machine, entry/exit, indicator lights, module selector | Deterministic business logic; seven modules in one object | Input transaction/evidence/ledger state → condition results and proposed state; failed checks withhold approval; validators enforce same logic |
| M07 Consensus rules | Labelled drawer compartments, readable rule names (not icon-only) | Shared protocol validity; interrelated rules; thesis-inspired drawer | Select applicable rule → explanation/pass/fail; distinguish transaction, candidate block and commit rules |
| M08 Validator network | Four identical server bodies A–D, visible phase lights and peer lines | Independent operators, replicated state, agreement, fault tolerance; PBFT is messages, not a central machine | Candidate → pre-prepare/prepare/commit/reply messages; faulty nodes can withhold or disagree; quorum needed |
| M09 Block | Transparent cube with removable lid, transaction card and header/hash labels | Container/part-whole, verifiable and tamper-evident; candidate vs committed clearly distinguished | Open/explode → inspect data, previous hash, timestamp and digest; validate candidate before consensus; sandbox tamper detection |
| M10 Ledger | Linked transparent cubes, rings/links labelled with previous digest; four replica views | Link schema, ordered, replicated, tamper-evident; not one central database | Inspect history, verify hash links, compare copies; append new status, never overwrite committed history |
| M11 Oracle / evidence input | Clipboard and small monitoring device (toggle manual/modern) | External evidence bridge; attributable sources but not guaranteed true | Manual signed report or sensor record + human attestation → evidence document/reference; missing records fail, false signed input may pass |
| M12 Off-chain storage | Purple database cylinder with document drawer | Access-controlled full documents, availability dependency; hash anchor verifies integrity only | Store mock evidence → document ID + digest; compare changed document against anchor, mismatch detected |

## Related entities within groups
Password (M02): local authentication metaphor, not a blockchain consensus feature; public/private key (M02): cryptographic pair, public verification and private signing; signature (M02/M04/M03): binds signed payload to key; hash function (M04/M09/M12): SHA-256 digest, not encryption; timestamp (M04/M09): recorded time, not proof of event time; previous hash (M09/M10): links to previous block; genesis (M10): initial chain config; P2P communication (M08): peer message paths; PBFT (M08): agreement protocol. Explain separately when selected, not separate oversized stations. Prefer Web Crypto signatures with demo keys once scope approved, otherwise mark simulated verification clearly; no password/secret persistence.

Participant props (Page 02) are not counted in 12 core blockchain groups. Develop and approve individually as needed. Page 01 may reuse M03/M04/M01 early; never rebuild identical models on later pages.

## Per-model record template
ID/name | status | active page | entity | properties (including privacy limits) | image schema / metaphor | geometry/material/colour | rationale | input/output | interactions | animation steps | connection semantics | right-panel text | failure | test cases/results | source | approved version/path/date. Add explicit user approval evidence when obtained. Until then proposed only.

## M03 specification for Page 01 review

**27 November 2026.** M03 is implemented in the [fictional certificate model](../src/models/CertificateBody.tsx). Danish subsequently requested clearer standing objects, labels and connectors. The current form is specified below. Earlier assembly notes record the original design history. Page acceptance is pending.

### What the certificate represents

M03 is a pre-issued fictional credential for a particular premises and activity. It is distinct from a poultry batch, a transaction and a block. The same certificate can be referenced by multiple events within its scope. The issuer signs the credential separately from the participant who later signs a transaction. The model teaches attribution, scope, time-limited validity, registry status and integrity. Its appearance conveys none of these checks by itself.

| Proposed fixture field | Value and meaning |
| --- | --- |
| Model ID / credential ID | M03 / CERT-DEMO-001. Selection refers to the scene object, while business records refer to the credential ID. |
| Issuer / signing key reference | Orchard Demo Registry / DEMO-ISSUER-01. Only fictional public reference data is visible. |
| Holder / premises | Orchard Demo Poultry / SLH-001. |
| Activity / scope | Domestic poultry slaughter at SLH-001. A later packaging or transport event needs its own applicable evidence. |
| Valid interval | 2026-01-01T00:00:00Z inclusive to 2027-01-01T00:00:00Z exclusive. Compare with the fictional event time, initially 2026-11-27T04:00:00Z. |
| Registry and signature | Normal fixture has an active entry, trusted demo issuer and matching simulated signature. The unauthenticated fixture changes issuer trust or the signature result while retaining the same geometry. Label the check “Simulated”. |
| Privacy | Inspector shows the fictional organisation, certificate ID, scope and check results. Keep personal identifiers, signing secrets and confidential source documents out of the fixture. |

### Original geometry and assembly proposal

1. **Document body, accepted for face work.** A single matte ivory slab, approximately 1.4 × 1.9 tabletop units and 0.06 units thick, with a clipped upper corner and a dark perimeter. The silhouette and visible thickness make a paper credential recognisable when the learner orbits. Review the body at desktop and mobile scale, then stop.
2. **Face markings, ready for review.** The face carries DEMO, Poultry slaughter and CERT-DEMO-001. A flat evidence-amber rule sits above the lettering. The [three field values](../src/lesson.ts) also supply the readable caption beneath the tabletop.
3. **Demo seal, later review.** A small, raised amber rectangle carrying the word DEMO. Its purpose is to identify the teaching prop. Both normal and unauthenticated examples retain it so learners cannot guess authenticity from a stamp. Use original lettering and geometry, with no agency name, insignia or official halal mark.

Use one registry ID, one reusable model and one material scheme across later pages. The credential fields form parts of one document. The design follows the property-to-object method in Khairuddin (2019), pp. 153–158, and the descriptive labelling revision on p. 195. The credential itself comes from the POH specification.

### Interaction, motion and connections

**First proposed interaction after visual approval:** click the document, or activate an HTML “Inspect demo certificate” button with Enter or Space. Both inputs select M03 and open the same component inspector. A brief outline change marks selection. With reduced motion, show the final outline immediately. Keep the camera in place and preserve the current step. “Return to step details” clears selection and restores the originating explanation. Reviewing this interaction requires its own stop.

The later check takes the pre-issued credential, demo registry entry, event time, premises and activity as inputs. Its output is the credential ID, an overall result and a reason for each applicable check. A missing record yields “Cannot verify”; an untrusted issuer, altered signed fields, an invalid date, revocation or a scope mismatch prevents acceptance. An inspection produces no event. In later authorised lessons M04 can carry the certificate ID and M06/SC02 can evaluate it. No inspection, preview or failed check changes custody, appends a block or activates a hold.

**Proposed normal inspector text**

> Fictional halal certificate · M03  
> Orchard Demo Registry issued CERT-DEMO-001 for poultry slaughter at SLH-001. At the example event time, the registry lists it as active and the simulated issuer and signature checks pass. The credential records what the issuer attested. Establishing what happened at the premises requires inspection evidence.

Show rows for issuer, credential ID, premises, activity, validity, revocation and simulated signature. In the unauthenticated case replace the result with “Cannot accept this certificate. Its signature does not match the demo issuer record.” For an unknown issuer show “Issuer absent from the trusted demo registry.” Retain the visible reason when colour or motion is unavailable.

### Proposed acceptance tests

| Review item | Pass condition |
| --- | --- |
| Document body | Orbit reveals its thickness. The silhouette fits at 390 px and 1440 px. The tabletop contains exactly one M03 body. No subsequent subobject or lesson step is included in this review. |
| Face and seal, when each is authorised | DEMO and the ID are readable at the intended view or through the inspector. The stamp never changes into a “verified” mark. Both scenarios use the same model. |
| Selection and return | Pointer and keyboard produce identical fields. Orbiting or panning over the model never selects it on release. Return restores the same step and focus to an accessible selection control. |
| Motion and meaning | Selection is apparent through text and outline. Reduced motion produces an immediate state change. The activity remains understandable with colour removed. |
| Normal / unauthenticated | At the fixed example time and matching premises/activity, the normal fixture passes the labelled simulation. An unknown issuer or an altered signature produces the specific failed check. |
| Scope / time / revocation | Change one input at a time. Wrong premises, wrong activity, time before start, time exactly at expiry and a revoked record each prevent acceptance. The first instant of validity is accepted when all other checks pass. |
| Missing data / isolation | Missing registry record yields “Cannot verify”. Repeated selection, closing the inspector and revisiting a fixture leave the batch, ledger, page and lesson position intact. |
| Reuse / boundaries | No certificate issuance workflow, real authority lookup or secret material. Later pages reference the same credential and registry entry. |

The [original body](../references/screenshots/page01/m03-body/detail.png) and [original printed face](../references/screenshots/page01/m03-face-markings/detail.png) document the two earlier visual milestones. The later readability correction below governs the current model. The [test log](../TESTING_LOG.md) retains each milestone’s observations.

## Page 01 model set completion specifications

Danish authorised finishing the set within Page 01. The approved M03 specification above governs its teaching seal, inspector, two presentation examples and simulated registry checks. Page 01 uses the two further registry groups below. One model instance represents each entity throughout the lesson.

| Group | Form and purpose | Inputs and visible properties | Interaction, connection and expected result |
| --- | --- | --- | --- |
| M04 transaction and evidence | A pastel blue document with a folded envelope flap and raised signed tab. The envelope groups the fields of a fictional slaughterhouse receipt transaction. | A stable transaction ID, actor, event time, CHK-001, CERT-DEMO-001 and a reference digest for the original receipt. Signing is labelled simulated. | Select to inspect. Compare the original evidence copy with one edited count. Compute the submitted evidence SHA-256 and compare it to the unchanged reference. Explain which count changed and what a match can establish. A mismatch or unavailable hash cannot pass. A directed packet depicts the incoming record reference. |
| M01 poultry batch | A thick sage identification tag with an original QR-like pattern and a quantity badge. Its ID ties records to the same fictional batch. | CHK-001, FARM-001, 100 birds and the recorded receipt at SLH-001. The batch has no packaged descendants in this example. | Select to inspect origin, custody and history. Switch between a linked history and a copy missing the dispatch. Show the exact gap and the remaining observations. The original count and identity stay fixed. The batch ID feeds the receipt by reference. |

Both models support mesh picking and keyboard controls with equivalent inspector content. Selecting a model, replaying a path or comparing records has no ledger write effect. Acceptance includes all three visible and independently selectable, distinct entity and record IDs, actual detection of changed evidence, a legible gap explanation, and consistent default and reset views.

### Current Page 01 forms and inspector behaviour

All three objects share one cream drafting surface. The small platforms anchor each model and its screen-facing control. The label stays attached to the platform during camera movement. Clicking the object or activating its nameplate pauses playback and opens the same inspector. Reviewing a record preserves the current step.

| Model | Implemented form and fields | Reading the connection |
| --- | --- | --- |
| [M03 fictional certificate](../src/models/CertificateBody.tsx) | An upright ivory document with a folded corner, amber platform, the words Halal Certificate, its activity and ID, and a raised rectangular DEMO stamp. Both examples retain the same stamp. The inspector checks simulated issuer signature, trust, dates, scope and registry status. | The amber path carries CERT-DEMO-001 into the receipt. The credential is already issued. |
| [M04 receipt transaction](../src/models/TransactionDocument.tsx) | An upright blue envelope holds a printed receipt with TX-DEMO-001, a timestamp and a simulated signed mark. The inspector compares the presented evidence against a fixed SHA-256 reference. | Both model references arrive here. Changing a copy to 90 birds produces a mismatch against the original count of 100. |
| [M01 poultry batch card](../src/models/BatchCard.tsx) | A green standing flock tag with a hen pictogram, eyelet, CHK-001, decorative square pattern and raised 100-bird badge. Its inspector shows the origin, custodian and individual records. | The green path carries the batch ID. A dashed path and a visible break mark the missing dispatch in step 3. The receiving record stays visible. |

The [typed scene registry and five snapshots](../src/lesson.ts) identify the single instance of each group. Danish approved the revised introduction on 27 November 2026. The existing M01 tag is available for reuse on Page 02.

## Batch tag in the Page 04 opening step

Page 04 reuses [M01](../src/models/BatchCard.tsx) with its original footprint, materials, CHK-001 identifier and 100-bird count. Step 01 centers the tag on its platform with one nameplate and an automatic explanation. The fixed orthographic view supports zoom and reset. **Full kit** shows the twelve-group layout and supports model inspection. This view introduces the reference used throughout the receipt walkthrough.

## Page 04 scenes

The full Page 04 walkthrough and Full kit place all twelve illustrations on the same fixed angled plane, with a taller arrangement on narrow screens. Each piece retains its ground position when a later step adds a new one. The receipt leads to the pending tray, checks and candidate block. Peer agreement precedes ledger append, and the final trace route leads back to the original flock tag. [Completed board](../references/screenshots/page04/angled-walkthrough/trace.png)

The Evidence and Sign pilot arranges M01, M03, M11 and M12 on a fixed projected plane. M02 and M04 arrive at Sign, and the three reference and signing routes follow the ground axes. The preview uses the existing illustrations and record data. [Sign preview](../references/screenshots/page04/angled-preview/sign.png)

M01 now uses a clipped flock tag silhouette with a chicken, batch ID and count. M02 uses a brown wallet with a visible card pocket, clasp and key symbol. In the angled preview, the M12 name sits above the model. Arrow captions run parallel to their lines. [Corrected Sign scene](../references/screenshots/page04/angled-labels/sign.png)

The [cumulative walkthrough](../src/KitTabletop.tsx) keeps the same model instance and directional paths as each group is introduced. Earlier paths remain visible in a muted tone. The validators use double-headed lines during the peer exchange. Trace adds the path from M10 back to M01 without adding another model. [Completed route](../references/screenshots/page04/cumulative/trace.png)

The current Page 04 artwork uses one [SVG illustration per model group](../src/models/KitIllustration.tsx). The layouts reuse the same model IDs in eight guided compositions and in the optional **Full kit** view. M03 is drawn as a folded-corner sample Halal Certificate. M01 and M04 display Batch 2411 and Receipt 1042. The [typed scenario](../src/kit.ts) defines the directed links, teaching text and receipt state. [Illustrated kit](../references/screenshots/page04/illustrated/whole-kit.png)

### Earlier 3D walkthrough

The [walkthrough sequence](../src/kit.ts) supplies the explanation and the list of existing pieces for each step. The [tabletop composition](../src/KitTabletop.tsx) arranges their original geometry around the current relationship. Evidence files the count to the store, signing links wallet to receipt, and submission points the receipt to the pending tray. The tray, contract and protocol rules support the candidate shown before the peer agreement scene. The ledger appears with the committed block during Append and links back to M01 in Trace. The twelve original group IDs are available together in **Full kit**. [Candidate scene](../references/screenshots/page04/flow/propose.png)

Step 02 carries forward M01 and links it to M11 and M12 on the shared grid. A flat M03 reference above the flow displays the same fictional certificate ID as the complete kit. The step panel displays premises, activity and validity dates automatically. The credential is checked later in the lesson. [Step 02 handoff](../references/screenshots/page04/step02-handoff/desktop.png)

## Poultry farm on Page 02

**Proposal for approval, 27 November 2026.** FARM-001 identifies a fictional poultry farm, the first participant in the domestic route. Participant props sit outside the twelve core BlocKit groups. The learning objective is to distinguish the organisation that records the flock from the batch identity printed on its tag.

The [farm concept sketch](../references/concepts/page02-farm.png) shows how to read the scene from left to right. The live build would use the existing M01 geometry and both accessible nameplates.

| Design decision | Proposed behaviour |
| --- | --- |
| Geometry and material | Put a low cream coop on the shared ivory platform. Give the body a sage pitched roof, one slatted opening and a small hen mark at the doorway. The roofline helps learners recognise the farm from across the tabletop. Keep a dark outline, matte finish and a front-facing **Poultry farm / FARM-001** nameplate. |
| Model next to it | Place one instance of the [approved M01 flock tag](../src/models/BatchCard.tsx) beside the coop. Its face already identifies CHK-001 and 100 birds. The [approved scene](../references/screenshots/page01/complete/tabletop.png) sets the scale and label treatment. |
| Inputs | Use the farm identity FARM-001, fictional batch CHK-001, opening count of 100 birds and registration event EV-REG-001 at 00:00 UTC on 27 November 2026. See the [batch history](../src/batch.ts) and [opening lesson](../src/lesson.ts). |
| What the learner sees | At registration, origin and recorded custodian both read FARM-001. The visible history ends at EV-REG-001. The later dispatch at 02:30 UTC and receipt at 04:00 UTC belong to later points in the history. |
| Selection | Clicking or tapping the coop, or pressing Enter or Space on its nameplate, opens the same inspector. Orbiting moves the camera. Returning to the lesson restores step 1 and focus to the farm nameplate. |
| Connection and animation | Label one green arrow **Registration record**, running from the farm to M01. During guided playback a small packet carries the record reference along it. The coop and tag stay in place. With reduced motion, the label and arrow convey the same direction. |
| Limits and failures | The snapshot records the farm’s declared count. A missing registration should show **Registration unavailable**, and its origin and custody should read **Unconfirmed**. Under the proposed SC01 rules, a missing origin, unauthorised farm, duplicate batch ID or non-positive count would prevent a new registration from passing. Those checks belong to the contract lesson. Inspecting or replaying this snapshot is read-only. |

**Proposed inspector text**

> FARM-001 recorded a flock of 100 birds under batch ID CHK-001. At registration the farm was its recorded custodian. The tag lets the next participant refer to the same flock. The count comes from the farm’s record. Checking which birds were present requires physical evidence.

**Acceptance for the first build.** Show one coop silhouette and one existing M01 tag at default zoom. Build the gabled body on the shared platform first. At 320, 390 and 1440 CSS pixels the two names should be fully visible, legible and separate. Orbit should reveal the roof and side faces. Reset should restore the same composition. Capture a desktop view and an emulated phone view for visual approval.

**Acceptance for the subsequent interaction and lesson step**

1. Mouse, touch and keyboard selection open the same farm fields. A camera drag leaves the step and selection intact. The accessible control also works when WebGL is unavailable.
2. The opening record shows FARM-001 as origin and custodian, CHK-001 as batch, 100 birds as quantity, and EV-REG-001 as event. A history extending through SLH-001 still yields FARM-001 when viewed at registration. A missing registration yields the stated unavailable state.
3. The guided path runs from farm to tag. Pausing stops the packet. Replay is repeatable, reduced motion retains the arrow and label, and repeated inspection or replay produces zero new registrations or custody changes.

The next implementation milestone is the farm’s visual form beside M01. The farm spec and first build require separate acceptance. Future participants retain their own milestones.

<details>
<summary>ImageGen prompt for the concept sketch</summary>

The built-in ImageGen tool used the approved Page 01 tabletop capture as its visual reference.

> Use the attached POH tabletop image as the edit target for a single landscape design study. Show two teaching pieces in the same original orthographic 3D style. At left, put a compact poultry coop with cream walls, a muted sage pitched roof, one slatted opening and a simple hen pictogram beside the doorway, on a low ivory platform with a dark edge. Its viewer-facing nameplate reads ‘Poultry farm’ and ‘FARM-001’. At right, reuse the green standing flock tag from the image, retaining its clipped corner, eyelet, hen mark, ‘CHK-001’ and ‘100 birds’. Connect the coop to the tag with one green line, one rounded elbow and one arrowhead pointing toward the TAG. Set the legible words ‘Registration record’ beside the line. Keep the warm isometric grid, flat pastel materials, bold dark outlines and soft contact shadows. Remove the certificate, receipt, camera controls and other interface elements. Frame both pieces and their labels comfortably. This is a quiet teaching diagram without surrounding farm scenery.

</details>


## Walkthrough roles

The current explanation names the responsible participant or system in bold. In Batch, the supplier farm assigns the flock ID. In Evidence, the receiver records the count against that ID. The existing model names and scene selection behavior still distinguish the pieces from the people and controls using them.


### Page 04 company example

Company A sends Batch 2411 with 100 chickens, as shown on M01. Company B is the receiving slaughterhouse shown in M03’s sample certificate scope. Its team counts the arrival (M11), signs the intake receipt (M02 and M04) and submits it. Company C is a downstream buyer checking the recorded A-to-B arrival through M10 in Trace.


Page 04 places the Company A nameplate above M01 and Company B above M11 in the guided view. Company C enters at Trace with a dashed lookup arrow pointing to M10. Full kit displays all three nameplates. The existing twelve pieces remain the interactive objects.


Each guided step renders its own component descriptions from the scenario in `src/kit.ts`. A reused piece’s description explains what it does in that step. Trace relates the Company C nameplate to the latest block in M10, then links the ledger record back to M01.


In Page 04, the Company C lookup reaches the linked ledger from the side of the diagram. Backward navigation fades and lifts removed illustrations and company nameplates while the retained pieces stay in place. Company B files the receiving count (M11) in the evidence store (M12), controls its signing key (M02) and creates the receipt (M04). The certificate (M03) is issued separately and the pending tray (M05) belongs to POH.


Page 04 uses the screenshot’s wider framing as the default and reset zoom. Preserve a clear margin around the board and enough room between nameplates, artwork and paths. The M03 nameplate centers horizontally on the document, and Company C aligns above the ledger at desktop width.


The current Page 04 actor labels are Supplier (at M01), Slaughter House (at M11) and Distributor (at M10). M04’s nameplate appears above the receipt, M06 uses a two-line nameplate, and M10 has a contact shadow and a lookup arrow anchored to the newest ledger block.


The current Trace view uses a two-line Distributor nameplate centered above M10 in both layouts. “Looks up Batch 2411” describes the query. The remaining Trace to batch arrow connects M10 back to M01.


The Page 04 board fits into a fixed viewport at a given screen size. Each model and connector retains its projected coordinates. The view animates between fitted compositions, with a close opening view for M01 and a wider Trace composition for the full board.

The current Page 04 walkthrough brings the checks, rules, candidate and validator peers into focus in Agree. Append follows the peers to M10, and Trace centers on M10 and the Distributor. The earlier illustrations remain reachable by drag, keyboard panning and Full kit. M05 shows an open blue receipt pocket with an inserted document only when queued. M12 retains its lavender storage housing and has a recessed folder badge. [Queue scene](../references/screenshots/page04/art-and-focus/desktop-queue.png) · [Agree scene](../references/screenshots/page04/art-and-focus/desktop-agree.png)

The shared M01 illustration uses a clipped sage tag with an eyelet, a bold Batch 2411 identifier and a 100 chickens quantity badge. The current tag face is text-only. [Simplified flock tag](../references/screenshots/page04/plain-flock-tag/desktop.png)

On Page 04, the Supplier farm represents the sender and the Delivery arrow leads to the blue Slaughter House building. Step 1 shows the M01 Batch ID tag in a detail card. Step 2 shows the M11 count above the plant and the matching Batch 2411 clipboard in its own card. Trace leads back to the Supplier farm. The buildings retain the M01 and M11 inspection groups in Full kit. [Batch and Supplier](../references/screenshots/page04/detail-cards-and-routes/desktop-batch.png) · [Delivery and receiving](../references/screenshots/page04/detail-cards-and-routes/desktop-receiving.png)

Page 05 reuses the Supplier artwork for batch selection and shows M01 in its detail card. Page 06 places the Slaughter House at the request end of the consensus diagram, with the signed production record in its card. Page 07 uses the Distributor depot for the lookup and the M01 tag in the trace card. The Page 08 duplicate registration case uses the same Supplier and tag pairing. [Transaction batch](../references/screenshots/detail-card-rollout/page05-desktop-supplier.png) · [Consensus request](../references/screenshots/detail-card-rollout/page06-desktop-request.png) · [Ledger lookup](../references/screenshots/detail-card-rollout/page07-desktop-trace.png)

On Pages 05–08, the record and outcome cards sit in an open area of the diagram, with the lower right preferred. The Page 06 Prepare and Reply cards reuse the validator illustration and stay at the upper right of the canvas. Only Pages 05, 07 and 08 use a below-diagram position when the visible models and paths leave too little room. [Prepare messages](../references/screenshots/page06/pinned-cards/desktop-prepare.png) · [Forged certificate](../references/screenshots/diagram-corner-cards/page08-desktop.png)

Page 04 Step 1’s plain-language preview names the Batch ID tag in the Supplier’s action and explains how the Slaughter House uses it to identify the arriving chickens. [Walkthrough panel](../references/screenshots/page04/plain-language/desktop-panel.png)

The approved format now applies throughout the guided lessons. The step bullets name the visible actors and components. Page 04 also lists each active model’s purpose in one short sentence. [Checks lesson](../references/screenshots/plain-language-walkthrough/page04-desktop-checks.png)

The M10 illustration now shows separate beveled record blocks with readable numbers and short arrows from newer to earlier blocks. The newly appended block uses sage. Page 07 reuses the individual block artwork in its full history. Its Trace view and the Page 08 sandbox render a previous-hash arrow only when the referenced fingerprint matches the preceding record. The Distributor uses the batch ID to find the relevant entries. [Linked ledger](../references/screenshots/page04/linked-ledger/desktop-trace.png) · [Detailed history](../references/screenshots/page04/linked-ledger/desktop-history.png)

On Page 04, the M10 shadow sits below the record blocks with a small gap to the raised Linked ledger nameplate. [Current spacing](../references/screenshots/page04/ledger-spacing/desktop.png)

## Page 05 Step 01 — M01 batch selection

**Status** · Page 05 setup implemented on 28 November 2026 after Danish requested the setup before step-by-step review. M01 uses the existing three-dimensional tag with the classroom Batch 2411 face. The scene and selection interaction are ready for review. [Page 05 implementation](../src/components/TransactionLesson.tsx) · [Desktop screenshot](../references/screenshots/page05/setup/desktop-selected.png)

| Item | Proposal |
| --- | --- |
| Entity and properties | Registered Batch 2411. Supplier origin, 100 chickens at intake and Slaughter House as the submitting participant for this production example. Receipt 1042 is the prior intake reference. |
| Geometry and rationale | Reuse the existing green flock tag with rounded outline, chicken pictogram and raised quantity badge from [BatchCard.tsx](../src/models/BatchCard.tsx). Display the Page 04 classroom data on its face. A persistent batch ID lets learners recognize the same flock across records. |
| Input and output | A selected demo participant and one registered batch produce a temporary selection with actor, role and batch ID for the later evidence step. |
| Interaction and animation | Use one selectable tag in the fixed orthographic tabletop frame. Its label offers the same action by keyboard. A short reveal and outline show the selected record. Reduced motion displays the final state immediately. |
| Connections | The selected batch ID is carried forward to evidence, then to the unsigned transaction in later steps. Step 01 displays the tag as a single object. |
| Inspector text | “Select Batch 2411 and the Slaughter House to start the production record. The tag identifies the flock of 100 chickens sent by the Supplier.” |
| Failure behavior | A missing or unregistered batch, an empty participant field or a role ineligible to submit this production example leaves the selection incomplete with a reason. No transaction or business check is created by selection. |
| Acceptance | Verify data consistency, keyboard and touch selection, incomplete input feedback, stable framing and reset. Confirm that changing the selection never writes a receipt, changes custody or advances the later lesson steps. |

### Current illustrated Page 05 assembly

Page 05 now reuses the Page 04 illustrations. The batch tag M01 opens the lesson. M03, M11 and M12 show the certificate and the hashed inspection record, M04 displays draft and signed states, M02 shows the simulated wallet, and M05 shows submission. M06 and M07 expose the business and protocol results. M09 appears for an eligible record and gains its contents when the learner prepares the candidate. The final state is a proposal for PBFT. [Validator-ready candidate view](../references/screenshots/page05/complete/desktop-step-7.png)

## Page 06 Step 01 — M08 request handoff

**Status** · Implemented on 28 November 2026 as part of the complete Page 06 walkthrough. Reuses M04, M08 and M09. The request packet and status labels are part of the existing validator network group.

| Item | Proposal |
| --- | --- |
| Entity and properties | Four simulated replicas A–D. A is the primary in the opening view. The protocol uses peer-specific message state. The request carries Production 2411 and its candidate reference. |
| Geometry and rationale | Reuse the four rounded validator illustrations with independent letter labels, the production envelope and the candidate cube. A single labelled packet on the active route makes the sender and recipient visible. |
| Input and output | Read the eligible candidate staged by Page 05. Recheck its digest and display its batch and transaction references. The action produces one request receipt at A and leaves the candidate pending. |
| Interaction and animation | Select Send request. Animate one directed packet to A and change its status to “Request received.” The packet inspector shows sender, recipient and request identifiers. With reduced motion, switch directly to the received state. Replay is safe and repeatable. |
| Connection | Slaughter House client → Validator A. Validators B, C and D remain visible with an idle status. |
| Inspector text | “The Slaughter House sends its production request to Validator A, the primary for this example. A receives it and will propose its order in Pre-Prepare.” |
| Failure behavior | A missing or altered candidate stays unavailable and offers a return to Page 05. A request receipt leaves vote counts and ledger records unchanged. |
| Acceptance | Verify the Page 05 candidate, one request path, sender and recipient details, idle backup validators, accessible controls, reduced motion, and repeatable replay. |

### Current illustrated Page 06 assembly

The implemented Page 06 lesson uses M04 for the signed request, M09 for Block 04 and M08 for the four separately inspectable validators. M07 enters at Prepare with the proposal, digest and quorum rules. The active packets are displayed one phase at a time. Validator inspectors report matching prepare and commit counts and the local tip. Reply applies the block only to committed replicas and stages each local tip for later inspection. Page 07 stays locked. [Commit view](../references/screenshots/page06/complete/desktop-step-4.png)

The Reply view shows how many M08 replicas applied M09 and identifies the replicas whose local copies stay unchanged. The withheld scenario finishes with zero replies. **Run another scenario** restores the M08 Request state and clears the completed result. [Reply view](../references/screenshots/page06/final-review/desktop-reply.png)

## Page 07 ledger and block inspection

The illustrated M10 segments represent Blocks 00–03 and the recorded Block 04 when applied. Arrowheads point toward the block named by each previous hash. M09 lifts its lid to reveal the M04 production record, with M12 illustrating the off-chain evidence reference. The SHA-256 step recomputes the canonical body digest and tests a temporary one-chicken quantity change. M08 exposes each validator’s local tip and M01 identifies Batch 2411 for the final lookup. Inspecting, previewing, resetting and replaying the lesson leave the Page 06 session result intact. [Contents](../references/screenshots/page07/complete/desktop-step-3.png) · [Append](../references/screenshots/page07/complete/desktop-step-6.png)

## Page 08 failure walkthrough

M01, M03, M04, M09 and M11 show the scenario input. M05 holds applicable classroom submissions and M06, M07 and M08 expose the business, protocol and consensus checks respectively. The M08 peer indicators distinguish responding replicas that apply the block from silent peers. M10 displays the sandbox tip and exposes its digest, previous hash and body. For a withheld or rejected run, the path stops at the check and the earlier ledger stays visible. A hold or recall adds a separate simulated Block 05. [Withheld](../references/screenshots/page08/complete/desktop-two.png) · [Recall](../references/screenshots/page08/complete/desktop-contamination.png)

## Revised foundations for the lecturer mockup

Pages 01–03 reuse the latest illustrated M01, M03, M04, M06, M08, M10, M11 and M12 artwork. `FoundationArt.tsx` adds supporting actor and route illustrations such as the farm coop, packing team, carrier, cold store and consumer lookup. These are foundation props outside the core twelve model groups. M03 shows a fictional facility credential, and an actor inspector explains the individual Tauliah. M11 and the monitor prop show the two evidence branches, which share human verification and the submission record. Solid goods arrows and dashed record arrows distinguish the physical journey from the certification and evidence flows.

The three main actor props share an angled footprint and dark outline. The sage Supplier has a gabled poultry house and fenced run. The blue Slaughter House uses a stepped roof and covered receiving entrance. The apricot Distributor uses a low roof, twin loading bays and stacked cartons. Their role labels carry corresponding tints. `SupplyActorArt.tsx` supplies the same three models to every foundation scene that uses them. [Opening models](../references/screenshots/page01/actor-models/tabletop.png)

The Carrier uses the same angled projection and a teal palette. Its cargo box, separate cab, windshield and wheels identify the moving actor in the Transport and Storage stages. Company and carrier labels leave visible space under the artwork. [Transport model](../references/screenshots/connector-review/page2-step5-1440.png)
