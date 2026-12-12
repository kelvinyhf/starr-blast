// KAPLAY Initialization
import kaplay from "./assets/libraries/kaplay.mjs";
const k = kaplay({
  canvas: document.getElementById("canvas"),
  background: "#18111b",
  fullscreen: true,
  global: false
});

// Background Music
let bgm = null;
k.loadSound("bgm", "./assets/sfxs/arcade-rush.mp3");

function playBGM() {
  if (bgm) return;
  bgm = k.play("bgm", {
    loop: true,
    volume: 0.5
  });
}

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
    k.rect(20, 20),
    k.pos(k.width() / 2, k.height() - k.height() / 4),
    k.rotate(0),
    k.anchor("center"),
    k.color("#ffffff"),
    k.area(),
    k.z(2),
    "starr"
  ]);
  
  // Make Starr follow mouse smoothly and spin
  let moved = false;
  starr.onUpdate(() => {
    const mousePos = k.mousePos();
    starr.angle += 540 * k.dt();
    if (mousePos.x === 0 && mousePos.y === 0 && !moved) {
      return;
    } else {
      moved = true;
    }
    starr.pos = k.lerp(starr.pos, mousePos, 0.15);
  });
  
  const redOverlay = k.add([
    k.rect(k.width(), k.height()),
    k.pos(0, 0),
    k.color("#e5484d"),
    k.opacity(0),
    k.z(99)
  ]);
  
  // Starr death animation
  starr.onDestroy(() => {
    k.shake(15);
    redOverlay.opacity = 0.75;
    redOverlay.onUpdate(() => {
      redOverlay.opacity -= 1.5 * k.dt();
      if (redOverlay.opacity <= 0) redOverlay.destroy();
    });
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
    if (survivedTime >= 30) {
      timerText.color = k.Color.fromHex("#ffe629");
    }
  });
  
  // Moves and functions
  function beamFadeOut(beam) {
    beam.color = k.Color.fromHex("#ffffff");
    beam.onUpdate(() => {
      beam.opacity -= 1 * k.dt();
      if (beam.opacity <= 0) beam.destroy();
    });
  }
  
  function startMoves() {
    playBGM();
    
    isPlaying = true;
    let pastMoves = [];
    
    k.loop(1.5, () => {
      let rand = k.randi(1, 4);
      
      // To prevent same move appear three times in a row
      while (pastMoves[0] === rand && pastMoves[1] === rand) {
        rand = k.randi(1, 4);
      }
      pastMoves.unshift(rand);
      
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
                  beam.color = k.Color.fromHex("#e5484d");
                  beam.state = "attack";
                  k.shake(1);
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
        const dir = k.Vec2.fromAngle(k.rand(0, 360));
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
            { state: "warn", speed: 110 }
          ]);
          
          // When collided and is active, destroy Starr
          beam.onCollideUpdate("starr", () => {
            if (beam.state === "attack") {
              starr.destroy();
            }
          });
          
          // Fade in + spin
          beam.onUpdate(() => {
            beam.angle += beam.speed * k.dt();
            if (beam.state === "warn") {
              beam.opacity += 0.5 * k.dt();
              
              // 1 seconds of attack
              if (beam.opacity >= 0.75) {
                beam.color = k.Color.fromHex("#e5484d");
                beam.state = "attack";
                beam.speed = 140;
                k.wait(1, () => {
                  beam.state = "fade";
                });
              }
              
            } else if (beam.state === "attack") {
              k.shake(0.2);
              beam.move(dir.scale(90));
            } else if (beam.state === "fade") {
              beamFadeOut(beam);
            }
          });
          
        }
        
      } else if (rand === 3) {
        
        // 3. Star Chaser
        for (let i = 0; i < k.randi(7, 14); i++) {
          k.wait(i * 0.1, () => {
            
            // Spawn chaser
            const size = k.randi(7, 21);
            const baseAngle = k.rand(45, 135);
            const baseDir = k.Vec2.fromAngle(baseAngle);
            const speed = k.rand(250, 350);
            const chaser = k.add([
              k.rect(size, size),
              k.pos(k.rand(0, k.width()), -20),
              k.rotate(0),
              k.anchor("center"),
              k.color("#e5484d"),
              k.opacity(0.75),
              k.area(),
              {
                state: "attack",
                flashTimer: 0,
                wobblePhase: k.rand(0, Math.PI * 2),
                wobbleSpeed: k.rand(3, 7)
              }
            ]);
            
            // Chase Starr smoothly
            chaser.onUpdate(() => {
              chaser.wobblePhase += chaser.wobbleSpeed * k.dt();
              
              const sway = Math.cos(chaser.wobblePhase) * 120;
              chaser.move(baseDir.x * speed + sway, baseDir.y * speed);
              chaser.angle += 360 * k.dt();
              
              // Fade effect
              if (chaser.state === "fade") {
                chaser.opacity -= 1 * k.dt();
                if (chaser.opacity <= 0) chaser.destroy();
              }
              
              // Flash effect
              chaser.flashTimer += k.dt();
              if (chaser.flashTimer >= 0.25 && chaser.state !== "fade") {
                chaser.flashTimer = 0;
                chaser.opacity = chaser.opacity === 0.75 ? chaser.opacity = 1 : chaser.opacity = 0.75;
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
    k.wait(0.5, () => {
      fadeOverlay.onUpdate(() => {
        fadeOverlay.opacity += 0.75 * k.dt();
        if (fadeOverlay.opacity >= 2) {
          k.go("game");
        }
      });
    });
  });
  
});

// Start the game
k.go("game");
