/* 펜테크 와이어프레임 공통 스크립트 v4
   - 모든 페이지에 헤더·푸터를, 메인에는 하단 고정 바와 이벤트 신청 창을 넣는다 → 메뉴·바를 고칠 땐 이 파일만 고치면 됨
   - 페이지마다 필요한 작은 기능(첫 화면 넘기기, 거르기 버튼, 폼 입력 확인, 폼 미리 채우기)을 켠다
   - 폼은 화면만 있음: 서버로 보내지 않는다 (과제 조건) */
(() => {
  const PHONE = '1599-7041';
  const TEL = 'tel:15997041';

  // 메뉴 = 사이트 지도. 페이지를 더하거나 뺄 때 여기만 고치면 헤더·하위 메뉴 탭·위치 표시가 같이 바뀜
  const MENU = [
    { label: '회사 소개', href: 'about.html', items: [
      { id: 'about', label: '회사소개', href: 'about.html', memo: '개요·인사말·비전·ESG 통합' },
      { id: 'history', label: '연혁', href: 'history.html' } ] },
    { label: '기술공법', href: 'tech.html', items: [ // '기술공법'을 누르면 기술공법 메인(tech.html)으로 감
      { id: 'aireka', label: '에어레카 (AI 외벽진단)', href: 'aireka.html', memo: '신규' },
      { id: 'roof', label: '루프가드 (지붕방수)', href: 'roof.html' },
      { id: 'wall', label: '월터가드 (외벽보수방수)', href: 'wall.html' },
      { id: 'parking', label: '펜터가드 (지하주차장 포장)', href: 'parking.html' },
      { id: 'road', label: '로드가드 (미끄럼방지 포장)', href: 'road.html' },
      { id: 'polyurea', label: '폴리우레아 (친환경 방수재)', href: 'polyurea.html' },
      { id: 'cert', label: '특허 및 인증', href: 'cert.html' } ] },
    { label: '시공사례', href: 'cases.html', items: [
      { id: 'cases-roof', label: '지붕방수(루프가드)', href: 'cases.html?tab=roof', memo: '한 페이지 · 탭' },
      { id: 'cases-wall', label: '외벽보수/방수(월터가드)', href: 'cases.html?tab=wall' },
      { id: 'cases-floor', label: '바닥재', href: 'cases.html?tab=floor' } ] },
    { label: '시공문의', href: 'quote.html', items: [
      { id: 'quote', label: '견적문의', href: 'quote.html' },
      { id: 'faq', label: '자주묻는질문', href: 'faq.html' },
      { id: 'library', label: '자료실', href: 'library.html', memo: '시방서 + E-카탈로그' } ] },
    { label: '협력기업', href: 'partners.html', items: [
      { id: 'partners-join', label: '협약 모집·문의', href: 'partners.html#join', memo: '한 페이지' },
      { id: 'partners-list', label: '협약사 목록', href: 'partners.html#list' } ] },
    { label: '소식', href: 'event.html', items: [
      { id: 'event', label: '이벤트', href: 'event.html', memo: '신규' },
      { id: 'press', label: '언론보도', href: 'press.html' } ] },
  ];

  // 지금 진행 중인 이벤트 — 이벤트가 바뀌면 여기만 고치면 고정 바·신청 창이 같이 바뀜
  const EVENT = {
    title: '외벽 균열 무료 진단',
    short: '50개 단지 모집',
    by: '에어레카 출범 기념 · 펜테크 × 넥스비전랩',
    facts: [
      ['대상', '2027년 외벽 재도장·균열 보수를 계획 중인 전국 공동주택'],
      ['규모', '50개 단지 선정'],
      ['방식', '드론 촬영 + AI 분석, 균열 위치와 상태를 3D 화면으로 확인'],
    ],
    // 옥상남TV 이벤트 영상 '에어레카 프로젝트 50' (2026년 12월 올라옴)
    video: 'https://youtu.be/XQ4YYhC5gVc',
  };

  const body = document.body;
  const page = body.dataset.page || '';
  const isMain = page === 'main';
  const params = new URLSearchParams(location.search);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  function currentId() {
    if (page === 'cases') return 'cases-' + (['roof', 'wall', 'floor'].includes(params.get('tab')) ? params.get('tab') : 'roof');
    if (page === 'partners') return location.hash === '#list' ? 'partners-list' : 'partners-join';
    return page;
  }
  let cur = currentId();
  // 하위 메뉴에 없는 '묶음 첫 페이지'(기술공법 메인 = tech.html)도 그 묶음으로 침
  const group = MENU.find(g => g.items.some(i => i.id === cur) || g.href === page + '.html');
  const item = group && group.items.find(i => i.id === cur);
  const memoTag = t => (t ? `<span class="new">${t}</span>` : '');

  /* ---------- 메모 숨기기 버튼 (페이지를 옮겨도 상태 유지) ---------- */
  const memoBtn = document.createElement('button');
  memoBtn.type = 'button';
  memoBtn.className = 'wf-toggle';
  function setMemo(hidden) {
    body.classList.toggle('hide-memo', hidden);
    memoBtn.textContent = hidden ? '와이어프레임 v4 · 메모 보이기' : '와이어프레임 v4 · 메모 숨기기';
    memoBtn.setAttribute('aria-pressed', String(hidden));
    try { sessionStorage.setItem('wfHideMemo', hidden ? '1' : ''); } catch (e) { /* 저장 못 해도 동작에는 문제없음 */ }
  }
  memoBtn.addEventListener('click', () => setMemo(!body.classList.contains('hide-memo')));
  body.prepend(memoBtn);
  try { setMemo(sessionStorage.getItem('wfHideMemo') === '1'); } catch (e) { setMemo(false); }

  /* ---------- 헤더 ---------- */
  const hdr = document.createElement('header');
  hdr.className = 'gnb';
  hdr.id = 'hdr';
  hdr.innerHTML = `<div class="wrap">
    <a class="logo" href="main.html" aria-label="펜테크 홈"><span class="mark" aria-hidden="true"></span>(주)펜테크</a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="gnbNav" aria-label="메뉴 열기">☰</button>
    <nav id="gnbNav" aria-label="주 메뉴"><ul class="menu">${MENU.map(g => `
      <li${g === group ? ' class="here"' : ''}><a href="${g.href}">${g.label}</a>
        <ul>${g.items.map(i => `<li><a href="${i.href}"${i.id === cur ? ' aria-current="page"' : ''}>${i.label}${memoTag(i.memo)}</a></li>`).join('')}</ul>
      </li>`).join('')}
    </ul></nav>
  </div>`;
  memoBtn.after(hdr);

  // 메인은 첫 화면 위에서 투명 → 스크롤하면 흰 바, 하위 페이지는 처음부터 흰 바
  function onScrollHeader() { hdr.classList.toggle('solid', !isMain || scrollY > 10); }
  addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  // 모바일 메뉴
  const navBtn = $('.nav-toggle', hdr);
  const nav = $('#gnbNav', hdr);
  function setMenu(open) {
    nav.classList.toggle('open', open);
    body.classList.toggle('menu-open', open);
    navBtn.setAttribute('aria-expanded', String(open));
    navBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  }
  navBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  // 메뉴를 누르면 하위 메뉴가 닫힘 · 마우스로 누를 때는 포커스가 남지 않게 (키보드 Tab은 그대로)
  nav.addEventListener('mousedown', e => { if (e.target.closest('a')) e.preventDefault(); });
  nav.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link) return;
    link.blur();
    if (nav.classList.contains('open')) setMenu(false);
    else link.closest('.menu > li').classList.add('shut');
  });
  $$('.menu > li', hdr).forEach(li => li.addEventListener('mouseleave', () => li.classList.remove('shut')));

  /* ---------- 하위 페이지: 위치 표시 + 같은 메뉴 안의 페이지 탭 ---------- */
  const subHero = $('.sub-hero');
  const subnavLinks = [];
  if (subHero && group) {
    const crumb = $('[data-crumb]', subHero);
    if (crumb) {
      crumb.innerHTML = `<a href="main.html">홈</a><span class="sep" aria-hidden="true">›</span>` +
        (item ? `<a href="${group.href}">${group.label}</a><span class="sep" aria-hidden="true">›</span><span>${item.label}</span>` : `<span>${group.label}</span>`);
    }
    // 탭 이름은 '기술 이름 / 한글 풀이' 두 줄로 → 한 줄에 다 들어가서 잘리지 않음
    const tabLabel = label => {
      const m = label.match(/^(.*?)\s*\((.*)\)$/);
      return m ? `<span class="nm">${m[1]}</span><span class="gl">${m[2]}</span>` : `<span class="nm">${label}</span>`;
    };
    const sub = document.createElement('nav');
    sub.className = 'subnav';
    sub.setAttribute('aria-label', group.label + ' 하위 메뉴');
    sub.innerHTML = `<ul>${group.items.map(i => `<li><a href="${i.href}" data-id="${i.id}"${i.id === cur ? ' aria-current="page"' : ''}>${tabLabel(i.label)}</a></li>`).join('')}</ul>`;
    subHero.after(sub);
    subnavLinks.push(...$$('a', sub));
  }

  /* ---------- 푸터 ---------- */
  const ft = document.createElement('footer');
  ft.id = 'ft';
  ft.dataset.barHide = 'foot';
  ft.innerHTML = `<div class="wrap cols">
      <a class="logo" href="main.html" aria-label="펜테크 홈"><span class="mark" aria-hidden="true"></span>(주)펜테크</a>
      <dl>
        <dt>본사 &amp; 기업부설연구소</dt><dd>인천광역시 서해구 보도진로73번길 10</dd>
        <dt>제2공장</dt><dd>인천광역시 서해구 백범로810번길 27-1</dd>
        <dt>고객문의</dt><dd><a href="${TEL}">${PHONE}</a></dd>
      </dl>
      <div class="links">
        <a href="https://blog.naver.com/p5727804" target="_blank" rel="noopener">네이버 블로그 ↗</a>
        <a href="https://www.youtube.com/@roofmanTV" target="_blank" rel="noopener">옥상남TV ↗</a>
        <a href="quote.html#privacy">개인정보처리방침</a>
        <span class="memo">개인정보처리방침: 원본 푸터에 없음 → 추가 제안</span>
      </div>
    </div>
    <div class="wrap copy">Copyright 펜테크. All rights reserved.</div>`;
  ($('main') || body.lastElementChild).after(ft);

  /* ---------- 하단 고정 바 (메인에만) + 이벤트 신청 창 ---------- */
  //  바의 이벤트 문구를 누르면 바는 사라지고 이벤트 신청 창(이벤트 전용 짧은 폼)이 뜬다
  //  펼침 모션: 누른 바가 그 자리에서 창으로 커짐 (사용자 결정 ①) · 닫으면 다시 바로 줄어듦
  if (isMain) {
    const bar = document.createElement('div');
    bar.className = 'fixed-bar';
    bar.id = 'fixedBar';
    bar.innerHTML = `
      <div class="bar-row">
        <button type="button" class="bar-event" aria-haspopup="dialog" aria-controls="evDialog">
          <span class="badge">이벤트</span><span>${EVENT.title}<span class="more-txt"> · ${EVENT.short}</span></span><span class="chev" aria-hidden="true">＋</span>
        </button>
        <a class="bar-call" href="${TEL}" aria-label="전화 상담 ${PHONE}">전화</a>
        <a class="btn" href="quote.html">상담신청</a>
      </div>`;

    const dlg = document.createElement('dialog');
    dlg.className = 'ev-dialog';
    dlg.id = 'evDialog';
    dlg.setAttribute('aria-labelledby', 'evTitle');
    dlg.innerHTML = `
      <div class="ev-inner">
        <div class="sheet-head">
          <div>
            <div class="ev-top"><span class="badge">이벤트</span><a class="yt-link" href="${EVENT.video}" target="_blank" rel="noopener">▶ 이벤트 영상 보기 (유튜브)<span aria-hidden="true"> ↗</span><span class="sr-only"> 새 창</span></a></div>
            <h2 id="evTitle" tabindex="-1">${EVENT.title}</h2>
          </div>
          <button type="button" class="sheet-close" aria-label="이벤트 신청 닫기">✕</button>
        </div>
        <p class="lead ev-by">${EVENT.by}</p>
        <ul class="facts">${EVENT.facts.map(([k, v]) => `<li><b>${k}</b><span>${v}</span></li>`).join('')}</ul>
        <form class="form" data-wf-form novalidate aria-labelledby="evTitle">
          <div class="field"><label for="sf-apt">단지명<span class="req" aria-hidden="true">*</span></label>
            <input id="sf-apt" name="apt" type="text" required autocomplete="off" placeholder="예: ○○아파트"></div>
          <div class="row2">
            <div class="field"><label for="sf-name">이름<span class="req" aria-hidden="true">*</span></label>
              <input id="sf-name" name="name" type="text" required autocomplete="name"></div>
            <div class="field"><label for="sf-tel">연락처<span class="req" aria-hidden="true">*</span></label>
              <input id="sf-tel" name="tel" type="tel" required inputmode="tel" autocomplete="tel" placeholder="010-0000-0000"></div>
          </div>
          <label class="agree"><input id="sf-agree" type="checkbox" name="agree" required><span>개인정보 수집·이용에 동의합니다 (필수) · <a href="quote.html#privacy">내용 보기</a></span></label>
          <button class="btn" type="submit">신청하기</button>
          <span class="memo block">이벤트 전용 짧은 폼: 부위(외벽)·건물(공동주택)·문의 유형(이벤트)은 이벤트로 이미 정해져 있어서 묻지 않음 · 칸 이름과 입력 확인 규칙은 견적문의 폼과 같음 · 실제 전송 없음</span>
        </form>
        <p class="sheet-foot"><a href="${TEL}">전화 문의 ${PHONE}</a><a href="quote.html?type=event">더 자세히 남기기 → 견적문의</a></p>
      </div>`;
    body.append(bar, dlg);

    const barMemo = document.createElement('span');
    barMemo.className = 'memo bar-memo';
    barMemo.hidden = true;
    barMemo.textContent = '고정 바는 메인에만 · 화면 가운데가 첫 화면·이벤트·마무리(푸터 포함)일 때 숨김 · 이벤트 문구를 누르면 바가 그 자리에서 신청 창으로 커짐 (바는 사라짐) · 창 위쪽에 유튜브 이벤트 영상 바로가기';
    body.append(barMemo);

    // 화면 가운데 선이 숨김 구간(data-bar-hide) 위에 있으면 바를 내림
    //  zone = 그 블록 안에 있을 때만 / end = 그 블록부터 페이지 끝까지 / foot = 푸터가 바 높이보다 많이 보이면
    const zones = $$('[data-bar-hide]');
    function updateBar() {
      if (dlg.open) return;
      const mid = innerHeight / 2;
      const hide = zones.some(z => {
        const r = z.getBoundingClientRect();
        if (z.dataset.barHide === 'foot') return r.top < innerHeight - 120;
        return z.dataset.barHide === 'end' ? r.top < mid : r.top < mid && r.bottom > mid;
      });
      bar.classList.toggle('show', !hide);
      bar.inert = hide;
      barMemo.hidden = hide;
    }
    addEventListener('scroll', updateBar, { passive: true });
    addEventListener('resize', updateBar);
    updateBar();

    // 열기·닫기 (native <dialog>: 창 밖은 자동으로 누를 수 없고, Tab도 창 안에서만 돈다)
    const evBtn = $('.bar-event', bar);
    const inner = $('.ev-inner', dlg);
    const title = $('#evTitle', dlg);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const EASE = 'cubic-bezier(.2, .8, .2, 1)';
    const toRect = (a, b) => `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width}, ${b.height / a.height})`;
    let running = [];
    const clearAnims = () => { running.forEach(a => a.cancel()); running = []; };
    // 닫힌 뒤 정리 (한 번만): 바를 다시 보이고, 스크롤 잠금을 풀고, 포커스를 바로 돌려놓음
    //  창의 close 이벤트에만 기대지 않고 직접 부름 — 화면 갱신이 멈춘 탭에선 close 이벤트가 늦거나 안 옴
    let cleaned = true;
    function afterClose() {
      if (cleaned) return;
      cleaned = true;
      closing = false;
      clearAnims();
      body.classList.remove('sheet-open');
      bar.classList.remove('away');
      updateBar();
      evBtn.focus({ preventScroll: true });
    }

    function openDlg() {
      if (dlg.open) return;
      clearAnims();
      const from = bar.getBoundingClientRect();
      dlg.showModal();
      cleaned = false;
      body.classList.add('sheet-open');
      bar.classList.add('away');
      barMemo.hidden = true;
      title.focus({ preventScroll: true });
      if (reduce.matches) return;
      const to = dlg.getBoundingClientRect();
      // 창을 바 크기·위치로 줄여 둔 상태에서 원래 크기로 키움 (글자는 커진 뒤에 나타남)
      running.push(dlg.animate([{ transform: toRect(to, from), borderRadius: '34px' }, { transform: 'none', borderRadius: '20px' }], { duration: 380, easing: EASE }));
      running.push(inner.animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], { duration: 380 }));
      running.push(dlg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, pseudoElement: '::backdrop' }));
    }

    let closing = false;
    function closeDlg() {
      if (!dlg.open || closing) return;
      if (reduce.matches) { dlg.close(); afterClose(); return; }
      closing = true;
      clearAnims();
      const from = dlg.getBoundingClientRect();
      const to = bar.getBoundingClientRect();
      const main = dlg.animate([{ transform: 'none', borderRadius: '20px' }, { transform: toRect(from, to), borderRadius: '34px' }], { duration: 300, easing: EASE, fill: 'forwards' });
      running.push(inner.animate([{ opacity: 1 }, { opacity: 0, offset: 0.35 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }));
      const ms = main.effect.getTiming().duration;
      running.push(main, dlg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, pseudoElement: '::backdrop', fill: 'forwards' }));
      const finish = () => { if (dlg.open) dlg.close(); afterClose(); };
      main.finished.then(finish, () => {});
      setTimeout(finish, ms + 150); // 모션이 멈춰도(백그라운드 탭 등) 창은 반드시 닫힘
    }
    dlg.addEventListener('close', afterClose); // 브라우저가 직접 닫은 경우 대비
    evBtn.addEventListener('click', openDlg);
    $('.sheet-close', dlg).addEventListener('click', closeDlg);
    dlg.addEventListener('cancel', e => { e.preventDefault(); closeDlg(); }); // Esc도 모션을 거쳐 닫힘
    dlg.addEventListener('click', e => { // 창 바깥(어두운 부분)을 누르면 닫힘
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDlg();
    });
  }

  // 아직 주소가 없는 링크(href="#")는 눌러도 맨 위로 튀지 않게
  document.addEventListener('click', e => { if (e.target.closest('a[href="#"]')) e.preventDefault(); });

  // Esc로 헤더 하위 메뉴·모바일 메뉴 닫기
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || body.classList.contains('sheet-open')) return;
    if (nav.classList.contains('open')) { setMenu(false); navBtn.focus(); }
    else if (nav.contains(document.activeElement)) document.activeElement.blur();
  });

  /* ---------- 메인 a: 첫 화면 사진 넘기기 (자동 6초 + 멈춤) ---------- */
  const slides = $$('#slides .slide');
  if (slides.length) {
    const countEl = $('#slideCount');
    const pauseBtn = $('#pauseSlide');
    const eventBtn = $('.event-only');
    let i = 0, timer = null;
    const show = n => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('on', k === i));
      countEl.textContent = (i + 1) + ' / ' + slides.length;
      eventBtn.style.display = slides[i].dataset.event ? 'inline-flex' : 'none';
    };
    const play = () => { clearInterval(timer); timer = setInterval(() => show(i + 1), 6000); pauseBtn.textContent = '❚❚'; pauseBtn.setAttribute('aria-label', '자동 넘김 멈춤'); };
    const stop = () => { clearInterval(timer); timer = null; pauseBtn.textContent = '▶'; pauseBtn.setAttribute('aria-label', '자동 넘김 시작'); };
    $('#prevSlide').addEventListener('click', () => show(i - 1));
    $('#nextSlide').addEventListener('click', () => show(i + 1));
    pauseBtn.addEventListener('click', () => (timer ? stop() : play()));
    show(0);
    matchMedia('(prefers-reduced-motion: reduce)').matches ? stop() : play();
  }

  /* ---------- 거르기 버튼 (메인 영상, FAQ, 인증): data-filter="#목록" / 항목에 data-tags ---------- */
  $$('[data-filter]').forEach(box => {
    const list = $(box.dataset.filter);
    const items = $$('[data-tags]', list);
    const apply = f => {
      $$('button', box).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
      items.forEach(it => { it.hidden = f !== 'all' && !it.dataset.tags.split(' ').includes(f); });
      list.dispatchEvent(new Event('filtered'));
    };
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) apply(b.dataset.f); });
    const pre = params.get('tag');
    if (pre && $$('button', box).some(b => b.dataset.f === pre)) apply(pre);
  });

  /* ---------- 메인 f: 영상 넘기기 ---------- */
  const track = $('#track');
  if (track) {
    const prev = $('#carPrev'), next = $('#carNext');
    const step = () => { const c = $$('.vcard', track).find(v => !v.hidden); return c ? c.offsetWidth + 20 : 0; };
    const update = () => {
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -step() }));
    next.addEventListener('click', () => track.scrollBy({ left: step() }));
    track.addEventListener('scroll', update, { passive: true });
    track.addEventListener('filtered', () => { track.scrollLeft = 0; update(); });
    addEventListener('resize', update);
    update();
  }

  /* ---------- 시공사례: 지붕/외벽/바닥 탭 (페이지를 다시 열지 않고 바꿈) ---------- */
  if (page === 'cases') {
    const panels = $$('[data-tab]');
    const showTab = t => {
      panels.forEach(p => { p.hidden = p.dataset.tab !== t; });
      cur = 'cases-' + t;
      subnavLinks.forEach(a => { if (a.dataset.id === cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      $$('.menu a', hdr).forEach(a => { a.removeAttribute('aria-current'); if (a.getAttribute('href') === 'cases.html?tab=' + t) a.setAttribute('aria-current', 'page'); });
      const it = MENU[2].items.find(x => x.id === cur);
      const last = $('[data-crumb] span:last-child');
      if (last && it) last.textContent = it.label;
    };
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="cases.html?tab="]');
      if (!a) return;
      e.preventDefault();
      const t = new URL(a.href).searchParams.get('tab');
      history.replaceState(null, '', 'cases.html?tab=' + t);
      showTab(t);
      if (nav.classList.contains('open')) setMenu(false);
    });
    showTab(cur.replace('cases-', ''));
  }

  /* ---------- 협력기업: 협약사 목록 지역·이름 찾기 ---------- */
  const pSearch = $('#pSearch');
  if (pSearch) {
    const region = $('#pRegion');
    const rows = $$('#pTable tbody tr');
    const count = $('#pCount');
    const run = () => {
      const q = pSearch.value.trim();
      let n = 0;
      rows.forEach(r => {
        const ok = (region.value === 'all' || r.dataset.region === region.value) && (!q || r.textContent.includes(q));
        r.hidden = !ok;
        if (ok) n++;
      });
      count.textContent = n + '곳';
    };
    pSearch.addEventListener('input', run);
    region.addEventListener('change', run);
    run();
  }

  /* ---------- 견적문의: 들어온 길에 따라 미리 채우기 ---------- */
  //  ?type=event  → 이벤트 신청 + 외벽 + 공동주택 (메인 e '신청하기', 신청 창의 '더 자세히 남기기')
  //  ?part=roof|wall|parking|road|unknown → 그 부위 (각 공법 페이지 끝의 상담 버튼)
  //  ?method=polyurea|aireka → '더 남길 말'에 한 줄
  const qForm = $('#quoteForm');
  if (qForm) {
    const note = $('#prefillNote');
    const check = (name, value) => { const el = $(`input[name="${name}"][value="${value}"]`, qForm); if (el) el.checked = true; return el; };
    const label = el => el && el.nextElementSibling ? el.nextElementSibling.textContent : '';
    const msgs = { polyurea: '폴리우레아 공법으로 상담받고 싶어요.', aireka: '에어레카 외벽 진단을 받고 싶어요.' };
    const EVENT_NOTE = `이벤트(${EVENT.title}) 신청이라 '외벽'과 '아파트·공동주택'을 골라 두었어요. 단지별로 뽑는 이벤트라 단지명이 필요해요.`;
    // 이벤트 신청을 고르면(주소로 들어오든 직접 누르든): 외벽 + 아파트·공동주택 자동 선택, 업체·단지명은 필수로
    const applyEvent = () => {
      const isEvent = $('input[name="type"][value="event"]', qForm).checked;
      if (isEvent) { check('part', 'wall'); check('building', 'apt'); }
      $('#q-org').required = isEvent;
      $$('[data-event-only]', qForm).forEach(el => { el.hidden = !isEvent; });
      $$('[data-not-event]', qForm).forEach(el => { el.hidden = isEvent; });
      return isEvent;
    };
    $$('input[name="type"]', qForm).forEach(r => r.addEventListener('change', () => {
      if (applyEvent()) { note.textContent = EVENT_NOTE + ' 바꿔도 괜찮아요.'; note.hidden = false; }
      else note.hidden = true;
    }));
    const said = [];
    if (params.get('type') === 'event') {
      check('type', 'event');
      applyEvent();
      said.push(EVENT_NOTE);
    } else if (params.get('part')) {
      const el = check('part', params.get('part'));
      if (el) said.push(`'${label(el)}' 상담으로 골라 두었어요.`);
    }
    const m = params.get('method');
    if (msgs[m]) { $('#q-msg').value = msgs[m]; said.push('남길 말에 한 줄 적어 두었어요.'); }
    if (said.length) { note.textContent = said.join(' ') + ' 바꿔도 괜찮아요.'; note.hidden = false; }
  }

  /* ---------- 폼 입력 확인 (화면만, 서버로 보내지 않음) ---------- */
  $$('form[data-wf-form]').forEach(form => {
    const setErr = (el, msg) => {
      // 오류 문구 자리: 칸(.field)·묶음(fieldset)은 그 안 맨 끝, 동의 체크(.agree)는 바로 아래
      const holder = el.closest('.field, fieldset, .agree');
      const isAgree = holder.matches('.agree');
      let err = isAgree ? (holder.nextElementSibling && holder.nextElementSibling.matches('.err') ? holder.nextElementSibling : null) : $(':scope > .err', holder);
      if (!err) {
        err = document.createElement('p');
        err.className = 'err';
        err.id = (el.id || el.name) + '-err';
        holder.insertAdjacentElement(isAgree ? 'afterend' : 'beforeend', err);
      }
      err.textContent = msg;
      if (msg) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', err.id); }
      else { el.removeAttribute('aria-invalid'); }
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      let first = null;
      $$('[required]', form).forEach(el => {
        let msg = '';
        const v = (el.value || '').trim();
        if (el.type === 'checkbox') { if (!el.checked) msg = '개인정보 수집·이용에 동의해 주세요.'; }
        else if (!v) msg = '이 칸을 채워 주세요.';
        else if (el.type === 'tel' && !/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(v.replace(/\s/g, ''))) msg = '연락처를 숫자로 적어 주세요. 예: 010-0000-0000';
        setErr(el, msg);
        if (msg && !first) first = el;
      });
      // 하나는 꼭 골라야 하는 묶음 (data-need-one)
      $$('fieldset[data-need-one]', form).forEach(fs => {
        const any = $$('input', fs).some(i => i.checked);
        const firstInput = $('input', fs);
        setErr(firstInput, any ? '' : '하나 이상 골라 주세요.');
        if (!any && !first) first = firstInput;
      });
      if (first) { first.focus(); return; }
      const ok = document.createElement('div');
      ok.className = 'ok-msg';
      ok.setAttribute('role', 'status');
      ok.tabIndex = -1;
      ok.innerHTML = '<b>신청 내용이 확인됐어요.</b><p>[접수 후 안내 문구 — 연락 시간 등은 펜테크 확인 필요]</p><span class="memo block">와이어프레임: 입력 확인까지만 하고 실제로 보내지 않음 (과제 조건 — 서버 연결 없음)</span>';
      form.hidden = true;
      form.after(ok);
      ok.focus();
    });
  });
})();
