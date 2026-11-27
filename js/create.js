/* =========================================================
   A Little Sunshine — create.js
   Drives the multi-step form on create.html.
   Depends on DEFAULT_CONFIG, encodeConfig from script.js.
   ========================================================= */

(function () {
  "use strict";

  const TOTAL_STEPS = 5;
  let currentStep = 1;

  // ─── STEP NAVIGATION ───────────────────────────────────────────────────────
  function showStep(n) {
    document.querySelectorAll(".form-step").forEach(section => {
      const isActive = parseInt(section.dataset.step, 10) === n;
      section.classList.toggle("is-active", isActive);
      section.setAttribute("aria-hidden", String(!isActive));
    });

    document.querySelectorAll(".step-dot").forEach(dot => {
      const s = parseInt(dot.dataset.step, 10);
      dot.classList.toggle("is-active", s === n);
      dot.classList.toggle("is-done", s < n);
      dot.setAttribute("aria-current", s === n ? "step" : "false");
    });
    document.querySelectorAll(".step-line").forEach((line, i) => {
      line.classList.toggle("is-filled", i < n - 1);
    });

    const counter = document.getElementById("step-counter");
    if (counter) counter.textContent = `Step ${n} of ${TOTAL_STEPS}`;

    const prevBtn = document.getElementById("btn-prev");
    if (prevBtn) prevBtn.disabled = n === 1;

    const nextBtn = document.getElementById("btn-next");
    if (nextBtn) {
      nextBtn.textContent = n === TOTAL_STEPS ? "Generate my link ✦" : "Next →";
    }

    const result = document.getElementById("link-result");
    if (result) result.hidden = true;

    window.scrollTo({ top: 0, behavior: "smooth" });
    currentStep = n;
  }

  // ─── VALIDATION ────────────────────────────────────────────────────────────
  function validateStep(n) {
    if (n === 1) {
      const nameInput = document.getElementById("friend-name");
      if (nameInput && !nameInput.value.trim()) {
        nameInput.focus();
        nameInput.classList.add("field-error");
        const hint = nameInput.closest(".form-group")?.querySelector(".error-msg");
        if (hint) hint.hidden = false;
        return false;
      }
      if (nameInput) {
        nameInput.classList.remove("field-error");
        const hint = nameInput.closest(".form-group")?.querySelector(".error-msg");
        if (hint) hint.hidden = true;
      }
    }
    return true;
  }

  // ─── COLLECT FORM DATA ─────────────────────────────────────────────────────
  function collectConfig() {
    const v  = id => document.getElementById(id)?.value.trim() ?? "";
    const vr = id => document.getElementById(id)?.value ?? "";

    // Keep only non-empty list items so cleared boxes don't revert to defaults;
    // only fall back to DEFAULT_CONFIG if every item in the list was cleared.
    const nonEmpty = (values, fallback) => {
      const filtered = values.filter(Boolean);
      return filtered.length ? filtered : fallback;
    };

    const paragraphs = nonEmpty(
      [0, 1, 2, 3, 4].map(i => v(`letter-p${i}`)),
      DEFAULT_CONFIG.letter.paragraphs
    );

    const memories = nonEmpty(
      [0, 1, 2, 3].map(i => v(`memory-${i}`)),
      DEFAULT_CONFIG.memories
    );

    const compliments = nonEmpty(
      [0, 1, 2, 3, 4].map(i => v(`compliment-${i}`)),
      DEFAULT_CONFIG.compliments
    );

    return {
      friendName:    v("friend-name")    || DEFAULT_CONFIG.friendName,
      signoff:       v("signoff")        || DEFAULT_CONFIG.signoff,
      homeHeadline:  v("home-headline")  || DEFAULT_CONFIG.homeHeadline,
      homeIntro:     v("home-intro")     || DEFAULT_CONFIG.homeIntro,
      envelopeLabel: v("envelope-label") || DEFAULT_CONFIG.envelopeLabel,
      envelopeMsg:   vr("envelope-msg").trim() ? vr("envelope-msg") : DEFAULT_CONFIG.envelopeMsg,

      letter: {
        paragraphs,
        signoffLine: v("letter-signoff") || DEFAULT_CONFIG.letter.signoffLine
      },

      memories,

      flowers: {
        daisy:      { title: v("flower-daisy-title")      || DEFAULT_CONFIG.flowers.daisy.title,      text: v("flower-daisy-text")      || DEFAULT_CONFIG.flowers.daisy.text },
        tulip:      { title: v("flower-tulip-title")      || DEFAULT_CONFIG.flowers.tulip.title,      text: v("flower-tulip-text")      || DEFAULT_CONFIG.flowers.tulip.text },
        wildflower: { title: v("flower-wildflower-title") || DEFAULT_CONFIG.flowers.wildflower.title, text: v("flower-wildflower-text") || DEFAULT_CONFIG.flowers.wildflower.text }
      },

      cafeIntro: v("cafe-intro") || DEFAULT_CONFIG.cafeIntro,

      food: Object.fromEntries(
        ["momos", "noodles", "pizza", "fries", "cake", "cocoa"].map(key => [key, {
          name: v(`food-${key}-name`) || DEFAULT_CONFIG.food[key].name,
          desc: v(`food-${key}-desc`) || DEFAULT_CONFIG.food[key].desc,
          line: v(`food-${key}-line`) || DEFAULT_CONFIG.food[key].line
        }])
      ),

      notes: {
        overthinking: [ v("note-overthinking") || DEFAULT_CONFIG.notes.overthinking[0] ],
        laugh:        [ v("note-laugh")        || DEFAULT_CONFIG.notes.laugh[0] ],
        alone:        [ v("note-alone")        || DEFAULT_CONFIG.notes.alone[0] ],
        tired:        [ v("note-tired")        || DEFAULT_CONFIG.notes.tired[0] ]
      },

      complimentHeading: v("compliment-heading") || DEFAULT_CONFIG.complimentHeading,
      compliments,

      finalHeadline: v("final-headline") || DEFAULT_CONFIG.finalHeadline,
      finalTitle:    v("final-title")    || DEFAULT_CONFIG.finalTitle,
      finalText:     v("final-text")     || DEFAULT_CONFIG.finalText
    };
  }

  // ─── GENERATE LINK ─────────────────────────────────────────────────────────
  async function buildLink(config) {
    const base = window.location.href.split("#")[0].split("?")[0].replace(/\/[^/]*$/, "/");

    // Try Vercel Serverless backend first for a short ?id= link.
    if (window.location.protocol !== "file:") {
      try {
        const payload = diffConfig(config, DEFAULT_CONFIG) ?? {};
        const res = await fetch("/api/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ config: payload })
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.id) {
            return { url: `${base}index.html?id=${encodeURIComponent(data.id)}`, isShort: true };
          }
        }
      } catch (e) { /* fall back to compressed hash URL */ }
    }

    // Fallback for local file://, static servers (e.g. Live Server), or unconfigured Redis.
    const encoded = await encodeConfig(config);
    return encoded ? { url: `${base}index.html#${encoded}`, isShort: false } : null;
  }

  // ─── SHOW GENERATED RESULT ─────────────────────────────────────────────────
  async function showResult() {
    const nextBtn = document.getElementById("btn-next");
    if (nextBtn) {
      nextBtn.disabled = true;
      nextBtn.textContent = "Saving your link...";
    }

    const config = collectConfig();
    const result = await buildLink(config);

    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.textContent = "Generate my link ✦";
    }

    if (!result?.url) {
      alert("Something went wrong generating your link. Please try again.");
      return;
    }

    const resultSection = document.getElementById("link-result");
    const linkInput     = document.getElementById("generated-link");
    const modeNote      = document.getElementById("link-mode-note");
    if (!resultSection || !linkInput) return;

    linkInput.value = result.url;
    if (modeNote) {
      modeNote.textContent = result.isShort
        ? "Short link saved to the cloud — ready to share!"
        : "Using compressed offline link (short ?id= links activate once deployed on Vercel with Redis/KV connected).";
    }
    resultSection.hidden = false;

    resultSection.querySelectorAll("[data-friend-name]").forEach(el => {
      el.textContent = config.friendName;
    });

    resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
    linkInput.select();
  }

  // ─── COPY TO CLIPBOARD ─────────────────────────────────────────────────────
  function copyLink() {
    const linkInput = document.getElementById("generated-link");
    const btn       = document.getElementById("copy-btn");
    if (!linkInput?.value) return;

    const succeed = () => {
      if (!btn) return;
      btn.textContent = "Copied! ✓";
      btn.classList.add("is-copied");
      setTimeout(() => {
        btn.textContent = "Copy link";
        btn.classList.remove("is-copied");
      }, 2500);
    };

    if (navigator.clipboard) {
      navigator.clipboard.writeText(linkInput.value).then(succeed).catch(() => {
        linkInput.select();
        document.execCommand("copy");
        succeed();
      });
    } else {
      linkInput.select();
      document.execCommand("copy");
      succeed();
    }
  }

  // ─── TEXTAREA AUTOSIZE ─────────────────────────────────────────────────────
  function resizeTextarea(ta) {
    ta.style.height = "auto";
    ta.style.height = ta.scrollHeight + "px";
  }

  function autosizeTextareas() {
    document.querySelectorAll("textarea").forEach(ta => {
      ta.addEventListener("input", () => resizeTextarea(ta));
      resizeTextarea(ta);
    });
  }

  // ─── PRE-FILL FORM WITH DEFAULTS ───────────────────────────────────────────
  function prefillForm() {
    const c   = DEFAULT_CONFIG;
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    };

    // Leave personal identity fields (friend-name, signoff, memories) empty so
    // placeholders guide the sender to write their own.
    set("home-headline",  c.homeHeadline);
    set("home-intro",     c.homeIntro);
    set("envelope-label", c.envelopeLabel);
    set("envelope-msg",   c.envelopeMsg);

    c.letter.paragraphs.forEach((p, i) => set(`letter-p${i}`, p));
    set("letter-signoff", c.letter.signoffLine);

    ["daisy", "tulip", "wildflower"].forEach(key => {
      set(`flower-${key}-title`, c.flowers[key].title);
      set(`flower-${key}-text`,  c.flowers[key].text);
    });

    set("cafe-intro", c.cafeIntro);

    ["momos", "noodles", "pizza", "fries", "cake", "cocoa"].forEach(key => {
      set(`food-${key}-name`,  c.food[key].name);
      set(`food-${key}-desc`,  c.food[key].desc);
      set(`food-${key}-line`,  c.food[key].line);
    });

    ["overthinking", "laugh", "alone", "tired"].forEach(key => {
      set(`note-${key}`, c.notes[key][0]);
    });

    set("compliment-heading", c.complimentHeading);
    c.compliments.forEach((comp, i) => set(`compliment-${i}`, comp));

    set("final-headline", c.finalHeadline);
    set("final-title",    c.finalTitle);
    set("final-text",     c.finalText);
  }

  // ─── INIT ──────────────────────────────────────────────────────────────────
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-year]").forEach(el => {
      el.textContent = String(new Date().getFullYear());
    });

    prefillForm();
    autosizeTextareas();
    showStep(1);

    // Re-run autosize when switching steps so hidden textareas get proper heights.
    document.querySelectorAll(".step-dot").forEach(dot => {
      dot.addEventListener("click", () => {
        const target = parseInt(dot.dataset.step, 10);
        if (target > currentStep && !validateStep(currentStep)) return;
        showStep(target);
        document.querySelectorAll(".form-step.is-active textarea").forEach(resizeTextarea);
      });
    });

    document.getElementById("friend-name")?.addEventListener("input", function () {
      this.classList.remove("field-error");
      const hint = this.closest(".form-group")?.querySelector(".error-msg");
      if (hint) hint.hidden = true;
    });

    document.getElementById("btn-prev")?.addEventListener("click", () => {
      if (currentStep > 1) {
        showStep(currentStep - 1);
        document.querySelectorAll(".form-step.is-active textarea").forEach(resizeTextarea);
      }
    });

    document.getElementById("btn-next")?.addEventListener("click", () => {
      if (!validateStep(currentStep)) return;
      if (currentStep < TOTAL_STEPS) {
        showStep(currentStep + 1);
        document.querySelectorAll(".form-step.is-active textarea").forEach(resizeTextarea);
      } else {
        showResult();
      }
    });

    document.getElementById("copy-btn")?.addEventListener("click", copyLink);

    document.getElementById("preview-btn")?.addEventListener("click", async () => {
      if (!validateStep(1)) {
        showStep(1);
        return;
      }
      const existing = document.getElementById("generated-link")?.value;
      const link = existing || (await buildLink(collectConfig()))?.url;
      if (link) window.open(link, "_blank");
    });
  });
})();
