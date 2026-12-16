/* 펜테크 메인 디자인 시안 — 메인에만 쓰는 스크립트 (라이브러리 없음)
   헤더·거르기 탭·폼 입력 확인은 모든 페이지 공통인 site.js에 있음
   2. 첫 화면 사진·지붕선   3. c 채워지는 문장   3-2. d 공법 넘김   4. f 영상 넘기기   5. 하단 고정 바·이벤트 신청 창 */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 2. 첫 화면: 사진 넘기기 + 지붕선 칸 ---------- */
  const slides = $$('.slide');
  const segs = $$('.roofline .seg');
  const texts = $$('.hero-text');
  const status = $('#slideStatus');
  const pauseBtn = $('#pauseSlide');
  const eventBtn = $('.event-only');
  let cur = 0, timer = null;

  function show(i) {
    cur = (i + slides.length) % slides.length;
    slides.forEach((s, k) => {
      s.classList.toggle('is-on', k === cur);
      s.setAttribute('aria-hidden', String(k !== cur));
    });
    segs.forEach((s, k) => s.classList.toggle('is-on', k === cur));
    texts.forEach((t, k) => {
      t.classList.toggle('is-on', k === cur);
      if (k === cur) t.removeAttribute('aria-hidden'); else t.setAttribute('aria-hidden', 'true');
    });
    status.textContent = `사진 ${cur + 1} / ${slides.length}`;
    eventBtn.hidden = !slides[cur].hasAttribute('data-event');
  }
  function play() {
    clearInterval(timer);
    timer = setInterval(() => show(cur + 1), 6000);
    pauseBtn.classList.remove('is-paused');
    pauseBtn.setAttribute('aria-label', '자동 넘김 멈춤');
  }
  function stop() {
    clearInterval(timer); timer = null;
    pauseBtn.classList.add('is-paused');
    pauseBtn.setAttribute('aria-label', '자동 넘김 시작');
  }
  // 직접 넘기면 자동 넘김 시계를 처음부터 다시 셈
  const go = i => { show(i); if (timer) play(); };
  $('#prevSlide').addEventListener('click', () => go(cur - 1));
  $('#nextSlide').addEventListener('click', () => go(cur + 1));
  pauseBtn.addEventListener('click', () => (timer ? stop() : play()));
  $$('.roof-hit button').forEach(b => b.addEventListener('click', () => go(Number(b.dataset.go))));
  // 모바일: 손가락으로 밀어 넘기기
  const media = $('.hero-media');
  let tx = null;
  media.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  media.addEventListener('touchend', e => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1));
    tx = null;
  });
  show(0);
  if (reduce.matches) stop(); else play();

  /* ---------- 3. c 문장이 스크롤에 따라 남색으로 채워짐 ---------- */
  const stmt = $('[data-fill]');
  if (stmt) {
    // 단어마다 <span class="w">로 감싸기 (줄바꿈 <br>은 그대로)
    [...stmt.childNodes].forEach(n => {
      if (n.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(part); return; }
        const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s);
      });
      n.replaceWith(frag);
    });
    const words = $$('.w', stmt);
    const fill = () => {
      if (reduce.matches) { words.forEach(w => w.classList.add('is-in')); return; }
      const r = stmt.getBoundingClientRect();
      // 문장 윗부분이 화면 아래 85% 선에 닿으면 시작, 문장 가운데가 화면 40% 선에 오면 다 채워짐
      const start = innerHeight * 0.85, end = innerHeight * 0.4;
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height / 2)));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('is-in', i < n));
    };
    addEventListener('scroll', fill, { passive: true });
    addEventListener('resize', fill);
    fill();
  }

  /* ---------- 3-2. d 공법: 가운데 카드가 크게 보이는 넘김 ---------- */
  const tech = $('#tech');
  if (tech) {
    const tTrack = $('#techTrack');
    const cards = $$('.tech-card', tTrack);
    const dotsBox = $('#techDots');
    const tStatus = $('#techStatus');
    const names = cards.map(c => $('h3', c).textContent);
    let ti = 0;
    // 점(쪽 표시)은 카드 수만큼 만들고, 각 점에 공법 이름을 읽어 줄 이름표를 붙임
    const dots = cards.map((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `${i + 1}번째 공법: ${names[i]}`);
      b.addEventListener('click', () => goTech(i));
      dotsBox.append(b);
      return b;
    });
    function place() {
      const cw = cards[0].getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(tTrack).columnGap) || 0;
      const x = (tech.clientWidth - cw) / 2 - ti * (cw + gap);
      tTrack.style.transform = `translateX(${x}px)`;
    }
    function goTech(i) {
      ti = Math.max(0, Math.min(cards.length - 1, i));
      cards.forEach((c, k) => {
        const on = k === ti;
        c.classList.toggle('is-on', on);
        c.inert = !on; // 옆 카드 안의 링크는 Tab으로 가지 않게
        c.setAttribute('aria-hidden', String(!on));
      });
      dots.forEach((d, k) => d.setAttribute('aria-current', String(k === ti)));
      $('#techPrev').disabled = ti === 0;
      $('#techNext').disabled = ti === cards.length - 1;
      tStatus.textContent = `${ti + 1} / ${cards.length} ${names[ti]}`;
      place();
    }
    $('#techPrev').addEventListener('click', () => goTech(ti - 1));
    $('#techNext').addEventListener('click', () => goTech(ti + 1));
    // 옆에 반쯤 보이는 카드를 누르면 그 카드로
    tTrack.addEventListener('click', e => {
      const c = e.target.closest('.tech-card');
      if (c && !c.classList.contains('is-on')) { e.preventDefault(); goTech(cards.indexOf(c)); }
    });
    // inert인 카드는 클릭 이벤트를 받지 않으므로, 옆 카드 클릭은 바깥 틀에서 위치로 판단
    tech.addEventListener('click', e => {
      if (e.target.closest('.tech-card.is-on')) return;
      const r = cards[ti].getBoundingClientRect();
      if (e.clientX < r.left) goTech(ti - 1);
      else if (e.clientX > r.right) goTech(ti + 1);
    });
    // 손가락으로 밀어 넘기기
    let sx = null;
    tech.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    tech.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) goTech(ti + (dx < 0 ? 1 : -1));
      sx = null;
    });
    addEventListener('resize', place);
    goTech(0);
  }

  /* ---------- 4. f 영상: 부위 거르기 + 넘기기 ---------- */
  const track = $('#track');
  const carPrev = $('#carPrev'), carNext = $('#carNext');
  const vids = $$('.vid', track);
  const step = () => { const v = vids.find(x => !x.hidden); return v ? v.offsetWidth + parseFloat(getComputedStyle(track).columnGap || 24) : 0; };
  const updateCar = () => {
    carPrev.disabled = track.scrollLeft <= 2;
    carNext.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  };
  // 부위 탭(거르기)은 site.js가 처리하고, 걸러지면 처음으로 돌아감
  track.addEventListener('filtered', () => { track.scrollLeft = 0; updateCar(); });
  carPrev.addEventListener('click', () => track.scrollBy({ left: -step() }));
  carNext.addEventListener('click', () => track.scrollBy({ left: step() }));
  track.addEventListener('scroll', updateCar, { passive: true });
  addEventListener('resize', updateCar);
  updateCar();

  /* ---------- 5. 하단 고정 바 + 이벤트 신청 창 ---------- */
  const bar = $('#fixedBar');
  const dlg = $('#evDialog');
  const evBtn = $('.bar-event', bar);
  const inner = $('.ev-inner', dlg);
  const title = $('#evTitle');

  // 화면 가운데 선이 a(첫 화면)·e(이벤트) 위에 있거나, h부터 아래이거나, 푸터가 보이면 바를 내림
  const zones = $$('[data-bar-hide]');
  function updateBar() {
    if (dlg.open) return;
    const mid = innerHeight / 2;
    const hide = zones.some(z => {
      const r = z.getBoundingClientRect();
      if (z.dataset.barHide === 'foot') return r.top < innerHeight - 120;
      if (z.dataset.barHide === 'end') return r.top < mid;
      return r.top < mid && r.bottom > mid;
    });
    bar.classList.toggle('is-shown', !hide);
    bar.inert = hide;
  }
  addEventListener('scroll', updateBar, { passive: true });
  addEventListener('resize', updateBar);
  updateBar();

  // 열기: 바가 그 자리에서 남색 창으로 커짐 / 닫기: 다시 바로 줄어듦
  const EASE = 'cubic-bezier(.2, .8, .2, 1)';
  const toRect = (a, b) => `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width}, ${b.height / a.height})`;
  // 창(a)을 바(b) 크기로 줄였을 때 모서리가 바처럼 알약 모양으로 보이도록, 줄이는 비율만큼 거꾸로 키운 둥글기
  const pillRadius = (a, b) => `${(b.height / 2) / (b.width / a.width)}px / ${(b.height / 2) / (b.height / a.height)}px`;
  let running = [];
  const clearAnims = () => { running.forEach(a => a.cancel()); running = []; };
  let cleaned = true, closing = false;
  function afterClose() { // 한 번만 정리 (close 이벤트에만 기대지 않음)
    if (cleaned) return;
    cleaned = true; closing = false;
    clearAnims();
    body.style.overflow = '';
    bar.classList.remove('is-away');
    updateBar();
    evBtn.focus({ preventScroll: true });
  }
  function openDlg() {
    if (dlg.open) return;
    clearAnims();
    const from = bar.getBoundingClientRect();
    dlg.showModal();
    cleaned = false;
    body.style.overflow = 'hidden';
    bar.classList.add('is-away');
    title.focus({ preventScroll: true });
    if (reduce.matches) return;
    const to = dlg.getBoundingClientRect();
    running.push(dlg.animate([
      { transform: toRect(to, from), borderRadius: pillRadius(to, from), backgroundColor: '#ffffff' },
      { transform: 'none', borderRadius: '0px', backgroundColor: '#182060' }
    ], { duration: 420, easing: EASE }));
    running.push(inner.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], { duration: 420 }));
    running.push(dlg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, pseudoElement: '::backdrop' }));
  }
  function closeDlg() {
    if (!dlg.open || closing) return;
    if (reduce.matches) { dlg.close(); afterClose(); return; }
    closing = true;
    clearAnims();
    const from = dlg.getBoundingClientRect();
    const to = bar.getBoundingClientRect();
    const main = dlg.animate([
      { transform: 'none', borderRadius: '0px', backgroundColor: '#182060' },
      { transform: toRect(from, to), borderRadius: pillRadius(from, to), backgroundColor: '#ffffff' }
    ], { duration: 320, easing: EASE, fill: 'forwards' });
    running.push(main);
    running.push(inner.animate([{ opacity: 1 }, { opacity: 0, offset: 0.35 }, { opacity: 0 }], { duration: 320, fill: 'forwards' }));
    running.push(dlg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, pseudoElement: '::backdrop', fill: 'forwards' }));
    const finish = () => { if (dlg.open) dlg.close(); afterClose(); };
    main.finished.then(finish, () => {});
    setTimeout(finish, 470); // 모션이 멈춘 탭에서도 반드시 닫힘
  }
  evBtn.addEventListener('click', openDlg);
  $('.ev-close', dlg).addEventListener('click', closeDlg);
  dlg.addEventListener('cancel', e => { e.preventDefault(); closeDlg(); });
  dlg.addEventListener('close', afterClose);
  dlg.addEventListener('click', e => {
    if (e.target !== dlg) return;
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDlg();
  });
})();
