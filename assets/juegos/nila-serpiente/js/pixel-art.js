(function (global) {
  "use strict";

  const CELL = 16;
  const SIZE = 20;
  const THEMES = [
    { kind: "meadow", ground: "#2a3228", tile: "#343d2f", light: "#5d6a49", shade: "#1b221d", accent: "#d8bc68", sky: "#24394c" },
    { kind: "forest", ground: "#14262b", tile: "#1b3338", light: "#3d6065", shade: "#0d1a1e", accent: "#93bd65", sky: "#172d3a" },
    { kind: "moonGarden", ground: "#171a31", tile: "#222541", light: "#43486b", shade: "#101326", accent: "#d8a8ef", sky: "#11172f" },
    { kind: "ice", ground: "#284a60", tile: "#35617b", light: "#86bdca", shade: "#1b344c", accent: "#d4f1ef", sky: "#24394f" },
    { kind: "bramble", ground: "#352f29", tile: "#4c3a2f", light: "#766042", shade: "#211f1e", accent: "#96a64e", sky: "#302b38" },
    { kind: "mirror", ground: "#292a4d", tile: "#393963", light: "#7776aa", shade: "#1b1c38", accent: "#c5a5ed", sky: "#252443" },
    { kind: "swamp", ground: "#2b3029", tile: "#363a2f", light: "#666548", shade: "#1a1f1d", accent: "#8da77a", sky: "#1c3038" },
    { kind: "fireflies", ground: "#202944", tile: "#2b3451", light: "#555573", shade: "#151d35", accent: "#efd77a", sky: "#151e38" },
    { kind: "castle", ground: "#353b43", tile: "#4a5058", light: "#858079", shade: "#242b34", accent: "#cba35b", sky: "#202b3d" },
    { kind: "tower", ground: "#282735", tile: "#393448", light: "#65526a", shade: "#171823", accent: "#d5ad5d", sky: "#141729" }
  ];

  const GUARDIAN_COLORS = [
    ["#70513a", "#d0a35a", "#f0d48d"],
    ["#385f55", "#86bf76", "#d3ee9c"],
    ["#50545b", "#9d9b8e", "#d0c8aa"],
    ["#3c647e", "#93c6d6", "#e7f7f5"],
    ["#574435", "#8c9a42", "#d3c86a"],
    ["#4c4272", "#aaa2dc", "#e6defe"],
    ["#344a4a", "#70a69a", "#cae0c3"],
    ["#41415e", "#e4c85a", "#fff1a0"],
    ["#505158", "#b3a87e", "#f1d48b"],
    ["#282a39", "#656a77", "#d9b66d"]
  ];

  function px(ctx, x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function makeSheet(frameCount, painter) {
    const canvas = document.createElement("canvas");
    canvas.width = CELL * frameCount;
    canvas.height = CELL;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    for (let frame = 0; frame < frameCount; frame++) {
      ctx.save();
      ctx.translate(frame * CELL, 0);
      painter(ctx, frame);
      ctx.restore();
    }
    return canvas;
  }

  const nilaHead = makeSheet(2, (ctx, frame) => {
    const dark = "#08210f", green = "#7ed348", bright = "#d3f77f";
    px(ctx, 0, 4, 15, 8, dark); px(ctx, 2, 2, 12, 12, dark);
    px(ctx, 10, 5, 5, 7, dark); px(ctx, 12, 7, 3, 4, dark);
    px(ctx, 1, 5, 12, 6, green); px(ctx, 4, 3, 8, 10, green);
    px(ctx, 10, 6, 4, 4, green); px(ctx, 13, 8, 2, 2, bright);
    px(ctx, 6, 4, 2, 2, bright); px(ctx, 8, 8, 2, 2, "#4fae3a");
    px(ctx, 11, 4, 2, 3, "#f5e7b0");
    px(ctx, 12, 5, 1, 2, "#202735");
    px(ctx, 14, 7, 1, 1, "#08210f");
    px(ctx, 5, 11, 5, 1, "#3e9a35");
    if (frame) px(ctx, 14, 11, 2, 1, "#dc695b");
    else px(ctx, 14, 10, 2, 1, "#dc695b");
  });

  const nilaBody = makeSheet(2, (ctx, frame) => {
    px(ctx, 0, 3, 16, 10, "#08210f");
    px(ctx, 2, 0, 12, 16, "#08210f");
    px(ctx, 1, 4, 14, 8, "#7ed348");
    px(ctx, 3, 2, 10, 12, "#7ed348");
    px(ctx, 5, 5, 2, 2, "#d3f77f");
    px(ctx, 9, 9, 2, 2, "#4fae3a");
    px(ctx, 3 + frame * 2, 8, 2, 2, "#a6e862");
  });

  const guardians = makeSheet(20, (ctx, sheetFrame) => {
    const id = Math.floor(sheetFrame / 2);
    const frame = sheetFrame % 2;
    const [robe, trim, glow] = GUARDIAN_COLORS[id];
    px(ctx, 5, 7, 7, 7, "#171923");
    px(ctx, 4, 9, 9, 5, robe); px(ctx, 6, 7, 6, 8, robe);
    px(ctx, 5, 12, 8, 2, trim);
    px(ctx, 6, 4, 7, 5, "#171923"); px(ctx, 7, 3, 5, 5, robe);
    px(ctx, 8, 5, 1, 1, glow); px(ctx, 11, 5, 1, 1, glow);
    px(ctx, 8, 7, 3, 1, "#d4b28b");

    if (id === 0) {
      px(ctx, 4, 2, 9, 2, trim); px(ctx, 6, 1, 5, 1, "#d7c07d");
      px(ctx, 2, 5, 3, 2, "#9a7951");
    } else if (id === 1) {
      px(ctx, 1, 6, 4, 3, glow); px(ctx, 12, 6, 3, 3, glow);
      px(ctx, 7, 2, 1, 2, trim);
    } else if (id === 2) {
      px(ctx, 5, 2, 8, 3, trim); px(ctx, 7, 1, 2, 2, glow);
      px(ctx, 11, 1, 2, 2, glow);
    } else if (id === 3) {
      px(ctx, 5, 2, 8, 3, trim); px(ctx, 6, 1, 2, 2, glow);
      px(ctx, 11, 1, 2, 2, glow);
    } else if (id === 4) {
      px(ctx, 4, 4, 3, 2, "#7b873c"); px(ctx, 12, 4, 3, 2, "#7b873c");
      px(ctx, 5, 2, 2, 3, trim); px(ctx, 11, 2, 2, 3, trim);
    } else if (id === 5) {
      px(ctx, 3, 5, 2, 7, glow); px(ctx, 13, 5, 2, 7, glow);
      px(ctx, 4, 3, 2, 2, "#bdb7e4"); px(ctx, 12, 3, 2, 2, "#bdb7e4");
    } else if (id === 6) {
      px(ctx, 3, 8, 3, 4, glow); px(ctx, 12, 7, 3, 5, "#4c7f7a");
      px(ctx, 7, 1, 5, 2, "#a9cdb5");
    } else if (id === 7) {
      px(ctx, 2, 4, 2, 2, glow); px(ctx, 12, 2 + frame * 2, 2, 2, glow);
      px(ctx, 3, 11, 2, 2, "#fff0a0");
    } else if (id === 8) {
      px(ctx, 5, 2, 8, 3, trim); px(ctx, 7, 1, 4, 1, glow);
      px(ctx, 6, 6, 6, 1, "#d5d4cb");
    } else {
      px(ctx, 2, 3, 2, 12, "#6a5942"); px(ctx, 1, 2, 4, 2, trim);
      px(ctx, 1, 1, 3, 2, frame ? "#fff0a0" : "#e0bd62");
      px(ctx, 5, 2, 9, 3, "#252636"); px(ctx, 6, 3, 7, 5, "#4b4d59");
      px(ctx, 7, 4, 5, 3, "#9da0a6"); px(ctx, 8, 5, 1, 1, "#f5d274");
      px(ctx, 11, 5, 1, 1, "#f5d274");
      px(ctx, 5, 11, 8, 3, "#373947");
    }
  });

  const ITEM_INDEX = {
    berry: 0, rune: 1, mushroom: 2, lento: 3, escudo: 4, fantasma: 5, key: 6,
    coin: 7, vitality: 8, haste: 9, amulet: 10, "rune-life": 11,
    "rune-forest": 12, "rune-time": 13, "rune-fortune": 14,
    "rune-protection": 15, "rune-vision": 16
  };
  const items = makeSheet(34, (ctx, sheetFrame) => {
    const id = Math.floor(sheetFrame / 2);
    const frame = sheetFrame % 2;
    if (id === 0) {
      px(ctx, 6, 3, 5, 2, "#82b853"); px(ctx, 4, 6, 8, 7, "#711f35");
      px(ctx, 5, 5, 7, 7, "#c83e49"); px(ctx, 6, 6, 2, 2, "#f38a68");
      px(ctx, 8, 3, 2, 2, "#dce68a");
      if (frame) px(ctx, 11, 8, 2, 2, "#e65a5b");
    } else if (id === 1) {
      px(ctx, 7, 2, 3, 2, "#f6e18e"); px(ctx, 4, 5, 9, 8, "#a87b2a");
      px(ctx, 6, 4, 5, 9, "#f1c956"); px(ctx, 7, 6, 3, 5, "#fff1a0");
      if (frame) px(ctx, 3, 7, 2, 2, "#fff1a0");
    } else if (id === 2) {
      px(ctx, 5, 8, 7, 5, "#e5d4aa"); px(ctx, 4, 6, 9, 4, "#b84d53");
      px(ctx, 6, 4, 5, 3, "#cf6363"); px(ctx, 6, 7, 2, 1, "#fff0cb");
      px(ctx, 10, 7, 2, 1, "#fff0cb"); px(ctx, 7, 12, 3, 1, "#82613e");
    } else if (id === 3) {
      px(ctx, 6, 4, 5, 2, "#ead69b"); px(ctx, 5, 6, 7, 7, "#754f36");
      px(ctx, 6, 7, 5, 5, "#4c9ba0"); px(ctx, 7, 3, 3, 2, "#c7a86c");
      px(ctx, 7 + frame, 8, 2, 2, "#b7edf0");
    } else if (id === 4) {
      px(ctx, 6, 3, 5, 2, "#f5d274"); px(ctx, 4, 5, 9, 8, "#84612e");
      px(ctx, 6, 6, 5, 5, "#e3b94e"); px(ctx, 7, 7, 3, 3, "#fff1a0");
      px(ctx, 5, 12, 7, 2, "#7a5528");
    } else if (id === 5) {
      px(ctx, 6, 3, 5, 2, "#b2c3dd"); px(ctx, 5, 5, 7, 8, "#465775");
      px(ctx, 7, 6, 4, 5, "#a5b8d5"); px(ctx, 7, 7, 1, 2, "#26324c");
      px(ctx, 10, 7, 1, 2, "#26324c"); px(ctx, 6, 13, 5, 1, "#8295b4");
    } else if (id === 6) {
      px(ctx, 7, 2, 2, 2, "#fff0a0"); px(ctx, 6, 4, 4, 2, "#c69635");
      px(ctx, 8, 6, 2, 6, "#e6c45f"); px(ctx, 8, 11, 5, 2, "#e6c45f");
      px(ctx, 11, 9, 2, 3, "#e6c45f");
      if (frame) px(ctx, 4, 7, 2, 2, "#fff0a0");
    } else if (id === 7) {
      px(ctx, 5, 2, 6, 2, "#d29a32"); px(ctx, 3, 4, 10, 8, "#d29a32");
      px(ctx, 5, 6, 6, 4, "#ffe27a"); px(ctx, 6, 7, 2, 2, "#fff4b0");
      px(ctx, 5, 12, 6, 2, "#9a6829");
    } else if (id === 8 || id === 9) {
      const liquid = id === 8 ? "#ce5262" : "#62b5ce";
      px(ctx, 6, 2, 4, 3, "#ead69b"); px(ctx, 5, 5, 6, 2, "#8d744d");
      px(ctx, 4, 7, 8, 6, "#705239"); px(ctx, 6, 8, 4, 4, liquid);
      px(ctx, 7, 8, 2, 2, "#e4f3d7");
      if (frame) px(ctx, 12, 6, 2, 2, "#fff0a0");
    } else if (id === 10) {
      px(ctx, 7, 2, 2, 3, "#f5d274"); px(ctx, 5, 5, 6, 6, "#e3b94e");
      px(ctx, 7, 6, 2, 3, "#fff1a0"); px(ctx, 6, 11, 4, 2, "#9a6829");
      if (frame) px(ctx, 4, 7, 2, 2, "#fff1a0");
    } else {
      const runeColors = ["#d95d5d", "#75b854", "#67b8d5", "#e7c45e", "#81d8dc", "#b2a1e5"];
      const color = runeColors[id - 11] || "#f1d478";
      px(ctx, 7, 1, 3, 3, "#fff0a0");
      px(ctx, 5, 4, 7, 2, color); px(ctx, 6, 6, 5, 2, color);
      px(ctx, 7, 8, 3, 3, color); px(ctx, 8, 11, 2, 3, "#8d6a39");
      px(ctx, 4, 5, 2, 2, "#fff0a0");
      if (frame) px(ctx, 11, 8, 2, 2, "#fff0a0");
    }
  });

  function drawSheet(ctx, source, frame, x, y, size) {
    const frames = source.width / CELL;
    const selected = Math.max(0, Math.min(frames - 1, frame | 0));
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source, selected * CELL, 0, CELL, CELL, Math.round(x), Math.round(y), size, size);
  }

  function skinFilter(skin) {
    if (skin === "moonlit") return "hue-rotate(95deg) saturate(.8) brightness(1.12)";
    if (skin === "golden") return "sepia(.9) saturate(1.8) hue-rotate(345deg)";
    return "none";
  }

  function drawNilaBody(ctx, x, y, size, frame, skin) {
    ctx.save();
    ctx.filter = skinFilter(skin);
    drawSheet(ctx, nilaBody, frame % 2, x, y, size);
    ctx.restore();
  }

  function drawNilaHead(ctx, x, y, size, dx, dy, frame, skin) {
    const angle = dx === 0 && dy === -1 ? -Math.PI / 2 :
      dx === 0 && dy === 1 ? Math.PI / 2 : dx === -1 ? Math.PI : 0;
    ctx.save();
    ctx.filter = skinFilter(skin);
    ctx.translate(x + size / 2, y + size / 2);
    ctx.rotate(angle);
    drawSheet(ctx, nilaHead, frame % 2, -size / 2, -size / 2, size);
    ctx.restore();
  }

  function drawGuardian(ctx, id, x, y, size, frame) {
    drawSheet(ctx, guardians, id * 2 + frame % 2, x, y, size);
  }

  function drawItem(ctx, kind, x, y, size, frame) {
    const id = ITEM_INDEX[kind] ?? ITEM_INDEX.berry;
    const aura = kind.startsWith("rune") || kind === "key" || kind === "coin" ? "#f5d274" :
      kind === "fantasma" || kind === "haste" ? "#8ab4d6" : kind === "mushroom" || kind === "vitality" ? "#d16d74" : "#8bcf8b";
    const pulse = frame % 2 ? 0.3 : 0.16;
    ctx.globalAlpha = pulse;
    px(ctx, x + size * 0.2, y + size * 0.2, size * 0.6, size * 0.6, aura);
    ctx.globalAlpha = 1;
    drawSheet(ctx, items, id * 2 + frame % 2, x, y, size);
  }

  function drawCrescent(ctx, x, y, unit, background) {
    const moon = "#e7d8ff";
    px(ctx, x + 3 * unit, y, 4 * unit, unit, moon);
    px(ctx, x + unit, y + unit, 7 * unit, unit, moon);
    px(ctx, x, y + 2 * unit, 8 * unit, 2 * unit, moon);
    px(ctx, x + unit, y + 4 * unit, 7 * unit, unit, moon);
    px(ctx, x + 2 * unit, y + 5 * unit, 6 * unit, unit, moon);
    px(ctx, x + 3 * unit, y + 6 * unit, 4 * unit, unit, moon);
    px(ctx, x + 5 * unit, y + unit, 3 * unit, unit, background);
    px(ctx, x + 4 * unit, y + 2 * unit, 4 * unit, 2 * unit, background);
    px(ctx, x + 5 * unit, y + 4 * unit, 3 * unit, unit, background);
    px(ctx, x + 6 * unit, y + 5 * unit, 2 * unit, unit, background);
  }

  function drawMoonFlower(ctx, x, y, size, state, frame) {
    const center = Math.floor(size / 2);
    px(ctx, x + center - 1, y + center, 2, size - center, "#47704f");
    px(ctx, x + center - 5, y + size - 5, 5, 2, "#79a86a");
    px(ctx, x + center + 1, y + size - 8, 5, 2, "#79a86a");
    if (state === "cerrada") {
      px(ctx, x + 4, y + 9, size - 8, 6, frame % 2 ? "#f05299" : "#c83883");
      px(ctx, x + 7, y + 7, size - 14, 3, "#ff9bc9");
      px(ctx, x + 3, y + 8, 3, 3, "#ff5a9e");
      px(ctx, x + size - 6, y + 8, 3, 3, "#ff5a9e");
      px(ctx, x + center - 1, y + 10, 2, 4, "#ffe18a");
      return;
    }

    const petal = state === "aviso" && frame % 2 ? "#fff0a0" : "#d99bf2";
    const glow = state === "aviso" ? "#fff4b5" : "#f4d8ff";
    px(ctx, x + center - 2, y + 3, 4, 4, petal);
    px(ctx, x + center - 6, y + 6, 4, 4, petal);
    px(ctx, x + center + 2, y + 6, 4, 4, petal);
    px(ctx, x + center - 4, y + 9, 8, 4, glow);
    px(ctx, x + center - 2, y + 10, 4, 3, "#f5cf68");
  }

  function drawBlock(ctx, x, y, size, kind, index) {
    const theme = THEMES[index % THEMES.length];
    px(ctx, x, y, size, size, theme.shade);
    px(ctx, x + 2, y + 2, size - 4, size - 5, theme.tile);
    px(ctx, x + 2, y + 2, size - 4, 3, theme.light);
    px(ctx, x + 4, y + Math.floor(size / 2), size - 8, 2, theme.shade);
    if (kind === "mobile") {
      px(ctx, x + 5, y + 5, 3, 3, theme.accent);
      px(ctx, x + size - 8, y + size - 8, 3, 3, theme.accent);
    }
  }

  function drawFog(ctx, x, y, size, region) {
    px(ctx, x, y, size, size, THEMES[region] ? THEMES[region].shade : THEMES[0].shade);
  }

  function drawGroundDetail(ctx, x, y, theme, seed, size) {
    const pxSize = 4;
    if (theme.kind === "ruins" || theme.kind === "castle" || theme.kind === "tower") {
      px(ctx, x + ((seed % 3) + 1) * pxSize, y + pxSize * (seed % 3 + 1), size - 8, 2, theme.shade);
      if (seed % 2) px(ctx, x + pxSize, y + size - pxSize * 2, pxSize * 2, 2, theme.light);
      return;
    }
    if (theme.kind === "ice") {
      px(ctx, x + pxSize, y + pxSize * 2, pxSize, 2, theme.light);
      px(ctx, x + pxSize * 2, y + pxSize * 2 + 2, pxSize * 2, 2, theme.light);
      if (seed % 3 === 0) px(ctx, x + size - pxSize * 2, y + size - pxSize * 2, pxSize, 2, "#badce3");
      return;
    }
    if (theme.kind === "swamp") {
      if (seed % 4 === 0) px(ctx, x + pxSize * 2, y + pxSize * 2, pxSize * 3, pxSize * 2, "#40574b");
      if (seed % 3 === 0) px(ctx, x + size - pxSize * 2, y + size - pxSize * 2, pxSize, pxSize, theme.accent);
      return;
    }
    if (theme.kind === "moonGarden") {
      if (seed % 3 === 0) {
        px(ctx, x + pxSize, y + pxSize * 2, pxSize, pxSize, theme.accent);
        px(ctx, x + pxSize * 2, y + pxSize * 2, pxSize, pxSize, "#f1d8ff");
      }
      return;
    }
    if (theme.kind === "mirror" || theme.kind === "fireflies") {
      if (seed % 4 === 0) px(ctx, x + pxSize * (1 + seed % 2), y + pxSize * (1 + seed % 3), pxSize, pxSize, theme.light);
      return;
    }
    if (theme.kind === "bramble") {
      if (seed % 3 === 0) {
        px(ctx, x + pxSize * 2, y + pxSize * 2, pxSize, pxSize * 2, theme.accent);
        px(ctx, x + pxSize, y + pxSize * 2, pxSize * 3, pxSize, theme.shade);
      }
      return;
    }
    if (seed % 3 === 0) {
      px(ctx, x + pxSize * (1 + seed % 3), y + pxSize * (2 + seed % 2), pxSize, pxSize, theme.light);
      px(ctx, x + pxSize * 3, y + size - pxSize * 2, pxSize, pxSize, theme.shade);
    }
  }

  function drawBackground(ctx, region, time) {
    const theme = THEMES[region] || THEMES[0];
    ctx.imageSmoothingEnabled = false;
    px(ctx, 0, 0, 400, 400, theme.ground);
    for (let x = 0; x < 20; x++) {
      for (let y = 0; y < 20; y++) {
        const seed = (x * 37 + y * 61 + region * 97) % 17;
        const tx = x * SIZE, ty = y * SIZE;
        px(ctx, tx, ty, SIZE, SIZE, (x + y) % 2 ? theme.tile : theme.ground);
        px(ctx, tx, ty + SIZE - 2, SIZE, 2, theme.shade);
        px(ctx, tx + SIZE - 2, ty, 2, SIZE, theme.shade);
        drawGroundDetail(ctx, tx, ty, theme, seed, SIZE);
      }
    }

    const drift = Math.floor(time * 3) % 400;
    ctx.globalAlpha = 0.42;
    for (let i = 0; i < 10; i++) {
      const x = (i * 47 + drift) % 400;
      const y = 10 + (i * 73) % 380;
      px(ctx, x, y, 4, 4, theme.accent);
      if (i % 3 === 0) px(ctx, (x + 4) % 400, y + 4, 4, 4, theme.light);
    }
    ctx.globalAlpha = 1;

    if (theme.kind === "forest" || theme.kind === "meadow" || theme.kind === "bramble") {
      const offset = Math.floor(time * 1.2) % 16;
      for (let i = 0; i < 10; i++) {
        const x = (i * 43 - offset + 400) % 400;
        px(ctx, x, 0, 4, 12, theme.shade);
        px(ctx, x - 4, 4, 12, 4, theme.tile);
        px(ctx, x + 4, 8, 4, 4, theme.light);
        px(ctx, x + 8, 12, 4, 4, theme.shade);
      }
    }
    if (theme.kind === "moonGarden") {
      drawCrescent(ctx, 324, 20, 4, theme.sky);
      px(ctx, 0, 372, 400, 28, "#12172c");
      for (let x = 12; x < 400; x += 38) {
        px(ctx, x, 360, 3, 16, "#4e7858");
        px(ctx, x - 5, 356, 7, 7, "#cc9ce7");
        px(ctx, x + 4, 353, 7, 7, "#f0d7ff");
      }
    }
    if (theme.kind === "castle" || theme.kind === "tower") {
      for (let x = 0; x < 400; x += 40) {
        px(ctx, x, 0, 4, 20, theme.light);
        px(ctx, x + 4, 0, 2, 20, theme.shade);
      }
    }
  }

  function drawShield(ctx, cx, cy, radius, frame) {
    const left = Math.round(cx - radius), top = Math.round(cy - radius);
    const edge = frame % 2 ? "#8fe0dc" : "#6bb4c5";
    px(ctx, left + 6, top, radius * 2 - 12, 3, edge);
    px(ctx, left + 3, top + 3, 3, radius, edge);
    px(ctx, left + radius * 2 - 6, top + 3, 3, radius, edge);
    px(ctx, left + 6, top + radius, radius * 2 - 12, 3, edge);
    px(ctx, left + 9, top + radius + 3, radius * 2 - 18, 3, edge);
    px(ctx, left + radius - 2, top + 4, 4, radius, "#d4f2e7");
  }

  function drawSceneBase(ctx, width, height, theme, index) {
    px(ctx, 0, 0, width, height, theme.sky);
    for (let i = 0; i < 12; i++) {
      const x = (i * 29 + index * 13) % width;
      const y = (i * 17 + 9) % 70;
      px(ctx, x, y, 3, 3, i % 2 ? "#b8c5a0" : theme.accent);
    }
    px(ctx, 0, 82, width, height - 82, theme.ground);
    for (let x = 0; x < width; x += 16) {
      const rise = 58 + ((x * 7 + index * 11) % 24);
      px(ctx, x, rise, 16, 12, theme.shade);
      px(ctx, x + 4, rise - 4, 8, 8, theme.tile);
    }
  }

  function drawSceneLandmark(ctx, width, height, theme, index) {
    const x = width - 84, y = 30;
    if (index === 0) {
      px(ctx, x + 10, y + 28, 54, 46, "#777875");
      px(ctx, x + 4, y + 16, 14, 58, "#99978a");
      px(ctx, x + 56, y + 16, 14, 58, "#99978a");
      px(ctx, x, y + 12, 22, 8, "#b18d53"); px(ctx, x + 52, y + 12, 22, 8, "#b18d53");
      px(ctx, x + 31, y + 44, 13, 30, "#322b30");
      return;
    }
    if (index === 2) {
      drawCrescent(ctx, x + 22, y, 3, theme.sky);
      px(ctx, x + 34, y + 46, 4, 30, "#456b50");
      px(ctx, x + 26, y + 42, 18, 12, "#d99bf2");
      px(ctx, x + 29, y + 44, 12, 8, "#f2dcff");
      px(ctx, x + 52, y + 52, 4, 24, "#456b50");
      px(ctx, x + 46, y + 48, 16, 10, "#c78be1");
      return;
    }
    if (index === 8 || index === 9) {
      const stone = index === 9 ? "#55535f" : "#77766e";
      px(ctx, x + 20, y + 12, 42, 68, stone);
      px(ctx, x + 14, y + 8, 54, 8, theme.accent);
      px(ctx, x + 28, y, 26, 12, index === 9 ? "#373344" : "#555158");
      px(ctx, x + 34, y + 36, 12, 22, "#1a1b29");
      if (index === 9) px(ctx, x + 46, y + 20, 3, 42, "#c7a35c");
      return;
    }
    if (index === 3) {
      px(ctx, x + 12, y + 46, 60, 25, "#47728c");
      px(ctx, x + 20, y + 32, 12, 14, "#d9eff0");
      px(ctx, x + 49, y + 20, 14, 26, "#d9eff0");
      px(ctx, x + 34, y + 52, 4, 3, "#f7fbef");
      return;
    }
    if (index === 6 || index === 7) {
      px(ctx, x + 4, y + 56, 70, 18, "#31524a");
      px(ctx, x + 14, y + 48, 10, 8, theme.accent);
      px(ctx, x + 48, y + 38, 6, 6, "#f4df88");
      px(ctx, x + 60, y + 28, 4, 4, "#f4df88");
      return;
    }
    for (let i = 0; i < 4; i++) {
      px(ctx, x + i * 18, y + 32 + (i % 2) * 8, 7, 45, theme.shade);
      px(ctx, x - 2 + i * 18, y + 26 + (i % 2) * 8, 11, 8, theme.light);
    }
  }

  function drawStoryScene(canvas, scene, region, guardianIndex) {
    const ctx = canvas.getContext("2d");
    const width = canvas.width, height = canvas.height;
    const index = Math.max(0, Math.min(THEMES.length - 1, region | 0));
    const theme = THEMES[index];
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.scale(width / 320, height / 160);
    drawSceneBase(ctx, 320, 160, theme, index);
    drawSceneLandmark(ctx, 320, 160, theme, index);
    if (scene === "intro") {
      px(ctx, 204, 28, 22, 56, "#40364e");
      px(ctx, 198, 24, 34, 7, "#77618a");
      px(ctx, 210, 14, 10, 10, "#584568");
      px(ctx, 213, 6, 4, 8, "#8d6a99");
      px(ctx, 211, 47, 3, 8, "#d5ad5d");
      px(ctx, 217, 47, 3, 8, "#d5ad5d");
      px(ctx, 210, 70, 10, 14, "#201d31");
    } else if (index === 1) {
      for (let x = 0; x < 320; x += 48) {
        px(ctx, x + 4, 48, 10, 52, theme.shade);
        px(ctx, x, 40, 18, 18, theme.tile);
        px(ctx, x + 10, 34, 20, 24, theme.light);
        px(ctx, x + 4, 54, 30, 12, theme.shade);
      }
    } else if (index === 2) {
      for (let x = 12; x < 320; x += 42) {
        px(ctx, x, 100, 3, 22, "#47704f");
        px(ctx, x - 5, 94, 8, 8, "#d99bf2");
        px(ctx, x + 3, 98, 8, 8, "#f2dcff");
      }
    } else if (index === 3) {
      px(ctx, 0, 102, 320, 26, "#47728c");
      for (let x = 8; x < 320; x += 48) px(ctx, x, 100 + (x % 3) * 4, 28, 4, "#bde4eb");
    } else if (index === 4 || index === 6) {
      for (let x = 8; x < 320; x += 32) {
        px(ctx, x, 92, 4, 22, theme.accent);
        px(ctx, x - 4, 96, 12, 4, theme.shade);
      }
    } else if (index === 5 || index === 9) {
      for (let i = 0; i < 8; i++) {
        const x = 14 + i * 39, y = 34 + (i * 21) % 45;
        px(ctx, x, y, 4, 4, theme.accent);
        px(ctx, x + 4, y + 4, 4, 4, theme.light);
      }
    }
    if (scene === "final") {
      drawGuardian(ctx, 9, 248, 80, 36, 1);
      px(ctx, 232, 44, 4, 56, "#b6a78b");
      px(ctx, 228, 40, 12, 8, theme.accent);
    } else if (scene === "region") {
      drawGuardian(ctx, guardianIndex, 250, 86, 28, 1);
    }
    drawNilaHead(ctx, 40, 96, 34, 1, 0, 1);
    drawNilaBody(ctx, 22, 110, 30, 0);
    drawNilaBody(ctx, 8, 118, 26, 1);
    ctx.restore();
  }

  function drawTitleScene(canvas, time, skin) {
    const ctx = canvas.getContext("2d");
    const width = canvas.width, height = canvas.height;
    const theme = THEMES[0];
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.scale(width / 320, height / 180);
    drawSceneBase(ctx, 320, 180, theme, 0);
    drawSceneLandmark(ctx, 320, 180, theme, 0);
    px(ctx, 30, 20, 24, 24, "#e3c36d");
    px(ctx, 34, 16, 16, 4, "#f5dc8c");
    px(ctx, 38, 28, 8, 8, "#fff0a0");
    px(ctx, 0, 119, 320, 61, "#31543a");
    for (let x = 0; x < 320; x += 24) {
      px(ctx, x + 5, 116, 3, 8, "#71984b");
      px(ctx, x + 11, 120, 3, 6, "#a2b95b");
      px(ctx, x + 18, 115, 3, 9, "#71984b");
    }

    const frame = Math.floor(time * 4) % 2;
    const bob = Math.round(Math.sin(time * 4) * 2);
    px(ctx, 49, 132, 112, 5, "#233c2c");
    drawNilaBody(ctx, 68, 101 + bob, 32, frame, skin);
    drawNilaBody(ctx, 91, 96 + bob, 34, frame + 1, skin);
    drawNilaHead(ctx, 116, 81 + bob, 40, 1, 0, frame, skin);
    drawItem(ctx, "rune", 176, 82 + Math.round(Math.sin(time * 2.5) * 3), 28, frame);
    ctx.restore();
  }

  global.NilaPixelArt = Object.freeze({
    drawBackground,
    drawNilaBody,
    drawNilaHead,
    drawGuardian,
    drawItem,
    drawMoonFlower,
    drawBlock,
    drawFog,
    drawShield,
    drawStoryScene,
    drawTitleScene
  });
})(window);
