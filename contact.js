/* =========================================================
   contact.js — multi-platform contact selector
   Add ONE line to index.html, right after <script src="script.js"></script>:
       <script src="contact.js"></script>
   Every "Order on WhatsApp" / "Order This Plan" / "Send via WhatsApp"
   button on the site then opens a selector with WhatsApp, Viber,
   Messenger, Instagram and Call. Your script.js stays untouched.
   ========================================================= */
(function () {
  /* ============ EDIT THESE ============ */
  const CFG = {
    viber: "",                                  // digits only, e.g. 995555000000. Empty = same number as WhatsApp
    messenger: "FACEBOOK_PAGE_USERNAME_HERE",   // the name after facebook.com/  (not set up yet)
    instagram: "",                              // empty = uses INSTAGRAM_URL from script.js (not set up yet)
    showUnset: false                            // false = hide options you haven't set up; true = show them greyed out
  };
  /* ==================================== */

  const isSet = v => !!v && !/HERE|PASTE/i.test(v);
  const digits = v => String(v || "").replace(/\D/g, "");
  // values below come from your script.js (WA_NUMBER, INSTAGRAM_URL, current language)
  const WA = () => (typeof WA_NUMBER !== "undefined" ? WA_NUMBER : "");
  const curLang = () => (typeof lang !== "undefined" ? lang : "ka");
  const igUrl = () => CFG.instagram || (typeof INSTAGRAM_URL !== "undefined" ? INSTAGRAM_URL : "");
  const igUser = () => { const u = igUrl(); if (!isSet(u)) return ""; try { return new URL(u).pathname.split("/").filter(Boolean)[0] || ""; } catch (e) { return ""; } }; // empty if the link has no profile name

  const TX = {
    ka: { title: "როგორ გირჩევნიათ დაკავშირება?", sub: "შეტყობინება წინასწარ მზადდება.", copy: "შეტყობინების კოპირება", copied: "შეტყობინება დაკოპირდა — ჩასვით ჩატში.", fail: "ავტომატურად ვერ დაკოპირდა — გამოიყენეთ ღილაკი „შეტყობინების კოპირება“.", appfail: "აპლიკაცია არ გაიხსნა? შესაძლოა დაყენებული არ გაქვთ — სცადეთ სხვა გზა. შეტყობინება დაკოპირებულია.", notset: "ჯერ არ არის დაყენებული", call: "დარეკვა", close: "დახურვა" },
    en: { title: "How would you like to reach us?", sub: "Your message is prepared for you.", copy: "Copy message", copied: "Message copied — paste it into the chat.", fail: "Couldn't copy automatically — use the \"Copy message\" button.", appfail: "App didn't open? It may not be installed — try another option. The message is copied.", notset: "Not set up yet", call: "Call", close: "Close" },
    ru: { title: "Как вам удобнее связаться?", sub: "Сообщение подготовлено автоматически.", copy: "Скопировать сообщение", copied: "Сообщение скопировано — вставьте его в чат.", fail: "Не удалось скопировать автоматически — нажмите «Скопировать сообщение».", appfail: "Приложение не открылось? Возможно, оно не установлено — выберите другой способ. Сообщение скопировано.", notset: "Пока не настроено", call: "Позвонить", close: "Закрыть" }
  };

  const svg = (inner, fill) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="${fill ? "currentColor" : "none"}" stroke="${fill ? "none" : "currentColor"}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  const ICON = {
    wa: svg('<path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1.2-1.4-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2L9 8.5Z"/>'),
    ms: svg('<path d="M12 3C7 3 3 6.8 3 11.5c0 2.6 1.2 4.8 3.2 6.3V21l3-1.7c.9.2 1.8.4 2.8.4 5 0 9-3.8 9-8.5S17 3 12 3Z"/><path d="M6.8 14l3.5-3.7 2.2 2 3.5-2.8-3.4 3.8-2.2-2-3.6 2.7Z"/>'),
    vb: svg('<path d="M12 3C7.5 3 4 5.5 4 10c0 2.3 1 4.2 2.6 5.5V20l3.2-2c.7.1 1.4.2 2.2.2 4.5 0 8-2.6 8-7.2S16.5 3 12 3Z"/><path d="M9.2 7.5c0 3 2.3 5.3 5.3 5.3l.9-1.1-1.6-.8-.8.6c-.8-.3-1.6-1.1-1.9-1.9l.6-.8-.8-1.6-1.7.3Z"/>'),
    ig: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6" fill="currentColor"/>'),
    tel: svg('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>')
  };

  /* ---------- styles (use the site's own theme colours) ---------- */
  const css = document.createElement("style");
  css.textContent = `
  .cx-wrap{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:16px}
  .cx-back{position:absolute;inset:0;background:rgba(5,8,14,.55);backdrop-filter:blur(6px)}
  .cx-box{position:relative;width:100%;max-width:440px;max-height:92vh;overflow:auto;background:var(--bg,#0B0F17);color:var(--text,#fff);border:1px solid var(--line,rgba(255,255,255,.12));border-radius:22px;padding:28px 24px;box-shadow:0 40px 80px -30px rgba(0,0,0,.6);font-family:inherit}
  .cx-x{position:absolute;right:16px;top:12px;background:none;border:0;font-size:1.5rem;color:var(--mute,#9AA6BD);cursor:pointer}
  .cx-box h2{font-size:1.4rem;line-height:1.25;text-align:center;margin:4px 24px 6px;font-weight:800}
  .cx-sub{text-align:center;color:var(--mute,#9AA6BD);font-size:.9rem;margin-bottom:20px}
  .cx-list{display:grid;gap:10px}
  .cx-opt{display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:13px 16px;border-radius:14px;border:1px solid var(--line,rgba(255,255,255,.12));background:var(--card-solid,#131A29);color:inherit;font:inherit;font-weight:600;cursor:pointer;transition:transform .2s,border-color .2s}
  .cx-opt:hover:not(:disabled){transform:translateY(-2px);border-color:var(--blue,#3B82F6)}
  .cx-opt:disabled{opacity:.45;cursor:not-allowed}
  .cx-opt .n{flex:1}.cx-opt small{display:block;font-weight:400;font-size:.75rem;color:var(--mute,#9AA6BD)}
  .cx-opt .a{color:var(--mute,#9AA6BD)}
  .cx-msg{margin-top:18px;padding:14px;border-radius:12px;background:var(--card-solid,#131A29);border:1px solid var(--line,rgba(255,255,255,.12));font-size:.85rem;color:var(--mute,#9AA6BD);white-space:pre-line}
  .cx-copy{width:100%;margin-top:10px;padding:11px;border-radius:12px;border:1px solid var(--line,rgba(255,255,255,.12));background:none;color:inherit;font:inherit;font-weight:700;cursor:pointer}
  .cx-copy:hover{border-color:var(--blue,#3B82F6)}
  .cx-note{margin-top:10px;text-align:center;font-size:.85rem;color:var(--green,#10B981)}`;
  document.head.appendChild(css);

  /* ---------- helpers ---------- */
  const nativeOpen = window.open.bind(window);
  const copyText = async txt => {
    try { await navigator.clipboard.writeText(txt); return true; }
    catch (e) {
      try { const a = document.createElement("textarea"); a.value = txt; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select(); const ok = document.execCommand("copy"); a.remove(); return ok; }
      catch (_) { return false; }
    }
  };

  let root = null, keyH = null;
  function close() {
    if (root) { root.remove(); root = null; }
    document.body.style.overflow = "";
    if (keyH) { document.removeEventListener("keydown", keyH); keyH = null; }
  }

  function openModal(msg) {
    close();
    const t = TX[curLang()] || TX.ka;
    const waNum = digits(WA());
    const vb = digits(CFG.viber) || waNum;
    const all = [
      { id: "wa", name: "WhatsApp", ok: !!waNum, color: "#25D366", href: `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}` },
      { id: "vb", name: "Viber", ok: !!vb, color: "#8F7BFF", href: `viber://chat?number=%2B${vb}`, copy: 1, app: 1 },
      { id: "ms", name: "Messenger", ok: isSet(CFG.messenger), color: "#3B9BFF", href: `https://m.me/${CFG.messenger}`, copy: 1 },
      { id: "ig", name: "Instagram", ok: !!igUser(), color: "#F0509B", href: `https://ig.me/m/${igUser()}`, copy: 1 },
      { id: "tel", name: t.call, ok: !!waNum, color: "var(--blue,#3B82F6)", href: `tel:+${waNum}`, tel: 1 }
    ].filter(c => c.ok || CFG.showUnset);

    root = document.createElement("div");
    root.className = "cx-wrap";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.innerHTML = `<div class="cx-back"></div><div class="cx-box">
      <button class="cx-x" aria-label="${t.close}">✕</button>
      <h2>${t.title}</h2><p class="cx-sub">${t.sub}</p>
      <div class="cx-list">${all.map((c, i) => `<button class="cx-opt" data-i="${i}" ${c.ok ? "" : "disabled"}>
        <span style="color:${c.color};display:grid">${ICON[c.id]}</span>
        <span class="n">${c.name}${c.ok ? "" : `<small>${t.notset}</small>`}</span><span class="a">→</span></button>`).join("")}</div>
      <div class="cx-msg"></div>
      <button class="cx-copy">${t.copy}</button>
      <p class="cx-note" role="status"></p></div>`;
    root.querySelector(".cx-msg").textContent = msg;
    document.body.appendChild(root);
    document.body.style.overflow = "hidden";

    const note = root.querySelector(".cx-note");
    const doCopy = () => copyText(msg).then(ok => { note.textContent = ok ? t.copied : t.fail; });
    root.querySelector(".cx-back").addEventListener("click", close);
    root.querySelector(".cx-x").addEventListener("click", close);
    root.querySelector(".cx-copy").addEventListener("click", doCopy);
    keyH = e => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", keyH);
    root.querySelector(".cx-x").focus();

    root.querySelectorAll(".cx-opt").forEach(b => b.addEventListener("click", () => {
      const c = all[+b.dataset.i];
      if (!c.ok) return;
      if (c.copy) doCopy();
      if (c.tel) { window.location.href = c.href; return; }
      if (c.app) {
        let left = false;
        const v = () => { if (document.hidden) left = true; };
        document.addEventListener("visibilitychange", v);
        window.addEventListener("blur", () => { left = true; }, { once: true });
        setTimeout(() => { document.removeEventListener("visibilitychange", v); if (!left) note.textContent = t.appfail; }, 1800);
        window.location.href = c.href; return;
      }
      nativeOpen(c.href, "_blank", "noopener");
    }));
  }

  /* ---------- hook every existing WhatsApp button ---------- */
  const msgFrom = u => { try { return new URL(u).searchParams.get("text") || ""; } catch (e) { return ""; } };

  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    openModal(msgFrom(a.href));
  }, true);

  window.open = function (u, ...rest) {   // the quick-quote form uses window.open
    if (typeof u === "string" && u.startsWith("https://wa.me/")) { openModal(msgFrom(u)); return null; }
    return nativeOpen(u, ...rest);
  };
})();
