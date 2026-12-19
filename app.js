// L105 Pumps web app. All numbers come from data.js (generated from calc.py).
(function () {
  'use strict';
  var D = window.CHART;
  var TABS = [['lines', 'Lines'], ['hand', 'Hand'], ['highrise', 'High-rise'], ['blitz', 'Blitz'], ['supply', 'Supply'], ['calcs', 'Calcs'], ['info', 'Info']];
  var APP_VERSION = '1.3';
  var blitzLow = false;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function section(title, body, sub, cls) {
    return '<section class="card ' + (cls || '') + '"><h2><span>' + esc(title) + '</span>' +
      (sub ? '<small>' + esc(sub) + '</small>' : '') + '</h2><div class="body">' + body + '</div></section>';
  }
  function bullets(items) {
    return '<ul>' + items.map(function (it) {
      return '<li>' + (it[0] ? '<b>' + esc(it[0]) + ':</b> ' : '') + esc(it[1]) + '</li>';
    }).join('') + '</ul>';
  }
  function numTable(head, rows, cls) {
    return '<table class="nums ' + (cls || '') + '"><thead><tr>' +
      head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><th>' + r[0] + '</th>' + r[1].map(function (v) { return '<td>' + esc(v) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
  }

  // ------------------------------------------------------------ Lines (first screen)
  function lines() {
    var rows = D.lines.map(function (l) {
      var info = l.breakaway
        ? '<div class="name ba"><i class="conn"></i>' + esc(l.name) + '</div><div class="tag grey">' + esc(l.tag) + '</div>' +
          '<div class="noz">' + esc(l.nozzle) + '</div>'
        : '<div class="name">' + esc(l.name) + '</div><div class="tag t-' + l.color + '">' + esc(l.tag) + '</div>' +
          '<div class="noz">' + esc(l.hose) + ' \u00b7 ' + esc(l.nozzle) + '</div>';
      return '<div class="line c-' + l.color + (l.breakaway ? ' ba' : '') + '">' +
        '<div class="bar' + (l.breakaway ? ' striped' : '') + '"></div>' +
        '<div class="info">' + info + '<div class="rated">' + esc(l.rated) + '</div>' +
        (l.note ? '<div class="note t-' + l.color + '">' + esc(l.note) + '</div>' : '') + '</div>' +
        '<div class="gpm">' + esc(l.gpm) + '<small>gpm</small></div>' +
        '<div class="psi' + (l.breakaway ? ' striped' : '') + '"><span>' + l.psi + '</span></div>' +
        '</div>';
    }).join('');
    return '<div class="card"><div class="lhead"><span>LINE</span><span>GPM</span><span>PUMP PSI</span></div>' + rows + '</div>' +
      section('ADJUST', bullets(D.adjust), '', 'accent');
  }

  // ------------------------------------------------------------ Hand method
  // Same geometry as the Android app: finger i sits in column i of 5 so the chips line up under it.
  function handSvg(tips, bases, flows) {
    var col = 100, h = 300, fw = 46, palmTop = 156, palmBot = 240;
    var topY = [0, 30, 12, 24, 54];
    var tT = [50, 108], tR = [135, palmBot - fw * 0.4];
    var fT = [1, 2, 3, 4].map(function (i) { return [col * (i + 0.5), topY[i] + fw / 2]; });
    var fB = [1, 2, 3, 4].map(function (i) { return [col * (i + 0.5), palmTop + fw / 2]; });
    function ln(a, b, cls, wd) {
      return '<line class="' + cls + '" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke-width="' + wd + '"/>';
    }
    var s = '<svg class="hand" viewBox="0 0 500 ' + h + '" aria-hidden="true">';
    s += ln(tR, tT, 'e', fw + 6);
    fB.forEach(function (b, i) { s += ln(b, fT[i], 'e', fw + 6); });
    s += ln(tR, tT, 's', fw);
    fB.forEach(function (b, i) { s += ln(b, fT[i], 's', fw); });
    var pl = col * 1.5 - fw / 2 - 8, pr = col * 4.5 + fw / 2 + 8;
    s += '<rect class="palm" x="' + pl + '" y="' + palmTop + '" width="' + (pr - pl) + '" height="' + (palmBot - palmTop) + '" rx="26"/>';
    [tT].concat(fT).forEach(function (c, i) {
      s += '<circle class="tip" cx="' + c[0] + '" cy="' + c[1] + '" r="19"/><text class="tipt" x="' + c[0] + '" y="' + c[1] + '">' + tips[i] + '</text>';
    });
    if (bases) {
      var tb = [tR[0] + (tT[0] - tR[0]) * 0.45, tR[1] + (tT[1] - tR[1]) * 0.45];
      [tb].concat([1, 2, 3, 4].map(function (i) { return [col * (i + 0.5), palmTop + 26]; })).forEach(function (c, i) {
        s += '<circle class="base" cx="' + c[0] + '" cy="' + c[1] + '" r="17"/><text class="baset" x="' + c[0] + '" y="' + c[1] + '">' + bases[i] + '</text>';
      });
    }
    flows.forEach(function (f, i) {
      s += '<text class="flow" x="' + col * (i + 0.5) + '" y="' + (palmBot + 32) + '">' + esc(f) + '</text>';
    });
    return s + '</svg>';
  }
  function chip(r) {
    return r.breakaway
      ? '<span class="chip striped c-' + r.color + '"><span>' + esc(r.chip) + '</span></span>'
      : '<span class="chip c-' + r.color + '">' + esc(r.chip) + '</span>';
  }
  function fingers(rows) {
    var cols = ['', '', '', '', ''];
    rows.forEach(function (r) { if (r.finger >= 0) cols[r.finger] += chip(r); });
    return '<div class="fingers">' + cols.map(function (c) { return '<div>' + c + '</div>'; }).join('') + '</div>';
  }
  function hand() {
    var one = D.hand.filter(function (r) { return r.hose === '1\u00be"'; });
    var two = D.hand.filter(function (r) { return r.hose === '2\u00bd"'; });
    var table = '<div class="hrow head"><div class="l">LINE</div><div class="m">HAND MATH</div><div class="head-c">BY HAND</div><div class="head-c">CHART</div></div>' +
      D.hand.map(function (r) {
        return '<div class="hrow"><div class="l"><b><span class="sw c-' + r.color + (r.breakaway ? ' striped' : '') + '"></span>' +
          esc(r.label) + '</b><div>' + esc(r.gpm) + ' gpm \u00b7 ' + esc(r.hose) + ' \u00b7 ' + esc(r.where) + '</div></div>' +
          '<div class="m">' + esc(r.math) + '</div><div class="bh">' + r.byHand + '</div>' +
          '<div class="ch"><div class="psi mini c-' + r.color + (r.breakaway ? ' striped' : '') + '"><span>' + r.chart + '</span></div></div></div>';
      }).join('');
    return section('FIREGROUND HAND METHOD',
      '<p style="margin:0">Mental math for a lay that isn\'t on the chart. The hand assumes textbook hose, so on our Combat Ready ' +
      '1\u00be" it runs 5 to 45 psi high. Pump the Lines numbers; use the hand for anything else.</p>') +
      section('1\u00be" HAND', '<b>Friction loss per 100\' = tip \u00d7 12</b>' +
        handSvg(['1', '2', '3', '4', '5'], null, ['95\u2013100', '125', '150', '175', '200']) + fingers(one) +
        '<p class="grey small" style="margin:8px 0 0">Thumb 95\u2013100, index 125, middle 150, ring 175, pinky 200 gpm. ' +
        'Between fingers use the tenth: 161 gpm \u2248 3.4.</p>', '100\u2013200 gpm') +
      section('2\u00bd" HAND', '<b>Friction loss per 100\' = base \u00d7 tip</b>' +
        handSvg(['2', '4', '6', '8', '10'], ['1', '2', '3', '4', '5'], ['100', '200', '300', '400', '500']) + fingers(two) +
        '<p class="grey small" style="margin:8px 0 0">Bases are hundreds of gpm, tips are double. Between fingers use halves: ' +
        '250 gpm = 2.5 \u00d7 5 = 12.5.</p>', '100\u2013500 gpm') +
      section('OUR LINES BY HAND', table, 'pump psi') +
      section('NOTES', bullets([
        ['3" supply', 'no recognized hand method. Use condensed Q: friction loss per 100\' = Q\u00b2 (Q = gpm \u00f7 100). ' +
          'The Blitzfire row adds the 25 psi master-stream allowance and 100 psi at the nozzle.'],
        ['Why the hand runs high', 'it assumes textbook hose. Key Combat Ready flows easier (C ' + D.cHandline + ' on 1\u00be", ' + D.cBlue + ' on 2\u00bd").'],
        ['Sources', 'Box Alarm Training (1\u00be", tip \u00d7 12); Golder Ranch FD check sheets; Fire Engineering rules of thumb; ' +
          'Alabama Fire College driver/operator manual; Tennessee TFACA (condensed Q).']
      ]));
  }

  // ------------------------------------------------------------ High-rise
  function highrise() {
    var f = D.fdc;
    var floors = f.floors.map(function (x) {
      return '<div><small>FLOOR ' + x[0] + '</small><b>' + x[1] + '</b></div>';
    }).join('');
    return section('HIGH-RISE PACK',
      '<b>Pump to the FDC</b><div class="big">' + f.base + ' + 5 per floor</div>' +
      '<div class="grey small">above the 1st (floor of the outlet you hook to)</div>' +
      '<div class="floors">' + floors + '</div>' +
      '<b>Pack off the pump (no standpipe): ' + f.offPump + ' + 5 per floor</b>',
      '150\' 1\u00be" \u00b7 Metro 1 185 @ 75') +
      section('HOW IT\'S FIGURED', bullets([
        ['At the outlet', '75 at the Metro 1 + friction loss in 150\' of 1\u00be" Combat Ready = ' + f.outletExact + '.'],
        ['At the FDC', '+ 25 psi standpipe + ' + f.supply + ' for 100\' of 3" = ' + f.exact + ', shown as ' + f.base + '.'],
        ['', 'Count floors to the outlet you connect to, usually the floor below the fire.'],
        ['', 'Outlet with a pressure-reducing valve: follow SOP.'],
        ['', 'Stay under the max posted at the FDC. Standpipes are commonly tested to 200 psi; sprinkler FDCs are pumped at 150.']
      ]));
  }

  // ------------------------------------------------------------ Blitzfire
  function blitz() {
    var b = D.blitz;
    var flows = blitzLow ? b.loFlows : b.hiFlows;
    var table = blitzLow ? b.lo : b.hi;
    var rows = b.lengths.map(function (ft, i) {
      return [ft + ' ft', table[i].map(String)];
    });
    var note = blitzLow
      ? 'Low mode isn\'t a flat 55: TFT\'s curve gives about ' + b.loNp[0] + ' psi at ' + b.loFlows[0] + ' gpm, ' +
        b.loNp[1] + ' at ' + b.loFlows[1] + ' and ' + b.loNp[2] + ' at ' + b.loFlows[2] +
        '. Above about 450 gpm it needs as much as the 100 psi mode, so switch back.'
      : 'The automatic nozzle holds about 100 psi; the pump pressure sets the flow.';
    return section('TFT BLITZFIRE',
      '<div class="modes">' +
      '<button data-mode="hi" class="' + (blitzLow ? '' : 'on') + '">100 PSI MODE</button>' +
      '<button data-mode="low" class="low ' + (blitzLow ? 'on' : '') + '">55 PSI LOW MODE</button></div>' +
      numTable(['3" HOSE'].concat(flows.map(function (q) { return q + ' gpm'; })), rows, blitzLow ? 'low' : '') +
      '<p class="grey small" style="margin-top:8px">' + esc(note) + '</p>',
      'Standard monitor \u00b7 3" supply') +
      section('LIMITS AND LOSSES', bullets([
        ['Monitor loss', 'included: ' + b.loss500 + ' psi at 500 gpm (22 + 5 for the stream straightener), less at lower flow.'],
        ['Max', '500 gpm and 175 psi flowing at the monitor inlet.'],
        ['3" hose', '2\u00bd" couplings, C 0.8: 20 psi per 100\' at 500 gpm.']
      ])) +
      section('SMOOTH BORE TIPS',
        numTable(['TIP', "100'", "200'", "300'", "400'"], b.tips.map(function (t) {
          return [esc(t.label) + '<br><span class="grey small">' + t.gpm + ' gpm</span>', t.psi.map(String)];
        }), 'mid'),
        'pump psi by 3" length');
  }

  // ------------------------------------------------------------ Supply
  function supply() {
    return section('5" SUPPLY',
      numTable(['GPM', "PER 100'", "600' LAY"], D.supply5.map(function (s) { return [String(s.gpm), [s.per100, s.lay]]; })),
      "600' carried") +
      section('RELAY', bullets([['', 'Pump = 5" friction loss + 20 psi at the next engine\'s intake, \u00b1 elevation.']])) +
      section('3" HOSE',
        numTable(['GPM', "PER 100'", "ALL 400'"], D.supply3.map(function (s) { return [String(s.gpm), [s.per100, s.lay]]; })),
        '400\' carried \u00b7 2\u00bd" couplings') +
      section('HYDRANT', bullets([['', 'Keep at least 20 psi residual on the intake.']]));
  }

  // ------------------------------------------------------------ Calcs
  function calcs() {
    var work = D.work.map(function (w) {
      return '<div class="work"><div class="w"><b>' + esc(w.line) + '</b>' +
        '<div class="grey">' + esc(w.nozzle) + ' \u00b7 NP ' + esc(w.np) + ' \u00b7 ' + esc(w.gpm) + ' gpm \u00b7 ' + esc(w.hose) + '</div>' +
        '<div>FL ' + esc(w.fl) + (w.add !== '\u2014' ? ' &nbsp; ' + esc(w.add) : '') + '</div></div>' +
        '<div class="r"><b>' + esc(w.sheet) + '</b><small>' + esc(w.pdp) + '</small></div></div>';
    }).join('');
    var cmp = '<table class="cmp"><thead><tr><th style="text-align:left">PUMP PSI</th>' +
      D.compareHeads.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      D.compare.map(function (r) {
        return '<tr><td>' + esc(r[0]) + '</td>' + r[1].map(function (v, j) {
          return '<td' + (j === 0 ? ' class="used"' : '') + '>' + v + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
    var brk = D.breakaways.map(function (b) {
      return '<h3>' + esc(b.line) + '</h3>' + bullets([
        ['Fog tip', b.fog], ['Smooth bore', b.tip],
        ['Left at the fog number, tip on', b.leftAtFog], ['Left at the tip number, fog back on', b.leftAtTip]
      ]);
    }).join('');
    var fl = D.frictionLoss.map(function (r) {
      return '<h3>' + esc(r[0]) + '</h3><div class="chips">' + r[1].map(function (p) {
        return '<div><small>' + p[0] + ' gpm</small><b>' + esc(p[1]) + '</b></div>';
      }).join('') + '</div>';
    }).join('');
    return section('FORMULAS', bullets([
      ['', 'Pump = nozzle pressure + friction loss + appliance / standpipe loss \u00b1 elevation.'],
      ['', 'Friction loss = C \u00d7 Q\u00b2 \u00d7 L, with Q = gpm \u00f7 100 and L = feet \u00f7 100.'],
      ['', 'Smooth bore flow = 29.7 \u00d7 d\u00b2 \u00d7 \u221aNP.'],
      ['', 'Elevation: 0.434 psi per foot exact; fireground \u00bd psi per foot or 5 psi per floor.'],
      ['Hose', '1\u00be" and 2\u00bd" are Key Combat Ready (C ' + D.cHandline + ' and ' + D.cBlue + ', Key\'s own flow test).']
    ])) +
      section('LINE BY LINE', work) +
      section('WHY LOWER THAN A TEXTBOOK CHART',
        '<p>A textbook chart (and most online or AI calculators) uses C = 15.5 for any 1\u00be" hose. Key flow-tested ' +
        'Combat Ready at ' + D.cHandline + ', less than half the textbook loss, so Crosslay 2 is ' + D.cl2Used +
        ' here instead of about ' + D.cl2Textbook + '.</p>' + cmp) +
      section('BREAKAWAYS', '<p>Both smooth bore tips want 50 psi, so both breakaways pump 75. The crew calls the change either way.</p>' +
        brk + '<p class="grey small" style="margin-top:6px">Smooth bore reaction = 1.57 \u00d7 d\u00b2 \u00d7 NP.</p>') +
      section("FRICTION LOSS PER 100'", fl) +
      section('CONFIRMED BY THE CREW \u00b7 19 DEC 2026', bullets([
        ['', 'All 1\u00be" lines, including the high-rise pack, and the 2\u00bd" Blue line are Key Combat Ready.'],
        ['', 'Front ProVenger is a 100 psi nozzle set on 95 gpm.'],
        ['', 'Blitzfire is the standard monitor with a 100 psi automatic nozzle and a 55 psi low mode.'],
        ['', '3" hose has 2\u00bd" couplings. Blue line breaks away to a 1-1/8" smooth bore.'],
        ['Still open', 'flow-test each line with an in-line flowmeter or pitot.']
      ])) +
      section('SOURCES', '<button class="btn dark" data-go="info">OPEN THE SOURCES (INFO TAB)</button>' + bullets([
        ['Key Fire Hose', 'municipal catalog: Combat Ready coefficients and the "Know Your Flows" test.'],
        ['Elkhart Brass', 'Chief XD 150 gpm @ 75 psi; XD shutoffs for break-apart tips.'],
        ['Akron Brass', 'ProVenger 1616 (30-150 gpm @ 100 psi); Assault 4824 (250 @ 75).'],
        ['TFT', 'Metro 1 ME1TO-214 (185 @ 75); Blitzfire manual LIX-630; Max-Series nozzle manual LIM-025.'],
        ['Colorado DFPC', 'pumper chart (IFSTA-based): coefficients, standpipe and appliance allowances.']
      ]), 'links on the Info tab');
  }

  // ------------------------------------------------------------ Info tab: sources, Android app, share
  function info() {
    var groups = {};
    D.sources.forEach(function (s) { (groups[s.group] = groups[s.group] || []).push(s); });
    var links = Object.keys(groups).map(function (g) {
      return '<div class="grp">' + esc(g.toUpperCase()) + '</div>' + groups[g].map(function (s) {
        var host = s.url.replace(/^https?:\/\//, '').split('/')[0];
        return '<a class="link" href="' + esc(s.url) + '" target="_blank" rel="noopener"><b>' + esc(s.title) +
          ' \u2197</b><span>' + esc(s.what) + '</span><small>' + esc(host) + '</small></a>';
      }).join('');
    }).join('');
    return section('L105 PUMPS',
      '<p>Ladder 105 pump chart. Chart Rev ' + esc(D.rev) + ': the same numbers as the laminated sheet and the Android app. ' +
      'This page updates itself when you\'re online.</p>' +
      '<button class="btn dark" data-share>SHARE THE LINK</button>', 'web ' + APP_VERSION) +
      section('ANDROID APP',
        '<p id="apk-info" class="grey small">Checking for the latest Android version\u2026</p>' +
        '<a class="btn" id="apk-link" style="display:none" href="#">DOWNLOAD FOR ANDROID</a>' +
        '<p class="grey small" style="margin:8px 0 0">After installing, the app updates itself: Info tab, then Check for update. ' +
        'Android asks you to allow installs from your browser the first time.</p>') +
      section('SOURCES', '<p class="grey small">Check the numbers yourself: these are the manufacturer and training documents behind them.</p>' +
        links + '<p class="grey small" style="margin-top:8px">Also used for the hand method, but no longer online: ' +
        'Golder Ranch FD field hydraulics sheet, Tennessee TFACA friction loss quick skills.</p>', 'tap to open') +
      section('ABOUT', bullets([
        ['', 'Every pump pressure is rounded to the nearest 5 psi. Verify with an in-line flowmeter or pitot.'],
        ['', 'Hose: Key Combat Ready (1\u00be" C ' + D.cHandline + ', 2\u00bd" C ' + D.cBlue + '), from Key\'s own flow test.']
      ]));
  }
  function loadApkInfo() {
    var p = document.getElementById('apk-info'), a = document.getElementById('apk-link');
    if (!p) return;
    fetch('android/latest.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (j) {
      p.textContent = 'Latest Android version: ' + j.versionName + ' (' + Math.round(j.size / 1024) + ' KB).';
      a.href = 'android/' + j.apk;
      a.style.display = 'block';
    }).catch(function () {
      p.textContent = 'Couldn\'t check the Android version (offline?). Try again with signal.';
    });
  }

  var VIEWS = { lines: lines, hand: hand, highrise: highrise, blitz: blitz, supply: supply, calcs: calcs, info: info };

  function footer() {
    return '<footer><div>Rounded to the nearest 5 psi. Verify with an in-line flowmeter or pitot.<br>' +
      'Chart Rev ' + esc(D.rev) + ' \u00b7 web ' + APP_VERSION + '</div>' +
      '<svg viewBox="0 0 1000 1000" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="26">' +
      '<path d="M160,530 A340,340 0 0 1 840,530"/><path d="M320,602 A180,150 0 0 1 680,602"/>' +
      '<path d="M100,602 H900"/><path d="M270,672 H730"/><path d="M335,742 H665"/><path d="M400,812 H600"/></g></svg></footer>';
  }

  // iPhone Safari, not yet on the home screen: one-time "Add to Home Screen" tip.
  function installHint() {
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var standalone = window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;
    var seen = false;
    try { seen = localStorage.getItem('l105-hint') === '1'; } catch (e) { /* private mode */ }
    if (!ios || standalone || seen) return '';
    return '<div class="hint" id="hint"><div><b>Add to your Home Screen:</b> tap Share, then "Add to Home Screen". ' +
      'It opens like an app and works with no signal.</div><button data-hint aria-label="Close">\u00d7</button></div>';
  }

  var content = document.getElementById('content');
  var tabs = document.getElementById('tabs');
  var sectionLabel = document.getElementById('section');

  tabs.innerHTML = TABS.map(function (t) {
    return '<button data-tab="' + t[0] + '" role="tab" style="flex-grow:' + (t[1].length + 3) + '">' + t[1] + '</button>';
  }).join('');

  function current() {
    var h = location.hash.replace('#', '');
    return VIEWS[h] ? h : 'lines';
  }
  function render(keepScroll) {
    var t = current();
    var top = content.scrollTop;
    content.innerHTML = (t === 'lines' ? installHint() : '') + VIEWS[t]() + footer();
    sectionLabel.textContent = TABS.filter(function (x) { return x[0] === t; })[0][1].toUpperCase();
    if (t === 'info') loadApkInfo();
    Array.prototype.forEach.call(tabs.children, function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-tab') === t ? 'true' : 'false');
    });
    content.scrollTop = keepScroll ? top : 0;
  }
  function go(t) {
    if (t === current()) return;
    history.replaceState(null, '', '#' + t);
    render(false);
  }

  tabs.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]');
    if (b) go(b.getAttribute('data-tab'));
  });
  content.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]');
    if (g) { go(g.getAttribute('data-go')); return; }
    if (e.target.closest('[data-share]')) {
      var text = 'L105 Pumps, the Ladder 105 pump chart. iPhone: open in Safari, tap Share, Add to Home Screen.';
      var url = location.href.split('#')[0].split('?')[0];
      if (navigator.share) navigator.share({ title: 'L105 Pumps', text: text, url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { alert('Link copied: ' + url); });
      return;
    }
    var m = e.target.closest('[data-mode]');
    if (m) { blitzLow = m.getAttribute('data-mode') === 'low'; render(true); return; }
    if (e.target.closest('[data-hint]')) {
      try { localStorage.setItem('l105-hint', '1'); } catch (err) { /* ignore */ }
      var h = document.getElementById('hint');
      if (h) h.remove();
    }
  });
  window.addEventListener('hashchange', function () { render(false); });

  // Swipe left / right to change tabs.
  var sx = 0, sy = 0;
  content.addEventListener('touchstart', function (e) {
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  content.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    var i = TABS.map(function (t) { return t[0]; }).indexOf(current());
    if (dx < 0 && i < TABS.length - 1) go(TABS[i + 1][0]);
    if (dx > 0 && i > 0) go(TABS[i - 1][0]);
  }, { passive: true });

  render(false);

  // Works offline after the first visit.
  // When a new version is deployed, the new service worker takes over and the page reloads once onto it.
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    var hadController = !!navigator.serviceWorker.controller, reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController || reloaded) return;
      reloaded = true;
      location.reload();
    });
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      // Check for a new version whenever the app comes back to the front.
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') reg.update().catch(function () {});
      });
    }).catch(function () { /* offline cache is optional */ });
  }
})();
