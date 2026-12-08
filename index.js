// KAPLAY Initialization
import kaplay from "./assets/libraries/kaplay.mjs";
const k = kaplay({
  canvas: document.getElementById("canvas"),
  background: "#18111b",
  fullscreen: true,
  global: false
});

// Background Particles
const PARTICLES_COUNT = 35;
for (let i = 0; i < PARTICLES_COUNT; i++) {
  const size = k.rand(2, 5);
  
  const p = k.add([
    k.rect(size, size),
    k.pos(k.rand(0, k.width()), k.rand(0, k.height())),
    k.anchor("center"),
    k.color("#ffffff"),
    k.opacity(0),
    k.z(-1),
    {
      speedX: k.rand(-5, 5),
      speedY: k.rand(-5, 5),
      phase: k.rand(0, Math.PI * 2),
      fadeSpeed: k.rand(1, 3)
    }
  ]);
  
  p.onUpdate(() => {
    p.move(p.speedX, p.speedY);
    p.phase += p.fadeSpeed * k.dt();
    p.opacity = (Math.sin(p.phase) + 1) * 0.2;
    
    // Reset pos when touching boundaries
    if (p.pos.x > k.width()) p.pos.x = 0;
    if (p.pos.x < 0) p.pos.x = k.width();
    if (p.pos.y > k.height()) p.pos.y = 0;
    if (p.pos.y < 0) p.pos.y = k.height();
    
  });
}

// Starr (Player)
const starr = k.add([
  k.circle(20), // TBC
  k.pos(k.width() / 2, k.height() / 2),
  k.rotate(0),
  k.anchor("center"),
  k.area(),
  k.z(2),
  "starr"
]);

// Make Starr follow mouse smoothly
starr.onUpdate(() => {
  const mousePos = k.mousePos();
  starr.pos = k.lerp(starr.pos, mousePos, 0.15);
});
