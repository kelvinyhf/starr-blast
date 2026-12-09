// KAPLAY Initialization
import kaplay from "./assets/libraries/kaplay.mjs";
const k = kaplay({
  canvas: document.getElementById("canvas"),
  background: "#18111b",
  fullscreen: true,
  global: false
});

// Game Scene
k.scene("game", () => {
  
  // Fade Overlay and Ready Countdown
  const fadeOverlay = k.add([
    k.rect(k.width(), k.height()),
    k.pos(0, 0),
    k.color("#000000"),
    k.opacity(1),
    k.z(99)
  ]);
  
  const countdownText = k.add([
    k.text("3", { size: 48 }),
    k.pos(k.width() / 2, k.height() / 2),
    k.anchor("center"),
    k.color("#ffffff"),
    k.z(98)
  ]);
  
  const countdownSeq = ["3", "2", "1", "Go!"];
  for (let i = 0; i < 5; i++) {
    k.wait(i * 0.5, () => {
      if (i === 4) {
        countdownText.destroy();
        k.wait(0.5, startMoves);
        return;
      }
      fadeOverlay.opacity -= 0.2;
      countdownText.text = countdownSeq[i];
    });
  }
  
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
    k.circle(15), // TBC
    k.pos(0, 0),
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
  
  // Timer
  let survivedTime = 0;
  let isPlaying = false;
  const timerText = k.add([
    k.text("0.00s", { size: 16 }),
    k.pos(k.width() - 20, 20),
    k.anchor("topright"),
    k.color("#ffffff"),
    k.z(97)
  ]);
  
  timerText.onUpdate(() => {
    if (isPlaying && starr.exists()) {
      survivedTime += k.dt();
      timerText.text = `${survivedTime.toFixed(2)}s`;
    }
  });
  
  // Moves and functions
  function beamFadeOut(beam) {
    beam.onUpdate(() => {
      beam.opacity -= 1 * k.dt();
      if (beam.opacity <= 0) beam.destroy();
    });
  }
  
  function startMoves() {
    isPlaying = true;
    k.loop(3, () => {
      const rand = k.randi(1, 4);
      if (rand === 1) {
        
        // 1. Beam Strike
        const angle = k.randi(-45, 45);
        for (let i = 0; i < k.width() / 100; i++) {
          k.wait(i * 0.2, () => {
            
            // Spawn beam
            const beam = k.add([
              k.rect(10, k.height() * 2),
              k.pos(i * 100, k.height() / 2),
              k.rotate(angle),
              k.anchor("center"),
              k.color("#ffffff"),
              k.opacity(0),
              k.area(),
              { state: "warn" }
            ]);
            
            // When collided and is active, destroy Starr
            beam.onCollideUpdate("starr", () => {
              if (beam.state === "attack") {
                starr.destroy();
              }
            });
            
            // Fade in
            beam.onUpdate(() => {
              if (beam.state === "warn") {
                beam.opacity += 0.5 * k.dt();
                
                // 1 second of attack
                if (beam.opacity >= 0.75) {
                  beam.opacity = 1;
                  beam.state = "attack";
                  k.wait(1, () => {
                    beam.state = "fade";
                  });
                }
                
              } else if (beam.state === "fade") {
                beamFadeOut(beam);
              }
            });
            
          });
        }
        
      } else if (rand === 2) {
        
        // 2. Spinning Cross
        for (const angle of [0, 90]) {
          
          // Spawn beam
          const beam = k.add([
            k.rect(15, k.height() * 5),
            k.pos(k.width() / 2, k.height() / 2),
            k.rotate(angle),
            k.anchor("center"),
            k.color("#ffffff"),
            k.opacity(0),
            k.area(),
            { state: "warn" }
          ]);
          
          // When collided and is active, destroy Starr
          beam.onCollideUpdate("starr", () => {
            if (beam.state === "attack") {
              starr.destroy();
            }
          });
          
          // Fade in + spin
          beam.onUpdate(() => {
            beam.angle += 120 * k.dt();
            if (beam.state === "warn") {
              beam.opacity += 0.5 * k.dt();
              
              // 1 seconds of attack
              if (beam.opacity >= 0.75) {
                beam.opacity = 1;
                beam.state = "attack";
                k.wait(1, () => {
                  beam.state = "fade";
                });
              }
              
            } else if (beam.state === "fade") {
              beamFadeOut(beam);
            }
          });
          
        }
        
      } else if (rand === 3) {
        
        // 3. Star Chaser
        for (let i = 0; i < k.randi(1, 4); i++) {
          k.wait(i * 0.5, () => {
            
            // Spawn chaser
            const size = k.randi(7, 21);
            const chaser = k.add([
              k.rect(size, size),
              k.pos(k.rand(0, k.width()), -k.height()),
              k.rotate(0),
              k.anchor("center"),
              k.color("#e5484d"),
              k.opacity(0.75),
              k.area(),
              { state: "attack" }
            ]);
            
            // Chase Starr smoothly
            const rate = k.rand(0.05, 0.15);
            chaser.onUpdate(() => {
              chaser.pos = k.lerp(chaser.pos, starr.pos, rate);
              chaser.angle += 360 * k.dt();
              if (chaser.state === "fade") {
                chaser.opacity -= 1 * k.dt();
                if (chaser.opacity <= 0) chaser.destroy();
              }
            });
            
            // Destroy Starr on collide
            chaser.onCollideUpdate("starr", () => {
              starr.destroy();
            });
            
            // 3 seconds of chasing time
            k.wait(3, () => {
              chaser.state = "fade";
            });
            
          });
        }
        
      }
    });
  }
  
  // Death animation (fade out + reload game)
  starr.onDestroy(() => {
    fadeOverlay.onUpdate(() => {
      fadeOverlay.opacity += 0.75 * k.dt();
      if (fadeOverlay.opacity >= 2) {
        k.go("game");
      }
    });
  });
  
});

// Start the game
k.go("game");
