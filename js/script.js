/* =========================================================
   A Little Sunshine — script.js
   All site pages load this. create.html is excluded from
   the DOMContentLoaded boot (create.js handles that).
   ========================================================= */

// ─── DEFAULT CONFIGURATION ───────────────────────────────────────────────────
// Fallback values used when no personalised link is opened, and initial values
// shown in create.html. Every field maps 1-to-1 with a form field in create.html.
const DEFAULT_CONFIG = {
  friendName: "friend",
  signoff: "Your friend, always ♡",
  homeHeadline: "Having a rough day?",
  homeIntro: "You don't have to fix everything today. Consider this a tiny corner of the internet with warm drinks, silly snacks, flowers, and a friend in your corner.",
  envelopeLabel: "to my favourite person",
  envelopeMsg: "you are loved\nmore than you know.\nhave a great day!",

  letter: {
    paragraphs: [
      "I don't know exactly what today has felt like for you, and you don't have to explain it perfectly. I just wanted to remind you that you don't have to have everything figured out right now.",
      "You are allowed to have quiet days, messy feelings, low-energy afternoons, and moments when even little things feel like a lot. None of that makes you any less wonderful.",
      "For what it's worth, I'm really glad you're in my life. The random conversations, the little memories, the laughs over absolutely nothing — they mean more to me than I probably say out loud.",
      "So take a breath, drink some water, eat something nice if you can, and be a little gentler with yourself today. You don't need to earn rest, and you don't need to pretend with me.",
      "I'm in your corner. On the good days, the weird days, and the \"please let this day be over\" days too."
    ],
    signoffLine: "Sending you the biggest imaginary hug,"
  },

  memories: [
    "Remember all those silly conversations that somehow turned into the best part of the day? Here's to plenty more.",
    "Remember laughing at something completely ridiculous and not being able to stop? Those are my favourite kind of moments.",
    "Remember just existing in the same space and it being enough? That kind of comfort is rare and I'm glad we have it.",
    "Remember when things felt hard and somehow talking about it made it lighter? I'm always here for that."
  ],

  flowers: {
    daisy: {
      title: "A pocket-sized bit of sunshine",
      text: "For the days that feel a little grey. You don't have to bloom on anyone else's schedule. Just take today one tiny step at a time. ✿"
    },
    tulip: {
      title: "A reminder of how strong you are",
      text: "You've made it through hard moments before, but you don't have to be strong every second. Resting counts too. I'm cheering for you, always. ♡"
    },
    wildflower: {
      title: "No reason needed",
      text: "You deserve nice things on ordinary days, difficult days, and days when you don't feel like yourself. These flowers are simply because you're you. ✿"
    }
  },

  cafeIntro: "Everything here is free and comes with zero judgement. Order whatever you like.",

  food: {
    momos:   { name: "Momos",      desc: "One plate, unlimited gossip.",          line: "Steaming hot momos, unlimited gossip on the side, and absolutely no worries allowed at this table." },
    noodles: { name: "Noodles",    desc: "Slurp away one small worry.",           line: "One big bowl of noodles, coming right up. Slurp as loudly as you like — no judgement here." },
    pizza:   { name: "Pizza",      desc: "Extra cheese, zero judgement.",         line: "Extra cheese, your favourite toppings, and absolutely no one is counting the slices. Enjoy." },
    fries:   { name: "Fries",      desc: "For emergency snack situations.",       line: "Golden, crispy, perfectly salted fries for whenever life gets a little too much. These are your emergency fries." },
    cake:    { name: "Cupcake",    desc: "A small treat for a big human.",        line: "One cupcake because you're a big human who deserves small sweet things, especially on hard days." },
    cocoa:   { name: "Warm drink", desc: "Warm, cozy, and entirely on your side.", line: "Something warm, something cozy. Consider this a hug in a mug from someone who's rooting for you." }
  },

  notes: {
    overthinking: ["Hey, your brain is working overtime again. Can you name five things you can see right now? Start there. One breath at a time."],
    laugh:        ["Okay here's something: you have a genuinely wonderful laugh and the world is better when it's in it. I hope today gives you at least one reason to use it."],
    alone:        ["You are not alone. I know that can feel impossible to believe sometimes, but I mean it. I'm right here, in your corner, rooting for you. ♡"],
    tired:        ["You're allowed to be tired. You don't have to be okay. Rest is not giving up — it's just rest. You're doing enough just by getting through today."]
  },

  complimentHeading: "Just a few reminders ♡",

  compliments: [
    "You have this quiet way of making people feel seen, and that is genuinely rare.",
    "Honestly, you're one of the most thoughtful people I know and I don't say that lightly.",
    "Talking to you makes ordinary days feel like less of a blur.",
    "You bring something to every room (or chat) that nobody else does.",
    "I'm really glad you exist. That's it. That's the compliment."
  ],

  finalHeadline: "You don't have to be okay all the time.",
  finalTitle: "I'm here. ♡",
  finalText: "Even if all you have in you today is getting through today, that counts. Take care of yourself in whatever small way you can."
};

