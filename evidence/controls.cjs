const { chromium, webkit } = require("playwright"),
  { pathToFileURL } = require("node:url"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const web = process.env.TEST_BROWSER === "webkit";
const snap = process.argv.includes("--capture");
async function test() {
  const browser = await (web ? webkit : chromium).launch({
    executablePath: web ? undefined : process.env.CHROME_BIN,
  });
  try {
    const p = await browser.newPage({
      offline: true,
      viewport: { width: 1440, height: 1000 },
      locale: "zh-CN",
    });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    p.on("request", (r) => {
      if (!r.url().startsWith("file:")) errors.push(r.url());
    });
    await p.goto(pathToFileURL(path.join(__dirname, "../reference/index.html")).href);
    const read = async (id) => p.locator("#" + id).textContent();
    const metrics = () => p.locator("#rows td[data-name] > span > span").allTextContents();
    const set = async (id, value) =>
      p.locator("#" + id).evaluate((s, v) => {
        s.value = v;
        s.dispatchEvent(new Event("input", { bubbles: true }));
      }, String(value));
    const click = (id) => p.click("#" + id),
      jump = (k) => p.click('[data-evt="' + k + '"]');
    const shot = async (file) => {
      if (!web && snap) {
        await p.mouse.move(1, 1);
        await p.waitForTimeout(90);
        await p.screenshot({ path: path.join(__dirname, file + ".png"), fullPage: true });
      }
    };
    const flat = ["0.00", "0.00", "2.50", "1.43", "17.32", "0.00", "0.00", "7.50", "2.47", "17.32"];
    assert.deepEqual(await metrics(), flat);
    await shot("flat");
    await jump("aPeak");
    assert.equal(await read("n01"), "2.50");
    await jump("bPeak");
    assert.equal(await read("n11"), "7.50");
    await jump("aEnd");
    assert.equal(await read("stage"), "A 已落地");
    assert.equal(await read("n00"), "17.32");
    assert.equal(await read("n01"), "0.00");
    assert.equal(await read("n11"), "7.32");
    await jump("bEnd");
    assert.equal(await read("stage"), "均已落地");
    assert.equal(await read("n10"), "17.32");
    await click("ledge");
    assert.deepEqual(await metrics(), [
      "0.00",
      "2.50",
      "5.00",
      "1.72",
      "20.91",
      "0.00",
      "2.50",
      "10.00",
      "2.67",
      "18.66",
    ]);
    assert.ok((await read("delta")).includes("2.25"));
    await jump("aEnd");
    await click("arrows");
    await shot("ledge");
    assert.equal(await p.locator("#traveled [transform]").count(), 1);
    await click("guide");
    assert.ok(!(await p.locator("#predicted").isVisible()));
    await click("merge");
    await jump("bEnd");
    assert.equal(await read("n04"), "20.00");
    assert.equal(await read("n12"), "5.00");
    assert.equal(await read("n03"), "2.02");
    await click("reset");
    await set("clock", 5000);
    assert.equal(await read("n11"), "7.50");
    await click("rewind");
    await p.selectOption("#speedRate", "0.25");
    await click("play");
    await p.waitForTimeout(260);
    await click("play");
    const during = await read("time");
    assert.ok(+during > 0);
    await p.waitForTimeout(120);
    assert.equal(await read("time"), during);
    await p.selectOption("#speedRate", "2");
    await click("play");
    await p.waitForFunction(() => document.querySelector("#stage").textContent === "均已落地");
    await click("play");
    await click("read");
    assert.ok(await p.isVisible("#method"));
    await p.keyboard.press("Escape");
    assert.ok(!(await p.isVisible("#method")));
    await click("reset");
    assert.deepEqual(await metrics(), flat);
    assert.equal(await p.locator("#speedRate").inputValue(), "1");
    const sizes = [1440, 1061, 940, 851, 850, 768, 601, 600, 423, 390, 375, 320];
    for (const width of sizes) {
      await p.setViewportSize({ width, height: 844 });
      await p.waitForTimeout(55);
      if (width === 390) await shot("mobile");
      for (const [a, v, h] of [
        [10, 6, 6],
        [44, 24, 0],
        [45, 6, 6],
        [30, 14, 0],
      ]) {
        await set("angle", a);
        await set("speed", v);
        await set("height", h);
        await jump("bPeak");
        const fits = await p.evaluate(() => {
          const court = document.querySelector("#court"),
            w = court.viewBox.baseVal.width,
            h = court.viewBox.baseVal.height;
          return (
            document.documentElement.scrollWidth <= window.innerWidth &&
            ["ball0", "ball1"].every((id) => {
              const el = document.getElementById(id);
              return (
                +el.getAttribute("cx") >= 0 &&
                +el.getAttribute("cx") <= w &&
                +el.getAttribute("cy") >= 0 &&
                +el.getAttribute("cy") <= h
              );
            }) &&
            !court.innerHTML.includes("NaN")
          );
        });
        assert.ok(fits, "视口 " + width + " 角度 " + a + " 初速 " + v + " 高度 " + h);
        await click("reset");
      }
    }
    assert.deepEqual(errors, []);
    console.log("PASS", web ? "WebKit" : "Chromium", browser.version(), "断网测试");
    console.log(
      "平地 A/B 到顶、落地，先落地静止，高台、重合、滑杆、倍速、时间定位、暂停与重播、显示开关、帮助与复位均通过",
    );
    console.log("12 种视口 × 4 组参数，球心均在视口内，页面无横向溢出。外部请求和脚本错误均为 0。");
  } finally {
    await browser.close();
  }
}
test().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
