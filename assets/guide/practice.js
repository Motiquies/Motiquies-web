
// A name reveal, never a download. Keep precisely one name visible at a time.
(() => {
  const picker = document.querySelector(".tool-picker");
  if (!picker) return;
  const photo = document.querySelector(".windows-cleanup-page .wizard-crop img");
  if (photo) {
    function markWhenLoaded() {
      if (photo.naturalWidth === 690 && photo.naturalHeight === 424) {
        photo.parentElement.classList.add("is-ready");
      }
    }
    if (photo.complete) markWhenLoaded();
    else photo.addEventListener("load", markWhenLoaded, {once: true});
  }
  let current = null;
  let pinnedByTouch = null;
  function show(tile) {
    if (tile !== pinnedByTouch) pinnedByTouch = null;
    if (tile === current) return;
    if (current) current.setAttribute("aria-pressed", "false");
    current = tile;
    if (tile) tile.setAttribute("aria-pressed", "true");
  }
  for (const tile of picker.querySelectorAll("button[data-tool]")) {
    let pressedBeforeTouch = null;
    tile.addEventListener("pointerdown", e => {
      // A tap can focus a button before click arrives. Record its previous state first.
      pressedBeforeTouch = e.pointerType === "mouse" ? null : pinnedByTouch === tile;
    });
    tile.addEventListener("pointercancel", () => { pressedBeforeTouch = null; });
    tile.addEventListener("pointerenter", e => {
      if (e.pointerType === "mouse") show(tile);
    });
    tile.addEventListener("pointerleave", e => {
      if (e.pointerType === "mouse" && current === tile) show(null);
    });
    tile.addEventListener("focus", () => {
      if (tile.matches(":focus-visible")) show(tile);
    });
    tile.addEventListener("blur", () => { if (current === tile) show(null); });
    tile.addEventListener("click", e => {
      if (e.pointerType === "mouse") show(tile);
      else if (pressedBeforeTouch !== null && e.detail !== 0) {
        // A synthesized mouseenter while scrolling over a touch target is not a tap.
        pinnedByTouch = pressedBeforeTouch ? null : tile;
        show(pinnedByTouch);
      }
      else show(tile === current ? null : tile);
      pressedBeforeTouch = null;
    });
  }
  document.addEventListener("pointerdown", e => {
    if (!e.target.closest(".tool-picker button[data-tool]")) show(null);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") show(null);
  });
  window.addEventListener("blur", () => show(null));
})();

// The examples are inert. No downloads, fetches, automatic navigation or saved answers.
(() => {
  const lab = document.querySelector("[data-origin-lab]");
  if (!lab || lab.dataset.active) return;
  lab.dataset.active = "true";
  const deck = lab.querySelector(".os-deck");
  const steps = Array.from(deck.querySelectorAll("[data-os-go]"));
  const items = Array.from(deck.querySelectorAll("[data-os-quiz]"));
  const prev = deck.querySelector("[data-os-prev]");
  const next = deck.querySelector("[data-os-next]");
  const total = deck.querySelector(".os-total");
  let index = 0;
  function bilingual(node, zh, en) {
    const span = (lang, value) => {
      const el = document.createElement("span");
      el.className = "text-" + lang;
      el.lang = lang === "zh" ? "zh-CN" : "en";
      el.textContent = value;
      return el;
    };
    node.replaceChildren(span("zh",zh), span("en",en));
  }
  function count() {
    const k = steps.filter(btn => btn.dataset.tried).length;
    bilingual(total, "已答 " + k + " / " + items.length + " 题", k + " of " + items.length + " answered");
  }
  function show(n, move = false) {
    index = Math.max(0, Math.min(items.length - 1, n));
    steps.forEach((btn,i) => btn.setAttribute("aria-pressed", String(index === i)));
    items.forEach((question,i) => { question.hidden = i !== index; });
    prev.disabled = index === 0;
    if (index === items.length - 1) bilingual(next, "回到第一题", "First question");
    else bilingual(next, "下一题", "Next");
    if (move) {
      const title = items[index].querySelector("h3");
      title.focus({preventScroll:true});
      title.scrollIntoView({block:"start",behavior:"instant"});
    }
  }
  steps.forEach((b,i) => b.addEventListener("click",() => show(i,true)));
  items.forEach((section,i) => {
    const options = Array.from(section.querySelectorAll(".os-pick"));
    const answer = section.querySelector(".os-reason");
    const feedback = section.querySelector(".os-feedback");
    const key = Number(section.dataset.key);
    options.forEach((button,j) => button.addEventListener("click",() => {
      const right = j === key;
      steps[i].dataset.tried = "yes";
      options.forEach((b,k) => {
        b.setAttribute("aria-pressed", String(j === k));
        b.classList.toggle("is-match", k === key);
        b.classList.toggle("is-review", k === j && !right);
      });
      const correct = String.fromCharCode(65 + key);
      bilingual(feedback,
        right ? "选对了。下面是判断依据。" : "再对照一下 " + correct + "，看看差别在哪里。",
        right ? "Correct. See the explanation below." : "Compare with " + correct + " below.");
      answer.open = true;
      count();
    }));
    section.querySelector(".os-answers").insertBefore(feedback,answer);
  });
  prev.addEventListener("click",() => show(index-1,true));
  next.addEventListener("click",() => show((index+1) % items.length,true));
  show(0);
  count();
  deck.querySelector(".os-steps").hidden = false;
  deck.querySelector(".os-bottom").hidden = false;
  const boxes = [...lab.querySelectorAll(".os-incident")];
  const chips = [...lab.querySelectorAll("[data-os-filter]")];
  const find = lab.querySelector("input[type=search]");
  const norm = s => s.normalize("NFKC").toLowerCase().replace(/[\s._·/\u2010-\u2015-]+/gu,"");
  const texts = boxes.map(item => norm(item.querySelector("summary").textContent + " " + (item.querySelector(".os-projects")?.textContent || "") + " " + (item.dataset.osTerms || "")));
  let category = "all";
  function match() {
    const term = norm(find.value);
    let found = 0;
    boxes.forEach((box,i) => {
      box.hidden = !((category === "all" || category === box.dataset.osGroup) && texts[i].includes(term));
      if (!box.hidden) found++;
    });
    lab.querySelector(".os-empty").hidden = !!found;
  }
  chips.forEach(b => b.addEventListener("click",() => {
    category = b.dataset.osFilter;
    chips.forEach(choice => choice.setAttribute("aria-pressed",String(b === choice)));
    match();
  }));
  find.addEventListener("input", match);
  lab.querySelector(".os-bar").hidden = false;
  // Print every example and every explanation. Restore only the user's own open sections.
  let previous = [];
  window.addEventListener("beforeprint",() => {
    previous = [...lab.querySelectorAll("details:not([open])")];
    previous.forEach(d => { d.open = true; });
  });
  window.addEventListener("afterprint",() => previous.forEach(d => { d.open = false; }));
})();

