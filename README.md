# POH — Proof of Halal | Codex starter package
Version 0.1 planning baseline • 27 November 2026

This workspace contains the nine-page Digital BlocKit classroom mockup. The planning archive records earlier designs. [Development progress](DEVELOPMENT_PROGRESS.md) records implementation and review status.

## Start here
1. Read `AGENTS.md` (mandatory sequential development rules).
2. Read `PROJECT_CONTEXT.md`, then `specs/PAGE_SPECIFICATIONS.md`, `specs/MODEL_REGISTRY.md`, `specs/BLOCKCHAIN_LOGIC.md` and `specs/DESIGN_SYSTEM.md`.
3. Read `specs/ACADEMIC_REQUIREMENTS.md` and review original assignment and rubric in `references/assignment/`; consult the thesis chapter/page references.
4. The original brief is in `REFERENCE_TASK.md`. Danish approved Phase 0 in chat and cancelled the separate written report. Current scope and approvals are in `DEVELOPMENT_PROGRESS.md`.
5. Paste `START_CODEX_PROMPT.md` into Codex. Stop at the specified approval gate. Use `CONTINUE_CODEX_PROMPT.md` after approving the reference analysis.
6. Track approvals in `DEVELOPMENT_PROGRESS.md`, `TESTING_LOG.md` and `CHANGELOG.md`.

## Authority and scope
The assignment originals and rubric are authoritative for academic requirements. The user's confirmed project identity and sequential workflow are authoritative for the prototype. The current specifications supersede earlier conceptual diagrams in `archive/`, which are retained for historical context only. The 12 grouped model design supersedes the earlier 26-model/five-zone proposal; no large miniature city. The previous master brief contains earlier technical choices and source leads, not all independently validated. If there is a conflict, record it and ask before changing approved requirements.

## Deliverable boundary
Use fictional data for the educational prototype. The current lecturer mockup includes all nine pages. The next review covers the digital walkthrough from Page 04 to Page 09. The [development tracker](DEVELOPMENT_PROGRESS.md) records each approval.

## Running the mockup locally

From this directory, run `npm ci`, then `npm run dev` and open the local URL Vite prints. Use `npm run lint` and `npm run build` for static checks and production output. With Google Chrome installed, `npm test` builds and starts an isolated local preview on port 4174, runs the browser tests and closes it. The current approval state is in [development progress](DEVELOPMENT_PROGRESS.md).

Open any of the nine pages from the module library. The illustrated Page 01 introduces Batch 2411 and three record risks. Page 02 follows the goods and evidence routes and includes a lookup for sample lot `2411-A`. Page 03 compares manual and monitoring-assisted evidence, previews SHA-256 and carries the chosen evidence method to Page 06. Select a timeline step, press Play, or open a picture’s inspector for more detail.

The home page shows a short beige welcome with the POH logo and opens the first lesson automatically. Press Escape or use the keyboard’s **Skip welcome** button to go straight to the lesson. The welcome appears once per tab session. On a diagram, click the canvas and hold **Ctrl** while scrolling the mouse wheel to zoom. The **+**, **−** and reset controls are also available.

## Reviewing Page 04 locally

Open **Meet the BlocKit** to browse the Supplier, Slaughter House and Distributor and all twelve model groups. Pick a company to see a card for one of its records. The guide explains the seven proposed business modules, ten network rules and the simulated four-validator PBFT workflow. Select **Open the full walkthrough** to see how the pieces connect on Page 05.

## Sharing through GitHub Pages

GitHub Pages can host the Vite build as a public website. Build with `npm ci` and `npm run build` and publish the contents of `dist`. For automatic builds, use the official Vite GitHub Pages workflow with **Settings → Pages → Source → GitHub Actions**. Vite uses relative asset paths here, so the app works at the domain root or a repository subpath.

Share the Pages URL for the working prototype and the repository URL if friends should also see source code or commit history. Review the files you intend to make public before adding them to a public repository. [Vite publishing instructions](https://vite.dev/guide/static-deploy.html#github-pages) · [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Reviewing Page 07 locally

Open **PBFT Consensus** from the module library or add `?page=7` to the local Vite URL. Choose **Load classroom sample** for a standalone run, or prepare a candidate in Page 06 and choose **Open PBFT consensus**. Run each phase in order from Request through Reply. The last step shows how many validators applied the block. Use **Run another scenario** to return to Request and choose which validators respond.

## Reviewing Page 08 locally

Open **Blockchain Ledger** in the module library or choose **Open blockchain ledger** after finishing Page 07. A direct visit can load the labelled classroom sample for a complete run. Review the chain and candidate, compare the original SHA-256 with the sandbox copy, then inspect the consensus outcome, play the recorded append, compare the four replica tips and look up Batch 2411. The lesson reads the session result and leaves it intact.

## Reviewing Page 09 locally

Open **Contract Failure & Fraud** in the library or choose **Open failure scenarios** after the Page 08 batch lookup. Pick one of the eleven cases above the tabletop. Submit the example, run its checks, read the outcome and response, then reset the sandbox or pick another case. In the contamination example, choose **Place batch on hold** or **Recall batch** during Setup. Each run uses an isolated classroom history, so the saved candidate and consensus result from earlier pages remain available.
