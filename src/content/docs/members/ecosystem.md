---
title: "ecosystem"
sidebar:
  label: "ecosystem wiki"
editUrl: false
---

> **Since this copy (site note of 4 December 2026, not part of the wiki).** The wiki copy below was taken on 25 November, from wiki commit `56b9906`, and the wiki has not been regenerated since: on 4 December its head is still `56b9906`. The repository's `main` has moved on. This note is checked against `main` at commit `9c772d6`:
>
> - It now holds five things: the Ecosystem Runner installer, the claim-verification loop in `verify/`, the concentrator in `concentrator/`, the partner intake (`PARTNERS.md` and `partners/`), and the system requirements of the ecosystem as a whole.
> - **System requirements (SyRS).** `docs/installer-spec/syrs.md` is a draft of 66 system requirements, `SYS-REQ-001` to `SYS-REQ-066`, covering the members, the one CPython version (3.14.4) of the hosts and CI, the wiki, versioned releases of the Windows toolchain, this site, the local AI personas, the zero-overage goal, the claim-verification loop, the installer and its data boundary, the concentrator, and the partner intake. The nine rows after `SYS-REQ-057` cover the concentrator's Benchmark Actor persona entry and its pinned Sandbox kit (`SYS-REQ-058`, `SYS-REQ-059`), its public view (`SYS-REQ-060`), its installer's partner choice (`SYS-REQ-061` to `SYS-REQ-063`), the partner intake (`SYS-REQ-064`, `SYS-REQ-065`), and the persona's reading of the operator's canonical capture (`SYS-REQ-066`). No row is verified yet: all 66 have the status `specified`. Until the RSR consumer kit generates the `system` scope, the wiki is to publish it as one document page, not one page per requirement.
> - **Versioned releases.** The SyRS specifies immutable releases tagged `vX.Y.Z` from `v0.1.0`, each carrying the installer kit, the `verify/` package, the pinned NSIS and CPython ZIPs, npTDMS with its pinned dependencies, the Windows build script and one `SHA256SUMS`. No `vX.Y.Z` release exists yet. The releases so far are twelve pre-releases: five `installer-test-*` test kits (25 November), and the concentrator's `concentrator-v0.1.0` to `concentrator-v0.1.4` (1 December), `concentrator-v0.2.0` and `concentrator-v0.3.0` (4 December).
> - **Claim-verification loop.** `verify/` runs three steps against an Open WebUI server: a writer model proposes claims, each with a URL and a verbatim quote; a check without a model confirms the quote is on the page; a separate verifier model judges the claim. A claim is accepted only when both checks pass, failed claims get exactly one feedback round, and the run reports its precision.
> - **Installer specification.** `docs/installer-spec/srs.md` has 104 `INST-REQ` rows, `INST-REQ-001` to `INST-REQ-104` (102 in the copy below); its own count line says 103.
> - **Concentrator.** A per-user Windows installer that gives a laptop one view of the ecosystem's status. Its code merged on 1 December ([PR #14](https://github.com/svelderrainruiz/ecosystem/pull/14)), and each of its pre-releases carries `concentrator-installer.exe` and its `SHA256SUMS`. Since 0.2.0 the installer also has a partner choice that installs only the pinned LabVIEW Benchmark Actor into VS Code. The newest, the [concentrator-v0.3.0](https://github.com/svelderrainruiz/ecosystem/releases/tag/concentrator-v0.3.0) pre-release, is tagged at `9c772d6`: its new `canonical` command builds derived files from the operator's canonical capture on the laptop, and with `persona_canonical` true the Benchmark Actor persona reads them, mapped read-only into its Sandbox. See the [Direction](/ecosystem-site/direction/) page.
> - **Partners.** `PARTNERS.md` says how a partner joins: a kickoff issue, the concentrator installer's partner choice, and one pull request that adds only `partners/<login>/`, filled in from `partners/_template/`. CI's `partner files` check (`tools/partner_check.py`) fails a partner's pull request with a commit that changes anything outside that folder, and any pull request with a commit that puts a URL, an access token, a private key, an e-mail address or an IP address in a file under `partners/`. No partner's folder is on `main` yet.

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
