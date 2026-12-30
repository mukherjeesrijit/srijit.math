// The feed (/feed/, /feed/#post-<id>) and the topics page (/topics/). Sign-in is cohort.js's; the first ten solutions
// come with the page's one request (cohort.js "/hello"); comments load only when opened. (2026-12-29)
(function () {
  const CFG = window.COHORT || {}, API = CFG.community, auth = window.srijitAuth;
  const feedBox = document.querySelector("[data-feed]"), topicsBox = document.querySelector("[data-topics]");
  const solBox = document.querySelector("[data-solutions]"); // on a problem's page
  if (!(API && auth && (feedBox || topicsBox || solBox))) return;
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const call = (method, path, body) => fetch(API + path, { method: "POST", headers: { "content-type": "text/plain" },
    body: JSON.stringify({ t: auth.token(), m: method, b: body || null }) }).then((r) => r.json().then((d) => {
    if (r.status === 401) { auth.clear(); auth.signIn(); }
    if (!d.ok) throw new Error(d.error);
    return d;
  }));
  const ERR = { limit: "You've reached today's limit for that. Try again tomorrow.", "too long": "That's too long.",
    empty: "Write something first.", claps: "You've given all 50 claps to this one.", resting: "Taking a short break. Please try again soon." };
  const say = (msg) => {
    const t = Object.assign(document.createElement("div"), { className: "toast", textContent: msg });
    document.body.appendChild(t); setTimeout(() => t.remove(), 3200);
  };
  const failed = (e) => say(ERR[e.message] || "That didn't work. Please try again.");
  const math = (el) => window.renderMathInElement && renderMathInElement(el, { delimiters: [{ left: "$$", right: "$$", display: true },
    { left: "\\[", right: "\\]", display: true }, { left: "$", right: "$", display: false }, { left: "\\(", right: "\\)", display: false }], throwOnError: false });
  /** Markdown -> safe HTML; maths is set aside first so nothing touches it, then KaTeX draws it. */
  function md(text) {
    const keep = [];
    const src = String(text).replace(/\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+?\$/g, (m) => { keep.push(m); return "MATHSLOT" + (keep.length - 1) + "X"; });
    const html = window.marked && window.DOMPurify ? DOMPurify.sanitize(marked.parse(src, { breaks: true, mangle: false, headerIds: false }),
      { FORBID_TAGS: ["style", "form", "input", "textarea", "button"] }) : esc(src);
    return html.replace(/MATHSLOT(\d+)X/g, (_, k) => esc(keep[+k]));
  }
  function ago(ms) {
    const m = Math.round((Date.now() - ms) / 60000);
    if (m < 1) return "just now";
    if (m < 60) return m + " min";
    if (m < 1440) return Math.round(m / 60) + " h";
    if (m < 43200) return Math.round(m / 1440) + " d";
    return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  const nm = (s) => String(s || "").replace(/\S+/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
  const plural = (n, w, ws) => `${n} ${n === 1 ? w : ws || w + "s"}`;
  const url = (slug) => (CFG.problems || "/problems/") + encodeURIComponent(slug) + "/";
  const hello = () => window.cohortHello || Promise.resolve(null);

  // -- cards, statements, comments -------------------------------------------------------------------------------
  const pages = new Map(); // a problem's statement is read from its own static page, only when a card shows it
  function statement(el, slug) {
    if (!pages.has(slug)) pages.set(slug, fetch(`/static/s/${encodeURIComponent(slug)}.html?v=${CFG.v}`)
      .then((r) => (r.ok ? r.text() : "")).catch(() => ""));
    pages.get(slug).then((h) => { el.innerHTML = h; el.hidden = !h; math(el); });
  }
  function card(p, style, full) {
    const me = auth.me() || { id: -1 }, a = p.author, own = me.id === a.id;
    const el = document.createElement("article");
    el.className = full ? "fpost blog-post" : "fcard";
    const who = `<a class="who" href="/dashboard/#${a.id}">${esc(nm(a.name))}</a> ${a.owner ? '<span class="tag">Teacher</span>' : `<span class="lvl">Lv ${a.level.n} · ${esc(a.level.name)}</span>`}`;
    const clap = `<button type="button" class="act${p.myClaps ? " on" : ""}" data-clap${own || me.owner ? " disabled" : ""}>👏 <b>${p.claps}</b></button>`;
    el.innerHTML = full
      ? `<p class="kicker"><a href="/feed/">← Feed</a></p><h1>${esc(p.title)}</h1>
         <p class="byline">${who} · ${ago(p.created)}${p.edited ? " · edited" : ""}</p><div class="statement" hidden></div>
         <div class="post-body">${md(p.body)}</div>
         <div class="post-foot"><div class="acts">${clap}${own || me.owner ? '<button type="button" class="act" data-drop>Delete</button>' : ""}<a class="act read" href="${url(p.problem)}${own ? "#solve" : ""}">${own ? "Edit" : "Solve this problem"} →</a></div>
         ${me.owner && !own ? `<form class="grading"><label>Grade <select>${[...Array(11).keys()].map((n) => `<option${n === (p.grade ?? 10) ? " selected" : ""}>${n}</option>`).join("")}</select></label><textarea rows="2" placeholder="Feedback (everyone sees its first lines)">${esc(p.feedback)}</textarea><button type="submit" class="btn small">Save grade</button></form>` : ""}
         <div class="cbox"></div></div>`
      : `<header class="chead">${a.id === 3 ? '<img class="av" src="/assets/img/kali/mahakali-avatar.webp" alt="" loading="lazy">' : `<span class="av">${esc(nm(a.name)[0] || "?")}</span>`}<div><div>${who}</div><span class="muted">${ago(p.created)}</span></div></header>
         ${style === "excerpt" ? "" : `<h2><a href="/feed/#post-${p.id}">${esc(p.title)}</a></h2>`}
         ${style === "problem" ? '<div class="statement" hidden></div>' : ""}<div class="excerpt${style === "compact" ? " short" : ""}"><div>${md(p.body)}</div></div>
         <div class="acts">${clap}<button type="button" class="act" data-talk-open>💬 <span data-count>${plural(p.replies, "comment")}</span></button><a class="act read" href="/feed/#post-${p.id}">Read →</a></div>
         <div class="cbox" hidden></div>`;
    if (!full) el.onclick = (e) => { // anywhere on the card opens the post (its buttons, links and comments keep their own job)
      if (!e.target.closest("a, button, form, .cbox") && !String(getSelection())) location.href = "/feed/#post-" + p.id;
    };
    const st = el.querySelector(".statement");
    if (st) statement(st, p.problem);
    math(el);
    el.querySelector("[data-clap]").onclick = async (e) => {
      const b = e.currentTarget;
      try { const r = await call("POST", "/clap", { post: p.id, n: 1 }); b.querySelector("b").textContent = r.claps; b.classList.add("on"); } catch (err) { failed(err); }
    };
    const drop = el.querySelector("[data-drop]"), gf = el.querySelector("form.grading");
    if (drop) drop.onclick = async () => {
      if (!confirm("Delete this solution?")) return;
      try { await call("DELETE", "/posts/" + p.id); store.set("kept_feed", null); location.href = "/feed/"; } catch (err) { failed(err); }
    };
    if (gf) gf.onsubmit = async (e) => {
      e.preventDefault();
      try { await call("POST", "/grade", { post: p.id, claps: +gf.querySelector("select").value, feedback: gf.querySelector("textarea").value }); say("Grade saved."); location.reload(); }
      catch (err) { failed(err); }
    };
    const box = el.querySelector(".cbox"), open = el.querySelector("[data-talk-open]");
    if (open) open.onclick = () => { box.hidden = !box.hidden; if (!box.hidden) comments(box, p, el); };
    return el;
  }
  const writeBox = (ph) => `<form class="cform"><textarea rows="1" maxlength="1000" placeholder="${ph}"></textarea><button type="submit" class="btn small">Post</button></form>`;
  // Srijit's grade and feedback is the first comment, in orange, on the post itself (never in the feed's cards)
  const pinned = (p) => p.grade == null && !p.feedback ? "" : `<li class="pin"><div class="bubble"><b>Srijit</b> <span class="tag">Teacher</span>
      ${p.grade != null ? `<span class="graded">👏 ${p.grade}/10</span>` : ""}${p.feedback ? `<div class="crop">${md(p.feedback)}</div>` : ""}</div></li>`;
  /** Long comments are cut to a few lines, so more of the conversation shows; "more" opens one. */
  const crop = (box) => box.querySelectorAll(".crop").forEach((x) => {
    if (x.scrollHeight <= x.clientHeight + 4) return;
    x.classList.add("cut");
    const b = Object.assign(document.createElement("button"), { type: "button", className: "linkish more", textContent: "… more" });
    b.onclick = (e) => { e.stopPropagation(); b.textContent = x.classList.toggle("open") ? "less" : "… more"; };
    x.after(b);
  });
  async function comments(box, p, root, given) {
    const pid = p.id, first = root.classList.contains("fpost") ? pinned(p) : "";
    const paint = (list) => {
      const me = auth.me(), kids = {}, ids = new Set(list.map((c) => c.id));
      list.forEach((c) => (kids[ids.has(c.parent) ? c.parent : 0] ||= []).push(c));
      const one = (c, depth) => {
        const below = (kids[c.id] || []).map((k) => one(k, depth + 1)).join("");
        if (c.deleted && !below) return "";
        return `<li data-c="${c.id}">${c.deleted ? '<p class="muted">Comment deleted.</p>' : `<div class="bubble"><a class="who" href="/dashboard/#${c.user}">${esc(nm(c.name))}</a>${c.owner ? ' <span class="tag">Teacher</span>' : ""}<div class="crop">${md(c.body)}</div></div>
          <div class="cmeta"><button type="button" class="linkish" data-reply>Reply</button><span>${ago(c.created)}</span>${me.id === c.user || me.owner ? '<button type="button" class="linkish" data-del>Delete</button>' : ""}</div>`}
          <div class="replybox"></div>${below ? `<ul class="${depth < 3 ? "nest" : ""}">${below}</ul>` : ""}</li>`;
      };
      // in a feed card his comment is counted but not shown: a line leads to it
      const there = !first && p.noted ? `<li><a class="muted" href="/feed/#post-${pid}">Srijit commented · read it on the post →</a></li>` : "";
      box.innerHTML = `<ul class="thread">${first}${there}${(kids[0] || []).map((c) => one(c, 0)).join("")}</ul>${writeBox("Write a comment…")}`;
      math(box);
      crop(box);
      const n = root.querySelector("[data-count]");
      if (n) n.textContent = plural(list.filter((c) => !c.deleted).length + (first || p.noted ? 1 : 0), "comment");
    };
    const load = async () => paint((await call("GET", "/post?id=" + pid)).comments);
    box.onclick = async (e) => {
      const li = e.target.closest("li");
      if (e.target.closest("[data-reply]")) {
        const slot = li.querySelector(".replybox");
        slot.innerHTML = slot.innerHTML ? "" : writeBox("Reply…");
        const ta = slot.querySelector("textarea"); if (ta) ta.focus();
      } else if (e.target.closest("[data-del]") && confirm("Delete this comment?")) {
        try { await call("DELETE", "/comments/" + li.dataset.c); await load(); } catch (err) { failed(err); }
      }
    };
    box.onsubmit = async (e) => {
      e.preventDefault();
      const form = e.target, btn = form.querySelector("button"), li = form.closest("li");
      btn.disabled = true;
      try { await call("POST", `/posts/${pid}/comments`, { body: form.querySelector("textarea").value, parent: li ? +li.dataset.c : undefined }); await load(); }
      catch (err) { failed(err); btn.disabled = false; }
    };
    if (given) paint(given); else { box.innerHTML = '<p class="muted">Loading…</p>'; await load().catch(failed); }
  }

  // -- the feed ------------------------------------------------------------------------------------------------------
  const SORTS = [["new", "New"], ["top", "Top"]], STYLES = [["compact", "Compact"], ["problem", "Problem first"]];
  async function feed() {
    const m = location.hash.match(/^#post-(\d+)$/);
    if (m) {
      const h = first ? await hello() : null;
      first = false;
      const d = h && h.post ? h.post : await call("GET", "/post?id=" + m[1]);
      const el = card(d.post, "", true);
      feedBox.replaceChildren(el);
      comments(el.querySelector(".cbox"), d.post, el, d.comments);
      window.scrollTo(0, 0);
      return;
    }
    const sort = store.get("feed_sort") === "top" ? "top" : "new", style = store.get("feed_view") === "problem" ? "problem" : "compact";
    const name = (list, k) => list.find((x) => x[0] === k)[1];
    const group = (label, list, attr, on) => `<div><span class="muted">${label}</span><div class="seg">${list.map(([k, n]) => `<button type="button" data-${attr}="${k}" aria-pressed="${k === on}">${n}</button>`).join("")}</div></div>`;
    feedBox.innerHTML = `<details class="filter"><summary aria-label="Filter the feed">${name(SORTS, sort)} · ${name(STYLES, style)} ▾</summary>
      <div class="menu-pop">${group("Sort", SORTS, "sort", sort)}${group("Cards", STYLES, "style", style)}</div></details>
      <div class="cards"><p class="soon">Loading…</p></div><button type="button" class="btn ghost small" hidden>Older solutions</button>`;
    const cards = feedBox.querySelector(".cards"), more = feedBox.querySelector("button.btn");
    feedBox.querySelector(".menu-pop").onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.sort) store.set("feed_sort", b.dataset.sort); else store.set("feed_view", b.dataset.style);
      feed().catch(failed);
    };
    let page = 0;
    const add = (d) => {
      d.posts.forEach((p) => cards.appendChild(card(p, style)));
      cards.querySelectorAll(".excerpt").forEach((x) => x.classList.toggle("cut", x.scrollHeight > x.clientHeight + 4));
      more.hidden = !d.more;
    };
    const kept = store.get("kept_feed");
    if (kept && kept.sort === sort) { cards.textContent = ""; add(kept.d); }
    const h = first ? await hello() : null;
    first = false;
    const d = h && h.feed ? h.feed : await call("GET", "/feed?sort=" + sort);
    store.set("kept_feed", { sort, d });
    if (!(kept && kept.sort === sort && JSON.stringify(kept.d) === JSON.stringify(d))) { cards.textContent = ""; add(d); } // don't redraw what hasn't changed
    more.onclick = () => call("GET", `/feed?sort=${sort}&page=${++page}`).then(add).catch(failed);
  }
  let first = true;

  // -- signed out: the newest solutions can be looked over; opening anything asks to sign in ----------------------
  async function visitors() {
    feedBox.innerHTML = '<div class="cards"><p class="soon">Loading…</p></div><button type="button" class="btn accent small">Sign in to see more</button>';
    feedBox.addEventListener("click", (e) => { // before the cards' own handlers
      if (!e.target.closest(".fcard, button")) return;
      e.preventDefault(); e.stopImmediatePropagation(); auth.signIn();
    }, true);
    const d = await (await fetch(API + "/feed")).json(), cards = feedBox.querySelector(".cards");
    if (!d.ok) throw new Error(d.error);
    cards.textContent = "";
    d.posts.forEach((p) => cards.appendChild(card(p, "compact")));
    cards.querySelectorAll(".excerpt").forEach((x) => x.classList.toggle("cut", x.scrollHeight > x.clientHeight + 4));
  }

  // -- a problem's own page: everyone's solutions under it ------------------------------------------------------
  async function solutions() {
    solBox.innerHTML = '<div class="cards"><p class="soon">Loading…</p></div><button type="button" class="btn ghost small" hidden>Older solutions</button>';
    const cards = solBox.querySelector(".cards"), more = solBox.querySelector("button"), slug = solBox.dataset.solutions;
    let page = 0;
    const add = (d) => {
      if (d.video !== undefined) { const t = document.querySelector('.actions [data-gate="tutorial"]'); if (t) t.hidden = !d.video; }
      d.posts.forEach((p) => cards.appendChild(card(p, "excerpt")));
      cards.querySelectorAll(".excerpt").forEach((x) => x.classList.toggle("cut", x.scrollHeight > x.clientHeight + 4));
      more.hidden = !d.more;
    };
    const h = await hello();
    const d = h && h.feed ? h.feed : await call("GET", "/feed?p=" + encodeURIComponent(slug));
    cards.textContent = "";
    add(d);
    if (!d.posts.length) cards.innerHTML = '<p class="muted">No solutions yet. Be the first.</p>';
    more.onclick = () => call("GET", `/feed?p=${encodeURIComponent(slug)}&page=${++page}`).then(add).catch(failed);
  }

  function tutorialLink(slug) {
    const actions = document.querySelector(".actions");
    if (!actions) return;
    const write = actions.querySelector('[data-gate="solve"]'), tut = actions.querySelector('[data-gate="tutorial"]');
    if (write) write.hidden = true;
    const open = Object.assign(document.createElement("button"), { type: "button", className: "btn accent", textContent: "Tutorial link" });
    const form = Object.assign(document.createElement("form"), { className: "tutlink", hidden: true,
      innerHTML: '<input type="url" aria-label="YouTube link" placeholder="YouTube link"><button type="submit" class="btn small">Save</button><button type="button" class="linkish" data-remove>Remove</button>' });
    const input = form.querySelector("input"), remove = form.querySelector("[data-remove]");
    actions.prepend(open);
    actions.after(form);
    const save = async (link) => {
      try {
        const { url: saved } = await call("POST", "/videos", { problem: slug, url: link });
        if (tut) tut.hidden = !saved;
        form.hidden = true;
        toast(saved ? "Link saved." : "Link removed.");
      } catch (e) { toast(e.message === "link" ? "That isn't a YouTube link." : "Couldn't save it. Try again."); }
    };
    open.onclick = async () => {
      form.hidden = !form.hidden;
      if (form.hidden) return;
      input.value = ""; remove.hidden = true; input.focus();
      try { // the link it has now, to change it
        const d = await call("GET", "/content?p=" + encodeURIComponent(slug));
        if (d.video_url && !input.value) { input.value = d.video_url; remove.hidden = false; }
      } catch (e) { /* none to show */ }
    };
    form.onsubmit = (e) => { e.preventDefault(); if (input.value.trim()) save(input.value); };
    remove.onclick = () => { if (confirm("Remove the video from this problem?")) save(""); };
  }

  // -- problems by topic -------------------------------------------------------------------------------------------
  const noted = new Map(); // a topic's notes are read from their own page, once
  function notes(key, el) {
    if (!noted.has(key)) noted.set(key, fetch(`/topic-notes/${key}/`).then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((h) => new DOMParser().parseFromString(h, "text/html").querySelector(".tnotes").innerHTML));
    noted.get(key).then((h) => { el.innerHTML = h; math(el); },
      () => { noted.delete(key); el.innerHTML = '<p class="soon">Couldn\'t load the notes. Please try again.</p>'; });
  }
  async function topics() {
    const lists = await fetch("/static/topics.json?v=" + CFG.v).then((r) => r.json());
    const asked = location.hash.match(/^#([a-z0-9-]+)\/(easy|hard|notes)$/); // from a topic's notes
    if (asked) { store.set("topic", asked[1]); store.set("topic_level", asked[2]); history.replaceState(null, "", location.pathname); }
    let solved = new Set((auth.token() && store.get("kept_solved")) || []); // the list shows at once; the ticks follow
    const paint = () => {
      const t = lists.find((l) => l.key === store.get("topic")) || lists[0];
      // Notes is the third choice beside Easy and Hard: the same page, the notes where the problems were
      const asked = store.get("topic_level"), level = asked === "hard" || (asked === "notes" && t.notes) ? asked : "easy";
      const shown = t.items.filter((i) => i.level === level);
      let section = "";
      topicsBox.innerHTML = `<div class="pickrow"><label class="topic"><select aria-label="Topic">${lists.map((l) => `<option value="${l.key}"${l === t ? " selected" : ""}>${esc(l.name)}</option>`).join("")}</select></label>
        <div class="seg">${["easy", "hard"].map((v) => `<button type="button" data-level="${v}" aria-pressed="${v === level}">${v === "easy" ? "Easy" : "Hard"}</button>`).join("")}${t.notes ? `<button type="button" data-level="notes" aria-pressed="${level === "notes"}">Notes</button>` : ""}</div></div>
        ${level === "notes" ? '<article class="tnotes"><p class="soon">Loading…</p></article>' : `<p class="muted">${auth.token() ? `${shown.filter((i) => solved.has(i.slug)).length} of ${shown.length} solved` : plural(shown.length, "problem")}</p>
        ${shown.map((i) => `${i.section === section ? "" : `<h3>${esc((section = i.section))}</h3>`}<a class="prow" href="${url(i.slug)}"><span class="done">${solved.has(i.slug) ? "✓" : ""}</span><b>${esc(i.title)}</b></a>`).join("")}`}`;
      if (level === "notes") notes(t.key, topicsBox.querySelector(".tnotes"));
      topicsBox.querySelector("select").onchange = (e) => { store.set("topic", e.target.value); paint(); };
      topicsBox.querySelector(".seg").onclick = (e) => { const v = e.target.dataset.level; if (v) { store.set("topic_level", v); paint(); } };
    };
    paint();
    if (!auth.token()) return;
    const h = await hello();
    if (!h || !h.profile) return;
    const now = h.profile.solved.map((s) => s.problem);
    store.set("kept_solved", now);
    if (now.length !== solved.size || now.some((s) => !solved.has(s))) { solved = new Set(now); paint(); }
  }

  auth.ready.then(() => {
    if (topicsBox) return topics();
    if (solBox) {
      if (!auth.token()) return; // cohort.js shows the sign-in popup
      // writing is on its own page, in the blog's editor
      const write = "/write/#" + solBox.dataset.solutions;
      // Srijit's own account doesn't write here (he writes as MahaKali): in its place, the problem's Tutorial link
      if (auth.me() && auth.me().owner) { tutorialLink(solBox.dataset.solutions); return solutions(); }
      if (location.hash === "#solve") return location.replace(write);
      document.addEventListener("click", (e) => {
        if (!e.target.closest('.actions [data-gate="solve"]')) return;
        e.preventDefault(); e.stopImmediatePropagation(); location.href = write;
      }, true);
      return solutions();
    }
    if (!auth.token()) {
      if (/^#post-\d+$/.test(location.hash)) { feedBox.innerHTML = ""; return; } // a single post asks to sign in (cohort.js)
      return visitors();
    }
    window.addEventListener("hashchange", () => feed().catch(failed));
    return feed();
  }).catch(() => { (feedBox || topicsBox || solBox).innerHTML = '<p class="soon">Couldn\'t load. Please reload the page.</p>'; });
  document.addEventListener("click", (e) => document.querySelectorAll(".filter[open]").forEach((f) => { if (!f.contains(e.target) && e.target.isConnected) f.open = false; }));
})();
