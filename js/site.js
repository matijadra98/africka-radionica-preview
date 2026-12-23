// Afrička Radionica mockup: header, menu, reveal, product page, forms (no sending yet).
(function () {
  var hdr = document.querySelector('.hdr');
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    if (!hdr) return;
    hdr.classList.toggle('scrolled', y > 10);
    if (y < 200 || y < lastY - 6) hdr.classList.remove('up');
    else if (y > lastY + 6 && !document.querySelector('.grp.open') && !hdr.contains(document.activeElement)) hdr.classList.add('up');
    if (Math.abs(y - lastY) > 6) lastY = y;
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('meni');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('open', !open);
      hdr.classList.toggle('menu-open', !open);
      document.body.style.overflow = open ? '' : 'hidden';
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { btn.click(); btn.focus(); }
    });
  }

  // Pojavljivanje pri skrolu: samo ono što je pri učitavanju ispod ekrana
  function otkrij(root) {
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('stize'); e.target.classList.remove('ceka'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    Array.prototype.forEach.call((root || document).querySelectorAll('.rv'), function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.95) { el.classList.add('ceka'); io.observe(el); }
    });
  }

  var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var SLABE = ['196492', '203720', '198115', '266524', '204817', '197263', '205077', '197295', '174770', '198185'];
  // Kartica proizvoda: druga fotografija na prelaz mišem
  function card(p, cls) {
    var id = p.s.replace('p/', ''), g = (window.GAL || {})[id];
    return '<a class="prod' + (cls || '') + '" href="proizvod.html?p=' + id + '"><div class="ph"><img src="slike/' + p.s + '.webp" alt="' + esc(p.n) + '" loading="lazy">' +
      (g ? '<img src="slike/g/' + id + '-1.webp" alt="" loading="lazy">' : '') +
      (p.z ? '<em>' + p.z + '</em>' : p.d === 'porudzbina' ? '<em>Po porudžbini</em>' : '') + '</div><h3>' + esc(p.n) + '</h3><p>' + (p.c ? p.c + ' din.' : 'Cena na upit') + '</p></a>';
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-proizvodi]'), function (g) {
    if (!window.PROIZVODI) return;
    g.innerHTML = g.dataset.proizvodi.split(',').map(function (id) { var p = window.PROIZVODI.filter(function (x) { return x.s === 'p/' + id; })[0]; return p ? card(p, ' rv') : ''; }).join('');
  });
  // Fotografija sa kartice prelazi u fotografiju na stranici proizvoda
  document.addEventListener('click', function (e) {
    var a = e.target.closest('.prod'); if (!a) return;
    Array.prototype.forEach.call(document.querySelectorAll('img'), function (i) { i.style.viewTransitionName = 'none'; });
    a.querySelector('img').style.viewTransitionName = 'proizvod';
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) Array.prototype.forEach.call(document.querySelectorAll('.prod img'), function (i) { i.style.viewTransitionName = ''; }); });

  // Početna: izabrani dezen preko cele širine
  var tkr = document.getElementById('tk-r');
  if (tkr) {
    var bg = document.getElementById('tk-bg'), red = 0;
    tkr.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
      Array.prototype.forEach.call(tkr.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      document.getElementById('tk-n').textContent = b.getAttribute('aria-label');
      var im = new Image(), moj = ++red; im.alt = '';
      im.onload = function () {
        if (moj !== red) return;
        im.className = 'nov'; bg.appendChild(im);
        setTimeout(function () { while (bg.children.length > 1 && bg.firstElementChild !== im) bg.firstElementChild.remove(); }, 1200);
      };
      im.src = 'slike/k/t-' + b.dataset.id + '.webp';
    });
  }

  var lepo = function (g) { return ({ 'Duzina': 'Dužina', 'Duzina kombinezona': 'Dužina kombinezona', 'Duzina haljine': 'Dužina haljine', 'Duzina pantalona': 'Dužina pantalona', 'Duzina suknje': 'Dužina suknje', 'Duzina jakne': 'Dužina jakne', 'Duzina kosulje': 'Dužina košulje', 'Duzina mantila': 'Dužina mantila', 'Duzina rukava': 'Dužina rukava', 'Veličina obuce': 'Veličina obuće', 'Gramaza': 'Gramaža', 'Size': 'Veličina' })[g] || g; };

  // Ugnežđen meni: klik otvara/zatvara grupu; na računaru i prelaz mišem
  var grps = Array.prototype.slice.call(document.querySelectorAll('.grp'));
  var setGrp = function (g, o) { g.classList.toggle('open', o); g.querySelector('.grp-btn').setAttribute('aria-expanded', String(o)); };
  var desk = window.matchMedia('(min-width:781px)');
  grps.forEach(function (g) {
    var t;
    g.querySelector('.grp-btn').addEventListener('click', function () {
      var o = !g.classList.contains('open');
      if (desk.matches) grps.forEach(function (x) { if (x !== g) setGrp(x, false); });
      setGrp(g, o);
    });
    g.addEventListener('mouseenter', function () { if (!desk.matches) return; clearTimeout(t); grps.forEach(function (x) { if (x !== g) setGrp(x, false); }); setGrp(g, true); });
    g.addEventListener('mouseleave', function () { if (!desk.matches) return; t = setTimeout(function () { setGrp(g, false); }, 250); });
  });
  document.addEventListener('click', function (e) { if (desk.matches && !e.target.closest('.grp')) grps.forEach(function (x) { setGrp(x, false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') grps.forEach(function (x) { if (x.classList.contains('open') && desk.matches) { setGrp(x, false); x.querySelector('.grp-btn').focus(); } }); });

  // Category page: render from js/katalog.js by ?k=
  var grid = document.getElementById('k-grid');
  var params = new URLSearchParams(location.search);
  var cur = params.get('k');
  if (cur) {
    Array.prototype.forEach.call(document.querySelectorAll('.cats a'), function (a) {
      if (a.getAttribute('href') === 'kategorija.html?k=' + cur) {
        a.setAttribute('aria-current', 'page');
        var more = a.closest('.more'); if (more) more.querySelector('.more-btn').classList.add('has-current');
        var gr = a.closest('.grp'); if (gr) { gr.querySelector('.grp-btn').classList.add('has-current'); if (!desk.matches) setGrp(gr, true); }
      }
    });
  }
  if (grid && window.KAT && window.PROIZVODI) {
    var kat = window.KAT.filter(function (x) { return x.k === cur; })[0];
    // Zbirne stranice iz menija: Sve haljine, Sve pantalone
    var ZBIR = { haljine: ['Haljine', 'Pamučne, lanene i svilene haljine, šivene u Keniji.'], pantalone: ['Pantalone', 'Lanene, pamučne i svilene pantalone.'] };
    if (!kat && ZBIR[cur]) {
      var deca = window.KAT.filter(function (x) { return x.k.indexOf(cur + '-') === 0; });
      var uniq = function (arr) { return arr.filter(function (v, i) { return arr.indexOf(v) === i; }); };
      kat = { k: cur, n: ZBIR[cur][0], o: ZBIR[cur][1], deca: deca.map(function (x) { return x.k; }),
        m: uniq([].concat.apply([], deca.map(function (x) { return x.m || []; }))),
        f: uniq([].concat.apply([], deca.map(function (x) { return x.f || []; }))) };
    }
    var base = kat ? window.PROIZVODI.filter(function (p) { return kat.deca ? p.k.some(function (k) { return kat.deca.indexOf(k) > -1; }) : p.k.indexOf(kat.k) > -1; }) : window.PROIZVODI.slice();
    // Pretraga (?q=): po nazivu, modelu i kategoriji, bez obzira na kvačice
    var q = (params.get('q') || '').trim();
    var bez = function (t) { return String(t).toLowerCase().replace(/đ/g, 'dj').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
    if (q && !kat) {
      var reci = bez(q).split(/\s+/).map(function (w) { return w.length > 4 ? w.replace(/(e|a|i|u|o)$/, '') : w; });
      base = window.PROIZVODI.filter(function (p) {
        var t = bez(p.n + ' ' + (p.md || '') + ' ' + p.k.map(function (k) { var c = window.KAT.filter(function (x) { return x.k === k; })[0]; return c ? c.n : ''; }).join(' '));
        return reci.every(function (w) { return t.indexOf(w) > -1; });
      });
      Array.prototype.forEach.call(document.querySelectorAll('.srch input'), function (i) { i.value = q; });
    }
    if (kat) {
      document.getElementById('k-naslov').textContent = kat.n;
      document.getElementById('k-opis').textContent = kat.o;
      document.querySelector('#k-crumbs span').textContent = kat.n;
      document.title = kat.n + ' | Afrička Radionica';
    } else {
      document.getElementById('k-naslov').textContent = q ? 'Pretraga: „' + q + '“' : 'Svi proizvodi';
      document.querySelector('#k-crumbs span').textContent = q ? 'Pretraga' : 'Svi proizvodi';
      if (q) { document.getElementById('k-opis').textContent = base.length ? 'Pronađeno: ' + base.length + '. Ako ne vidite ono što tražite, pišite nam preko kontakt stranice.' : 'Nismo našli proizvod za „' + q + '“. Probajte drugu reč, npr. haljina, suknja ili japanke.'; document.title = 'Pretraga | Afrička Radionica'; }
    }
    var chips = document.getElementById('k-chips');
    var grp = (kat && /^haljine/.test(kat.k)) ? ['haljine-pamucne', 'haljine-lanene', 'haljine-svilene']
            : (kat && /^pantalone/.test(kat.k)) ? ['pantalone-lanene', 'pantalone-pamucne', 'pantalone-svilene'] : null;
    if (grp) {
      var sveK = /^haljine/.test(kat.k) ? 'haljine' : 'pantalone';
      grp = [sveK].concat(grp);
      chips.innerHTML = grp.map(function (k) {
        var n = k === sveK ? 'Sve' : window.KAT.filter(function (x) { return x.k === k; })[0].n;
        return '<a href="kategorija.html?k=' + k + '"' + (k === cur ? ' class="on" aria-current="page"' : '') + '>' + n + '</a>';
      }).join('');
    } else { chips.hidden = true; }
    // Sve haljine / Sve pantalone: prvo slike vrsta (klik vodi na tu vrstu), proizvodi ispod
    var VRSTE = {
      haljine: [['haljine-pamucne', 'Pamučne', 'haljina-grejs'], ['haljine-lanene', 'Lanene', 'k/amara'], ['haljine-svilene', 'Svilene', 'p/216146']],
      pantalone: [['pantalone-lanene', 'Lanene', 'palazzo-indigo'], ['pantalone-pamucne', 'Pamučne', 'p/198574'], ['pantalone-svilene', 'Svilene', 'p/204121']]
    };
    if (VRSTE[cur]) {
      var vr = document.getElementById('k-vrste');
      vr.innerHTML = VRSTE[cur].map(function (v) {
        return '<a class="ctile" href="kategorija.html?k=' + v[0] + '"><img src="slike/' + v[2] + '.webp" alt="" loading="lazy"><span>' + v[1] + '</span></a>';
      }).join('');
      vr.hidden = false;
      chips.hidden = true;
    }

    // Preporučeni redosled: jasne fotografije modela napred, skice i crno-beli filteri na kraj
    base.sort(function (a, b) { return (SLABE.indexOf(a.s.slice(2)) > -1) - (SLABE.indexOf(b.s.slice(2)) > -1); });
    var num = function (c) { return parseFloat(String(c).replace(/\./g, '').replace(',', '.')); };
    var DOST = [['stanje', 'Na stanju, isporuka 2–3 dana'], ['porudzbina', 'Po porudžbini, oko 3 nedelje']];
    var ATR = window.ATR || [];
    var atrBox = document.getElementById('fg-atr');
    // Samo filteri koje ta kategorija ima (kao na sadašnjem sajtu); bez kategorije svi
    var vis = function (x) { return !(kat && kat.f) || kat.f.indexOf(x.g) > -1; };
    // Glavni filter veličine (uvek vidljiv, kao dugmad): Veličina, inače Veličina obuce, inače Size
    var velBox = document.getElementById('fg-vel'), pv = -1;
    ['Veličina', 'Veličina obuce', 'Size'].some(function (n) {
      var i = ATR.map(function (x) { return x.g; }).indexOf(n);
      if (i > -1 && vis(ATR[i]) && base.some(function (p) { return p.a && p.a[n] && p.a[n].length; })) { pv = i; return true; }
      return false;
    });
    if (pv > -1) velBox.querySelector('legend').textContent = lepo(ATR[pv].g);
    else velBox.hidden = true;
    atrBox.innerHTML = ATR.map(function (x, i) {
      return (vis(x) && i !== pv) ? '<details class="fg fgd"><summary>' + lepo(x.g) + '</summary><div class="fg-list" data-name="a' + i + '"></div></details>' : '';
    }).join('');
    var models = kat && kat.m && kat.m.length ? kat.m : [];
    if (!models.length) document.getElementById('fg-model').hidden = true;
    var groups = {
      md: models.map(function (m) { return [m, m, function (p) { return p.md === m; }]; }),
      d: DOST.map(function (x) { return [x[0], x[1], function (p) { return p.d === x[0]; }]; })
    };
    var lists = { md: document.querySelector('#fg-model .fg-list'), d: document.querySelector('[data-name="d"]') };
    ATR.forEach(function (x, i) {
      if (!vis(x)) return;
      groups['a' + i] = x.v.map(function (v) { return [v, v, function (p) { return !!(p.a && p.a[x.g] && p.a[x.g].indexOf(v) > -1); }]; });
      lists['a' + i] = i === pv ? velBox.querySelector('.fg-list') : atrBox.querySelector('[data-name="a' + i + '"]');
    });
    // Atributi: samo vrednosti koje proizvodi u ovoj kategoriji imaju (kao Odoo); grupa bez vrednosti se ne prikazuje
    Object.keys(groups).forEach(function (g) {
      if (g.charAt(0) !== 'a') return;
      groups[g] = groups[g].filter(function (o) { return base.some(o[2]); });
      if (!groups[g].length) { var bx = lists[g].closest('.fgd') || lists[g].closest('fieldset'); if (bx.classList.contains('fgd')) bx.remove(); else bx.hidden = true; delete groups[g]; delete lists[g]; }
    });
    var moreF = document.getElementById('more-f');
    if (moreF && !models.length && !moreF.querySelector('.fgd')) moreF.hidden = true;
    Object.keys(groups).forEach(function (g) {
      lists[g].innerHTML = groups[g].map(function (o, i) {
        var n = base.filter(o[2]).length;
        return '<label class="fo"><input type="checkbox" name="' + g + '" value="' + o[0] + '"><span>' + o[1] + '</span><em>' + n + '</em></label>';
      }).join('');
    });
    if (models.length > 8) {
      var l = lists.md; l.classList.add('clip');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'fg-more'; b.textContent = 'Prikaži sve modele (' + models.length + ')';
      b.addEventListener('click', function () { l.classList.remove('clip'); b.remove(); });
      l.after(b);
    }
    var fform = document.getElementById('f-form'), sortSel = document.getElementById('f-sort');
    function sel(g) { return Array.prototype.map.call(fform.querySelectorAll('input[name="' + g + '"]:checked'), function (i) { return i.value; }); }
    function render() {
      var cmin = parseFloat(document.getElementById('c-min').value), cmax = parseFloat(document.getElementById('c-max').value);
      var list = base.filter(function (p) {
        var v = num(p.c);
        if (!isNaN(cmin) && v < cmin) return false;
        if (!isNaN(cmax) && v > cmax) return false;
        return Object.keys(groups).every(function (g) {
          var s = sel(g); if (!s.length) return true;
          return groups[g].some(function (o) { return s.indexOf(o[0]) > -1 && o[2](p); });
        });
      });
      var so = sortSel.value;
      if (so === 'cena-r') list.sort(function (a, b) { return num(a.c) - num(b.c); });
      if (so === 'cena-o') list.sort(function (a, b) { return num(b.c) - num(a.c); });
      if (so === 'naziv') list.sort(function (a, b) { return a.n.localeCompare(b.n, 'sr'); });
      grid.innerHTML = list.map(function (p) { return card(p); }).join('');
      document.getElementById('k-prazno').hidden = list.length > 0;
      var active = [];
      Object.keys(groups).forEach(function (g) { sel(g).forEach(function (v) { var o = groups[g].filter(function (x) { return x[0] === v; })[0]; var pre = g.charAt(0) === 'a' ? lepo(ATR[+g.slice(1)].g) + ': ' : ''; active.push([g, v, pre + o[1]]); }); });
      if (!isNaN(cmin) || !isNaN(cmax)) active.push(['cena', '', 'Cena: ' + (isNaN(cmin) ? '0' : cmin) + ' – ' + (isNaN(cmax) ? '55.000' : cmax) + ' din.']);
      document.getElementById('active-f').innerHTML = active.map(function (a) { return '<button type="button" data-g="' + a[0] + '" data-v="' + a[1] + '">' + a[2] + ' <span aria-hidden="true">×</span><span class="sr">ukloni filter</span></button>'; }).join('') + (active.length ? '<button type="button" class="clear">Poništi sve</button>' : '');
      document.getElementById('f-count').textContent = active.length ? '(' + active.length + ')' : '';
      document.getElementById('t-count').textContent = list.length + (list.length === 1 ? ' proizvod' : (list.length % 10 >= 2 && list.length % 10 <= 4 && (list.length % 100 < 12 || list.length % 100 > 14)) ? ' proizvoda' : ' proizvoda');
      document.getElementById('f-show').textContent = 'Prikaži (' + list.length + ')';
    }
    if (params.get('d')) { var dp = fform.querySelector('input[name="d"][value="' + params.get('d') + '"]'); if (dp) dp.checked = true; }
    fform.addEventListener('change', render);
    fform.addEventListener('input', function (e) { if (e.target.type === 'number') render(); });
    fform.addEventListener('submit', function (e) { e.preventDefault(); });
    sortSel.addEventListener('change', render);
    document.getElementById('active-f').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('clear')) { fform.reset(); }
      else if (b.dataset.g === 'cena') { document.getElementById('c-min').value = ''; document.getElementById('c-max').value = ''; }
      else { var i = fform.querySelector('input[name="' + b.dataset.g + '"][value="' + b.dataset.v + '"]'); if (i) i.checked = false; }
      render();
    });
    document.getElementById('f-reset').addEventListener('click', function () { fform.reset(); render(); });
    var panel = document.getElementById('filteri'), opener = document.querySelector('.f-open');
    function setPanel(o) { panel.classList.toggle('open', o); opener.setAttribute('aria-expanded', String(o)); document.body.style.overflow = o ? 'hidden' : ''; if (o) panel.querySelector('input, button').focus(); else opener.focus(); }
    opener.addEventListener('click', function () { setPanel(!panel.classList.contains('open')); });
    panel.querySelector('.f-close').addEventListener('click', function () { setPanel(false); });
    document.getElementById('f-show').addEventListener('click', function () { setPanel(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) setPanel(false); });
    render();
  }

  // Product page: ?p=<id> prikazuje taj proizvod iz js/katalog.js (bez parametra ostaje primer)
  var pdp = document.querySelector('.pdp');
  var pid = params.get('p');
  if (pdp && pid && window.PROIZVODI) {
    var P = window.PROIZVODI.filter(function (x) { return x.s === 'p/' + pid; })[0];
    if (P) {
      var K0 = window.KAT.filter(function (x) { return x.k === P.k[0]; })[0];
      var gal = document.getElementById('gal'), gn = (window.GAL || {})[pid] || 0, fg = '';
      for (var gi0 = 0; gi0 <= gn; gi0++) fg += '<figure' + (gi0 ? '' : ' class="pdp-img"') + '><button type="button" aria-label="Uvećaj fotografiju ' + (gi0 + 1) + '"><img src="slike/' + (gi0 ? 'g/' + pid + '-' + gi0 : P.s) + '.webp" alt="' + esc(P.n) + (gi0 ? ', fotografija ' + (gi0 + 1) : '') + '"' + (gi0 > 1 ? ' loading="lazy"' : '') + '></button></figure>';
      gal.innerHTML = fg;
      if (pid === '196492') gal.classList.add('slaba');
      pdp.querySelector('.crumbs').innerHTML = '<a href="kategorija.html?k=' + K0.k + '">' + esc(K0.n) + '</a>' + (P.md ? ' / ' + esc(P.md) : '');
      pdp.querySelector('h1').textContent = P.n;
      pdp.querySelector('.price').textContent = P.c ? P.c + ' din.' : 'Cena na upit';
      var nt = pdp.querySelector('.note');
      if (P.z) nt.textContent = P.z + '.'; else nt.remove();
      document.getElementById('trust').innerHTML = P.d === 'porudzbina'
        ? '<li>Šije se po porudžbini, izrada oko 3 nedelje</li><li>Plaćanje unapred, uplatom na račun</li><li>Besplatna dostava u Srbiji preko 4.000 din.</li>'
        : '<li>Plaćanje pouzećem, kuriru kad paket stigne</li><li>Na stanju, isporuka 2–3 dana</li><li>Besplatna dostava u Srbiji preko 4.000 din.</li>';
      pdp.dataset.d = P.d; pdp.dataset.id = pid;
      var fs = pdp.querySelector('fieldset'), html = '';
      Object.keys(P.a || {}).forEach(function (g, gi) {
        var lg = lepo(g);
        var tb = (g === 'Veličina' || g === 'Size') ? '<button type="button" class="tab-btn" data-tab>Tabela veličina</button>' : '';
        html += '<fieldset><legend class="leg-row"><span>' + esc(lg) + '</span>' + tb + '</legend><div class="sizes">' + P.a[g].map(function (v) {
          return '<label><input type="radio" name="' + (gi ? 'atr' + gi : 'vel') + '" value="' + esc(v) + '"><span>' + esc(v) + '</span></label>';
        }).join('') + '</div></fieldset>';
      });
      // Po porudžbini: kupac bira dezen ovde (raspoloživi dezeni sa stranice Tkanine), po vrsti tkanine modela
      if (P.d === 'porudzbina' && window.DEZENI) {
        var VRSTA = { ankara: 'Afrički pamuk', batik: 'Batik', pamuk: 'Češljani i tanki pamuk', lan: 'Lan', svila: 'Svila', viskoza: 'Viskoza' };
        var MAT = { 'haljine-pamucne': ['ankara', 'batik', 'pamuk'], 'pantalone-pamucne': ['ankara', 'batik', 'pamuk'], suknje: ['ankara', 'batik', 'pamuk'],
          'haljine-lanene': ['lan'], 'pantalone-lanene': ['lan'], kombinezoni: ['lan'], 'haljine-svilene': ['svila', 'viskoza'], 'pantalone-svilene': ['svila', 'viskoza'] };
        var gr = MAT[P.k[0]] || ['ankara', 'batik', 'pamuk', 'lan', 'svila', 'viskoza'];
        html += '<fieldset class="dez"><legend class="leg-row"><span>Dezen</span><b class="dez-iz" id="dez-iz">nije izabran</b></legend>' +
          (gr.length > 1 ? '<div class="dez-tabs" role="tablist">' + gr.map(function (g, i) { return '<button type="button" role="tab" data-g="' + g + '" aria-selected="' + (i ? 'false' : 'true') + '">' + VRSTA[g] + '</button>'; }).join('') + '</div>' : '<p class="dez-vr">' + VRSTA[gr[0]] + '</p>') +
          gr.map(function (g, i) {
            return '<div class="dez-grid" data-g="' + g + '"' + (i ? ' hidden' : '') + '>' + window.DEZENI.filter(function (z) { return z.g === g; }).map(function (z) {
              var zn = esc(z.n.charAt(0).toUpperCase() + z.n.slice(1));
              return '<label title="' + zn + '"><input type="radio" name="dezen" value="' + zn + '" data-id="' + z.id + '"><img src="slike/dezeni/' + z.id + '.webp" alt="" loading="lazy"><span>' + zn + '</span></label>';
            }).join('') + '</div>';
          }).join('') + '</fieldset>';
        var ghost = pdp.querySelector('.pdp-actions .btn-ghost'); if (ghost) ghost.remove();
      }
      fs.outerHTML = html;
      var dz = pdp.querySelector('.dez');
      if (dz) {
        dz.addEventListener('click', function (e) {
          var t = e.target.closest('.dez-tabs button'); if (!t) return;
          Array.prototype.forEach.call(dz.querySelectorAll('.dez-tabs button'), function (b) { b.setAttribute('aria-selected', String(b === t)); });
          Array.prototype.forEach.call(dz.querySelectorAll('.dez-grid'), function (g) { g.hidden = g.dataset.g !== t.dataset.g; });
        });
        // Izabrani dezen se vidi krupno, kao druga fotografija u galeriji
        dz.addEventListener('change', function (e) {
          if (e.target.name !== 'dezen') return;
          var iz = document.getElementById('dez-iz'); iz.textContent = e.target.value; iz.style.color = 'var(--ink)';
          var st = gal.querySelector('.tkan'); if (st) st.remove();
          if ((window.DEZ_MALI || []).indexOf(+e.target.dataset.id) < 0) {
            var f = document.createElement('figure'); f.className = 'tkan';
            f.innerHTML = '<button type="button" aria-label="Uvećaj dezen"><img src="slike/dezeni-v/' + e.target.dataset.id + '.webp" alt="Tkanina ' + esc(e.target.value) + '"></button><figcaption>Dezen: ' + esc(e.target.value) + '</figcaption>';
            gal.insertBefore(f, gal.children[1] || null);
          }
          brojac();
        });
      }
      var op = pdp.querySelector('.acc details p');
      if (P.o) op.textContent = P.o;
      document.title = P.n + ' | Afrička Radionica';
      var rel = window.PROIZVODI.filter(function (x) { return x !== P && x.k.indexOf(P.k[0]) > -1; }).slice(0, 4);
      var sec = document.querySelector('.pdp ~ .sec, .sec');
      if (sec && rel.length) {
        sec.querySelector('h2').textContent = 'Još iz kategorije ' + K0.n;
        var mo = sec.querySelector('a.more'); mo.href = 'kategorija.html?k=' + K0.k; mo.textContent = 'Sve iz kategorije';
        sec.querySelector('.grid').innerHTML = rel.map(function (x) { return card(x, ' rv'); }).join('');
      }
    }
  }

  // Galerija: brojač na telefonu, uvećanje preko celog ekrana
  var galE = document.getElementById('gal'), galN = document.getElementById('gal-n');
  function brojac() {
    if (!galE || !galN) return;
    var n = galE.children.length, i = Math.round(galE.scrollLeft / Math.max(galE.clientWidth, 1)) + 1;
    galN.textContent = n > 1 ? Math.min(i, n) + ' / ' + n + ', prevucite za još fotografija' : '';
  }
  if (galE) {
    brojac();
    galE.addEventListener('scroll', brojac, { passive: true });
    var lup = document.getElementById('lup'), li = lup.querySelector('img'), lk = 0;
    var lset = function (i) { var im = galE.querySelectorAll('img'); lk = (i + im.length) % im.length; li.className = ''; li.src = im[lk].getAttribute('src'); li.alt = im[lk].alt; lup.querySelector('p span').style.visibility = im.length > 1 ? '' : 'hidden'; };
    galE.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; lset(Array.prototype.indexOf.call(galE.children, b.parentElement)); lup.showModal(); });
    lup.addEventListener('click', function (e) { var b = e.target.closest('[data-l]'); if (b) { if (b.dataset.l === '0') lup.close(); else lset(lk + (+b.dataset.l)); } else if (e.target === li) li.classList.toggle('x2'); });
    lup.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') lset(lk + 1); if (e.key === 'ArrowLeft') lset(lk - 1); });
  }
  // Korpa: čuva se u ovom pregledaču (localStorage), bez naloga
  var KEY = 'ar-korpa';
  function readCart() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function saveCart(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} updBag(); }
  function updBag() { var n = readCart().length; Array.prototype.forEach.call(document.querySelectorAll('.bag-n'), function (b) { b.textContent = n; }); var bg = document.querySelector('.bag'); if (bg) bg.setAttribute('aria-label', 'Korpa, ' + n + ' artikala'); }
  updBag();

  // Korpa sa strane: otvara se posle dodavanja i na klik „Korpa“
  var fio = document.createElement('dialog'); fio.className = 'fio'; fio.setAttribute('aria-labelledby', 'fio-n');
  fio.innerHTML = '<div class="fio-h"><h2 id="fio-n">Korpa</h2><button type="button" class="tab-btn" data-x>Zatvori</button></div><div class="fio-l"></div><div class="fio-f"><div class="cart-sum" style="margin:0 0 8px"></div><a class="btn" href="korpa.html">Poruči</a><button type="button" class="btn btn-ghost" data-x>Nastavi kupovinu</button></div>';
  document.body.appendChild(fio);
  function drawFio() {
    var c = readCart(), u = 0;
    fio.querySelector('.fio-l').innerHTML = c.length ? '<ul class="cart-items">' + c.map(function (x, i) {
      u += parseFloat(String(x.c).replace(/[^\d,]/g, '').replace(',', '.')) || 0;
      return '<li><img src="' + x.img + '" alt=""><div><h3>' + esc(x.n) + '</h3><p>' + esc(x.iz || '') + '</p><p>' + (x.d === 'porudzbina' ? 'Po porudžbini, oko 3 nedelje' : 'Na stanju, 2–3 dana') + '</p><button type="button" class="rm" data-i="' + i + '">Ukloni</button></div><b>' + x.c + '</b></li>';
    }).join('') + '</ul>' : '<p class="empty">Korpa je prazna.</p>';
    fio.querySelector('.cart-sum').innerHTML = c.length ? '<div><span>Dostava</span><span>' + (u >= 4000 ? 'besplatna' : 'po ceni kurirske službe') + '</span></div><div class="tot"><span>Ukupno</span><span>' + String(Math.round(u)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' din.</span></div>' : '';
    fio.querySelector('a.btn').hidden = !c.length;
  }
  fio.addEventListener('click', function (e) {
    if (e.target === fio || e.target.closest('[data-x]')) fio.close();
    var b = e.target.closest('.rm'); if (b) { var c = readCart(); c.splice(+b.dataset.i, 1); saveCart(c); drawFio(); }
  });
  var bagA = document.querySelector('.bag');
  if (bagA && !document.getElementById('c-items')) bagA.addEventListener('click', function (e) { e.preventDefault(); drawFio(); fio.showModal(); });

  // Tabela veličina
  var dlg = document.getElementById('tabela');
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-tab]') && dlg) { dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''); }
    if (e.target.closest('.tab-close') && dlg) { dlg.close ? dlg.close() : dlg.removeAttribute('open'); }
  });
  if (dlg) dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  var add = document.getElementById('add');
  if (add) add.addEventListener('click', function () {
    var msg = document.getElementById('added');
    msg.hidden = false;
    var izbor = [], fali = [];
    Array.prototype.forEach.call(document.querySelectorAll('.pdp fieldset'), function (f) {
      var c = f.querySelector('input:checked'), n = f.querySelector('legend span') ? f.querySelector('legend span').textContent : f.querySelector('legend').textContent;
      if (c) izbor.push(n + ': ' + c.value); else fali.push(n.toLowerCase());
    });
    if (fali.length) { var prvi = document.querySelector('.pdp fieldset:not(:has(input:checked))'); if (prvi) prvi.scrollIntoView({ behavior: 'smooth', block: 'center' }); msg.textContent = 'Prvo izaberite: ' + fali.join(', ').replace(/, ([^,]*)$/, ' i $1') + '.'; msg.className = 'added warn'; return; }
    var pd = document.querySelector('.pdp');
    var img = pd.querySelector('.pdp-img img').getAttribute('src');
    var cn = pd.querySelector('.price').textContent;
    var c = readCart();
    c.push({ n: pd.querySelector('h1').textContent, c: cn, img: img, iz: izbor.join(', '), d: pd.dataset.d || 'stanje' });
    saveCart(c);
    msg.className = 'added';
    msg.hidden = true; drawFio(); fio.showModal();
  });

  // Telefon: dugme za kupovinu ostaje pri ruci dok glavno dugme nije na ekranu
  var bb = document.getElementById('buybar');
  if (bb && add && 'IntersectionObserver' in window) {
    document.getElementById('bb-n').textContent = document.querySelector('.pdp .price').textContent;
    document.getElementById('bb-add').addEventListener('click', function () { add.click(); });
    new IntersectionObserver(function (en) { bb.classList.toggle('on', !en[0].isIntersecting); }).observe(add);
  }

  // Stranica Korpa
  var cItems = document.getElementById('c-items');
  if (cItems) {
    var cnum = function (t) { return parseFloat(String(t).replace(/[^\d,]/g, '').replace(',', '.')) || 0; };
    var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' din.'; };
    var primer = false;
    var drawCart = function () {
      var c = readCart();
      if (!c.length && !primer && window.PROIZVODI) {
        var ex = window.PROIZVODI.filter(function (p) { return p.s === 'p/196414'; })[0] || window.PROIZVODI[0];
        c = [{ n: ex.n, c: ex.c + ' din.', img: 'slike/' + ex.s + '.webp', iz: 'Veličina: S/M', d: ex.d, primer: true }];
        document.getElementById('c-primer').hidden = false;
      } else document.getElementById('c-primer').hidden = true;
      cItems.innerHTML = c.map(function (x, i) {
        return '<li><img src="' + x.img + '" alt=""><div><h3>' + x.n + '</h3><p>' + (x.iz || '') + '</p><p>' + (x.d === 'porudzbina' ? 'Po porudžbini, oko 3 nedelje' : 'Na stanju, 2–3 dana') + '</p><button type="button" class="rm" data-i="' + i + '"' + (x.primer ? ' data-primer="1"' : '') + '>Ukloni</button></div><b>' + x.c + '</b></li>';
      }).join('');
      var sum = c.reduce(function (a, x) { return a + cnum(x.c); }, 0);
      document.getElementById('c-sum').innerHTML = c.length ? '<div><span>Proizvodi</span><span>' + fmt(sum) + '</span></div><div><span>Dostava</span><span>' + (sum >= 4000 ? 'besplatna' : 'po ceni kurirske službe') + '</span></div><div class="tot"><span>Ukupno</span><span>' + fmt(sum) + '</span></div>' : '';
      document.getElementById('c-prazno').hidden = c.length > 0;
      document.getElementById('c-form').hidden = c.length === 0;
      // Pravilo (korisnik 18.11.2026): sve na stanju, isporuka 2–3 dana → može pouzeće (ili račun, kartica);
      // u svakom drugom slučaju samo uplata na račun unapred.
      var svePoStanju = c.every(function (x) { return x.d !== 'porudzbina'; });
      var info = document.getElementById('pay-info');
      ['pay-pouzece', 'pay-kartica'].forEach(function (id) {
        var l = document.getElementById(id); l.hidden = !svePoStanju;
        if (!svePoStanju) l.querySelector('input').checked = false;
      });
      var rc = document.querySelector('#pay-racun input');
      if (!svePoStanju) {
        info.hidden = false;
        info.textContent = 'U korpi je komad koji se šije po porudžbini (oko 3 nedelje), pa se porudžbina plaća unapred, uplatom na račun. Izrada počinje kad uplata stigne.';
        rc.checked = true;
      } else { info.hidden = true; }
    };
    drawCart();
    cItems.addEventListener('click', function (e) {
      var b = e.target.closest('.rm'); if (!b) return;
      if (b.dataset.primer) { primer = true; cItems.innerHTML = ''; document.getElementById('c-primer').hidden = true; document.getElementById('c-sum').innerHTML = ''; document.getElementById('c-prazno').hidden = false; document.getElementById('c-form').hidden = true; return; }
      var c = readCart(); c.splice(+b.dataset.i, 1); saveCart(c); drawCart();
    });
    var cf = document.getElementById('c-form');
    cf.addEventListener('change', function (e) {
      if (e.target.name === 'placanje') {
        document.getElementById('e-c-pay').textContent = '';
      }
    });
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, first = null;
      var chk = function (id, msg) {
        var el = document.getElementById(id), er = document.getElementById('e-' + id);
        var bad = msg(el.value.trim());
        er.textContent = bad || ''; el.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad) { ok = false; first = first || el; }
      };
      chk('c-ime', function (v) { return v.length < 3 ? 'Upišite ime i prezime.' : ''; });
      chk('c-tel', function (v) { return v.replace(/\D/g, '').length < 8 ? 'Upišite broj telefona, npr. 064 123 4567.' : ''; });
      chk('c-adr', function (v) { return v.length < 3 ? 'Upišite ulicu i broj.' : ''; });
      chk('c-mesto', function (v) { return v.length < 2 ? 'Upišite mesto.' : ''; });
      chk('c-pb', function (v) { return !/^\d{5}$/.test(v.replace(/\s/g, '')) ? 'Poštanski broj ima 5 cifara, npr. 11000.' : ''; });
      var pay = cf.querySelector('input[name="placanje"]:checked');
      chk('c-email', function (v) { return !v ? 'Upišite email, na njega šaljemo potvrdu porudžbine.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Proverite email adresu, npr. ime@gmail.com.' : ''; });
      var ep = document.getElementById('e-c-pay');
      if (!pay) { ep.textContent = 'Izaberite način plaćanja.'; ok = false; first = first || cf.querySelector('input[name="placanje"]:not(:disabled)'); } else ep.textContent = '';
      var st = document.getElementById('c-status');
      st.hidden = false;
      if (!ok) { st.className = 'status bad f-wide'; st.textContent = 'Proverite označena polja.'; if (first) first.focus(); return; }
      st.className = 'status ok f-wide';
      st.textContent = 'Hvala! Ovo je pregled novog sajta, pa porudžbina nije poslata. Na pravom sajtu na email biste dobili potvrdu porudžbine' + (pay.value === 'pouzece' ? ', a paket plaćate kuriru.' : pay.value === 'racun' ? ' i podatke za uplatu.' : ' i link za plaćanje karticom.');
      st.focus();
    });
  }

  otkrij();

  // Contact form: validation only
  var form = document.getElementById('kontakt-forma');
  if (!form) return;
  var msgs = { ime: 'Upišite ime i prezime.', email: 'Upišite ispravnu email adresu.', tema: 'Izaberite temu.', poruka: 'Napišite poruku.' };
  try {
    var t = new URLSearchParams(location.search).get('tema');
    if (t && form.tema.querySelector('option[value="' + t + '"]')) form.tema.value = t;
    if (location.hash === '#po-meri') form.tema.value = 'po-meri';
  } catch (e) {}
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    ['ime', 'email', 'tema', 'poruka'].forEach(function (n) {
      var f = form[n], ok = f.value.trim() !== '' && f.checkValidity();
      f.setAttribute('aria-invalid', ok ? 'false' : 'true');
      document.getElementById('e-' + n).textContent = ok ? '' : msgs[n];
      if (!ok && !bad) bad = f;
    });
    var st = document.getElementById('status');
    st.hidden = false;
    if (bad) { st.className = 'status bad'; st.textContent = 'Proverite označena polja.'; bad.focus(); return; }
    st.className = 'status ok';
    st.textContent = 'Hvala. Ovo je pregled novog sajta, pa poruka nije poslata. Pišite nam na shop@africkaradionica.com.';
    st.focus();
  });
})();
