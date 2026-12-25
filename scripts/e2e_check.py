#!/usr/bin/env python3
"""Jeonse Guard — end-to-end verification (Playwright + Chromium).

Serves ../dist on http://127.0.0.1:4173 and drives the real built site:

  Desktop 1280x800
    * page renders, three sample scenarios, initial checklist assessed
    * Open Agentic Web runtime boots: agent network loaded, 7 website_* site actions
      registered, chat input visible, "needs key" status shown (no key on the page)
    * Clean lease scenario -> Low risk / 0, top actions and passed checks
    * Landlord changed scenario -> Caution / 39, guarantee transfer first
    * Exemption crisis scenario -> Critical / 100, D+5, recovery timeline
    * recovery milestones: re-registered -> opposability held; leasehold order -> priority
      held; HUG approved -> Recovered, finalize action first
    * Markdown + JSON report downloads contain the real assessment
    * progress (checked action) persists across reload
    * language toggle switches the whole UI to Korean and back
    * stage change reveals the before-signing safeguards section
  Mobile 390x844 (touch)
    * no horizontal overflow, result panel comes before the form
    * crisis scenario, milestone tap, runtime mounted, no console errors

Screenshots go to ../evidence/ and a summary to ../evidence/e2e-report.json.
Exit code 0 only if every check passes.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import Error as PWError
from playwright.sync_api import Page, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
EVIDENCE = ROOT / "evidence"
EVIDENCE.mkdir(exist_ok=True)

PORT = 4173
BASE = f"http://127.0.0.1:{PORT}"

# Chromium in this sandbox needs the local X/NSS libs unpacked in the workspace.
for libdir in (
    "/workspace/.local-libs/root/usr/lib/x86_64-linux-gnu",
    "/workspace/.libs/root/usr/lib/x86_64-linux-gnu",
):
    if os.path.isdir(libdir):
        os.environ["LD_LIBRARY_PATH"] = libdir + (
            ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else ""
        )

failures: list[str] = []
checks: list[dict] = []
report: dict = {}


def log(msg: str) -> None:
    print(f"[{time.strftime('%H:%M:%S')}] {msg}", flush=True)


def check(name: str, cond: bool, detail: str = "") -> bool:
    ok = bool(cond)
    checks.append({"name": name, "ok": ok, "detail": detail})
    log(f"{'PASS' if ok else 'FAIL'}  {name}" + (f"  ({detail})" if detail else ""))
    if not ok:
        failures.append(name)
    return ok


class PageLog:
    def __init__(self, page: Page, label: str):
        self.label = label
        self.errors: list[str] = []
        page.on("console", self._on_console)
        page.on("pageerror", lambda err: self.errors.append(f"pageerror: {err}"))

    def _on_console(self, msg) -> None:
        if msg.type == "error":
            self.errors.append(f"console.error: {msg.text}")


def wait_server(url: str, timeout: float = 10.0) -> bool:
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            with urllib.request.urlopen(url, timeout=1) as r:
                if r.status == 200:
                    return True
        except Exception:
            time.sleep(0.15)
    return False


def grade(page: Page) -> str:
    return page.locator(".grade-pill").first.inner_text().strip()


def gauge(page: Page) -> str:
    return (page.locator(".gauge-number").first.text_content() or "").strip()


def top_actions(page: Page) -> list[str]:
    return [t.strip() for t in page.locator(".top-action-title").all_inner_texts()]


def finding_titles(page: Page) -> list[str]:
    return [t.strip() for t in page.locator(".findings:not(.findings-pass) .finding h4").all_inner_texts()]


def no_overflow(page: Page) -> tuple[bool, str]:
    res = page.evaluate(
        """() => ({ docW: document.documentElement.scrollWidth, bodyW: document.body.scrollWidth,
                     innerW: window.innerWidth })"""
    )
    ok = res["docW"] <= res["innerW"] and res["bodyW"] <= res["innerW"]
    return ok, f"scrollWidth={res['docW']} body={res['bodyW']} inner={res['innerW']}"


def click_scenario(page: Page, text: str) -> None:
    page.locator(".scenario-card").filter(has_text=text).first.click()
    page.wait_for_timeout(250)


def milestone_checkbox(page: Page, text: str):
    return page.locator("#recovery .recovery-item").filter(has_text=text).first.locator("input[type=checkbox]")


def metric_value(page: Page, label: str) -> str:
    item = page.locator(".metric").filter(has_text=label).first
    return item.locator("dd").inner_text().strip()


def main() -> int:
    if not (DIST / "index.html").exists():
        log("dist/ not found — run `npm run build` first")
        return 2

    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "--directory", str(DIST)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        if not wait_server(f"{BASE}/index.html"):
            log("static server did not start")
            return 2
        log(f"serving {DIST} at {BASE}")

        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            report["browser"] = browser.version

            # =============================================================
            # 1) DESKTOP 1280x800
            # =============================================================
            log("=== DESKTOP 1280x800 ===")
            ctx = browser.new_context(viewport={"width": 1280, "height": 800}, device_scale_factor=1)
            page = ctx.new_page()
            plog = PageLog(page, "desktop")
            page.goto(f"{BASE}/", wait_until="load")
            page.wait_for_function("() => !!window.__jeonseGuardRuntime", timeout=15000)
            page.wait_for_timeout(300)

            check("desktop: title", "Jeonse Guard" in page.title(), page.title())
            check("desktop: hero heading", "Check your jeonse" in page.locator("h1").inner_text())
            check("desktop: three sample scenarios", page.locator(".scenario-card").count() == 3)
            check("desktop: initial form is assessed", grade(page) == "Caution", f"{grade(page)} {gauge(page)}")

            # Open Agentic Web runtime
            status_state = page.locator("#assistant-status").get_attribute("data-state")
            check("desktop: agent runtime booted", status_state == "needs-key", f"state={status_state}")
            check("desktop: runtime composed app", page.locator("#agent-app.ns-composed-app").count() == 1)
            check("desktop: chat input visible", page.locator("#ns-input").is_visible())
            actions = page.evaluate(
                """() => { const w = window.__nsweb; if (!w) return null;
                   const e = w.engine; return e.actions.catalog({base: e.top.base, network: e.top.network.name}).map(a => a.name); }"""
            )
            expected_actions = [
                "get_jeonse_state",
                "assess_contract",
                "build_action_plan",
                "load_scenario",
                "update_checklist",
                "get_report",
                "reset_checklist",
            ]
            check("desktop: seven website actions registered", actions == expected_actions, str(actions))
            action_status = page.locator(".ns-action-status summary").inner_text().strip()
            check("desktop: action status shows 7 connected", "7 website actions connected" in action_status, action_status)

            manifest_ok = page.evaluate(
                """async () => { const r = await fetch('./agent-manifest.json'); if (!r.ok) return null;
                   const m = await r.json(); return {name: m.networks[0].name, front: m.networks[0].front_man}; }"""
            )
            check(
                "desktop: agent-manifest.json served",
                manifest_ok == {"name": "jeonse_guard", "front": "jeonse_guard_concierge"},
                str(manifest_ok),
            )

            # ---- Scenario 1: Clean lease --------------------------------
            click_scenario(page, "Clean lease")
            check("clean: grade Low risk", grade(page) == "Low risk", grade(page))
            check("clean: score 0", gauge(page) == "0", gauge(page))
            tops = top_actions(page)
            check("clean: expiry re-check first", len(tops) == 3 and "Re-check the registry" in tops[0], str(tops))
            page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
            page.wait_for_timeout(200)
            page.screenshot(path=str(EVIDENCE / "01-desktop-safe.png"))
            page.locator("details.passed-details summary").first.click()
            passed_count = page.locator(".findings-pass .finding").count()
            check("clean: four checks passed", passed_count == 4, f"passed={passed_count}")

            # ---- Scenario 2: Landlord changed to a corporation ----------
            click_scenario(page, "Landlord changed to a corporation")
            check("corp: grade Caution", grade(page) == "Caution", grade(page))
            check("corp: score 39", gauge(page) == "39", gauge(page))
            tops = top_actions(page)
            check("corp: guarantee transfer first", len(tops) == 3 and "Transfer the guarantee" in tops[0], str(tops))
            titles = finding_titles(page)
            check("corp: landlord change finding listed", any("Landlord changed: a corporation" in t for t in titles), str(titles[:3]))

            # ---- Scenario 3: Exemption crisis (D+240) -------------------
            click_scenario(page, "Exemption crisis")
            check("crisis: grade Critical", grade(page) == "Critical", grade(page))
            check("crisis: score 100", gauge(page) == "100", gauge(page))
            check("crisis: D+5 day pill", page.locator(".day-pill").inner_text().strip() == "D+5")
            tops = top_actions(page)
            check("crisis: do not move out first", "Do not move out" in tops[0], str(tops))
            check("crisis: re-register second", "Re-register" in tops[1], str(tops[1]))
            check("crisis: leasehold order third", "leasehold registration order" in tops[2], str(tops[2]))
            check("crisis: recovery timeline visible", page.locator("#recovery .recovery-item").count() == 5)
            check("crisis: notice milestone done", page.locator("#recovery .recovery-item.is-done").count() == 1)
            page.evaluate("window.scrollTo({top: document.getElementById('result').offsetTop - 12, behavior: 'instant'})")
            page.wait_for_timeout(200)
            page.screenshot(path=str(EVIDENCE / "02-desktop-exemption-crisis.png"))

            # ---- Recovery milestones ------------------------------------
            milestone_checkbox(page, "Re-registered residence").check()
            page.wait_for_timeout(200)
            check("recovery: opposability held after re-registration", metric_value(page, "Opposability") == "Held",
                  metric_value(page, "Oppossability") if False else metric_value(page, "Opposability"))
            check("recovery: still critical before approval", grade(page) == "Critical", grade(page))

            milestone_checkbox(page, "Leasehold order completed").check()
            page.wait_for_timeout(200)
            check("recovery: priority right held after leasehold order", metric_value(page, "Priority right") == "Held",
                  metric_value(page, "Priority right"))

            milestone_checkbox(page, "Guarantee performance claim filed").check()
            page.wait_for_timeout(200)

            milestone_checkbox(page, "Full approval").check()
            page.wait_for_timeout(250)
            check("recovery: grade Recovered", grade(page) == "Recovered", grade(page))
            check("recovery: residual score 10", gauge(page) == "10", gauge(page))
            check("recovery: recovered banner shown", page.locator(".recovered-banner").count() == 1)
            tops = top_actions(page)
            check("recovery: close out after approval first", "Close out after approval" in tops[0], str(tops))
            check("recovery: all milestones done", page.locator("#recovery .recovery-item.is-done").count() == 5)

            # ---- Action checkbox + reload persistence -------------------
            first_action = page.locator(".action-item").first
            first_action.locator("input[type=checkbox]").check()
            page.wait_for_timeout(150)
            page.evaluate("window.scrollTo({top: document.getElementById('recovery').offsetTop - 12, behavior: 'instant'})")
            page.wait_for_timeout(200)
            page.screenshot(path=str(EVIDENCE / "03-desktop-recovery-plan.png"))

            page.reload(wait_until="load")
            page.wait_for_function("() => !!window.__jeonseGuardRuntime", timeout=15000)
            page.wait_for_timeout(300)
            check("reload: recovered state persisted", grade(page) == "Recovered", grade(page))
            check("reload: checked action persisted",
                  page.locator(".action-item").first.locator("input[type=checkbox]").is_checked())
            check("reload: checked action text says 1 of", "1 of" in page.locator(".plan-card .count-pill").inner_text(),
                  page.locator(".plan-card .count-pill").inner_text())

            # ---- Exports ------------------------------------------------
            with page.expect_download() as dl:
                page.get_by_role("button", name="Download Markdown").click()
            md_name = dl.value.suggested_filename
            md_path = dl.value.path()
            md_text = Path(md_path).read_text(encoding="utf-8")
            check("export: markdown filename", re.match(r"jeonse-guard-report-\d{8}-\d{4}\.md$", md_name) is not None, md_name)
            check("export: markdown has report title", "# Jeonse Guard — Jeonse safety report" in md_text)
            check("export: markdown has recovery timeline", "## Recovery timeline — the D+240 path" in md_text)
            check("export: markdown says Recovered", "Recovered" in md_text)
            check("export: markdown has no undefined", "undefined" not in md_text)

            with page.expect_download() as dl:
                page.get_by_role("button", name="Download JSON").click()
            json_name = dl.value.suggested_filename
            data = json.loads(Path(dl.value.path()).read_text(encoding="utf-8"))
            check("export: json filename", re.match(r"jeonse-guard-report-\d{8}-\d{4}\.json$", json_name) is not None, json_name)
            check("export: json grade recovered", data["summary"]["grade"] == "recovered", data["summary"]["grade"])
            check("export: json has no personal fields",
                  not any(re.search(r"name|phone|address|account|email", k) for k in data["inputs"].keys()))
            check("export: json recovery milestones all done", all(m["done"] for m in data["recovery"]["milestones"]))

            # ---- Language toggle ---------------------------------------
            page.locator(".lang-switch button").nth(1).click()
            page.wait_for_timeout(250)
            check("lang: heading in Korean", "전세" in page.locator("h1").inner_text(), page.locator("h1").inner_text()[:40])
            check("lang: grade pill in Korean", grade(page) == "회복 완료", grade(page))
            check("lang: scenario card in Korean", page.locator(".scenario-name").first.inner_text().strip() == "안전한 전세")
            page.locator(".lang-switch button").nth(0).click()
            page.wait_for_timeout(200)
            check("lang: back to English", "Check your jeonse" in page.locator("h1").inner_text())

            # ---- Form: stage change reveals before-signing section ------
            page.locator("#field-stage").select_option("before_signing")
            page.wait_for_timeout(250)
            check("form: before-signing safeguards visible", page.locator("#sec-contract").is_visible())
            check("form: stage cleared scenario flag", page.locator(".scenario-card.is-active").count() == 0)

            # ---- Reset + assistant section screenshot -------------------
            page.get_by_role("button", name="Start over").click()
            page.wait_for_timeout(200)
            check("reset: back to empty before-signing form", grade(page) == "Caution" and gauge(page) == "30",
                  f"{grade(page)} {gauge(page)}")
            page.evaluate("window.scrollTo({top: document.getElementById('assistant').offsetTop, behavior: 'instant'})")
            page.wait_for_timeout(250)
            page.screenshot(path=str(EVIDENCE / "05-desktop-assistant.png"))

            # desktop overflow
            ok, detail = no_overflow(page)
            check("desktop: no horizontal overflow", ok, detail)
            check("desktop: no console errors", len(plog.errors) == 0, "; ".join(plog.errors[:3]))
            ctx.close()

            # =============================================================
            # 2) MOBILE 390x844 (touch)
            # =============================================================
            log("=== MOBILE 390x844 ===")
            mctx = browser.new_context(
                viewport={"width": 390, "height": 844}, device_scale_factor=1, is_mobile=True, has_touch=True
            )
            mpage = mctx.new_page()
            mlog = PageLog(mpage, "mobile")
            mpage.goto(f"{BASE}/", wait_until="load")
            mpage.wait_for_function("() => !!window.__jeonseGuardRuntime", timeout=15000)
            mpage.wait_for_timeout(300)

            ok, detail = no_overflow(mpage)
            check("mobile: no horizontal overflow on load", ok, detail)
            order = mpage.evaluate(
                """() => { const s = document.querySelector('.col-side').getBoundingClientRect();
                           const m = document.querySelector('.col-main').getBoundingClientRect(); return {side: s.top, main: m.top}; }"""
            )
            check("mobile: result panel comes before the form", order["side"] < order["main"], str(order))

            mpage.locator(".scenario-card").filter(has_text="Exemption crisis").first.tap()
            mpage.wait_for_timeout(300)
            check("mobile: crisis grade Critical", grade(mpage) == "Critical", grade(mpage))
            check("mobile: crisis score 100", gauge(mpage) == "100", gauge(mpage))
            ok, detail = no_overflow(mpage)
            check("mobile: no horizontal overflow after crisis", ok, detail)

            mpage.evaluate("window.scrollTo({top: document.getElementById('result').offsetTop - 12, behavior: 'instant'})")
            mpage.wait_for_timeout(250)
            mpage.screenshot(path=str(EVIDENCE / "04-mobile-exemption-crisis.png"))

            cb = milestone_checkbox(mpage, "Re-registered residence")
            cb.scroll_into_view_if_needed()
            cb.tap()
            mpage.wait_for_timeout(250)
            check("mobile: milestone tap updates opposability",
                  mpage.locator("#recovery .recovery-item.is-done").count() == 2,
                  str(mpage.locator("#recovery .recovery-item.is-done").count()))

            ok, detail = no_overflow(mpage)
            check("mobile: no horizontal overflow at the end", ok, detail)
            check("mobile: runtime mounted", mpage.locator("#assistant-status").get_attribute("data-state") == "needs-key",
                  str(mpage.locator("#assistant-status").get_attribute("data-state")))
            check("mobile: chat input exists", mpage.locator("#ns-input").count() == 1)
            check("mobile: no console errors", len(mlog.errors) == 0, "; ".join(mlog.errors[:3]))
            mctx.close()

            browser.close()

    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except Exception:
            server.kill()

    report["checks"] = checks
    report["failures"] = failures
    report["result"] = "pass" if not failures else "fail"
    (EVIDENCE / "e2e-report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    log(f"RESULT: {'PASS' if not failures else 'FAIL'} — {len(checks) - len(failures)}/{len(checks)} checks passed")
    return 0 if not failures else 1


if __name__ == "__main__":
    sys.exit(main())
