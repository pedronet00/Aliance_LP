/* Mini-sistema do hero. Tudo acontece na página: nada é enviado nem guardado.
   As telas dividem o mesmo estado, então o que se registra numa aparece no painel. */
(() => {
  'use strict';
  const raiz = document.getElementById('sistema');
  if (!raiz) return;
  const id = s => document.getElementById(s);
  const $$ = s => [...raiz.querySelectorAll(s)];
  const seguro = t => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const moeda = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const erroEm = (campo, alvo, msg) => { alvo.textContent = msg; if (msg) campo.setAttribute('aria-invalid', 'true'); else campo.removeAttribute('aria-invalid'); };

  const total = { Membro: 312, Congregado: 58, Visitante: 21 };
  let novos = 7;
  const caixa = { dizimo: 1842000, oferta: 493550, outros: 128000 }, MES_ANTERIOR = 2389500;
  const pessoas = [
    ['Ana Clara Souza', 'Membro', 22], ['Beatriz Lima', 'Membro', 41], ['Caio Ferraz', 'Congregado', 35], ['Lucas Prado', 'Membro', 27],
    ['Marina Duarte', 'Membro', 33], ['Pedro Antunes', 'Visitante', 29], ['Rafael Nunes', 'Membro', 38], ['Rute Siqueira', 'Membro', 64], ['Sônia Batista', 'Congregado', 52],
  ].map(([nome, situacao, idade]) => ({ nome, situacao, idade }));

  let sumir;
  const avisar = t => { const e = id('s-toast'); e.textContent = t; e.classList.add('visivel'); clearTimeout(sumir); sumir = setTimeout(() => e.classList.remove('visivel'), 2600); };

  /* Painel: só redesenha o que mudou e destaca para a pessoa perceber. */
  const por = (alvo, texto) => {
    const e = id(alvo); if (e.textContent === texto.replace(/\s/g, ' ')) return;
    e.textContent = texto.replace(/\s/g, ' '); e.classList.remove('mudou'); void e.offsetWidth; e.classList.add('mudou');
  };
  raiz.addEventListener('animationend', e => e.target.classList.remove('mudou'));
  const painel = () => {
    por('p-membros', String(total.Membro)); por('p-congregados', String(total.Congregado)); por('p-visitantes', String(total.Visitante)); por('p-novos', String(novos));
    const soma = caixa.dizimo + caixa.oferta + caixa.outros;
    por('p-total', moeda(soma)); por('p-dizimo', moeda(caixa.dizimo)); por('p-oferta', moeda(caixa.oferta)); por('p-outros', moeda(caixa.outros));
    por('p-variacao', `${((soma / MES_ANTERIOR - 1) * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}% acima`);
    [caixa.dizimo, caixa.oferta, caixa.outros].forEach((v, i) => { id('p-barra').children[i].style.flex = v; });
    const pend = publicada ? vagas.filter(v => v.quem && !v.ok).length : 0;
    por('p-rascunhos', publicada ? '0' : '1'); id('p-rascunhos-t').textContent = publicada ? 'escalas em rascunho' : 'escala futura em rascunho';
    por('p-pendentes', String(pend)); id('p-pendentes-t').textContent = pend === 1 ? 'confirmação pendente' : 'confirmações pendentes';
    const vieram = 79 + (salva ?? 0), todos = 97 + (salva === null ? 0 : alunos.length), pct = Math.round((vieram / todos) * 100);
    por('p-ebd', `${pct}%`); por('p-ebd-t', `${vieram} de ${todos} presentes`); id('p-ebd-m').style.width = `${pct}%`;
  };

  const abrir = (tela, filtro) => {
    id('s-toast').classList.remove('visivel');
    $$('.tela').forEach(t => { t.hidden = t.dataset.de !== tela; });
    $$('.sis-menu [data-tela]').forEach(b => {
      if (b.dataset.tela !== tela) { b.removeAttribute('aria-current'); return; }
      b.setAttribute('aria-current', 'page');
      const m = b.parentElement; m.scrollLeft = b.offsetLeft - m.offsetLeft - (m.clientWidth - b.offsetWidth) / 2;
    });
    if (tela === 'painel') painel();
    if (tela === 'membros' && filtro !== undefined) { id('m-busca').value = ''; id('m-filtro').value = filtro; listar(); }
  };
  raiz.addEventListener('click', e => {
    const b = e.target.closest('[data-tela]'); if (!b) return;
    abrir(b.dataset.tela, b.dataset.filtro);
    // Quem veio de um atalho dentro da tela precisa do foco na tela nova.
    if (!b.closest('.sis-menu')) raiz.querySelector('.tela:not([hidden]) h2').focus({ preventScroll: true });
  });

  /* Membros */
  const plano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const listar = () => {
    const busca = plano(id('m-busca').value.trim()), sit = id('m-filtro').value;
    const achou = pessoas.filter(p => plano(p.nome).includes(busca) && (!sit || p.situacao === sit)), mostra = achou.slice(0, 5);
    id('m-lista').innerHTML = mostra.map(p => `<li><span><b>${seguro(p.nome)}</b>${p.idade ? `${p.idade} anos` : 'Idade não informada'}</span><em class="selo">${p.situacao}</em></li>`).join('') || '<li><span><b>Ninguém encontrado com esses filtros</b>Confira a busca ou mude a situação.</span></li>';
    const geral = sit ? total[sit] : total.Membro + total.Congregado + total.Visitante;
    id('m-conta').textContent = busca ? `${achou.length} ${achou.length === 1 ? 'resultado' : 'resultados'} nesta amostra` : `Mostrando ${mostra.length} de ${geral} cadastros`;
  };
  id('m-busca').addEventListener('input', listar); id('m-filtro').addEventListener('change', listar);
  const formAberto = v => { id('m-form').hidden = !v; id('m-novo').setAttribute('aria-expanded', v); if (v) id('m-nome').focus({ preventScroll: true }); else { id('m-form').reset(); erroEm(id('m-nome'), id('m-erro'), ''); } };
  id('m-novo').addEventListener('click', () => formAberto(id('m-form').hidden));
  id('m-cancelar').addEventListener('click', () => { formAberto(false); id('m-novo').focus({ preventScroll: true }); });
  id('m-nome').addEventListener('input', () => erroEm(id('m-nome'), id('m-erro'), ''));
  id('m-form').addEventListener('submit', e => {
    e.preventDefault();
    const nome = id('m-nome').value.trim(), situacao = id('m-situacao').value;
    if (!nome) { erroEm(id('m-nome'), id('m-erro'), 'Informe o nome.'); id('m-nome').focus(); return; }
    pessoas.unshift({ nome, situacao }); total[situacao]++; novos++;
    id('m-busca').value = ''; id('m-filtro').value = '';
    formAberto(false); listar(); contribuintes(); id('m-novo').focus({ preventScroll: true }); avisar('Cadastro salvo.');
  });

  /* Escala */
  let publicada = false;
  const vagas = [
    { funcao: 'Vocal', quem: 'Marina Duarte', opcoes: ['Marina Duarte', 'Ana Clara Souza'] },
    { funcao: 'Teclado', quem: 'Rafael Nunes', opcoes: ['Rafael Nunes', 'Caio Ferraz'] },
    { funcao: 'Violão', quem: '', opcoes: ['Davi Fontes', 'Lucas Prado'] },
  ];
  const escala = () => {
    id('e-lista').innerHTML = vagas.map((v, i) => `<li><span><b>${v.funcao}</b>${v.quem || 'Vaga aberta'}</span>${v.quem
      ? `<span class="e-fim"><em class="selo ${publicada ? (v.ok ? 'selo-verde' : 'selo-ouro') : ''}">${publicada ? (v.ok ? 'Confirmado' : 'Pendente') : 'Não avisado'}</em>${publicada ? '' : `<button type="button" class="elo" data-tirar="${i}" aria-label="Tirar ${v.quem} de ${v.funcao}">Tirar</button>`}</span>`
      : `<span class="e-vaga"><select class="campo" id="e-vaga-${i}" aria-label="Escalar em ${v.funcao}"><option value="">Escolher pessoa…</option>${v.opcoes.map(o => `<option>${o}</option>`).join('')}</select><button type="button" class="btn btn-claro" data-escalar="${i}">Escalar</button></span><p class="erro" role="alert"></p>`}</li>`).join('');
    id('e-status').textContent = publicada ? 'Publicada' : 'Rascunho'; id('e-status').className = `selo${publicada ? ' selo-verde' : ''}`;
    id('e-publicar').hidden = publicada;
    if (publicada) {
      const equipe = vagas.filter(v => v.quem), ok = equipe.filter(v => v.ok).length;
      id('e-aviso').textContent = ok === equipe.length && equipe.length === vagas.length ? 'Equipe completa: todos confirmaram.' : `Convite enviado. ${ok} de ${equipe.length} ${ok === 1 ? 'confirmou' : 'confirmaram'}.`;
    }
  };
  // Simula a resposta de cada voluntário chegando, sem apagar o que a pessoa está escolhendo.
  const responder = (v, ms) => setTimeout(() => {
    v.ok = true;
    const escolhas = $$('#e-lista select').map(s => [s.id, s.value]), foco = document.activeElement?.id;
    escala(); escolhas.forEach(([k, x]) => { if (id(k)) id(k).value = x; }); if (foco?.startsWith('e-vaga')) id(foco)?.focus({ preventScroll: true });
    painel(); avisar(`${v.quem} confirmou presença.`);
  }, ms);
  id('e-lista').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tirar) { vagas[b.dataset.tirar].quem = ''; escala(); id(`e-vaga-${b.dataset.tirar}`).focus({ preventScroll: true }); return; }
    const v = vagas[b.dataset.escalar], campo = id(`e-vaga-${b.dataset.escalar}`), alvo = b.closest('li').querySelector('.erro');
    if (!campo.value) { erroEm(campo, alvo, 'Escolha uma pessoa.'); campo.focus(); return; }
    if (campo.value === 'Davi Fontes') { erroEm(campo, alvo, 'Davi informou que não pode nesta data.'); campo.focus(); return; }
    v.quem = campo.value; escala(); avisar('Pessoa incluída.');
    if (publicada) { painel(); responder(v, 2200); } else id('e-publicar').focus({ preventScroll: true });
  });
  id('e-publicar').addEventListener('click', () => {
    const equipe = vagas.filter(v => v.quem);
    if (!equipe.length) { id('e-aviso').textContent = 'Escale ao menos uma pessoa antes de publicar.'; return; }
    publicada = true; escala(); painel(); avisar('Escala publicada.');
    raiz.querySelector('[data-de=escala] h2').focus({ preventScroll: true });
    equipe.forEach((v, i) => responder(v, 2200 + i * 2600));
  });

  /* Chamada: marcar Bíblia ou revista já conta como presente, igual ao sistema. */
  let salva = null, alterada = true;
  const alunos = ['Ana Clara Souza', 'Davi Fontes', 'Ester Carvalho', 'Gabriel Teles'].map(nome => ({ nome, veio: false, biblia: false, revista: false }));
  id('c-lista').innerHTML = alunos.map((a, i) => `<li><button type="button" class="c-nome" data-i="${i}" data-k="veio" aria-label="Presença de ${a.nome}"><i><svg class="ic" aria-hidden="true"><use href="#i-check"/></svg></i>${a.nome}</button><button type="button" class="c-item" data-i="${i}" data-k="biblia" aria-label="Bíblia de ${a.nome}">Bíblia</button><button type="button" class="c-item" data-i="${i}" data-k="revista" aria-label="Revista de ${a.nome}">Revista</button></li>`).join('');
  const presentes = () => alunos.filter(a => a.veio).length;
  const chamada = () => {
    $$('#c-lista button').forEach(b => b.setAttribute('aria-pressed', alunos[b.dataset.i][b.dataset.k]));
    id('c-conta').textContent = `${presentes()} de ${alunos.length} presentes`;
    id('c-estado').textContent = alterada ? 'Ainda não salvo' : 'Tudo salvo';
    id('c-salvar').disabled = !alterada;
  };
  id('c-lista').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const a = alunos[b.dataset.i], k = b.dataset.k; a[k] = !a[k];
    if (k === 'veio') { if (!a.veio) a.biblia = a.revista = false; } else if (a[k]) a.veio = true;
    alterada = true; chamada();
  });
  id('c-todos').addEventListener('click', () => { alunos.forEach(a => { a.veio = true; }); alterada = true; chamada(); });
  id('c-salvar').addEventListener('click', () => { avisar(salva === null ? 'Chamada registrada.' : 'Chamada corrigida.'); salva = presentes(); alterada = false; chamada(); });

  /* Contribuição */
  let recibo = 1042, lancados = 0, somado = 0;
  const valor = id('l-valor'), quem = id('l-quem'), tipo = () => raiz.querySelector('[name=l-tipo]:checked').value;
  const contribuintes = () => {
    const antes = quem.value;
    quem.innerHTML = `<option value="">${tipo() === 'Dízimo' ? 'Escolher dizimista…' : 'Anônimo'}</option>${pessoas.filter(p => p.situacao !== 'Visitante').map(p => `<option>${seguro(p.nome)}</option>`).join('')}`;
    quem.value = antes; if (quem.selectedIndex < 0) quem.value = '';
  };
  $$('[name=l-tipo]').forEach(r => r.addEventListener('change', () => { contribuintes(); erroEm(quem, id('l-quem-erro'), ''); }));
  const centavos = () => Number(valor.value.replace(/\D/g, '').slice(0, 9));
  valor.addEventListener('input', () => { const c = centavos(); valor.value = c ? (c / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : ''; erroEm(valor, id('l-valor-erro'), ''); });
  quem.addEventListener('change', () => erroEm(quem, id('l-quem-erro'), ''));
  id('l-form').addEventListener('submit', e => {
    e.preventDefault();
    const c = centavos(), t = tipo(), semDono = t === 'Dízimo' && !quem.value;
    erroEm(valor, id('l-valor-erro'), c ? '' : 'Informe um valor maior que zero.');
    erroEm(quem, id('l-quem-erro'), semDono ? 'Escolha o dizimista.' : '');
    if (!c || semDono) { (c ? quem : valor).focus(); return; }
    caixa[t === 'Dízimo' ? 'dizimo' : t === 'Oferta' ? 'oferta' : 'outros'] += c; lancados++; somado += c;
    const r = id('l-recibo'); r.hidden = false;
    r.textContent = `Recibo nº ${++recibo}: ${t} de ${moeda(c)}, ${quem.value || 'anônimo'}, ${raiz.querySelector('[name=l-forma]:checked').value}.${lancados > 1 ? ` ${lancados} lançamentos agora, ${moeda(somado)}.` : ''}`;
    id('l-ver').hidden = false; valor.value = ''; quem.value = ''; valor.focus({ preventScroll: true });
  });

  listar(); escala(); chamada(); contribuintes();
})();
