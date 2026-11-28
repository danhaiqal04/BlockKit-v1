# Current POH project context

## Identity and status
- Course: ICM666 — Blockchain for Information Content, UiTM. Assignment 2: 30% report/project + 10% presentation, group of 7–8.
- System name (confirmed): **POH — Proof of Halal**. Not a consensus algorithm or an official halal mark.
- Title (confirmed): **Blockchain-Based Halal Poultry Supply Chain Management for Traceability and Fraud Prevention in Malaysia**.
- Sector: Malaysian halal poultry supply chain; prototype scope domestic poultry. Suggested tagline: From Farm to Table, Verified at Every Step (optional; refers to recorded evidence, not a guarantee of halal status).
- Goal: test whether a digital educational BlocKit is feasible, using current proposed framework without redesign. Physical BlocKit remains an alternative if needed. No actual deployment of blockchain.

## Ten requirements
| # | Requirement | POH direction |
|---|---|---|
|1|Sector|Halal poultry, Malaysia; farm to consumer.|
|2|Problem statement|Forged certificates, tampered evidence, duplicate identifiers, incomplete/fragmented traceability and unauthorised distribution. Research current practice and limitations before making final academic claims.|
|3|Can blockchain solve it?|Shared authorised records and state across independent organisations; cryptographic signatures/hashes, replicated audit history and programmable conditions. An ordinary shared database is also an alternative; justify independent control and auditing.|
|4|Consensus algorithm|Permissioned consortium PBFT; 4 hypothetical validators, tolerates 1 Byzantine fault under assumptions.|
|5|Smart contracts|One visual machine, 7 logical modules, including production method-specific evidence and recall.|
|6|Operational flow|Create → Sign → Submit → Validate/propose → PBFT → Commit/record → Update/read status; repeat for each stage.|
|7|Visual flow|Component guide on Page 04, connected walkthrough on Page 05, focused Pages 06–08 and failure lab on Page 09.|
|8|Solution effectiveness|Prevent acceptance of invalid signatures/duplicate identifiers/blocked state changes in participating network; detect record inconsistency; cannot independently prove physical truth.|
|9|Entity properties and objects|12 grouped 3D models; subentities remain individually explained; adapt thesis properties, image schemata, material/detail/texture/wholeness.|
|10|BlocKit|Interactive actual 3D website (React/R3F/Three.js) with public deployment target Vercel; alternative physical kit adapted from lecturer's model.|

## Stakeholders and scenario
Domestic route (simplified): farm → slaughterhouse → processing/packaging → transport/cold storage → retailer → consumer. Transport occurs between stages where needed. Halal certification authority (JAKIM or relevant JAIN/MAIN) and other agencies are alongside the route, not destinations. DVS/JPV animal health/veterinary responsibilities, KKM food safety, KPDN trade enforcement; internal halal checker supplies evidence. MAQIS/imports outside V0.1 scope. The proposed four validator operators are a halal authority, DVS, poultry industry participant, logistics participant; hypothetical, not endorsements or real services.

Demo batch CHK-001, FARM-001, SLH-001, CERT-DEMO-001, 100 chickens received. Use distinct event/transaction IDs and consistent batch references, custody, statuses and quantities. For packaged products use parent/child lineage and reconciliation, not an assumption that 100 birds must equal 100 packages. Use a pre-issued fictional valid certificate in the normal scenario (separate certificate registry/evidence), not a fabricated real certificate. Consumers read public-safe trace history, not all private ledger information.

Traditional and modern: both human-controlled compliant-operation demonstrations; traditional collects manual observations and digitised signed reports; modern adds monitoring equipment/sensors and signed human verification. Same blockchain, different evidence fields and contract branch. Do not claim automated slaughter is permitted or that the prototype's conditions are official Malaysian standards.

## Problem-to-solution boundaries
- Forged certificate: verify trusted issuer key and certificate status/scope; reject unauthenticated certificate. A valid signature does not mean factual truth.
- Altered evidence: hash matching detects mismatch relative to registered digest. Off-chain access/availability still matters.
- Duplicate registered batch/transaction: unique IDs and authorised state transitions; physical duplication/relabeling not automatically detected.
- Trace gaps: record custody and parent-child events; missing digital records are visible as gaps, not proof of wrongdoing.
- Hold/recall: prevent authorised further POH transfers after authorised committed hold; physical enforcement external.
- False inspector statements, false sensor readings, contamination and product substitution require independent verification, secure tagging, audit and inspection; blockchain alone cannot solve them.

## Design evolution
Earlier 26 model types and five zones were too complex. The nine-page prototype uses one overall diagram and 12 grouped models. It runs on React, TypeScript, Vite and Web Crypto with illustrated diagrams. GitHub Pages is a possible host for the static website. The simulation has no backend, accounts or official integrations.

## Research status
Prior project brief and source index under archive are historical leads, including a reported June 2026 forged imported chicken certificate case; verify primary source, dates and relevance before publication. Domestic prototype is not the same as the import incident. No unsupported numbers or citations. Refer to current official Malaysian sources when research is authorized. Do not imply actual deployment or official approvals.
