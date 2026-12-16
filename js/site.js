/* 펜테크 디자인 시안 — 모든 페이지 공통 스크립트 (라이브러리 없음)
   1. 헤더·하위 메뉴·모바일 메뉴   2. 거르기 탭 (영상·공정·FAQ·인증)   3. 시공사례 지붕/외벽/바닥 탭
   4. 협약사 찾기   5. 견적문의 미리 채우기   6. 폼 입력 확인 (화면만, 서버로 보내지 않음) */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const body = document.body;
  const params = new URLSearchParams(location.search);

  /* ---------- 1. 헤더 ---------- */
  const hdr = $('#hdr');
  const onScrollHdr = () => hdr.classList.toggle('is-solid', scrollY > 10);
  addEventListener('scroll', onScrollHdr, { passive: true });
  addEventListener('pageshow', onScrollHdr); // 새로고침 뒤 브라우저가 스크롤 위치를 되돌린 경우
  addEventListener('load', onScrollHdr);
  onScrollHdr();

  const navBtn = $('.nav-toggle');
  const gnb = $('#gnb');
  const setMenu = open => {
    body.classList.toggle('menu-open', open);
    navBtn.setAttribute('aria-expanded', String(open));
    navBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  };
  navBtn.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  // 메뉴를 누르면 하위 메뉴가 닫힘 · 마우스로 누를 때는 포커스가 남지 않게
  gnb.addEventListener('mousedown', e => { if (e.target.closest('a')) e.preventDefault(); });
  gnb.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    if (body.classList.contains('menu-open')) setMenu(false);
    else a.closest('.gnb-list > li').classList.add('shut');
  });
  $$('.gnb-list > li').forEach(li => li.addEventListener('mouseleave', () => li.classList.remove('shut')));
  addEventListener('keydown', e => {
    const dlg = $('#evDialog');
    if (e.key !== 'Escape' || (dlg && dlg.open)) return;
    if (body.classList.contains('menu-open')) { setMenu(false); navBtn.focus(); }
    else if (gnb.contains(document.activeElement)) document.activeElement.blur();
  });

  /* ---------- 2. 거르기 탭: data-filter="#목록" / 항목에 data-tags ---------- */
  $$('[data-filter]').forEach(box => {
    const list = $(box.dataset.filter);
    const items = $$(':scope > [data-tags]', list);
    const apply = f => {
      $$('button', box).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
      items.forEach(it => { it.hidden = f !== 'all' && !it.dataset.tags.split(' ').includes(f); });
      list.dispatchEvent(new Event('filtered'));
    };
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) apply(b.dataset.f); });
    // ?tag=루프가드 처럼 들어오면 그 탭으로 (공법 페이지의 '질문 모두 보기')
    const pre = params.get('tag');
    if (pre && $$('button', box).some(b => b.dataset.f === pre)) apply(pre);
  });

  /* ---------- 3. 시공사례: 지붕/외벽/바닥 탭 (페이지를 다시 열지 않고 바꿈) ---------- */
  if (body.dataset.page === 'cases') {
    const panels = $$('[data-tab]');
    const names = { roof: '지붕방수', wall: '외벽보수·방수', floor: '바닥재' };
    const showTab = t => {
      if (!names[t]) t = 'roof';
      panels.forEach(p => { p.hidden = p.dataset.tab !== t; });
      $$('a[href^="cases.html?tab="]').forEach(a => {
        const on = a.getAttribute('href') === 'cases.html?tab=' + t;
        if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
      const last = $('.crumb [data-last]');
      if (last) last.textContent = names[t];
    };
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="cases.html?tab="]');
      if (!a) return;
      e.preventDefault();
      const t = new URL(a.href).searchParams.get('tab');
      history.replaceState(null, '', 'cases.html?tab=' + t);
      showTab(t);
      if (body.classList.contains('menu-open')) setMenu(false);
    });
    showTab(params.get('tab'));
  }

  /* ---------- 협력기업: 같은 페이지 안의 두 탭(모집·목록)은 지금 보는 곳에 표시 ---------- */
  if (body.dataset.page === 'partners') {
    const tabs = $$('.subnav a');
    const mark = () => {
      const listTop = $('#list').getBoundingClientRect().top;
      const cur = listTop < innerHeight * 0.4 ? '#list' : '#join';
      tabs.forEach(a => { if (a.hash === cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    };
    addEventListener('scroll', mark, { passive: true });
    addEventListener('hashchange', mark);
    mark();
  }

  /* ---------- 4. 협력기업: 협약사 목록 지역·이름 찾기 ---------- */
  const pSearch = $('#pSearch');
  if (pSearch) {
    const region = $('#pRegion');
    const rows = $$('#pTable tbody tr');
    const count = $('#pCount');
    const empty = $('#pEmpty');
    const run = () => {
      const q = pSearch.value.trim();
      let n = 0;
      rows.forEach(r => {
        const ok = (region.value === 'all' || r.dataset.region === region.value) && (!q || r.dataset.name.includes(q));
        r.hidden = !ok;
        if (ok) n++;
      });
      count.textContent = n;
      empty.hidden = n > 0;
    };
    pSearch.addEventListener('input', run);
    region.addEventListener('change', run);
    run();
  }

  /* ---------- 5. 견적문의: 들어온 길에 따라 미리 채우기 ----------
     ?type=event  → 이벤트 신청 + 외벽 + 공동주택 (메인 e '무료 진단 신청하기', 신청 창의 '더 자세히 남기기')
     ?part=roof|wall|parking|road|unknown → 그 부위 (각 공법 페이지 끝의 상담 버튼)
     ?method=polyurea|aireka → '더 남길 말'에 한 줄 */
  const qForm = $('#quoteForm');
  if (qForm) {
    const note = $('#prefillNote');
    const check = (name, value) => { const el = $(`input[name="${name}"][value="${value}"]`, qForm); if (el) el.checked = true; return el; };
    const label = el => (el && el.nextElementSibling ? el.nextElementSibling.textContent.trim() : '');
    const msgs = { polyurea: '폴리우레아 공법으로 상담받고 싶어요.', aireka: '에어레카 외벽 진단을 받고 싶어요.' };
    const EVENT_NOTE = "이벤트(외벽 균열 무료 진단) 신청이라 '외벽'과 '아파트·공동주택'을 골라 두었어요. 단지별로 뽑는 이벤트라 단지명이 필요해요.";
    const show = t => { note.textContent = t; note.hidden = !t; };
    // 이벤트 신청을 고르면(주소로 들어오든 직접 누르든): 외벽 + 아파트·공동주택 자동 선택, 업체·단지명은 필수로
    const applyEvent = () => {
      const isEvent = $('input[name="type"][value="event"]', qForm).checked;
      if (isEvent) { check('part', 'wall'); check('building', 'apt'); }
      $('#q-org').required = isEvent;
      $$('[data-event-only]', qForm).forEach(el => { el.hidden = !isEvent; });
      $$('[data-not-event]', qForm).forEach(el => { el.hidden = isEvent; });
      return isEvent;
    };
    $$('input[name="type"]', qForm).forEach(r => r.addEventListener('change', () => show(applyEvent() ? EVENT_NOTE + ' 바꿔도 괜찮아요.' : '')));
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
    if (said.length) show(said.join(' ') + ' 바꿔도 괜찮아요.');

    // 첨부 파일: 고른 파일 이름을 보여 줌 (보내지는 않음)
    const file = $('#q-file');
    if (file) file.addEventListener('change', () => {
      $('#q-file-name').textContent = file.files.length ? [...file.files].map(f => f.name).join(', ') : '고른 파일 없음';
    });
  }

  /* ---------- 6. 폼 입력 확인 (화면만, 서버로 보내지 않음) ---------- */
  $$('form[data-form]').forEach(form => {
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
      else el.removeAttribute('aria-invalid');
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      let first = null;
      $$('[required]', form).forEach(el => {
        const v = (el.value || '').trim();
        let msg = '';
        if (el.type === 'checkbox') { if (!el.checked) msg = '개인정보 수집·이용에 동의해 주세요.'; }
        else if (!v) msg = '이 칸을 채워 주세요.';
        else if (el.type === 'tel' && !/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(v.replace(/\s/g, ''))) msg = '연락처를 숫자로 적어 주세요. 예: 010-0000-0000';
        else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = '이메일 주소를 확인해 주세요. 예: name@example.com';
        setErr(el, msg);
        if (msg && !first) first = el;
      });
      if (first) { first.focus(); return; }
      const ok = document.createElement('div');
      ok.className = 'ok-msg';
      ok.setAttribute('role', 'status');
      ok.tabIndex = -1;
      ok.innerHTML = `<b>${form.dataset.ok || '신청 내용을 확인했어요.'}</b><p>시안이라 실제로 보내지는 않아요.</p>`;
      form.hidden = true;
      form.after(ok);
      ok.focus();
    });
  });
})();
