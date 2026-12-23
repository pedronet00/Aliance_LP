/* Pequenas interações da landing page. Os dados são de uma igreja fictícia. */
(() => {
  'use strict';
  const id = s => document.getElementById(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const icone = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;

  // Escala: a resposta do voluntário aparece na lista da líder.
  const botoes = id('esc-botoes'), iniciais = botoes.innerHTML, pergunta = id('esc-texto').innerHTML;
  const TOM = { Pendente: 'ouro', Confirmado: 'verde', Recusado: 'vermelho' };
  botoes.addEventListener('click', e => {
    const b = e.target.closest('[data-r]'); if (!b) return;
    const r = b.dataset.r, selo = id('esc-selo');
    selo.className = `selo selo-${TOM[r]}`; selo.textContent = r;
    id('esc-conta').textContent = `${r === 'Confirmado' ? 3 : 2} de 3 confirmaram`;
    id('esc-texto').innerHTML = r === 'Pendente' ? pergunta : r === 'Confirmado' ? '<b>Presença confirmada.</b> A líder já viu a resposta.' : '<b>Resposta enviada.</b> A líder já pode chamar outra pessoa.';
    botoes.innerHTML = r === 'Pendente' ? iniciais : '<button type="button" class="btn btn-claro" data-r="Pendente">Mudar resposta</button>';
    botoes.querySelector('button').focus({ preventScroll: true });
  });

  // Contribuição: valor em centavos, recibo numerado.
  const valor = id('lan-valor'); let numero = 1042;
  const centavos = () => Number(valor.value.replace(/\D/g, '').slice(0, 9));
  const erroEm = (campo, alvo, msg) => { alvo.textContent = msg; if (msg) campo.setAttribute('aria-invalid', 'true'); else campo.removeAttribute('aria-invalid'); };
  valor.addEventListener('input', () => { const c = centavos(); valor.value = c ? (c / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : ''; erroEm(valor, id('lan-erro'), ''); });
  id('demo-lancar').addEventListener('submit', e => {
    e.preventDefault();
    const c = centavos();
    erroEm(valor, id('lan-erro'), c ? '' : 'Informe um valor maior que zero.');
    if (!c) { valor.focus(); return; }
    const r = id('lan-recibo'); r.classList.add('pronto');
    r.textContent = `Recibo nº ${++numero}: ${e.target.elements.tipo.value} de ${(c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`;
  });

  // Chamada
  const alunos = $$('.chamada-lista button');
  const contar = () => { id('cha-conta').textContent = `${alunos.filter(a => a.getAttribute('aria-pressed') === 'true').length} de ${alunos.length} presentes`; };
  alunos.forEach(a => a.addEventListener('click', () => {
    const p = a.getAttribute('aria-pressed') !== 'true'; a.setAttribute('aria-pressed', p);
    const s = a.querySelector('.selo'); if (s) s.hidden = p;
    contar();
  }));
  contar();

  // Tabela de perfis
  $$('#perfis tr').forEach(tr => tr.insertAdjacentHTML('beforeend', [...tr.dataset.p].map(v => (v === '1' ? `<td><span role="img" aria-label="Acessa">${icone('check')}</span></td>` : '<td class="nao"><span role="img" aria-label="Não acessa">–</span></td>')).join('')));

  // Celular: o botão fixo some no topo e quando o formulário está na tela.
  const visiveis = new Set();
  const obs = new IntersectionObserver(es => {
    es.forEach(e => (e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target)));
    id('barra-fixa').classList.toggle('visivel', !visiveis.size);
  });
  [document.querySelector('.abertura .acoes'), id('contato')].forEach(x => obs.observe(x));

  // Pedido de demonstração
  const form = id('form-contato'), FALTA = { nome: 'Informe seu nome.', igreja: 'Informe o nome da igreja.' };
  Object.keys(FALTA).forEach(n => form.elements[n].addEventListener('input', e => erroEm(e.target, id(`c-${n}-erro`), '')));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = form.elements, faltam = Object.keys(FALTA).filter(n => !f[n].value.trim());
    Object.keys(FALTA).forEach(n => erroEm(f[n], id(`c-${n}-erro`), faltam.includes(n) ? FALTA[n] : ''));
    if (faltam.length) { f[faltam[0]].focus(); return; }
    const texto = `Olá! Sou ${f.nome.value.trim()}, da ${f.igreja.value.trim()}. Quero uma demonstração do Aliance.\nMembros: ${f.tamanho.value}`;
    const url = `https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(texto)}`;
    window.open(url, '_blank', 'noopener');
    const a = Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noopener', textContent: 'Abrir o WhatsApp' });
    id('form-nota').replaceChildren('Mensagem pronta: é só enviar. Não abriu? ', a);
  });
})();
