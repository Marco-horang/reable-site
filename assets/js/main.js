// 본문과 메뉴는 HTML에 다 있습니다. 여기서는 휴대폰 메뉴, 소식 분류, 문의 양식만 다룹니다.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const burger = $('.burger'), nav = $('.nav');
const menu = open => { burger.setAttribute('aria-expanded', open); $('.sr', burger).textContent = open ? '메뉴 닫기' : '메뉴 열기'; nav.classList.toggle('on', open); };
burger.addEventListener('click', () => menu(burger.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { menu(false); burger.focus(); } });
document.addEventListener('click', e => { if (!e.target.closest('.top') || e.target.closest('.nav a')) menu(false); });

$$('.filter button').forEach((b, _, all) => b.addEventListener('click', () => {
  all.forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('.news li').forEach(li => { li.hidden = b.dataset.k !== '전체' && li.dataset.k !== b.dataset.k; });
}));

const form = $('#ask-form');
if (form) {
  // 주소 뒤의 ?type= 값에 맞춰 유형을 골라 둡니다.
  const types = { kids: '어린이집·유치원', biz: '기업·단체', eco: '공공기관·행사', doc: '자료 요청', press: '취재·협력 제안', ask: '그 밖의 질문' };
  const titles = { '자료 요청': '자료 요청', '취재·협력 제안': '취재·협력 제안', '그 밖의 질문': '질문 보내기' };
  const kind = types[new URLSearchParams(location.search).get('type')];
  if (kind) form.kind.value = kind;
  const lead = $('.ph .lead'), ask = lead.textContent;
  const adopting = () => !['자료 요청', '취재·협력 제안', '그 밖의 질문'].includes(form.kind.value);
  const need = () => ['kind', 'org', 'contact', ...(adopting() ? ['area'] : [])];
  const preps = $$('[data-prep]').map(x => x.textContent), hint = $('#prep');
  const show = () => {
    $('h1').textContent = titles[form.kind.value] || '도입 문의';
    lead.textContent = form.kind.value === '자료 요청' ? '필요한 서류 이름과 쓰실 곳을 적어 주세요. 담당자가 준비해 드립니다.' : ask;
    [$('.adopt', form), $('[data-adopt]')].forEach(x => { x.hidden = !adopting(); });
    const tip = preps[form.kind.selectedIndex - 1];
    hint.hidden = !tip; $('.preps').hidden = !!tip; hint.textContent = tip ? `미리 준비하시면 상담이 빨라집니다: ${tip}` : '';
  };
  form.kind.addEventListener('change', show); show();
  const check = n => { const el = form[n], bad = !el.value.trim(); el.closest('.f').classList.toggle('bad', bad); el.setAttribute('aria-invalid', bad); return !bad; };
  need().concat('area').forEach(n => form[n].addEventListener('change', () => check(n)));
  const send = $('[type=submit]', form), fail = $('#fail'), done = $('#done');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const miss = need().filter(n => !check(n));
    if (miss.length) { form[miss[0]].focus(); return; }
    const data = new URLSearchParams(new FormData(form));
    if (!adopting()) ['area', 'item', 'amount', 'start_when'].forEach(n => data.delete(n));
    send.disabled = true; send.textContent = '보내는 중입니다'; fail.textContent = '';
    let why = '';
    try {
      const r = await fetch(form.action, { method: 'POST', body: data, signal: AbortSignal.timeout(20000) });
      if (!r.ok) why = (await r.json()).error;
    } catch { why = '지금은 연결이 되지 않습니다.'; }
    send.disabled = false; send.textContent = '문의 보내기';
    if (why) { fail.textContent = `${why} 적으신 내용은 그대로 있습니다. 다시 눌러도 안 되면 1668-5243으로 전화해 주세요.`; return; }
    $('#r-contact').textContent = data.get('contact');
    form.hidden = true; done.hidden = false;
    done.scrollIntoView({ block: 'center', behavior: 'instant' }); done.focus({ preventScroll: true });  // 긴 양식이 사라지면 화면이 아래로 밀린다
  });
}
