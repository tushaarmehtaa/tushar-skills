import { prepareWithSegments, layoutNextLine } from "@chenglou/pretext";

const copy = "Ledgerline matches every bank line to an invoice, flags what is overdue, and closes your month without a spreadsheet.";
const canvas = document.getElementById("flow");
const ctx = canvas.getContext("2d");
const prepared = prepareWithSegments(copy, "20px Geist");
let blob = { x: 360, y: 110, r: 70 };

canvas.addEventListener("pointermove", (e) => { blob = { ...blob, x: e.offsetX, y: e.offsetY }; draw(); });

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  let cursor; let y = 28;
  while (true) {
    const dodge = Math.abs(y - blob.y) < blob.r ? blob.r * 2 : 0;
    const line = layoutNextLine(prepared, canvas.width - dodge, cursor);
    if (!line) break;
    ctx.fillText(line.text, blob.x < 360 && dodge ? dodge : 0, y);
    cursor = line.end; y += 28;
  }
}
draw();
