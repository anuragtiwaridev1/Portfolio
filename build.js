#!/usr/bin/env node
/*
 * Zero-dependency static site generator.
 * Usage:  node build.js        -> writes the finished site to ./dist
 * Reads:  data/content.json, src/*, public/*
 * All content is HTML-escaped, so editing content.json cannot inject markup or scripts.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'content.json'), 'utf8'));

const warnings = [];

/* ---------- helpers ---------- */
const esc = (v) =>
  String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Only allow http(s) links. Anything else (javascript:, data:) is dropped.
function safeUrl(u) {
  try {
    const url = new URL(String(u));
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch (e) {
    return '';
  }
}

function warnIfPlaceholder(label, value) {
  const s = String(value || '');
  if (/TODO|YOUR-|REPLACE_WITH/.test(s)) warnings.push(`${label}: still a placeholder`);
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

/* ---------- content checks ---------- */
const c = content;
const siteUrl = String(c.site.url).replace(/\/+$/, '');
warnIfPlaceholder('site.url', siteUrl);
warnIfPlaceholder('hero.intro', c.hero.intro);
warnIfPlaceholder('links.github', c.links.github);
warnIfPlaceholder('links.linkedin', c.links.linkedin);
warnIfPlaceholder('contact.formId', c.contact.formId);
c.about.paragraphs.forEach((p, i) => warnIfPlaceholder(`about.paragraphs[${i}]`, p));
c.skills.forEach((g) => g.items.forEach((it) => warnIfPlaceholder(`skills/${g.group}`, it)));
c.projects.forEach((p) => {
  warnIfPlaceholder(`projects/${p.id}.title`, p.title);
  warnIfPlaceholder(`projects/${p.id}.summary`, p.summary);
  (p.sections || []).forEach((sec) => warnIfPlaceholder(`projects/${p.id}.${sec.label}`, sec.text));
  (p.links || []).forEach((l) => warnIfPlaceholder(`projects/${p.id} link`, l.url));
});
c.experience.forEach((e, i) => {
  warnIfPlaceholder(`experience[${i}].org`, e.org);
  warnIfPlaceholder(`experience[${i}].period`, e.period);
  e.points.forEach((pt) => warnIfPlaceholder(`experience[${i}].points`, pt));
});
warnIfPlaceholder('services.text', c.services.text);

const resumePath = path.join(ROOT, 'public', c.resume.file);
const hasResume = fs.existsSync(resumePath);
if (!hasResume) warnings.push(`resume: public/${c.resume.file} not found, so the resume button is hidden`);
if (!fs.existsSync(path.join(ROOT, 'public', c.about.photo))) warnings.push(`about.photo: public/${c.about.photo} not found`);

const formConfigured = !/REPLACE_WITH|^\s*$/.test(c.contact.formId) && /^[A-Za-z0-9_-]{8,}$/.test(c.contact.formId);
const formAction = formConfigured ? `https://formsubmit.co/${encodeURIComponent(c.contact.formId)}` : '';
const formAjax = formConfigured ? `https://formsubmit.co/ajax/${encodeURIComponent(c.contact.formId)}` : '';
if (formConfigured && c.contact.formId.includes('@')) warnings.push('contact.formId looks like an email address. Use the random string, never the email.');

const github = safeUrl(c.links.github);
const linkedin = safeUrl(c.links.linkedin);

/* ---------- icons (inline SVG, decorative) ---------- */
const icon = {
  github:
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 .5A11.5 11.5 0 0 0 .5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"/></svg>',
  linkedin:
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>',
  download:
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5M4 20h16"/></svg>',
  arrow:
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m0 0-5-5m5 5-5 5"/></svg>',
  left:
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m15 5-7 7 7 7"/></svg>',
  right:
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m9 5 7 7-7 7"/></svg>',
  sun:
    '<svg class="icon-sun" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg>',
  moon:
    '<svg class="icon-moon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
  close:
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M6 6l12 12M18 6 6 18"/></svg>',
  ext:
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>'
};

/* ---------- section builders ---------- */
const navItems = [
  ['about', 'About'],
  ['skills', 'Skills'],
  ['projects', 'Projects'],
  ['experience', 'Experience'],
  ['domains', 'Domains'],
  ['certificates', 'Certificates'],
  ['contact', 'Contact']
];

const navHtml = navItems.map(([id, label]) => `<li><a href="#${id}" data-nav="${id}">${esc(label)}</a></li>`).join('\n          ');

const profileButtons = (cls) =>
  [
    github ? `<a class="icon-link ${cls}" href="${esc(github)}" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile (opens in a new tab)">${icon.github}<span>GitHub</span></a>` : '',
    linkedin ? `<a class="icon-link ${cls}" href="${esc(linkedin)}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile (opens in a new tab)">${icon.linkedin}<span>LinkedIn</span></a>` : ''
  ].join('');

const resumeLink = (cls) =>
  hasResume
    ? `<a class="${cls}" href="${esc(c.resume.file)}" download>${icon.download}<span>${esc(c.resume.label)}</span></a>`
    : '';

const heroHtml = `
    <section id="home" class="hero" aria-labelledby="hero-title">
      <div class="bg" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span><span class="grid"></span></div>
      <div class="container hero-inner">
        <p class="badge"><span class="dot" aria-hidden="true"></span>${esc(c.hero.badge)}</p>
        <h1 id="hero-title"><span class="greet">${esc(c.hero.greeting)}</span> <span class="name">${esc(c.site.name)}</span></h1>
        <p class="role" aria-live="off"><span id="typed" data-roles='${esc(JSON.stringify(c.hero.roles))}'>${esc(c.hero.roles[0])}</span><span class="caret" aria-hidden="true"></span></p>
        <p class="lead">${esc(c.hero.intro)}</p>
        <div class="cta">
          <div class="cta-item">
            <a class="btn btn-primary" href="#projects">${esc('View Projects')}${icon.arrow}</a>
            <span class="cap">See my case studies</span>
          </div>
          ${hasResume ? `<div class="cta-item">${resumeLink('btn btn-outline')}<span class="cap">Quick career summary</span></div>` : ''}
          <div class="cta-item">
            <a class="btn btn-text" href="#contact">Contact Me${icon.arrow}</a>
            <span class="cap">Jobs and freelance enquiries</span>
          </div>
        </div>
        <div class="profiles">
          ${github ? `<div class="profile-item"><a class="icon-link" href="${esc(github)}" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile (opens in a new tab)">${icon.github}<span>GitHub</span></a><span class="cap">My code</span></div>` : ''}
          ${linkedin ? `<div class="profile-item"><a class="icon-link" href="${esc(linkedin)}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile (opens in a new tab)">${icon.linkedin}<span>LinkedIn</span></a><span class="cap">My profile</span></div>` : ''}
        </div>
      </div>
    </section>`;

const aboutHtml = `
    <section id="about" class="section" aria-labelledby="about-title">
      <div class="container about-grid">
        <div class="about-photo"><img src="${esc(c.about.photo)}" alt="${esc(c.about.photoAlt)}" width="320" height="320" loading="lazy" decoding="async"></div>
        <div>
          <h2 id="about-title" class="section-title">About</h2>
          ${c.about.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('\n          ')}
          <h3 class="sub">Education</h3>
          <ul class="timeline compact">
            ${c.about.education
              .map((e) => `<li><strong>${esc(e.degree)}</strong><span>${esc(e.school)}</span><time>${esc(e.years)}</time></li>`)
              .join('\n            ')}
          </ul>
        </div>
      </div>
    </section>`;

const skillsHtml = `
    <section id="skills" class="section alt" aria-labelledby="skills-title">
      <div class="container">
        <h2 id="skills-title" class="section-title">Skills</h2>
        <p class="section-sub">Grouped by role. My strongest areas come first.</p>
        <div class="cards">
          ${c.skills
            .map(
              (g) => `<article class="card skill-card${g.lead ? ' lead' : ''}">
            <h3>${esc(g.group)}${g.lead ? '<span class="pill">Focus</span>' : ''}</h3>
            <ul class="chips">${g.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
          </article>`
            )
            .join('\n          ')}
        </div>
      </div>
    </section>`;

const projectCard = (p, i) => `<li class="slide" id="slide-${i}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${c.projects.length}">
            <article class="card project-card">
              <div class="shot" aria-hidden="true"><span>${esc(String(i + 1).padStart(2, '0'))}</span></div>
              <h3>${esc(p.title)}</h3>
              <p>${esc(p.summary)}</p>
              <ul class="chips small">${p.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
              <button type="button" class="btn btn-outline btn-sm" data-open="${esc(p.id)}" aria-haspopup="dialog">View case study${icon.arrow}</button>
            </article>
          </li>`;

const projectsHtml = `
    <section id="projects" class="section" aria-labelledby="projects-title">
      <div class="container">
        <h2 id="projects-title" class="section-title">Projects</h2>
        <p class="section-sub">Swipe, use the arrows, or use the left and right arrow keys.</p>
        <div class="carousel" role="region" aria-roledescription="carousel" aria-label="Projects">
          <ul class="track" id="track" tabindex="0" aria-label="Project cards">
          ${c.projects.map(projectCard).join('\n          ')}
          </ul>
          <div class="carousel-ui">
            <button type="button" class="round" id="prev" aria-label="Previous project">${icon.left}</button>
            <div class="dots" id="dots" role="tablist" aria-label="Choose project">${c.projects
              .map((p, i) => `<button type="button" role="tab" class="dot-btn" data-dot="${i}" aria-label="Project ${i + 1}"${i === 0 ? ' aria-selected="true"' : ' aria-selected="false"'}></button>`)
              .join('')}</div>
            <button type="button" class="round" id="next" aria-label="Next project">${icon.right}</button>
          </div>
        </div>
      </div>
    </section>`;

const dialogHtml = c.projects
  .map(
    (p) => `
    <dialog class="modal" id="case-${esc(p.id)}" aria-labelledby="case-${esc(p.id)}-title">
      <div class="modal-body">
        <button type="button" class="round modal-close" data-close aria-label="Close case study">${icon.close}</button>
        <h2 id="case-${esc(p.id)}-title">${esc(p.title)}</h2>
        <ul class="chips small">${p.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <dl class="case">
          ${(p.sections || [])
            .filter((sec) => sec && sec.label && sec.text)
            .map((sec) => `<dt>${esc(sec.label)}</dt><dd>${esc(sec.text)}</dd>`)
            .join('\n          ')}
        </dl>
        ${(p.links || [])
          .map((l) => ({ label: l.label, url: safeUrl(l.url) }))
          .filter((l) => l.url)
          .map((l) => `<a class="btn btn-primary btn-sm" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}${icon.ext}<span class="sr">(opens in a new tab)</span></a>`)
          .join(' ')}
      </div>
    </dialog>`
  )
  .join('\n');

const experienceHtml = `
    <section id="experience" class="section alt" aria-labelledby="exp-title">
      <div class="container narrow">
        <h2 id="exp-title" class="section-title">Experience</h2>
        <ol class="timeline">
          ${c.experience
            .map(
              (e) => `<li>
            <h3>${esc(e.role)}</h3>
            <p class="meta">${esc(e.org)} <span aria-hidden="true">·</span> <time>${esc(e.period)}</time></p>
            <ul>${e.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
          </li>`
            )
            .join('\n          ')}
        </ol>
      </div>
    </section>`;

const domainsHtml = `
    <section id="domains" class="section" aria-labelledby="domains-title">
      <div class="container">
        <h2 id="domains-title" class="section-title">Domains &amp; Services</h2>
        <div class="cards">
          ${c.domains
            .map(
              (d) => `<article class="card"><h3>${esc(d.title)}${d.freelance ? '<span class="pill alt-pill">Freelance</span>' : ''}</h3><p>${esc(d.text)}</p></article>`
            )
            .join('\n          ')}
        </div>
        <aside class="callout"><h3>${esc(c.services.heading)}</h3><p>${esc(c.services.text)}</p><a class="btn btn-primary btn-sm" href="#contact">Start a conversation${icon.arrow}</a></aside>
      </div>
    </section>`;

const certsHtml = `
    <section id="certificates" class="section alt" aria-labelledby="cert-title">
      <div class="container">
        <h2 id="cert-title" class="section-title">Certificates</h2>
        <ul class="cards cert-grid">
          ${c.certificates
            .map((ct) => {
              const u = safeUrl(ct.url);
              return `<li class="card cert"><strong>${esc(ct.title)}</strong><span>${esc(ct.issuer)}</span>${
                u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">Verify<span class="sr"> ${esc(ct.title)} (opens in a new tab)</span></a>` : ''
              }</li>`;
            })
            .join('\n          ')}
        </ul>
      </div>
    </section>`;

const contactHtml = `
    <section id="contact" class="section" aria-labelledby="contact-title">
      <div class="container narrow">
        <h2 id="contact-title" class="section-title">${esc(c.contact.heading)}</h2>
        <p class="section-sub">${esc(c.contact.text)}</p>
        <form id="contact-form" class="form" method="post" action="${esc(formAction)}" data-endpoint="${esc(formAjax)}" novalidate>
          <div class="field"><label for="f-name">Your name</label><input id="f-name" name="name" type="text" autocomplete="name" maxlength="100" required></div>
          <div class="field"><label for="f-email">Your email</label><input id="f-email" name="email" type="email" autocomplete="email" maxlength="200" required></div>
          <div class="field"><label for="f-msg">Message</label><textarea id="f-msg" name="message" rows="6" maxlength="2000" required></textarea><span class="count" id="count" aria-hidden="true">0 / 2000</span></div>
          <input type="text" name="_honey" value="" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
          <input type="hidden" name="_subject" value="New portfolio message">
          <input type="hidden" name="_template" value="table">
          <button class="btn btn-primary" type="submit" id="send"${formConfigured ? '' : ' disabled'}>Send message${icon.arrow}</button>
          <p id="form-status" class="status" role="status" aria-live="polite">${formConfigured ? '' : 'The contact form is not set up yet.'}</p>
          <p class="privacy">${esc(c.contact.privacy)}</p>
        </form>
        <div class="profiles contact-profiles">${profileButtons('')}</div>
      </div>
    </section>`;

/* ---------- page shell ---------- */
const page = `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(c.site.title)}</title>
  <meta name="description" content="${esc(c.site.description)}">
  <meta name="theme-color" content="${esc(c.site.themeColor)}">
  <link rel="canonical" href="${esc(siteUrl)}/">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(c.site.title)}">
  <meta property="og:description" content="${esc(c.site.description)}">
  <meta property="og:url" content="${esc(siteUrl)}/">
  <meta property="og:image" content="${esc(siteUrl)}/og-image.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <script src="theme.js"></script>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <a class="skip" href="#main">Skip to main content</a>
  <header class="site-header" id="site-header">
    <div class="container bar">
      <a class="brand" href="#home" aria-label="${esc(c.site.name)}, back to top">AT<span aria-hidden="true">.</span></a>
      <nav id="site-nav" class="nav" aria-label="Main">
        <ul>
          ${navHtml}
        </ul>
      </nav>
      <div class="bar-actions">
        ${hasResume ? `<a class="btn btn-outline btn-sm nav-resume" id="nav-resume" href="${esc(c.resume.file)}" download>${icon.download}<span>Resume</span></a>` : ''}
        <button type="button" class="round" id="theme-toggle" aria-label="Switch to light theme" aria-pressed="false">${icon.sun}${icon.moon}</button>
        <button type="button" class="round menu-btn" id="menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="site-nav"><span class="bars" aria-hidden="true"></span></button>
      </div>
    </div>
  </header>
  <main id="main">
${heroHtml}
${aboutHtml}
${skillsHtml}
${projectsHtml}
${experienceHtml}
${domainsHtml}
${certsHtml}
${contactHtml}
  </main>
  <footer class="footer"><div class="container"><p>&copy; <span id="year">${new Date().getFullYear()}</span> ${esc(c.site.name)}</p><a href="#home" class="to-top" id="to-top">Back to top</a></div></footer>
${dialogHtml}
  <script src="main.js" defer></script>
</body>
</html>
`;

const notFound = `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Page not found | ${esc(c.site.name)}</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <script src="/theme.js"></script>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <main class="notfound">
    <p class="code">404</p>
    <h1>Page not found</h1>
    <p>This page does not exist. Let's get you back.</p>
    <a class="btn btn-primary" href="/">Back to the portfolio${icon.arrow}</a>
  </main>
</body>
</html>
`;

/* ---------- write output ---------- */
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
copyDir(path.join(ROOT, 'public'), DIST);
for (const f of ['styles.css', 'main.js', 'theme.js']) fs.copyFileSync(path.join(ROOT, 'src', f), path.join(DIST, f));
fs.writeFileSync(path.join(DIST, 'index.html'), page);
fs.writeFileSync(path.join(DIST, '404.html'), notFound);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${esc(siteUrl)}/</loc></url>\n</urlset>\n`
);

console.log(`Built ${path.relative(ROOT, DIST)}/ (${fs.readdirSync(DIST).length} items).`);
if (warnings.length) {
  console.log(`\n${warnings.length} item(s) to finish before publishing:`);
  for (const w of warnings) console.log('  - ' + w);
} else {
  console.log('No placeholders left.');
}
