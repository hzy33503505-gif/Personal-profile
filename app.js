(() => {
  'use strict';
  const c = window.RESUME_COPY;
  const profile = window.PROFILE || {};
  const abilities = c.abilities;
  const about = c.about;
  const homeEntries = about ? [...abilities, about] : abilities;
  const pageIds = ['home', ...homeEntries.map(entry => entry.id)];
  const assets = window.RESUME_ASSETS || {
    language: 'assets/dictionary.png',
    technology: 'assets/laptop.png',
    business: 'assets/portfolio.png',
    aboutHome: 'assets/headphones-pen.png'
  };
  const paths = {
    mark: '<path d="m12 1 2.7 6.5L21 4l-3.5 6.2L24 13l-7 2.2L20 22l-6.5-3-2 6-2.6-7L2 21l3.5-6.7L0 12l6.8-2.4L3 3l6.6 3Z" fill="currentColor" stroke="none"/>',
    diagonal: '<path d="M5 19 19 5M5 5h14v14"/>',
    mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="m4 6 8 6.5L20 6"/>',
    github: '<path fill="currentColor" stroke="none" d="M12 .8a11.4 11.4 0 0 0-3.6 22.24c.57.1.78-.24.78-.55v-2.13c-3.18.69-3.85-1.35-3.85-1.35-.52-1.33-1.26-1.68-1.26-1.68-1.04-.7.08-.7.08-.7 1.15.09 1.76 1.19 1.76 1.19 1.02 1.75 2.68 1.25 3.33.95.1-.74.4-1.24.73-1.53-2.53-.29-5.2-1.27-5.2-5.65 0-1.25.45-2.27 1.18-3.07-.12-.29-.51-1.45.11-3.02 0 0 .97-.31 3.14 1.17a11.4 11.4 0 0 1 5.72 0c2.18-1.48 3.14-1.17 3.14-1.17.62 1.57.23 2.73.12 3.02a4.4 4.4 0 0 1 1.18 3.07c0 4.39-2.67 5.36-5.22 5.64.42.36.78 1.05.78 2.12v3.14c0 .31.21.66.79.55A11.4 11.4 0 0 0 12 .8Z"/>',
    down: '<path d="M12 4v16m-6-6 6 6 6-6"/>',
    up: '<path d="M12 20V4m-6 6 6-6 6 6"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V3H3v13h5"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    intern: '<rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V3h8v4M3 12c5 4 13 4 18 0m-9 1v4"/>',
    project: '<path d="M3 6h7l2 3h9v12H3V6Z"/><path d="M3 6V3h7l2 3h7v3"/>'
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.down}</svg>`;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  // Keep a result together with its figure when the column is narrow.
  const phrase = new RegExp([
    /(?:增长|提升|提高|降低约?|增加|达)?\d+%\+?(?:以上)?/.source,
    /\d+\+?(?:余名|小时|份|组|家|次|项|个部门)/.source,
    /“[^”×\n]{1,12}”|流量×|转化率×|客单价|改进建议|后端开发|客户|合同/.source,
    /报告。（全俄语）|主题研讨会|论坛|参会者|俄语|学习中的应用|探讨|应用(?=风险)|风险(?=与伦理)|伦理问题|技术素养|方法论成果|系统影响/.source,
    /就业去向报告|数据支撑|开发平台|技术栈|数据分析|腾讯FiT优胜奖|跨部门协调|营销渠道|参与商务谈判与收款。/.source,
    /深圳马拉松|志愿活动|多次负责|汇报答辩|独联体市场动态|热衷商业案例分析复盘/.source
  ].join('|'), 'g');
  const keepPhrases = text => esc(text).replace(phrase, '<span class="phrase">$&</span>');
  const lines = value => value.split('\n').map(keepPhrases).join('<br>');
  const detailLines = value => value.split('\n').map(line => `<span>${keepPhrases(line)}</span>`).join('');
  const safeUrl = value => {
    if (typeof value !== 'string' || !value.trim()) return '';
    try { const url = new URL(value, location.href); return ['http:', 'https:'].includes(url.protocol) ? url.href : ''; }
    catch { return ''; }
  };
  const githubUrl = typeof profile.github === 'string' && /^https?:\/\//i.test(profile.github.trim()) ? safeUrl(profile.github) : '';
  const contactValue = key => ['string', 'number'].includes(typeof profile[key]) ? String(profile[key]).trim() : '';
  const name = typeof profile.name === 'string' && profile.name.trim() ? profile.name.trim() : c.brandNamePlaceholder;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pageTitle = id => id === 'home' ? c.navigation.home : homeEntries.find(entry => entry.id === id)?.title;
  document.title = `${name} · ${c.brandSub}`;

  function entries(records, emptyText, { showPending = true, previewPage = '' } = {}) {
    if (!Array.isArray(records) || !records.length) {
      const label = showPending ? `<strong class="experience-preview-name">${esc(c.sections.pending)}</strong>` : '';
      return `<div class="empty-experience"><div>${label}${emptyText ? `<p>${esc(emptyText)}</p>` : ''}</div></div>`;
    }
    return records.map(record => {
      if (previewPage && record.previewDescription) {
        const period = record.period ? `${esc(record.period)} ` : '';
        return `<article class="experience-entry ${esc(previewPage)}-experience-preview"><h4 class="entry-meta">${period}<span class="experience-preview-name">${esc(record.title)}</span></h4><p>${lines(record.previewDescription)}</p></article>`;
      }
      const url = safeUrl(record.url);
      return `<article class="experience-entry"><div class="entry-meta">${[record.organization, record.period].filter(Boolean).map(esc).join(' · ')}</div><h4${previewPage === 'language' ? ' class="experience-preview-name"' : ''}>${esc(record.title)}</h4>${record.role ? `<p class="entry-role">${esc(record.role)}</p>` : ''}${record.description ? `<p>${detailLines(record.description)}</p>` : ''}${Array.isArray(record.bullets) && record.bullets.length ? `<ul class="entry-bullets">${record.bullets.map(item => `<li>${esc(item)}</li>`).join('')}</ul>` : ''}${url ? `<a class="entry-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${c.sections.external}${icon('diagonal')}</a>` : ''}</article>`;
    }).join('');
  }
  function experienceSections(ability, experience) {
    const groups = [
      { key: 'intern', title: c.sections.internships, records: experience.internships, empty: ability.internEmpty },
      { key: 'project', title: c.sections.projects, records: experience.projects, empty: ability.projectEmpty }
    ];
    const compactPreview = ability.id === 'language';
    const summaryPreview = ability.id === 'technology' || ability.id === 'business';
    const sections = groups.map(group => {
      const titleId = `${group.key}-${ability.id}`;
      const preview = compactPreview && Array.isArray(group.records)
        ? group.records.map(({ period, title }) => ({ period, title }))
        : group.records;
      const emptyText = compactPreview && group.key === 'intern' ? '' : group.empty;
      const previewEntries = entries(preview, emptyText, {
        previewPage: ability.id
      });
      return `<section class="experience-block" aria-labelledby="${titleId}"><h3 id="${titleId}">${icon(group.key)}${esc(group.title)}</h3>${previewEntries}</section>`;
    }).join('');
    const inline = `<div class="experience-columns">${sections}</div>`;

    const detailColumns = groups.map(group => {
      const titleId = `${ability.id}-details-${group.key}`;
      const details = compactPreview && Array.isArray(group.records)
        ? group.records.filter(record => (
          record.organization || record.role || record.description
          || (Array.isArray(record.bullets) && record.bullets.length) || safeUrl(record.url)
        ))
        : group.records;
      const languageProjects = compactPreview && group.key === 'project';
      const detailEntries = Array.isArray(details) ? details.map(record => {
        if (languageProjects) {
          const { period, organization, ...content } = record;
          return period && organization ? { ...content, title: `${period} ${organization}` } : record;
        }
        if (summaryPreview && record.previewDescription) {
          const { period, title, previewDescription, ...content } = record;
          return { ...content, title: [period, title].filter(Boolean).join(' '), description: content.description || previewDescription };
        }
        return record;
      }) : details;
      const showPending = !compactPreview || group.key !== 'intern';
      return `<section class="experience-dialog-column" aria-labelledby="${titleId}"><h3 id="${titleId}">${esc(group.title)}</h3>${entries(detailEntries, group.empty, { showPending })}</section>`;
    }).join('');
    return { inline, details: detailColumns };
  }

  function detailsDialog(item, content) {
    const titleId = item.id + '-experience-title';
    const close = esc(c.sections.closeExperience);
    return `<dialog class="contact-dialog experience-dialog" id="${item.id}-experience-dialog" aria-labelledby="${titleId}">
      <button class="contact-scrim" type="button" data-experience-close tabindex="-1" aria-label="${close}"></button>
      <div class="contact-panel experience-dialog-panel">
        <header class="contact-heading">
          <h2 id="${titleId}">${esc(item.title)}</h2>
          <button class="icon-button" type="button" data-experience-close aria-label="${close}" autofocus>${icon('close')}</button>
        </header>
        <div class="experience-dialog-content">${content}</div>
      </div>
    </dialog>`;
  }

  const dialogs = [];
  function detailPage(item, index) {
    const isAbout = item.id === 'about';
    const next = homeEntries[index + 1];
    const destination = next?.id || 'home';
    const nextLabel = next ? `${c.sections.next}：${next.title}` : c.sections.backHome;
    const url = safeUrl(item.detailLink?.url);
    const introLines = (isAbout ? item.description : item.detailIntro).split('\n');
    const intro = introLines.map(line => {
      // Prefer breaks after punctuation. A phrase can still wrap on small screens.
      const phrases = esc(line).replace(/[^，；、]+[，；、]?/g, '<span>$&</span>');
      return `<span class="intro-line">${phrases}</span>`;
    }).join('<br>');
    const { inline, details } = isAbout ? {
      inline: '',
      details: `<div class="about-dialog-copy"><h3>${esc(name)}</h3><p>${detailLines([item.dialogFirstLine || introLines[0], ...introLines.slice(1)].join('\n'))}</p></div>`
    } : experienceSections(item, profile.experiences?.[item.id] || {});
    dialogs.push(detailsDialog(item, details));
    return `<section class="page capability-page page-${item.id}" id="${item.id}" data-page="${item.id}" tabindex="-1" aria-labelledby="heading-${item.id}">
      <div class="capability-layout shell">
        <div class="orbit-space" aria-hidden="true"><div class="orbit-frame"></div></div>
        <div class="capability-content">
          <div class="capability-heading">
            <p class="section-caption">${esc(item.caption)}</p>
            <h2 id="heading-${item.id}">${esc(item.title)}</h2>
            ${isAbout ? `<p class="about-person-name">${esc(name)}</p>` : ''}
            <p class="intro-lines">${intro}${url ? `<br>${esc(item.detailLink.label)}<a class="github-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(url)}</a>` : ''}</p>
          </div>
          ${inline}
          <div class="page-actions">
            <a class="next-page" href="#${destination}" data-scroll="${destination}">${esc(nextLabel)}${icon(next ? 'down' : 'up')}</a>
            <button type="button" class="experience-trigger" data-experience-open="${item.id}" aria-haspopup="dialog" aria-controls="${item.id}-experience-dialog">${esc(c.sections.viewExperience)}${icon('diagonal')}</button>
          </div>
        </div>
      </div>
    </section>`;
  }

  // The same four links stay mounted while the pages beneath them change.
  function orbitLink(item) {
    const src = item.id === 'about' ? assets.aboutHome : assets[item.id];
    return `<div class="orbiter">
      <a class="orbit-link entry-${item.id}" href="#${item.id}" data-scroll="${item.id}" data-orbit="${item.id}" aria-label="${esc(item.title)}" aria-describedby="hint-${item.id}">
        <span class="object-tilt"><img class="object-photo" src="${esc(src)}" alt="" width="1280" height="1280" draggable="false" fetchpriority="high"></span>
        <span class="orbit-label">${esc(item.title)}</span>
      </a>
    </div><span class="orbit-summary" id="hint-${item.id}">${esc(item.summary)}</span>`;
  }

  function orbitGraphic() {
    const lights = [[-148, 4], [31, 3], [151, 2], [-26, 2], [114, 2]];
    return `<div class="tracks" aria-hidden="true">
      <svg viewBox="-500 -200 1000 400" preserveAspectRatio="none" fill="none">
        <defs>
          <linearGradient id="silver" x1="0" y1="0" x2=".82" y2="1">
            <stop stop-color="#fff" stop-opacity=".12"/><stop offset=".28" stop-color="#f4f6ff" stop-opacity=".65"/>
            <stop offset=".55" stop-color="#cad5ed" stop-opacity=".15"/><stop offset=".89" stop-color="white" stop-opacity=".72"/>
            <stop offset="1" stop-color="white" stop-opacity=".23"/>
          </linearGradient>
        </defs>
        <g stroke="url(#silver)">
          <ellipse rx="500" ry="200"/>
          <ellipse rx="535" ry="193" transform="rotate(-6)" opacity=".64"/>
          <ellipse rx="477" ry="170" opacity=".48" stroke-dasharray="1 6" stroke-linecap="round"/>
          <ellipse rx="577" ry="225" opacity=".28"/>
        </g>
      </svg>
      ${lights.map(([d, size]) => `<i style="left:${50 + 50 * Math.cos(d * Math.PI/180)}%;top:${50 + 50 * Math.sin(d * Math.PI/180)}%;--dot:${size}px"></i>`).join('')}
    </div>
    <div class="axis" aria-hidden="true">
      <svg viewBox="-60 -60 120 120" fill="none">
        <defs>
          <linearGradient id="blade" x1="0" y1="0" x2="1" y2="1">
            <stop stop-color="#fff"/><stop offset=".38" stop-color="#ccd4df"/><stop offset=".58" stop-color="#747e8e"/><stop offset=".81" stop-color="#f8fbff"/><stop offset="1" stop-color="#727985"/>
          </linearGradient>
        </defs>
        ${[0,90,180,270].map(angle=>`<g transform="rotate(${angle})"><path fill="url(#blade)" d="M0 0V-59Q2-18 11-11T59 0Z"/><path fill="#fff" d="M0 0V-59Q-2-18-11-11Z"/></g>`).join('')}
      </svg>
    </div>`;
  }

  function orbitMenu() {
    return `<nav class="orbit" aria-label="${esc(c.home.scrollHint)}">
      ${orbitGraphic()}
      ${homeEntries.map(orbitLink).join('')}
    </nav>`;
  }

  function contactRow(key) {
    const value = contactValue(key);
    const copyLabel = `${c.contact.copy}${c.contact[key].replace(/[：:]$/, '')}`;
    return `<div class="contact-row"><label for="contact-${key}">${c.contact[key]}</label><input class="contact-value" id="contact-${key}" data-contact-value="${key}" type="text" readonly value="${esc(value)}" placeholder="${c.contact.pending}" spellcheck="false" autocomplete="off"><button class="copy-button" type="button" data-copy="${key}" aria-label="${esc(copyLabel)}" title="${esc(value ? copyLabel : c.contact.copyUnavailable)}"${value ? '' : ' disabled'}>${icon('copy')}</button><span class="copy-state" data-copy-state="${key}" role="status" aria-live="polite"></span></div>`;
  }


  const app = document.getElementById('app');
  app.innerHTML = `
    <header class="site-header">
      <a class="brand" href="#home" data-scroll="home">
        <span class="brand-mark">${icon('mark')}</span>
        <strong>${esc(name)}</strong><span class="brand-sub">${esc(c.brandSub)}</span>
      </a>
      <button class="header-contact" type="button" data-contact-open aria-haspopup="dialog" aria-controls="contact-dialog">${icon('mail')}${esc(c.contact.open)}</button>
    </header>
    <main id="pages" tabindex="-1">
      <section class="page home-page is-active" id="home" data-page="home" tabindex="-1" aria-labelledby="home-title">
        <div class="home-copy">
          <div class="home-heading">
            <p class="home-intro">${esc(c.home.intro)}</p>
            <h1 id="home-title" class="cover-title" lang="en">${esc(c.home.heading)}</h1>
            ${githubUrl ? `<a class="home-github" href="${esc(githubUrl)}" target="_blank" rel="noopener noreferrer">${icon('github')}<span>${esc(c.home.githubLabel)}</span><span class="github-url">${esc(githubUrl)}</span>${icon('diagonal')}</a>` : ''}
          </div>
          <a class="home-scroll-hint" href="#${abilities[0].id}" data-scroll="${abilities[0].id}">${icon('down')}${esc(c.home.scrollHint)}</a>
        </div>
        <div class="orbit-frame" aria-hidden="true"></div>
      </section>
      ${homeEntries.map(detailPage).join('')}
    </main>
    ${orbitMenu()}
    <nav class="page-directory" aria-label="${esc(c.navigation.label)}">
      ${pageIds.map(id => `<a class="directory-link" href="#${id}" data-page-link="${id}" data-scroll="${id}" aria-label="${esc(pageTitle(id))}"><span class="directory-label">${esc(pageTitle(id))}</span><span class="directory-line"></span></a>`).join('')}
    </nav>
    ${dialogs.join('')}
    <dialog class="contact-dialog" id="contact-dialog" aria-labelledby="contact-title"><button class="contact-scrim" type="button" data-contact-close tabindex="-1" aria-label="${c.contact.close}"></button><section class="contact-panel"><header class="contact-heading"><h2 id="contact-title">${c.contact.title}</h2><button class="icon-button" type="button" data-contact-close aria-label="${c.contact.close}">${icon('close')}</button></header><div class="contact-list">${['phone', 'email', 'wechat'].map(contactRow).join('')}</div><p class="contact-footer" role="status" aria-live="polite"></p></section></dialog>`;

  const pages = [...document.querySelectorAll('[data-page]')];
  const directoryLinks = [...document.querySelectorAll('[data-page-link]')];
  const dialog = document.getElementById('contact-dialog');
  const contactPanel = dialog.querySelector('.contact-panel');
  const contactFooter = dialog.querySelector('.contact-footer');
  let currentPage;
  let previousFocus = null;
  const copyTimers = new Map();

  const root = document.documentElement;
  const homeCopy = document.querySelector('.home-copy');
  const orbit = document.querySelector('.orbit');
  const orbiters = [...orbit.querySelectorAll('.orbiter')];
  const narrow = matchMedia('(max-width: 1000px), (max-height: 600px)');
  const quarter = Math.PI / 2;
  const base = { business: 1, language: 0, about: 2, technology: -1 };
  let angle = 0;
  let frames = [];
  let pose;
  let moving = 0;
  const launchDuration = 900;
  const pageDuration = 750;
  app.style.setProperty('--page-duration', pageDuration + 'ms');
  let advanceSpin;
  let lastSpinTime = 0;
  let turnSpeed = 0;
  let scrollSpeed = 0;
  let poseSpeed;
  let orbitRadius = 1;
  let spreadStart = 0;
  let scrolling = 0;
  let layoutTick = 0;

  function setHash(id) {
    try { history.replaceState(null, '', '#' + id); }
    catch { /* Local file URLs may restrict history. */ }
  }
  function selectPage(id, syncEntry) {
    currentPage = id;
    app.dataset.page = id;
    for (const page of pages) {
      const active = page.id === id;
      page.classList.toggle('is-active', active);
      // Keep the default entry animation from replaying when the jump ends.
      page.classList.toggle('sync-entry', active && syncEntry);
      if (active) page.classList.add('is-seen');
    }
    for (const link of directoryLinks) {
      if (link.dataset.pageLink === id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    orbiters.forEach(node => {
      const link = node.firstElementChild;
      if (link.dataset.orbit === id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  // Measure the four page docks and the wider home ellipse only on layout changes.
  function measure() {
    frames = pages.map(page => {
      const frame = page.querySelector('.orbit-frame');
      const rect = frame.getBoundingClientRect();
      const top = page.getBoundingClientRect().top + scrollY;
      return {
        top, left: rect.left, y: rect.top + scrollY - top, w: rect.width, h: rect.height,
        size: parseFloat(getComputedStyle(frame).fontSize)
      };
    });
  }
  function dock(id, y) {
    const f = frames[pageIds.indexOf(id)];
    if (narrow.matches) return [f.left, f.y + f.top - y, f.w, f.h, f.size];
    // During a manual scroll, glide into the side column rather than jumping docks.
    const home = frames[0], detail = frames[1];
    const start = [home.left, home.y, home.w, home.h, home.size];
    const end = [detail.left, (innerHeight - detail.h) / 2 - detail.size * .4, detail.w, detail.h, detail.size];
    const progress = Math.min(1, Math.max(0, y / detail.top));
    const blend = pageEase(progress);
    return start.map((v,i) => v + (end[i] - v) * blend);
  }
  function itemTransform(index, turn, radius = 1) {
    const theta = (base[homeEntries[index].id] + turn) * quarter;
    const x = -Math.sin(theta) * 50 * radius;
    const y = Math.cos(theta) * 50 * radius;
    return `translate3d(${x.toFixed(4)}%,${y.toFixed(4)}%,0)`;
  }
  function paint(frame, turn, radius = 1) {
    const [x, y, width, height, size] = frame;
    orbit.style.transform = `translate3d(${x}px,${y}px,0)`;
    if (!pose || width !== pose[2] || height !== pose[3] || size !== pose[4]) {
      orbit.style.width = width + 'px';
      orbit.style.height = height + 'px';
      orbit.style.setProperty('--size', size + 'px');
    }
    if (!pose || turn !== angle || radius !== orbitRadius) {
      orbiters.forEach((node, i) => {
        const zoom = radius < 1 ? ' scale(' + (.15 + radius * .85) + ')' : '';
        node.style.transform = itemTransform(i, turn, radius) + zoom;
        const depth = Math.cos((base[homeEntries[i].id] + turn) * quarter);
        node.style.setProperty('--depth', (.96 + depth * .095).toFixed(5));
        node.style.zIndex = String(20 + Math.round(depth * 10));
      });
    }
    pose = frame;
    angle = turn;
    orbitRadius = radius;
  }
  // A new selection reuses the pending frame and the last rendered timestamp.
  function onSpinFrame(now) {
    moving = 0;
    advanceSpin(now);
  }
  // In quarter turns, the shortest path to any icon is at most two steps.
  function shortestArc(from, to) {
    const delta = (to - from) % 4;
    return Math.abs(delta) > 2 ? delta - Math.sign(delta) * 4 : delta;
  }

  // Two harmonics give a broad, even middle with zero speed and acceleration
  // at both ends. Keep the endpoints exact for scroll and orbit alignment.
  function pageEase(t) {
    if (t === 0 || t === 1) return t;
    const phase = 2 * Math.PI * t;
    return t - (.8 * Math.sin(phase) + .1 * Math.sin(2 * phase)) / (2 * Math.PI);
  }

  // Text, orbit and scroll share zero velocity and acceleration at both ends.
  function transitionEase(t) {
    return t * t * t * (10 + t * (6 * t - 15));
  }

  // Blend a short continuation of the previous gesture into the new path.
  // Limit its range on short moves so the target is never passed.
  function glide(distance, speed, elapsed, progress) {
    if (!speed || !distance || progress === 1) return distance * progress;
    const coast = Math.min(48, Math.abs(distance / speed) * .5);
    return distance * progress + speed * coast * Math.tanh(elapsed / coast) * (1 - progress);
  }

  // Start the orbit fast, then ease the angular speed down to zero.
  function launchEase(t) {
    const q = t * t;
    return t * (12 - q - 6 * q * q + 3 * q ** 3) / 8;
  }

  function moveTo(id, { jump = false, instant = false, focus = false, hash = true, launch = false } = {}) {
    if (!pageIds.includes(id)) return;
    const animate = !instant && !reducedMotion.matches;
    const switching = animate && !launch && id !== currentPage;
    const returning = switching && id === 'home';
    const entering = switching && !returning;
    const entry = entering && (jump || currentPage !== 'home')
      ? document.getElementById(id).querySelector('.capability-content') : null;
    if (entry) {
      const backwards = pageIds.indexOf(id) < pageIds.indexOf(currentPage);
      entry.style.setProperty('--entry-direction', backwards ? -1 : 1);
    }
    const now = performance.now();
    const begin = moving ? Math.max(lastSpinTime, now - 40) : now;
    const from = pose;
    const startY = scrollY;
    const carry = moving && animate && now - lastSpinTime < 64;
    const initialTurnSpeed = carry ? turnSpeed : 0;
    const initialScrollSpeed = carry && root.classList.contains('jumping') ? scrollSpeed : 0;
    const initialPoseSpeed = carry ? poseSpeed : null;
    let lastY = startY;
    const target = frames[pageIds.indexOf(id)].top;
    const aligned = -(base[id] || 0);
    const startAngle = launch ? aligned - 2 : angle;
    if (launch) spreadStart = begin;
    const travel = launch ? 2 : shortestArc(startAngle, aligned);
    const ms = launch ? launchDuration : pageDuration;
    if (returning && jump) {
      // A direct link can leave the initial text reveal running off screen.
      for (const effect of homeCopy.getAnimations({ subtree: true })) {
        if (effect.animationName === 'arrive') effect.finish();
      }
    }
    app.classList.toggle('returning-home', returning);
    app.classList.toggle('entering-detail', entering);
    selectPage(id, !!entry);
    if (hash) setHash(id);
    root.classList.toggle('jumping', jump);
    root.classList.toggle('launching', animate && launch);
    app.classList.toggle('changing', animate && !launch);

    advanceSpin = function tick(now) {
      const dt = now - lastSpinTime;
      lastSpinTime = now;
      const elapsed = Math.max(0, now - begin);
      const t = animate && !reducedMotion.matches ? Math.min(1, elapsed / ms) : 1;
      const ease = switching ? transitionEase(t) : pageEase(t);
      const progress = launch ? launchEase(t) : ease;
      const turn = startAngle + glide(travel, initialTurnSpeed, elapsed, progress);
      // Keep the original expansion clock when an icon is clicked mid-launch.
      const radius = t === 1 || (!launch && orbitRadius === 1) ? 1
        : pageEase(Math.min(1, Math.max(0, now - spreadStart) / 610));
      const autoScroll = root.classList.contains('jumping');
      const done = t === 1;
      const y = autoScroll ? startY + glide(target - startY, initialScrollSpeed, elapsed, ease) : scrollY;
      if (autoScroll) window.scrollTo({ top: y, behavior: 'instant' });
      // A fixed travel distance keeps the title readable even on a four-page jump.
      if (returning && autoScroll) homeCopy.style.setProperty('--return-progress', ease);
      if (entry) {
        // Cancel travel on jumps only. Wheel and touch scrolling stay native.
        entry.style.setProperty('--entry-shift', autoScroll ? (scrollY - target) + 'px' : '0px');
        entry.style.setProperty('--entry-progress', ease);
      }
      const end = dock(id, autoScroll ? target : y);
      const nextPose = from && autoScroll && !done
        ? end.map((v,i) => from[i] + glide(v - from[i], initialPoseSpeed?.[i], elapsed, ease)) : end;
      if (elapsed > 0 && dt > 0 && !done) {
        turnSpeed = (turn - angle) / dt;
        scrollSpeed = autoScroll ? (y - lastY) / dt : 0;
        poseSpeed = autoScroll ? nextPose.map((v,i) => (v - pose[i]) / dt) : null;
      }
      lastY = y;
      paint(nextPose, done ? aligned : turn, radius);
      if (launch && t >= .75) root.classList.remove('launching');
      if (!done) {
        if (!moving) moving = requestAnimationFrame(onSpinFrame);
      } else {
        cancelAnimationFrame(moving);
        moving = 0;
        turnSpeed = scrollSpeed = 0;
        poseSpeed = null;
        advanceSpin = null;
        root.classList.remove('jumping');
        app.classList.remove('changing', 'returning-home', 'entering-detail');
        if (focus && autoScroll) document.getElementById(id).focus({ preventScroll: true });
      }
    };
    advanceSpin(begin);
  }

  function currentAtScroll() {
    // The navigation stays with the current section when the text is taller than one screen.
    const point = scrollY + innerHeight * (narrow.matches ? .64 : .5);
    let index = 0;
    while (index + 1 < frames.length && frames[index + 1].top <= point) index++;
    return pageIds[index];
  }
  function syncScroll() {
    scrolling = 0;
    if (root.classList.contains('jumping') || !frames.length) return;
    const id = currentAtScroll();
    if (id !== currentPage) moveTo(id, { hash: true });
    else if (!moving) paint(dock(id, scrollY), angle);
  }
  function scheduleScroll() {
    if (!scrolling) scrolling = requestAnimationFrame(syncScroll);
  }
  function layout() {
    layoutTick = 0;
    measure();
    if (!moving) paint(dock(currentPage, scrollY), angle);
    sky.resize();
  }
  function scheduleLayout() {
    if (!layoutTick) layoutTick = requestAnimationFrame(layout);
  }
  function interrupt(event) {
    if (!root.classList.contains('jumping') || (event.type === 'touchstart' && event.target.closest('[data-scroll]'))) return;
    // Let the user take over scrolling without cutting the rotation short.
    root.classList.remove('jumping');
    scheduleScroll();
  }
  function scrollToPage(id) {
    if (currentPage === id && moving && root.classList.contains('jumping')) return;
    if (currentPage === id && !moving && Math.abs(scrollY - frames[pageIds.indexOf(id)].top) < 1) {
      document.getElementById(id).focus({ preventScroll: true });
      return;
    }
    moveTo(id, { jump: true, focus: true });
  }

  function play(element, frames, options) {
    if (reducedMotion.matches || typeof element.animate !== 'function') return { finished: Promise.resolve(), cancel() {} };
    const animation = element.animate(frames, options);
    animation.finished.catch(() => {});
    return animation;
  }

  // Prefer word boundaries, but let ordinary Chinese phrases wrap when keeping
  // them together would open large gaps. Figures and their units stay together.
  const wordBreaker = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh-CN', { granularity: 'word' }) : null;
  function fitParagraph(node, width, em, mobileBusiness, keepMarketingTerms) {
    const text = node.data;
    const range = document.createRange();
    range.setStart(node, 0);
    const cuts = [{ end:0, x:0 }];
    const protectedWords = [...text.matchAll(phrase)];
    const words = wordBreaker && new Set(Array.from(wordBreaker.segment(text), word => word.index));
    for (const token of text.matchAll(/（全俄语）|[A-Za-z0-9]+(?:[.+-][A-Za-z0-9]+)*(?:%\+?|\+)?|./gu)) {
      const end = token.index + token[0].length;
      if (/[，。、；：！？）”]/.test(text[end]) || /[“（]/.test(text[end-1])) continue;
      const inside = protectedWords.find(m => m.index < end && end < m.index + m[0].length);
      if (inside && /[0-9%]|（全俄语）|技术栈/.test(inside[0])) continue;
      range.setEnd(node, end);
      const penalty = inside ? 1.5 : words && !words.has(end) ? .65 : 0;
      cuts.push({ end, x:range.getBoundingClientRect().width, penalty });
    }
    const lines = chooseLines(cuts, width, em);
    if (!lines) return null;
    // Leave the normal layout untouched unless it actually splits a term.
    let result = lines;
    if (mobileBusiness) {
      const terms = [...text.matchAll(/形式|降级|日营业额/g)];
      if (keepMarketingTerms) terms.push(...text.matchAll(/成交|转化|节省|新内容|上线后(?=注册)/g));
      const splits = (cut, matches) => matches.some(m => m.index < cut.end && cut.end < m.index + m[0].length);
      if (terms.length && lines.some(cut => splits(cut, terms))) {
        const wordsToKeep = [...terms, ...text.matchAll(/竞品|投放|策略|问题|设计/g)];
        const alternatives = cuts.filter(cut => !splits(cut, wordsToKeep));
        result = chooseLines(alternatives, width, em, text.includes('拉新形式')) || lines;
      }
    }
    const fragment = document.createDocumentFragment();
    let start = 0;
    for (const { end, tracking } of result) {
      const line = document.createElement('span');
      line.className = 'detail-line';
      line.textContent = text.slice(start, end);
      if (tracking) line.style.letterSpacing = tracking + 'px';
      fragment.append(line);
      start = end;
    }
    return fragment;
  }

  // Minimize spacing changes over the whole paragraph, including the last line.
  function chooseLines(cuts, width, em, compact = false) {
    const last = cuts.length - 1;
    cuts[last].cost = 0;
    for (let i = last - 1; i >= 0; i--) {
      const start = cuts[i];
      start.cost = Infinity;
      for (let j = i + 1; j <= last; j++) {
        const stop = cuts[j], count = stop.end - start.end;
        const space = width - (stop.x - start.x);
        const tracking = space / count;
        if (tracking < -em * (compact ? .085 : .055)) break;
        const tail = j === last && space >= 0;
        const cost = stop.cost + (tail
          ? (i && count < 5 ? 24 : 0)
          : (compact ? 5 : 1) + stop.penalty + (tracking * 17 / em) ** 2 * (tracking < 0 ? 2 : 1));
        if (cost < start.cost) {
          start.cost = cost;
          start.next = j;
          start.tracking = tail ? 0 : Math.min(em * .05, tracking - .01);
        }
      }
    }
    if (!Number.isFinite(cuts[0].cost)) return null;
    const lines = [];
    for (let i = 0; i < last; i = cuts[i].next) {
      lines.push({ end:cuts[cuts[i].next].end, tracking:cuts[i].tracking });
    }
    return lines;
  }

  const measuredDetails = new WeakMap();
  function layoutDetails(dialog) {
    if (!dialog.open) return;
    const paragraphs = [...dialog.querySelectorAll('.experience-dialog-column .experience-entry p > span:not(:empty)')];
    if (!paragraphs.length) return;
    const width = paragraphs[0].getBoundingClientRect().width;
    const em = parseFloat(getComputedStyle(paragraphs[0]).fontSize);
    const mobileBusiness = dialog.id === 'business-experience-dialog' && matchMedia('(max-width:680px)').matches;
    const keepMarketingTerms = mobileBusiness && matchMedia('(width:390px)').matches;
    const key = [width, em, mobileBusiness, keepMarketingTerms].join(':');
    if (!width || measuredDetails.get(dialog) === key) return;
    measuredDetails.set(dialog, key);
    // Separate writes and reads so the browser measures all paragraphs in one layout.
    for (const p of paragraphs) {
      p.replaceChildren(document.createTextNode(p.textContent));
      p.classList.add('measuring');
    }
    const fitted = paragraphs.map(p => fitParagraph(p.firstChild, width, em, mobileBusiness, keepMarketingTerms));
    paragraphs.forEach((p, i) => {
      p.classList.remove('measuring');
      if (fitted[i]) p.replaceChildren(fitted[i]);
    });
  }

  function revealDialog(target) {
    const details = target.classList.contains('experience-dialog');
    target.showModal();
    if (details) layoutDetails(target);
    play(target.querySelector('.contact-panel'), [
      { opacity: 0, transform: details ? 'translateY(12px)' : 'translateY(16px) scale(.97)' },
      { opacity: 1, transform: 'translateY(0) scale(1)' }
    ], { duration: details ? 350 : 480, easing: 'cubic-bezier(.22,.7,.3,1)' });
    play(target.querySelector('.contact-scrim'), [{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
  }

  document.querySelectorAll('[data-experience-open]').forEach(trigger => {
    const experienceDialog = document.getElementById(trigger.getAttribute('aria-controls'));
    const bodyText = experienceDialog.querySelector('.experience-dialog-column .experience-entry p');
    if (bodyText && 'ResizeObserver' in window) {
      new ResizeObserver(() => layoutDetails(experienceDialog))
        .observe(bodyText);
    }
    trigger.addEventListener('click', () => {
      if (experienceDialog.open) return;
      revealDialog(experienceDialog);
      experienceDialog.querySelector('.experience-dialog-content').scrollTop = 0;
    });
    experienceDialog.addEventListener('click', event => {
      if (event.target.closest('[data-experience-close]')) closeDialog(experienceDialog);
    });
    experienceDialog.addEventListener('cancel', event => {
      event.preventDefault();
      closeDialog(experienceDialog);
    });
    experienceDialog.addEventListener('close', () => {
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    });
  });
  function resetCopyStates() {
    copyTimers.forEach(timer => clearTimeout(timer));
    copyTimers.clear();
    dialog.querySelectorAll('[data-copy]').forEach(button => {
      const key = button.dataset.copy;
      button.innerHTML = icon('copy');
      button.classList.remove('is-copied');
      button.disabled = !contactValue(key);
      const state = dialog.querySelector(`[data-copy-state="${key}"]`);
      if (state) state.textContent = '';
    });
    contactFooter.textContent = '';
  }
  function openContact(trigger) {
    if (dialog.open) return;
    previousFocus = trigger || document.activeElement;
    resetCopyStates();
    dialog.querySelectorAll('[data-contact-value]').forEach(input => { input.value = contactValue(input.dataset.contactValue); });
    revealDialog(dialog);
    document.body.classList.add('contact-open');
    contactPanel.querySelector('[data-contact-close]').focus({ preventScroll: true });
  }
  async function closeDialog(target) {
    if (!target.open || target.classList.contains('closing')) return;
    target.classList.add('closing');
    const panel = target.querySelector('.contact-panel');
    const scrim = target.querySelector('.contact-scrim');
    const currentPanel = getComputedStyle(panel);
    const fromPanel = { opacity: currentPanel.opacity, transform: currentPanel.transform };
    const fromScrim = { opacity: getComputedStyle(scrim).opacity };
    // If dismissed mid-entrance, fade from the last visible pose.
    for (const animation of [...panel.getAnimations(), ...scrim.getAnimations()]) animation.cancel();
    const leaving = play(panel, [fromPanel, { opacity: 0, transform: 'translateY(10px) scale(.985)' }], { duration: 270, easing: 'ease-in-out', fill: 'forwards' });
    const scrimLeaving = play(scrim, [fromScrim, { opacity: 0 }], { duration: 270, easing: 'ease-in-out', fill: 'forwards' });
    await leaving.finished.catch(() => {});
    target.close();
    leaving.cancel();
    scrimLeaving.cancel();
    target.classList.remove('closing');
    if (target !== dialog) return;
    document.body.classList.remove('contact-open');
    resetCopyStates();
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  }
  async function copyContact(key, button) {
    if (!['phone', 'email', 'wechat'].includes(key)) return false;
    const value = contactValue(key);
    const state = dialog.querySelector(`[data-copy-state="${key}"]`);
    if (!value) { if (state) state.textContent = c.contact.copyUnavailable; return false; }
    button.disabled = true;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        try { await navigator.clipboard.writeText(value); copied = true; }
        catch { /* The selected input below supports browsers without clipboard permission. */ }
      }
      if (!copied) {
        const input = dialog.querySelector(`[data-contact-value="${key}"]`);
        input.value = value;
        input.focus({ preventScroll: true });
        input.select();
        input.setSelectionRange?.(0, value.length);
        copied = typeof document.execCommand === 'function' && document.execCommand('copy');
      }
      if (copied) {
        contactFooter.textContent = '';
        state.textContent = c.contact.copied;
        button.innerHTML = icon('check');
        button.classList.add('is-copied');
        clearTimeout(copyTimers.get(key));
        copyTimers.set(key, setTimeout(() => {
          state.textContent = '';
          button.innerHTML = icon('copy');
          button.classList.remove('is-copied');
          copyTimers.delete(key);
        }, 1800));
      } else {
        state.textContent = c.contact.copyFailed;
      }
    } catch {
      state.textContent = c.contact.copyFailed;
      copied = false;
    } finally {
      button.disabled = !contactValue(key);
      if (copied && dialog.open) button.focus({ preventScroll: true });
    }
    return copied;
  }

  document.addEventListener('click', event => {
    const open = event.target.closest('[data-contact-open]');
    if (open) { openContact(open); return; }
    if (event.target.closest('[data-contact-close]')) { closeDialog(dialog); return; }
    const copy = event.target.closest('[data-copy]');
    if (copy) { if (!copy.disabled) copyContact(copy.dataset.copy, copy); return; }
    const destination = event.target.closest('[data-scroll]');
    if (destination && pageIds.includes(destination.dataset.scroll) && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      scrollToPage(destination.dataset.scroll);
    }
  });
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(dialog); });

  // Paint the spiral arms once. Their changing inclination and light are
  // projected onto the same canvas as the stars, behind the page and links.
  function galaxyTexture() {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 384;
    const g = tile.getContext('2d');
    g.translate(192, 192);
    let seed = 762;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const halo = g.createRadialGradient(0, 0, 0, 0, 0, 184);
    halo.addColorStop(0, '#fff');
    halo.addColorStop(.045, '#f1f5ffcc');
    halo.addColorStop(.14, '#c1d6ff53');
    halo.addColorStop(.45, '#b4caff15');
    halo.addColorStop(1, '#96aaff00');
    g.fillStyle = halo;
    g.fillRect(-192, -192, 384, 384);
    g.fillStyle = '#ebf2ff';
    for (let i = 0; i < 13000; i++) {
      const r = rand();
      const a = (i % 2) * Math.PI + 4.5 * Math.sqrt(r) + (rand() + rand() - 1) * 1.22;
      const d = r * 174 + (rand() - .5) * 24;
      g.globalAlpha = (.15 + rand() * .6) * (1 - r * r);
      const size = .55 + rand() ** 4 * 2.25;
      g.fillRect(Math.cos(a) * d, Math.sin(a) * d, size, size);
    }
    return tile;
  }

  function createSky() {
    const canvas = document.querySelector('.backdrop canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return { resize() {}, pass() {}, leave() {} };
    const texture = galaxyTexture();
    const tracks = orbit.querySelector('.tracks');
    const axis = orbit.querySelector('.axis');
    const motion = () => ({ x:0, y:0, dx:0, dy:0 });
    const belt = motion(), core = motion();
    let w = 0, h = 0, stars = [], galaxies = [];
    let frame = 0, previous = 0, time = 0, lastPoint, activeUntil = 0;

    // A pass imparts a bounded displacement. The target decays even while
    // the pointer is still inside the hit area, so no particle follows it.
    function push(body, dx, dy, strength, limit) {
      body.dx += dx * strength;
      body.dy += dy * strength;
      const scale = Math.min(1, limit / (Math.hypot(body.dx, body.dy) || 1));
      body.dx *= scale;
      body.dy *= scale;
    }
    function pass(x, y) {
      const prev = lastPoint;
      lastPoint = { x, y };
      if (!prev) return;
      const dx = x - prev.x, dy = y - prev.y;
      const length2 = dx * dx + dy * dy;
      if (!length2) return;
      activeUntil = performance.now() + 2200;
      // Distance to the swept segment also catches stars crossed in a fast flick.
      function influence(px, py, reach) {
        const u = Math.min(1, Math.max(0, ((px - prev.x) * dx + (py - prev.y) * dy) / length2));
        const sx = px - prev.x - dx * u, sy = py - prev.y - dy * u;
        return Math.max(0, 1 - (sx * sx + sy * sy) / (reach * reach)) ** 2;
      }
      for (const p of stars) {
        const weight = influence(p.px, p.py, 118);
        if (weight) push(p, dx, dy, weight * p.size * .43, 60 * p.size);
      }
      for (const g of galaxies) {
        const weight = influence(g.px, g.py, 90 + g.size * .5);
        if (weight) push(g, dx, dy, weight * .28, 48);
      }
      if (!pose) return;
      const [left, top, width, height] = pose;
      const cx = left + width / 2, cy = top + height / 2;
      const nearCenter = influence(cx, cy, 114);
      const theta = Math.atan2((y - cy) / height, (x - cx) / width);
      const nearRing = influence(cx + width * .5 * Math.cos(theta), cy + height * .5 * Math.sin(theta), 120);
      push(core, dx, dy, nearCenter * .095, 13);
      push(belt, dx, dy, Math.max(nearRing, nearCenter * .6) * .095, 18);
    }

    function render(dt) {
      // Exponential easing keeps the recovery time consistent across frame rates.
      const release = Math.exp(-dt * 2.65);
      const follow = 1 - Math.exp(-dt * 11);
      const still = reducedMotion.matches;
      function settle(p) {
        if (still) Object.assign(p, motion());
        p.x += (p.dx - p.x) * follow;
        p.y += (p.dy - p.y) * follow;
        p.dx *= release;
        p.dy *= release;
      }
      ctx.clearRect(0, 0, w, h);
      const t = still ? 0 : time;
      for (const g of galaxies) {
        settle(g);
        g.px = g.u * w + Math.sin(t * .35 + g.angle) * 10 + g.x;
        g.py = g.v * h + Math.cos(t * .27 + g.angle) * 7 + g.y;
        ctx.save();
        ctx.translate(g.px, g.py);
        ctx.rotate(g.angle + .09 * Math.sin(t * .19));
        ctx.scale(1, g.tilt);
        ctx.rotate(t * .072 + g.angle);
        ctx.globalAlpha = g.light * (.94 + .06 * Math.sin(t * .79 + g.angle));
        ctx.drawImage(texture, -g.size / 2, -g.size / 2, g.size, g.size);
        ctx.restore();
      }
      ctx.fillStyle = '#eaf1ff';
      for (const p of stars) {
        settle(p);
        const phase = p.phase + t * p.speed;
        const x = p.px = p.u + p.x + Math.cos(phase) * p.size * 9;
        const y = p.py = p.v + p.y + Math.sin(phase * 1.3) * p.size * 6;
        ctx.globalAlpha = Math.min(1, p.light * (.86 + .28 * Math.sin(p.phase + t * p.speed * 4)) +
          Math.min(.25, (Math.abs(p.x) + Math.abs(p.y)) * .012));
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
        if (p.spark) {
          ctx.fillRect(x - 3, y - .32, 6, .64);
          ctx.fillRect(x - .32, y - 3, .64, 6);
        }
      }
      settle(core);
      settle(belt);
      // Only the backdrop shifts. The four link hit areas stay in place.
      axis.style.translate = core.x.toFixed(2) + 'px ' + core.y.toFixed(2) + 'px';
      tracks.style.translate = belt.x.toFixed(2) + 'px ' + belt.y.toFixed(2) + 'px';
    }

    function start() {
      if (!frame && !document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(tick);
    }
    function tick(now) {
      frame = 0;
      if (document.hidden || document.querySelector('dialog[open]')) {
        previous = 0;
        lastPoint = null;
        return;
      }
      // Keep idle redraws light and use the full refresh rate for a mouse pass.
      if (!previous || moving || now < activeUntil || now - previous >= 32) {
        const dt = previous ? Math.min(.1, (now - previous) / 1000) * .75 : 0;
        previous = now;
        time += dt;
        render(dt);
      }
      start();
    }
    function resize() {
      if (w === innerWidth && h === innerHeight) return;
      w = innerWidth;
      h = innerHeight;
      const ratio = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(4200000 / (w * h)));
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      let seed = 681;
      const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      stars = Array.from({ length: Math.min(1100, Math.round(w * h / 2350)) }, (_, i) => {
        const u = random() * w, v = random() * h;
        const spark = i % 39 === 1 && v > h * .29;
        const light = (.21 + random() ** 3 * .62) * (v < h * .36 ? .58 : 1);
        return { ...motion(), u, v, spark, light:spark ? .67 : light, size:.42 + random() * .85,
          phase:i * 2.4, speed:.32 + i % 11 * .041 };
      });
      const layout = w < 680
        ? [[.12,.118,.22,-.54,.45,.43], [.86,.386,.25,.46,.6,.55], [.16,.864,.25,-.47,.36,.48]]
        : [[.125,.305,.147,-.56,.42,.57], [.861,.245,.118,.46,.67,.54], [.798,.884,.14,-.45,.34,.42]];
      galaxies = layout.map(([u,v,fraction,angle,tilt,light]) => ({
        ...motion(), u, v, angle, tilt, light, size:Math.min(w * fraction, h * .28, 255)
      }));
      render(0);
      start();
    }
    function leave() { lastPoint = null; }
    document.addEventListener('visibilitychange', () => { leave(); previous = 0; start(); });
    document.addEventListener('close', start, true);
    reducedMotion.addEventListener('change', () => {
      leave();
      if (reducedMotion.matches) { cancelAnimationFrame(frame); frame = 0; render(0); }
      else start();
    });
    return { resize, pass, leave };
  }
  const sky = createSky();

  const pointer = document.createElement('div');
  pointer.className = 'pointer-ring';
  pointer.setAttribute('aria-hidden','true');
  app.append(pointer);
  // A moving icon can travel beyond the pointer between press and release.
  orbit.addEventListener('pointerdown', event => {
    if (moving && event.isPrimary && event.button === 0) {
      event.target.closest('[data-orbit]')?.setPointerCapture(event.pointerId);
    }
  });
  function hidePointer() { pointer.classList.remove('visible'); sky.leave(); }
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches || app.inert) return hidePointer();
    const surface = event.target.closest('dialog[open]') || app;
    if (pointer.parentElement !== surface) surface.append(pointer);
    if (surface === app) sky.pass(event.clientX, event.clientY);
    else sky.leave();
    pointer.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)`;
    pointer.classList.add('visible');
    pointer.classList.toggle('over-link', !!event.target.closest('a,button'));
  }, { passive: true });
  document.addEventListener('pointerleave', hidePointer);
  document.addEventListener('close', hidePointer, true);
  window.addEventListener('blur', hidePointer);

  window.addEventListener('scroll', scheduleScroll, { passive: true });
  window.addEventListener('resize', scheduleLayout, { passive: true });
  window.addEventListener('wheel', interrupt, { passive: true });
  window.addEventListener('touchstart', interrupt, { passive: true });
  window.addEventListener('keydown', event => {
    if (app.inert || document.querySelector('dialog[open]') || event.altKey || event.metaKey || event.ctrlKey) return;
    const i = pageIds.indexOf(currentPage);
    const destinations = { PageDown:i + 1, PageUp:i - 1, Home:0, End:pageIds.length - 1 };
    const next = pageIds[destinations[event.key]];
    if (!next) return;
    event.preventDefault();
    scrollToPage(next);
  });
  window.addEventListener('hashchange', () => {
    moveTo(location.hash.slice(1) || 'home', { jump: true, hash: false });
  });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(scheduleLayout);
    pages.forEach(page => observer.observe(page));
  }
  document.fonts?.ready?.then(scheduleLayout);

  async function openProfile() {
    const welcome = document.getElementById('welcome');
    const atHome = currentPage === 'home';
    if (!atHome || reducedMotion.matches || !welcome?.animate) {
      welcome?.remove();
      root.classList.add('page-ready', 'orbit-ready');
      return;
    }

    const greeting = welcome.querySelector('p');
    greeting.textContent = c.home.intro;
    root.classList.add('welcoming');
    app.inert = true;
    welcome.hidden = false;
    // Keep wheel input on the cover while the page regains its scrollbar.
    welcome.addEventListener('wheel', event => event.preventDefault(), { passive: false });
    try {
      const riseMs = 940;
      const holdMs = 100;
      const exitMs = 730;
      const duration = riseMs + holdMs + exitMs;
      await play(greeting, [
        { opacity: 0, transform: 'translateY(85%)', easing: 'cubic-bezier(.32,0,.22,1)' },
        { offset: riseMs / duration, opacity: 1, transform: 'translateY(0)' },
        { offset: (riseMs + holdMs) / duration, opacity: 1, transform: 'translateY(0)', easing: 'cubic-bezier(.52,0,.76,.42)' },
        { opacity: 0, transform: 'translateY(-30vh)' }
      ], { duration, delay: 120, fill: 'both' }).finished;

      // Start the original entrance beneath the fading welcome screen.
      root.classList.add('page-ready');
      await play(welcome, [{ opacity: 1 }, { opacity: 0 }], {
        duration: 720, easing: 'cubic-bezier(.4,0,.25,1)', fill: 'forwards'
      }).finished;
    } finally {
      welcome.remove();
      root.classList.remove('welcoming');
      root.classList.add('page-ready', 'orbit-ready');
      if (currentPage === 'home' && !moving) moveTo('home', { launch: true, hash: false });
      app.inert = false;
    }
  }
  measure();
  const initial = location.hash.slice(1);
  moveTo(pageIds.includes(initial) ? initial : 'home', { jump: true, instant: true, hash: false });
  sky.resize();
  openProfile().catch(() => { /* The finally block always restores interaction. */ });
})();
