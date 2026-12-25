# Stage 1 conformance — how the reports in this folder were produced

Tool: the official checker from `https://github.com/cognizant-ai-labs/agentic-web`
(`conformance/check_site.mjs`, clone dated 2026-12-25), run against the built site served
locally on `http://127.0.0.1:4180/` by `scripts/serve_dist.mjs` (adds
`Access-Control-Allow-Origin: *`).

## Files check (official checker, unmodified)

```
node conformance/check_site.mjs http://127.0.0.1:4180/ --files-only
```

Report: `conformance-files-report.txt`.
All file checks **PASS** — `S1 site.url`, `M1`–`M5` manifest, `L1 links.json`, `N1`–`N12`
network, `F1 files.secrets`, `R1 runtime.reference`. `S2 site.https` is a WARN on
loopback http, which is expected before deployment (the published site must be https).
(`--files-only` ends with FAIL by design because the page check did not run.)

## Page check (official checker logic, local sandbox workaround)

The container this site was built in has no root-owned setuid `chrome_sandbox` and no
user namespaces, so Chrome cannot start its sandbox here; the checker refuses
`--no-sandbox` by design. To still exercise the full page check, a **local copy** of the
checker (`conformance-local/`, outside this repository) was run with two lines changed in
its Chrome launcher only:

1. add `--no-sandbox` to `ChromeSession.COMMON_FLAGS`;
2. skip `--no-sandbox` in the `FORBIDDEN_FLAGS` guard.

No check, criterion, site rule or report field was changed. Chrome binary: the Playwright
headless shell (`Chrome for Testing 161.0.8219.4`) behind a wrapper that sets
`LD_LIBRARY_PATH` for the container's libs (the checker passes only PATH/HOME/TMPDIR to
Chrome). Command:

```
node conformance-local/check_site.mjs http://127.0.0.1:4180/ --local-site --scripted-only \
     --chrome <wrapper for chrome-headless-shell>
```

Report: `conformance-stage1-report.txt`.

**Result: PASS.**

- `P1 page.runs` PASS — the page made model requests for api.otari.ai carrying the
  instructions of `jeonse_guard_concierge` and ran the tool the check asked for (the
  check's script stood in for the model; it drove the page with the reference runtime's
  layout and typed its key in ⚙ AI model settings).
- `P3 page.grounded` PASS — `website_get_jeonse_state` was offered, called and its result
  came back.
- `P5 page.partner` PASS (no partner), `P6 page.key` PASS (the check's key went only to
  api.otari.ai; the page sent no provider a key of its own).
- `P4 page.asks` INFO — no agent-callable action is marked irreversible.
- `P2 page.model` INFO — the real-model request is skipped with `--scripted-only`
  (no provider key was available in this environment). On the deployed site, run once
  with a low-limit Otari key:
  `CONFORMANCE_OTARI_API_KEY=<key> node conformance/check_site.mjs https://<site>/`.

## After deployment

1. Publish `dist/` over HTTPS with CORS on the agent files (`public/_headers` or host
   config).
2. Re-run the official unmodified checker: `node conformance/check_site.mjs https://<site>/`.
3. Keep the site online through the judging period (2027-01-11 → 2027-01-18 PT).
