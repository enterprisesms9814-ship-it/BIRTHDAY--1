/* NAVIGATION */
function nextScreen(n) {
  // Stop slideshow if leaving screen2
  if (document.getElementById("screen2") && document.getElementById("screen2").classList.contains("active")) {
    stopSlideshow();
  }
  
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  const screenId = n === 1.5 ? "screen1_5" : n === 7.5 ? "screen7_5" : n === 7.6 ? "screen7_6" : "screen"+n;
  document.getElementById(screenId).classList.add("active");
  
  // Control background music - pause on video page, play on all others
  const bgMusic = document.getElementById("bgMusic");
  if (screenId === "screen3") {
    bgMusic.pause();
  } else {
    bgMusic.play();
  }
  
  if (screenId === "screen2") {
    startSlideshow();
  }
  if (screenId === "screen7") {
    resetCakeState();
    startCakeSparkles();
    // Reset drag state
    isDragging = false;
    dragOffsetX = 0;
    dragOffsetY = 0;
    // Set up cake interaction listeners
    setTimeout(() => {
      const knife = document.getElementById("knife");
      if (knife) {
        knife.addEventListener("mousedown", startDrag);
        knife.addEventListener("touchstart", startDrag);
      }
      
      const cake = document.getElementById("cake");
      if (cake) {
        cake.addEventListener("click", () => {
          if (!cakeCut) {
            cutTheCake();
          }
        });
      }
      
      // Re-add flame listeners in case they were removed
      document.querySelectorAll(".flame").forEach(flame => {
        flame.addEventListener("click", () => blowOutCandle(flame));
      });
    }, 100); // Small delay to ensure DOM is ready
  }
  if (screenId === "screen7_5") {
    setupQuestionScreen();
  }
  if (screenId === "screen7_6") {
    startNoVideo();
  }
  if (screenId === "screen8") {
    startFinalRomantic();
  }
}

/* FLOAT HEARTS */
setInterval(() => {
  let h = document.createElement("div");
  h.innerHTML = "💖";
  h.className = "heart";
  h.style.left = Math.random()*100+"vw";
  document.body.appendChild(h);
  setTimeout(()=>h.remove(),4000);
},300);

/* ================= KITTY LOVE GAME ================= */
let score = 0;
let lives = 3;
let combo = 0;
let gameInterval;
let gameOver = false;
let cakeCut = false;
let spawnSpeed = 2000; // Increased from 1200 to make it much slower
let maxConcurrentItems = 3; // Limit to 2-3 items at a time
let activeItems = 0; // Track number of items currently on screen
let noRunawayActive = false;

function startKittyGame(){
  clearInterval(gameInterval); // clear any previous
  nextScreen(6);
  score = 0;
  lives = 3;
  combo = 0;
  gameOver = false;
  spawnSpeed = 2000; // Increased from 1200
  activeItems = 0; // Reset active items counter
  updateGameInfo();
  createGameBackgroundEffects();
  document.getElementById("gameArea").className = "kitty-game-area";
  document.getElementById("gameArea").innerHTML = "";
  gameInterval = setInterval(spawnItem, spawnSpeed); // slightly faster
}

function createGameBackgroundEffects() {
  const starsContainer = document.querySelector(".game-stars");
  const sparklesContainer = document.querySelector(".game-sparkles");
  if (starsContainer) {
    starsContainer.innerHTML = "";
    for(let i = 0; i < 20; i++) {
      let star = document.createElement("div");
      star.className = "star";
      star.style.left = Math.random() * 100 + "%";
      star.style.top = Math.random() * 100 + "%";
      star.style.animationDelay = Math.random() * 3 + "s";
      starsContainer.appendChild(star);
    }
  }
}

