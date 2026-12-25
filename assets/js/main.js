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
  const adopting = () => !['자료 요청', '취재·협력 제안', '그 밖의 질문'].includes(form.kind.value);
  const need = () => ['kind', 'org', 'contact', ...(adopting() ? ['area'] : [])];
  const preps = $$('[data-prep]').map(x => x.textContent), hint = $('#prep');
  const show = () => {
    $('h1').textContent = titles[form.kind.value] || '도입 문의';
    [$('.adopt', form), $('[data-adopt]')].forEach(x => { x.hidden = !adopting(); });
    const tip = preps[form.kind.selectedIndex - 1];
    hint.hidden = !tip; $('.preps').hidden = !!tip; hint.textContent = tip ? `미리 준비하면 빠릅니다: ${tip}` : '';
  };
  form.kind.addEventListener('change', show); show();
  const check = n => { const el = form[n], bad = !el.value.trim(); el.closest('.f').classList.toggle('bad', bad); el.setAttribute('aria-invalid', bad); return !bad; };
  need().concat('area').forEach(n => form[n].addEventListener('change', () => check(n)));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const miss = need().filter(n => !check(n));
    if (miss.length) { form[miss[0]].focus(); return; }
    const v = n => form[n].value.trim() || '아직 정하지 않음';
    const lines = [`문의 유형: ${v('kind')}`, `기관 이름: ${v('org')}`, `연락처: ${v('contact')}`];
    if (adopting()) lines.push(`지역: ${v('area')}`, `맡길 식기: ${$$('[name=item]:checked', form).map(x => x.value).join(', ') || '아직 정하지 않음'}`, `하루 사용 수량: ${v('amount')}`, `시작 희망 시기: ${v('when')}`);
    const to = 'ceo@re-able.co.kr', subject = `[${adopting() ? '도입 문의' : v('kind')}] ${v('org')}${adopting() ? ` (${v('kind')})` : ''}`;
    const body = `${lines.join('\n')}\n\n남길 말씀:\n${form.memo.value.trim() || '없음'}`;
    $('#r-to').textContent = to; $('#r-subject').textContent = subject; $('#r-body').textContent = body;
    const a = $('#mail'); a.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    $('.done').hidden = false; $('.done').focus(); a.click();
  });
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const el = $('#' + b.dataset.copy), s = $('#copied'), name = b.getAttribute('aria-label').replace(' 복사', '');
    try { await navigator.clipboard.writeText(el.textContent); s.textContent = `${name} 복사 완료. 메일에 붙여 넣어 주세요.`; }
    catch { getSelection().selectAllChildren(el); s.textContent = `${name} 글자를 선택해 두었습니다. Ctrl+C로 복사해 주세요.`; }
  }));
}