// ─── CONFIG DIFF / MERGE / ENCODE / DECODE ───────────────────────────────────
function diffConfig(val, def) {
  if (Array.isArray(val)) {
    return JSON.stringify(val) === JSON.stringify(def) ? undefined : val;
  }
  if (val && typeof val === "object") {
    const out = {};
    let hasKeys = false;
    for (const key of Object.keys(val)) {
      const d = diffConfig(val[key], def ? def[key] : undefined);
      if (d !== undefined) {
        out[key] = d;
        hasKeys = true;
      }
    }
    return hasKeys ? out : undefined;
  }
  return val === def ? undefined : val;
}

function mergeConfig(def, override) {
  if (Array.isArray(override)) return override.slice();
  if (override && typeof override === "object") {
    const base = def && typeof def === "object" && !Array.isArray(def) ? { ...def } : {};
    for (const key of Object.keys(override)) {
      base[key] = mergeConfig(base[key], override[key]);
    }
    return base;
  }
  return override !== undefined ? override : def;
}

function bytesToBase64Url(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(str) {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4 ? "=".repeat(4 - (b64.length % 4)) : "";
  const bin = atob(b64 + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

async function streamTransform(bytes, StreamCtor, format) {
  const stream = new Blob([bytes]).stream().pipeThrough(new StreamCtor(format));
  const buf = await new Response(stream).arrayBuffer();
  return new Uint8Array(buf);
}

async function encodeConfig(obj) {
  try {
    const diff = diffConfig(obj, DEFAULT_CONFIG);
    const json = JSON.stringify(diff ?? {});
    const rawBytes = new TextEncoder().encode(json);
    if (typeof CompressionStream === "function") {
      try {
        const compressed = await streamTransform(rawBytes, CompressionStream, "deflate-raw");
        if (compressed.length < rawBytes.length) {
          return "z." + bytesToBase64Url(compressed);
        }
      } catch (e) { /* fall back to uncompressed */ }
    }
    return bytesToBase64Url(rawBytes);
  } catch (e) {
    return null;
  }
}

async function decodeConfig(str) {
  try {
    let bytes;
    if (str.startsWith("z.") && typeof DecompressionStream === "function") {
      const compressed = base64UrlToBytes(str.slice(2));
      bytes = await streamTransform(compressed, DecompressionStream, "deflate-raw");
    } else {
      bytes = base64UrlToBytes(str);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== "object") return null;
    return mergeConfig(DEFAULT_CONFIG, parsed);
  } catch (e) {
    return null;
  }
}

// ─── LOAD CONFIG ─────────────────────────────────────────────────────────────
let activeHash = "";
let activeId = "";

async function loadConfig() {
  // 1. Check ?id= query parameter (short link backed by Vercel Serverless + Redis)
  const id = new URLSearchParams(window.location.search).get("id");
  if (id) {
    try {
      const res = await fetch(`/api/load?id=${encodeURIComponent(id)}`);
      if (res.ok) {
        const data = await res.json();
        if (data?.config && typeof data.config === "object") {
          const merged = mergeConfig(DEFAULT_CONFIG, data.config);
          activeId = id;
          try {
            sessionStorage.setItem("lc_config", JSON.stringify(merged));
            sessionStorage.setItem("lc_id", id);
            sessionStorage.removeItem("lc_hash");
          } catch (e) { /* storage unavailable — continue */ }
          try {
            history.replaceState(null, "", window.location.pathname);
          } catch (e) { /* ignore */ }
          return merged;
        }
      }
    } catch (e) { /* network/API unavailable — fall through */ }
  }

  // 2. Check #hash (offline/static fallback link)
  const hash = window.location.hash.slice(1);
  if (hash) {
    const decoded = await decodeConfig(hash);
    if (decoded) {
      activeHash = hash;
      try {
        sessionStorage.setItem("lc_config", JSON.stringify(decoded));
        sessionStorage.setItem("lc_hash", hash);
        sessionStorage.removeItem("lc_id");
      } catch (e) { /* storage unavailable — continue */ }
      try {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      } catch (e) { /* ignore if replaceState is restricted */ }
      return decoded;
    }
  }

  // 3. Fall back to sessionStorage when navigating between subpages
  try {
    const stored = sessionStorage.getItem("lc_config");
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed && typeof parsed === "object") {
        activeId = sessionStorage.getItem("lc_id") || "";
        activeHash = sessionStorage.getItem("lc_hash") || "";
        return mergeConfig(DEFAULT_CONFIG, parsed);
      }
    }
  } catch (e) { /* storage unavailable — continue */ }

  return DEFAULT_CONFIG;
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function chooseRandom(items, avoid) {
  if (!items || items.length === 0) return "";
  if (items.length === 1) return items[0];
  const pool = avoid !== undefined ? items.filter(i => i !== avoid) : items;
  const list = pool.length ? pool : items;
  return list[Math.floor(Math.random() * list.length)];
}

function setText(selector, value) {
  document.querySelectorAll(selector).forEach(el => { el.textContent = value; });
}

// ─── SHARED ELEMENTS (all pages) ─────────────────────────────────────────────
function initSharedElements(config) {
  setText("[data-friend-name]", config.friendName);
  setText("[data-signature]", config.signoff);
  setText("[data-home-headline]", config.homeHeadline);
  setText("[data-home-intro]", config.homeIntro);
  setText("[data-year]", String(new Date().getFullYear()));

  setText("[data-envelope-label]", config.envelopeLabel);
  const envMsg = document.querySelector("[data-envelope-msg]");
  if (envMsg) {
    envMsg.textContent = "";
    const lines = config.envelopeMsg.split("\n");
    lines.forEach((line, idx) => {
      envMsg.appendChild(document.createTextNode(line));
      if (idx < lines.length - 1) envMsg.appendChild(document.createElement("br"));
    });
  }

  if (activeId || activeHash) {
    const recipientPages = new Set(["index.html", "letter.html", "flowers.html", "cafe.html", "happy-place.html"]);
    const suffix = activeId ? `?id=${encodeURIComponent(activeId)}` : `#${activeHash}`;
    document.querySelectorAll("a[href]").forEach(link => {
      const href = link.getAttribute("href");
      if (href && recipientPages.has(href)) {
        link.setAttribute("href", `${href}${suffix}`);
      }
    });
  }

  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }
}

// ─── ENVELOPE ────────────────────────────────────────────────────────────────
function initEnvelope() {
  const envelope = document.querySelector("#envelope-toggle");
  const hint = document.querySelector("#envelope-hint");
  if (!envelope) return;
  envelope.addEventListener("click", () => {
    const isOpen = envelope.classList.toggle("is-open");
    envelope.setAttribute("aria-pressed", String(isOpen));
    envelope.setAttribute("aria-label", isOpen ? "Close the envelope" : "Open the envelope");
    if (hint) {
      hint.textContent = isOpen
        ? "A tiny reminder: you matter. Head to the letter for more. ♡"
        : "Tap the envelope. It has a tiny secret.";
    }
  });
}

// ─── LETTER ──────────────────────────────────────────────────────────────────
function initLetter(config) {
  const letterContent = document.querySelector("#letter-content");
  if (!letterContent) return;

  const signoffEl = letterContent.querySelector("[data-letter-signoff]");
  letterContent.querySelectorAll("[data-letter-p]").forEach(el => el.remove());

  const paragraphs = (config.letter.paragraphs || []).filter(p => p.trim() !== "");
  const effectiveParagraphs = paragraphs.length ? paragraphs : DEFAULT_CONFIG.letter.paragraphs;

  effectiveParagraphs.forEach((text, idx) => {
    const p = document.createElement("p");
    p.dataset.letterP = String(idx);
    p.textContent = text;
    if (signoffEl) {
      letterContent.insertBefore(p, signoffEl);
    } else {
      letterContent.appendChild(p);
    }
  });

  if (signoffEl) signoffEl.textContent = config.letter.signoffLine;

  const revealButton = document.querySelector("#letter-reveal");
  if (revealButton) {
    let revealed = false;
    revealButton.addEventListener("click", () => {
      if (revealed) {
        letterContent.classList.remove("is-typing");
        letterContent.querySelectorAll("p").forEach(p => p.classList.add("visible"));
        revealButton.textContent = "Letter read ♡";
        return;
      }
      revealed = true;
      const allParagraphs = Array.from(letterContent.querySelectorAll("p"));
      letterContent.classList.add("is-typing");
      revealButton.disabled = true;
      revealButton.textContent = "Opening your letter...";
      allParagraphs.forEach((p, i) => {
        window.setTimeout(() => p.classList.add("visible"), i * 220);
      });
      window.setTimeout(() => {
        letterContent.classList.remove("is-typing");
        revealButton.disabled = false;
        revealButton.textContent = "Letter read ♡";
      }, allParagraphs.length * 220 + 250);
    });
  }

  const memoryEl = document.querySelector("[data-memory]");
  const memoryButton = document.querySelector("#memory-next");
  if (memoryEl && memoryButton) {
    const memories = (config.memories || []).filter(m => m.trim() !== "");
    const list = memories.length ? memories : DEFAULT_CONFIG.memories;
    memoryEl.textContent = chooseRandom(list);
    memoryButton.addEventListener("click", () => {
      memoryEl.textContent = chooseRandom(list, memoryEl.textContent);
      memoryEl.animate?.([
        { opacity: 0.35, transform: "translateY(4px)" },
        { opacity: 1,    transform: "translateY(0)" }
      ], { duration: 260 });
    });
  }
}

// ─── FLOWERS ─────────────────────────────────────────────────────────────────
function initFlowers(config) {
  const noteBox = document.querySelector("#bouquet-note");
  if (!noteBox) return;
  const titleEl = noteBox.querySelector("h2");
  const textEl  = noteBox.querySelector("p:not(.card-kicker)");

  document.querySelectorAll("[data-bouquet]").forEach(btn => {
    btn.addEventListener("click", () => {
      const bouquet = config.flowers[btn.dataset.bouquet];
      if (!bouquet) return;
      titleEl.textContent = bouquet.title;
      textEl.textContent  = bouquet.text;
      noteBox.classList.remove("updated");
      void noteBox.offsetWidth;
      noteBox.classList.add("updated");
      document.querySelectorAll("[data-bouquet]").forEach(b =>
        b.classList.toggle("active", b.dataset.bouquet === btn.dataset.bouquet)
      );
    });
  });
}

// ─── CAFÉ ────────────────────────────────────────────────────────────────────
function serveFood(foodKey, selectedCard, config) {
  const item   = config.food[foodKey];
  const result = document.querySelector("#food-result");
  if (!item || !result) return;
  result.textContent = `${item.name}: ${item.line}`;
  result.animate?.([
    { opacity: 0.3, transform: "translateY(5px)" },
    { opacity: 1,   transform: "translateY(0)" }
  ], { duration: 260 });
  document.querySelectorAll("[data-food]").forEach(c =>
    c.classList.toggle("selected", c === selectedCard)
  );
}

function initCafe(config) {
  if (!document.querySelector("#food-result")) return;

  const introEl = document.querySelector("[data-cafe-intro]");
  if (introEl) introEl.textContent = config.cafeIntro;

  Object.entries(config.food).forEach(([key, item]) => {
    const card = document.querySelector(`[data-food="${key}"]`);
    if (!card) return;
    const nameEl = card.querySelector(".food-name");
    const descEl = card.querySelector(".food-desc");
    if (nameEl) nameEl.textContent = item.name;
    if (descEl) descEl.textContent = item.desc;
  });

  document.querySelectorAll("[data-food]").forEach(btn => {
    btn.addEventListener("click", () => serveFood(btn.dataset.food, btn, config));
  });

  const chefPick = document.querySelector("#chef-pick");
  if (chefPick) {
    chefPick.addEventListener("click", () => {
      const key = chooseRandom(Object.keys(config.food));
      serveFood(key, document.querySelector(`[data-food="${key}"]`), config);
    });
  }
}

// ─── HAPPY PLACE ─────────────────────────────────────────────────────────────
function initHappyPlace(config) {
  setText("[data-compliment-heading]", config.complimentHeading);
  setText("[data-final-headline]", config.finalHeadline);
  setText("[data-final-title]", config.finalTitle);
  setText("[data-final-text]", config.finalText);

  const noteOutput = document.querySelector("#note-output");
  if (noteOutput) {
    const noteText = noteOutput.querySelector("p");
    document.querySelectorAll("[data-note]").forEach(btn => {
      btn.addEventListener("click", () => {
        const options = config.notes[btn.dataset.note];
        if (!options || !options.length) return;
        noteText.textContent = chooseRandom(options, noteText.textContent);
        noteOutput.classList.remove("updated");
        void noteOutput.offsetWidth;
        noteOutput.classList.add("updated");
        document.querySelectorAll("[data-note]").forEach(b =>
          b.classList.toggle("active", b === btn)
        );
      });
    });
  }

  const complimentOutput = document.querySelector("#compliment-output");
  const complimentBtn    = document.querySelector("#compliment-next");
  if (complimentOutput && complimentBtn) {
    const compliments = (config.compliments || []).filter(c => c.trim() !== "");
    const list = compliments.length ? compliments : DEFAULT_CONFIG.compliments;
    complimentOutput.textContent = chooseRandom(list);
    complimentBtn.addEventListener("click", () => {
      complimentOutput.textContent = chooseRandom(list, complimentOutput.textContent);
      complimentOutput.animate?.([
        { opacity: 0.3, transform: "translateY(4px)" },
        { opacity: 1,   transform: "translateY(0)" }
      ], { duration: 260 });
    });
  }
}

// ─── BOOT ────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async () => {
  if (document.body.dataset.page === "create") return;

  const config = await loadConfig();
  initSharedElements(config);
  initEnvelope();
  initLetter(config);
  initFlowers(config);
  initCafe(config);
  initHappyPlace(config);
});