function spawnItem(){
  // Only spawn if we haven't reached the max concurrent items
  if (activeItems >= maxConcurrentItems) return;
  
  let area = document.getElementById("gameArea");
  let item = document.createElement("div");
  const gameItems = [
    {icon: "❤️", type: "good", points: 1},
    {icon: "💖", type: "good", points: 1},
    {icon: "💝", type: "good", points: 2},
    {icon: "💐", type: "good", points: 2},
    {icon: "✨", type: "good", points: 1},
    {icon: "⭐", type: "good", points: 1},
    {icon: "🌟", type: "good", points: 3},
    {icon: "💫", type: "good", points: 1},
    {icon: "🎀", type: "good", points: 1},
    {icon: "🦋", type: "good", points: 2},
    {icon: "💔", type: "bad", points: -1},
    {icon: "👾", type: "bad", points: -1},
    {icon: "💥", type: "bad", points: -1},
  ];
  const selected = gameItems[Math.floor(Math.random() * gameItems.length)];
  item.innerText = selected.icon;
  item.className = selected.type === "bad" ? "broken-item" : "love-item";
  item.style.left = Math.random() * (area.offsetWidth - 60) + "px";
  item.style.top = "-60px";
  item.style.fontSize = `${30 + Math.floor(Math.random() * 20)}px`;
  item.style.animation = `fall ${3 + Math.random() * 2}s linear`; // Increased from 2-3.5s to 3-5s for slower falling
  item.dataset.points = selected.points;
  item.dataset.type = selected.type;

  activeItems++; // Increment active items counter

  item.onclick = () => {
    if (gameOver) return;
    item.remove();
    activeItems--; // Decrement active items counter
    
    if(item.className === "broken-item"){
      lives--;
      combo = 0;
      updateGameInfo();
      playItemSound(false);
      if(lives <= 0 && !gameOver){
        gameOver = true;
        clearInterval(gameInterval);
        alert("Game Over! 💔 But let's celebrate with cake!");
        nextScreen(7);
      }
    } else {
      combo++;
      const points = parseInt(item.dataset.points) || 1;
      score += points;
      updateGameInfo();
      showFloatingText(item, "+" + points, combo > 1 ? "combo" : "normal");
      playItemSound(true);
      
      // Increase difficulty
      if(score % 5 === 0) {
        clearInterval(gameInterval);
        spawnSpeed = Math.max(1000, spawnSpeed - 100); // Adjusted minimum speed and decrease rate
        gameInterval = setInterval(spawnItem, spawnSpeed);
      }
      
      if(score >= 20 && !gameOver){
        gameOver = true;
        clearInterval(gameInterval);
        alert("You won! 🏆 Time for cake! Final Combo: " + combo);
        nextScreen(7);
      }
    }
  };

  area.appendChild(item);

  setTimeout(() => {
    if(item.parentNode && !gameOver){
      item.remove();
      activeItems--; // Decrement active items counter
      if(item.className !== "broken-item"){
        combo = 0;
        lives--;
        updateGameInfo();
        playItemSound(false);
        if(lives <= 0 && !gameOver){
          gameOver = true;
          clearInterval(gameInterval);
          alert("Time's up! 💔 But cake time!");
          nextScreen(7);
        }
      }
    }
  }, 5500); // Increased from 3000ms to 5500ms to match the longer animation duration
}

function updateGameInfo(){
  document.getElementById("score").innerText = score;
  document.getElementById("lives").innerText = lives;
  document.getElementById("combo").innerText = combo;
}

function showFloatingText(element, text, type) {
  let floatingText = document.createElement("div");
  floatingText.className = "floating-score " + type;
  floatingText.innerText = text;
  floatingText.style.left = element.style.left || "50%";
  floatingText.style.top = (parseFloat(element.style.top) + 30) + "px";
  document.getElementById("gameArea").appendChild(floatingText);
  setTimeout(() => floatingText.remove(), 1200);
}

function playItemSound(isGood) {
  // Create a simple beep sound effect
  let audioContext = new (window.AudioContext || window.webkitAudioContext)();
  let oscillator = audioContext.createOscillator();
  let gain = audioContext.createGain();
  
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  
  oscillator.frequency.value = isGood ? 800 : 300;
  oscillator.type = 'sine';
  gain.gain.setValueAtTime(0.3, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.1);
}

function startNoVideo() {
  startCryingEmojis();
}

function setupQuestionScreen() {
  const noButton = document.querySelector(".no-button");
  const questionContainer = document.querySelector(".question-container");
  if (!noButton || !questionContainer) return;

  if (noRunawayActive) {
    noButton.classList.add("runaway");
    noButton.style.position = "absolute";
    positionNoButtonRandomly();
    bindNoButtonEscape();
  } else {
    noButton.classList.remove("runaway");
    noButton.style.position = "static";
    noButton.style.left = "";
    noButton.style.top = "";
    noButton.style.transform = "";
  }
}

