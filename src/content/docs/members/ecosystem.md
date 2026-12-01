---
title: "ecosystem"
sidebar:
  label: "ecosystem wiki"
editUrl: false
---

> **Since this copy (site note of 1 December 2026, not part of the wiki).** The wiki copy below was taken on 25 November, from wiki commit `56b9906`, and the wiki has not been regenerated since. The repository's `main` has moved on:
>
> - It now holds four things: the Ecosystem Runner installer, the claim-verification loop in `verify/`, the concentrator in `concentrator/`, and the system requirements of the ecosystem as a whole.
> - **System requirements (SyRS).** `docs/installer-spec/syrs.md` is a draft of 57 system requirements, `SYS-REQ-001` to `SYS-REQ-057`, covering the members, the one CPython version (3.14.4) of the hosts and CI, the wiki, versioned releases of the Windows toolchain, this site, the local AI personas, the zero-overage goal, the claim-verification loop, the installer and its data boundary, and the concentrator. No row is verified yet: each one's status is `specified`. Until the RSR consumer kit generates the `system` scope, the wiki is to publish it as one document page, not one page per requirement.
> - **Versioned releases.** The SyRS specifies immutable releases tagged `vX.Y.Z` from `v0.1.0`, each carrying the installer kit, the `verify/` package, the pinned NSIS and CPython ZIPs, npTDMS with its pinned dependencies, the Windows build script and one `SHA256SUMS`. No `vX.Y.Z` release exists yet: the releases so far are `installer-test-*` test kits and the concentrator's own `concentrator-v0.1.0` pre-release.
> - **Claim-verification loop.** `verify/` runs three steps against an Open WebUI server: a writer model proposes claims, each with a URL and a verbatim quote; a check without a model confirms the quote is on the page; a separate verifier model judges the claim. A claim is accepted only when both checks pass, failed claims get exactly one feedback round, and the run reports its precision.
> - **Installer specification.** `docs/installer-spec/srs.md` now has 104 `INST-REQ` rows (102 in the copy below).
> - **Concentrator.** A per-user Windows installer that gives a laptop one view of the ecosystem's status. Its code merged on 1 December ([PR #14](https://github.com/svelderrainruiz/ecosystem/pull/14)), and the [concentrator-v0.1.0](https://github.com/svelderrainruiz/ecosystem/releases/tag/concentrator-v0.1.0) pre-release carries `concentrator-installer.exe` and its `SHA256SUMS`. See the [Direction](/ecosystem-site/direction/) page.

*Source: the ecosystem wiki, `Home.md` at commit `56b9906`. This page is copied as it stands, links to wiki pages that the site doesn't carry go to the wiki.*

The requirements of the Ecosystem Runner installer, which [ecosystem](https://github.com/svelderrainruiz/ecosystem) holds and publishes as test kits. The wiki follows the ecosystem wiki standard (`rsr/ecosystem-wiki-standard@8`), with its profile in `.wiki-profile.json` (`rsr/wiki-profile@2`). The RSR consumer kit's `wiki_generate.py` writes it from the installer specification in `docs/installer-spec/`: one page per requirement (`INST-REQ`), with the specification's exact text, and one page per test case of the test plan (`INST-TC`).

Every test page is a stub: no execution evidence is recorded for this repository yet, so no page claims that a requirement is verified. Each requirement's status is the traceability matrix's, `specified`. The specification's own count line says 101 requirements; it has 102 rows, and each row has a page.

The specification was imported from ecosystem-control at commit `4d71a8a`, the commit that the published test kit `installer-test-4d71a8a09e98` was built from. All of the specification's files are published: the requirements, the traceability matrix, the test plan, the architecture, the slice plan, the decision register, the risks and open questions, and its README.

Every page is generated from the repository's `docs/` folder on `main` by `wiki_generate.py`. Edit `docs/`, not these pages; a change made here is overwritten.

## Specifications

- [Software-Requirements-Specification](https://github.com/svelderrainruiz/ecosystem/wiki/Software-Requirements-Specification): 102 requirements, one page each under `software-requirements/`.
- [Requirements-Traceability-Matrix](https://github.com/svelderrainruiz/ecosystem/wiki/Requirements-Traceability-Matrix): each requirement with its status and tests.
- [Test-Plan](https://github.com/svelderrainruiz/ecosystem/wiki/Test-Plan): 58 test items, one stub page each under `tests/`.

## More documentation

- [README](https://github.com/svelderrainruiz/ecosystem/wiki/README): Installer framework specification
- [Architecture](https://github.com/svelderrainruiz/ecosystem/wiki/Architecture): Installer framework: architecture
- [Decisions](https://github.com/svelderrainruiz/ecosystem/wiki/Decisions): Installer framework: decision register
- [Risks-And-Open-Questions](https://github.com/svelderrainruiz/ecosystem/wiki/Risks-And-Open-Questions): Installer framework: risks, unverified claims and open questions
- [RTM](https://github.com/svelderrainruiz/ecosystem/wiki/RTM): Installer framework: requirements traceability matrix
- [Slice-Plan](https://github.com/svelderrainruiz/ecosystem/wiki/Slice-Plan): Installer framework: slice plan

<!-- sections -->
- [Architecture](https://github.com/svelderrainruiz/ecosystem/wiki/Architecture)
- [Decisions](https://github.com/svelderrainruiz/ecosystem/wiki/Decisions)
- [README](https://github.com/svelderrainruiz/ecosystem/wiki/README)
- [RTM](https://github.com/svelderrainruiz/ecosystem/wiki/RTM)
- [Requirements-Traceability-Matrix](https://github.com/svelderrainruiz/ecosystem/wiki/Requirements-Traceability-Matrix)
- [Risks-And-Open-Questions](https://github.com/svelderrainruiz/ecosystem/wiki/Risks-And-Open-Questions)
- [Slice-Plan](https://github.com/svelderrainruiz/ecosystem/wiki/Slice-Plan)
- [Software-Requirements-Specification](https://github.com/svelderrainruiz/ecosystem/wiki/Software-Requirements-Specification)
- [Test-Plan](https://github.com/svelderrainruiz/ecosystem/wiki/Test-Plan)
<!-- /sections -->
