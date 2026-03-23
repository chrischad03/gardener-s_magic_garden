/* ================================================================
   Gardner's Magic Garden v2 – Enhanced Game Logic
   8 Mini-games · Difficulty Progression · Mascot Guide
   Hints · Trophy Room · localStorage · Particles · Read-Aloud
   ================================================================ */

(function () {
    "use strict";

    /* ── State ─────────────────────────────────────────────── */
    const SAVE_KEY = "gardnersMagicGarden_v3";
    const state = {
        playerName: "Explorer",
        avatar: "🧒",
        totalStars: 0,
        totalPoints: 0,
        gamesPlayed: 0,
        hintsLeft: 3,
        streak: 0,
        bestStreak: 0,
        musicOn: true,
        zones: {
            linguistic:    { stars: 0, round: 0 },
            logical:       { stars: 0, round: 0 },
            spatial:       { stars: 0, round: 0 },
            musical:       { stars: 0, round: 0 },
            kinesthetic:   { stars: 0, round: 0 },
            interpersonal: { stars: 0, round: 0 },
            intrapersonal: { stars: 0, round: 0 },
            naturalistic:  { stars: 0, round: 0 },
            colorMixing:   { stars: 0, round: 0 },
            shapeArtist:   { stars: 0, round: 0 },
            patternMaker:  { stars: 0, round: 0 },
            colorByNumber: { stars: 0, round: 0 },
            rainbowPainter:{ stars: 0, round: 0 },
            colorMatch:    { stars: 0, round: 0 },
            wordBuilder:   { stars: 0, round: 0 },
            rhymeTime:     { stars: 0, round: 0 },
            pictureWords:  { stars: 0, round: 0 },
            opposites:     { stars: 0, round: 0 },
            counting:      { stars: 0, round: 0 },
            additionFun:   { stars: 0, round: 0 },
            numberOrder:   { stars: 0, round: 0 },
            numberBonds:   { stars: 0, round: 0 },
            subtraction:   { stars: 0, round: 0 },
            shapeCount:    { stars: 0, round: 0 },
            letterMatch:   { stars: 0, round: 0 },
            missingLetters:{ stars: 0, round: 0 },
            alphabetOrder: { stars: 0, round: 0 },
            letterSounds:  { stars: 0, round: 0 },
        },
        zoneStats: {
            linguistic:    { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            logical:       { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            spatial:       { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            musical:       { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            kinesthetic:   { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            interpersonal: { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            intrapersonal: { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            naturalistic:  { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            colorMixing:   { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            shapeArtist:   { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            patternMaker:  { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            colorByNumber: { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            rainbowPainter:{ attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            colorMatch:    { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            wordBuilder:   { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            rhymeTime:     { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            pictureWords:  { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            opposites:     { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            counting:      { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            additionFun:   { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            numberOrder:   { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            numberBonds:   { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            subtraction:   { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            shapeCount:    { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            letterMatch:   { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            missingLetters:{ attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            alphabetOrder: { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
            letterSounds:  { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 },
        },
        achievements: [],
        dailyChallengeDate: null,
        dailyChallengeZone: null,
        currentZone: null,
    };

    /* ── Save / Load ──────────────────────────────────────── */
    function saveState() {
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (_) {}
    }
    function loadState() {
        try {
            // Try v3 first, then migrate v2
            let raw = localStorage.getItem(SAVE_KEY);
            if (!raw) {
                raw = localStorage.getItem("gardnersMagicGarden_v2");
                if (raw) localStorage.removeItem("gardnersMagicGarden_v2");
            }
            if (!raw) return false;
            const saved = JSON.parse(raw);
            if (saved && saved.zones) {
                // Merge carefully, preserving new defaults for missing keys
                Object.keys(state).forEach((key) => {
                    if (saved[key] !== undefined) state[key] = saved[key];
                });
                // Ensure all zones and zoneStats exist (handles old saves missing new zones)
                const defaultZones = {
                    linguistic:true,logical:true,spatial:true,musical:true,kinesthetic:true,
                    interpersonal:true,intrapersonal:true,naturalistic:true,colorMixing:true,
                    shapeArtist:true,patternMaker:true,colorByNumber:true,rainbowPainter:true,
                    colorMatch:true,wordBuilder:true,rhymeTime:true,pictureWords:true,
                    opposites:true,counting:true,additionFun:true,numberOrder:true,
                    numberBonds:true,subtraction:true,shapeCount:true,letterMatch:true,
                    missingLetters:true,alphabetOrder:true,letterSounds:true
                };
                Object.keys(defaultZones).forEach((z) => {
                    if (!state.zones[z]) state.zones[z] = { stars: 0, round: 0 };
                    if (!state.zoneStats[z]) state.zoneStats[z] = { attempts: 0, correct: 0, bestScore: 0, totalScore: 0 };
                });
                if (!Array.isArray(state.achievements)) state.achievements = [];
                if (typeof state.totalPoints !== "number") state.totalPoints = 0;
                if (typeof state.gamesPlayed !== "number") state.gamesPlayed = 0;
                return true;
            }
        } catch (_) {}
        return false;
    }

    /* ── Audio (Web Audio API) ─────────────────────────────── */
    let audioCtx;
    function getAudioCtx() {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === "suspended") audioCtx.resume();
        return audioCtx;
    }

    function playTone(freq, duration, type) {
        if (!state.musicOn) return;
        try {
            const ctx = getAudioCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type || "sine";
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.22, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (duration || 0.3));
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + (duration || 0.3));
        } catch (_) {}
    }

    function playCorrect()     { playTone(523, 0.12); setTimeout(() => playTone(659, 0.12), 120); setTimeout(() => playTone(784, 0.25), 240); }
    function playWrong()       { playTone(200, 0.3, "square"); }
    function playCelebration() { playTone(523, 0.15); setTimeout(() => playTone(659, 0.15), 150); setTimeout(() => playTone(784, 0.15), 300); setTimeout(() => playTone(1047, 0.4), 450); }
    function playClick()       { playTone(440, 0.06); }

    const NOTE_FREQS = { C: 262, D: 294, E: 330, F: 349, G: 392 };

    /* ── DOM Helpers ───────────────────────────────────────── */
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);

    function showScreen(id) {
        $$(".screen").forEach((s) => s.classList.remove("active"));
        $(`#screen-${id}`).classList.add("active");
        window.scrollTo(0, 0);
    }

    function sanitize(str) {
        const div = document.createElement("div");
        div.textContent = str;
        return div.innerHTML;
    }

    function shuffle(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function pickRandom(arr, n) {
        const s = shuffle(arr);
        return n ? s.slice(0, n) : s[0];
    }

    /* ── Particle System (canvas) ──────────────────────────── */
    const canvas = $("#particle-canvas");
    const pCtx = canvas ? canvas.getContext("2d") : null;
    let particles = [];

    function resizeCanvas() {
        if (!canvas) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    function spawnParticles(x, y, count, colors) {
        if (!pCtx) return;
        const cols = colors || ["#FF6B9D", "#C084FC", "#60A5FA", "#34D399", "#FBBF24"];
        for (let i = 0; i < (count || 20); i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 4;
            particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 2,
                life: 1,
                decay: 0.015 + Math.random() * 0.02,
                size: 4 + Math.random() * 6,
                color: cols[Math.floor(Math.random() * cols.length)],
            });
        }
    }

    function animateParticles() {
        if (!pCtx) { requestAnimationFrame(animateParticles); return; }
        pCtx.clearRect(0, 0, canvas.width, canvas.height);
        particles = particles.filter((p) => p.life > 0);
        particles.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.1;
            p.life -= p.decay;
            pCtx.globalAlpha = p.life;
            pCtx.fillStyle = p.color;
            pCtx.beginPath();
            pCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            pCtx.fill();
        });
        pCtx.globalAlpha = 1;
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    /* ── Mascot (Ollie the Owl Assistant) ─────────────────── */
    const mascotEl = $("#mascot");
    const mascotBubble = $("#mascot-bubble");
    const mascotText = $("#mascot-text");
    const owlMenu = $("#owl-menu");
    let mascotTimer = null;
    let owlMenuOpen = false;

    function showMascot(msg, duration, silent) {
        if (!mascotEl) return;
        mascotEl.classList.remove("hidden");
        mascotBubble.classList.remove("hidden");
        mascotText.textContent = msg;
        closeOwlMenu();
        clearTimeout(mascotTimer);
        mascotTimer = setTimeout(() => {
            mascotBubble.classList.add("hidden");
        }, duration || 4000);
        // speak unless silent flag is set
        if (!silent) speak(msg);
    }

    function hideMascot() {
        if (mascotEl) mascotEl.classList.add("hidden");
        closeOwlMenu();
    }

    function toggleOwlMenu() {
        if (owlMenuOpen) closeOwlMenu();
        else openOwlMenu();
    }

    function openOwlMenu() {
        if (!owlMenu) return;
        mascotBubble.classList.add("hidden");
        owlMenu.classList.remove("hidden");
        owlMenuOpen = true;
    }

    function closeOwlMenu() {
        if (!owlMenu) return;
        owlMenu.classList.add("hidden");
        owlMenuOpen = false;
    }

    // Click owl to toggle menu
    if ($("#owl-btn")) {
        $("#owl-btn").addEventListener("click", () => {
            playClick();
            toggleOwlMenu();
        });
    }

    // Close menu when clicking outside
    document.addEventListener("click", (e) => {
        if (owlMenuOpen && !e.target.closest("#mascot")) {
            closeOwlMenu();
        }
    });

    const mascotTips = {
        linguistic:    ["Sound it out! Say the word slowly.", "The first letter matches the first sound!", "Listen to how the word begins.", "Think of other words that start the same way!", "Clap each syllable of the word."],
        logical:       ["Look for a repeating pattern.", "Count carefully!", "What rule does the sequence follow?", "Try comparing each number to the one before it.", "Patterns love to repeat!"],
        spatial:       ["Remember where the shapes are!", "Flip just two at a time.", "Try to remember the first row first.", "Make a story about the shape positions.", "Focus on one colour at a time."],
        musical:       ["Listen closely to each note!", "Sing along in your head.", "Focus on the order of sounds.", "Tap your foot to the rhythm!", "Close your eyes and really listen."],
        kinesthetic:   ["Watch the whole pattern first!", "Tap in the same order.", "Start slow, then go faster.", "Use your body rhythm!", "You can dance along if it helps!"],
        interpersonal: ["Think about how YOU would feel.", "Put yourself in their shoes!", "Faces can tell us feelings.", "Have you ever felt the same way?", "Good friends notice how others feel."],
        intrapersonal: ["There's no wrong answer here!", "Be honest with yourself.", "Every feeling is okay!", "Take a deep breath first.", "It's good to know how you feel."],
        naturalistic:  ["Think about where each animal lives.", "Does it swim or walk?", "Group similar things together.", "Nature has families too!", "Think about what they eat."],
        colorMixing:   ["Red and blue make purple!", "Yellow and blue make green!", "Red and yellow make orange!", "Think about mixing paint!", "Primary colors mix to make new ones!"],
        shapeArtist:   ["Count the sides of the shape!", "A circle has no corners.", "A triangle has 3 sides.", "Squares have 4 equal sides.", "Look at the shape carefully!"],
        patternMaker:  ["What comes next in the pattern?", "Look for what repeats!", "Say the pattern out loud.", "Cover the end and guess!", "Patterns follow rules!"],
        colorByNumber: ["Match each number to its color.", "Read the number first, then find the color!", "Take your time with each one.", "Numbers tell you which color to use!", "Look at the color key!"],
        rainbowPainter:["ROY G BIV = Rainbow order!", "Red, orange, yellow, green, blue, indigo, violet!", "Look at a real rainbow for help!", "Colors of the rainbow always go in order!", "Think about what you see in the sky!"],
        colorMatch:    ["Say the color name out loud!", "Look carefully at the shade.", "Is it warm or cool colored?", "Compare similar colors carefully.", "Trust your eyes!"],
        wordBuilder:   ["Sound out each letter!", "What word could these letters make?", "Try different combinations!", "Look for common letter pairs.", "Think of words you know!"],
        rhymeTime:     ["Rhyming words sound the same at the end!", "Cat, hat, bat — they all rhyme!", "Say the words out loud!", "Listen to the ending sound.", "Does it sound like a song?"],
        pictureWords:  ["Look at the picture carefully!", "Sound out the word.", "What do you see in the picture?", "Match what you see to what you read!", "Pictures tell us what words mean!"],
        opposites:     ["Opposites are totally different!", "Hot and cold are opposites!", "Big and small are opposites!", "Think of the most different thing.", "Up goes with down!"],
        counting:      ["Point to each one as you count!", "Count slowly and carefully.", "Don't skip any!", "Start from the left side.", "Use your finger to keep track!"],
        additionFun:   ["Addition means putting together!", "Count all of them together!", "Use your fingers to help!", "Start with the bigger number.", "Adding means more!"],
        numberOrder:   ["Start with the smallest number.", "Count up: 1, 2, 3...", "Which number comes first?", "Think about a number line!", "Smaller numbers go first!"],
        numberBonds:   ["What plus what makes 10?", "If you have 3, you need 7 more!", "Use your fingers — hold up 10!", "Count up from the number to 10.", "Number bonds are best friends!"],
        subtraction:   ["Subtraction means taking away!", "Start with the big number.", "Count backwards!", "Use your fingers to help.", "Minus means less!"],
        shapeCount:    ["Look carefully at each shape!", "Count one type at a time.", "Don't count the same one twice!", "Point to each shape as you count.", "Take your time!"],
        letterMatch:   ["Big A goes with little a!", "The shapes look similar!", "Say the letter out loud.", "Some letters look very different big and small!", "Think about the alphabet song!"],
        missingLetters:["Say the word out loud!", "What sound is missing?", "Think about how the word sounds.", "Sound out each letter.", "The missing letter makes a sound!"],
        alphabetOrder: ["Sing the alphabet song!", "A, B, C, D, E, F, G...", "Which letter comes first?", "Think about the ABC song order.", "Start from the beginning!"],
        letterSounds:  ["Every letter makes a special sound!", "A says 'ah', B says 'buh'.", "Say the sound out loud!", "Think of a word that starts with that letter.", "Listen carefully to the sound!"],
    };

    const encouragements = [
        "You're doing amazing, {name}! Keep it up! 🌟",
        "I believe in you, {name}! You're so smart! 💪",
        "Every try makes you better, {name}! 🌈",
        "Don't give up! You're nearly there, {name}! 🚀",
        "Wow, {name}! Your brain is growing so strong! 🧠",
        "Mistakes help us learn, {name}! Try again! 💜",
        "You make me proud, {name}! Keep going! 🦉",
        "You're a superstar explorer, {name}! ⭐",
        "Take a deep breath, {name}. You've got this! 😊",
        "Learning is an adventure, and you're brave, {name}! 🗺️",
    ];

    const zoneExplanations = {
        linguistic:    "This is the Word Pond! 📖 Here we learn about letters and the sounds they make. Every word starts with a special letter — can you find it?",
        logical:       "Welcome to Number Tree! 🔢 We look for patterns here. Numbers and shapes follow rules — figure out the rule and guess what comes next!",
        spatial:       "This is the Art Cave! 🎨 It's all about shapes and memory. We flip cards and try to remember where the matching pairs are hiding!",
        musical:       "Welcome to Music Meadow! 🎵 Here we listen to melodies and play them back. Each note has its own special sound!",
        kinesthetic:   "This is Hopscotch Path! 🤸 We watch patterns light up and tap them back. It's like a dance for your fingers!",
        interpersonal: "Welcome to Friends Circle! 🤝 Here we learn about feelings. When something happens to a friend, how do they feel? Empathy is a superpower!",
        intrapersonal: "This is Feelings Garden! 💭 It's all about YOU. How are you feeling today? Every feeling is important and valid!",
        naturalistic:  "Welcome to Nature Trail! 🌿 We sort animals and plants into groups. Some live in water, some on land — can you sort them?",
        colorMixing:   "Welcome to Color Lab! 🧪 Here we mix colors together to see what new colors they make. Red + Blue = ? Let's find out!",
        shapeArtist:   "This is Shape Studio! ✏️ We learn about shapes — how many sides they have and what they look like. Shapes are everywhere!",
        patternMaker:  "Welcome to Pattern Party! 🔲 Patterns are things that repeat. Can you figure out what comes next in the pattern?",
        colorByNumber: "This is Paint by Numbers! 🖌️ Each number has a special color. Match the numbers to colors to complete the picture!",
        rainbowPainter:"Welcome to Rainbow Paint! 🌈 Do you know the colors of the rainbow? Let's see if you can put them in the right order!",
        colorMatch:    "This is Color Spotter! 👁️ We look at colors and match them to their names. How many color names do you know?",
        wordBuilder:   "Welcome to Word Builder! 🔤 Letters are all jumbled up! Can you put them in the right order to spell the word?",
        rhymeTime:     "This is Rhyme Time! 🎤 Rhyming words sound the same at the end. Cat rhymes with hat! Can you find the rhymes?",
        pictureWords:  "Welcome to Picture Words! 📸 Look at the picture and find the word that matches. Pictures help us learn new words!",
        opposites:     "This is Opposite Land! ↔️ Everything here is backwards! Hot and cold, big and small — can you find the opposites?",
        counting:      "Welcome to Counting Garden! 🌻 Count the objects carefully and pick the right number. 1, 2, 3... how many do you see?",
        additionFun:   "This is Addition Tree! ➕ We put numbers together here. If you have 2 apples and get 3 more, how many do you have?",
        numberOrder:   "Welcome to Number Path! 📏 Numbers have a special order. Can you put them from smallest to biggest?",
        numberBonds:   "This is Number Buddies! 🤝 Some numbers are best friends because they add up to 10. Can you find the pairs?",
        subtraction:   "Welcome to Subtraction Sea! 🐠 Taking away is called subtraction. If you have 5 fish and 2 swim away, how many are left?",
        shapeCount:    "This is Shape Finder! 🔍 Look at the shapes and count how many of each type you see. Be a shape detective!",
        letterMatch:   "Welcome to ABC Match! 🔡 Every letter has a big version (uppercase) and a small version (lowercase). Can you match them?",
        missingLetters:"This is Letter Gaps! ✍️ Some letters are missing from words. Can you figure out which letter goes in the gap?",
        alphabetOrder: "Welcome to ABC Trail! 🅰️ The alphabet has a special order. Can you put the letters in the right place?",
        letterSounds:  "This is Sound Garden! 🔊 Every letter makes a special sound. A says 'ah', B says 'buh' — let's match letters to sounds!",
    };

    const funFacts = [
        "🐙 An octopus has three hearts and blue blood!",
        "🌈 Rainbows happen when sunlight splits into colours!",
        "🦋 Butterflies taste with their feet!",
        "🌍 The Earth spins around once every day!",
        "🐘 Elephants are the only animals that can't jump!",
        "🌙 The Moon has no wind, so footprints there last forever!",
        "🐝 Bees dance to tell other bees where flowers are!",
        "🌊 More than 70% of Earth is covered in water!",
        "🦉 Owls can turn their heads almost all the way around!",
        "🌳 Trees talk to each other through their roots!",
        "⭐ The Sun is a giant star made of super-hot gas!",
        "🐬 Dolphins sleep with one eye open!",
        "🍯 Honey never goes bad — it lasts forever!",
        "🎵 Music can make plants grow faster!",
        "🧠 Your brain uses 20% of all the energy in your body!",
        "🌺 Sunflowers follow the sun across the sky!",
        "🐢 Sea turtles can live to be over 100 years old!",
        "❄️ Every snowflake is unique — no two are alike!",
    ];

    // Owl menu button handlers
    if ($("#owl-tip")) {
        $("#owl-tip").addEventListener("click", () => {
            playClick();
            closeOwlMenu();
            const zone = state.currentZone;
            if (zone && mascotTips[zone]) {
                showMascot(pickRandom(mascotTips[zone]), 5000);
            } else {
                // On map screen — suggest what to play
                const unfinished = Object.keys(state.zones).filter((z) => state.zones[z].stars < 3);
                if (unfinished.length > 0) {
                    const suggest = pickRandom(unfinished);
                    const btn = $(`.zone-btn[data-zone="${suggest}"] .zone-name`);
                    const name = btn ? btn.textContent : suggest;
                    showMascot(`Try the ${name} zone next! You'll love it! 🌟`, 5000);
                } else {
                    showMascot("You've completed everything! You're a Garden Master! 👑", 5000);
                }
            }
        });
    }

    if ($("#owl-encourage")) {
        $("#owl-encourage").addEventListener("click", () => {
            playClick();
            closeOwlMenu();
            const msg = pickRandom(encouragements).replace("{name}", state.playerName);
            showMascot(msg, 5000);
        });
    }

    if ($("#owl-explain")) {
        $("#owl-explain").addEventListener("click", () => {
            playClick();
            closeOwlMenu();
            const zone = state.currentZone;
            if (zone && zoneExplanations[zone]) {
                showMascot(zoneExplanations[zone], 7000);
            } else {
                showMascot("Pick a zone on the map and I'll explain what to do there! 🗺️", 5000);
            }
        });
    }

    if ($("#owl-progress")) {
        $("#owl-progress").addEventListener("click", () => {
            playClick();
            closeOwlMenu();
            const stars = state.totalStars;
            const pts = state.totalPoints;
            const games = state.gamesPlayed;
            let msg;
            if (stars === 0) {
                msg = `You haven't started yet, ${state.playerName}! Pick any zone to begin! 🚀`;
            } else if (stars >= 84) {
                msg = `WOW, ${state.playerName}! All ${stars} stars, ${pts} points, ${games} games played! You're a true Garden Master! 👑`;
            } else {
                const remaining = 84 - stars;
                msg = `Great job, ${state.playerName}! You have ${stars} stars and ${pts} points! Only ${remaining} more stars to go! ⭐`;
            }
            showMascot(msg, 6000);
        });
    }

    if ($("#owl-fun-fact")) {
        $("#owl-fun-fact").addEventListener("click", () => {
            playClick();
            closeOwlMenu();
            showMascot(pickRandom(funFacts), 6000);
        });
    }

    if ($("#owl-read")) {
        $("#owl-read").addEventListener("click", () => {
            playClick();
            closeOwlMenu();
            const prompt = $(".mg-prompt");
            if (prompt) {
                showMascot("Let me read that for you! 📢", 2000);
                setTimeout(() => speak(prompt.textContent), 500);
            } else {
                showMascot("There's nothing to read right now. Start a game first! 🎮", 4000);
            }
        });
    }

    /* ── Proactive Owl (timed help offers) ─────────────────── */
    let idleTimer = null;
    let proactiveShown = false;

    function startIdleWatch() {
        clearTimeout(idleTimer);
        proactiveShown = false;
        idleTimer = setTimeout(() => {
            if (proactiveShown) return;
            proactiveShown = true;
            const zone = state.currentZone;
            if (zone) {
                const tips = [
                    "Need help? Click on me! 🦉",
                    "Stuck? I can give you a tip! Just click me! 💡",
                    "Remember, you can ask me for help anytime! 🌟",
                    "Don't forget — I'm here if you need me! 🦉",
                ];
                showMascot(pickRandom(tips), 4000);
            }
        }, 15000); // offer help after 15 seconds of no interaction
    }

    // Reset idle timer on any click
    document.addEventListener("click", () => {
        if (state.currentZone) startIdleWatch();
    });

    /* ── Owl reacts to correct/wrong (chance-based) ────────── */
    function owlReactCorrect() {
        if (Math.random() < 0.3) {
            const msgs = [
                "Yes! You're brilliant! 🌟",
                "That's right! High five! 🖐️",
                "Awesome answer! 💪",
                "Perfect, keep going! ✨",
                "You're on fire! 🔥",
            ];
            showMascot(pickRandom(msgs), 2500);
        }
    }

    function owlReactWrong() {
        if (Math.random() < 0.4) {
            const msgs = [
                "That's okay! Try the next one! 💜",
                "Mistakes are how we learn! 🌱",
                "Almost! You'll get the next one! 😊",
                "Don't worry, keep trying! 🦉",
                "It's okay to be wrong sometimes! 🌈",
            ];
            showMascot(pickRandom(msgs), 3000);
        }
    }

    /* ── Speech Synthesis (Read Aloud) ─────────────────────── */
    let childVoice = null;

    function loadChildVoice() {
        try {
            if (!("speechSynthesis" in window)) return;
            const voices = window.speechSynthesis.getVoices();
            if (!voices.length) return;
            // Prefer: child voices, then female voices, then any high-quality voice
            childVoice = voices.find((v) => /child|kid/i.test(v.name))
                || voices.find((v) => /female|woman|girl|zira|hazel|samantha|karen|moira|fiona/i.test(v.name))
                || voices.find((v) => /google.*female|google.*us/i.test(v.name))
                || voices.find((v) => v.lang.startsWith("en") && /female|woman/i.test(v.name))
                || voices.find((v) => v.lang.startsWith("en"))
                || voices[0];
        } catch (_) {}
    }

    // Voices load async in some browsers
    if ("speechSynthesis" in window) {
        loadChildVoice();
        window.speechSynthesis.addEventListener("voiceschanged", loadChildVoice);
    }

    function speak(text) {
        try {
            if (!("speechSynthesis" in window)) return;
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(text);
            utter.rate = 1.0;    // slightly faster = more childlike energy
            utter.pitch = 1.8;   // high pitch = child voice
            utter.volume = 1.0;
            if (childVoice) utter.voice = childVoice;
            window.speechSynthesis.speak(utter);
        } catch (_) {}
    }

    if ($("#btn-read")) {
        $("#btn-read").addEventListener("click", () => {
            playClick();
            const prompt = $(".mg-prompt");
            if (prompt) speak(prompt.textContent);
            else speak("Welcome to Gardner's Magic Garden!");
        });
    }

    /* ── Music Toggle ──────────────────────────────────────── */
    /* ── Background Music (ECD-friendly lullaby/xylophone loop) ── */
    let bgMusicInterval = null;
    let bgMusicGain = null;

    // Simple ECD-friendly melody patterns (pentatonic scale – always pleasant)
    const BG_MELODIES = [
        // Twinkle-Twinkle inspired
        [262, 262, 392, 392, 440, 440, 392, 0, 349, 349, 330, 330, 294, 294, 262],
        // Mary Had a Little Lamb inspired
        [330, 294, 262, 294, 330, 330, 330, 0, 294, 294, 294, 0, 330, 392, 392],
        // Simple ascending/descending
        [262, 294, 330, 349, 392, 0, 392, 349, 330, 294, 262, 0, 330, 392, 330],
        // Playful bouncy
        [392, 330, 392, 330, 440, 392, 330, 0, 294, 330, 294, 262, 0, 262, 330],
    ];

    function startBackgroundMusic() {
        if (bgMusicInterval) return; // already playing
        try {
            const ctx = getAudioCtx();
            // Resume context if suspended (browser autoplay policy)
            if (ctx.state === "suspended") ctx.resume();

            bgMusicGain = ctx.createGain();
            bgMusicGain.gain.value = 0.18; // audible but not distracting
            bgMusicGain.connect(ctx.destination);

            let melodyIdx = Math.floor(Math.random() * BG_MELODIES.length);
            let noteIdx = 0;

            bgMusicInterval = setInterval(() => {
                if (!state.musicOn) return;
                try {
                    const melody = BG_MELODIES[melodyIdx];
                    const freq = melody[noteIdx];
                    if (freq > 0) {
                        const osc = ctx.createOscillator();
                        const noteGain = ctx.createGain();
                        // Use higher octave for brighter, more audible xylophone sound
                        osc.type = noteIdx % 3 === 0 ? "triangle" : "sine";
                        osc.frequency.value = freq * 2; // one octave higher = brighter
                        noteGain.gain.setValueAtTime(0.25, ctx.currentTime);
                        noteGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
                        osc.connect(noteGain);
                        noteGain.connect(bgMusicGain);
                        osc.start();
                        osc.stop(ctx.currentTime + 0.45);
                    }
                    noteIdx++;
                    if (noteIdx >= melody.length) {
                        noteIdx = 0;
                        melodyIdx = (melodyIdx + 1) % BG_MELODIES.length;
                    }
                } catch (_) {}
            }, 420); // one note every 420ms
        } catch (_) {}
    }

    function stopBackgroundMusic() {
        if (bgMusicInterval) {
            clearInterval(bgMusicInterval);
            bgMusicInterval = null;
        }
        bgMusicGain = null;
    }

    // Start background music on first user interaction
    function initBgMusic() {
        if (state.musicOn && !bgMusicInterval) startBackgroundMusic();
    }

    if ($("#btn-music")) {
        $("#btn-music").addEventListener("click", () => {
            state.musicOn = !state.musicOn;
            $("#btn-music").textContent = state.musicOn ? "🔊" : "🔇";
            $("#btn-music").classList.toggle("muted", !state.musicOn);
            if (state.musicOn) {
                startBackgroundMusic();
            } else {
                stopBackgroundMusic();
                try { window.speechSynthesis.cancel(); } catch (_) {}
            }
            saveState();
        });
    }

    /* ── Difficulty System ─────────────────────────────────── */
    function getDifficulty(zone) {
        const stars = state.zones[zone].stars;
        if (stars >= 2) return "hard";
        if (stars >= 1) return "medium";
        return "easy";
    }

    function updateDifficultyBar(zone) {
        const diff = getDifficulty(zone);
        const label = $("#diff-label");
        if (!label) return;
        const labels = { easy: "⭐ Easy", medium: "⭐⭐ Medium", hard: "⭐⭐⭐ Hard" };
        label.textContent = labels[diff];
        label.className = "diff-label " + diff;
    }

    /* ── Level Badge ───────────────────────────────────────── */
    function updateLevelBadge() {
        const t = state.totalStars;
        const badge = $("#level-badge");
        if (!badge) return;
        if (t >= 84)      badge.textContent = "🏆 Garden Master";
        else if (t >= 60) badge.textContent = "🌳 Mighty Oak";
        else if (t >= 40) badge.textContent = "🌻 Blooming Flower";
        else if (t >= 20) badge.textContent = "🌱 Growing Sprout";
        else              badge.textContent = "🌱 Seedling";
    }

    /* ── Hint System ───────────────────────────────────────── */
    let currentHintCallback = null;

    function updateHintCount() {
        const el = $("#hint-count");
        if (el) el.textContent = state.hintsLeft;
    }

    if ($("#btn-hint")) {
        $("#btn-hint").addEventListener("click", () => {
            if (state.hintsLeft <= 0) {
                showMascot("No more hints left! You can do it! 💪", 3000);
                return;
            }
            if (currentHintCallback) {
                state.hintsLeft--;
                updateHintCount();
                currentHintCallback();
                saveState();
            } else {
                const zone = state.currentZone;
                if (zone && mascotTips[zone]) {
                    state.hintsLeft--;
                    updateHintCount();
                    showMascot(pickRandom(mascotTips[zone]), 4000);
                    saveState();
                }
            }
        });
    }

    /* ── Home Screen ───────────────────────────────────────── */
    $$(".avatar-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            $$(".avatar-btn").forEach((b) => b.classList.remove("selected"));
            btn.classList.add("selected");
            state.avatar = btn.dataset.avatar;
            playClick();
        });
    });

    $("#btn-start").addEventListener("click", () => {
        const raw = $("#playerName").value.trim();
        state.playerName = raw ? sanitize(raw).slice(0, 15) : "Explorer";
        playClick();
        initBgMusic();
        showMascot(`Hi ${state.playerName}! I'm Ollie the Owl 🦉 Click me anytime for help!`, 5000);
        saveState();
        openMap();
    });

    /* ── Check for saved game on load ──────────────────────── */
    if (loadState()) {
        // restore UI state
        $("#playerName").value = state.playerName !== "Explorer" ? state.playerName : "";
        $$(".avatar-btn").forEach((b) => {
            b.classList.toggle("selected", b.dataset.avatar === state.avatar);
        });
        if (state.totalStars > 0) {
            showMascot(`Welcome back, ${state.playerName}! You have ${state.totalStars} stars! Click me for help! 🦉`, 5000, true);
        }
        // restore music toggle
        if ($("#btn-music")) {
            $("#btn-music").textContent = state.musicOn ? "🔊" : "🔇";
            $("#btn-music").classList.toggle("muted", !state.musicOn);
        }
    }

    /* ── Map Screen ────────────────────────────────────────── */
    function openMap() {
        $("#map-avatar").textContent = state.avatar;
        $("#map-name").textContent = state.playerName;
        updateTotalStars();
        updateLevelBadge();
        updateHintCount();
        updatePointsUI();
        setupDailyChallenge();
        $$(".zone-btn").forEach((btn) => {
            const z = btn.dataset.zone;
            if (!state.zones[z]) state.zones[z] = { stars: 0, round: 0 };
            const stars = state.zones[z].stars;
            btn.querySelector(".zone-stars span").textContent = stars;
            btn.classList.toggle("completed-zone", stars >= 3);
            // show difficulty label
            const diffEl = btn.querySelector(".zone-difficulty");
            if (diffEl) {
                const diff = getDifficulty(z);
                if (stars >= 3) diffEl.textContent = "✅ Mastered";
                else diffEl.textContent = "Next: " + (diff === "easy" ? "⭐ Easy" : diff === "medium" ? "⭐⭐ Medium" : "⭐⭐⭐ Hard");
            }
        });
        hideMascot();
        setTimeout(() => {
            mascotEl.classList.remove("hidden"); // always show owl on map
            if (state.totalStars >= 84) showMascot("You've mastered everything! Check the Trophy Room! 🏆", 5000);
            else if (state.totalStars >= 40) showMascot("You're doing amazing! Keep exploring! 🌟", 4000);
            else if (state.totalStars === 0) showMascot("Pick any zone to start your adventure! Click me if you need help! 🦉", 5000);
            else {
                // Suggest a zone they haven't tried or haven't finished
                const unfinished = Object.keys(state.zones).filter((z) => state.zones[z].stars < 3);
                if (unfinished.length > 0 && Math.random() < 0.5) {
                    const suggest = pickRandom(unfinished);
                    const btn = $(`.zone-btn[data-zone="${suggest}"] .zone-name`);
                    const name = btn ? btn.textContent : suggest;
                    showMascot(`How about trying ${name} next, ${state.playerName}? 🌟`, 4000);
                }
            }
        }, 500);
        showScreen("map");
    }

    function updateTotalStars() {
        let t = 0;
        Object.values(state.zones).forEach((z) => (t += z.stars));
        state.totalStars = t;
        if ($("#total-stars")) $("#total-stars").textContent = t;
    }

    $$(".zone-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            playClick();
            state.currentZone = btn.dataset.zone;
            openGame(btn.dataset.zone, btn.dataset.intelligence);
        });
    });

    /* ── Trophy Room ───────────────────────────────────────── */
    const trophyData = [
        { zone: "linguistic",    icon: "📖", name: "Word Wizard",       desc: "Mastered all letter sounds" },
        { zone: "logical",       icon: "🔢", name: "Pattern Pro",       desc: "Solved all number patterns" },
        { zone: "spatial",       icon: "🎨", name: "Shape Master",      desc: "Matched all memory pairs" },
        { zone: "musical",       icon: "🎵", name: "Melody Maker",      desc: "Repeated every melody" },
        { zone: "kinesthetic",   icon: "🤸", name: "Movement Star",     desc: "Tapped every pattern" },
        { zone: "interpersonal", icon: "🤝", name: "Empathy Expert",    desc: "Understood all feelings" },
        { zone: "intrapersonal", icon: "💭", name: "Self-Reflector",     desc: "Explored your inner world" },
        { zone: "naturalistic",  icon: "🌿", name: "Nature Guide",      desc: "Sorted all of nature" },
        { zone: "colorMixing",   icon: "🧪", name: "Color Scientist",   desc: "Mixed all the colors" },
        { zone: "shapeArtist",   icon: "✏️", name: "Shape Artist",      desc: "Mastered all shapes" },
        { zone: "patternMaker",  icon: "🔲", name: "Pattern Designer",  desc: "Completed all patterns" },
        { zone: "colorByNumber", icon: "🖌️", name: "Painter Pro",       desc: "Painted by numbers perfectly" },
        { zone: "rainbowPainter",icon: "🌈", name: "Rainbow Master",    desc: "Knows all rainbow colors" },
        { zone: "colorMatch",    icon: "👁️", name: "Color Expert",      desc: "Matched every color name" },
        { zone: "wordBuilder",   icon: "🔤", name: "Word Architect",    desc: "Built all the words" },
        { zone: "rhymeTime",     icon: "🎤", name: "Rhyme King",        desc: "Found all the rhymes" },
        { zone: "pictureWords",  icon: "📸", name: "Vocabulary Star",   desc: "Matched all picture words" },
        { zone: "opposites",     icon: "↔️", name: "Opposite Champ",    desc: "Found every opposite" },
        { zone: "counting",      icon: "🌻", name: "Counting Star",     desc: "Counted everything right" },
        { zone: "additionFun",   icon: "➕", name: "Addition Ace",      desc: "Added all numbers correctly" },
        { zone: "numberOrder",   icon: "📏", name: "Number Ranger",     desc: "Ordered all numbers" },
        { zone: "numberBonds",   icon: "🤝", name: "Bond Master",       desc: "Found all number bonds" },
        { zone: "subtraction",   icon: "➖", name: "Subtraction Hero",  desc: "Subtracted like a pro" },
        { zone: "shapeCount",    icon: "🔍", name: "Shape Detective",   desc: "Counted all shapes" },
        { zone: "letterMatch",   icon: "🔡", name: "Letter Linker",     desc: "Matched all letter pairs" },
        { zone: "missingLetters",icon: "✍️", name: "Spelling Wizard",   desc: "Filled every letter gap" },
        { zone: "alphabetOrder", icon: "🅰️", name: "ABC Champion",     desc: "Ordered the whole alphabet" },
        { zone: "letterSounds",  icon: "🔊", name: "Phonics Pro",       desc: "Matched all letter sounds" },
    ];

    function openTrophyRoom() {
        const grid = $("#trophy-grid");
        if (!grid) return;
        grid.innerHTML = "";
        trophyData.forEach((t) => {
            const earned = state.zones[t.zone].stars >= 3;
            const card = document.createElement("div");
            card.className = "trophy-card " + (earned ? "earned" : "locked");
            card.innerHTML = `
                <div class="trophy-icon">${earned ? t.icon : "🔒"}</div>
                <div class="trophy-name">${t.name}</div>
                <div class="trophy-desc">${earned ? t.desc : "Earn 3 stars to unlock"}</div>
            `;
            grid.appendChild(card);
        });

        // Certificate
        const certSec = $("#certificate-section");
        if (certSec) {
            if (state.totalStars >= 84) {
                certSec.classList.remove("hidden");
                if ($("#cert-name")) $("#cert-name").textContent = state.playerName;
                if ($("#cert-date")) $("#cert-date").textContent = new Date().toLocaleDateString();
            } else {
                certSec.classList.add("hidden");
            }
        }
        showScreen("trophies");
    }

    if ($("#btn-trophies")) {
        $("#btn-trophies").addEventListener("click", () => {
            playClick();
            openTrophyRoom();
        });
    }
    if ($("#btn-trophy-back")) {
        $("#btn-trophy-back").addEventListener("click", () => {
            playClick();
            openMap();
        });
    }

    /* ── Scoreboard Events ─────────────────────────────────── */
    if ($("#btn-scoreboard")) {
        $("#btn-scoreboard").addEventListener("click", () => {
            playClick();
            openScoreboard();
        });
    }
    if ($("#btn-sb-back")) {
        $("#btn-sb-back").addEventListener("click", () => {
            playClick();
            openMap();
        });
    }
    if ($("#btn-reset")) {
        $("#btn-reset").addEventListener("click", () => {
            playClick();
            showResetConfirm();
        });
    }

    /* ── Game Screen Setup ─────────────────────────────────── */
    function openGame(zone, intelligenceLabel) {
        $("#game-zone-name").textContent = $(`.zone-btn[data-zone="${zone}"] .zone-name`).textContent;
        $("#game-intelligence").textContent = intelligenceLabel;
        const zoneData = state.zones[zone];
        $("#game-stars").textContent = zoneData.stars;
        updateDifficultyBar(zone);
        updateHintCount();
        updatePointsUI();
        state.streak = 0;
        currentHintCallback = null;
        showScreen("game");
        mascotEl.classList.remove("hidden");
        showMascot(pickRandom(mascotTips[zone]), 3500);
        startIdleWatch();
        startMiniGame(zone);
    }

    if ($("#btn-back")) {
        $("#btn-back").addEventListener("click", () => {
            playClick();
            currentHintCallback = null;
            openMap();
        });
    }

    /* ── Streak System ─────────────────────────────────────── */
    function addStreak() {
        state.streak++;
        if (state.streak > state.bestStreak) state.bestStreak = state.streak;
    }
    function resetStreak() { state.streak = 0; }

    /* ── Points System ─────────────────────────────────────── */
    let questionStartTime = 0;
    function markQuestionStart() { questionStartTime = Date.now(); }

    function addPoints(zone, isCorrect) {
        if (!isCorrect) return 0;
        const base = 10;
        const streakBonus = Math.min(state.streak * 2, 20);
        const elapsed = (Date.now() - questionStartTime) / 1000;
        const speedBonus = elapsed < 3 ? 5 : elapsed < 5 ? 3 : elapsed < 8 ? 1 : 0;
        const dailyMult = (zone === state.dailyChallengeZone && state.dailyChallengeDate === todayStr()) ? 2 : 1;
        const pts = (base + streakBonus + speedBonus) * dailyMult;
        state.totalPoints += pts;
        state.zoneStats[zone].totalScore += pts;
        saveState();
        updatePointsUI();
        showFloatingPoints(pts);
        return pts;
    }

    function recordAnswer(zone, isCorrect) {
        const zs = state.zoneStats[zone];
        zs.attempts++;
        if (isCorrect) zs.correct++;
    }

    function finishGame(zone, score, total) {
        state.gamesPlayed++;
        const zs = state.zoneStats[zone];
        if (score > zs.bestScore) zs.bestScore = score;
        saveState();
        checkAchievements();
    }

    function updatePointsUI() {
        const el = $("#game-points");
        if (el) el.textContent = state.totalPoints;
        const mp = $("#map-points");
        if (mp) mp.textContent = state.totalPoints;
        const bs = $("#map-best-streak");
        if (bs) bs.textContent = state.bestStreak;
        const gp = $("#map-games-played");
        if (gp) gp.textContent = state.gamesPlayed;
    }

    function showFloatingPoints(pts) {
        const el = document.createElement("div");
        el.className = "points-popup";
        el.textContent = `+${pts}`;
        el.style.left = (window.innerWidth / 2 - 30) + "px";
        el.style.top = "40%";
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1100);
    }

    /* ── Daily Challenge ───────────────────────────────────── */
    const ZONE_NAMES = Object.keys(state.zones);
    function todayStr() {
        const d = new Date();
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }

    function setupDailyChallenge() {
        const today = todayStr();
        if (state.dailyChallengeDate !== today) {
            // deterministic zone from date
            let hash = 0;
            for (let i = 0; i < today.length; i++) hash = ((hash << 5) - hash) + today.charCodeAt(i);
            state.dailyChallengeZone = ZONE_NAMES[Math.abs(hash) % ZONE_NAMES.length];
            state.dailyChallengeDate = today;
            saveState();
        }
        // show banner
        const banner = $("#daily-challenge-banner");
        if (banner) {
            const zoneName = $(`.zone-btn[data-zone="${state.dailyChallengeZone}"] .zone-name`);
            const zn = $("#daily-zone-name");
            if (zn && zoneName) zn.textContent = zoneName.textContent;
            banner.classList.remove("hidden");
        }
        // highlight the zone button
        $$(".zone-btn").forEach((btn) => {
            const existing = btn.querySelector(".daily-badge");
            if (existing) existing.remove();
            if (btn.dataset.zone === state.dailyChallengeZone) {
                const badge = document.createElement("span");
                badge.className = "daily-badge";
                badge.textContent = "2× TODAY";
                btn.style.position = "relative";
                btn.appendChild(badge);
            }
        });
    }

    /* ── Achievement Definitions ───────────────────────────── */
    const ACHIEVEMENTS = [
        { id: "first_star",   icon: "⭐",  name: "First Star",       desc: "Earn your first star",           check: () => state.totalStars >= 1 },
        { id: "five_stars",   icon: "🌟",  name: "Star Collector",   desc: "Earn 5 stars total",             check: () => state.totalStars >= 5 },
        { id: "all_stars",    icon: "👑",  name: "Garden Royalty",   desc: "Earn all 84 stars",              check: () => state.totalStars >= 84 },
        { id: "streak_3",     icon: "🔥",  name: "On Fire!",         desc: "Get a 3-answer streak",          check: () => state.bestStreak >= 3 },
        { id: "streak_5",     icon: "⚡",  name: "Unstoppable",      desc: "Get a 5-answer streak",          check: () => state.bestStreak >= 5 },
        { id: "streak_10",    icon: "💫",  name: "Legendary Streak", desc: "Get a 10-answer streak",         check: () => state.bestStreak >= 10 },
        { id: "pts_100",      icon: "💎",  name: "Point Hunter",     desc: "Earn 100 points",                check: () => state.totalPoints >= 100 },
        { id: "pts_500",      icon: "💰",  name: "Treasure Chest",   desc: "Earn 500 points",                check: () => state.totalPoints >= 500 },
        { id: "pts_1000",     icon: "🏦",  name: "Mega Saver",       desc: "Earn 1000 points",               check: () => state.totalPoints >= 1000 },
        { id: "games_5",      icon: "🎮",  name: "Game On!",         desc: "Play 5 games",                   check: () => state.gamesPlayed >= 5 },
        { id: "games_20",     icon: "🏅",  name: "Dedicated Player", desc: "Play 20 games",                  check: () => state.gamesPlayed >= 20 },
        { id: "explorer",     icon: "🧭",  name: "Explorer",         desc: "Try every zone at least once",   check: () => ZONE_NAMES.every((z) => state.zoneStats[z].attempts > 0) },
        { id: "perfect_zone", icon: "🎯",  name: "Perfectionist",    desc: "100% accuracy in any zone (5+)", check: () => ZONE_NAMES.some((z) => state.zoneStats[z].attempts >= 5 && state.zoneStats[z].correct === state.zoneStats[z].attempts) },
        { id: "daily_done",   icon: "📅",  name: "Daily Hero",       desc: "Complete the daily challenge",   check: () => state.dailyChallengeZone && state.zoneStats[state.dailyChallengeZone].attempts > 0 },
    ];

    function checkAchievements() {
        let newUnlocks = 0;
        ACHIEVEMENTS.forEach((a) => {
            if (!state.achievements.includes(a.id) && a.check()) {
                state.achievements.push(a.id);
                newUnlocks++;
            }
        });
        if (newUnlocks > 0) {
            saveState();
            showMascot("🏆 New achievement unlocked!", 3000);
        }
    }

    /* ── Scoreboard ────────────────────────────────────────── */
    const ZONE_META = {
        linguistic:    { icon: "📖", name: "Word Garden", color: "#EF4444" },
        logical:       { icon: "🔢", name: "Number Pond", color: "#3B82F6" },
        spatial:       { icon: "🎨", name: "Shape Forest", color: "#8B5CF6" },
        musical:       { icon: "🎵", name: "Music Meadow", color: "#EC4899" },
        kinesthetic:   { icon: "🤸", name: "Movement Mountain", color: "#F59E0B" },
        interpersonal: { icon: "🤝", name: "Friendship Field", color: "#10B981" },
        intrapersonal: { icon: "💭", name: "Reflection River", color: "#6366F1" },
        naturalistic:  { icon: "🌿", name: "Nature Trail", color: "#059669" },
        colorMixing:   { icon: "🧪", name: "Color Lab", color: "#D946EF" },
        shapeArtist:   { icon: "✏️", name: "Shape Studio", color: "#F97316" },
        patternMaker:  { icon: "🔲", name: "Pattern Party", color: "#0EA5E9" },
        colorByNumber: { icon: "🖌️", name: "Paint by Numbers", color: "#E11D48" },
        rainbowPainter:{ icon: "🌈", name: "Rainbow Paint", color: "#7C3AED" },
        colorMatch:    { icon: "👁️", name: "Color Spotter", color: "#0D9488" },
        wordBuilder:   { icon: "🔤", name: "Word Builder", color: "#DC2626" },
        rhymeTime:     { icon: "🎤", name: "Rhyme Time", color: "#9333EA" },
        pictureWords:  { icon: "📸", name: "Picture Words", color: "#2563EB" },
        opposites:     { icon: "↔️", name: "Opposite Land", color: "#EA580C" },
        counting:      { icon: "🌻", name: "Counting Garden", color: "#16A34A" },
        additionFun:   { icon: "➕", name: "Addition Tree", color: "#0891B2" },
        numberOrder:   { icon: "📏", name: "Number Path", color: "#7C3AED" },
        numberBonds:   { icon: "🤝", name: "Number Buddies", color: "#DB2777" },
        subtraction:   { icon: "➖", name: "Subtraction Sea", color: "#0369A1" },
        shapeCount:    { icon: "🔍", name: "Shape Finder", color: "#B45309" },
        letterMatch:   { icon: "🔡", name: "ABC Match", color: "#4F46E5" },
        missingLetters:{ icon: "✍️", name: "Letter Gaps", color: "#BE185D" },
        alphabetOrder: { icon: "🅰️", name: "ABC Trail", color: "#15803D" },
        letterSounds:  { icon: "🔊", name: "Sound Garden", color: "#9333EA" },
    };

    function openScoreboard() {
        // Summary
        const totalAcc = (() => {
            let att = 0, cor = 0;
            ZONE_NAMES.forEach((z) => { att += state.zoneStats[z].attempts; cor += state.zoneStats[z].correct; });
            return att > 0 ? Math.round((cor / att) * 100) : 0;
        })();

        const summary = $("#sb-summary");
        if (summary) {
            summary.innerHTML = `
                <div class="sb-stat-card"><span class="sb-stat-value purple">${state.totalPoints}</span><span class="sb-stat-label">Total Points</span></div>
                <div class="sb-stat-card"><span class="sb-stat-value orange">${state.totalStars}/84</span><span class="sb-stat-label">Stars Earned</span></div>
                <div class="sb-stat-card"><span class="sb-stat-value green">${totalAcc}%</span><span class="sb-stat-label">Accuracy</span></div>
                <div class="sb-stat-card"><span class="sb-stat-value pink">${state.bestStreak}</span><span class="sb-stat-label">Best Streak</span></div>
                <div class="sb-stat-card"><span class="sb-stat-value blue">${state.gamesPlayed}</span><span class="sb-stat-label">Games Played</span></div>
            `;
        }

        // Zone stats
        const zoneGrid = $("#sb-zone-grid");
        if (zoneGrid) {
            zoneGrid.innerHTML = "";
            ZONE_NAMES.forEach((z) => {
                const m = ZONE_META[z];
                const zs = state.zoneStats[z];
                const acc = zs.attempts > 0 ? Math.round((zs.correct / zs.attempts) * 100) : 0;
                const card = document.createElement("div");
                card.className = "sb-zone-card";
                card.style.borderLeftColor = m.color;
                card.innerHTML = `
                    <div class="sz-icon">${m.icon}</div>
                    <div class="sz-name">${m.name}</div>
                    <div class="sz-stats">
                        ⭐ <strong>${state.zones[z].stars}/3</strong><br>
                        🎯 <strong>${acc}%</strong> accuracy<br>
                        📊 <strong>${zs.correct}/${zs.attempts}</strong> correct<br>
                        🏆 <strong>${zs.bestScore}</strong> best score
                    </div>
                    <div class="sz-bar"><div class="sz-bar-fill" style="width:${acc}%;background:${m.color}"></div></div>
                `;
                zoneGrid.appendChild(card);
            });
        }

        // Achievements
        const achGrid = $("#achievements-grid");
        if (achGrid) {
            achGrid.innerHTML = "";
            ACHIEVEMENTS.forEach((a) => {
                const unlocked = state.achievements.includes(a.id);
                const card = document.createElement("div");
                card.className = "achievement-card " + (unlocked ? "unlocked" : "locked");
                card.innerHTML = `
                    <div class="ach-icon">${unlocked ? a.icon : "🔒"}</div>
                    <div class="ach-name">${a.name}</div>
                    <div class="ach-desc">${a.desc}</div>
                `;
                achGrid.appendChild(card);
            });
        }

        showScreen("scoreboard");
    }

    /* ── Reset Progress ────────────────────────────────────── */
    function showResetConfirm() {
        const overlay = document.createElement("div");
        overlay.className = "reset-overlay";
        overlay.innerHTML = `
            <div class="reset-dialog">
                <h3>⚠️ Reset All Progress?</h3>
                <p>This will erase all stars, points, achievements, and stats. This cannot be undone!</p>
                <div class="reset-btns">
                    <button class="btn-cancel" id="reset-cancel">Cancel</button>
                    <button class="btn-danger" id="reset-confirm">Reset</button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        overlay.querySelector("#reset-cancel").addEventListener("click", () => {
            playClick();
            overlay.remove();
        });
        overlay.querySelector("#reset-confirm").addEventListener("click", () => {
            playClick();
            localStorage.removeItem(SAVE_KEY);
            overlay.remove();
            window.location.reload();
        });
    }

    /* ── Celebration ───────────────────────────────────────── */
    function celebrate(zone, starsEarned) {
        const cel = $("#celebration");
        if (!cel) return;
        cel.classList.remove("hidden");
        playCelebration();

        const titles = ["Amazing! 🎉", "Wonderful! 🌟", "Super Star! ✨", "You Rock! 🚀", "Brilliant! 💎", "Fantastic! 🎊"];
        $("#celebration-title").textContent = pickRandom(titles);
        const msgs = [
            `Great job, ${state.playerName}!`,
            `You earned a star!`,
            `${state.playerName} is a genius!`,
            `Keep on shining, ${state.playerName}!`,
        ];
        $("#celebration-msg").textContent = pickRandom(msgs);

        let starStr = "";
        for (let i = 0; i < 3; i++) starStr += i < state.zones[zone].stars ? "⭐" : "☆";
        $("#celebration-stars").textContent = starStr;
        $("#game-stars").textContent = state.zones[zone].stars;

        // badge if zone completed
        const badgeEl = $("#celebration-badge");
        if (badgeEl) {
            if (state.zones[zone].stars >= 3) {
                const t = trophyData.find((td) => td.zone === zone);
                badgeEl.textContent = `🏅 ${t ? t.name : "Badge Earned!"}`;
                badgeEl.classList.remove("hidden");
            } else {
                badgeEl.classList.add("hidden");
            }
        }

        // confetti
        const confettiEl = $("#confetti-container");
        if (confettiEl) {
            confettiEl.innerHTML = "";
            const colours = ["#FF6B9D", "#C084FC", "#60A5FA", "#34D399", "#FBBF24", "#FB923C"];
            for (let i = 0; i < 60; i++) {
                const c = document.createElement("div");
                c.className = "confetti";
                c.style.left = Math.random() * 100 + "%";
                c.style.background = colours[Math.floor(Math.random() * colours.length)];
                c.style.animationDelay = Math.random() * 1.5 + "s";
                c.style.width = (6 + Math.random() * 8) + "px";
                c.style.height = (6 + Math.random() * 8) + "px";
                confettiEl.appendChild(c);
            }
        }

        // particles burst
        spawnParticles(window.innerWidth / 2, window.innerHeight / 2, 40);
    }

    if ($("#btn-continue")) {
        $("#btn-continue").addEventListener("click", () => {
            playClick();
            $("#celebration").classList.add("hidden");
            const zone = state.currentZone;
            if (state.zones[zone].stars >= 3) {
                openMap();
            } else {
                startMiniGame(zone);
            }
        });
    }

    /* ── Earn Stars helper ─────────────────────────────────── */
    function earnStar(zone, count) {
        const z = state.zones[zone];
        const before = z.stars;
        z.stars = Math.min(3, z.stars + (count || 1));
        const earned = z.stars - before;
        if (earned > 0) {
            updateTotalStars();
            saveState();
            celebrate(zone, earned);
        }
    }

    /* ================================================================
       MINI-GAME DISPATCHER
       ================================================================ */
    function startMiniGame(zone) {
        const area = $("#game-area");
        area.innerHTML = "";
        currentHintCallback = null;
        switch (zone) {
            case "linguistic":    gameLinguistic(area); break;
            case "logical":       gameLogical(area); break;
            case "spatial":       gameSpatial(area); break;
            case "musical":       gameMusical(area); break;
            case "kinesthetic":   gameKinesthetic(area); break;
            case "interpersonal": gameInterpersonal(area); break;
            case "intrapersonal": gameIntrapersonal(area); break;
            case "naturalistic":  gameNaturalistic(area); break;
            case "colorMixing":   gameColorMixing(area); break;
            case "shapeArtist":   gameShapeArtist(area); break;
            case "patternMaker":  gamePatternMaker(area); break;
            case "colorByNumber": gameColorByNumber(area); break;
            case "rainbowPainter":gameRainbowPainter(area); break;
            case "colorMatch":    gameColorMatch(area); break;
            case "wordBuilder":   gameWordBuilder(area); break;
            case "rhymeTime":     gameRhymeTime(area); break;
            case "pictureWords":  gamePictureWords(area); break;
            case "opposites":     gameOpposites(area); break;
            case "counting":      gameCounting(area); break;
            case "additionFun":   gameAdditionFun(area); break;
            case "numberOrder":   gameNumberOrder(area); break;
            case "numberBonds":   gameNumberBonds(area); break;
            case "subtraction":   gameSubtraction(area); break;
            case "shapeCount":    gameShapeCount(area); break;
            case "letterMatch":   gameLetterMatch(area); break;
            case "missingLetters":gameMissingLetters(area); break;
            case "alphabetOrder": gameAlphabetOrder(area); break;
            case "letterSounds":  gameLetterSounds(area); break;
        }
    }

    /* ================================================================
       1. LINGUISTIC – Letter Match (expanded pool + difficulty)
       ================================================================ */
    function gameLinguistic(area) {
        const diff = getDifficulty("linguistic");
        const allItems = [
            { word: "Apple",    letter: "A", emoji: "🍎" },
            { word: "Ball",     letter: "B", emoji: "⚽" },
            { word: "Cat",      letter: "C", emoji: "🐱" },
            { word: "Dog",      letter: "D", emoji: "🐕" },
            { word: "Elephant", letter: "E", emoji: "🐘" },
            { word: "Fish",     letter: "F", emoji: "🐟" },
            { word: "Giraffe",  letter: "G", emoji: "🦒" },
            { word: "Hat",      letter: "H", emoji: "🎩" },
            { word: "Ice cream",letter: "I", emoji: "🍦" },
            { word: "Juice",    letter: "J", emoji: "🧃" },
            { word: "Kite",     letter: "K", emoji: "🪁" },
            { word: "Lion",     letter: "L", emoji: "🦁" },
            { word: "Moon",     letter: "M", emoji: "🌙" },
            { word: "Nest",     letter: "N", emoji: "🪺" },
            { word: "Orange",   letter: "O", emoji: "🍊" },
            { word: "Penguin",  letter: "P", emoji: "🐧" },
            { word: "Queen",    letter: "Q", emoji: "👑" },
            { word: "Rainbow",  letter: "R", emoji: "🌈" },
            { word: "Sun",      letter: "S", emoji: "☀️" },
            { word: "Tiger",    letter: "T", emoji: "🐯" },
            { word: "Umbrella", letter: "U", emoji: "☂️" },
            { word: "Violin",   letter: "V", emoji: "🎻" },
            { word: "Whale",    letter: "W", emoji: "🐋" },
        ];

        const numRounds = diff === "hard" ? 7 : diff === "medium" ? 6 : 5;
        const numOptions = diff === "hard" ? 6 : 4;
        const rounds = shuffle(allItems).slice(0, numRounds);
        let idx = 0, score = 0;

        function makeOptions(correct) {
            const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
            const others = shuffle(letters.filter((l) => l !== correct)).slice(0, numOptions - 1);
            return shuffle([correct, ...others]);
        }

        function showRound() {
            const r = rounds[idx];
            const opts = makeOptions(r.letter);
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx / rounds.length) * 100}%"></div></div>
                ${state.streak >= 3 ? `<div class="streak-display on-fire">🔥 Streak: ${state.streak}</div>` : state.streak >= 2 ? `<div class="streak-display">⚡ Streak: ${state.streak}</div>` : ""}
                <p class="mg-prompt">What letter does <strong>${sanitize(r.word)}</strong> start with?</p>
                <div class="mg-big-display">${r.emoji}</div>
                <div class="mg-options" id="ling-options"></div>
                <div class="mg-feedback" id="ling-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#ling-options");
            opts.forEach((letter) => {
                const btn = document.createElement("button");
                btn.className = "mg-option-btn";
                btn.textContent = letter;
                btn.addEventListener("click", () => handleAnswer(btn, letter, r.letter));
                optsEl.appendChild(btn);
            });

            currentHintCallback = () => {
                const correct = area.querySelector(`.mg-option-btn:not(.correct):not(.wrong)`);
                if (!correct) return;
                optsEl.querySelectorAll(".mg-option-btn").forEach((b) => {
                    if (b.textContent === r.letter) b.classList.add("hint-glow");
                });
                showMascot(`The answer starts with "${r.letter}"!`, 3000);
            };
        }

        function handleAnswer(btn, chosen, correct) {
            const fb = area.querySelector("#ling-fb");
            area.querySelectorAll(".mg-option-btn").forEach((b) => (b.disabled = true));
            const isCorrect = chosen === correct;
            recordAnswer("linguistic", isCorrect);
            if (isCorrect) {
                btn.classList.add("correct");
                fb.textContent = pickRandom(["✅ Correct!", "✅ Great job!", "✅ You got it!", "✅ Brilliant!"]);
                fb.className = "mg-feedback good";
                score++;
                addStreak();
                addPoints("linguistic", true);
                playCorrect();
                owlReactCorrect();
                const rect = btn.getBoundingClientRect();
                spawnParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 15, ["#34D399", "#6EE7B7", "#A7F3D0"]);
            } else {
                btn.classList.add("wrong");
                area.querySelectorAll(".mg-option-btn").forEach((b) => {
                    if (b.textContent === correct) b.classList.add("correct");
                });
                fb.textContent = `❌ The answer is ${correct}!`;
                fb.className = "mg-feedback bad";
                resetStreak();
                playWrong();
                owlReactWrong();
            }
            setTimeout(() => {
                idx++;
                if (idx < rounds.length) showRound();
                else finishLinguistic();
            }, 1200);
        }

        function finishLinguistic() {
            finishGame("linguistic", score, rounds.length);
            const threshold = diff === "hard" ? 6 : diff === "medium" ? 5 : 4;
            if (score >= threshold) earnStar("linguistic");
            else {
                area.innerHTML = `
                    <div class="mg-big-display">📖</div>
                    <p class="mg-prompt">You got ${score}/${rounds.length}. Need ${threshold} for a star!</p>
                    <button class="mg-next-btn" id="retry-ling">Try Again 🔄</button>
                `;
                area.querySelector("#retry-ling").addEventListener("click", () => { playClick(); gameLinguistic(area); });
            }
        }

        showRound();
    }

    /* ================================================================
       2. LOGICAL-MATHEMATICAL – Pattern Recognition (expanded)
       ================================================================ */
    function gameLogical(area) {
        const diff = getDifficulty("logical");
        const easyPatterns = [
            { seq: ["1", "2", "3", "4"], answer: "5", options: ["5", "6", "3", "8"] },
            { seq: ["🔴", "🔵", "🔴", "🔵"], answer: "🔴", options: ["🔴", "🔵", "🟢", "🟡"] },
            { seq: ["🍎", "🍌", "🍎", "🍌"], answer: "🍎", options: ["🍎", "🍌", "🍇", "🍊"] },
            { seq: ["▲", "■", "▲", "■"], answer: "▲", options: ["▲", "■", "●", "◆"] },
            { seq: ["🐶", "🐱", "🐶", "🐱"], answer: "🐶", options: ["🐶", "🐱", "🐰", "🐸"] },
            { seq: ["⭐", "🌙", "⭐", "🌙"], answer: "⭐", options: ["⭐", "🌙", "☀️", "🌍"] },
        ];
        const mediumPatterns = [
            { seq: ["2", "4", "6", "8"], answer: "10", options: ["9", "10", "12", "7"] },
            { seq: ["⭐", "⭐", "🌙", "⭐", "⭐"], answer: "🌙", options: ["⭐", "🌙", "☀️", "🌍"] },
            { seq: ["1", "1", "2", "2", "3"], answer: "3", options: ["1", "2", "3", "4"] },
            { seq: ["5", "4", "3", "2"], answer: "1", options: ["0", "1", "3", "6"] },
            { seq: ["🟢", "🟢", "🔴", "🟢", "🟢"], answer: "🔴", options: ["🟢", "🔴", "🔵", "🟡"] },
            { seq: ["A", "B", "C", "D"], answer: "E", options: ["E", "F", "A", "Z"] },
        ];
        const hardPatterns = [
            { seq: ["10", "20", "30"], answer: "40", options: ["35", "40", "50", "25"] },
            { seq: ["1", "2", "4", "8"], answer: "16", options: ["10", "12", "16", "20"] },
            { seq: ["🔴", "🔵", "🟢", "🔴", "🔵"], answer: "🟢", options: ["🔴", "🔵", "🟢", "🟡"] },
            { seq: ["3", "6", "9", "12"], answer: "15", options: ["13", "14", "15", "18"] },
            { seq: ["🌕", "🌖", "🌗", "🌘"], answer: "🌑", options: ["🌕", "🌑", "🌓", "☀️"] },
            { seq: ["2", "3", "5", "8"], answer: "12", options: ["10", "11", "12", "13"] },
        ];

        let pool;
        if (diff === "hard") pool = [...easyPatterns, ...mediumPatterns, ...hardPatterns];
        else if (diff === "medium") pool = [...easyPatterns, ...mediumPatterns];
        else pool = easyPatterns;

        const numRounds = diff === "hard" ? 7 : diff === "medium" ? 6 : 5;
        const rounds = shuffle(pool).slice(0, numRounds);
        let idx = 0, score = 0;

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx / rounds.length) * 100}%"></div></div>
                ${state.streak >= 3 ? `<div class="streak-display on-fire">🔥 Streak: ${state.streak}</div>` : state.streak >= 2 ? `<div class="streak-display">⚡ Streak: ${state.streak}</div>` : ""}
                <p class="mg-prompt">What comes next in the pattern?</p>
                <div class="mg-big-display">${r.seq.join("  ")}  <span style="color:#C084FC;">?</span></div>
                <div class="mg-options" id="log-options"></div>
                <div class="mg-feedback" id="log-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#log-options");
            shuffle(r.options).forEach((opt) => {
                const btn = document.createElement("button");
                btn.className = "mg-option-btn";
                btn.textContent = opt;
                btn.addEventListener("click", () => handleAnswer(btn, opt, r.answer));
                optsEl.appendChild(btn);
            });

            currentHintCallback = () => {
                optsEl.querySelectorAll(".mg-option-btn").forEach((b) => {
                    if (b.textContent === r.answer) b.classList.add("hint-glow");
                });
                showMascot(`Look at the pattern carefully...`, 3000);
            };
        }

        function handleAnswer(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach((b) => (b.disabled = true));
            const fb = area.querySelector("#log-fb");
            const isCorrect = chosen === correct;
            recordAnswer("logical", isCorrect);
            if (isCorrect) {
                btn.classList.add("correct");
                fb.textContent = pickRandom(["✅ That's right!", "✅ Perfect!", "✅ Smart thinking!"]);
                fb.className = "mg-feedback good";
                score++;
                addStreak();
                addPoints("logical", true);
                playCorrect();
                owlReactCorrect();
                const rect = btn.getBoundingClientRect();
                spawnParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 15, ["#60A5FA", "#93C5FD"]);
            } else {
                btn.classList.add("wrong");
                area.querySelectorAll(".mg-option-btn").forEach((b) => {
                    if (b.textContent === correct) b.classList.add("correct");
                });
                fb.textContent = `❌ It was ${correct}!`;
                fb.className = "mg-feedback bad";
                resetStreak();
                playWrong();
                owlReactWrong();
            }
            setTimeout(() => {
                idx++;
                if (idx < rounds.length) showRound();
                else finishLogical();
            }, 1200);
        }

        function finishLogical() {
            finishGame("logical", score, rounds.length);
            const threshold = diff === "hard" ? 6 : diff === "medium" ? 5 : 4;
            if (score >= threshold) earnStar("logical");
            else {
                area.innerHTML = `
                    <div class="mg-big-display">🔢</div>
                    <p class="mg-prompt">You got ${score}/${rounds.length}. Need ${threshold} for a star!</p>
                    <button class="mg-next-btn" id="retry-log">Try Again 🔄</button>
                `;
                area.querySelector("#retry-log").addEventListener("click", () => { playClick(); gameLogical(area); });
            }
        }

        showRound();
    }

    /* ================================================================
       3. SPATIAL – Memory Match (difficulty-scaled)
       ================================================================ */
    function gameSpatial(area) {
        const diff = getDifficulty("spatial");
        const shapes = ["🔴", "🔵", "🟢", "🟡", "⭐", "🔶", "💜", "🟠", "💎", "🌈"];
        const numPairs = diff === "hard" ? 8 : diff === "medium" ? 7 : 6;
        const cols = diff === "hard" ? 4 : 4;
        const moveLimit = diff === "hard" ? 16 : diff === "medium" ? 18 : 20;

        const pairs = shuffle(shapes).slice(0, numPairs);
        let cards = shuffle([...pairs, ...pairs]);
        let flipped = [], matched = 0, moves = 0, locked = false;

        function render() {
            area.innerHTML = `
                <p class="mg-prompt">Find all the matching pairs!</p>
                <p class="mg-sub-prompt">Moves: <span id="sp-moves">0</span> / ${moveLimit} for a star</p>
                <div class="shape-match-grid" id="sp-grid"></div>
            `;
            const grid = area.querySelector("#sp-grid");
            grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
            cards.forEach((symbol, i) => {
                const card = document.createElement("div");
                card.className = "shape-card";
                card.dataset.index = i;
                card.innerHTML = `<span class="card-back">❓</span><span class="card-front">${symbol}</span>`;
                card.addEventListener("click", () => flipCard(card, i));
                grid.appendChild(card);
            });

            // Brief preview
            setTimeout(() => {
                area.querySelectorAll(".shape-card").forEach((c) => c.classList.add("flipped"));
                setTimeout(() => {
                    area.querySelectorAll(".shape-card").forEach((c) => c.classList.remove("flipped"));
                }, diff === "easy" ? 2000 : diff === "medium" ? 1500 : 1000);
            }, 300);

            currentHintCallback = () => {
                // reveal unmatched pair briefly
                const unmatched = [...area.querySelectorAll(".shape-card:not(.matched):not(.flipped)")];
                if (unmatched.length >= 2) {
                    unmatched[0].classList.add("flipped");
                    unmatched[1].classList.add("flipped");
                    setTimeout(() => {
                        unmatched[0].classList.remove("flipped");
                        unmatched[1].classList.remove("flipped");
                    }, 1000);
                    showMascot("Take a quick peek! 👀", 2000);
                }
            };
        }

        function flipCard(card, i) {
            if (locked || card.classList.contains("flipped") || card.classList.contains("matched")) return;
            card.classList.add("flipped");
            playClick();
            flipped.push({ card, index: i, symbol: cards[i] });

            if (flipped.length === 2) {
                locked = true;
                moves++;
                if (area.querySelector("#sp-moves")) area.querySelector("#sp-moves").textContent = moves;
                const [a, b] = flipped;
                if (a.symbol === b.symbol) {
                    a.card.classList.add("matched");
                    b.card.classList.add("matched");
                    matched += 2;
                    playCorrect();
                    addStreak();
                    recordAnswer("spatial", true);
                    addPoints("spatial", true);
                    const rect = a.card.getBoundingClientRect();
                    spawnParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 10, ["#C084FC", "#A78BFA"]);
                    flipped = [];
                    locked = false;
                    if (matched === cards.length) finishSpatial();
                } else {
                    playWrong();
                    resetStreak();
                    recordAnswer("spatial", false);
                    setTimeout(() => {
                        a.card.classList.remove("flipped");
                        b.card.classList.remove("flipped");
                        flipped = [];
                        locked = false;
                    }, 800);
                }
            }
        }

        function finishSpatial() {
            setTimeout(() => {
                finishGame("spatial", numPairs, moves);
                if (moves <= moveLimit) earnStar("spatial");
                else {
                    area.innerHTML = `
                        <div class="mg-big-display">🎨</div>
                        <p class="mg-prompt">Done in ${moves} moves! Need ≤${moveLimit} for a star!</p>
                        <button class="mg-next-btn" id="retry-sp">Try Again 🔄</button>
                    `;
                    area.querySelector("#retry-sp").addEventListener("click", () => { playClick(); gameSpatial(area); });
                }
            }, 500);
        }

        render();
    }

    /* ================================================================
       4. MUSICAL – Repeat the Melody (difficulty-scaled)
       ================================================================ */
    function gameMusical(area) {
        const diff = getDifficulty("musical");
        const notes = ["C", "D", "E", "F", "G"];
        const targetLevel = diff === "hard" ? 5 : diff === "medium" ? 4 : 3;
        let sequence = [], playerSeq = [], level = 1, listening = false;

        function render() {
            area.innerHTML = `
                <p class="mg-prompt">🎶 Listen, then repeat the melody!</p>
                <p class="mg-sub-prompt">Level: <span id="mu-level">1</span> / ${targetLevel}</p>
                <div class="piano-keys" id="mu-keys"></div>
                <div class="mg-feedback" id="mu-fb"></div>
                <button class="mg-next-btn" id="mu-play" style="margin-bottom:15px;">▶️ Play Melody</button>
            `;
            const keysEl = area.querySelector("#mu-keys");
            notes.forEach((n) => {
                const key = document.createElement("div");
                key.className = `piano-key key-${n}`;
                key.dataset.note = n;
                key.textContent = n;
                key.addEventListener("click", () => playerPress(n, key));
                keysEl.appendChild(key);
            });
            area.querySelector("#mu-play").addEventListener("click", () => {
                playClick();
                startLevel();
            });

            currentHintCallback = () => {
                if (sequence.length > 0) {
                    const nextNote = sequence[playerSeq.length] || sequence[0];
                    showMascot(`Next note is: ${nextNote}! 🎵`, 3000);
                }
            };
        }

        function startLevel() {
            area.querySelector("#mu-level").textContent = level;
            area.querySelector("#mu-fb").textContent = "🎧 Listen carefully...";
            area.querySelector("#mu-fb").className = "mg-feedback";
            sequence.push(pickRandom(notes));
            playerSeq = [];
            listening = false;
            markQuestionStart();

            sequence.forEach((n, i) => {
                setTimeout(() => {
                    const key = area.querySelector(`.key-${n}`);
                    if (key) {
                        key.classList.add("active");
                        playTone(NOTE_FREQS[n], 0.35);
                        setTimeout(() => key.classList.remove("active"), 300);
                    }
                }, i * 500);
            });
            setTimeout(() => {
                listening = true;
                area.querySelector("#mu-fb").textContent = "🎹 Your turn! Tap the notes!";
            }, sequence.length * 500 + 200);
        }

        function playerPress(note, keyEl) {
            if (!listening) return;
            keyEl.classList.add("active");
            playTone(NOTE_FREQS[note], 0.25);
            setTimeout(() => keyEl.classList.remove("active"), 200);

            playerSeq.push(note);
            const i = playerSeq.length - 1;
            if (playerSeq[i] !== sequence[i]) {
                listening = false;
                playWrong();
                resetStreak();
                recordAnswer("musical", false);
                area.querySelector("#mu-fb").textContent = "❌ Oops! Let's try this level again.";
                area.querySelector("#mu-fb").className = "mg-feedback bad";
                sequence = sequence.slice(0, level - 1);
                setTimeout(() => {
                    area.querySelector("#mu-fb").textContent = "Press ▶️ Play Melody to try again!";
                    area.querySelector("#mu-fb").className = "mg-feedback";
                }, 1500);
                return;
            }
            if (playerSeq.length === sequence.length) {
                listening = false;
                playCorrect();
                addStreak();
                recordAnswer("musical", true);
                addPoints("musical", true);
                area.querySelector("#mu-fb").textContent = "✅ Perfect!";
                area.querySelector("#mu-fb").className = "mg-feedback good";
                level++;
                if (level > targetLevel) {
                    finishGame("musical", targetLevel, targetLevel);
                    setTimeout(() => earnStar("musical"), 800);
                } else {
                    setTimeout(() => {
                        area.querySelector("#mu-fb").textContent = "Get ready for the next level...";
                        area.querySelector("#mu-fb").className = "mg-feedback";
                        setTimeout(() => startLevel(), 800);
                    }, 1000);
                }
            }
        }

        render();
    }

    /* ================================================================
       5. BODILY-KINESTHETIC – Tap the Pattern (difficulty-scaled)
       ================================================================ */
    function gameKinesthetic(area) {
        const diff = getDifficulty("kinesthetic");
        const targetLevel = diff === "hard" ? 5 : diff === "medium" ? 4 : 3;
        let sequence = [], playerSeq = [], level = 1, listening = false;
        const emojis = ["🟡", "🔵", "🔴", "🟢", "🟣", "🟠", "⭐", "💎", "🌈"];

        function render() {
            area.innerHTML = `
                <p class="mg-prompt">🤸 Watch the pattern, then tap it!</p>
                <p class="mg-sub-prompt">Level: <span id="kin-level">1</span> / ${targetLevel}</p>
                <div class="tap-grid" id="kin-grid"></div>
                <div class="mg-feedback" id="kin-fb"></div>
                <button class="mg-next-btn" id="kin-go">▶️ Show Pattern</button>
            `;
            const grid = area.querySelector("#kin-grid");
            for (let i = 0; i < 9; i++) {
                const cell = document.createElement("div");
                cell.className = "tap-cell";
                cell.dataset.index = i;
                cell.textContent = emojis[i];
                cell.addEventListener("click", () => playerTap(i, cell));
                grid.appendChild(cell);
            }
            area.querySelector("#kin-go").addEventListener("click", () => {
                playClick();
                startLevel();
            });

            currentHintCallback = () => {
                if (sequence.length > 0) {
                    const nextIdx = sequence[playerSeq.length] || sequence[0];
                    showMascot(`Try the ${emojis[nextIdx]} cell! 👆`, 3000);
                }
            };
        }

        function startLevel() {
            area.querySelector("#kin-level").textContent = level;
            area.querySelector("#kin-fb").textContent = "👀 Watch carefully!";
            area.querySelector("#kin-fb").className = "mg-feedback";
            sequence.push(Math.floor(Math.random() * 9));
            playerSeq = [];
            listening = false;
            markQuestionStart();

            const speed = diff === "hard" ? 450 : 600;
            sequence.forEach((cellIdx, i) => {
                setTimeout(() => {
                    const cells = area.querySelectorAll(".tap-cell");
                    if (cells[cellIdx]) {
                        cells[cellIdx].classList.add("lit");
                        playTone(300 + cellIdx * 50, 0.2);
                        setTimeout(() => cells[cellIdx].classList.remove("lit"), speed - 200);
                    }
                }, i * speed);
            });

            setTimeout(() => {
                listening = true;
                area.querySelector("#kin-fb").textContent = "👆 Your turn! Tap the same cells!";
            }, sequence.length * speed + 300);
        }

        function playerTap(idx, cell) {
            if (!listening) return;
            playerSeq.push(idx);
            cell.classList.add("player-lit");
            playTone(300 + idx * 50, 0.15);
            setTimeout(() => cell.classList.remove("player-lit"), 200);

            const i = playerSeq.length - 1;
            if (playerSeq[i] !== sequence[i]) {
                listening = false;
                playWrong();
                resetStreak();
                recordAnswer("kinesthetic", false);
                cell.classList.add("error-lit");
                setTimeout(() => cell.classList.remove("error-lit"), 500);
                area.querySelector("#kin-fb").textContent = "❌ Oops! Try again!";
                area.querySelector("#kin-fb").className = "mg-feedback bad";
                sequence = sequence.slice(0, level - 1);
                setTimeout(() => {
                    area.querySelector("#kin-fb").textContent = "Press ▶️ to retry!";
                    area.querySelector("#kin-fb").className = "mg-feedback";
                }, 1500);
                return;
            }

            if (playerSeq.length === sequence.length) {
                listening = false;
                playCorrect();
                addStreak();
                recordAnswer("kinesthetic", true);
                addPoints("kinesthetic", true);
                area.querySelector("#kin-fb").textContent = "✅ Awesome!";
                area.querySelector("#kin-fb").className = "mg-feedback good";
                level++;
                if (level > targetLevel) {
                    finishGame("kinesthetic", targetLevel, targetLevel);
                    setTimeout(() => earnStar("kinesthetic"), 800);
                } else {
                    setTimeout(() => startLevel(), 1200);
                }
            }
        }

        render();
    }

    /* ================================================================
       6. INTERPERSONAL – Emotion Recognition (expanded pool)
       ================================================================ */
    function gameInterpersonal(area) {
        const diff = getDifficulty("interpersonal");
        const allScenarios = [
            { scene: "Your friend fell down and scraped their knee.", emoji: "😢", q: "How does your friend feel?", answer: "Sad", options: ["Happy", "Sad", "Angry", "Excited"] },
            { scene: "It's your friend's birthday and they got a present!", emoji: "🎁", q: "How does your friend feel?", answer: "Happy", options: ["Happy", "Sad", "Scared", "Angry"] },
            { scene: "Someone took your friend's toy without asking.", emoji: "😠", q: "How does your friend feel?", answer: "Angry", options: ["Happy", "Angry", "Sleepy", "Silly"] },
            { scene: "Your friend is going to the dentist for the first time.", emoji: "😰", q: "How does your friend feel?", answer: "Scared", options: ["Excited", "Happy", "Scared", "Proud"] },
            { scene: "Your friend learned to ride a bike all by themselves!", emoji: "🚲", q: "How does your friend feel?", answer: "Proud", options: ["Sad", "Proud", "Angry", "Bored"] },
            { scene: "Your friend's best friend moved to a new city.", emoji: "👋", q: "How does your friend feel?", answer: "Sad", options: ["Excited", "Sad", "Angry", "Silly"] },
            { scene: "Your friend is going to an amusement park tomorrow!", emoji: "🎢", q: "How does your friend feel?", answer: "Excited", options: ["Scared", "Sad", "Excited", "Bored"] },
            { scene: "Your friend shared their lunch with someone who had none.", emoji: "🥪", q: "How does the person who received lunch feel?", answer: "Grateful", options: ["Angry", "Grateful", "Scared", "Bored"] },
            { scene: "Your friend drew a beautiful picture and the teacher put it on the wall!", emoji: "🖼️", q: "How does your friend feel?", answer: "Proud", options: ["Scared", "Proud", "Angry", "Tired"] },
            { scene: "Your friend's pet goldfish is not feeling well.", emoji: "🐠", q: "How does your friend feel?", answer: "Worried", options: ["Happy", "Excited", "Worried", "Angry"] },
            { scene: "It's raining and your friend can't go to the playground.", emoji: "🌧️", q: "How does your friend feel?", answer: "Disappointed", options: ["Happy", "Disappointed", "Angry", "Proud"] },
            { scene: "Your friend made a new friend at school today!", emoji: "🤗", q: "How does your friend feel?", answer: "Happy", options: ["Happy", "Scared", "Sad", "Angry"] },
        ];

        const numRounds = diff === "hard" ? 7 : diff === "medium" ? 6 : 5;
        const rounds = shuffle(allScenarios).slice(0, numRounds);
        let idx = 0, score = 0;

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx / rounds.length) * 100}%"></div></div>
                <div class="scenario-card">
                    <div class="scenario-emoji">${r.emoji}</div>
                    <p class="scenario-text">${sanitize(r.scene)}</p>
                </div>
                <p class="mg-prompt">${sanitize(r.q)}</p>
                <div class="mg-options" id="inter-opts"></div>
                <div class="mg-feedback" id="inter-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#inter-opts");
            shuffle(r.options).forEach((opt) => {
                const btn = document.createElement("button");
                btn.className = "mg-option-btn";
                btn.textContent = opt;
                btn.addEventListener("click", () => handleAnswer(btn, opt, r.answer));
                optsEl.appendChild(btn);
            });

            currentHintCallback = () => {
                optsEl.querySelectorAll(".mg-option-btn").forEach((b) => {
                    if (b.textContent === r.answer) b.classList.add("hint-glow");
                });
                showMascot("Think about how YOU would feel! 💭", 3000);
            };
        }

        function handleAnswer(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach((b) => (b.disabled = true));
            const fb = area.querySelector("#inter-fb");
            const isCorrect = chosen === correct;
            recordAnswer("interpersonal", isCorrect);
            if (isCorrect) {
                btn.classList.add("correct");
                fb.textContent = pickRandom(["✅ You understand feelings so well!", "✅ Great empathy!", "✅ You're a good friend!"]);
                fb.className = "mg-feedback good";
                score++;
                addStreak();
                addPoints("interpersonal", true);
                playCorrect();
                owlReactCorrect();
                const rect = btn.getBoundingClientRect();
                spawnParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 12, ["#2DD4BF", "#5EEAD4"]);
            } else {
                btn.classList.add("wrong");
                area.querySelectorAll(".mg-option-btn").forEach((b) => {
                    if (b.textContent === correct) b.classList.add("correct");
                });
                fb.textContent = `The answer is ${correct}.`;
                fb.className = "mg-feedback bad";
                resetStreak();
                playWrong();
                owlReactWrong();
            }
            setTimeout(() => {
                idx++;
                if (idx < rounds.length) showRound();
                else finishInterpersonal();
            }, 1400);
        }

        function finishInterpersonal() {
            finishGame("interpersonal", score, rounds.length);
            const threshold = diff === "hard" ? 6 : diff === "medium" ? 5 : 4;
            if (score >= threshold) earnStar("interpersonal");
            else {
                area.innerHTML = `
                    <div class="mg-big-display">🤝</div>
                    <p class="mg-prompt">You got ${score}/${rounds.length}. Need ${threshold} for a star!</p>
                    <button class="mg-next-btn" id="retry-inter">Try Again 🔄</button>
                `;
                area.querySelector("#retry-inter").addEventListener("click", () => { playClick(); gameInterpersonal(area); });
            }
        }

        showRound();
    }

    /* ================================================================
       7. INTRAPERSONAL – My Feelings Journal (expanded)
       ================================================================ */
    function gameIntrapersonal(area) {
        const prompts = [
            "What makes you smile the most?",
            "What are you really good at?",
            "What do you want to learn next?",
            "When do you feel brave?",
            "What is something kind you did today?",
            "What is your favourite thing about yourself?",
            "When do you feel calm and peaceful?",
            "What makes you feel proud?",
            "What is your favourite way to play?",
            "Who makes you feel loved?",
            "What are you thankful for today?",
            "What is something that makes you unique?",
        ];

        let selectedMood = null;
        const reflectPrompt = pickRandom(prompts);

        area.innerHTML = `
            <p class="mg-prompt">How are you feeling right now?</p>
            <div class="mood-grid" id="mood-grid"></div>
            <div class="reflect-card" id="reflect-section" style="display:none">
                <p class="reflect-prompt" id="reflect-q"></p>
                <textarea class="journal-textarea" id="journal-text" placeholder="Draw with words..." rows="4" maxlength="200"></textarea>
                <button class="mg-next-btn mt-20" id="journal-save">Save My Thoughts 💾</button>
            </div>
            <div class="mg-feedback" id="intra-fb"></div>
        `;

        const moods = [
            { emoji: "😊", label: "Happy" },
            { emoji: "😢", label: "Sad" },
            { emoji: "😠", label: "Angry" },
            { emoji: "😨", label: "Scared" },
            { emoji: "😴", label: "Tired" },
            { emoji: "🤩", label: "Excited" },
            { emoji: "😌", label: "Calm" },
            { emoji: "🤔", label: "Thinking" },
        ];

        const moodGrid = area.querySelector("#mood-grid");
        moods.forEach((m) => {
            const btn = document.createElement("button");
            btn.className = "mood-btn";
            btn.innerHTML = `${m.emoji}<span class="mood-label">${m.label}</span>`;
            btn.title = m.label;
            btn.addEventListener("click", () => {
                playClick();
                moodGrid.querySelectorAll(".mood-btn").forEach((b) => b.classList.remove("selected"));
                btn.classList.add("selected");
                selectedMood = m.label;
                const sec = area.querySelector("#reflect-section");
                sec.style.display = "block";
                area.querySelector("#reflect-q").textContent = reflectPrompt;
                showMascot(`Feeling ${m.label}? That's totally okay! 💜`, 3000);
            });
            moodGrid.appendChild(btn);
        });

        currentHintCallback = () => {
            showMascot("There's no wrong answer! Just be yourself! 🌟", 3000);
        };

        area.querySelector("#journal-save").addEventListener("click", () => {
            if (!selectedMood) return;
            playClick();
            const fb = area.querySelector("#intra-fb");
            fb.textContent = `You feel ${selectedMood}! Thank you for sharing. 💜`;
            fb.className = "mg-feedback good";
            recordAnswer("intrapersonal", true);
            addPoints("intrapersonal", true);
            finishGame("intrapersonal", 1, 1);
            spawnParticles(window.innerWidth / 2, window.innerHeight / 2, 20, ["#C084FC", "#FBBF24", "#FB923C"]);
            setTimeout(() => earnStar("intrapersonal"), 1000);
        });
    }

    /* ================================================================
       8. NATURALISTIC – Sort the Nature (expanded + difficulty)
       ================================================================ */
    function gameNaturalistic(area) {
        const diff = getDifficulty("naturalistic");
        const easyCategories = [
            { bins: [{ label: "🌊 Water", items: ["🐟", "🐳", "🦈", "🐙"] }, { label: "🌴 Land", items: ["🐶", "🐱", "🦁", "🐘"] }] },
            { bins: [{ label: "🌸 Flowers", items: ["🌷", "🌻", "🌹", "🌺"] }, { label: "🌳 Trees", items: ["🎄", "🌲", "🌴", "🎋"] }] },
        ];
        const mediumCategories = [
            { bins: [{ label: "🦅 Birds", items: ["🐦", "🦜", "🦆", "🐧"] }, { label: "🐛 Insects", items: ["🦋", "🐝", "🐞", "🐜"] }] },
            { bins: [{ label: "🍎 Fruits", items: ["🍎", "🍌", "🍊", "🍇"] }, { label: "🥕 Vegetables", items: ["🥕", "🥦", "🌽", "🍅"] }] },
        ];
        const hardCategories = [
            { bins: [{ label: "🌞 Day Animals", items: ["🦁", "🐒", "🦅", "🐝"] }, { label: "🌙 Night Animals", items: ["🦉", "🦇", "🐺", "🦔"] }] },
            { bins: [{ label: "❄️ Cold Places", items: ["🐧", "🐻‍❄️", "🦭", "🐺"] }, { label: "🌴 Warm Places", items: ["🦜", "🐒", "🦎", "🐘"] }] },
        ];

        let pool;
        if (diff === "hard") pool = [...easyCategories, ...mediumCategories, ...hardCategories];
        else if (diff === "medium") pool = [...easyCategories, ...mediumCategories];
        else pool = easyCategories;

        const round = pickRandom(pool);
        const binData = round.bins;
        const answerMap = {};
        binData.forEach((bin, binIdx) => {
            bin.items.forEach((item) => (answerMap[item] = binIdx));
        });
        const allItems = shuffle([...binData[0].items, ...binData[1].items]);
        let placed = 0;
        const total = allItems.length;

        area.innerHTML = `
            <p class="mg-prompt">Sort each item into the right group!</p>
            <div class="sort-bins" id="nat-bins">
                <div class="sort-bin" data-bin="0">
                    <div class="sort-bin-label">${binData[0].label}</div>
                    <div class="sort-bin-items" id="bin-items-0"></div>
                    <div class="sort-bin-count">0/${binData[0].items.length}</div>
                </div>
                <div class="sort-bin" data-bin="1">
                    <div class="sort-bin-label">${binData[1].label}</div>
                    <div class="sort-bin-items" id="bin-items-1"></div>
                    <div class="sort-bin-count">0/${binData[1].items.length}</div>
                </div>
            </div>
            <div class="sort-items-tray" id="nat-tray"></div>
            <div class="mg-feedback" id="nat-fb"></div>
        `;

        const tray = area.querySelector("#nat-tray");
        const binCounts = [0, 0];

        allItems.forEach((item) => {
            const el = document.createElement("span");
            el.className = "sort-item";
            el.textContent = item;
            el.draggable = true;
            el.dataset.item = item;

            el.addEventListener("dragstart", (e) => {
                e.dataTransfer.setData("text/plain", item);
                el.classList.add("dragging");
            });
            el.addEventListener("dragend", () => el.classList.remove("dragging"));

            el.addEventListener("click", () => {
                playClick();
                tray.querySelectorAll(".sort-item").forEach((s) => s.classList.remove("selected-item"));
                el.classList.add("selected-item");
                tray.dataset.selected = item;
            });

            tray.appendChild(el);
        });

        area.querySelectorAll(".sort-bin").forEach((bin) => {
            bin.addEventListener("dragover", (e) => { e.preventDefault(); bin.classList.add("hover"); });
            bin.addEventListener("dragleave", () => bin.classList.remove("hover"));
            bin.addEventListener("drop", (e) => {
                e.preventDefault();
                bin.classList.remove("hover");
                const item = e.dataTransfer.getData("text/plain");
                handlePlace(item, parseInt(bin.dataset.bin));
            });
            bin.addEventListener("click", () => {
                const sel = tray.dataset.selected;
                if (sel) {
                    handlePlace(sel, parseInt(bin.dataset.bin));
                    tray.dataset.selected = "";
                }
            });
        });

        currentHintCallback = () => {
            const remaining = tray.querySelectorAll(".sort-item");
            if (remaining.length > 0) {
                const first = remaining[0];
                const item = first.dataset.item;
                const correctBin = answerMap[item];
                showMascot(`${item} belongs in ${binData[correctBin].label}!`, 3000);
                first.classList.add("hint-glow");
                setTimeout(() => first.classList.remove("hint-glow"), 2000);
            }
        };

        function handlePlace(item, binIdx) {
            const correct = answerMap[item] === binIdx;
            const fb = area.querySelector("#nat-fb");
            recordAnswer("naturalistic", correct);
            if (correct) {
                playCorrect();
                addStreak();
                addPoints("naturalistic", true);
                fb.textContent = pickRandom(["✅ Correct!", "✅ Great sorting!", "✅ You know nature well!"]);
                fb.className = "mg-feedback good";
                owlReactCorrect();
                const binItems = area.querySelector(`#bin-items-${binIdx}`);
                const span = document.createElement("span");
                span.textContent = item;
                span.style.fontSize = "1.8rem";
                span.style.padding = "3px";
                binItems.appendChild(span);
                const trayItem = tray.querySelector(`[data-item="${CSS.escape(item)}"]`);
                if (trayItem) trayItem.remove();
                binCounts[binIdx]++;
                const countEl = area.querySelectorAll(".sort-bin-count")[binIdx];
                if (countEl) countEl.textContent = `${binCounts[binIdx]}/${binData[binIdx].items.length}`;
                placed++;
                if (placed >= total) {
                    finishGame("naturalistic", total, total);
                    setTimeout(() => earnStar("naturalistic"), 600);
                }
            } else {
                playWrong();
                resetStreak();
                fb.textContent = "❌ Try another group!";
                fb.className = "mg-feedback bad";
                owlReactWrong();
                tray.querySelectorAll(".sort-item").forEach((s) => s.classList.remove("selected-item"));
            }
        }
    }

    /* ================================================================
       9. COLOR MIXING – Learn what colors mix to make
       ================================================================ */
    function gameColorMixing(area) {
        const diff = getDifficulty("colorMixing");
        const allItems = [
            { mix: "🔴 Red + 🔵 Blue", answer: "Purple", options: ["Purple", "Green", "Orange", "Brown"] },
            { mix: "🔴 Red + 🟡 Yellow", answer: "Orange", options: ["Orange", "Purple", "Green", "Pink"] },
            { mix: "🔵 Blue + 🟡 Yellow", answer: "Green", options: ["Green", "Purple", "Orange", "Brown"] },
            { mix: "🔴 Red + ⚪ White", answer: "Pink", options: ["Pink", "Purple", "Orange", "Gray"] },
            { mix: "⚫ Black + ⚪ White", answer: "Gray", options: ["Gray", "Brown", "Purple", "Silver"] },
            { mix: "🔵 Blue + ⚪ White", answer: "Light Blue", options: ["Light Blue", "Purple", "Green", "Gray"] },
            { mix: "🔴 Red + 🟢 Green", answer: "Brown", options: ["Brown", "Purple", "Orange", "Gray"] },
            { mix: "🟡 Yellow + ⚪ White", answer: "Light Yellow", options: ["Light Yellow", "Orange", "Green", "Cream"] },
        ];
        const numRounds = diff === "hard" ? 7 : diff === "medium" ? 6 : 5;
        const rounds = shuffle(allItems).slice(0, numRounds);
        let idx = 0, score = 0;

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                ${state.streak >= 3 ? `<div class="streak-display on-fire">🔥 Streak: ${state.streak}</div>` : state.streak >= 2 ? `<div class="streak-display">⚡ Streak: ${state.streak}</div>` : ""}
                <p class="mg-prompt">What color do you get when you mix:</p>
                <div class="mg-big-display" style="font-size:2.5rem">${r.mix}</div>
                <div class="mg-options" id="cm-opts"></div>
                <div class="mg-feedback" id="cm-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#cm-opts");
            shuffle(r.options).forEach(opt => {
                const btn = document.createElement("button");
                btn.className = "mg-option-btn";
                btn.textContent = opt;
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer));
                optsEl.appendChild(btn);
            });
            currentHintCallback = () => {
                optsEl.querySelectorAll(".mg-option-btn").forEach(b => { if (b.textContent === r.answer) b.classList.add("hint-glow"); });
                showMascot(pickRandom(mascotTips.colorMixing), 3000);
            };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#cm-fb");
            const isCorrect = chosen === correct;
            recordAnswer("colorMixing", isCorrect);
            if (isCorrect) {
                btn.classList.add("correct"); fb.textContent = "✅ That's the color!"; fb.className = "mg-feedback good";
                score++; addStreak(); addPoints("colorMixing", true); playCorrect(); owlReactCorrect();
                spawnParticles(btn.getBoundingClientRect().left+50, btn.getBoundingClientRect().top+20, 12, ["#D946EF","#F0ABFC"]);
            } else {
                btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); });
                fb.textContent = `❌ It's ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong();
            }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("colorMixing", score, rounds.length, diff, area, gameColorMixing); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       10. SHAPE ARTIST – Identify shapes by properties
       ================================================================ */
    function gameShapeArtist(area) {
        const diff = getDifficulty("shapeArtist");
        const allItems = [
            { shape: "⬜", q: "How many sides does a SQUARE have?", answer: "4", options: ["3","4","5","6"] },
            { shape: "🔺", q: "How many sides does a TRIANGLE have?", answer: "3", options: ["2","3","4","5"] },
            { shape: "⬟", q: "How many sides does a PENTAGON have?", answer: "5", options: ["4","5","6","7"] },
            { shape: "⬡", q: "How many sides does a HEXAGON have?", answer: "6", options: ["4","5","6","8"] },
            { shape: "⭕", q: "How many corners does a CIRCLE have?", answer: "0", options: ["0","1","2","4"] },
            { shape: "💎", q: "How many sides does a DIAMOND have?", answer: "4", options: ["3","4","5","6"] },
            { shape: "⭐", q: "How many points does a STAR have?", answer: "5", options: ["4","5","6","8"] },
            { shape: "🔷", q: "What shape is this called?", answer: "Diamond", options: ["Square","Diamond","Triangle","Circle"] },
            { shape: "🟡", q: "What shape is this?", answer: "Circle", options: ["Oval","Circle","Square","Triangle"] },
            { shape: "📐", q: "What shape has 3 sides and 3 corners?", answer: "Triangle", options: ["Square","Circle","Triangle","Rectangle"] },
        ];
        const numRounds = diff === "hard" ? 7 : diff === "medium" ? 6 : 5;
        const rounds = shuffle(allItems).slice(0, numRounds);
        let idx = 0, score = 0;

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <div class="mg-big-display">${r.shape}</div>
                <p class="mg-prompt">${sanitize(r.q)}</p>
                <div class="mg-options" id="sa-opts"></div>
                <div class="mg-feedback" id="sa-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#sa-opts");
            shuffle(r.options).forEach(opt => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.textContent = opt;
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer)); optsEl.appendChild(btn);
            });
            currentHintCallback = () => { optsEl.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===r.answer) b.classList.add("hint-glow"); }); showMascot(pickRandom(mascotTips.shapeArtist), 3000); };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#sa-fb"); const isCorrect = chosen === correct;
            recordAnswer("shapeArtist", isCorrect);
            if (isCorrect) { btn.classList.add("correct"); fb.textContent = "✅ You know your shapes!"; fb.className = "mg-feedback good"; score++; addStreak(); addPoints("shapeArtist", true); playCorrect(); owlReactCorrect(); }
            else { btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); }); fb.textContent = `❌ It's ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong(); }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("shapeArtist", score, rounds.length, diff, area, gameShapeArtist); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       11. PATTERN MAKER – Complete visual patterns
       ================================================================ */
    function gamePatternMaker(area) {
        const diff = getDifficulty("patternMaker");
        const allItems = [
            { seq: ["🔴","🔵","🔴","🔵","🔴"], answer: "🔵", options: ["🔴","🔵","🟢","🟡"] },
            { seq: ["⭐","🌙","⭐","🌙","⭐"], answer: "🌙", options: ["⭐","🌙","☀️","🌍"] },
            { seq: ["🐶","🐱","🐶","🐱","🐶"], answer: "🐱", options: ["🐶","🐱","🐰","🐸"] },
            { seq: ["🍎","🍎","🍌","🍎","🍎"], answer: "🍌", options: ["🍎","🍌","🍇","🍊"] },
            { seq: ["▲","■","●","▲","■"], answer: "●", options: ["▲","■","●","◆"] },
            { seq: ["🌸","🌸","🌼","🌸","🌸"], answer: "🌼", options: ["🌸","🌼","🌹","🌻"] },
            { seq: ["😊","😢","😊","😢","😊"], answer: "😢", options: ["😊","😢","😠","😴"] },
            { seq: ["🎈","🎈","🎁","🎈","🎈"], answer: "🎁", options: ["🎈","🎁","🎉","🎊"] },
        ];
        const numRounds = diff === "hard" ? 7 : diff === "medium" ? 6 : 5;
        const rounds = shuffle(allItems).slice(0, numRounds);
        let idx = 0, score = 0;

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">What comes next in the pattern?</p>
                <div class="mg-big-display" style="font-size:2.5rem">${r.seq.join("  ")}  <span style="color:#C084FC;">?</span></div>
                <div class="mg-options" id="pm-opts"></div>
                <div class="mg-feedback" id="pm-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#pm-opts");
            shuffle(r.options).forEach(opt => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.textContent = opt; btn.style.fontSize = "2rem";
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer)); optsEl.appendChild(btn);
            });
            currentHintCallback = () => { optsEl.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===r.answer) b.classList.add("hint-glow"); }); showMascot(pickRandom(mascotTips.patternMaker), 3000); };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#pm-fb"); const isCorrect = chosen === correct;
            recordAnswer("patternMaker", isCorrect);
            if (isCorrect) { btn.classList.add("correct"); fb.textContent = "✅ Pattern complete!"; fb.className = "mg-feedback good"; score++; addStreak(); addPoints("patternMaker", true); playCorrect(); owlReactCorrect(); }
            else { btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); }); fb.textContent = `❌ It was ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong(); }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("patternMaker", score, rounds.length, diff, area, gamePatternMaker); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       12. COLOR BY NUMBER – Match numbers to colors
       ================================================================ */
    function gameColorByNumber(area) {
        const diff = getDifficulty("colorByNumber");
        const colorKey = [
            { num: 1, color: "Red", bg: "#EF4444" },
            { num: 2, color: "Blue", bg: "#3B82F6" },
            { num: 3, color: "Green", bg: "#22C55E" },
            { num: 4, color: "Yellow", bg: "#EAB308" },
            { num: 5, color: "Purple", bg: "#A855F7" },
            { num: 6, color: "Orange", bg: "#F97316" },
        ];
        const numRounds = diff === "hard" ? 7 : diff === "medium" ? 6 : 5;
        let idx = 0, score = 0;
        const rounds = [];
        for (let i = 0; i < numRounds; i++) {
            const item = colorKey[i % colorKey.length];
            const wrong = shuffle(colorKey.filter(c => c.color !== item.color)).slice(0, 3);
            rounds.push({ num: item.num, answer: item.color, bg: item.bg, options: shuffle([item.color, ...wrong.map(w => w.color)]) });
        }

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">In our color key, what color is number <strong>${r.num}</strong>?</p>
                <div class="color-key-display" style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:15px 0">
                    ${colorKey.map(c => `<div style="background:${c.bg};color:white;padding:8px 16px;border-radius:12px;font-weight:700;font-size:1.1rem">${c.num} = ${c.color}</div>`).join("")}
                </div>
                <div class="mg-options" id="cbn-opts"></div>
                <div class="mg-feedback" id="cbn-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#cbn-opts");
            r.options.forEach(opt => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.textContent = opt;
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer)); optsEl.appendChild(btn);
            });
            currentHintCallback = () => { showMascot(`Look at the key — number ${r.num} is ${r.answer}! 🎨`, 3000); };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#cbn-fb"); const isCorrect = chosen === correct;
            recordAnswer("colorByNumber", isCorrect);
            if (isCorrect) { btn.classList.add("correct"); fb.textContent = "✅ Perfect coloring!"; fb.className = "mg-feedback good"; score++; addStreak(); addPoints("colorByNumber", true); playCorrect(); owlReactCorrect(); }
            else { btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); }); fb.textContent = `❌ It's ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong(); }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("colorByNumber", score, rounds.length, diff, area, gameColorByNumber); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       13. RAINBOW PAINTER – Order the rainbow colors
       ================================================================ */
    function gameRainbowPainter(area) {
        const diff = getDifficulty("rainbowPainter");
        const rainbow = ["Red","Orange","Yellow","Green","Blue","Indigo","Violet"];
        const rainbowColors = {"Red":"#EF4444","Orange":"#F97316","Yellow":"#EAB308","Green":"#22C55E","Blue":"#3B82F6","Indigo":"#4F46E5","Violet":"#8B5CF6"};

        // Quiz: which color comes at position X?
        const numRounds = diff === "hard" ? 7 : diff === "medium" ? 5 : 4;
        let idx = 0, score = 0;
        const rounds = [];
        const positions = shuffle([0,1,2,3,4,5,6]).slice(0, numRounds);
        positions.forEach(pos => {
            const correct = rainbow[pos];
            const wrong = shuffle(rainbow.filter(c => c !== correct)).slice(0, 3);
            rounds.push({ pos: pos + 1, answer: correct, options: shuffle([correct, ...wrong]) });
        });

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">🌈 What is the <strong>#${r.pos}</strong> color of the rainbow?</p>
                <div style="display:flex;gap:4px;justify-content:center;margin:15px 0">
                    ${rainbow.map((c,i) => `<div style="width:30px;height:60px;background:${rainbowColors[c]};border-radius:${i===0?'12px 0 0 12px':i===6?'0 12px 12px 0':'0'};display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:0.7rem">${i===r.pos-1?'?':''}</div>`).join("")}
                </div>
                <div class="mg-options" id="rp-opts"></div>
                <div class="mg-feedback" id="rp-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#rp-opts");
            r.options.forEach(opt => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.style.background = rainbowColors[opt]; btn.style.color = "white"; btn.textContent = opt;
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer)); optsEl.appendChild(btn);
            });
            currentHintCallback = () => { showMascot(pickRandom(mascotTips.rainbowPainter), 3000); };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#rp-fb"); const isCorrect = chosen === correct;
            recordAnswer("rainbowPainter", isCorrect);
            if (isCorrect) { btn.classList.add("correct"); fb.textContent = "✅ Beautiful rainbow!"; fb.className = "mg-feedback good"; score++; addStreak(); addPoints("rainbowPainter", true); playCorrect(); owlReactCorrect(); }
            else { btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); }); fb.textContent = `❌ It's ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong(); }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("rainbowPainter", score, rounds.length, diff, area, gameRainbowPainter); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       14. COLOR MATCH – Name that color
       ================================================================ */
    function gameColorMatch(area) {
        const diff = getDifficulty("colorMatch");
        const allItems = [
            { display: "🟥", answer: "Red", options: ["Red","Blue","Green","Yellow"] },
            { display: "🟦", answer: "Blue", options: ["Red","Blue","Green","Purple"] },
            { display: "🟩", answer: "Green", options: ["Green","Blue","Yellow","Brown"] },
            { display: "🟨", answer: "Yellow", options: ["Orange","Yellow","Gold","Red"] },
            { display: "🟪", answer: "Purple", options: ["Purple","Blue","Pink","Red"] },
            { display: "🟧", answer: "Orange", options: ["Orange","Red","Yellow","Brown"] },
            { display: "⬛", answer: "Black", options: ["Black","Gray","Brown","Dark Blue"] },
            { display: "⬜", answer: "White", options: ["White","Gray","Silver","Cream"] },
            { display: "🟫", answer: "Brown", options: ["Brown","Red","Orange","Black"] },
            { display: "💗", answer: "Pink", options: ["Pink","Red","Purple","Magenta"] },
        ];
        const numRounds = diff === "hard" ? 8 : diff === "medium" ? 6 : 5;
        const rounds = shuffle(allItems).slice(0, numRounds);
        let idx = 0, score = 0;

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">What color is this?</p>
                <div class="mg-big-display">${r.display}</div>
                <div class="mg-options" id="cmatch-opts"></div>
                <div class="mg-feedback" id="cmatch-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#cmatch-opts");
            shuffle(r.options).forEach(opt => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.textContent = opt;
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer)); optsEl.appendChild(btn);
            });
            currentHintCallback = () => { optsEl.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===r.answer) b.classList.add("hint-glow"); }); showMascot(pickRandom(mascotTips.colorMatch), 3000); };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#cmatch-fb"); const isCorrect = chosen === correct;
            recordAnswer("colorMatch", isCorrect);
            if (isCorrect) { btn.classList.add("correct"); fb.textContent = "✅ You know your colors!"; fb.className = "mg-feedback good"; score++; addStreak(); addPoints("colorMatch", true); playCorrect(); owlReactCorrect(); }
            else { btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); }); fb.textContent = `❌ It's ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong(); }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("colorMatch", score, rounds.length, diff, area, gameColorMatch); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       15. WORD BUILDER – Unscramble the letters to spell the word
       ================================================================ */
    function gameWordBuilder(area) {
        const diff = getDifficulty("wordBuilder");
        const easyWords = [
            { word: "CAT", emoji: "🐱" }, { word: "DOG", emoji: "🐕" }, { word: "SUN", emoji: "☀️" },
            { word: "HAT", emoji: "🎩" }, { word: "BUS", emoji: "🚌" }, { word: "CUP", emoji: "🥤" },
        ];
        const medWords = [
            { word: "FISH", emoji: "🐟" }, { word: "BALL", emoji: "⚽" }, { word: "STAR", emoji: "⭐" },
            { word: "TREE", emoji: "🌳" }, { word: "FROG", emoji: "🐸" }, { word: "MOON", emoji: "🌙" },
        ];
        const hardWords = [
            { word: "APPLE", emoji: "🍎" }, { word: "HOUSE", emoji: "🏠" }, { word: "TIGER", emoji: "🐯" },
            { word: "CANDY", emoji: "🍬" }, { word: "CLOUD", emoji: "☁️" }, { word: "PLANT", emoji: "🌱" },
        ];

        let pool = diff === "hard" ? [...easyWords,...medWords,...hardWords] : diff === "medium" ? [...easyWords,...medWords] : easyWords;
        const numRounds = diff === "hard" ? 6 : diff === "medium" ? 5 : 4;
        const rounds = shuffle(pool).slice(0, numRounds);
        let idx = 0, score = 0;

        function showRound() {
            const r = rounds[idx];
            const scrambled = shuffle(r.word.split(""));
            let selected = [];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">Unscramble the letters to spell the word!</p>
                <div class="mg-big-display">${r.emoji}</div>
                <div class="word-build-slots" id="wb-slots" style="display:flex;gap:8px;justify-content:center;margin:10px 0;min-height:50px"></div>
                <div class="word-build-letters" id="wb-letters" style="display:flex;gap:8px;justify-content:center;margin:15px 0;flex-wrap:wrap"></div>
                <div class="mg-feedback" id="wb-fb"></div>
                <button class="mg-next-btn" id="wb-clear" style="background:linear-gradient(135deg,#F87171,#EF4444)">Clear 🔄</button>
            `;
            markQuestionStart();

            // Create empty slots
            const slotsEl = area.querySelector("#wb-slots");
            for (let i = 0; i < r.word.length; i++) {
                const slot = document.createElement("div");
                slot.className = "wb-slot";
                slot.style.cssText = "width:45px;height:50px;border:3px dashed #CBD5E1;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:1.5rem;font-weight:700;background:white";
                slotsEl.appendChild(slot);
            }

            const lettersEl = area.querySelector("#wb-letters");
            scrambled.forEach((letter, i) => {
                const btn = document.createElement("button");
                btn.className = "mg-option-btn";
                btn.textContent = letter;
                btn.style.cssText = "min-width:45px;padding:12px";
                btn.dataset.idx = i;
                btn.addEventListener("click", () => {
                    if (btn.disabled) return;
                    playClick();
                    btn.disabled = true;
                    btn.style.opacity = "0.3";
                    selected.push(letter);
                    const slots = slotsEl.querySelectorAll(".wb-slot");
                    slots[selected.length - 1].textContent = letter;
                    if (selected.length === r.word.length) checkWord();
                });
                lettersEl.appendChild(btn);
            });

            area.querySelector("#wb-clear").addEventListener("click", () => {
                playClick();
                selected = [];
                slotsEl.querySelectorAll(".wb-slot").forEach(s => s.textContent = "");
                lettersEl.querySelectorAll("button").forEach(b => { b.disabled = false; b.style.opacity = "1"; });
            });

            function checkWord() {
                const fb = area.querySelector("#wb-fb");
                const spelled = selected.join("");
                const isCorrect = spelled === r.word;
                recordAnswer("wordBuilder", isCorrect);
                if (isCorrect) {
                    fb.textContent = `✅ You spelled ${r.word}!`; fb.className = "mg-feedback good";
                    score++; addStreak(); addPoints("wordBuilder", true); playCorrect(); owlReactCorrect();
                    setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("wordBuilder", score, rounds.length, diff, area, gameWordBuilder); }, 1200);
                } else {
                    fb.textContent = "❌ Not quite! Try again!"; fb.className = "mg-feedback bad"; playWrong();
                    setTimeout(() => { selected = []; slotsEl.querySelectorAll(".wb-slot").forEach(s => s.textContent = ""); lettersEl.querySelectorAll("button").forEach(b => { b.disabled = false; b.style.opacity = "1"; }); fb.textContent = ""; fb.className = "mg-feedback"; }, 1000);
                }
            }

            currentHintCallback = () => {
                const nextIdx = selected.length;
                if (nextIdx < r.word.length) showMascot(`The next letter is "${r.word[nextIdx]}"! ✏️`, 3000);
            };
        }
        showRound();
    }

    /* ================================================================
       16. RHYME TIME – Find the rhyming word
       ================================================================ */
    function gameRhymeTime(area) {
        const diff = getDifficulty("rhymeTime");
        const allItems = [
            { word: "Cat", answer: "Hat", options: ["Hat","Dog","Sun","Red"] },
            { word: "Dog", answer: "Log", options: ["Log","Cat","Pen","Sit"] },
            { word: "Sun", answer: "Fun", options: ["Fun","Sad","Big","Hot"] },
            { word: "Cake", answer: "Lake", options: ["Lake","Pie","Cup","Sock"] },
            { word: "Ball", answer: "Tall", options: ["Tall","Big","Run","Jump"] },
            { word: "Bear", answer: "Chair", options: ["Chair","Boat","Fish","Tree"] },
            { word: "Moon", answer: "Spoon", options: ["Spoon","Star","Night","Dark"] },
            { word: "Tree", answer: "Bee", options: ["Bee","Bug","Ant","Leaf"] },
            { word: "Pan", answer: "Fan", options: ["Fan","Pot","Fork","Cup"] },
            { word: "King", answer: "Ring", options: ["Ring","Queen","Crown","Sit"] },
            { word: "Day", answer: "Play", options: ["Play","Night","Sun","Work"] },
            { word: "Star", answer: "Car", options: ["Car","Moon","Bright","Sky"] },
        ];
        const numRounds = diff === "hard" ? 8 : diff === "medium" ? 6 : 5;
        const rounds = shuffle(allItems).slice(0, numRounds);
        let idx = 0, score = 0;

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">Which word rhymes with <strong>${sanitize(r.word)}</strong>?</p>
                <div class="mg-big-display" style="font-size:3rem">🎤 ${sanitize(r.word)}</div>
                <div class="mg-options" id="rt-opts"></div>
                <div class="mg-feedback" id="rt-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#rt-opts");
            shuffle(r.options).forEach(opt => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.textContent = opt;
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer)); optsEl.appendChild(btn);
            });
            currentHintCallback = () => { optsEl.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===r.answer) b.classList.add("hint-glow"); }); showMascot(pickRandom(mascotTips.rhymeTime), 3000); };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#rt-fb"); const isCorrect = chosen === correct;
            recordAnswer("rhymeTime", isCorrect);
            if (isCorrect) { btn.classList.add("correct"); fb.textContent = `✅ ${rounds[idx].word} and ${correct} rhyme!`; fb.className = "mg-feedback good"; score++; addStreak(); addPoints("rhymeTime", true); playCorrect(); owlReactCorrect(); }
            else { btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); }); fb.textContent = `❌ ${rounds[idx].word} rhymes with ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong(); }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("rhymeTime", score, rounds.length, diff, area, gameRhymeTime); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       17. PICTURE WORDS – Match emoji pictures to words
       ================================================================ */
    function gamePictureWords(area) {
        const diff = getDifficulty("pictureWords");
        const allItems = [
            { emoji: "🏠", answer: "House", options: ["House","Tree","Car","Book"] },
            { emoji: "🌳", answer: "Tree", options: ["Tree","Flower","Bush","Leaf"] },
            { emoji: "🚗", answer: "Car", options: ["Car","Bus","Bike","Plane"] },
            { emoji: "📚", answer: "Book", options: ["Book","Paper","Pen","Bag"] },
            { emoji: "🐸", answer: "Frog", options: ["Frog","Fish","Bird","Bug"] },
            { emoji: "🌺", answer: "Flower", options: ["Flower","Tree","Leaf","Grass"] },
            { emoji: "✈️", answer: "Plane", options: ["Plane","Bird","Kite","Cloud"] },
            { emoji: "🍕", answer: "Pizza", options: ["Pizza","Cake","Bread","Cheese"] },
            { emoji: "🐢", answer: "Turtle", options: ["Turtle","Frog","Snake","Lizard"] },
            { emoji: "🌻", answer: "Sunflower", options: ["Sunflower","Daisy","Rose","Tulip"] },
            { emoji: "🎸", answer: "Guitar", options: ["Guitar","Piano","Drum","Violin"] },
            { emoji: "🦁", answer: "Lion", options: ["Lion","Tiger","Bear","Wolf"] },
        ];
        const numRounds = diff === "hard" ? 8 : diff === "medium" ? 6 : 5;
        const rounds = shuffle(allItems).slice(0, numRounds);
        let idx = 0, score = 0;

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">What is this?</p>
                <div class="mg-big-display">${r.emoji}</div>
                <div class="mg-options" id="pw-opts"></div>
                <div class="mg-feedback" id="pw-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#pw-opts");
            shuffle(r.options).forEach(opt => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.textContent = opt;
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer)); optsEl.appendChild(btn);
            });
            currentHintCallback = () => { optsEl.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===r.answer) b.classList.add("hint-glow"); }); showMascot(pickRandom(mascotTips.pictureWords), 3000); };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#pw-fb"); const isCorrect = chosen === correct;
            recordAnswer("pictureWords", isCorrect);
            if (isCorrect) { btn.classList.add("correct"); fb.textContent = `✅ That's a ${correct}!`; fb.className = "mg-feedback good"; score++; addStreak(); addPoints("pictureWords", true); playCorrect(); owlReactCorrect(); }
            else { btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); }); fb.textContent = `❌ It's a ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong(); }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("pictureWords", score, rounds.length, diff, area, gamePictureWords); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       18. OPPOSITES – Find the opposite word
       ================================================================ */
    function gameOpposites(area) {
        const diff = getDifficulty("opposites");
        const allItems = [
            { word: "Hot 🔥", answer: "Cold", options: ["Cold","Warm","Fast","Soft"] },
            { word: "Big 🐘", answer: "Small", options: ["Small","Tall","Heavy","Wide"] },
            { word: "Happy 😊", answer: "Sad", options: ["Sad","Angry","Tired","Silly"] },
            { word: "Up ⬆️", answer: "Down", options: ["Down","Left","Right","Over"] },
            { word: "Fast 🏃", answer: "Slow", options: ["Slow","Quick","Strong","Tiny"] },
            { word: "Day ☀️", answer: "Night", options: ["Night","Evening","Morning","Dark"] },
            { word: "Open 📖", answer: "Closed", options: ["Closed","Broken","Empty","Full"] },
            { word: "Tall 🦒", answer: "Short", options: ["Short","Small","Thin","Flat"] },
            { word: "Light 💡", answer: "Dark", options: ["Dark","Bright","Dim","Gray"] },
            { word: "Old 👴", answer: "Young", options: ["Young","New","Small","Fresh"] },
            { word: "Loud 📢", answer: "Quiet", options: ["Quiet","Soft","Calm","Still"] },
            { word: "Full 🥤", answer: "Empty", options: ["Empty","Half","Light","Dry"] },
        ];
        const numRounds = diff === "hard" ? 8 : diff === "medium" ? 6 : 5;
        const rounds = shuffle(allItems).slice(0, numRounds);
        let idx = 0, score = 0;

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">What is the OPPOSITE of:</p>
                <div class="mg-big-display" style="font-size:3rem">${r.word}</div>
                <div class="mg-options" id="opp-opts"></div>
                <div class="mg-feedback" id="opp-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#opp-opts");
            shuffle(r.options).forEach(opt => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.textContent = opt;
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer)); optsEl.appendChild(btn);
            });
            currentHintCallback = () => { optsEl.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===r.answer) b.classList.add("hint-glow"); }); showMascot(pickRandom(mascotTips.opposites), 3000); };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#opp-fb"); const isCorrect = chosen === correct;
            recordAnswer("opposites", isCorrect);
            if (isCorrect) { btn.classList.add("correct"); fb.textContent = "✅ That's the opposite!"; fb.className = "mg-feedback good"; score++; addStreak(); addPoints("opposites", true); playCorrect(); owlReactCorrect(); }
            else { btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); }); fb.textContent = `❌ The opposite is ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong(); }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("opposites", score, rounds.length, diff, area, gameOpposites); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       19. COUNTING – Count the emojis
       ================================================================ */
    function gameCounting(area) {
        const diff = getDifficulty("counting");
        const things = ["🍎","🌟","🐶","🦋","🌺","🎈","🐱","🍌","⚽","🎀"];
        const numRounds = diff === "hard" ? 7 : diff === "medium" ? 6 : 5;
        const maxCount = diff === "hard" ? 12 : diff === "medium" ? 8 : 5;
        let idx = 0, score = 0;
        const rounds = [];
        for (let i = 0; i < numRounds; i++) {
            const emoji = pickRandom(things);
            const count = 2 + Math.floor(Math.random() * (maxCount - 1));
            const wrong1 = Math.max(1, count + (Math.random() < 0.5 ? 1 : -1));
            const wrong2 = Math.max(1, count + (Math.random() < 0.5 ? 2 : -2));
            const wrong3 = Math.max(1, count + 3);
            const opts = shuffle([String(count), String(wrong1), String(wrong2), String(wrong3)]);
            // deduplicate
            const unique = [...new Set(opts)];
            while (unique.length < 4) unique.push(String(count + unique.length + 1));
            rounds.push({ emoji, count, display: Array(count).fill(emoji).join(" "), answer: String(count), options: shuffle(unique) });
        }

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">How many ${r.emoji} do you see?</p>
                <div style="font-size:2.2rem;text-align:center;margin:15px 0;line-height:2;max-width:400px;word-wrap:break-word">${r.display}</div>
                <div class="mg-options" id="cnt-opts"></div>
                <div class="mg-feedback" id="cnt-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#cnt-opts");
            r.options.forEach(opt => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.textContent = opt;
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer)); optsEl.appendChild(btn);
            });
            currentHintCallback = () => { showMascot(`Try counting them one by one... point to each! 👆`, 3000); };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#cnt-fb"); const isCorrect = chosen === correct;
            recordAnswer("counting", isCorrect);
            if (isCorrect) { btn.classList.add("correct"); fb.textContent = `✅ Yes, there are ${correct}!`; fb.className = "mg-feedback good"; score++; addStreak(); addPoints("counting", true); playCorrect(); owlReactCorrect(); }
            else { btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); }); fb.textContent = `❌ There are ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong(); }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("counting", score, rounds.length, diff, area, gameCounting); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       20. ADDITION FUN – Simple addition problems
       ================================================================ */
    function gameAdditionFun(area) {
        const diff = getDifficulty("additionFun");
        const maxNum = diff === "hard" ? 10 : diff === "medium" ? 7 : 5;
        const numRounds = diff === "hard" ? 7 : diff === "medium" ? 6 : 5;
        let idx = 0, score = 0;
        const rounds = [];
        for (let i = 0; i < numRounds; i++) {
            const a = 1 + Math.floor(Math.random() * maxNum);
            const b = 1 + Math.floor(Math.random() * maxNum);
            const answer = a + b;
            const opts = new Set([answer]);
            while (opts.size < 4) opts.add(Math.max(2, answer + Math.floor(Math.random() * 5) - 2));
            rounds.push({ a, b, answer: String(answer), emoji: "🍎", options: shuffle([...opts].map(String)) });
        }

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">What is <strong>${r.a} + ${r.b}</strong>?</p>
                <div style="font-size:2rem;text-align:center;margin:10px 0">${Array(r.a).fill(r.emoji).join("")} + ${Array(r.b).fill(r.emoji).join("")}</div>
                <div class="mg-options" id="add-opts"></div>
                <div class="mg-feedback" id="add-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#add-opts");
            r.options.forEach(opt => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.textContent = opt;
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer)); optsEl.appendChild(btn);
            });
            currentHintCallback = () => { showMascot(`Count all the ${r.emoji} together! ${r.a} plus ${r.b}...`, 3000); };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#add-fb"); const isCorrect = chosen === correct;
            recordAnswer("additionFun", isCorrect);
            if (isCorrect) { btn.classList.add("correct"); fb.textContent = `✅ ${rounds[idx].a} + ${rounds[idx].b} = ${correct}!`; fb.className = "mg-feedback good"; score++; addStreak(); addPoints("additionFun", true); playCorrect(); owlReactCorrect(); }
            else { btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); }); fb.textContent = `❌ It's ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong(); }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("additionFun", score, rounds.length, diff, area, gameAdditionFun); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       21. NUMBER ORDER – Put numbers in order
       ================================================================ */
    function gameNumberOrder(area) {
        const diff = getDifficulty("numberOrder");
        const count = diff === "hard" ? 6 : diff === "medium" ? 5 : 4;
        const maxStart = diff === "hard" ? 15 : diff === "medium" ? 10 : 5;
        const numRounds = diff === "hard" ? 5 : diff === "medium" ? 4 : 3;
        let idx = 0, score = 0;
        const rounds = [];
        for (let i = 0; i < numRounds; i++) {
            const start = 1 + Math.floor(Math.random() * maxStart);
            const nums = [];
            for (let j = 0; j < count; j++) nums.push(start + j * (1 + Math.floor(Math.random() * 2)));
            rounds.push({ sorted: [...nums], scrambled: shuffle([...nums]) });
        }

        function showRound() {
            const r = rounds[idx];
            let playerOrder = [];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">Tap the numbers from smallest to biggest!</p>
                <div id="no-placed" style="display:flex;gap:8px;justify-content:center;margin:15px 0;min-height:55px;flex-wrap:wrap"></div>
                <div id="no-numbers" style="display:flex;gap:10px;justify-content:center;margin:15px 0;flex-wrap:wrap"></div>
                <div class="mg-feedback" id="no-fb"></div>
            `;
            markQuestionStart();
            const numsEl = area.querySelector("#no-numbers");
            const placedEl = area.querySelector("#no-placed");

            r.scrambled.forEach(num => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.textContent = num;
                btn.addEventListener("click", () => {
                    if (btn.disabled) return;
                    playClick();
                    const expected = r.sorted[playerOrder.length];
                    if (num === expected) {
                        btn.disabled = true; btn.style.opacity = "0.3";
                        playerOrder.push(num);
                        const placed = document.createElement("div");
                        placed.style.cssText = "background:#D1FAE5;border:2px solid #34D399;border-radius:12px;padding:10px 16px;font-size:1.3rem;font-weight:700";
                        placed.textContent = num;
                        placedEl.appendChild(placed);
                        playCorrect();
                        if (playerOrder.length === r.sorted.length) {
                            const fb = area.querySelector("#no-fb");
                            fb.textContent = "✅ Perfect order!"; fb.className = "mg-feedback good";
                            score++; addStreak(); recordAnswer("numberOrder", true); addPoints("numberOrder", true); owlReactCorrect();
                            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("numberOrder", score, rounds.length, diff, area, gameNumberOrder); }, 1200);
                        }
                    } else {
                        const fb = area.querySelector("#no-fb");
                        fb.textContent = "❌ That's not the smallest! Try again."; fb.className = "mg-feedback bad";
                        playWrong();
                        setTimeout(() => { fb.textContent = ""; fb.className = "mg-feedback"; }, 1000);
                    }
                });
                numsEl.appendChild(btn);
            });

            currentHintCallback = () => {
                const next = r.sorted[playerOrder.length];
                showMascot(`The next smallest number is ${next}! 🔢`, 3000);
            };
        }
        showRound();
    }

    /* ================================================================
       22. NUMBER BONDS – Pairs that make 10
       ================================================================ */
    function gameNumberBonds(area) {
        const diff = getDifficulty("numberBonds");
        const target = diff === "hard" ? 10 : diff === "medium" ? 10 : 10;
        const numRounds = diff === "hard" ? 7 : diff === "medium" ? 6 : 5;
        let idx = 0, score = 0;
        const rounds = [];
        for (let i = 0; i < numRounds; i++) {
            const a = 1 + Math.floor(Math.random() * 9);
            const answer = target - a;
            const opts = new Set([answer]);
            while (opts.size < 4) opts.add(Math.max(0, Math.min(10, answer + Math.floor(Math.random() * 5) - 2)));
            rounds.push({ a, answer: String(answer), options: shuffle([...opts].map(String)) });
        }

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">${r.a} + <strong>?</strong> = ${target}</p>
                <div class="mg-big-display" style="font-size:3rem">🤝</div>
                <div class="mg-options" id="nb-opts"></div>
                <div class="mg-feedback" id="nb-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#nb-opts");
            r.options.forEach(opt => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.textContent = opt;
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer)); optsEl.appendChild(btn);
            });
            currentHintCallback = () => { showMascot(`${r.a} + ? = ${target}. Count up from ${r.a} to ${target}!`, 3000); };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#nb-fb"); const isCorrect = chosen === correct;
            recordAnswer("numberBonds", isCorrect);
            if (isCorrect) { btn.classList.add("correct"); fb.textContent = `✅ ${rounds[idx].a} + ${correct} = ${target}!`; fb.className = "mg-feedback good"; score++; addStreak(); addPoints("numberBonds", true); playCorrect(); owlReactCorrect(); }
            else { btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); }); fb.textContent = `❌ It's ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong(); }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("numberBonds", score, rounds.length, diff, area, gameNumberBonds); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       23. SUBTRACTION – Simple subtraction problems
       ================================================================ */
    function gameSubtraction(area) {
        const diff = getDifficulty("subtraction");
        const maxNum = diff === "hard" ? 15 : diff === "medium" ? 10 : 7;
        const numRounds = diff === "hard" ? 7 : diff === "medium" ? 6 : 5;
        let idx = 0, score = 0;
        const rounds = [];
        for (let i = 0; i < numRounds; i++) {
            const a = 3 + Math.floor(Math.random() * maxNum);
            const b = 1 + Math.floor(Math.random() * (a - 1));
            const answer = a - b;
            const opts = new Set([answer]);
            while (opts.size < 4) opts.add(Math.max(0, answer + Math.floor(Math.random() * 5) - 2));
            rounds.push({ a, b, answer: String(answer), emoji: "🐟", options: shuffle([...opts].map(String)) });
        }

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">What is <strong>${r.a} - ${r.b}</strong>?</p>
                <div style="font-size:2rem;text-align:center;margin:10px 0">${Array(r.a).fill(r.emoji).join("")}<br><span style="text-decoration:line-through;opacity:0.4">${Array(r.b).fill(r.emoji).join("")}</span> swim away!</div>
                <div class="mg-options" id="sub-opts"></div>
                <div class="mg-feedback" id="sub-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#sub-opts");
            r.options.forEach(opt => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.textContent = opt;
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer)); optsEl.appendChild(btn);
            });
            currentHintCallback = () => { showMascot(`Start with ${r.a} and take away ${r.b}. Count backwards!`, 3000); };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#sub-fb"); const isCorrect = chosen === correct;
            recordAnswer("subtraction", isCorrect);
            if (isCorrect) { btn.classList.add("correct"); fb.textContent = `✅ ${rounds[idx].a} - ${rounds[idx].b} = ${correct}!`; fb.className = "mg-feedback good"; score++; addStreak(); addPoints("subtraction", true); playCorrect(); owlReactCorrect(); }
            else { btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); }); fb.textContent = `❌ It's ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong(); }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("subtraction", score, rounds.length, diff, area, gameSubtraction); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       24. SHAPE COUNT – Count specific shapes
       ================================================================ */
    function gameShapeCount(area) {
        const diff = getDifficulty("shapeCount");
        const shapes = ["⭐","🔷","🔴","🟢","🟡","🔺","⬜","💜"];
        const numRounds = diff === "hard" ? 6 : diff === "medium" ? 5 : 4;
        let idx = 0, score = 0;
        const rounds = [];
        for (let i = 0; i < numRounds; i++) {
            const target = pickRandom(shapes);
            const totalShapes = 8 + Math.floor(Math.random() * 6);
            const targetCount = 2 + Math.floor(Math.random() * 4);
            const display = [];
            for (let j = 0; j < targetCount; j++) display.push(target);
            for (let j = targetCount; j < totalShapes; j++) display.push(pickRandom(shapes.filter(s => s !== target)));
            const opts = new Set([targetCount]);
            while (opts.size < 4) opts.add(Math.max(1, targetCount + Math.floor(Math.random() * 5) - 2));
            rounds.push({ target, display: shuffle(display), answer: String(targetCount), options: shuffle([...opts].map(String)) });
        }

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">How many ${r.target} do you see?</p>
                <div style="font-size:2.2rem;text-align:center;margin:15px 0;line-height:2;max-width:400px">${r.display.join(" ")}</div>
                <div class="mg-options" id="sc-opts"></div>
                <div class="mg-feedback" id="sc-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#sc-opts");
            r.options.forEach(opt => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.textContent = opt;
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer)); optsEl.appendChild(btn);
            });
            currentHintCallback = () => { showMascot(`Point to each ${r.target} as you count! 👆`, 3000); };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#sc-fb"); const isCorrect = chosen === correct;
            recordAnswer("shapeCount", isCorrect);
            if (isCorrect) { btn.classList.add("correct"); fb.textContent = `✅ There are ${correct} of them!`; fb.className = "mg-feedback good"; score++; addStreak(); addPoints("shapeCount", true); playCorrect(); owlReactCorrect(); }
            else { btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); }); fb.textContent = `❌ There are ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong(); }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("shapeCount", score, rounds.length, diff, area, gameShapeCount); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       25. LETTER MATCH – Match uppercase to lowercase
       ================================================================ */
    function gameLetterMatch(area) {
        const diff = getDifficulty("letterMatch");
        const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
        const numRounds = diff === "hard" ? 8 : diff === "medium" ? 6 : 5;
        const rounds = shuffle(alphabet).slice(0, numRounds).map(letter => {
            const lower = letter.toLowerCase();
            const wrong = shuffle(alphabet.filter(l => l !== letter)).slice(0, 3).map(l => l.toLowerCase());
            return { upper: letter, answer: lower, options: shuffle([lower, ...wrong]) };
        });
        let idx = 0, score = 0;

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">Which lowercase letter matches <strong>${r.upper}</strong>?</p>
                <div class="mg-big-display" style="font-size:6rem;color:#8B5CF6">${r.upper}</div>
                <div class="mg-options" id="lm-opts"></div>
                <div class="mg-feedback" id="lm-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#lm-opts");
            r.options.forEach(opt => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.style.fontSize = "2rem"; btn.textContent = opt;
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer)); optsEl.appendChild(btn);
            });
            currentHintCallback = () => { optsEl.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===r.answer) b.classList.add("hint-glow"); }); showMascot(pickRandom(mascotTips.letterMatch), 3000); };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#lm-fb"); const isCorrect = chosen === correct;
            recordAnswer("letterMatch", isCorrect);
            if (isCorrect) { btn.classList.add("correct"); fb.textContent = `✅ ${rounds[idx].upper} = ${correct}!`; fb.className = "mg-feedback good"; score++; addStreak(); addPoints("letterMatch", true); playCorrect(); owlReactCorrect(); }
            else { btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); }); fb.textContent = `❌ ${rounds[idx].upper} matches ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong(); }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("letterMatch", score, rounds.length, diff, area, gameLetterMatch); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       26. MISSING LETTERS – Fill in the blank letter
       ================================================================ */
    function gameMissingLetters(area) {
        const diff = getDifficulty("missingLetters");
        const allItems = [
            { word: "CAT", missing: 1, display: "C_T", emoji: "🐱", answer: "A", options: ["A","E","O","U"] },
            { word: "DOG", missing: 1, display: "D_G", emoji: "🐕", answer: "O", options: ["A","O","U","I"] },
            { word: "SUN", missing: 0, display: "_UN", emoji: "☀️", answer: "S", options: ["S","R","F","B"] },
            { word: "FISH", missing: 2, display: "FI_H", emoji: "🐟", answer: "S", options: ["S","T","C","R"] },
            { word: "BALL", missing: 0, display: "_ALL", emoji: "⚽", answer: "B", options: ["B","T","W","H"] },
            { word: "TREE", missing: 2, display: "TR_E", emoji: "🌳", answer: "E", options: ["E","A","I","O"] },
            { word: "MOON", missing: 2, display: "MO_N", emoji: "🌙", answer: "O", options: ["O","A","E","U"] },
            { word: "BIRD", missing: 0, display: "_IRD", emoji: "🐦", answer: "B", options: ["B","W","H","S"] },
            { word: "CAKE", missing: 2, display: "CA_E", emoji: "🎂", answer: "K", options: ["K","T","M","S"] },
            { word: "RAIN", missing: 2, display: "RA_N", emoji: "🌧️", answer: "I", options: ["I","E","O","A"] },
        ];
        const numRounds = diff === "hard" ? 7 : diff === "medium" ? 6 : 5;
        const rounds = shuffle(allItems).slice(0, numRounds);
        let idx = 0, score = 0;

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <div class="mg-big-display">${r.emoji}</div>
                <p class="mg-prompt">Which letter is missing?</p>
                <div style="font-size:3rem;font-weight:800;text-align:center;margin:10px 0;letter-spacing:10px;color:#4F46E5">${r.display}</div>
                <div class="mg-options" id="ml-opts"></div>
                <div class="mg-feedback" id="ml-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#ml-opts");
            shuffle(r.options).forEach(opt => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.textContent = opt;
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer)); optsEl.appendChild(btn);
            });
            currentHintCallback = () => { showMascot(`The word is ${r.word}. What letter is missing? Say it out loud!`, 3000); };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#ml-fb"); const isCorrect = chosen === correct;
            recordAnswer("missingLetters", isCorrect);
            if (isCorrect) { btn.classList.add("correct"); fb.textContent = `✅ ${rounds[idx].word}! Great spelling!`; fb.className = "mg-feedback good"; score++; addStreak(); addPoints("missingLetters", true); playCorrect(); owlReactCorrect(); }
            else { btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); }); fb.textContent = `❌ The missing letter is ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong(); }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("missingLetters", score, rounds.length, diff, area, gameMissingLetters); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       27. ALPHABET ORDER – Tap letters in ABC order
       ================================================================ */
    function gameAlphabetOrder(area) {
        const diff = getDifficulty("alphabetOrder");
        const count = diff === "hard" ? 8 : diff === "medium" ? 6 : 5;
        const numRounds = diff === "hard" ? 4 : diff === "medium" ? 3 : 3;
        let idx = 0, score = 0;
        const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const rounds = [];
        for (let i = 0; i < numRounds; i++) {
            const start = Math.floor(Math.random() * (26 - count));
            const letters = [];
            for (let j = 0; j < count; j++) letters.push(alphabet[start + j]);
            rounds.push({ sorted: [...letters], scrambled: shuffle([...letters]) });
        }

        function showRound() {
            const r = rounds[idx];
            let playerOrder = [];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">Tap the letters in ABC order!</p>
                <div id="ao-placed" style="display:flex;gap:8px;justify-content:center;margin:15px 0;min-height:55px;flex-wrap:wrap"></div>
                <div id="ao-letters" style="display:flex;gap:10px;justify-content:center;margin:15px 0;flex-wrap:wrap"></div>
                <div class="mg-feedback" id="ao-fb"></div>
            `;
            markQuestionStart();
            const lettersEl = area.querySelector("#ao-letters");
            const placedEl = area.querySelector("#ao-placed");

            r.scrambled.forEach(letter => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.textContent = letter; btn.style.fontSize = "1.8rem";
                btn.addEventListener("click", () => {
                    if (btn.disabled) return;
                    playClick();
                    const expected = r.sorted[playerOrder.length];
                    if (letter === expected) {
                        btn.disabled = true; btn.style.opacity = "0.3"; playerOrder.push(letter);
                        const placed = document.createElement("div");
                        placed.style.cssText = "background:#D1FAE5;border:2px solid #34D399;border-radius:12px;padding:10px 16px;font-size:1.5rem;font-weight:700";
                        placed.textContent = letter; placedEl.appendChild(placed); playCorrect();
                        if (playerOrder.length === r.sorted.length) {
                            const fb = area.querySelector("#ao-fb");
                            fb.textContent = "✅ Perfect ABC order!"; fb.className = "mg-feedback good";
                            score++; addStreak(); recordAnswer("alphabetOrder", true); addPoints("alphabetOrder", true); owlReactCorrect();
                            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("alphabetOrder", score, rounds.length, diff, area, gameAlphabetOrder); }, 1200);
                        }
                    } else {
                        const fb = area.querySelector("#ao-fb");
                        fb.textContent = "❌ Not that one! Find the next letter in order."; fb.className = "mg-feedback bad"; playWrong();
                        setTimeout(() => { fb.textContent = ""; fb.className = "mg-feedback"; }, 1000);
                    }
                });
                lettersEl.appendChild(btn);
            });

            currentHintCallback = () => {
                const next = r.sorted[playerOrder.length];
                showMascot(`The next letter is "${next}"! 🔤`, 3000);
            };
        }
        showRound();
    }

    /* ================================================================
       28. LETTER SOUNDS – Match letters to their phonetic sounds
       ================================================================ */
    function gameLetterSounds(area) {
        const diff = getDifficulty("letterSounds");
        const allItems = [
            { letter: "A", sound: "'ah' like in Apple 🍎", answer: "A", options: ["A","E","O","U"] },
            { letter: "B", sound: "'buh' like in Ball ⚽", answer: "B", options: ["B","D","P","T"] },
            { letter: "C", sound: "'kuh' like in Cat 🐱", answer: "C", options: ["C","K","S","G"] },
            { letter: "D", sound: "'duh' like in Dog 🐕", answer: "D", options: ["D","B","T","G"] },
            { letter: "F", sound: "'fff' like in Fish 🐟", answer: "F", options: ["F","V","S","P"] },
            { letter: "G", sound: "'guh' like in Goat 🐐", answer: "G", options: ["G","J","D","K"] },
            { letter: "H", sound: "'huh' like in Hat 🎩", answer: "H", options: ["H","J","G","K"] },
            { letter: "L", sound: "'lll' like in Lion 🦁", answer: "L", options: ["L","R","N","M"] },
            { letter: "M", sound: "'mmm' like in Moon 🌙", answer: "M", options: ["M","N","W","B"] },
            { letter: "N", sound: "'nnn' like in Nest 🪺", answer: "N", options: ["N","M","L","D"] },
            { letter: "P", sound: "'puh' like in Pig 🐷", answer: "P", options: ["P","B","T","D"] },
            { letter: "R", sound: "'rrr' like in Rainbow 🌈", answer: "R", options: ["R","L","W","N"] },
            { letter: "S", sound: "'sss' like in Sun ☀️", answer: "S", options: ["S","Z","C","F"] },
            { letter: "T", sound: "'tuh' like in Tiger 🐯", answer: "T", options: ["T","D","P","K"] },
        ];
        const numRounds = diff === "hard" ? 8 : diff === "medium" ? 6 : 5;
        const rounds = shuffle(allItems).slice(0, numRounds);
        let idx = 0, score = 0;

        function showRound() {
            const r = rounds[idx];
            area.innerHTML = `
                <div class="mg-progress"><div class="mg-progress-fill" style="width:${(idx/rounds.length)*100}%"></div></div>
                <p class="mg-prompt">Which letter makes this sound?</p>
                <div class="mg-big-display" style="font-size:2.5rem">🔊 ${r.sound}</div>
                <div class="mg-options" id="ls-opts"></div>
                <div class="mg-feedback" id="ls-fb"></div>
            `;
            markQuestionStart();
            const optsEl = area.querySelector("#ls-opts");
            shuffle(r.options).forEach(opt => {
                const btn = document.createElement("button"); btn.className = "mg-option-btn"; btn.style.fontSize = "2rem"; btn.textContent = opt;
                btn.addEventListener("click", () => handleAns(btn, opt, r.answer)); optsEl.appendChild(btn);
            });
            currentHintCallback = () => { optsEl.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===r.answer) b.classList.add("hint-glow"); }); showMascot(pickRandom(mascotTips.letterSounds), 3000); };
        }

        function handleAns(btn, chosen, correct) {
            area.querySelectorAll(".mg-option-btn").forEach(b => b.disabled = true);
            const fb = area.querySelector("#ls-fb"); const isCorrect = chosen === correct;
            recordAnswer("letterSounds", isCorrect);
            if (isCorrect) { btn.classList.add("correct"); fb.textContent = `✅ ${correct} makes that sound!`; fb.className = "mg-feedback good"; score++; addStreak(); addPoints("letterSounds", true); playCorrect(); owlReactCorrect(); }
            else { btn.classList.add("wrong"); area.querySelectorAll(".mg-option-btn").forEach(b => { if(b.textContent===correct) b.classList.add("correct"); }); fb.textContent = `❌ It's the letter ${correct}!`; fb.className = "mg-feedback bad"; resetStreak(); playWrong(); owlReactWrong(); }
            setTimeout(() => { idx++; if (idx < rounds.length) showRound(); else finishGame_generic("letterSounds", score, rounds.length, diff, area, gameLetterSounds); }, 1200);
        }
        showRound();
    }

    /* ================================================================
       GENERIC FINISH HELPER (used by new games)
       ================================================================ */
    function finishGame_generic(zone, score, total, diff, area, retryFn) {
        finishGame(zone, score, total);
        const threshold = diff === "hard" ? Math.ceil(total * 0.85) : diff === "medium" ? Math.ceil(total * 0.8) : Math.ceil(total * 0.75);
        if (score >= threshold) earnStar(zone);
        else {
            const meta = ZONE_META[zone] || { icon: "🎮", name: zone };
            area.innerHTML = `
                <div class="mg-big-display">${meta.icon}</div>
                <p class="mg-prompt">You got ${score}/${total}. Need ${threshold} for a star!</p>
                <button class="mg-next-btn" id="retry-generic">Try Again 🔄</button>
            `;
            area.querySelector("#retry-generic").addEventListener("click", () => { playClick(); retryFn(area); });
        }
    }

})();