function positionNoButtonRandomly() {
  const noButton = document.querySelector(".no-button");
  const questionContainer = document.querySelector(".question-container");
  if (!noButton || !questionContainer) return;

  const containerRect = questionContainer.getBoundingClientRect();
  const buttonWidth = noButton.offsetWidth;
  const buttonHeight = noButton.offsetHeight;
  const padding = 20;

  const maxX = Math.max(0, containerRect.width - buttonWidth - padding * 2);
  const maxY = Math.max(0, containerRect.height - buttonHeight - padding * 2);
  const x = padding + Math.random() * maxX;
  const y = padding + Math.random() * maxY;

  noButton.style.left = `${x}px`;
  noButton.style.top = `${y}px`;
}

function bindNoButtonEscape() {
  const noButton = document.querySelector(".no-button");
  const questionContainer = document.querySelector(".question-container");
  if (!noButton || !questionContainer) return;

  questionContainer.addEventListener("mousemove", (event) => {
    if (!noRunawayActive) return;
    const rect = noButton.getBoundingClientRect();
    const containerRect = questionContainer.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = centerX - event.clientX;
    const dy = centerY - event.clientY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const threshold = 180;

    if (distance < threshold) {
      const moveAmount = Math.max(120, threshold - distance + 80);
      const angle = Math.atan2(dy, dx);
      const offsetX = Math.cos(angle) * moveAmount + (Math.random() * 80 - 40);
      const offsetY = Math.sin(angle) * moveAmount + (Math.random() * 80 - 40);
      let currentLeft = parseFloat(noButton.style.left) || (rect.left - containerRect.left);
      let currentTop = parseFloat(noButton.style.top) || (rect.top - containerRect.top);

      let newX = currentLeft + offsetX;
      let newY = currentTop + offsetY;
      const padding = 15;
      newX = Math.max(padding, Math.min(newX, containerRect.width - rect.width - padding));
      newY = Math.max(padding, Math.min(newY, containerRect.height - rect.height - padding));

      if (Math.abs(newX - currentLeft) < 40 && Math.abs(newY - currentTop) < 40) {
        positionNoButtonRandomly();
      } else {
        noButton.style.left = `${newX}px`;
        noButton.style.top = `${newY}px`;
      }
    }
  });

  noButton.addEventListener("mouseenter", (event) => {
    if (!noRunawayActive) return;
    event.stopPropagation();
    positionNoButtonRandomly();
  });

  noButton.addEventListener("mousemove", (event) => {
    if (!noRunawayActive) return;
    event.stopPropagation();
    positionNoButtonRandomly();
  });
}

function handleNoClick() {
  if (!noRunawayActive) {
    noRunawayActive = true;
  }
  nextScreen(7.6);
}
function handleYesClick() {
  startRomanticBlast();
  setTimeout(() => {
    nextScreen(8);
  }, 4000);
}
function startCryingEmojis() {
  const cryingInterval = setInterval(() => {
    let cry = document.createElement("div");
    cry.innerHTML = "😢";
    cry.className = "crying-emoji";
    cry.style.left = Math.random()*100+"vw";
    cry.style.top = "-50px";
    cry.style.fontSize = "30px";
    cry.style.animation = `fallCry 5s linear`;
    document.body.appendChild(cry);
    setTimeout(() => {
      if (cry.parentNode) cry.remove();
    }, 5000);

    let heart = document.createElement("div");
    heart.innerHTML = "💔";
    heart.className = "broken-heart";
    heart.style.left = Math.random()*100+"vw";
    heart.style.top = "-50px";
    heart.style.fontSize = "25px";
    heart.style.animation = `fallHeart 6s linear`;
    document.body.appendChild(heart);
    setTimeout(() => {
      if (heart.parentNode) heart.remove();
    }, 6000);

    let rain = document.createElement("div");
    rain.className = "rain";
    rain.style.left = Math.random()*100+"vw";
    rain.style.animationDelay = Math.random()*2 + "s";
    document.getElementById("screen7_6").appendChild(rain);
    setTimeout(() => {
      if (rain.parentNode) rain.remove();
    }, 2000);
  }, 600);

  setTimeout(() => {
    clearInterval(cryingInterval);
  }, 10000);
}

