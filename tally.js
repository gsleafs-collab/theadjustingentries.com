/* ============================================================
   Tally, the site guide for The Adjusting Entries
   A little calculator who gives tours, tracks reading progress,
   does quick math and answers questions.

   How answers work: everything runs in the visitor's browser.
   Tally searches the published articles and shows the matching
   passage word for word. No AI service, no key, no cost, and no
   question ever leaves the page. New articles are picked up
   automatically from articles.html.

   To change what Tally says about Gurjot or the site, edit FACTS.
   To change the tour, edit TOUR.
   ============================================================ */
(function () {
  'use strict';
  if (window.__tally) return;
  window.__tally = true;

  /* ---------------- things you may want to edit ---------------- */
  var EMAIL = 'gurjotsmann@outlook.com';

  // First match wins. Keep these in line with the About page.
  var FACTS = [
    { re: /^(hi|hey|hello|good (morning|afternoon|evening)|yo)\b[\s!.]*$/, say: "Hi! Ask me about an article, the site or Gurjot. I can do quick math too.", chips: ['What can you do?', "What's new?", 'Who is Gurjot?'] },
    { re: /^(thanks|thank you|thx|cheers|great|perfect|awesome)\b/, say: "Happy to help. That's one more entry that balances.", mood: 'happy' },
    { re: /\b(who|what) are you\b|\bare you (a |an )?(ai|bot|robot|human|real|person|gurjot)\b|\byour name\b|\bwho is tally\b/, say: "I'm Tally, the site's calculator. I'm a small program, not a person and not Gurjot. When you ask about a topic, I look it up in the published articles and show you the passage.", chips: ['What can you do?', 'Who is Gurjot?'] },
    { re: /\bwhat can you do\b|\bhelp me\b|^help\b|\bhow do you work\b/, say: "I can show you around, give you the short version of an article, walk you through it section by section, find answers across every article, and do quick math like 13% of 2,450.", chips: ['Show me around', "What's new?", '13% of 2,450'] },
    { re: /\b(school|university|degree|education|stud(y|ied))\b.*|\bcredentials?\b|\bqualif(ied|ications?)\b(?=.*\b(he|his|gurjot|author|you|your)\b)/, only: /\b(he|his|him|gurjot|author|writer|you|your|credentials?)\b/, say: "Gurjot is a Chartered Professional Accountant with CPA Ontario (2023) and has a Bachelor of Commerce in Accounting from York University (2020).", links: [['About Gurjot', 'about.html']] },
    { re: /\b(where|which firm|employer|company)\b/, only: /\b(gurjot|author|he|you)\b.*\b(work|works|based|live|located|from|firm|employer)\b|\b(firm|employer|company)\b.*\b(gurjot|he|author)\b/, say: "He's based in Ontario, Canada, and works in assurance and tax at a Canadian public accounting firm. What he writes here is his own view, not his employer's.", links: [['About Gurjot', 'about.html']] },
    { re: /\b(hire|contact|email|e-mail|reach|get in touch|message|talk to|speak (to|with)|linkedin|instagram|suggest a topic)\b/, only: /^(?!.*\b(client|scam|phish|call|cra)\b)/, say: "The contact page is the best way to reach Gurjot. You can also email " + EMAIL + ". He usually replies within a couple of days.", links: [['Contact page', 'contact.html']] },
    { re: /\b(software|caseware|caseview|taxprep|tools)\b/, only: /\b(he|his|gurjot|author)\b/, say: "Day to day he works in CaseWare, CaseView and TaxPrep, along with other tax and accounting software.", links: [['About Gurjot', 'about.html']] },
    // no published answer, so send these to him instead of guessing
    { re: /\b(how old|age|birthday|married|wife|girlfriend|salary|address|phone number|religion|politics)\b/, only: /\b(gurjot|author|writer|he|his|him|you|your)\b/, say: "I only know what's on the About page, and that isn't there.", links: [['About Gurjot', 'about.html']] },
    { re: /\b(written|write|writes|wrote|made|generated|built)\b.*\b(ai|chatgpt|claude|bot)\b|\buse (ai|chatgpt|claude)\b.*\bwrite\b/, say: "The site doesn't cover that, so I won't guess. Gurjot can tell you.", links: [['Ask Gurjot', 'contact.html']] },
    { re: /\bgurjot\b|\b(the )?(author|writer)\b|\bwho (wrote|writes|runs|made|owns|is behind)\b/, say: "Gurjot Mann is a CPA in Ontario, Canada. He works on review and audit engagements, corporate tax returns and financial statements. Before assurance he spent years in corporate, trust and personal tax. He writes The Adjusting Entries to share the practical notes he wishes more people did.", links: [['About Gurjot', 'about.html'], ['Full CPA profile', 'https://gurjotmann.com']], chips: ['How do I contact him?', 'Where did he study?'] },
    { re: /\b(sources?|fact.?check|accurate|trust (this|the) (site|article|info))\b/, only: /\b(article|articles|site|blog|you|write|written|your|these|this)\b/, say: "Every article starts from the primary source, such as the CRA, the CPA Canada Handbook, FRAS Canada, CPAB or the Department of Finance, and links back to it. Each one is dated, and errors get corrected. If you spot one, tell Gurjot.", links: [['How he writes', 'about.html'], ['Report an error', 'contact.html']] },
    { re: /\b(privacy|cookies?|my data|track(ing)? me|do you (save|store|record))\b/, only: /^(?!.*\b(client|pipeda|firm)\b)/, say: "What you type to me stays in your browser. It isn't sent or saved anywhere. The privacy policy covers ads and analytics on the rest of the site.", links: [['Privacy policy', 'privacy.html']] },
    { re: /\b(disclaimer|is this (tax |legal |professional )?advice)\b/, say: "Everything here is general information, not advice for your situation. Check the current guidance or talk to a professional before you act on it.", links: [['Disclaimer', 'disclaimer.html']] },
    { re: /\b(about|what is|what's) (this|the) (site|website|blog)\b|\bwhat is the adjusting entries\b|\bhow often\b.*\b(post|publish|article)/, say: "The Adjusting Entries is a blog on accounting, tax and the numbers behind the business. It covers tax, assurance, and tech and tools, written for people who do the work.", links: [['All articles', 'articles.html']], chips: ["What's new?", 'Show me around'] }
  ];

  // When nobody has used Tally for a while he naps, dribbles or writes.
  var IDLE_AFTER = 20; // seconds
  var NOTES = ['Dr Coffee, Cr Sleep', 'Chapter 1: It balanced.', 'Note to self: nap at 3', 'Dear CRA, hope you are well'];

  // Each stop: page, element to point at, what Tally says.
  var TOUR = [
    { page: 'home', url: 'index.html', el: '.featured', say: "Start here. The newest article always gets the big spot at the top." },
    { page: 'home', url: 'index.html', el: '.chips', say: "Only care about tax? Pick a topic and you'll see just those articles." },
    { page: 'library', url: 'articles.html', el: '.searchbar', say: "This is the full library. Search by keyword, like bare trust or CAS 570." },
    { page: 'about', url: 'about.html', el: '.about-body h1', say: "Meet Gurjot, the CPA who writes all of this. His background is right here." },
    { page: 'contact', url: 'contact.html', el: '.contact-grid', say: "Have a question or a topic idea? Send it here. He usually replies within a couple of days." }
  ];

  /* ---------------- helpers ---------------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clean = function (s) { return (s || '').replace(/\s+/g, ' ').trim(); };
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function get(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function put(store, k, v) { try { v === null ? window[store].removeItem(k) : window[store].setItem(k, v); } catch (e) {} }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function button(text, cls, fn) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }

  var prose = $('article > .prose');
  var page = prose ? 'article' : $('#article-grid') ? 'library' : $('.about-grid') ? 'about' :
    $('#contact-form') ? 'contact' : $('.featured') ? 'home' : 'other';
  var here = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') + '.html';

  // stable anchors so an answer can link to the exact section
  function headings(root) { return $$('h2,h3', root); }
  if (prose) headings(prose).forEach(function (h, i) { if (!h.id) h.id = 'part-' + (i + 1); });

  /* ---------------- styles ---------------- */
  var css = el('style');
  css.textContent = [
    '.tly{--w:108px;--lift:0px;position:fixed;left:0;bottom:calc(10px + var(--lift) + env(safe-area-inset-bottom,0px));z-index:60;width:var(--w);transition:transform .5s cubic-bezier(.45,.05,.4,1);font-family:var(--font-body);will-change:transform}',
    '.tly *,.tly-ui,.tly-ui *{box-sizing:border-box}',
    '.tly-bot{display:block;width:100%;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:20px}',
    '.tly-bot svg{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 0 1px #fff) drop-shadow(0 8px 10px rgba(16,42,67,.22))}',
    '.tly button:focus-visible,.tly-ui button:focus-visible,.tly-ui input:focus-visible,.tly-ui a:focus-visible{outline:3px solid var(--blue);outline-offset:2px}',
    /* body motion */
    '.tly-all{transform-origin:60px 150px;animation:tly-breathe 3.4s ease-in-out infinite}',
    '.tly-armL,.tly-armR,.tly-legL,.tly-legR,.tly-eyes{transition:transform .25s}',
    '.tly-armL{transform-origin:20px 86px}.tly-armR{transform-origin:100px 86px}',
    '.tly-legL{transform-origin:45px 128px}.tly-legR{transform-origin:75px 128px}',
    '.tly-lid{transform-box:fill-box;transform-origin:center;animation:tly-blink 4.6s infinite}',
    '.tly-happyeyes,.tly-num{display:none}',
    '.tly.happy .tly-openeyes,.tly.num .tly-face,.tly.think .tly-face{display:none}',
    '.tly.happy .tly-happyeyes,.tly.num .tly-num,.tly.think .tly-num{display:block}',
    '.tly.wave .tly-armR{animation:tly-wave .5s ease-in-out 4 alternate}',
    '.tly.point .tly-armR{transform:rotate(-125deg) scale(1.35)}',
    '.tly.happy .tly-all{animation:tly-hop .45s ease-in-out 3}',
    '.tly.happy .tly-armL{transform:rotate(120deg) scale(1.25)}.tly.happy .tly-armR{transform:rotate(-120deg) scale(1.25)}',
    '.tly.walk .tly-all{animation:tly-waddle .36s ease-in-out infinite alternate}',
    '.tly.walk .tly-legL{animation:tly-step .18s ease-in-out infinite alternate}',
    '.tly.walk .tly-legR{animation:tly-step .18s ease-in-out -.18s infinite alternate-reverse}',
    '.tly.talk .tly-mouth{animation:tly-talk .2s ease-in-out 8 alternate;transform-box:fill-box;transform-origin:center}',
    '.tly.think .tly-key{animation:tly-press .5s ease-in-out infinite}',
    '.tly.think .tly-key:nth-child(3n){animation-delay:.16s}.tly.think .tly-key:nth-child(3n+1){animation-delay:.32s}',
    '@keyframes tly-breathe{50%{transform:scaleY(1.018)}}',
    '@keyframes tly-blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}}',
    '@keyframes tly-wave{from{transform:rotate(-90deg) scale(1.25)}to{transform:rotate(-130deg) scale(1.25)}}',
    '@keyframes tly-hop{50%{transform:translateY(-14px)}}',
    '@keyframes tly-waddle{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}',
    '@keyframes tly-step{from{transform:translateY(0)}to{transform:translateY(-7px)}}',
    '@keyframes tly-talk{to{transform:scaleY(.35)}}',
    '@keyframes tly-press{50%{opacity:.35}}',
    /* idle habits */
    '.tly-sleepface,.tly-zs,.tly-ball,.tly-lap{display:none}',
    '.tly.nap .tly-openeyes,.tly.nap .tly-happyeyes,.tly.nap .tly-mouth{display:none}',
    '.tly.nap .tly-sleepface,.tly.nap .tly-zs,.tly.ball .tly-ball,.tly.type .tly-lap{display:block}',
    '.tly.nap .tly-glass{fill:#A9C3DE}',
    '.tly.nap .tly-all{animation:tly-snooze 3.2s ease-in-out infinite}',
    '.tly-zs text{opacity:0;animation:tly-z 3.2s ease-out infinite}.tly-zs text:nth-child(2){animation-delay:1.05s}.tly-zs text:nth-child(3){animation-delay:2.1s}',
    '.tly.ball .tly-armR{animation:tly-push .32s cubic-bezier(.3,0,.7,1) infinite alternate}',
    '.tly.ball .tly-all{animation:tly-bounce .32s ease-in-out infinite alternate}',
    '.tly-ball{animation:tly-drop .32s cubic-bezier(.5,0,.9,.6) infinite alternate}',
    '.tly-seams{transform-origin:121px 107px;animation:tly-spin 2.4s linear infinite}',
    '.tly.type .tly-armL,.tly.type .tly-armR{display:none}',
    '.tly.type .tly-eyes{transform:translate(-1px,5px)!important}',
    '.tly-tapL{animation:tly-tap .17s ease-in-out infinite alternate}.tly-tapR{animation:tly-tap .17s ease-in-out -.17s infinite alternate-reverse}',
    '.tly-note{position:absolute;right:0;bottom:calc(100% + 8px);white-space:nowrap;background:#fff;color:var(--navy);border:1.5px solid var(--navy);border-radius:10px;padding:5px 11px;font:500 13.5px/1.4 var(--font-head);pointer-events:none}',
    '.tly-note::after{content:"";display:inline-block;width:2px;height:1em;margin-left:2px;vertical-align:-2px;background:var(--blue);animation:tly-caret .8s steps(1) infinite}',
    '@keyframes tly-snooze{0%,100%{transform:rotate(-5deg) scaleY(.965)}50%{transform:rotate(-5deg) scaleY(1)}}',
    '@keyframes tly-z{0%{opacity:0;transform:translate(0,8px)}25%{opacity:1}100%{opacity:0;transform:translate(9px,-20px)}}',
    '@keyframes tly-push{from{transform:rotate(-62deg)}to{transform:rotate(-38deg)}}',
    '@keyframes tly-bounce{from{transform:translateY(0)}to{transform:translateY(2px)}}',
    '@keyframes tly-drop{from{transform:translateY(0)}to{transform:translateY(31px)}}',
    '@keyframes tly-spin{to{transform:rotate(360deg)}}',
    '@keyframes tly-tap{from{transform:translateY(0)}to{transform:translateY(-4px)}}',
    '@keyframes tly-caret{50%{opacity:0}}',
    /* speech + panel share one shell */
    '.tly-box{position:fixed;z-index:61;bottom:calc(163px + var(--lift,0px) + env(safe-area-inset-bottom,0px));left:12px;width:min(372px,calc(100vw - 24px));background:#fff;color:var(--charcoal);border:2px solid var(--navy);border-radius:18px;box-shadow:0 14px 40px rgba(16,42,67,.2);font-family:var(--font-body);font-size:15.5px;line-height:1.5}',
    '.tly-box[hidden]{display:none}',
    '.tly-box::after{content:"";position:absolute;bottom:-10px;left:var(--tail,80%);width:17px;height:17px;background:#fff;border:solid var(--navy);border-width:0 2px 2px 0;transform:translateX(-50%) rotate(45deg);border-bottom-right-radius:4px}',
    '.tly-say{width:min(312px,calc(100vw - 24px));padding:15px 44px 15px 17px}',
    '.tly-say p{margin:0}.tly-say .tly-row{margin-top:12px;margin-right:-28px}',
    '.tly-step{font-size:13.5px;color:var(--muted);margin-bottom:3px}',
    '.tly-title{font-family:var(--font-head);font-weight:600;color:var(--navy);line-height:1.3;margin-bottom:4px}',
    '.tly-x{position:absolute;top:5px;right:5px;width:38px;height:38px;border:0;border-radius:12px;background:none;color:var(--muted);cursor:pointer;display:grid;place-items:center}',
    '.tly-x:hover{background:var(--tint);color:var(--navy)}',
    '.tly-row{display:flex;flex-wrap:wrap;gap:8px}',
    '.tly-chip{font-family:var(--font-head);font-weight:500;font-size:14px;line-height:1.25;text-align:left;min-height:40px;padding:8px 14px;border-radius:12px;border:1px solid var(--line-strong);background:#fff;color:var(--navy);cursor:pointer}',
    '.tly-chip:hover{border-color:var(--blue);color:var(--blue)}',
    '.tly-chip.main{background:var(--blue);border-color:var(--blue);color:#fff}.tly-chip.main:hover{background:var(--blue-dark)}',
    '.tly-panel{display:flex;flex-direction:column;max-height:min(520px,calc(var(--vh,100vh) - 250px))}',
    '.tly-head{display:flex;align-items:center;min-height:48px;padding:0 48px 0 17px;font-family:var(--font-head);font-weight:600;color:var(--navy);border-bottom:1px solid var(--line);flex:none}',
    '.tly-log{overflow-y:auto;overscroll-behavior:contain;padding:15px 17px;display:flex;flex-direction:column;gap:12px;flex:1;min-height:90px}',
    '.tly-log p{margin:0}.tly-log>*{flex:none}',
    '.tly-me{align-self:flex-end;max-width:85%;background:var(--navy);color:#fff;padding:8px 13px;border-radius:14px 14px 4px 14px;overflow-wrap:anywhere}',
    '.tly-a{display:grid;gap:9px;overflow-wrap:anywhere}',
    '.tly-q{margin:0;padding:11px 14px;background:var(--tint);border-radius:12px;color:var(--navy);font-size:15px;display:grid;gap:8px}',
    '.tly-a ul{margin:0;padding-left:19px;display:grid;gap:6px}',
    '.tly-a a{font-family:var(--font-head);font-weight:500;font-size:14.5px;text-decoration:underline;text-underline-offset:3px}',
    '.tly-links{display:grid;gap:7px;justify-items:start}',
    '.tly-sum{font-family:var(--font-head);font-weight:700;font-size:25px;color:var(--navy);display:inline-block;justify-self:start;padding-bottom:5px;border-bottom:6px double var(--blue);font-variant-numeric:tabular-nums}',
    '.tly-form{display:flex;gap:8px;padding:10px 12px 8px;border-top:1px solid var(--line);flex:none}',
    '.tly-form input{flex:1;min-width:0;height:44px;border:1px solid var(--line-strong);border-radius:12px;padding:0 13px;font:16px var(--font-body);color:var(--charcoal);background:#fff}',
    '.tly-form button{flex:none;height:44px;padding:0 17px;border:0;border-radius:12px;background:var(--blue);color:#fff;font:600 15px var(--font-head);cursor:pointer}',
    '.tly-form button:hover{background:var(--blue-dark)}',
    '.tly-foot{display:flex;justify-content:space-between;gap:12px;padding:0 15px 11px;font-size:12.5px;color:var(--muted);flex:none}',
    '.tly-spot{outline:3px solid var(--blue)!important;outline-offset:8px;border-radius:12px;transition:outline-color .3s}',
    '@media (max-width:720px){.tly{--w:80px}.tly-box{bottom:calc(126px + var(--lift,0px) + env(safe-area-inset-bottom,0px))}.tly-panel{max-height:min(480px,calc(var(--vh,100vh) - 205px))}}',
    '@media (prefers-reduced-motion:reduce){.tly,.tly *,.tly-ui *{animation:none!important;transition:none!important}}',
    '@media print{.tly,.tly-box{display:none!important}}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------------- the character ---------------- */
  function keys() {
    var out = '', x, y;
    for (y = 0; y < 3; y++) for (x = 0; x < 3; x++) {
      if (x === 2 && y > 0) continue;
      out += '<rect class="tly-key" x="' + (31 + x * 20.5) + '" y="' + (76 + y * 15.5) + '" width="17" height="12" rx="4" fill="' + (y === 0 ? '#7FA4FB' : '#F6F8FC') + '"/>';
    }
    // the equals key is the site's double rule
    return out + '<rect class="tly-key" x="72" y="91.5" width="17" height="27.5" rx="4.5" fill="#2E6BF6"/><path d="M76 102.5h9M76 108h9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>';
  }
  var ART = '<svg viewBox="0 0 120 152" aria-hidden="true"><g class="tly-all">' +
    '<g class="tly-legL"><path d="M45 126v14" stroke="#102A43" stroke-width="6" stroke-linecap="round"/><path d="M34 148c0-6 5-8 11-8h4v8z" fill="#2E6BF6"/></g>' +
    '<g class="tly-legR"><path d="M75 126v14" stroke="#102A43" stroke-width="6" stroke-linecap="round"/><path d="M86 148c0-6-5-8-11-8h-4v8z" fill="#2E6BF6"/></g>' +
    '<g class="tly-armL"><path d="M21 86c-9 4-12 11-11 19" fill="none" stroke="#102A43" stroke-width="6" stroke-linecap="round"/><circle cx="10" cy="107" r="6" fill="#F6F8FC" stroke="#102A43" stroke-width="3"/></g>' +
    '<g class="tly-armR"><path d="M99 86c9 4 12 11 11 19" fill="none" stroke="#102A43" stroke-width="6" stroke-linecap="round"/><circle cx="110" cy="107" r="6" fill="#F6F8FC" stroke="#102A43" stroke-width="3"/></g>' +
    '<rect x="18" y="8" width="84" height="122" rx="19" fill="#102A43"/><rect x="18" y="8" width="84" height="115" rx="19" fill="#1C4268"/>' +
    '<rect x="27" y="18" width="66" height="48" rx="12" fill="#0B1F33"/><rect class="tly-glass" x="30" y="21" width="60" height="42" rx="9.500" fill="#DFF0FF"/>' +
    '<g class="tly-face"><g class="tly-openeyes"><g class="tly-lid"><ellipse cx="47" cy="38" rx="6.500" ry="8" fill="#102A43"/><ellipse cx="73" cy="38" rx="6.500" ry="8" fill="#102A43"/><g class="tly-eyes"><circle cx="49" cy="35" r="2.400" fill="#fff"/><circle cx="75" cy="35" r="2.400" fill="#fff"/></g></g></g>' +
    '<path class="tly-happyeyes" d="M40 41q7-10 14 0M66 41q7-10 14 0" fill="none" stroke="#102A43" stroke-width="4" stroke-linecap="round"/>' +
    '<path class="tly-mouth" d="M53 50q7 8 14 0z" fill="#102A43" stroke="#102A43" stroke-width="2.500" stroke-linejoin="round"/><circle cx="37.500" cy="49" r="3.600" fill="#8FB3FF"/><circle cx="82.500" cy="49" r="3.600" fill="#8FB3FF"/></g>' +
    '<text class="tly-num" x="85" y="50" text-anchor="end" font-family="Poppins,sans-serif" font-weight="700" font-size="21" fill="#102A43">0</text>' +
    '<g class="tly-sleepface" fill="none" stroke="#102A43" stroke-width="3.600" stroke-linecap="round"><path d="M40 38q7 6 14 0M66 38q7 6 14 0"/><circle cx="60" cy="52" r="3.200" fill="#102A43" stroke="none"/></g>' +
    keys() +
    '<g class="tly-lap"><path class="tly-tapL" d="M20 88c-5 12-1 22 11 27" fill="none" stroke="#0B1F33" stroke-width="6.500" stroke-linecap="round"/><path class="tly-tapR" d="M100 88c5 12 1 22-11 27" fill="none" stroke="#0B1F33" stroke-width="6.500" stroke-linecap="round"/>' +
    '<rect x="31" y="82" width="58" height="38" rx="5" fill="#D9E3F2" stroke="#0B1F33" stroke-width="2.500"/><path d="M52 99h16M52 105h16" stroke="#2E6BF6" stroke-width="3" stroke-linecap="round"/><rect x="23" y="118" width="74" height="7" rx="3.500" fill="#AFC0D8" stroke="#0B1F33" stroke-width="2.500"/></g>' +
    '</g><g class="tly-ball"><circle cx="121" cy="107" r="10.500" fill="#EE7B2D" stroke="#102A43" stroke-width="2.200"/><path class="tly-seams" d="M110.500 107h21M121 96.500v21M113.500 99.800q6 7.200 0 14.400M128.500 99.800q-6 7.200 0 14.400" fill="none" stroke="#102A43" stroke-width="1.500"/></g>' +
    '<g class="tly-zs" font-family="Poppins,sans-serif" font-weight="700" fill="#2E6BF6" stroke="#fff" stroke-width="3" paint-order="stroke"><text x="88" y="6" font-size="15">z</text><text x="94" y="2" font-size="19">z</text><text x="91" y="4" font-size="23">Z</text></g></svg>';

  var root = el('div', 'tly');
  var bot = el('button', 'tly-bot');
  bot.type = 'button';
  bot.setAttribute('aria-label', 'Tally, the site guide. Open to ask a question or take a tour.');
  bot.setAttribute('aria-expanded', 'false');
  bot.innerHTML = ART; // static markup above, no outside text
  root.appendChild(bot);
  var numText = $('.tly-num', root), eyes = $('.tly-eyes', root);

  var moods = {}, numTimer, x = 0, walkTimer;
  function mood(name, ms) {
    clearTimeout(moods[name]);
    root.classList.remove(name);
    void root.offsetWidth; // restart the animation
    root.classList.add(name);
    if (ms) moods[name] = setTimeout(function () { root.classList.remove(name); }, ms);
  }
  function unmood(name) { clearTimeout(moods[name]); root.classList.remove(name); }
  function screen(text, ms) {
    numText.textContent = text;
    numText.setAttribute('font-size', text.length > 7 ? 11 : text.length > 5 ? 14 : text.length > 4 ? 17 : 21);
    root.classList.add('num');
    clearTimeout(numTimer);
    numTimer = setTimeout(function () { root.classList.remove('num'); }, ms || 1200);
  }
  function width() { return root.offsetWidth || 108; }
  function vw() { return document.documentElement.clientWidth; }
  function home() { return vw() - width() - (vw() > 720 ? 22 : 10); }
  function walk(to, done) {
    rest();
    to = Math.max(8, Math.min(home(), to));
    var dist = Math.abs(to - x), ms = calm || dist < 4 ? 0 : Math.min(1500, 250 + dist * 2);
    x = to;
    root.style.transitionDuration = ms + 'ms';
    root.style.transform = 'translateX(' + x + 'px)';
    clearTimeout(walkTimer);
    if (ms) root.classList.add('walk');
    walkTimer = setTimeout(function () { root.classList.remove('walk'); if (done) done(); }, ms);
    place();
  }
  // keep whichever box is open over Tally's head, tail pointing at him
  function place() {
    [say, panel].forEach(function (b) {
      if (b.hidden) return;
      var w = b.offsetWidth, mid = x + width() / 2;
      var left = Math.max(12, Math.min(vw() - w - 12, mid - w * 0.7));
      b.style.left = left + 'px';
      b.style.setProperty('--tail', Math.max(26, Math.min(w - 26, mid - left)) + 'px');
    });
  }

  /* ---------------- idle habits ---------------- */
  var HABITS = ['nap', 'ball', 'type'], LASTS = { nap: 15, ball: 11, type: 12 };
  var habit = null, habitAt = Math.floor(Math.random() * 3), habitTimer, typeTimer, note, lastUse = Date.now();
  function rest() { // back to normal, and start counting again
    lastUse = Date.now();
    if (!habit) return;
    clearTimeout(habitTimer); clearInterval(typeTimer);
    root.classList.remove(habit);
    if (note) { note.remove(); note = null; }
    habit = null;
  }
  function doHabit(name) {
    rest();
    root.classList.remove('num', 'wave', 'talk', 'happy');
    habit = name;
    root.classList.add(name);
    if (name === 'type') {
      var line = NOTES[Math.floor(Math.random() * NOTES.length)], n = 0;
      note = el('div', 'tly-note', '');
      note.setAttribute('aria-hidden', 'true');
      root.appendChild(note);
      typeTimer = setInterval(function () { note.textContent = line.slice(0, ++n); if (n >= line.length) clearInterval(typeTimer); }, 190);
    }
    habitTimer = setTimeout(rest, LASTS[name] * 1000);
  }
  setInterval(function () {
    if (calm || habit || document.hidden || busy || touring || !say.hidden || !panel.hidden || root.classList.contains('walk')) { if (!habit && !document.hidden && (!say.hidden || !panel.hidden || touring)) lastUse = Date.now(); return; }
    if (Date.now() - lastUse > IDLE_AFTER * 1000) doHabit(HABITS[habitAt++ % 3]); // takes turns, so all three get seen
  }, 1000);
  bot.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') rest(); });

  /* ---------------- speech bubble ---------------- */
  var X = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  function closer(label, fn) { var b = button('', 'tly-x', fn); b.innerHTML = X; b.setAttribute('aria-label', label); return b; }

  var say = el('div', 'tly-box tly-say');
  say.hidden = true;
  say.setAttribute('role', 'status');
  var sayTimer;
  // o: {title, step, text, actions:[[label, fn, main]], ms, onClose}
  function speak(o) {
    rest();
    clearTimeout(sayTimer);
    say.textContent = '';
    if (o.step) say.appendChild(el('p', 'tly-step', o.step));
    if (o.title) say.appendChild(el('p', 'tly-title', o.title));
    if (o.text) say.appendChild(el('p', '', o.text));
    if (o.actions) {
      var row = el('div', 'tly-row');
      o.actions.forEach(function (a) { row.appendChild(button(a[0], 'tly-chip' + (a[2] ? ' main' : ''), a[1])); });
      say.appendChild(row);
    }
    say.appendChild(closer('Close message', function () { hush(); if (o.onClose) o.onClose(); }));
    panel.hidden = true;
    bot.setAttribute('aria-expanded', 'false');
    say.hidden = false;
    place();
    mood('talk', 1600);
    if (o.ms) sayTimer = setTimeout(hush, o.ms);
  }
  function hush() { clearTimeout(sayTimer); say.hidden = true; }

  /* ---------------- question panel ---------------- */
  var panel = el('div', 'tly-box tly-panel');
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Ask Tally');
  panel.appendChild(el('div', 'tly-head', 'Ask Tally'));
  panel.appendChild(closer('Close', function () { closePanel(true); }));
  var log = el('div', 'tly-log');
  log.setAttribute('aria-live', 'polite');
  panel.appendChild(log);
  var form = el('form', 'tly-form'), input = el('input');
  input.id = 'tally-question';
  input.type = 'text';
  input.maxLength = 200;
  input.autocomplete = 'off';
  input.placeholder = prose ? 'Ask about this article' : 'Ask about a topic';
  input.setAttribute('aria-label', 'Your question');
  var go = el('button', '', 'Ask');
  go.type = 'submit';
  form.appendChild(input); form.appendChild(go);
  panel.appendChild(form);
  var foot = el('div', 'tly-foot');
  foot.appendChild(el('span', '', 'General information, not advice.'));
  panel.appendChild(foot);

  function starters() {
    return prose ? ['Short version', 'Walk me through it', 'Who is Gurjot?'] : ['Show me around', "What's new?", 'Who is Gurjot?'];
  }
  function openPanel(focus) {
    rest();
    endTour();
    hush();
    panel.hidden = false;
    bot.setAttribute('aria-expanded', 'true');
    if (!log.childNodes.length) reply({
      say: prose ? "I've got this article open. Ask me anything about it, or pick one of these." : "What can I look up? I know every article here, the site and the basics on Gurjot.",
      chips: starters()
    });
    place();
    mood('wave', 2000);
    if (focus && window.matchMedia('(hover:hover)').matches) input.focus(); // no surprise keyboard on phones
  }
  function closePanel(refocus) {
    panel.hidden = true;
    bot.setAttribute('aria-expanded', 'false');
    if (refocus) bot.focus();
  }
  bot.addEventListener('click', function () { panel.hidden ? openPanel(true) : closePanel(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!panel.hidden) closePanel(true);
    else if (!say.hidden) { hush(); endTour(); }
  });

  // r: {say, sum, quote:[..], list:[..], links:[[text,href]], chips:[..], mood}
  function reply(r) {
    var a = el('div', 'tly-a');
    if (r.sum) a.appendChild(el('span', 'tly-sum', r.sum));
    if (r.say) a.appendChild(el('p', '', r.say));
    if (r.quote) {
      var q = el('blockquote', 'tly-q');
      r.quote.forEach(function (t) { q.appendChild(el('p', '', t)); });
      a.appendChild(q);
    }
    if (r.list) {
      var ul = el('ul');
      r.list.forEach(function (t) { ul.appendChild(el('li', '', t)); });
      a.appendChild(ul);
    }
    if (r.links && r.links.length) {
      var ls = el('div', 'tly-links');
      r.links.forEach(function (l) {
        var k = el('a', '', l[0]);
        k.href = l[1];
        if (/^https?:/.test(l[1])) { k.target = '_blank'; k.rel = 'noopener'; }
        var bits = l[1].split('#');
        if (bits[1] && bits[0] === here) k.addEventListener('click', function (e) { e.preventDefault(); closePanel(); spotlight(document.getElementById(bits[1]), 2600); });
        ls.appendChild(k);
      });
      a.appendChild(ls);
    }
    if (r.chips) {
      var row = el('div', 'tly-row');
      r.chips.forEach(function (c) { row.appendChild(button(c, 'tly-chip', function () { ask(c); })); });
      a.appendChild(row);
    }
    log.appendChild(a);
    var mine = a.previousElementSibling; // show the question and the top of the answer
    log.scrollTop = mine ? mine.offsetTop - log.offsetTop - 12 : 0;
    place();
    mood(r.mood || 'talk', r.mood ? 1500 : 1600);
  }

  var busy = false;
  function ask(q) {
    q = clean(q);
    if (!q || busy) return;
    log.appendChild(el('p', 'tly-me', q));
    log.scrollTop = log.scrollHeight;
    busy = true;
    root.classList.remove('num');
    mood('think');
    var flick = setInterval(function () { numText.setAttribute('font-size', 21); numText.textContent = String(Math.floor(Math.random() * 9000) + 1000); }, 90);
    function done(r) {
      clearInterval(flick); unmood('think'); busy = false;
      if (r.run) return r.run();
      if (r.sum) screen(r.sum.length > 9 ? '=' : r.sum, 4000);
      reply(r);
    }
    var wait = new Promise(function (ok) { setTimeout(ok, calm ? 0 : 550); });
    Promise.all([answer(q), wait]).then(function (v) { done(v[0]); }, function () {
      done({ say: "I couldn't load the articles just now. Check your connection and ask again, or search the library yourself.", links: [['All articles', 'articles.html']] });
    });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); var q = input.value; if (busy) return; input.value = ''; ask(q); });

  /* ---------------- quick math ---------------- */
  function math(q) {
    var s = q.toLowerCase().replace(/^(what is|what's|whats|calculate|calc|how much is|compute)\s+/, '').replace(/[=?]+\s*$/, '')
      .replace(/[$,\s]/g, '').replace(/[x×]/g, '*').replace(/÷/g, '/').replace(/plus/g, '+').replace(/minus/g, '-').replace(/times/g, '*').replace(/dividedby/g, '/');
    s = s.replace(/%of/g, '/100*');
    if (!/^[\d.+\-*\/()%]+$/.test(s) || !/\d[+\-*\/%)]+[\d(]/.test(s)) return null;
    s = s.replace(/^(.+[\d)])([+\-])([\d.]+)%$/, '($1)*(1$2$3/100)').replace(/%/g, '/100');
    var i = 0;
    function atom() {
      if (s[i] === '-') { i++; return -atom(); }
      if (s[i] === '(') { i++; var v = sum(); if (s[i] !== ')') throw 0; i++; return v; }
      var m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
      if (!m) throw 0;
      i += m[0].length;
      return parseFloat(m[0]);
    }
    function prod() { var v = atom(); while (s[i] === '*' || s[i] === '/') { var o = s[i++], b = atom(); v = o === '*' ? v * b : v / b; } return v; }
    function sum() { var v = prod(); while (s[i] === '+' || s[i] === '-') { var o = s[i++], b = prod(); v = o === '+' ? v + b : v - b; } return v; }
    try { var r = sum(); return i === s.length ? r : null; } catch (e) { return null; }
  }

  /* ---------------- article search ---------------- */
  var STOP = {};
  ('a an the is are was were be been do does did to of in on for and or if it its this that these those with at by from as i me my we our you your he she they them his her what when where which who whom why how can could should would will shall may might must have has had not no about tell explain mean means there any some much many get need know happen happens please article articles site says say work works into than then so up out just also').split(' ').forEach(function (w) { STOP[w] = 1; });
  var ALIKE = [['deadline', 'due'], ['penalty', 'penalties', 'fine'], ['begin', 'effective', 'start', 'apply'], ['exempt', 'exemption', 'exception'], ['cap', 'limit', 'maximum'], ['phishing', 'scam'], ['deduct', 'deduction', 'expensing'], ['vdp', 'voluntary', 'voluntarily', 'disclose', 'disclosure'], ['gst', 'hst'], ['fraud', '240'], ['concern', '570'], ['buy', 'purchase', 'acquire']];
  function stem(w) {
    return w.length < 4 || /\d/.test(w) ? w : w.replace(/ies$/, 'y').replace(/(ing|ed|es|s)$/, '').replace(/e$/, '');
  }
  function words(t) {
    return (t.toLowerCase().replace(/[’']s\b/g, '').replace(/(\d),(?=\d)/g, '$1').match(/[a-z0-9]+/g) || []);
  }
  function stems(t) { return words(t).filter(function (w) { return !STOP[w]; }).map(stem); }
  var alike = {};
  ALIKE.forEach(function (g) { g.forEach(function (w) { alike[stem(w)] = g.map(stem); }); });

  function parse(doc, meta) {
    var body = $('article > .prose', doc), secs = [];
    if (!body) return secs;
    var cur = { meta: meta, head: '', id: '', units: [] }, n = 0;
    secs.push(cur);
    $$('h2,h3,p,li,blockquote,tr', body).forEach(function (e) {
      if (/^H/.test(e.tagName)) { n++; cur = { meta: meta, head: clean(e.textContent), id: e.id || 'part-' + n, units: [] }; secs.push(cur); return; }
      if (e.tagName === 'P' && e.parentNode.closest('blockquote,li,td')) return;
      if (e.querySelector('.btn')) return;
      var t = e.tagName === 'TR' ? $$('th,td', e).map(function (c) { return clean(c.textContent); }).join(': ') : clean(e.textContent);
      if (t.length > 12) cur.units.push(t);
    });
    return secs.filter(function (s) { return s.units.length; });
  }
  function docTitle(d) { return clean(($('h1', d) || {}).textContent); }

  var library, index;
  function fetchDoc(u) {
    return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.text(); }).then(function (t) { return new DOMParser().parseFromString(t, 'text/html'); });
  }
  function getLibrary() {
    if (!library) {
      library = (page === 'library' ? Promise.resolve(document) : fetchDoc('articles.html')).then(function (d) {
        return $$('#article-grid .card', d).map(function (c) {
          var a = $('h3 a', c);
          return { title: clean(a.textContent), url: a.getAttribute('href'), blurb: clean(($('.excerpt', c) || {}).textContent), date: clean(($('.meta', c) || {}).textContent).split(/\s{1,}\d+ min/)[0], tags: c.getAttribute('data-search') || '' };
        });
      });
      library.catch(function () { library = null; });
    }
    return library;
  }
  function getIndex() {
    if (!index) {
      index = getLibrary().then(function (list) {
        return Promise.all(list.map(function (m) {
          if (m.url === here && prose) return parse(document, m);
          return fetchDoc(m.url).then(function (d) { return parse(d, m); }, function () { return []; });
        }));
      }).then(function (all) { return build([].concat.apply([], all)); });
      index.catch(function () { index = null; });
    }
    return index;
  }
  function build(secs) {
    var df = {}, total = 0;
    secs.forEach(function (s) {
      var tf = {}, list = stems(s.head + ' ' + s.units.join(' '));
      list.forEach(function (w) { tf[w] = (tf[w] || 0) + 1; });
      s.tf = tf; s.len = list.length; total += s.len;
      s.headSet = set(stems(s.head)); s.nameSet = set(stems(s.meta.title)); s.titleSet = set(stems(s.meta.title + ' ' + s.meta.tags));
      Object.keys(tf).forEach(function (w) { df[w] = (df[w] || 0) + 1; });
    });
    return { secs: secs, df: df, avg: total / Math.max(1, secs.length) };
  }
  function set(a) { var o = {}; a.forEach(function (w) { o[w] = 1; }); return o; }

  function lookup(ix, q) {
    var terms = Object.keys(set(stems(q)));
    if (!terms.length) return null;
    var N = ix.secs.length;
    function idf(w) { var d = ix.df[w] || 0; return Math.log(1 + (N - d + 0.5) / (d + 0.5)); }
    var all = terms.reduce(function (t, w) { return t + idf(w); }, 0);
    var hits = ix.secs.map(function (s) {
      var score = 0, seen = 0, inText = 0;
      terms.forEach(function (w) {
        var best = 0, found = 0, text = 0;
        (alike[w] || [w]).forEach(function (v) {
          var k = v === w ? 1 : 0.7, f = s.tf[v] || 0, g = Math.min(idf(v), idf(w) || 9);
          var b = g * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * s.len / ix.avg)) + (s.headSet[v] ? g * 1.6 : 0) + (s.titleSet[v] ? g * 0.9 : 0) + (s.nameSet[v] ? g * 1.3 : 0);
          if (b * k > best) best = b * k;
          if (f || s.titleSet[v]) found = Math.max(found, k);
          if (f) text = 1;
        });
        score += best; seen += idf(w) * found; inText += text;
      });
      if (prose && s.meta.url === here) score *= 1.5;
      return { s: s, score: inText ? score : 0, cover: seen / all };
    }).filter(function (h) { return h.score > 0 && h.cover >= 0.55; }).sort(function (a, b) { return b.score - a.score; });
    if (!hits.length) return null;

    var top = hits[0].s, want = {};
    terms.forEach(function (w) { (alike[w] || [w]).forEach(function (v) { want[v] = Math.max(want[v] || 0, (v === w ? 1 : 0.7) * idf(w)); }); });
    var ranked = top.units.map(function (u, i) {
      var have = set(stems(u)), v = 0;
      Object.keys(want).forEach(function (w) { if (have[w]) v += want[w]; });
      if (v) { // favour a passage with the kind of fact the question asks for
        if (/^\s*when\b|\b(deadline|due|date|start|effective)\b/i.test(q) && /\b(january|february|march|april|may|june|july|august|september|october|november|december) \d/i.test(u)) v *= 1.6;
        if (/how much|\b(amount|penalty|cost|cap|limit)\b/i.test(q) && /\$\d|\d%/.test(u)) v *= 1.6;
        if (/^\s*what('s| is| are)\b/i.test(q) && /^.{0,60}\b(is|are|means)\b/i.test(u)) v *= 1.3;
      }
      return { i: i, u: u, v: v };
    }).sort(function (a, b) { return b.v - a.v || a.i - b.i; });
    var pick = ranked.slice(0, 1);
    if (ranked[1] && ranked[1].v > ranked[0].v * 0.5 && ranked[0].u.length + ranked[1].u.length < 620) pick.push(ranked[1]);
    pick.sort(function (a, b) { return a.i - b.i; });

    var more = [], used = {};
    used[top.meta.url] = 1;
    hits.slice(1).forEach(function (h) {
      if (more.length < 2 && !used[h.s.meta.url] && h.score > hits[0].score * 0.55) { used[h.s.meta.url] = 1; more.push([h.s.meta.title, h.s.meta.url]); }
    });
    return { sure: terms.length > 1 && hits[0].cover >= 0.8, top: top, quote: pick.map(function (p) { return trim(p.u, 520); }), more: more };
  }
  function trim(t, max) {
    if (t.length <= max) return t;
    var cut = t.slice(0, max), at = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '));
    return at > 120 ? cut.slice(0, at + 1) : cut.slice(0, cut.lastIndexOf(' ')) + '...';
  }

  /* ---------------- deciding what to answer ---------------- */
  function takeaways() {
    var h = headings(prose).filter(function (n) { return /bottom line|key takeaways/i.test(n.textContent); })[0], out = [];
    for (var n = h && h.nextElementSibling; n && !/^H[23]$/.test(n.tagName); n = n.nextElementSibling)
      $$('li', n).forEach(function (li) { out.push(clean(li.textContent)); });
    return { list: out, id: h && h.id };
  }
  function answer(q) {
    var s = q.toLowerCase().replace(/’/g, "'");
    var n = math(q);
    if (n !== null) {
      if (!isFinite(n)) return Promise.resolve({ say: "That divides by zero, and even I can't make that balance." });
      var r = Math.round(n * 1e6) / 1e6;
      return Promise.resolve({ sum: r.toLocaleString('en-CA', { maximumFractionDigits: 6 }), mood: 'talk' });
    }
    var trick = /^(take a |go )?(nap|sleep)\b/.test(s) ? 'nap' : /^(dribble|play (some )?(basketball|ball)|basketball)\b/.test(s) ? 'ball' : /^(write something|open (a|your) laptop|get to work)\b/.test(s) ? 'type' : '';
    if (trick) return Promise.resolve({ run: function () { closePanel(); doHabit(trick); } });
    if (/\b(show me around|tour|new here|get started|where do i start)\b/.test(s)) return Promise.resolve({ run: function () { tour(0); } });
    if (prose) {
      if (/\bwalk me through\b|\bsection by section\b/.test(s)) return Promise.resolve({ run: function () { guide(0); } });
      if (/short version|\bsummar|tl;?dr|bottom line|takeaways?|key points|what('s| is) (this|the) (article|post|page)( about)?\b|what is this about/.test(s)) {
        var t = takeaways();
        if (t.list.length) return Promise.resolve({ say: 'The short version, from the article:', list: t.list, links: t.id ? [['Go to this section', here + '#' + t.id]] : [], chips: ['Walk me through it'] });
      }
      if (/\bwhen was (this|it)\b.*\b(written|published|posted)|how (old|long|recent)\b.*\b(article|post|read|this)\b/.test(s)) {
        var by = clean(($('.byline > span') || {}).textContent).split('·').map(clean);
        return Promise.resolve({ say: 'Published ' + by[1] + (by[2] ? ', about a ' + by[2] + '.' : '.') });
      }
    }
    if (/\b(what's|whats|what is|anything) new\b|\b(latest|newest|recent|new) (articles?|posts?)\b|^latest$/.test(s)) return getLibrary().then(function (l) {
      return { say: 'The latest articles:', links: l.slice(0, 4).map(function (a) { return [a.title, a.url]; }) };
    });
    for (var i = 0; i < FACTS.length; i++) {
      var f = FACTS[i];
      if (f.re.test(s) && (!f.only || f.only.test(s))) return Promise.resolve(f);
    }
    return getIndex().then(function (ix) {
      var hit = lookup(ix, q);
      if (!hit) return { say: "I couldn't find that in the articles. Try a specific term, like CAS 570 or transfer pricing, or send the question to Gurjot.", links: [['Ask Gurjot', 'contact.html'], ['Browse all articles', 'articles.html']] };
      var m = hit.top.meta, mine = prose && m.url === here;
      return {
        say: !hit.sure && !mine ? 'The closest I found is in "' + m.title + '":' : mine ? (hit.top.head ? 'This article covers that under "' + hit.top.head + '":' : 'This article covers that in the intro:') : 'From "' + m.title + '"' + (m.date ? ' (' + m.date + ')' : '') + ':',
        quote: hit.quote,
        links: [[mine ? 'Show me where' : 'Read that section', m.url + (hit.top.id ? '#' + hit.top.id : '')]].concat(hit.more.map(function (x) { return ['Also see: ' + x[0], x[1]]; }))
      };
    });
  }

  /* ---------------- pointing, tours and walkthroughs ---------------- */
  var spot, spotTimer, touring = null;
  function unspot() { clearTimeout(spotTimer); if (spot) spot.classList.remove('tly-spot'); spot = null; unmood('point'); }
  function spotlight(target, ms, then) {
    unspot();
    if (!target) return;
    spot = target;
    var top = target.getBoundingClientRect().top + window.pageYOffset - 104;
    window.scrollTo({ top: Math.max(0, top), behavior: calm ? 'auto' : 'smooth' });
    target.classList.add('tly-spot');
    var box = target.getBoundingClientRect();
    walk(box.left + Math.min(box.width, vw()) * 0.5 - width() / 2, function () { if (spot === target) mood('point'); if (then) then(); });
    if (ms) spotTimer = setTimeout(function () { unspot(); walk(home()); }, ms);
  }
  function endTour() {
    if (!touring) return;
    touring = null;
    unspot();
    walk(home());
  }
  function stop() { hush(); endTour(); }

  function tour(i) {
    var s = TOUR[i];
    closePanel();
    if (s.page !== page) { location.href = s.url + '#tally-tour-' + (i + 1); return; }
    touring = 'site';
    var last = i === TOUR.length - 1, acts = [];
    if (i) acts.push(['Back', function () { tour(i - 1); }]);
    acts.push(last ? ['Finish', function () { stop(); mood('happy', 1500); speak({ text: "That's the tour. I'll be down here if you need me.", ms: 5000 }); }, true] : ['Next', function () { tour(i + 1); }, true]);
    spotlight($(s.el));
    speak({ step: 'Stop ' + (i + 1) + ' of ' + TOUR.length, text: s.say, actions: acts, onClose: endTour });
  }

  function guide(i) {
    var parts = headings(prose).filter(function (h) { return h.tagName === 'H2'; });
    if (!parts.length) return;
    closePanel();
    touring = 'article';
    var h = parts[i], text = '', count = 0, n = h.nextElementSibling;
    for (; n && n.tagName !== 'H2'; n = n.nextElementSibling) {
      count += words(n.textContent).length;
      if (!text && /^(P|UL|OL|BLOCKQUOTE)$/.test(n.tagName)) text = clean(($('li', n) || n).textContent);
    }
    var first = /^.{30,}?[.?!](?=\s|$)/.exec(text);
    var last = i === parts.length - 1, acts = [];
    if (i) acts.push(['Back', function () { guide(i - 1); }]);
    acts.push(last ? ['Finish', function () { stop(); finished(); }, true] : ['Next part', function () { guide(i + 1); }, true]);
    spotlight(h);
    speak({ step: 'Part ' + (i + 1) + ' of ' + parts.length + (count > 60 ? ', about ' + Math.max(1, Math.round(count / 220)) + ' min' : ''), title: clean(h.textContent), text: trim(first ? first[0] : text, 170), actions: acts, onClose: endTour });
  }

  /* ---------------- reading along ---------------- */
  var cheered = false;
  function finished() {
    cheered = true;
    var next = $('.related .rel-card');
    mood('happy', 1500);
    speak({
      text: "That's the whole article. Nicely done.",
      actions: [['Ask a question', function () { openPanel(true); }, !next]].concat(next ? [['Next article', function () { location.href = next.getAttribute('href'); }, true]] : []),
      ms: 12000
    });
  }
  if (prose) {
    var ticking = false, lastPct = -1;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var b = prose.getBoundingClientRect(), pct = Math.round(Math.max(0, Math.min(1, (window.innerHeight - b.top) / b.height)) * 100);
        if (b.top > window.innerHeight * 0.6 || pct === lastPct) return;
        lastPct = pct;
        if (!busy && !habit) screen(pct + '%', 1100); // his screen shows how far you've read
        if (pct === 100 && !cheered && !touring && panel.hidden && window.pageYOffset > 600) finished();
      });
    }, { passive: true });
  }

  /* ---------------- arriving and fitting ---------------- */
  function fit() {
    var v = window.visualViewport, lift = v ? Math.max(0, window.innerHeight - v.height - v.offsetTop) : 0;
    // stay clear of a Google bottom anchor ad, which must never be covered
    var ad = $('ins.adsbygoogle[data-anchor-status="displayed"]');
    if (ad) { var r = ad.getBoundingClientRect(); if (r.bottom > window.innerHeight - 20) lift = Math.max(lift, window.innerHeight - r.top); }
    [root, say, panel].forEach(function (n) { n.style.setProperty('--lift', lift + 'px'); n.style.setProperty('--vh', (v ? v.height : window.innerHeight) + 'px'); });
  }
  document.body.appendChild(say);
  document.body.appendChild(panel);
  document.body.appendChild(root);
  [say, panel].forEach(function (b) { b.classList.add('tly-ui'); });
  fit();
  x = calm ? home() : vw() + 20;
  root.style.transitionDuration = '0ms';
  root.style.transform = 'translateX(' + x + 'px)';
  void root.offsetWidth;

  window.addEventListener('resize', function () { fit(); if (!touring && x !== home()) walk(home()); });
  if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }
  setInterval(fit, 3000);

  if (window.matchMedia('(hover:hover)').matches && !calm) document.addEventListener('pointermove', function (e) {
    var b = bot.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 4), d = Math.hypot(dx, dy) || 1;
    eyes.style.transform = 'translate(' + (dx / d * 3 - 1.5).toFixed(1) + 'px,' + (dy / d * 3.5 + 2).toFixed(1) + 'px)';
  }, { passive: true });

  // arriving mid-tour, or from "Read that section"
  var tag = /^#tally-tour-(\d+)$/.exec(location.hash), part = /^#part-\d+$/.test(location.hash) && document.getElementById(location.hash.slice(1));
  if (tag && TOUR[tag[1] - 1]) {
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    var at = tag[1] - 1;
    setTimeout(function () { if (TOUR[at].page === page) tour(at); else walk(home()); }, 250);
    return;
  }
  walk(home(), function () {
    if (part) { spotlight(part, 2600); return; }
    if (!panel.hidden || get('sessionStorage', 'tally-met-' + (prose ? 'article' : 'site'))) return;
    // one hello per visit on the site, one on the first article, then he waits to be asked
    setTimeout(function () {
      if (!panel.hidden || touring) return;
      put('sessionStorage', 'tally-met-' + (prose ? 'article' : 'site'), '1');
      mood('wave', 2000);
      if (prose) speak({ text: "Hi, I'm Tally. Want the short version of this one, or a hand getting through it?", actions: [['Short version', function () { openPanel(); ask('Short version'); }, true], ['Walk me through it', function () { guide(0); }]], ms: 14000 });
      else speak({ text: "Hi, I'm Tally. First time here? I can show you around.", actions: [['Show me around', function () { tour(0); }, true], ['Ask a question', function () { openPanel(true); }]], ms: 14000 });
    }, 900);
  });
})();