// This exercise operates only on two static classroom images. No native APIs or networking.
(() => {
  for (const lab of document.querySelectorAll('[data-window-lab]')) {
    if (lab.dataset.ready) continue;
    const grip = lab.querySelector('[data-finder-drag]');
    const again = lab.querySelector('[data-finder-reset]');
    const pics = Array.from(lab.querySelectorAll('[data-window-target]'));
    const answers = Array.from(lab.querySelectorAll('[data-answer]'));
    if (!grip || !again || pics.length !== 2 || !answers.length) continue;
    function mark(id) {
      for (const pic of pics) pic.setAttribute('aria-pressed',String(pic.dataset.windowTarget === id));
      for (const a of answers) a.hidden = a.dataset.answer !== id;
      again.hidden = id === 'first' || id === 'pick';
    }
    let frame, blocked = false;
    function chosen(ev) {
      const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-window-target]');
      return pics.includes(el) ? el : null;
    }
    function finish() {
      if (!frame) return;
      const {icon,id} = frame;
      frame = null;
      icon.remove();
      grip.classList.remove('held');
      for (const pic of pics) pic.classList.remove('hovered');
      if (grip.hasPointerCapture(id)) grip.releasePointerCapture(id);
    }
    function move(ev) {
      if (!frame || ev.pointerId !== frame.id) return;
      const {icon,x,y} = frame;
      if (Math.hypot(x-ev.clientX,y-ev.clientY) >= 5) blocked = true;
      icon.style.left = ev.clientX+'px';
      icon.style.top = ev.clientY+'px';
      const target = chosen(ev);
      for (const pic of pics) pic.classList.toggle('hovered',pic === target);
    }
    grip.addEventListener('pointerdown',ev => {
      if (!ev.isPrimary || ev.button !== 0 || frame) return;
      blocked = false;
      const icon = grip.querySelector('svg').cloneNode(true);
      icon.classList.add('finder-ghost');
      lab.append(icon);
      grip.setPointerCapture(ev.pointerId);
      grip.classList.add('held');
      frame = {id:ev.pointerId, icon, x:ev.clientX,y:ev.clientY};
      move(ev);
    });
    grip.addEventListener('pointermove',move);
    grip.addEventListener('pointerup',ev => {
      if (!frame || ev.pointerId !== frame.id) return;
      const target = chosen(ev);
      if (target) blocked = true;
      finish();
      mark(target ? target.dataset.windowTarget : 'pick');
    });
    grip.addEventListener('pointercancel',finish);
    grip.addEventListener('lostpointercapture',finish);
    window.addEventListener('blur',finish);
    window.addEventListener('keydown',ev => { if (ev.key === 'Escape') finish(); });
    grip.addEventListener('click',ev => {
      if (blocked && ev.detail) { blocked = false; return; }
      mark('pick');
      if (!ev.detail) pics[0].focus();
    });
    for (const pic of pics) pic.addEventListener('click',() => mark(pic.dataset.windowTarget));
    again.addEventListener('click',() => {
      mark('first');
      grip.focus({preventScroll:true});
    });
    mark('first');
    lab.dataset.ready = '1';
    lab.hidden = false;
  }
})();