/* ================= FIREWORK ================= */
function showFireworks(){
  for(let i=0;i<40;i++){
    let f=document.createElement("div");
    f.innerHTML="✨";
    f.style.position="absolute";
    f.style.left=Math.random()*100+"vw";
    f.style.top=Math.random()*100+"vh";
    document.body.appendChild(f);
    setTimeout(()=>f.remove(),1000);
  }
}

/* CONFETTI */
function showConfetti(cakeTheme = false){
  const emojis = cakeTheme ? ["🎂", "🍰", "🧁", "🍪", "❤️", "💖", "💕", "✨", "🎉", "🎊"] : ["🎉"];
  for(let i=0;i<100;i++){
    let c=document.createElement("div");
    c.innerHTML=emojis[Math.floor(Math.random() * emojis.length)];
    c.style.position="absolute";
    c.style.left=Math.random()*100+"vw";
    c.style.top="-10px";
    c.style.fontSize="20px";
    c.style.animation=`confettiFall ${2+Math.random()*2}s linear`;
    c.style.transform = `rotate(${Math.random() * 360}deg)`;
    document.body.appendChild(c);
    setTimeout(()=>c.remove(),3000);
  }
}

function playCutSound() {
  const cut = document.getElementById("cutSound");
  cut.currentTime = 0;
  cut.play();
}

function resetCakeState() {
  const cake = document.getElementById("cake");
  if (!cake) return;
  cakeCut = false;
  cake.classList.remove("cutting", "sliced");
  cake.style.pointerEvents = "auto";
  
  // Reset knife position
  const knife = document.getElementById("knife");
  if (knife) {
    knife.style.left = "10px"; // Updated to match CSS
    knife.style.top = "50%";
    knife.style.transform = "translateY(-50%) rotate(0deg) scale(1)";
  }
  
  // Reset cut line
  const cutLine = document.getElementById("cutLine");
  if (cutLine) {
    cutLine.style.width = "0";
  }
  
  // Reset flames
  document.querySelectorAll(".flame").forEach(flame => {
    flame.classList.remove("blown");
    flame.style.transform = "scale(1)";
    flame.style.opacity = "1";
  });
  
  // Reset instructions
  const instructions = document.querySelector(".cake-instructions p");
  if (instructions) {
    instructions.innerHTML = "Drag the knife over the cake to cut it, then click on each flame to blow out the candles!";
    instructions.style.color = "";
    instructions.style.fontWeight = "";
  }
  
  // Reset flames
  document.querySelectorAll(".flame").forEach(flame => {
    flame.classList.remove("blown");
  });
  
  // Remove any existing cake piece
  const existingPiece = document.querySelector(".cake-piece");
  if (existingPiece) {
    existingPiece.remove();
  }
  
  // Start sparkles
  startCakeSparkles();
}

function startCakeSparkles() {
  const sparklesContainer = document.getElementById("cakeSparkles");
  if (!sparklesContainer) return;
  
  // Clear existing sparkles
  sparklesContainer.innerHTML = "";
  
  // Create new sparkles
  for (let i = 0; i < 15; i++) {
    setTimeout(() => {
      const sparkle = document.createElement("div");
      sparkle.className = "sparkle";
      sparkle.innerHTML = "✨";
      sparkle.style.left = Math.random() * 100 + "%";
      sparkle.style.top = Math.random() * 100 + "%";
      sparkle.style.animationDelay = Math.random() * 2 + "s";
      sparklesContainer.appendChild(sparkle);
      
      // Remove sparkle after animation
      setTimeout(() => {
        if (sparkle.parentElement) {
          sparkle.remove();
        }
      }, 2000);
    }, i * 200);
  }
}

