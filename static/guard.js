// Solutions and replies are written here: no pasting or dropping text from outside, and copy and cut keep the text in
// the site's own clipboard (the computer's is not written). Only for signed-in learners (cohort.js marks the page
// "own-words"), only in writing boxes and solutions. Srijit is not held to it. Browser-side: it stops normal use.
(function () {
  const KEY = "app_clip";
  const on = () => document.body.classList.contains("own-words");
  // every writing box except 💬 messages to Srijit
  const isField = (el) => on() && el && el.matches && el.matches("textarea") && !el.closest("[data-messages]");
  const PROTECTED = ".fcard, .fpost, .post, .discuss, .solve"; // where solutions are read or written
  let allow = false; // true while the app itself is inserting

  function say(msg) {
    document.querySelectorAll(".toast").forEach((t) => t.remove());
    const t = Object.assign(document.createElement("div"), { className: "toast", textContent: msg });
    document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  }
  

  const tex = (k) => {
    const a = k.querySelector('annotation[encoding="application/x-tex"]');
    if (!a) return k.textContent;
    return k.closest(".katex-display") ? `$$${a.textContent}$$` : `$${a.textContent}$`;
  };
  function selected() {
    const el = document.activeElement;
    if (isField(el)) return el.value.slice(el.selectionStart, el.selectionEnd);
    const sel = getSelection();
    if (!sel.rangeCount || sel.isCollapsed) return "";
    const range = sel.getRangeAt(0), top = range.commonAncestorContainer;
    const inside = (top.nodeType === 1 ? top : top.parentElement).closest(".katex");
    if (inside) return tex(inside);
    const box = document.createElement("div");
    box.appendChild(range.cloneContents());
    box.querySelectorAll(".katex").forEach((k) => k.replaceWith(tex(k)));
    box.querySelectorAll("p, li, h1, h2, h3, pre, blockquote").forEach((b) => b.append("\n"));
    return box.textContent.trim();
  }
  function insert(command, text) {
    allow = true;
    document.execCommand(command, false, text); // keeps Undo working
    allow = false;
  }
  function guardedCopy() {
    if (!on()) return false;
    const el = document.activeElement;
    if (isField(el)) return true;
    const node = getSelection().anchorNode, box = node && (node.nodeType === 1 ? node : node.parentElement);
    return !!(box && box.closest(PROTECTED));
  }
  for (const type of ["copy", "cut"]) document.addEventListener(type, (e) => {
    if (!guardedCopy()) return;
    e.preventDefault();
    const s = selected();
    if (!s) return;
    localStorage.setItem(KEY, s);
    if (type === "cut" && isField(document.activeElement)) insert("delete");
    say("Copied inside the app.");
  }, true);
  document.addEventListener("paste", (e) => {
    if (!isField(e.target)) return;
    e.preventDefault();
    const s = localStorage.getItem(KEY);
    if (s) insert("insertText", s);
    else say("Only text copied inside the app can be pasted. Write it here.");
  }, true);
  document.addEventListener("drop", (e) => { if (isField(e.target)) e.preventDefault(); }, true);
  document.addEventListener("beforeinput", (e) => {
    if (allow || !isField(e.target)) return;
    const outside = ["insertFromPaste", "insertFromPasteAsQuotation", "insertFromDrop", "insertFromYank"].includes(e.inputType);
    const long = ["insertText", "insertReplacementText"].includes(e.inputType) && (e.data || "").length > 40; // short ones are autocorrect
    if (outside || long) { e.preventDefault(); say("Please type it here."); }
  }, true);
  // anything that slips past (autofill, an extension setting the text): a large jump is undone
  const last = new WeakMap();
  document.addEventListener("focusin", (e) => { if (isField(e.target)) last.set(e.target, e.target.value); }, true);
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (!isField(el)) return;
    if (!e.isTrusted) { last.set(el, el.value); return; }
    const before = last.has(el) ? last.get(el) : el.defaultValue;
    if (!allow && !String(e.inputType).startsWith("history") && el.value.length - before.length > 60) {
      el.value = before; say("Please type it here."); e.stopImmediatePropagation(); return;
    }
    last.set(el, el.value);
  }, true);
})();
