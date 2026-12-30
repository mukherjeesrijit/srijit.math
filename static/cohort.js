// Fall 2026 cohort pages: sign-in ("Continue with Google"), the learner count and a rotating "<name> joined.",
// and the Video panel. Everything goes through the Cloudflare Worker (window.COHORT.community); the Apps Script is no
// longer used (2026-10-30). Other scripts use window.srijitAuth (ready, token, me, signIn, clear, setMe).
(function () {
  const CFG = window.COHORT || {};
  const CF = CFG.community, GOOGLE = CFG.google;
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  let token = store.get("community_token"), me = store.get("community_me"); // the Worker's sign-in
  if (!token || !me) { token = null; me = null; }
  store.set("cohort_user", null); // the old Apps Script sign-in: no longer used
  store.set("cohort_vid", null); // the old visitor number: visits are no longer logged (2026-10-30)

  // One broken formula in a post (a KaTeX crash, not a parse error) must not stop the page: it becomes an ordinary
  // maths error, shown as text. Sai's alg-2 post (\begin\ …) broke the whole discussion this way (2026-11-06).
  const guardKatex = () => {
    const k = window.katex;
    if (k && !k.render.guarded) {
      const render = k.render;
      k.render = function (tex, el, opts) {
        try { return render.call(this, tex, el, opts); } catch (e) {
          if (e instanceof k.ParseError) throw e;
          throw new k.ParseError(String((e && e.message) || e));
        }
      };
      k.render.guarded = true;
    }
    return true;
  };
  // cohort.js now loads before KaTeX (2026-11-09), so the page's one request ("/hello") starts at once instead of after
  // ~350 KB of libraries; maths asked for before KaTeX is there waits for the page's load event.
  const math = (el) => {
    if (!el) return;
    if (!window.renderMathInElement) { if (document.readyState !== "complete") window.addEventListener("load", () => math(el), { once: true }); return; }
    if (guardKatex()) renderMathInElement(el, {
      delimiters: [{ left: "$$", right: "$$", display: true }, { left: "\\[", right: "\\]", display: true },
                   { left: "$", right: "$", display: false }, { left: "\\(", right: "\\)", display: false }],
      throwOnError: false });
  };
  // One trip, not two (2026-11-16): sent as plain text with the sign-in inside, so the browser doesn't first ask the
  // Worker for permission (a preflight: a whole extra round trip). The Worker reads it as the same request.
  const cf = (path, body, auth) => fetch(CF + path, { method: "POST", headers: { "content-type": "text/plain" },
    body: JSON.stringify({ t: auth && token ? token : null, m: body ? "POST" : "GET", b: body || null }) })
    .then((r) => r.json().then((d) => Object.assign({ status: r.status }, d)));
  const toast = (msg) => {
    const t = Object.assign(document.createElement("div"), { className: "toast", textContent: msg });
    document.body.appendChild(t); setTimeout(() => t.remove(), 3200);
  };
  const signedIn = () => !!token;
  const nm = (s) => String(s || "").replace(/\S+/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()); // "JAYANT" -> "Jayant"
  const shownName = () => (me && nm(me.name)) || "You";
  function keep(d) { token = d.token; me = d.me; store.set("community_token", token); store.set("community_me", me); }
  function clear() {
    token = null; me = null;
    ["community_token", "community_me", "last_latest_in", "kept_profiles", "kept_threads", "last_profile", "kept_feed", "kept_solved"].forEach((k) => store.set(k, null)); // and what was signed-in only:
    try { Object.keys(localStorage).filter((k) => /^(bell|chat|inbox)_/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* private mode */ }
    refresh();
    if (CF) loadGoogle(); // signed out now: they'll need the sign-in button
    gate();
  }

  // -- signing in: "Continue with Google" ------------------------------------------------------------------
  const modal = document.querySelector(".modal");
  const gbox = modal.querySelector(".google");
  let googleReady = false;
  // Google's sign-in script (2026-11-03): loaded only for someone who isn't signed in (or when a sign-in has run out),
  // so a signed-in learner's pages don't fetch and run it at all
  let googleScript = null;
  function loadGoogle() {
    if (googleScript || !GOOGLE || (window.google && window.google.accounts)) return;
    googleScript = Object.assign(document.createElement("script"), { src: "https://accounts.google.com/gsi/client", async: true });
    googleScript.onload = () => { if (!modal.hidden && !googleReady) askToEnrol(); landingButton(); }; // the buttons appear as soon as they can
    document.head.appendChild(googleScript);
  }
  function onGoogle(resp) {
    cf("/auth/google", { credential: resp.credential }).then((d) => {
      if (!d.ok) { toast(d.error === "resting" ? "Sign-in is taking a short break. Please try again in a little while."
        : "Google sign-in didn't work. Please try again."); return; }
      keep(d); modal.hidden = true; location.reload(); // every part of the page redraws signed in
    }).catch(() => toast("Couldn't reach the server. Please try again."));
  }
  // the landing page's own "Continue with Google", in its join card
  const inline = document.querySelector("[data-gbtn]");
  function landingButton() {
    if (!inline || inline.dataset.done || !(CF && GOOGLE && window.google && window.google.accounts)) return;
    if (!googleReady) askToEnrol(), (modal.hidden = true); // sets Google up once, without showing the popup
    inline.dataset.done = "1";
    inline.innerHTML = "";
    window.google.accounts.id.renderButton(inline, { theme: "outline", size: "large", text: "continue_with", shape: "pill",
      width: Math.min(300, inline.clientWidth || 300) });
  }
  if (inline) inline.querySelector("[data-join-now]").onclick = () => askToEnrol();
  function askToEnrol() {
    modal.hidden = false;
    if (!(CF && GOOGLE && window.google && window.google.accounts)) {
      gbox.querySelector(".gbtn").innerHTML = '<p class="soon">Loading Google sign-in… If it doesn\'t appear, reload the page.</p>';
      loadGoogle(); // its onload shows the button
      return;
    }
    if (!googleReady) {
      window.google.accounts.id.initialize({ client_id: GOOGLE, callback: onGoogle, ux_mode: "popup" });
      gbox.querySelector(".gbtn").innerHTML = "";
      window.google.accounts.id.renderButton(gbox.querySelector(".gbtn"),
        { theme: "outline", size: "large", text: "continue_with", shape: "pill", width: 300 });
      googleReady = true;
    }
  }
  // A problem, a tutorial and the feed are for members (CFG.feed): signed out, the page stays blurred behind the popup
  // the feed itself can be looked over signed out; one post of it cannot
  const members = CFG.feed && !!(document.querySelector("[data-gate], [data-tutorial], [data-notifications]")
    || (document.querySelector("[data-feed]") && /^#post-\d+$/.test(location.hash)));
  function gate() {
    if (!members || token) return;
    document.documentElement.classList.add("gated");
    document.querySelector("main").inert = true;
    askToEnrol();
  }
  if (CFG.feed && document.querySelector("[data-solutions]")) window.addEventListener("hashchange", () => { if (/^#post-\d+$/.test(location.hash)) location.href = "/feed/" + location.hash; });
  if (CFG.feed) {
    const join = modal.querySelector("[data-join]"), seen = Number((store.get("home_proof") || {}).learners) || 0;
    const built = join ? Number(join.textContent.replace(/\D/g, "")) : 0;
    if (join && seen >= built + 100) join.textContent = `Join ${(Math.floor(seen / 100) * 100).toLocaleString("en-US")}+ members`;
    // Google refuses to sign in inside some apps' own browsers (Instagram, Facebook): say what to do
    if (/Instagram|FBAN|FBAV|Line\//.test(navigator.userAgent)) gbox.querySelector(".gbtn").insertAdjacentHTML("afterend",
      '<p class="muted">If Google sign-in doesn\'t open here, choose “Open in browser” from the ⋯ menu.</p>');
    document.querySelectorAll(".tabs a").forEach((a) => a.classList.toggle("on", location.pathname.startsWith(a.getAttribute("href"))));
  }
  const dismiss = () => { if (document.documentElement.classList.contains("gated")) location.href = "/"; else modal.hidden = true; };
  modal.querySelectorAll("[data-close]").forEach((b) => (b.onclick = dismiss));
  modal.addEventListener("click", (e) => { if (e.target === modal && !document.documentElement.classList.contains("gated")) modal.hidden = true; });
  document.querySelectorAll("[data-enrol]").forEach((b) => (b.onclick = () => !signedIn() && askToEnrol()));
  if (!token && CF) { // signed out: have the button ready for when they press Enroll, but only once the page itself has
    // loaded (2026-11-13: Google's 100 KB script competed with the page on first visits from phones; Enroll still loads it at once)
    const soon = () => ("requestIdleCallback" in window ? requestIdleCallback(loadGoogle, { timeout: 3000 }) : setTimeout(loadGoogle, 1500));
    if (document.readyState === "complete") soon(); else window.addEventListener("load", soon, { once: true });
  }

  // -- the ☰ menu: Dashboard, Roadmap, Books -------------------------------------------------------------------
  const menuBtn = document.querySelector("[data-menu]"), menuList = document.querySelector(".menulist");
  if (menuBtn && menuList) {
    const close = () => { menuList.hidden = true; menuBtn.setAttribute("aria-expanded", "false"); };
    menuBtn.onclick = (e) => { e.stopPropagation(); const open = menuList.hidden; menuList.hidden = !open; menuBtn.setAttribute("aria-expanded", String(open)); };
    document.addEventListener("click", (e) => { if (!menuList.hidden && !e.target.closest(".menu")) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    menuList.querySelector("a").addEventListener("click", (e) => { if (!signedIn()) { e.preventDefault(); close(); askToEnrol(); } }); // Dashboard
  }

  // -- the two levels (2026-11-03): "Start solving" leads to /start/, which asks which one; a level's link (there, and
  // the switch at the top of a problem) leads back to the problem you were last on in it. Kept in this browser only.
  const here = document.querySelector("[data-here]");
  if (here) { store.set("level", here.dataset.here); store.set("level_" + here.dataset.here, location.pathname); }
  document.querySelectorAll("a[data-level]:not([aria-current])").forEach((a) => {
    const last = store.get("level_" + a.dataset.level);
    if (typeof last !== "string" || !last.startsWith(CFG.problems || "/problems/")) return;
    a.href = last; // no "Continue →" label (Srijit, 2026-11-23); the tile just resumes
  });

  const ready = Promise.resolve().then(() => refresh());
  window.cohortReady = ready;

  function refresh() {
    // the Blog menu item: everyone sees it once a post is published (the page says so); Srijit always, to write
    document.querySelectorAll("[data-blog]").forEach((a) => {
      if (me && me.owner) { a.hidden = false; a.href = "/blog/write/"; }
    });
    document.querySelectorAll("[data-enrol]").forEach((b) => {
      const header = b.classList.contains("enrol");
      b.classList.toggle("done", signedIn());
      b.textContent = signedIn() ? (header ? shownName() : "You're enrolled ✓") : (header ? "Enroll" : "Enroll for free");
      if (header) b.hidden = signedIn(); // signed in, "Dashboard" in the menu goes to the same place
      if (header && CFG.feed && !signedIn()) b.textContent = "Sign in";
    });
    const face = document.querySelector(".top .me"); // the feed look: your initial opens the dashboard
    if (face) {
      face.hidden = !signedIn();
      // only the MahaKali account (user 3) has a picture; everyone else shows their initial
      const own = me && me.id === 3 ? '<img class="av" src="/assets/img/kali/mahakali-avatar.webp" alt="">' : `<b>${shownName()[0].replace(/[<&]/, "?")}</b>`;
      face.innerHTML = `${own}<span>Dashboard</span>`;
    }
    if (CFG.feed && me && !me.owner) document.body.classList.add("own-words"); // guard.js: no pasting from outside
    document.querySelectorAll("[data-guard]").forEach((el) => el.classList.toggle("locked", !signedIn()));
  }

  // -- one request per page ("/hello"): everything this page shows -----------------------------------------------
  // (the learner count, the sidebar counts, the latest posts, the bell's number, the problem's ♥ and my solution,
  // and for the adaptive path, my record).
  // community.js reads it from window.cohortHello. Nothing polls: Cloudflare counts every request.
  const enrolled = document.querySelector("[data-enrolled]");
  const ticker = document.querySelector("[data-ticker]");
  const discuss = document.querySelector("[data-discuss]");
  const want = [];
  const talk = document.querySelector("[data-talk]");
  if (enrolled || ticker) want.push("stats");
  if (talk) want.push("counts"); // the sidebar's cached counts: their total is the "discussions" number
  if (document.querySelector(".side li a") && !CFG.feed) want.push("counts");
  if (document.querySelector("[data-recent]")) want.push("recent");
  if (document.querySelector("[data-more], [data-path], [data-stuck]")) want.push("path"); // what I've solved, my grades, "Stuck?"
  const profileBox = document.querySelector("[data-profile]");
  if (profileBox && token) want.push("profile"); // the dashboard comes with the page's request (2026-11-03), not a second one
  if (document.querySelector("[data-leaderboard]")) want.push("board"); // and so does the leaderboard
  const blogPost = document.querySelector("main.blog-post [data-love]"); // a blog post: its ❤️ come with the page's request too (not a problem's ♥)
  if (blogPost) want.push("blog");
  // the feed look (CFG.feed): the feed page's first ten, and what the topics page needs, come with the same request
  const onTopics = !!document.querySelector("[data-topics]");
  const onePost = document.querySelector("[data-feed]") && location.hash.match(/^#post-(\d+)$/);
  if (document.querySelector("[data-feed]") && token) want.push(onePost ? "post" : "feed");
  if (onTopics && token) want.push("profile");
  const solutions = document.querySelector("[data-solutions]"); // a problem page's solutions come with its one request
  if (solutions && token) want.push("feed");
  // 💬: the conversation on the messages page, only what's newer than the last message this browser kept (community.js)
  let chatU, chatAfter;
  if (document.querySelector("[data-messages]") && token && me) {
    want.push("chat");
    const m = location.hash.match(/^#u(\d+)$/);
    chatU = me.owner && m ? m[1] : undefined;
    const kept = !me.owner || chatU ? store.get(`chat_${me.id}_${chatU || "srijit"}`) : null; // Srijit's inbox: always whole
    const last = kept && Array.isArray(kept.messages) && kept.messages[kept.messages.length - 1];
    chatAfter = last ? last.id : undefined;
  }
  // a signed-out visitor on a page that shows nothing live (Start, Books, Roadmap, Privacy): no request at all
  // a page the browser prepared ahead (speculation rules, 2026-11-23) asks the Worker only once it is actually shown
  const visible = document.prerendering ? new Promise((r) => document.addEventListener("prerenderingchange", r, { once: true }))
    : Promise.resolve();
  const notesPage = !!document.querySelector("[data-notifications]");
  let since = 0; // the newest notification this browser already has
  if (notesPage) {
    try {
      const kept = JSON.parse(localStorage.getItem("bell_" + JSON.parse(localStorage.getItem("community_me")).id)) || [];
      since = kept.reduce((a, n) => Math.max(a, n.created), 0);
      if (token) want.push("notes");
    } catch (e) { /* signed out, or nothing kept */ }
  }
  const hello = !CF || (!token && !want.length && !discuss) ? Promise.resolve(null) : visible.then(() => cf("/hello", { want,
      problem: discuss ? discuss.dataset.discuss : undefined, u: profileBox ? location.hash.slice(1) || "me" : onTopics ? "me" : undefined, feed_sort: store.get("feed_sort") || "new", post_id: onePost ? onePost[1] : undefined, feed_problem: solutions ? solutions.dataset.solutions : undefined,
      chat_u: chatU, chat_after: chatAfter, blog_post: blogPost ? blogPost.dataset.love : undefined, since: notesPage ? since : undefined }, true))
    .then((d) => { if (d.ok && token && !d.signedIn) clear(); return d.ok ? d : null; }) // a sign-in that has run out
    .catch(() => null);
  window.cohortHello = hello;

  // -- one clock for everything that takes turns: "Machine Learning" / "Quant Finance" (headline and header, .swap)
  // and "<name> joined.", so they change at the same moment, every 2.6 s ------------------------------------------
  const EVERY = 2600;
  const onTick = [() => document.querySelectorAll(".swap").forEach((s) => s.classList.toggle("alt"))];
  setInterval(() => onTick.forEach((f) => f()), EVERY);

  // -- the learner count and "<name> joined" ------------------------------------------------------------------
  // rounded down, so the line never overstates: 2,370 -> "2.3k+" (2.4k+ from 2,400), 116 -> "110+"
  const short = (n) => (n >= 1000 ? Math.floor(n / 100) / 10 + "k+" : String(n));
  const shown = () => Number(enrolled.dataset.n) || 0;
  // The last numbers this browser saw, shown at once, so a refresh doesn't wait for the request (2026-11-09: the line
  // filled in a moment after every refresh). The request then brings them up to date, quietly.
  const proof = store.get("home_proof") || {};
  const setCount = (n) => { if (enrolled && n >= shown()) { enrolled.dataset.n = n; enrolled.textContent = short(n); } };
  const setTalk = (n) => {
    if (!talk || !n) return;
    talk.querySelector("b").textContent = n >= 10 ? Math.floor(n / 10) * 10 + "+" : String(n);
    talk.hidden = false;
  };
  let names = [], k = 0, rolling = false;
  const setNames = (list) => {
    list = (list || []).filter((n) => n.length >= 3).map(nm); // no initials ("Kd")
    if (!ticker || list.length < 2) return;
    names = list; k = 0;
    const slot = ticker.querySelector("b");
    slot.textContent = names[0];
    ticker.hidden = false;
    if (rolling) return;
    rolling = true;
    onTick.push(() => { // on the shared clock, with the headline
      slot.classList.add("fade");
      setTimeout(() => { k = (k + 1) % names.length; slot.textContent = names[k]; slot.classList.remove("fade"); }, 350);
    });
  };
  if (CF && (enrolled || ticker || talk)) {
    setCount(proof.learners || 0); setTalk(proof.talk || 0); setNames(proof.names);
    hello.then((d) => {
      if (!d) return;
      const keep = Object.assign({}, proof);
      if (d.learners) { setCount(d.learners); keep.learners = d.learners; }
      if (d.names && d.names.length >= 2 && !proof.names) setNames(d.names); // already rolling kept names: no jump mid-line
      if (d.names) keep.names = d.names;
      if (talk && d.counts) { keep.talk = Object.values(d.counts).reduce((a, b) => a + b, 0); setTalk(keep.talk); }
      store.set("home_proof", keep);
    });
  }

  // -- Srijit's solution and video for this problem (pinned in the discussion; Video opens below) ------------
  const actions = document.querySelector(".actions");
  const panel = document.querySelector(".panel");
  let content = null;
  let loading = null;
  function load() {
    if (!loading) {
      loading = cf("/content?p=" + encodeURIComponent(actions.dataset.slug || ""), null, true).then((d) => {
        if (d.status === 401) { clear(); loading = null; return null; }
        content = d.ok ? d : {};
        return content;
      }).catch(() => { loading = null; return null; });
    }
    return loading;
  }
  window.cohortContent = () => ready.then(() => (actions && signedIn() ? load() : null)); // used by community.js
  function showVideo() {
    const c = content || {};
    const id = (c.video_url || "").match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
    panel.innerHTML = "<h2>Video</h2>" + (id ? '<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/' +
      id[1] + '" allowfullscreen title="Video"></iframe></div>' : '<p class="soon">The video for this problem is coming soon.</p>');
    panel.hidden = false;
    panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  if (actions) { // Tutorial (2026-11-30): Srijit's video and written solution, as a blog-style page
    actions.addEventListener("click", (e) => {
      if (!e.target.closest('button[data-gate="tutorial"]')) return;
      if (!signedIn()) return askToEnrol();
      location.href = "solution/";
    });
  }
  document.addEventListener("copy", (e) => {
    const node = document.getSelection().anchorNode;
    if (!signedIn() && node && node.parentElement && node.parentElement.closest("[data-guard]")) {
      e.preventDefault(); askToEnrol();
    }
  });

  window.srijitAuth = {
    ready, token: () => token, me: () => me, signIn: askToEnrol, clear,
    setMe(m) { me = m; store.set("community_me", me); refresh(); },
    session: () => null,
  };
  refresh();
  gate();
  math(document.querySelector("main"));
})();