/* CUT CAKE FUNCTION */
function cutTheCake() {
  const cake = document.getElementById("cake");
  if (!cake || cakeCut) return;
  cakeCut = true;
  cake.classList.add("cutting");
  cake.style.pointerEvents = "none";
  playCutSound();
  
  // Update instructions
  const instructions = document.querySelector(".cake-instructions p");
  if (instructions) {
    instructions.innerHTML = "🎂 Cake cut! Now click on the flames to blow out the candles! 🔥";
  }
  
  // Animate cut line
  const cutLine = document.getElementById("cutLine");
  if (cutLine) {
    cutLine.style.width = "100%";
  }
  
  setTimeout(() => {
    cake.classList.remove("cutting");
    cake.classList.add("sliced");
    
    // Create flying cake piece
    const cakeWrapper = document.querySelector(".cake-wrapper");
    const piece = document.createElement("div");
    piece.className = "cake-piece";
    cakeWrapper.appendChild(piece);
    
    // Go to next question page after cake is cut
    nextScreen(7.5);
  }, 1500);
}

function checkCandlesAndCelebrate() {
  const flames = document.querySelectorAll(".flame");
  const allBlown = Array.from(flames).every(flame => flame.classList.contains("blown"));
  
  if (!cakeCut) {
    return; // Only celebrate after cake is cut
  }
  
  if (allBlown) {
    // Add success message
    const instructions = document.querySelector(".cake-instructions p");
    if (instructions) {
      instructions.innerHTML = "🎉 Amazing! All candles blown out! 🎂";
      instructions.style.color = "#ff4d6d";
      instructions.style.fontWeight = "bold";
    }
    
    setTimeout(() => {
      showFireworks();
      showConfetti(true); // Use cake-themed confetti
      setTimeout(() => nextScreen(7.5), 3000);
    }, 500);
  }
}

function blowOutCandle(flameElement) {
  if (flameElement.classList.contains("blown")) return;
  
  flameElement.classList.add("blown");
  createPuffEffect(flameElement);
  
  // Play sound effect
  playClickSound();
  
  // Add visual feedback
  flameElement.style.transform = "scale(0)";
  flameElement.style.transition = "transform 0.3s ease";
  
  // Also hide the corresponding candle
  const flameId = flameElement.id; // e.g., "flame1"
  const candleId = flameId.replace("flame", "candle"); // e.g., "candle1"
  const candle = document.getElementById(candleId);
  if (candle) {
    candle.style.opacity = "0";
    candle.style.transition = "opacity 0.3s ease";
  }
  
  // Check if all candles are blown after this one
  setTimeout(() => {
    checkCandlesAndCelebrate();
  }, 300);
}

function createPuffEffect(element) {
  for (let i = 0; i < 5; i++) {
    const puff = document.createElement("div");
    puff.innerHTML = "💨";
    puff.style.position = "absolute";
    puff.style.left = element.offsetLeft + "px";
    puff.style.top = element.offsetTop + "px";
    puff.style.fontSize = "16px";
    puff.style.pointerEvents = "none";
    puff.style.animation = `puff 1s ease-out forwards`;
    puff.style.zIndex = "15";
    element.parentElement.appendChild(puff);
    
    setTimeout(() => puff.remove(), 1000);
  }
}

// Add puff animation to CSS via JavaScript
const puffStyle = document.createElement("style");
puffStyle.textContent = `
@keyframes puff {
  0% { transform: scale(0) translateY(0); opacity: 1; }
  100% { transform: scale(1.5) translateY(-20px); opacity: 0; }
}
`;
document.head.appendChild(puffStyle);

/* KNIFE DRAGGING */
let isDragging = false;
let dragOffsetX = 0;
let dragOffsetY = 0;

document.addEventListener("DOMContentLoaded", () => {
  bindNoButtonEscape();
  setupQuestionScreen();
  
  // Add click events to flames (these exist on page load)
  document.querySelectorAll(".flame").forEach(flame => {
    flame.addEventListener("click", () => blowOutCandle(flame));
  });
  
  document.addEventListener("mousemove", drag);
  document.addEventListener("touchmove", drag);
  document.addEventListener("mouseup", endDrag);
  document.addEventListener("touchend", endDrag);
});

function startDrag(e) {
  e.preventDefault();
  e.stopPropagation();
  isDragging = true;
  const knife = document.getElementById("knife");
  const rect = knife.getBoundingClientRect();
  dragOffsetX = e.clientX - rect.left;
  dragOffsetY = e.clientY - rect.top;
  knife.style.cursor = "grabbing";
}

