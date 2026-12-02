# Interactive smoke test: load the game, click a bed, water it, sleep a day.
# Usage: python3 smoke.py  (server must be running on :8091)
from playwright.sync_api import sync_playwright

errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path="/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome"
    )
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto("http://localhost:8091/game/", wait_until="load")
    page.wait_for_timeout(800)
    # Hoe tool (key 1), click first bed (56+59, 218+46), plant (key 2), water (key 3),
    # fertilize (key 6) so the bed grows an extra step tonight.
    page.keyboard.press("1")
    page.mouse.click(115, 264)
    page.keyboard.press("2")
    page.mouse.click(115, 264)
    page.keyboard.press("3")
    page.mouse.click(115, 264)
    page.keyboard.press("6")
    page.mouse.click(115, 264)
    page.wait_for_timeout(300)
    # Sleep to end the day, dismiss the summary, sell (empty basket), buy a seed.
    page.keyboard.press("n")
    page.wait_for_timeout(300)
    page.mouse.click(400, 360)
    page.keyboard.press("s")
    page.keyboard.press("b")
    # Click the Big Can upgrade card (panel x=884, cards y=610; centre of card 1).
    # A fresh garden cannot afford 60 coins yet, so this exercises the guard
    # message; the owned rendering is covered by the ?shot= scenes.
    page.mouse.click(946, 636)
    page.wait_for_timeout(300)
    browser.close()
print("smoke errors:", errors if errors else "none")
