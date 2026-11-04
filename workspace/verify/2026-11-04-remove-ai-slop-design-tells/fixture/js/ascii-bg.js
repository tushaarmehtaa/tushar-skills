// Redraws the background video as characters every frame.
const RAMP = " .:-=+*#%@";
const video = document.getElementById("bgvideo");
const out = document.getElementById("ascii");
const c = document.createElement("canvas"); c.width = 120; c.height = 60;
const g = c.getContext("2d");
function frame() {
  g.drawImage(video, 0, 0, c.width, c.height);
  const { data } = g.getImageData(0, 0, c.width, c.height);
  let s = "";
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; s += RAMP[Math.floor((data[i] / 255) * (RAMP.length - 1))]; }
    s += "\n";
  }
  out.textContent = s;
  requestAnimationFrame(frame);
}
video.addEventListener("play", frame);
