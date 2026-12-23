window.LAB = {
  "title": "互余角双球实验",
  "gravity": 9.8,
  "units": {
    "angle": "deg",
    "speed": "m/s",
    "height": "m",
    "time": "s"
  },
  "limits": {
    "angle": [
      10,
      45,
      1
    ],
    "speed": [
      6,
      24,
      0.5
    ],
    "height": [
      0,
      6,
      0.1
    ]
  },
  "experiments": [
    {
      "id": "flat",
      "label": "平地对照",
      "angle": 30,
      "speed": 14,
      "height": 0
    },
    {
      "id": "ledge",
      "label": "高台对照",
      "angle": 30,
      "speed": 14,
      "height": 2.5
    },
    {
      "id": "merge",
      "label": "重合轨迹",
      "angle": 45,
      "speed": 14,
      "height": 0
    }
  ],
  "assume": "质点，忽略空气阻力。两球同时同地同速出发。首次落地后位置固定，不弹跳。"
};