// A local recording, not an operating-system tool. Each state is an unaltered crop
// from the same practice take, including the intermediate, mouse-down state.
(() => {
  for (const lab of document.querySelectorAll('[data-vlc-lab]')) {
    if (lab.dataset.ready) continue;
    const board = lab.querySelector('[data-vlc-board]');
    const grip = lab.querySelector('[data-vlc-grip]');
    const ghost = lab.querySelector('[data-vlc-ghost]');
    const again = lab.querySelector('[data-vlc-again]');
    const buttons = Array.from(lab.querySelectorAll('[data-vlc-pick]'));
    const photos = Array.from(lab.querySelectorAll('[data-vlc-image]'));
    const notes = Array.from(lab.querySelectorAll('[data-vlc-note]'));
    if (!board || !grip || !ghost || !again || photos.length !== 4) continue;
    let active = null, last = 'open', visible;
    function show(state) {
      if (state === visible) return;
      visible = state;
      const image = state === 'outside' ? 'open' : state;
      for (const pic of photos) pic.hidden = pic.dataset.vlcImage !== image;
      for (const p of notes) p.hidden = p.dataset.vlcNote !== state;
      for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.vlcPick === state));
      board.dataset.view = image;
    }
    function choose(id) {last = id;show(id);}
    function locate(ev) {
      const box = board.getBoundingClientRect();
      const x = ev.clientX - box.left, y = ev.clientY - box.top;
      const inside = x >= 0 && y >= 0 && x < box.width && y < box.height;
      // The divider in the exact 1198 x 202 video crop sits at x=570.
      return {x,y,id:inside ? (x / box.width < 570/1198 ? 'miss' : 'vlc') : 'outside'};
    }
    function move(ev) {
      if (ev.pointerId !== active) return;
      const {x,y,id} = locate(ev);
      ghost.hidden = id === 'outside';
      ghost.style.left = x+'px';
      ghost.style.top = y+'px';
      board.dataset.over = id;
      show(id === 'vlc' ? 'drag' : 'open');
    }
    function stop() {
      if (active === null) return;
      const id = active;
      active = null;
      delete board.dataset.over;
      ghost.hidden = true;
      if (grip.hasPointerCapture(id)) grip.releasePointerCapture(id);
    }
    function cancel() {
      if (active !== null) {stop(); show(last);}
    }
    grip.addEventListener('pointerdown',ev=>{
      if (!ev.isPrimary || ev.button !== 0 || active !== null) return;
      active = ev.pointerId;
      grip.setPointerCapture(active);
      move(ev);
    });
    grip.addEventListener('pointermove',move);
    grip.addEventListener('pointerup',ev=>{
      if (active !== ev.pointerId) return;
      const {id} = locate(ev);
      stop();choose(id);
    });
    for (const name of ['lostpointercapture','pointercancel']) grip.addEventListener(name,cancel);
    window.addEventListener('blur',cancel);
    window.addEventListener('keydown',e=>{if(e.key === 'Escape') cancel();});
    grip.addEventListener('click',ev=>{
      ev.stopPropagation();
      if (ev.detail === 0) buttons[0].focus();
    });
    board.addEventListener('click',ev=>{
      if (active === null && ev.target !== grip) choose(locate(ev).id);
    });
    for (const b of buttons) b.addEventListener('click',()=>{stop();choose(b.dataset.vlcPick);});
    again.addEventListener('click',()=>{stop();choose('open');grip.focus({preventScroll:true});});
    show('open');lab.dataset.ready='1';lab.hidden=false;
  }
})();

;(()=>{
 const zoom=document.getElementById("zoom"),image=zoom.querySelector("img");
 const back=zoom.querySelector("button");
 for (const a of document.querySelectorAll(".lab-photo")){
   a.addEventListener("click",e=>{
     e.preventDefault();const source=a.querySelector("img");
     image.src=source.src;image.alt=source.alt;
     if (zoom.showModal)zoom.showModal();else zoom.setAttribute("open","");
     back.focus({preventScroll:true});
   });
 }
 back.onclick=()=>{if(zoom.close)zoom.close();else zoom.removeAttribute("open")};
 zoom.onclick=e=>{if(e.target===zoom)back.click()};
 for(const a of document.querySelectorAll("a[href^='https://']")){
   a.target="_blank";a.rel="noopener noreferrer";
 }
 for(const a of document.querySelectorAll(".book-top a")){
   a.addEventListener("click",()=>{a.hash=location.hash});
 }
 let closed=[];
 addEventListener("beforeprint",()=>{closed=Array.from(document.querySelectorAll("details:not([open])"));for(const d of closed)d.open=true});
 addEventListener("afterprint",()=>{for(const d of closed)d.open=false});
})();
