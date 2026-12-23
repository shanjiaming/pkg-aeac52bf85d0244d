# 两个角度，一个落点？

一道中等难度的抛体运动可视化编程题。用同一对球检验互余角等射程的适用边界。

## 分发

- 作答材料为 [科技馆委托](brief/commission.md)、[展项输入](inputs/lab.json) 和 [参数说明](inputs/guide.md)。不要将其他目录随题面发出。
- 评测方使用 [参考网页](reference/index.html)、[逐项判定表](rubric/checklist.md) 和 [来源授权](SOURCES.md)。运行时请完整保留 reference 目录，双击其中的 index.html。无需安装包、联网、服务器或登录。
- 先点平地的「A 落地」，观察 B 还在飞。再切换「高台对照」，读射程差。还可以拖动时间轴到最高点、关闭预测轨迹后慢放。

## 完整实现与复建

`motion.js` 只计算物理状态，先将初速分解为水平 u、竖直 w，落地时刻为 (w + √(w² + 2gh)) / g。延迟取样用实际时刻与本球落地时刻中更早的一个。另一颗球仍按相同钟表取样。`court.js` 将时间参数化的抛物线精确映射为二次 Bézier 曲线，控制点为 (ut/2, h + wt/2)，避免逐帧积累位置误差。

`index.html` 提供结构和原理，`field.css` 管理布局。已生成的 `settings.js` 随成品交付。若修改了输入，在根目录执行 `python3 reference/build.py`，用 Python 3.9 及以上标准库重新生成配置。除这个配置外无须编译。

## 复验与证据

| 需求 | 实现入口 | 对应操作和证据 |
|---|---|---|
| E1、E4 初态和物理量 | flight、setConditions、render | [平地](evidence/flat.png)，Q1、Q4–Q6 |
| E2 同比例曲线与箭头 | drawField、curve、render | V1–V5，[高台上的 A 落地](evidence/ledge.png) |
| E3、E5 共用时间和事件 | seek、tick、flight.at | F2–F5，Q2–Q3 |
| E6、E7 阅读和响应式布局 | 原理弹层、ResizeObserver、field.css | F6–F7，[手机](evidence/mobile.png) |

1. 运行 `node evidence/oracle.cjs`。Node.js 18+，无第三方包。二分查找下降段的根，逐组验证所有可选参数。参看 [误差日志](evidence/numbers.txt)。计算与显示误差分开判断。
2. 可选运行 `node evidence/controls.cjs`。需另装 Node.js、Playwright 及 Chromium。设置 `TEST_BROWSER=webkit` 时使用 WebKit。可用 `CHROME_BIN` 指向本机 Chromium。该测试脚本只操作本地页面，运行时离线。加 `--capture` 才更新 Chromium 截图。参看 [Chromium 记录](evidence/desktop-run.txt) 和 [WebKit 记录](evidence/webkit-run.txt)。
3. 在根目录运行 `shasum -a 256 -c SHA256SUMS` 可核对随附文件。校验清单不含其自身。
