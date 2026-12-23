"""Generate the offline settings module. Only needed after changing lab.json."""

import json
import math
from pathlib import Path

root = Path(__file__).resolve().parent
data = json.loads((root.parent / "inputs" / "lab.json").read_text(encoding="utf8"))
if data["gravity"] != 9.8 or data["limits"] != {
    "angle": [10, 45, 1],
    "speed": [6, 24, 0.5],
    "height": [0, 6, 0.1],
}:
    raise ValueError("模型参数须与实验规格一致")
ids = set()
for case in data["experiments"]:
    if not case["label"].strip() or case["id"] in ids:
        raise ValueError("预设标签为空或编号重复")
    ids.add(case["id"])
    for key, (lo, hi, step) in data["limits"].items():
        v = case[key]
        if not lo <= v <= hi or not math.isclose(
            (v - lo) / step, round((v - lo) / step), abs_tol=1e-8
        ):
            raise ValueError(f"预设 {case['id']} 的 {key} 超出范围或偏离步长")
if ids != {"flat", "ledge", "merge"}:
    raise ValueError("应有平地、高台、重合三个预设")
s = json.dumps(data, ensure_ascii=False, indent=2, allow_nan=False)
(root / "settings.js").write_bytes(("window.LAB = " + s + ";\n").encode())
print("已写入 settings.js，包含 3 组实验。")
