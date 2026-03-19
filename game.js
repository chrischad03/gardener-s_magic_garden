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
                // Ensure zoneStats exist for each zone
                Object.keys(state.zones).forEach((z) => {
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
            } else if (stars >= 24) {
                msg = `WOW, ${state.playerName}! All ${stars} stars, ${pts} points, ${games} games played! You're a true Garden Master! 👑`;
            } else {
                const remaining = 24 - stars;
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
        if (t >= 24)      badge.textContent = "🏆 Garden Master";
        else if (t >= 18) badge.textContent = "🌳 Mighty Oak";
        else if (t >= 12) badge.textContent = "🌻 Blooming Flower";
        else if (t >= 6)  badge.textContent = "🌱 Growing Sprout";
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
            if (state.totalStars >= 24) showMascot("You've mastered everything! Check the Trophy Room! 🏆", 5000);
            else if (state.totalStars >= 12) showMascot("You're doing amazing! Keep exploring! 🌟", 4000);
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
            if (state.totalStars >= 24) {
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
        { id: "all_stars",    icon: "👑",  name: "Garden Royalty",   desc: "Earn all 24 stars",              check: () => state.totalStars >= 24 },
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
                <div class="sb-stat-card"><span class="sb-stat-value orange">${state.totalStars}/24</span><span class="sb-stat-label">Stars Earned</span></div>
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

})();