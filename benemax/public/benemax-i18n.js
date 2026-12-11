/* BenemaxADM: tradução pt-BR no navegador (complementa a tradução do servidor). */
(function () {
  var D = null, BUSY = false;
  var SKIP = { SCRIPT: 1, STYLE: 1, CODE: 1, PRE: 1, TEXTAREA: 1, KBD: 1, SAMP: 1, NOSCRIPT: 1 };
  var SKIPSEL = '.xterm,.cm-editor,.monaco-editor,[contenteditable],[data-no-translate],pre,code';
  var UN = { second: ['segundo', 'segundos'], minute: ['minuto', 'minutos'], hour: ['hora', 'horas'], day: ['dia', 'dias'], week: ['semana', 'semanas'], month: ['mês', 'meses'], year: ['ano', 'anos'] };
  var DIAS = { Sun: 'dom', Mon: 'seg', Tue: 'ter', Wed: 'qua', Thu: 'qui', Fri: 'sex', Sat: 'sáb' };
  var MES = { Jan: 'jan', Feb: 'fev', Mar: 'mar', Apr: 'abr', May: 'mai', Jun: 'jun', Jul: 'jul', Aug: 'ago', Sep: 'set', Oct: 'out', Nov: 'nov', Dec: 'dez' };
  function br(s) { return s.replace(/Coolify/g, 'BenemaxADM'); }
  function t(s) {
    if (!s) return s;
    var k = s.replace(/\s+/g, ' ').trim();
    if (!k) return null;
    if (D[k] !== undefined) return D[k];
    var b = br(k);
    if (D[b] !== undefined) return D[b];
    return null;
  }
  function tt(s) { var r = t(s); return r === null ? br(s) : r; }
  function hora(h, m, ap) { h = +h; if (ap === 'PM' && h < 12) h += 12; if (ap === 'AM' && h === 12) h = 0; return (h < 10 ? '0' : '') + h + ':' + m; }
  var P = [
    [/^(\d+|an?|one) (second|minute|hour|day|week|month|year)s? ago$/i, function (m) { var n = /^\d+$/.test(m[1]) ? +m[1] : 1; var u = UN[m[2].toLowerCase()]; return 'há ' + n + ' ' + (n === 1 ? u[0] : u[1]); }],
    [/^in (\d+|an?) (second|minute|hour|day|week|month|year)s?$/i, function (m) { var n = /^\d+$/.test(m[1]) ? +m[1] : 1; var u = UN[m[2].toLowerCase()]; return 'em ' + n + ' ' + (n === 1 ? u[0] : u[1]); }],
    [/^Configure (Public Git Repository|Private Git Repository \(with Deploy Key\)|Git Repository \(with (GitHub|GitLab|Gitea \/ Forgejo) App\))$/, function (m) { return 'Configurar ' + (m[1] === 'Public Git Repository' ? 'repositório Git público' : m[1].indexOf('Deploy Key') > 0 ? 'repositório Git privado (com chave de deploy)' : 'repositório Git (com app do ' + m[2] + ')'); }],
    [/^Git Repository \(with (GitHub|GitLab|Gitea \/ Forgejo) App\)$/, function (m) { return 'Repositório Git (com app do ' + m[1] + ')'; }],
    [/^Configure ([A-Z0-9][^ ]*(?: (?:[A-Z0-9/][^ ]*))*)$/, function (m) { return 'Configurar ' + m[1]; }],
    [/^Add resource to (.+)$/, function (m) { return 'Adicionar recurso em ' + m[1]; }],
    [/^Abrir settings for (.+)$/, function (m) { return 'Abrir configurações de ' + m[1]; }],
    [/^Open settings for (.+)$/, function (m) { return 'Abrir configurações de ' + m[1]; }],
    [/^Show all environments in (.+)$/, function (m) { return 'Mostrar todos os ambientes de ' + m[1]; }],
    [/^Shared variables for (.+)$/, function (m) { return 'Variáveis compartilhadas de ' + m[1]; }],
    [/^Clone this environment inside (.+)$/, function (m) { return 'Clonar este ambiente dentro de ' + m[1]; }],
    [/^Environment settings in (.+)$/, function (m) { return 'Configurações do ambiente em ' + m[1]; }],
    [/^Name and describe this environment inside (.+)\.$/, function (m) { return 'Dê nome e descrição a este ambiente dentro de ' + m[1] + '.'; }],
    [/^(\d+) resources? will be cloned\.$/, function (m) { return m[1] + (m[1] === '1' ? ' recurso será clonado.' : ' recursos serão clonados.'); }],
    [/^Used by: (.+)\.$/, function (m) { return 'Usado por: ' + m[1] + '.'; }],
    [/^Used by Compose services: (.+)$/, function (m) { return 'Usado pelos serviços do Compose: ' + m[1]; }],
    [/^Directories \((\d+)\)$/, function (m) { return 'Pastas (' + m[1] + ')'; }],
    [/^(\d+) resources? on (\d+) servers? (was|were) not scanned, so BenemaxADM cannot tell\.$/, function (m) { return m[1] + ' recurso(s) em ' + m[2] + ' servidor(es) não foi(ram) analisado(s), então o BenemaxADM não consegue dizer.'; }],
    [/^(\d+) updates? available, (\d+) of them security updates?\.$/, function (m) { return m[1] + ' atualizações disponíveis, ' + m[2] + ' de segurança.'; }],
    [/^(\d+) updates can restart Docker, the running containers, or core system services, or need a reboot\.$/, function (m) { return m[1] + ' atualizações podem reiniciar o Docker, os contêineres ou serviços do sistema, ou exigir reinício do servidor.'; }],
    [/^Running · Filter by Running$/, function () { return 'Rodando · Filtrar por rodando'; }],
    [/^About an hour ago$/, function () { return 'Há cerca de uma hora'; }],
    [/^just now$/i, function () { return 'agora mesmo'; }],
    [/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat), (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4}) (\d{1,2}):(\d{2}) (AM|PM)$/, function (m) { return DIAS[m[1]] + ', ' + m[3] + ' de ' + MES[m[2]] + ' de ' + m[4] + ' ' + hora(m[5], m[6], m[7]); }],
    [/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4})$/, function (m) { return m[2] + ' de ' + MES[m[1]] + ' de ' + m[3]; }],
    [/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{1,2}:\d{2}(:\d{2})?)$/, function (m) { return m[2] + ' de ' + MES[m[1]] + ', ' + m[3]; }],
    [/^Terminal session (ended|started) on (.+)$/, function (m) { return 'Sessão de terminal ' + (m[1] === 'ended' ? 'encerrada' : 'iniciada') + ' em ' + m[2]; }],
    [/^UTC: (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (.+)$/, function (m) { return 'UTC: ' + m[2] + ' de ' + MES[m[1]] + ', ' + m[3]; }],
    [/^Your time: (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (.+)$/, function (m) { return 'Seu horário: ' + m[2] + ' de ' + MES[m[1]] + ', ' + m[3]; }],
    [/^Your time: (.+)$/, function (m) { return 'Seu horário: ' + m[1]; }],
    [/^(.+) \| (Coolify|BenemaxADM)$/, function (m) { return tt(m[1]) + ' | BenemaxADM'; }],
    [/^More information about (.+)$/, function (m) { return 'Mais informações sobre ' + tt(m[1]); }],
    [/^Sort by (.+), sorted (ascending|descending)$/, function (m) { return 'Ordenar por ' + tt(m[1]) + ', ' + (m[2] === 'ascending' ? 'crescente' : 'decrescente'); }],
    [/^Sort by (.+)$/, function (m) { return 'Ordenar por ' + tt(m[1]); }],
    [/^Filter by (.+)$/, function (m) { return 'Filtrar por ' + tt(m[1]); }],
    [/^Team: (.+)$/, function (m) { return 'Equipe: ' + tt(m[1]); }],
    [/^Server status: (.+)$/, function (m) { return 'Status do servidor: ' + tt(m[1]); }],
    [/^Account menu for (.+)$/, function (m) { return 'Menu da conta de ' + m[1]; }],
    [/^Edit (.+)'s key$/, function (m) { return 'Editar chave de ' + m[1]; }],
    [/^(.+)'s key$/, function (m) { return 'Chave de ' + m[1]; }],
    [/^(.+)'s Team$/, function (m) { return 'Equipe de ' + m[1]; }],
    [/^(\d+) unread changelog entr(y|ies)$/, function (m) { return m[1] + (m[1] === '1' ? ' novidade não lida' : ' novidades não lidas'); }],
    [/^(\d+) environments?$/, function (m) { return m[1] + (m[1] === '1' ? ' ambiente' : ' ambientes'); }],
    [/^(\d+) environments? · (\d+) resources?$/, function (m) { return m[1] + (m[1] === '1' ? ' ambiente' : ' ambientes') + ' · ' + m[2] + (m[2] === '1' ? ' recurso' : ' recursos'); }],
    [/^(\d+) projects?$/, function (m) { return m[1] + (m[1] === '1' ? ' projeto' : ' projetos'); }],
    [/^(\d+) services?$/, function (m) { return m[1] + (m[1] === '1' ? ' serviço' : ' serviços'); }],
    [/^(\d+) applications?$/, function (m) { return m[1] + (m[1] === '1' ? ' aplicação' : ' aplicações'); }],
    [/^(\d+) databases?$/, function (m) { return m[1] + (m[1] === '1' ? ' banco' : ' bancos'); }],
    [/^(\d+) resources?$/, function (m) { return m[1] + (m[1] === '1' ? ' recurso' : ' recursos'); }],
    [/^(\d+) variables?$/, function (m) { return m[1] + (m[1] === '1' ? ' variável' : ' variáveis'); }],
    [/^(\d+) members?$/, function (m) { return m[1] + (m[1] === '1' ? ' membro' : ' membros'); }],
    [/^(\d+) servers?$/, function (m) { return m[1] + (m[1] === '1' ? ' servidor' : ' servidores'); }],
    [/^(\d+) of (\d+) members do not have two-factor authentication enabled\.$/, function (m) { return m[1] + ' de ' + m[2] + ' membros estão sem verificação em duas etapas.'; }],
    [/^(\d+)\s*[–-]\s*(\d+) of (\d+)$/, function (m) { return m[1] + '–' + m[2] + ' de ' + m[3]; }],
    [/^(\d+) of (\d+)$/, function (m) { return m[1] + ' de ' + m[2]; }],
    [/^The (\d+) resources in this list, from all pages\.$/, function (m) { return 'Os ' + m[1] + ' recursos desta lista, de todas as páginas.'; }],
    [/^(\d+) pasted lines? ready to send$/, function (m) { return m[1] + ' linha(s) colada(s) pronta(s) para enviar'; }],
    [/^Total (.+)$/, function (m) { return 'Total ' + m[1]; }],
    [/^Reclaimable (.+)$/, function (m) { return 'Recuperável ' + m[1]; }],
    [/^(.+) \(Unmanaged container\), (.+)$/, function (m) { return m[1] + ' (contêiner não gerenciado), ' + tt(m[2]); }],
    [/^Use BenemaxADM default \((.+)\)$/, function (m) { return 'Usar padrão (' + tt(m[1]) + ')'; }],
    [/^Selected permissions: (.+)$/, function (m) { return 'Permissões escolhidas: ' + m[1].split(', ').map(tt).join(', '); }],
    [/^[·•]?\s*Trusted (.+)$/, function (m) { return '· Confiável desde ' + m[1]; }],
    [/^(.+) Login Succeeded$/, function (m) { return m[1] + ' fez login'; }],
    [/^(.+) Registered$/, function (m) { return m[1] + ' se cadastrou'; }],
    [/^(.+) Updated$/, function (m) { return m[1] + ' foi atualizado'; }],
    [/^Delete the certificate for (.+) from acme\.json\.$/, function (m) { return 'Excluir o certificado de ' + m[1] + ' do acme.json.'; }],
    [/^Delete (\d+) certificates? that no route and no resource on this server uses: (.+)$/, function (m) { return 'Excluir ' + m[1] + ' certificado(s) que nenhuma rota ou recurso deste servidor usa: ' + m[2]; }],
    [/^Delete certificate for (.+)$/, function (m) { return 'Excluir certificado de ' + m[1]; }],
    [/^Delete (.+) from this server\.$/, function (m) { return 'Excluir ' + m[1] + ' deste servidor.'; }],
    [/^Delete unused \((\d+)\)$/, function (m) { return 'Excluir sem uso (' + m[1] + ')'; }],
    [/^Back to the (.+) menu$/, function (m) { return 'Voltar ao menu ' + m[1]; }],
    [/^Open (.+)$/, function (m) { var r = t(m[1]); return 'Abrir ' + (r === null ? m[1] : r.charAt(0).toLowerCase() + r.slice(1)); }],
    [/^Delete (.+)$/, function (m) { return 'Excluir ' + m[1]; }],
    [/^Edit (.+)$/, function (m) { return 'Editar ' + m[1]; }],
    [/^Set up on (.+)$/, function (m) { return 'Configurar no ' + m[1]; }],
    [/^Enable (.+) on (.+)$/, function (m) { return 'Ativar ' + tt(m[1]).toLowerCase() + ' no ' + m[2]; }],
    [/^(.+) \((\d+)\)$/, function (m) { var r = t(m[1]); return r === null ? null : r + ' (' + m[2] + ')'; }],
    [/^(.+):$/, function (m) { var r = t(m[1]); return r === null ? null : r + ':'; }]
  ];
  function trad(s) {
    var r = t(s);
    if (r !== null) return r;
    var k = br(s.replace(/\s+/g, ' ').trim());
    if (!/[A-Za-z]/.test(k)) return null;
    for (var i = 0; i < P.length; i++) {
      var m = k.match(P[i][0]);
      if (m) { var o = P[i][1](m); if (o !== null && o !== undefined) return o; }
    }
    if (k.indexOf('Coolify') >= 0) return br(k);
    return null;
  }
  function pular(el) {
    if (!el || el.nodeType !== 1) return false;
    if (SKIP[String(el.tagName).toUpperCase()]) return true;
    return !!(el.closest && el.closest(SKIPSEL));
  }
  function texto(n) {
    var v = n.nodeValue;
    if (!v || !/[A-Za-z]/.test(v) || pular(n.parentElement)) return;
    var r = trad(v);
    if (r === null || r === v.replace(/\s+/g, ' ').trim()) return;
    var ini = v.match(/^\s*/)[0], fim = v.match(/\s*$/)[0];
    n.nodeValue = ini + r + fim;
  }
  var ATTR = ['placeholder', 'title', 'aria-label', 'data-tip', 'alt'];
  function attrs(el) {
    if (pular(el) && el.tagName !== 'TEXTAREA') return;
    for (var i = 0; i < ATTR.length; i++) {
      var v = el.getAttribute(ATTR[i]);
      if (!v || !/[A-Za-z]/.test(v)) continue;
      var r = trad(v);
      if (r !== null && r !== v) el.setAttribute(ATTR[i], r);
    }
    if (el.tagName === 'INPUT' && (el.type === 'submit' || el.type === 'button') && el.value) {
      var r2 = trad(el.value); if (r2 !== null && r2 !== el.value) el.value = r2;
    }
  }
  function varre(raiz) {
    if (!raiz) return;
    if (raiz.nodeType === 3) { texto(raiz); return; }
    if (raiz.nodeType !== 1 && raiz.nodeType !== 9 && raiz.nodeType !== 11) return;
    if (raiz.nodeType === 1) { if (pular(raiz)) return; attrs(raiz); }
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: function (n) { if (n.nodeType === 1 && pular(n)) { if (n.tagName === 'TEXTAREA') attrs(n); return NodeFilter.FILTER_REJECT; } return NodeFilter.FILTER_ACCEPT; }
    });
    var n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) texto(n); else attrs(n); }
  }
  function tudo() {
    if (BUSY) return; BUSY = true;
    try { varre(document.body); if (document.title) { var r = trad(document.title); document.title = r === null ? br(document.title) : r; } } finally { BUSY = false; }
  }
  function inicia() {
    tudo();
    new MutationObserver(function (ms) {
      if (BUSY) return; BUSY = true;
      try {
        for (var i = 0; i < ms.length; i++) {
          var m = ms[i];
          if (m.type === 'characterData') texto(m.target);
          else if (m.type === 'attributes') attrs(m.target);
          else for (var j = 0; j < m.addedNodes.length; j++) varre(m.addedNodes[j]);
        }
      } finally { BUSY = false; }
    }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
    document.addEventListener('livewire:navigated', tudo);
    setInterval(function () { if (!document.hidden) tudo(); }, 1200);
    try { if (window.Livewire && Livewire.hook) Livewire.hook('commit', function (o) { o.succeed(function () { setTimeout(tudo, 0); setTimeout(tudo, 300); }); }); } catch (e) {}
  }
  var v = (document.currentScript && document.currentScript.getAttribute('data-v')) || '1';
  fetch('/benemax-ptbr.json?v=' + v, { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) {
    D = j;
    if (document.body) inicia(); else document.addEventListener('DOMContentLoaded', inicia);
  }).catch(function () {});
})();