function drag(e) {
  if (!isDragging) return;
  e.preventDefault();
  e.stopPropagation();
  
  const knife = document.getElementById("knife");
  const cakeWrapper = document.querySelector(".cake-wrapper");
  const wrapperRect = cakeWrapper.getBoundingClientRect();
  
  let x = e.clientX - wrapperRect.left - dragOffsetX;
  let y = e.clientY - wrapperRect.top - dragOffsetY;
  
  // Constrain to cake area
  x = Math.max(-20, Math.min(x, wrapperRect.width - 30));
  y = Math.max(-30, Math.min(y, wrapperRect.height - 30));
  
  knife.style.left = x + "px";
  knife.style.top = y + "px";
  
  // Check if knife is over the cake - simplified: any overlap triggers cut
  const cakeRect = document.getElementById("cake").getBoundingClientRect();
  const knifeRect = knife.getBoundingClientRect();
  
  if (knifeRect.right > cakeRect.left && 
      knifeRect.left < cakeRect.right &&
      knifeRect.bottom > cakeRect.top &&
      knifeRect.top < cakeRect.bottom) {
    knife.style.transform = "translateY(-50%) rotate(15deg) scale(1.1)";
    // Auto-cut when knife touches cake
    if (!cakeCut) {
      cutTheCake();
    }
  } else {
    knife.style.transform = "translateY(-50%) rotate(0deg) scale(1)";
  }
}

function endDrag() {
  isDragging = false;
  const knife = document.getElementById("knife");
  if (knife) {
    knife.style.cursor = "grab";
  }
}

function startRomanticBlast() {
  const romanticElements = ["🌸", "🌹", "🌺", "💋", "❤️", "💖", "💕", "🌷", "🌼", "💐"];
  for (let i = 0; i < 100; i++) {
    setTimeout(() => {
      const element = document.createElement("div");
      element.innerHTML = romanticElements[Math.floor(Math.random() * romanticElements.length)];
      element.className = "romantic-blast";
      element.style.left = Math.random() * 100 + "vw";
      element.style.top = Math.random() * 100 + "vh";
      element.style.fontSize = (20 + Math.random() * 30) + "px";
      element.style.animation = `romanticFall ${2 + Math.random() * 3}s linear`;
      document.body.appendChild(element);
      setTimeout(() => {
        if (element.parentNode) element.remove();
      }, 5000);
    }, i * 20);
  }
}

function startFinalRomantic() {
  // Start floating hearts like before, but more intense
  const finalInterval = setInterval(() => {
    let h = document.createElement("div");
    h.innerHTML = "💖";
    h.className = "heart";
    h.style.left = Math.random()*100+"vw";
    document.body.appendChild(h);
    setTimeout(()=>h.remove(),4000);
  }, 200); // Faster than usual

  // Stop after 10 seconds
  setTimeout(() => {
    clearInterval(finalInterval);
  }, 10000);
}

function changeSlide(direction) {
  const slides = document.querySelectorAll('.slide');
  let currentIndex = Array.from(slides).findIndex(slide => slide.classList.contains('active'));
  slides[currentIndex].classList.remove('active');
  currentIndex = (currentIndex + direction + slides.length) % slides.length;
  slides[currentIndex].classList.add('active');
}

// Auto slide every 3 seconds
let slideInterval;
function startSlideshow() {
  slideInterval = setInterval(() => changeSlide(1), 3000);
}

function stopSlideshow() {
  clearInterval(slideInterval);
}

/* KNIFE DRAGGING ONLY - NO CLICK TO CUT */

/* VIDEO BACKGROUND LOOP START AT 3S */
const backgroundVideo = document.getElementById("backgroundVideo");
if(backgroundVideo){
  backgroundVideo.addEventListener("loadedmetadata", () => {
    if(backgroundVideo.currentTime < 3){
      backgroundVideo.currentTime = 3;
    }
    backgroundVideo.play().catch(() => {});
  });

  backgroundVideo.addEventListener("ended", () => {
    backgroundVideo.currentTime = 3;
    backgroundVideo.play().catch(() => {});
  });

  backgroundVideo.addEventListener("timeupdate", () => {
    if(backgroundVideo.currentTime < 3){
      backgroundVideo.currentTime = 3;
    }
  });
}
