// Une session n'existe que pendant l'ouverture de sa borne.
export function arcade(n, root, win) {
  const canvas = root.querySelector("canvas"),
    ctx = canvas.getContext("2d");
  let x = 210,
    y = 278,
    vx = 125,
    vy = -162,
    score = 0,
    ended = false,
    fire = 0,
    time = 0,
    frame = 0,
    last = 0,
    down = {},
    dir = [1, 0],
    snake = [
      [4, 4],
      [3, 4],
    ],
    gift = [7, 4],
    shot = [],
    targets = [],
    acc = 0;
  const input = new AbortController(),
    on = (el, name, fn) =>
      el.addEventListener(name, fn, { signal: input.signal });
  function finish(ok) {
    ended = true;
    root.querySelector("output").textContent = ok
      ? "Bravo, défi réussi !"
      : "Fin de partie · " + score + " points";
    if (ok) win();
  }
  if (n === 3) {
    canvas.hidden = true;
    let a = Array.from("🎄🍪🐧🎁🧁🍓🎄🍪🐧🎁🧁🍓"),
      first = null,
      j = 0;
    for (let i = 11; i > 0; i--) {
      let k = Math.floor(Math.random() * (i + 1));
      [a[i], a[k]] = [a[k], a[i]];
    }
    root.querySelector(".pad").innerHTML = a
      .map(
        (t, i) =>
          '<button data-card="' +
          i +
          '" aria-label="Carte ' +
          (i + 1) +
          '">❄</button>',
      )
      .join("");
    on(root, "click", (ev) => {
      let b = ev.target.closest("[data-card]");
      if (!b || b.disabled) return;
      b.textContent = a[b.dataset.card];
      b.disabled = true;
      if (!first) {
        first = b;
        return;
      }
      let pair = [first, b];
      first = null;
      if (pair[0].textContent === b.textContent) {
        if (++j === 6) finish(true);
      } else
        setTimeout(
          () =>
            pair.forEach((el) => {
              el.textContent = "❄";
              el.disabled = false;
            }),
          640,
        );
    });
    return () => input.abort();
  }
  function command(k, pressed) {
    down[k] = pressed;
    if (!pressed) return;
    if (n === 1) {
      const move = {
        ArrowRight: [1, 0],
        ArrowLeft: [-1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
      }[k];
      if (
        (move && snake[0][0] + move[0] !== snake[1][0]) ||
        (move && snake[0][1] + move[1] !== snake[1][1])
      )
        dir = move;
    }
    if (!n && k === " " && time >= fire) {
      shot.push([x, 264]);
      fire = time + 0.18;
    }
  }
  on(document, "keydown", (ev) => {
    if (ev.key.startsWith("Arrow") || ev.key === " ") {
      ev.preventDefault();
      command(ev.key, true);
    }
  });
  on(document, "keyup", (ev) => command(ev.key, false));
  for (let b of root.querySelectorAll("[data-dir]")) {
    on(b, "pointerdown", (ev) => {
      ev.preventDefault();
      b.setPointerCapture(ev.pointerId);
      command(b.dataset.dir, true);
    });
    on(b, "lostpointercapture", () => command(b.dataset.dir, false));
  }
  on(canvas, "pointermove", (ev) => {
    if (n !== 1 && ev.buttons)
      x = Math.max(32, Math.min(388, (ev.offsetX * 420) / canvas.clientWidth));
  });
  on(canvas, "pointerdown", (ev) => {
    if (n !== 1) {
      canvas.setPointerCapture(ev.pointerId);
      x = Math.max(32, Math.min(388, (ev.offsetX * 420) / canvas.clientWidth));
      command(" ", true);
    }
  });
  on(canvas, "lostpointercapture", () => command(" ", false));
  for (let i = 0; i < 18; i++)
    targets.push([55 + (i % 6) * 62, 34 + Math.floor(i / 6) * 31]);
  let ball = [207, 239];
  const icon = (v, x, y) => ctx.fillText(v, x, y);
  function tick(ms) {
    if (ended || !root.isConnected) return;
    let dt = last ? Math.min(0.045, (ms - last) / 1000) : 0;
    last = ms;
    time += dt;
    ctx.fillStyle = "#132948";
    ctx.fillRect(0, 0, 420, 300);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < 51; i++) {
      ctx.fillStyle = "#ffffff66";
      ctx.fillRect((i * 113) % 420, (i * 67 + time * 16) % 300, 2, 2);
    }
    ctx.font = "23px sans-serif";
    ctx.fillStyle = "white";
    x = Math.max(
      32,
      Math.min(
        388,
        x + ((down.ArrowRight ? 1 : 0) - (down.ArrowLeft ? 1 : 0)) * dt * 260,
      ),
    );
    if (n === 1) {
      acc += dt;
      if (acc > 0.25) {
        acc = 0;
        let head = snake[0].map(
          (v, i) => (v + dir[i] + (i ? 10 : 14)) % (i ? 10 : 14),
        );
        if (snake.some((a) => String(a) === String(head))) return finish(false);
        snake.unshift(head);
        if (String(head) === String(gift)) {
          score++;
          if (score === 6) return finish(true);
          do {
            gift = [
              Math.floor(Math.random() * 14),
              Math.floor(Math.random() * 10),
            ];
          } while (snake.some((a) => String(a) === String(gift)));
        } else snake.pop();
      }
      snake.forEach(([a, b], i) =>
        icon(i ? "🟩" : "🚂", 15 + 30 * a, 15 + 30 * b),
      );
      icon("🎁", 15 + 30 * gift[0], 15 + 30 * gift[1]);
    } else if (!n) {
      if (down[" "]) command(" ", true);
      icon("🛷", x, 278);
      shot = shot.filter((b) => {
        b[1] -= dt * 340;
        icon("✦", ...b);
        return b[1] > -6;
      });
      targets = targets.filter(([a, b]) => {
        a += 29 * Math.sin(time * 1.6);
        b += time * 4;
        icon("❄", a, b);
        let h = shot.findIndex(
          ([u, v]) => Math.abs(u - a) < 18 && Math.abs(v - b) < 16,
        );
        if (h >= 0) {
          shot.splice(h, 1);
          score++;
          return false;
        }
        if (b > 264) finish(false);
        return true;
      });
    } else {
      ctx.fillStyle = "#8de5cc";
      ctx.fillRect(x - 36, 274, 72, 9);
      ball[0] += dt * vx;
      ball[1] += dt * vy;
      if (ball[0] < 10 || ball[0] > 410)
        vx = ball[0] < 10 ? Math.abs(vx) : -Math.abs(vx);
      if (ball[1] < 9) vy = Math.abs(vy);
      if (
        ball[1] >= 262 &&
        ball[1] < 283 &&
        vy > 0 &&
        Math.abs(x - ball[0]) < 43
      ) {
        vy = -Math.abs(vy);
        vx = 4.4 * (ball[0] - x) + 22;
      }
      if (ball[1] > 306) return finish(false);
      icon("🌟", ...ball);
      targets.forEach((t) => icon("🎁", ...t));
      let hit = targets.findIndex(
        (t) => Math.abs(t[0] - ball[0]) < 23 && Math.abs(t[1] - ball[1]) < 19,
      );
      if (hit >= 0) {
        targets.splice(hit, 1);
        score++;
        vy = -vy;
      }
    }
    if (!targets.length) return finish(true);
    if (!ended) {
      root.querySelector("output").textContent = "Score · " + score;
      frame = requestAnimationFrame(tick);
    }
  }
  on(document, "visibilitychange", () => {
    cancelAnimationFrame(frame);
    last = 0;
    if (!document.hidden && !ended) frame = requestAnimationFrame(tick);
  });
  frame = requestAnimationFrame(tick);
  return () => {
    ended = true;
    cancelAnimationFrame(frame);
    input.abort();
  };
}
