// Builds the site pages from content/resume.json (English) and content/resume.id.json (Indonesian).
// No dependencies: run `node scripts/build.mjs`.
// English pages sit at the root (/overview); Indonesian pages sit in id/ (/id/overview).
// Links omit `.html`: GitHub Pages serves /overview from overview.html (scripts/serve.mjs does the same locally).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readJson = (file) => JSON.parse(readFileSync(`${root}content/${file}`, 'utf8'));

const SITE_URL = 'https://despisatria.github.io/';

// The Indonesian file holds only the translated text, in the same shape as the English file.
// Objects merge key by key, arrays of objects merge item by item, and anything else is replaced.
// Fields it leaves out (names, photos, links, the LinkedIn recommendations) come from the English file.
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
function merge(base, over, path = 'resume.id.json') {
  if (Array.isArray(base) && Array.isArray(over) && base.some(isObj)) {
    if (over.length !== base.length) throw new Error(`${path} has ${over.length} items, the English file has ${base.length}`);
    return base.map((b, i) => merge(b, over[i], `${path}[${i}]`));
  }
  if (isObj(base) && isObj(over)) {
    for (const k of Object.keys(over)) if (!(k in base)) throw new Error(`${path}.${k} is not in the English file`);
    return Object.fromEntries(Object.keys(base).map((k) => [k, k in over ? merge(base[k], over[k], `${path}.${k}`) : base[k]]));
  }
  return over === undefined ? base : over;
}

const en = readJson('resume.json');
const id = merge(en, readJson('resume.id.json'));

// Words the build writes itself, outside the content files.
const UI = {
  en: {
    htmlLang: 'en', locale: 'en_US', dir: '', other: 'id',
    pages: { overview: 'Overview', experience: 'Experience', portfolio: 'Portfolio', testimonials: 'Testimonials' },
    contact: 'Contact', menu: 'Menu', pagesNav: 'Pages', pagesMenu: 'Pages menu', footerNav: 'Footer', skip: 'Skip to content',
    language: 'Language', downloadCv: 'Download CV', backToTop: 'Back to top',
    seeWork: 'See my work', getInTouch: 'Get in touch', portrait: 'Portrait of',
    overview: 'Overview', experience: 'Experience', caseStudy: 'Case study', recentWork: 'Recent work', whatIDo: 'What I do',
    skills: 'Skills and tools', more: 'Projects, mentoring and education', experienceHeading: 'Experience & Skills',
    problem: 'The problem', goal: 'The goal', did: 'What I did', results: 'Results', next: 'What I’d improve next',
    readCase: 'Read the full case study', qaOnly: 'QA only', expected: 'Expected', actual: 'Actual',
    evidenceFor: 'Evidence for', readAll: 'Read all testimonials', output: 'Output', testCases: 'test cases',
    seeDetails: 'See the details', testedBy: 'tested by', upClose: 'up close', was: 'was ', now: ', now ',
    selectSample: 'Select a sample to see it full size.', appScreens: 'app screens', platform: 'Platform:', tools: 'Tools:',
    fullDocs: 'Full documents on Google Drive', openArchive: 'Open the archive on Google Drive',
    industry: 'Industry knowledge', toolsTitle: 'Tools, technology, and programming', daily: ', used every day',
    clients: (n) => `Show the ${n} client projects`, education: 'Education',
    testimonials: 'Testimonials', jumpGroup: 'Jump to a group', readNote: 'Read the full note', showLess: 'Show less',
    sample: 'Sample', close: 'Close', continueTo: (name) => `Continue to ${name}'s overview`,
    titles: {
      overview: (n) => `${n} | Software QA Engineer - Resume &amp; Portfolio`,
      experience: (n) => `Experience &amp; Skills | ${n}`,
      portfolio: (n) => `Portfolio | ${n}`,
      testimonials: (n) => `Testimonials | ${n}`,
    },
    descriptions: {
      overview: 'Software QA Engineer with 7+ years testing web, mobile, and API across logistics, e-commerce, fintech, and agritech. Playwright and Maestro automation, API and performance testing, QA leadership.',
      experience: 'Experience, skills, and education of Desphi Satria Nurjaya, Software QA Engineer: Mengantar, Telkom Indonesia, Finansialku, and Variable Indonesia.',
      portfolio: 'QA case studies, test automation work, and earlier test documentation samples by Desphi Satria Nurjaya.',
      testimonials: 'Recommendations from QA engineers, developers, designers, product and project managers, and non-tech teammates who worked with Desphi Satria Nurjaya.',
    },
    period: (p) => p,
  },
  id: {
    htmlLang: 'id', locale: 'id_ID', dir: 'id/', other: 'en',
    pages: { overview: 'Ringkasan', experience: 'Pengalaman', portfolio: 'Portofolio', testimonials: 'Testimoni' },
    contact: 'Kontak', menu: 'Menu', pagesNav: 'Halaman', pagesMenu: 'Menu halaman', footerNav: 'Footer', skip: 'Lewati ke konten',
    language: 'Bahasa', downloadCv: 'Unduh CV', backToTop: 'Kembali ke atas',
    seeWork: 'Lihat karya saya', getInTouch: 'Hubungi saya', portrait: 'Foto',
    overview: 'Ringkasan', experience: 'Pengalaman', caseStudy: 'Studi kasus', recentWork: 'Karya terbaru', whatIDo: 'Yang saya kerjakan',
    skills: 'Keahlian dan tools', more: 'Proyek, mentoring, dan pendidikan', experienceHeading: 'Pengalaman & Keahlian',
    problem: 'Masalahnya', goal: 'Tujuannya', did: 'Yang saya lakukan', results: 'Hasilnya', next: 'Yang ingin saya tingkatkan berikutnya',
    readCase: 'Baca studi kasus lengkapnya', qaOnly: 'khusus QA', expected: 'Expected', actual: 'Actual',
    evidenceFor: 'Evidence untuk', readAll: 'Baca semua testimoni', output: 'Output', testCases: 'test case',
    seeDetails: 'Lihat detailnya', testedBy: 'dites oleh', upClose: 'lebih dekat', was: 'sebelumnya ', now: ', sekarang ',
    selectSample: 'Pilih sampel untuk melihatnya dalam ukuran penuh.', appScreens: 'tampilan aplikasi', platform: 'Platform:', tools: 'Tools:',
    fullDocs: 'Dokumen lengkap di Google Drive', openArchive: 'Buka arsipnya di Google Drive',
    industry: 'Pengetahuan industri', toolsTitle: 'Tools, teknologi, dan pemrograman', daily: ', dipakai setiap hari',
    clients: (n) => `Lihat ${n} proyek klien`, education: 'Pendidikan',
    testimonials: 'Testimoni', jumpGroup: 'Lompat ke grup', readNote: 'Baca selengkapnya', showLess: 'Tampilkan lebih sedikit',
    sample: 'Sampel', close: 'Tutup', continueTo: (name) => `Lanjut ke ringkasan ${name}`,
    titles: {
      overview: (n) => `${n} | Software QA Engineer - Resume &amp; Portofolio`,
      experience: (n) => `Pengalaman &amp; Keahlian | ${n}`,
      portfolio: (n) => `Portofolio | ${n}`,
      testimonials: (n) => `Testimoni | ${n}`,
    },
    descriptions: {
      overview: 'Software QA Engineer dengan pengalaman 7+ tahun menguji web, mobile, dan API di bidang logistik, e-commerce, fintech, dan agritech. Automation dengan Playwright dan Maestro, API dan performance testing, serta kepemimpinan QA.',
      experience: 'Pengalaman, keahlian, dan pendidikan Desphi Satria Nurjaya, Software QA Engineer: Mengantar, Telkom Indonesia, Finansialku, dan Variable Indonesia.',
      portfolio: 'Studi kasus QA, test automation, dan sampel dokumentasi testing dari proyek-proyek sebelumnya oleh Desphi Satria Nurjaya.',
      testimonials: 'Rekomendasi dari QA engineer, developer, designer, product dan project manager, serta rekan non-tech yang pernah bekerja dengan Desphi Satria Nurjaya.',
    },
    // "March 2026 - Present" -> "Maret 2026 - Sekarang"
    period: (p) => p && p.replace(/\b(January|February|March|May|June|July|August|October|December|Present)\b/g, (w) => ({
      January: 'Januari', February: 'Februari', March: 'Maret', May: 'Mei', June: 'Juni', July: 'Juli',
      August: 'Agustus', October: 'Oktober', December: 'Desember', Present: 'Sekarang',
    })[w]),
  },
};

const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Inline formatting used in the content file: [text](url), ***bold italic***, **bold**, *italic*.
function inline(text) {
  return escape(text)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => link(url, label))
    .replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function link(url, label, cls = '') {
  const external = /^https?:/.test(url);
  return `<a href="${url}"${cls ? ` class="${cls}"` : ''}${external ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`;
}

const paragraphs = (text, cls = '') => text.split('\n').filter(Boolean).map((p) => `<p${cls ? ` class="${cls}"` : ''}>${inline(p)}</p>`).join('');
const list = (items) => (items.length ? `<ul>${items.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>` : '');
const initials = (name) => name.split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
// "Finansialku.com" -> "finansialku", "My First Step BJB" -> "my-first-step-bjb"
const slugify = (title) => title.toLowerCase().replace(/\.com$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// A hand-drawn arrow for the reviewer's annotations; it points the note at what it describes.
const penArrow = (cls) => `<svg class="pen-arrow ${cls}" viewBox="0 0 64 40" width="64" height="40" aria-hidden="true"><path d="M4 32 C 16 8, 36 4, 56 14"/><path d="M47 7 L57 14 L48 22"/></svg>`;

// The logo: initials written in the annotation hand, circled by one pressure-varied pen stroke.
// The stroke is drawn as a filled outline so it thickens and tapers like a real pen; the loop overshoots its start.
const PEN_CIRCLE = 'M19.5 29.8 L22.9 27.6 L26.6 25.7 L30.5 24.0 L34.5 22.5 L38.7 21.5 L43.0 20.5 L47.3 19.9 L51.7 19.6 L56.0 19.7 L60.2 20.1 L64.4 20.8 L68.4 21.8 L72.2 23.1 L75.8 24.8 L79.2 26.6 L82.2 28.8 L85.0 31.1 L87.3 33.7 L89.2 36.4 L90.6 39.3 L91.6 42.3 L92.1 45.3 L92.1 48.4 L91.6 51.6 L90.6 54.7 L89.2 57.7 L87.3 60.7 L85.0 63.5 L82.3 66.2 L79.3 68.7 L76.0 71.0 L72.5 73.1 L68.7 75.0 L64.8 76.7 L60.8 78.1 L56.5 79.2 L52.2 80.1 L47.8 80.7 L43.4 81.0 L38.9 80.9 L34.6 80.4 L30.3 79.6 L26.2 78.4 L22.4 76.8 L18.9 74.8 L15.7 72.7 L12.9 70.2 L10.6 67.4 L8.7 64.4 L7.3 61.3 L6.3 58.0 L5.9 54.6 L5.9 51.2 L6.4 47.7 L7.3 44.3 L8.7 40.9 L10.5 37.5 L12.7 34.3 L15.3 31.2 L18.4 28.3 L21.8 25.7 L25.5 23.3 L29.6 21.3 L33.9 19.5 L33.8 19.2 L29.5 20.9 L25.4 23.0 L21.5 25.3 L18.0 27.9 L14.8 30.7 L12.0 33.7 L9.6 37.0 L7.6 40.3 L6.0 43.8 L4.9 47.4 L4.2 51.0 L4.1 54.7 L4.4 58.4 L5.2 62.0 L6.5 65.5 L8.4 68.9 L10.8 72.1 L13.7 75.1 L17.0 77.7 L20.8 80.0 L24.9 81.8 L29.3 83.3 L33.9 84.3 L38.6 84.9 L43.4 85.2 L48.2 85.1 L52.9 84.6 L57.6 83.8 L62.1 82.7 L66.5 81.3 L70.8 79.7 L74.9 77.7 L78.8 75.5 L82.5 73.0 L85.9 70.3 L89.0 67.2 L91.7 63.9 L94.0 60.4 L95.7 56.6 L96.9 52.8 L97.4 48.8 L97.3 44.9 L96.6 41.0 L95.3 37.3 L93.3 33.8 L90.9 30.6 L88.1 27.8 L84.9 25.2 L81.4 22.9 L77.6 21.0 L73.6 19.4 L69.5 18.1 L65.1 17.1 L60.7 16.5 L56.1 16.2 L51.5 16.2 L46.9 16.5 L42.4 17.2 L37.9 18.3 L33.6 19.9 L29.5 21.9 L25.7 24.1 L22.3 26.7 L19.3 29.6 Z';
const brandMark = (text, cls = 'bar-mark') => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="${PEN_CIRCLE}"/><text x="50" y="62" transform="rotate(-6 50 50)">${text}</text></svg>`;
const MONOGRAM = en.name.split(/\s+/).map((w) => w[0].toUpperCase()).join('');

// The same pen stretched wide, for circling a figure or a word. It is stretched to its box, so the stroke thins at top and bottom like a quick pen loop.
const PEN_RING = 'M41.1 24.2 L48.5 21.9 L56.5 19.8 L64.9 18.0 L73.7 16.6 L82.8 15.5 L92.1 14.6 L101.4 14.1 L110.7 14.0 L119.9 14.3 L128.9 15.0 L137.6 16.1 L145.9 17.6 L153.8 19.5 L161.2 21.7 L167.9 24.2 L173.9 27.0 L179.2 30.1 L183.5 33.3 L186.8 36.7 L189.1 40.1 L190.3 43.4 L190.6 46.6 L190.0 49.9 L188.5 53.4 L185.9 56.9 L182.2 60.5 L177.6 64.0 L172.0 67.4 L165.7 70.6 L158.7 73.6 L151.1 76.3 L143.0 78.7 L134.5 80.8 L125.7 82.6 L116.6 84.1 L107.2 85.3 L97.7 86.1 L88.2 86.5 L78.6 86.6 L69.1 86.2 L59.9 85.3 L51.0 84.0 L42.7 82.3 L34.9 80.1 L28.0 77.5 L21.8 74.7 L16.6 71.6 L12.4 68.2 L9.3 64.6 L7.1 60.9 L6.0 57.1 L5.8 53.1 L6.6 49.1 L8.4 45.0 L11.2 40.9 L14.9 36.9 L19.5 32.9 L25.0 29.1 L31.3 25.6 L38.4 22.2 L46.2 19.2 L54.7 16.5 L63.8 14.3 L73.2 12.4 L73.1 12.1 L63.7 13.9 L54.6 16.2 L46.1 18.7 L38.1 21.6 L30.9 24.7 L24.4 28.2 L18.7 31.9 L13.8 35.7 L9.8 39.8 L6.7 44.0 L4.6 48.4 L3.5 52.9 L3.5 57.4 L4.6 61.9 L6.8 66.3 L10.1 70.6 L14.5 74.5 L19.9 78.2 L26.2 81.5 L33.5 84.4 L41.5 86.8 L50.1 88.8 L59.3 90.3 L68.7 91.3 L78.4 92.0 L88.2 92.1 L98.1 91.9 L107.8 91.3 L117.4 90.2 L126.8 88.9 L135.9 87.2 L144.7 85.1 L153.1 82.7 L161.1 80.0 L168.6 76.9 L175.4 73.5 L181.5 69.8 L186.8 65.8 L191.2 61.4 L194.5 56.8 L196.6 51.9 L197.3 46.8 L196.7 41.7 L194.7 37.0 L191.5 32.6 L187.4 28.7 L182.3 25.1 L176.5 21.9 L169.9 19.1 L162.8 16.6 L155.1 14.5 L146.9 12.8 L138.3 11.4 L129.3 10.4 L120.1 9.8 L110.7 9.6 L101.2 9.8 L91.7 10.4 L82.3 11.4 L73.1 13.1 L64.3 15.2 L55.9 17.7 L48.1 20.6 L40.9 23.9 Z';
const penRing = `<svg class="pen-ring" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path d="${PEN_RING}"/></svg>`;
// The pen's tick, for everyday tools and the passing run summary.
const tick = '<svg class="tick" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M3 11 L8 16 L17 4"/></svg>';
const penUnder = (headline, mark) => escape(headline).replace(mark, `<span class="pen-under">${mark}<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 12 C 46 7, 112 15, 196 8"/><path d="M38 17 C 92 13, 140 16, 182 13"/></svg></span>`);

// The site is split into pages so no page turns into an endless scroll.
const SLUGS = ['overview', 'experience', 'portfolio', 'testimonials'];

// One language's pages. `cv` is that language's content, `T` its interface words.
function buildSite(lang) {
  const cv = lang === 'id' ? id : en;
  const T = UI[lang];
  // Indonesian pages sit one folder down, so their asset paths step back up. Page links stay relative,
  // so /id/overview links to /id/portfolio.
  const A = (src) => (src && !/^(https?:|\/)/.test(src) ? T.dir.replace(/[^/]+\//g, '../') + src : src);
  const period = T.period;
  const span = (roles) => `${period(roles.at(-1).period.split(' - ')[0])} - ${period(roles[0].period.split(' - ')[1])}`;
  // Company logo, or a monogram when the company has no usable logo.
  const logo = (src, name, width = 40) => (src
    ? `<img class="logo" src="${A(src)}" alt="" width="${width}" height="40" loading="lazy">`
    : `<span class="logo logo-mono" aria-hidden="true">${initials(name)}</span>`);
  const imgTag = (i, alt, cls = '') => `<img${cls ? ` class="${cls}"` : ''} src="${A(i.src)}" alt="${escape(alt)}" width="${i.width}" height="${i.height}" loading="lazy">`;

  // The frame label is the section heading, like a frame name on a board. Frames with their own
  // title (About, Case study) keep the label as a plain caption.
  const frame = (label, fid, body, cls = '', titled = false) => `
<section class="frame-wrap ${cls}" id="${fid}" aria-labelledby="${fid}-title">
  ${titled ? `<p class="frame-label">${escape(label)}</p>` : `<h2 class="frame-label" id="${fid}-title">${escape(label)}</h2>`}
  ${body}
</section>`;

  const { contact } = cv;
  const PAGES = SLUGS.map((slug) => ({ slug, label: T.pages[slug] }));
  // Contact is the footer of every page, so its link stays on the current page.
  const navLinks = (current) => PAGES.map((p) => `<a href="${p.slug}"${p.slug === current ? ' aria-current="page"' : ''}>${p.label}</a>`).join('') + `<a href="#contact">${T.contact}</a>`;

  // The language switch links to the same page in the other language; the script carries the #anchor along.
  const langHref = (to, slug) => (to === lang ? slug : to === 'en' ? `../${slug}` : `id/${slug}`);
  const langSwitch = (slug, cls) => `<div class="lang-switch ${cls}" role="group" aria-label="${T.language}">${['en', 'id'].map((l) => `<a href="${langHref(l, slug)}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}<span class="sr-only"> ${l === 'en' ? '(English)' : '(Bahasa Indonesia)'}</span></a>`).join('')}</div>`;

  // On phones the pages sit in a tab bar along the bottom edge, like an app: one line icon per page,
  // drawn with the same round stroke, and the current page underlined in pen as in the top bar.
  const TAB_ICONS = {
    overview: '<path d="M3.5 10.5 12 3.5l8.5 7V19a1.5 1.5 0 0 1-1.5 1.5h-4.5v-6h-5v6H5A1.5 1.5 0 0 1 3.5 19z"/>',
    experience: '<rect x="3" y="7" width="18" height="13.5" rx="2"/><path d="M8.5 7V5.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V7M3 12.5h18"/>',
    portfolio: '<path d="M3 6.5a2 2 0 0 1 2-2h4.2l2 2.2H19a2 2 0 0 1 2 2v9.8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    testimonials: '<path d="M4 5.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H10l-4.5 4v-4H6a2 2 0 0 1-2-2z"/><path d="M8.5 9.5h7M8.5 12.5h4.5"/>',
    contact: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  };
  const tabIcon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${TAB_ICONS[k]}</svg>`;
  const tabBar = (current) => `<nav class="tabbar" aria-label="${T.pagesNav}">${PAGES.map((p) => `<a href="${p.slug}"${p.slug === current ? ' aria-current="page"' : ''}>${tabIcon(p.slug)}<span>${p.label}</span></a>`).join('')}<a href="#contact">${tabIcon('contact')}<span>${T.contact}</span></a></nav>`;

  const figures = (m) => `<dl class="figures">
  ${m.map((x) => `<div><dt>${escape(x.label)}</dt><dd class="trend">${x.values.map(([q, v], i) => `<span class="q${i === x.values.length - 1 ? ' q-now' : ''}"><span class="q-label">${escape(q)}</span><span class="q-val">${escape(v)}${i === x.values.length - 1 ? penRing : ''}</span></span>`).join('<span class="q-step" aria-hidden="true">→</span>')}</dd></div>`).join('')}
</dl>`;

  const hero = frame(T.overview, 'about', `
  <div class="frame hero">
    <div class="hero-text">
      <h1 id="about-title">${penUnder(cv.headline, cv.headlineMark)}</h1>
      <p class="hero-byline"><span class="hero-name">${escape(cv.name)}</span><span class="hero-title">${escape(cv.title)}</span></p>
      <p class="hero-summary">${inline(cv.heroSummary)}</p>
      <div class="hero-actions">
        <a class="btn btn-ink" href="portfolio">${T.seeWork}</a>
        <a class="btn" href="#contact">${T.getInTouch} <span aria-hidden="true">↓</span></a>
      </div>
      <p class="print-only">${escape(contact.email)} · ${escape(contact.phone)} · linkedin.com/in/despisatria · Portfolio: despisatria.github.io</p>
    </div>
    <div class="hero-side">
      <figure class="pinned-photo">
        <img src="${A(cv.photo)}" alt="${T.portrait} ${escape(cv.name)}" width="480" height="480" fetchpriority="high">
      </figure>
      <p class="note note-avail">${penArrow('arrow-avail')}${escape(cv.availability)}</p>
    </div>
  </div>`, 'wrap-hero', true);

  const experience = frame(T.experience, 'experience', `
  <div class="frame">
    ${cv.experience.map((c) => `
    <article class="job">
      <div class="job-side">
        ${logo(c.logo, c.company, c.logoWidth)}
        <h3>${escape(c.company)}</h3>
        <p class="job-period">${escape(span(c.roles))}</p>
      </div>
      <div class="job-main">
        ${paragraphs(c.about, 'job-about')}
        ${c.roles.map((r) => `
        <div class="job-role">
          <h4>${escape(r.title)} <span class="muted">(${escape(r.type)}) · ${escape(period(r.period))}</span></h4>
          ${list(r.points)}
        </div>`).join('')}
      </div>
    </article>`).join('')}
  </div>`);

  const cs = cv.caseStudy;
  const caseStudy = frame(T.caseStudy, 'case-study', `
  <article class="frame case">
    <h2 id="case-study-title">${escape(cs.title)}</h2>
    <p class="meta">${escape(cs.meta)}</p>
    <div class="case-cols">
      <div>
        <h3>${T.problem}</h3>${paragraphs(cs.problem)}
        <h3>${T.goal}</h3>${paragraphs(cs.goal)}
      </div>
      <div>
        <h3>${T.did}</h3>${list(cs.actions)}
      </div>
      <div class="case-results">
        <h3>${T.results}</h3>
        ${figures(cs.metrics)}
        <p class="note note-inline">${escape(cs.metricsNote)}</p>
        ${list(cs.results)}
      </div>
    </div>
    <div class="case-next">
      <h3>${T.next}</h3>${paragraphs(cs.next)}
    </div>
  </article>`, 'wrap-case', true);

  // A suite's outcome as equal stat cells: the circled figure, what it measures, and one line of context.
  // The figure is shown first through CSS order; the markup keeps dt before dd as a dl requires.
  // A replaced figure ("was") stays visible, struck through in pen, and only its new value gets the circle;
  // the other figures stay plain ink so the pen keeps marking just the correction.
  const impact = (im) => `<div class="impact">
        <h4>${escape(im.title)}</h4>
        <dl class="impact-stats">${im.metrics.map((m) => `<div>
          <dt>${escape(m.label)}</dt>
          <dd class="impact-val">${m.was ? `<s class="impact-was"><span class="sr-only">${T.was}</span>${escape(m.was)}</s><span class="sr-only">${T.now}</span>` : ''}${m.was ? `<span class="pen-word">${escape(m.value)}${penRing}</span>` : `<span class="impact-num">${escape(m.value)}</span>`}</dd>
          <dd class="impact-detail">${escape(m.detail)}</dd>
        </div>`).join('')}</dl>
        <p class="small">${escape(im.note)}</p>
      </div>`;

  // The second case study builds on the first: the same standard, turned into skills anyone can run.
  // It reuses the case layout, swaps the quarterly figures for impact cells, and adds two redrawn visuals:
  // the skills as a flow (who may run each one) and an evidence image with dummy data.
  const sc = cv.skillsCase;
  const skillFlow = (f) => `<div class="case-visual">
        <h3>${escape(f.title)}</h3>
        <ol class="skill-flow">${f.steps.map((s) => `
          <li class="skill-step${s.source ? ' skill-src' : ''}">
            <span class="skill-name">${escape(s.title)}</span>
            <span class="skill-text">${escape(s.text)}</span>${s.who ? `
            <span class="skill-who${s.who === 'QA' ? ' skill-who-qa' : ''}">${s.who === 'QA' ? T.qaOnly : escape(s.who)}</span>` : ''}
          </li>`).join('')}
        </ol>
      </div>`;
  const evidenceCard = (e) => `<div class="case-visual">
        <h3>${escape(e.title)}</h3>
        <div class="ev-board">
          <figure class="ev" role="img" aria-label="${escape(`${T.evidenceFor} ${e.id}, ${e.name}: ${e.status}. ${T.expected}: ${e.expected} ${T.actual}: ${e.actual}`)}">
            <div class="ev-head" aria-hidden="true">
              <div><p class="ev-title">${escape(e.id)} · ${escape(e.name)}</p><p class="ev-meta">${escape(e.meta)}</p></div>
              <span class="ev-badge">${escape(e.status)}</span>
            </div>
            <div class="ev-panels" aria-hidden="true">${e.panels.map((p) => `
              <div class="ev-panel">
                <p class="ev-cap">${escape(p.caption)}</p>
                <div class="ev-screen">${p.rows.map(([k, v, mark]) => `<p class="ev-row${mark ? ' ev-mark' : ''}"><span>${escape(k)}</span><span>${escape(v)}</span>${mark ? `<b class="ev-num">${mark}</b>` : ''}</p>`).join('')}</div>
              </div>`).join('')}
            </div>
            <dl class="ev-foot" aria-hidden="true"><div><dt>${T.expected}</dt><dd>${escape(e.expected)}</dd></div><div><dt>${T.actual}</dt><dd>${escape(e.actual)}</dd></div></dl>
          </figure>
          <p class="note ev-note" aria-hidden="true">${escape(e.note)}</p>
        </div>
      </div>`;
  // Its caption row carries a scribbled note that ties it back to the first case study.
  const skillsCase = `
<section class="frame-wrap wrap-case" id="qa-skills" aria-labelledby="qa-skills-title">
  <div class="case-label-row">
    <p class="frame-label">${T.caseStudy}</p>
    <p class="note case-link" aria-hidden="true">${escape(sc.link)}</p>
  </div>
  <article class="frame case">
    <h2 id="qa-skills-title">${escape(sc.title)}</h2>
    <p class="meta">${escape(sc.meta)}</p>
    <div class="case-cols">
      <div>
        <h3>${T.problem}</h3>${paragraphs(sc.problem)}
        <h3>${T.goal}</h3>${paragraphs(sc.goal)}
      </div>
      <div>
        <h3>${T.did}</h3>${list(sc.actions)}
      </div>
      <div class="case-impact">
        <h3>${T.results}</h3>
        ${impact(sc.impact)}
        ${list(sc.results)}
      </div>
    </div>
    <div class="case-visuals">
      ${skillFlow(sc.flow)}
      ${evidenceCard(sc.evidence)}
    </div>
    <div class="case-next">
      <h3>${T.next}</h3>${paragraphs(sc.next)}
    </div>
  </article>
</section>`;

  // Recommendations stay in the language they were written in (English unless marked), so a note in the
  // other language says so for screen readers and translation tools.
  const noteLang = (r) => ((r.lang ?? 'en') === lang ? '' : ` lang="${r.lang ?? 'en'}"`);
  // A teammate's note sits next to the claim it backs up; the rest live on the testimonials page.
  // The quoted words must appear in the full recommendation (ellipses aside), or the build stops.
  const quoteNote = (q, cls) => {
    const r = cv.recommendations.find((x) => x.name === q.from);
    if (!r || !r.text.includes(q.text.replace(/^…|…$/g, ''))) throw new Error(`Quote from ${q.from} is not in their recommendation`);
    // The note uses the paper colour of the writer's group on the testimonials page.
    const group = cv.testimonialGroups.find((g) => g.members.some((m) => m.name === q.from));
    return `
        <figure class="sticky sticky-quote ${cls}${group ? ` paper-${group.paper}` : ''}">
          <blockquote${noteLang(r)}><p>${escape(q.text)}</p></blockquote>
          <figcaption>
            ${r.photo ? `<img src="${A(r.photo)}" alt="" width="40" height="40" loading="lazy">` : `<span class="avatar" aria-hidden="true">${initials(r.name)}</span>`}
            <span><strong>${escape(r.name)}</strong><br>${escape(r.role)}</span>
          </figcaption>
          <a class="quote-more" href="testimonials">${T.readAll}</a>
        </figure>`;
  };
  const featuredQuote = quoteNote(cv.featuredQuote, 'quote-case');

  // The workflow is drawn as a flow on the board: each step a card, arrows in the reviewer's pen.
  const hw = cv.howIWork;
  const howIWork = frame(hw.title, 'how-i-work', `
  <p class="section-note">${escape(hw.intro)}</p>
  <div class="flow-wrap">
    <div class="flow-head">
      <div class="flow-span">
        <p class="note note-flow"><svg class="flow-arrow" viewBox="0 0 100 64" aria-hidden="true"><path d="M97 8 C70 2, 46 8, 34 24 C26 35, 22 46, 20 60"/><path d="M10 47 L20 61 L30 49"/></svg>${escape(hw.note)}</p>      </div>
    </div>
    <ol class="flow">
      ${hw.steps.map((s, i) => `<li class="frame flow-step${i < 2 ? ' flow-early' : ''}"><span class="flow-num">${String(i + 1).padStart(2, '0')}</span><h3>${escape(s.title)}</h3><p>${escape(s.text)}</p>${s.skill ? `<a class="note flow-skill" href="portfolio#qa-skills">${escape(s.skill)}</a>` : '<span class="flow-skill-gap"></span>'}<p class="flow-out"><span>${T.output}</span> ${escape(s.output)}</p></li>`).join('')}
    </ol>
    <div class="flow-branch">
      <p class="note">${escape(hw.branch.note)}</p>
      <div class="frame flow-step flow-hotfix"><h3>${escape(hw.branch.title)}</h3><p>${escape(hw.branch.text)}</p></div>
    </div>
  </div>`);

  // The company suites cannot show code or screens, so their card shows the size of each suite instead.
  const suiteChart = (rows) => {
    const max = Math.max(...rows.map((r) => r.count));
    const total = rows.reduce((n, r) => n + r.count, 0);
    return `<div class="suite-chart">
        <p class="chart-total"><span class="pen-word">${total}+${penRing}</span> ${T.testCases}</p>
        <ul>${rows.map((r) => `<li><span class="suite-label">${escape(r.label)} <span class="muted">${escape(r.tool)}</span></span><span class="suite-bar" style="--share: ${r.count / max}"></span><span class="suite-num">${r.count}+</span></li>`).join('')}</ul>
      </div>`;
  };

  // The Slack message a suite posts after each run, redrawn with neutral values: the real one carries internal
  // branches and channels. It is one picture to assistive tech, described by its alt text.
  const runCard = (r) => `<div class="run-board">
        <div class="run-card" role="img" aria-label="${escape(r.alt)}">
          <p class="run-head">${tick} ${escape(r.title)}</p>
          <dl class="run-fields">${r.fields.map(([k, v]) => `<div><dt>${escape(k)}</dt><dd>${escape(v)}</dd></div>`).join('')}</dl>
          <p class="run-results">${r.results.map(([k, v]) => `<span>${escape(k)} <b>${escape(v)}</b></span>`).join('')}<span>Success rate <b>${escape(r.rate)}</b></span></p>
          <p class="run-buttons">${r.buttons.map((b, i) => `<span class="run-btn${i === 0 ? ' run-btn-go' : ''}">${escape(b)}</span>`).join('')}</p>
        </div>
        <p class="note run-note" aria-hidden="true">${escape(r.note)}</p>
      </div>`;

  // The picture on a pinned project print: a screenshot, the suite chart, or the Slack run summary.
  const preview = (p) => `<div class="teaser-visual">${p.preview ? `<img src="${A(p.preview.src)}" alt="${escape(p.preview.alt)}" width="740" height="400" loading="lazy">` : p.slack ? runCard(p.slack) : suiteChart(p.chart)}</div>`;

  const [app, appTests, suites, apiSuite] = cv.portfolio;
  const workTeaser = frame(T.recentWork, 'work', `
  <div class="teaser-grid">
    ${[app, appTests, suites].map((p) => `
    <article class="frame project-teaser pinned">
      ${preview(p)}
      <div class="teaser-body">
        <h3>${escape(p.title)}</h3>
        <p class="meta">${escape(p.meta)}</p>
        <p>${escape(p.teaser)}</p>
        <a class="teaser-link" href="portfolio#${p.id}">${T.seeDetails}</a>
      </div>
    </article>`).join('')}
  </div>`);

  // Each claim points at its evidence elsewhere on the site, written in the reviewer's pen.
  const whatIDo = frame(T.whatIDo, 'what-i-do', `
  <div class="frame">
    <dl class="do-list">
      ${cv.whatIDo.map((d) => `<div><dt>${escape(d.title)}</dt><dd>${escape(d.text)}</dd>${d.proof ? `<dd class="proof"><a href="${d.proof.url}"><span aria-hidden="true">↳</span> ${escape(d.proof.label)}</a></dd>` : ''}</div>`).join('')}
    </dl>
  </div>
  <div class="proof-notes">
    ${cv.proofQuotes.map((q) => `
    <div class="proof-note proof-${q.side}">
      ${quoteNote(q, '')}
      <p class="note proof-note-label">${escape(q.label)}</p>
    </div>`).join('')}
  </div>`);

  // Home keeps the case study short: the goal and the evidence, with the full story on the portfolio page.
  const caseTeaser = frame(T.caseStudy, 'case-study', `
  <article class="frame case case-teaser">
    <h2 id="case-study-title">${escape(cs.title)}</h2>
    <p class="meta">${escape(cs.meta)}</p>
    <div class="teaser-cols">
      <div>
        <h3>${T.goal}</h3>${paragraphs(cs.goal)}
        <p><a class="btn" href="portfolio#case-study">${T.readCase}</a></p>
        <p class="note case-teaser-next"><a href="portfolio#qa-skills">${escape(sc.teaser)}&nbsp;<span aria-hidden="true">→</span></a></p>
        ${featuredQuote}
      </div>
      <div>
        <h3>${T.results}</h3>
        ${figures(cs.metrics)}
        <p class="note note-inline">${escape(cs.metricsNote)}</p>
      </div>
    </div>
  </article>`, 'wrap-case', true);

  const project = (p, cls = '') => `
  <article class="frame project pinned has-visual ${cls}" id="${p.id}">
    ${preview(p)}
    <div class="project-body">
      <h3>${escape(p.title)}</h3>
      <p class="meta">${escape(p.meta)}</p>
      ${paragraphs(p.intro)}
      ${list(p.points ?? [])}
      ${p.impact ? impact(p.impact) : ''}
      ${p.notes.map((n) => `<p class="small">${inline(n)}</p>`).join('')}
      ${p.links.length ? `<p class="project-links">${p.links.map((l) => link(l.url, escape(l.label))).join('')}</p>` : ''}
    </div>
  </article>`;

  const work = frame(T.recentWork, 'work', `
  <div class="pair">
    ${project(app)}
    <div class="connector" aria-hidden="true"><span class="note">${T.testedBy}</span></div>
    ${project(appTests)}
  </div>
  <div class="pair">
    ${project(suites)}
    <div class="connector" aria-hidden="true"><span class="note">${T.upClose}</span></div>
    ${project(apiSuite)}
  </div>`);

  const ew = cv.earlierWork;
  const earlier = frame(ew.title, 'earlier', `
  <p class="section-note">${escape(ew.note)} ${T.selectSample}</p>
  <div class="earlier-grid">
  ${ew.projects.map((p) => `
    <article class="frame earlier pinned" id="${slugify(p.title)}">
      <div class="earlier-cover">${imgTag(p.cover, `${p.title} ${T.appScreens}`)}</div>
      <div class="earlier-body">
        <h3>${escape(p.title)} <span class="muted">${escape(p.year)}</span></h3>
        <p class="meta">${escape(p.context)} · ${escape(p.role)}</p>
        <p class="small">${escape(p.about)}</p>
        <p class="small">${escape(p.task)}</p>
        <p class="small"><strong>${T.platform}</strong> ${escape(p.platform)}. <strong>${T.tools}</strong> ${escape(p.tools)}.</p>
        ${p.samples.length ? `<ul class="samples">${p.samples.map((s) => `
          <li><a href="${A(s.full.src)}" data-viewer data-caption="${escape(`${p.title}: ${s.label}`)}">${imgTag(s.thumb, `${p.title}: ${s.label}`)}<span>${escape(s.label)}</span></a></li>`).join('')}
        </ul>` : ''}
      </div>
    </article>`).join('')}
    <article class="frame earlier earlier-text pinned" id="hiring-assessments">
      <div class="earlier-body">
        <h3>${escape(cv.assessments.title)} <span class="muted">${escape(cv.assessments.year)}</span></h3>
        <p class="meta">${escape(cv.assessments.meta)}</p>
        <ul class="small">${cv.assessments.points.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>
        <p class="project-links">${link(cv.archive.url, T.fullDocs)}</p>
      </div>
    </article>
  </div>
  <p class="archive"><strong>${escape(cv.archive.title)}.</strong> ${escape(cv.archive.text)} ${link(cv.archive.url, T.openArchive)}</p>`);

  // Skills on the board: what I know on sticky notes, tools on taped index cards, everyday tools ticked by the pen.
  const sk = cv.skills;
  const skills = frame(T.skills, 'skills', `
  <h3 class="skills-sub">${T.industry}</h3>
  <div class="know-notes">
    ${sk.knowledge.map((k) => `
    <div class="know-note">
      <h4>${escape(k.title)}</h4>
      <ul>${k.items.map((i) => `<li>${escape(i)}</li>`).join('')}</ul>
    </div>`).join('')}
  </div>
  <div class="skills-sub-row">
    <h3 class="skills-sub">${T.toolsTitle}</h3>
    <p class="note tick-legend">${tick} ${escape(sk.dailyNote)}</p>
  </div>
  <div class="tool-cards">
    ${sk.tools.map((t) => `
    <div class="tool-card">
      <h4>${escape(t.title)}</h4>
      <ul>${t.items.map((i) => sk.daily.includes(i)
        ? `<li class="daily">${tick}${escape(i)}<span class="sr-only">${T.daily}</span></li>`
        : `<li>${escape(i)}</li>`).join('')}</ul>
    </div>`).join('')}
  </div>`);

  const other = frame(T.more, 'more', `
  <div class="frame">
    ${cv.otherExperience.map((o) => `
    <article class="job">
      <div class="job-side">
        ${logo(o.logo, o.org)}
        <h3>${escape(o.org)}</h3>
        ${o.period ? `<p class="job-period">${escape(period(o.period))}</p>` : ''}
      </div>
      <div class="job-main">
        <h4>${escape(o.title)}</h4>
        ${paragraphs(o.about, 'job-about')}
        ${list(o.points)}
        ${o.projects ? `
        <details class="clients">
          <summary>${T.clients(o.projects.length)}</summary>
          <ul class="client-list">
            ${o.projects.map((p) => `<li><p class="client-head"><strong>${escape(p.name)}</strong><span class="client-period">${escape(period(p.period))}</span></p>${inline(p.text)}</li>`).join('')}
          </ul>
        </details>` : ''}
      </div>
    </article>`).join('')}
    ${cv.education.map((e) => `
    <article class="job">
      <div class="job-side">
        ${logo(e.logo, e.school)}
        <h3>${T.education}</h3>
        <p class="job-period">${escape(period(e.period))}</p>
      </div>
      <div class="job-main">
        <h4>${escape(e.school)}</h4>
        <p>${escape(e.degree)} · ${escape(e.detail)}</p>
      </div>
    </article>`).join('')}
  </div>`);

  // Notes are grouped by who wrote them, one paper colour per group, and the reviewer's marker picks out
  // one phrase in each. Every phrase must appear verbatim in its note, and every note must be in one group.
  // Group anchors come from the English labels, so a link like testimonials#from-non-tech-teams works in both languages.
  const byName = Object.fromEntries(cv.recommendations.map((r) => [r.name, r]));
  const grouped = cv.testimonialGroups.flatMap((g) => g.members.map((m) => m.name));
  for (const r of cv.recommendations) if (grouped.filter((n) => n === r.name).length !== 1) throw new Error(`${r.name} must be in exactly one testimonial group`);
  const groupId = (gi) => slugify(en.testimonialGroups[gi].label);
  const marked = (r, phrase) => {
    const html = paragraphs(r.text);
    if (!html.includes(escape(phrase))) throw new Error(`Highlight not found in ${r.name}'s note: ${phrase}`);
    return html.replace(escape(phrase), `<mark>${escape(phrase)}</mark>`);
  };
  const recommendations = `
<section class="frame-wrap" id="recommendations" aria-label="${T.testimonials}">
  <nav class="group-tabs" aria-label="${T.jumpGroup}">
    ${cv.testimonialGroups.map((g, gi) => `<a class="group-tab paper-${g.paper}" href="#${groupId(gi)}">${escape(g.label.replace(/^(from|dari) /, ''))} <span class="group-count">${g.members.length}</span></a>`).join('')}
  </nav>
  ${cv.testimonialGroups.map((g, gi) => `
  <h2 class="note group-label" id="${groupId(gi)}">${escape(g.label)} <span class="group-count">(${g.members.length})</span></h2>
  <div class="notes paper-${g.paper}" role="list" aria-labelledby="${groupId(gi)}">
  ${g.members.map(({ name, highlight }) => [byName[name], highlight]).map(([r, highlight]) => `
    <figure class="sticky" role="listitem">
      <blockquote class="clamp"${noteLang(r)}>${marked(r, highlight)}</blockquote>
      <button class="more" type="button" hidden>${T.readNote}</button>
      <figcaption>
        ${r.photo ? `<img src="${A(r.photo)}" alt="" width="40" height="40" loading="lazy">` : `<span class="avatar" aria-hidden="true">${initials(r.name)}</span>`}
        <span><strong>${escape(r.name)}</strong><br>${escape(r.role)}</span>
      </figcaption>
    </figure>`).join('')}
  </div>`).join('')}
</section>`;

  // Contact is the footer of every page: the dark edge of the board, so it is the last thing on each page.
  // The dots carry on in chalk, the reviewer circles the promise, and the base row repeats the logo and the pages.
  const out = (url, label) => `<a href="${url}" target="_blank" rel="noopener">${label} <span aria-hidden="true">↗</span></a>`;
  const contactFooter = (cvControl, current) => `
<footer class="foot" id="contact" aria-labelledby="contact-title">
  <div class="foot-inner">
    <div class="foot-main">
      <h2 class="foot-title" id="contact-title">${escape(cv.contactTitle).replace(cv.contactCircle, `<span class="pen-word">${cv.contactCircle}${penRing}</span>`)}</h2>
      <p class="note foot-aside">${escape(cv.contactAside)}</p>
    </div>
    <div class="foot-side">
      <p>${escape(cv.contactNote)}</p>
      <p class="foot-direct">
        <a class="foot-email" href="mailto:${contact.email}">${escape(contact.email)} <span aria-hidden="true">↗</span></a>
        <span class="foot-sep" aria-hidden="true">|</span>
        <a class="foot-email" href="${contact.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp ${escape(contact.phone)}">${escape(contact.phone)} <span aria-hidden="true">↗</span></a>
      </p>
      <p class="foot-links">${out(contact.linkedin, 'LinkedIn')}${out(contact.github, 'GitHub')}${out(contact.instagram, 'Instagram')}</p>
      ${cvControl}
    </div>
  </div>
  <div class="foot-base">
    <a class="foot-brand" href="overview">${brandMark(MONOGRAM, 'foot-mark')}<span>${escape(cv.name)}</span></a>
    <nav class="foot-nav" aria-label="${T.footerNav}">${PAGES.map((p) => `<a href="${p.slug}"${p.slug === current ? ' aria-current="page"' : ''}>${p.label}</a>`).join('')}</nav>
    <span class="foot-meta">${escape(cv.location)} · © ${new Date().getFullYear()}</span>
    <a class="foot-top" href="#main">${T.backToTop} <span aria-hidden="true">↑</span></a>
  </div>
</footer>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: cv.name,
    jobTitle: cv.title,
    url: SITE_URL,
    image: SITE_URL + cv.photo,
    email: `mailto:${contact.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Bandung', addressRegion: 'West Java', addressCountry: 'ID' },
    sameAs: [contact.linkedin, contact.github],
  };

  // Printed CV header: the resume page has no hero, so print adds name, summary, and contact.
  const printHeader = `
<div class="print-only print-header">
  <p class="print-name">${escape(cv.name)}</p>
  <p class="hero-role">${escape(cv.title)}</p>
  ${cv.summary.map((p) => `<p>${inline(p)}</p>`).join('')}
  <p><strong>${escape(contact.email)} · ${escape(contact.phone)} · linkedin.com/in/despisatria · Portfolio: despisatria.github.io</strong></p>
</div>`;

  const viewerDialog = `
<dialog class="viewer" aria-label="${T.sample}">
  <form method="dialog"><button class="btn" type="submit">${T.close}</button></form>
  <img src="" alt="" width="1600" height="720">
  <p class="viewer-caption"></p>
</dialog>`;

  const script = `
<script>
  // Samples open in a dialog; without JavaScript the links open the full image instead.
  const viewer = document.querySelector('.viewer');
  if (viewer) {
    document.querySelectorAll('[data-viewer]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      const img = viewer.querySelector('img');
      img.src = a.href; img.alt = a.querySelector('img').alt;
      viewer.querySelector('.viewer-caption').textContent = a.dataset.caption;
      viewer.showModal();
    }));
    viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
  }
  // Switching language keeps the reader at the same section: the other page has the same anchors.
  document.querySelectorAll('.lang-switch a:not([aria-current])').forEach((a) => a.addEventListener('click', () => {
    if (location.hash) a.hash = location.hash;
  }));
  // Printing the experience page by hand still gives a plain CV, with the client list expanded.
  window.addEventListener('beforeprint', () => document.querySelectorAll('details.clients').forEach((d) => { d.open = true; }));
  const menu = document.querySelector('.bar-menu');
  menu.addEventListener('click', (e) => { if (e.target.closest('a, button')) menu.open = false; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
  // Testimonial tabs stick under the bar: keep their offset in step with the bar's real height, show a rule
  // once they are stuck, and mark the group being read.
  const tabs = document.querySelector('.group-tabs');
  if (tabs) {
    const root = document.documentElement;
    const bar = document.querySelector('.bar');
    const measure = () => {
      root.style.setProperty('--bar-h', bar.offsetHeight + 'px');
      root.style.setProperty('--tabs-h', tabs.offsetHeight + 'px');
    };
    measure();
    new ResizeObserver(measure).observe(bar);
    new ResizeObserver(measure).observe(tabs);
    const links = [...tabs.querySelectorAll('a')];
    const update = () => {
      tabs.classList.toggle('is-stuck', tabs.getBoundingClientRect().top <= bar.offsetHeight + 1);
      const line = bar.offsetHeight + tabs.offsetHeight + 40;
      let current = null;
      for (const a of links) if (document.querySelector(a.hash).getBoundingClientRect().top <= line) current = a;
      // At the bottom of the page the last groups cannot scroll up to the line, so take the last one in view.
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
        for (const a of links) if (document.querySelector(a.hash).getBoundingClientRect().top < innerHeight) current = a;
      }
      for (const a of links) a.toggleAttribute('aria-current', a === current);
      // On phones the strip scrolls sideways: bring the current tab into view.
      if (current && current.hash !== tabs.dataset.current && tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: current.offsetLeft - 16, behavior: 'smooth' });
      tabs.dataset.current = current ? current.hash : '';
    };
    addEventListener('scroll', update, { passive: true });
    update();
  }
  // A clamped note always shows its marked phrase: if the mark falls below the cut, the cut moves down to it.
  const fitClamp = (text) => {
    text.style.webkitLineClamp = text.style.lineClamp = '';
    const mark = text.querySelector('mark');
    if (!mark || !text.classList.contains('clamp')) return;
    const box = text.getBoundingClientRect();
    const end = mark.getClientRects()[mark.getClientRects().length - 1].bottom;
    if (end <= box.bottom) return;
    const lines = Math.ceil((end - box.top) / parseFloat(getComputedStyle(text).lineHeight));
    text.style.webkitLineClamp = text.style.lineClamp = String(lines);
  };
  const clamped = [...document.querySelectorAll('.notes .clamp')];
  clamped.forEach(fitClamp);
  addEventListener('resize', () => clamped.forEach(fitClamp));
  // Web fonts change where lines break, so fit again once they have loaded.
  document.fonts.ready.then(() => clamped.forEach(fitClamp));
  for (const note of document.querySelectorAll('.notes .sticky')) {
    const text = note.querySelector('.clamp');
    const button = note.querySelector('.more');
    if (text.scrollHeight <= text.clientHeight + 4) { text.classList.remove('clamp'); continue; }
    button.hidden = false;
    button.addEventListener('click', () => {
      const open = text.classList.toggle('clamp') === false;
      button.textContent = open ? ${JSON.stringify(T.showLess)} : ${JSON.stringify(T.readNote)};
    });
  }
</script>`;

  // Shared head tags, also used by the redirects so link previews of the bare domain still show the card.
  // Each page names its other-language version (hreflang), with English as the default.
  const NAME = escape(cv.name);
  const meta = (slug, title, description) => `
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="color-scheme" content="light">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="keywords" content="software quality assurance, QA engineer, test automation, Playwright, Maestro, API testing, performance testing, Postman, JMeter, QA lead, Indonesia">
  <link rel="canonical" href="${SITE_URL}${T.dir}${slug}">
  <link rel="alternate" hreflang="en" href="${SITE_URL}${slug}">
  <link rel="alternate" hreflang="id" href="${SITE_URL}id/${slug}">
  <link rel="alternate" hreflang="x-default" href="${SITE_URL}${slug}">
  <meta property="og:type" content="profile">
  <meta property="og:locale" content="${T.locale}">
  <meta property="og:locale:alternate" content="${UI[T.other].locale}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${SITE_URL}assets/img/og-card.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escape(cv.headline)} ${NAME}, ${escape(cv.title)}.">
  <meta property="og:url" content="${SITE_URL}${T.dir}${slug}">
  <meta name="twitter:card" content="summary_large_image">`;

  function page({ slug, heading, lede, body, extra = '' }) {
    // Download CV fetches the PDF from Google Drive.
    const cvLink = (cls) => `<a class="btn ${cls}" href="${escape(cv.cvUrl)}" target="_blank" rel="noopener">${T.downloadCv} <span aria-hidden="true">↓</span></a>`;
    return `<!DOCTYPE html>
<html lang="${T.htmlLang}">
<head>${meta(slug, T.titles[slug](NAME), T.descriptions[slug])}
  <!-- Opt in to page transitions before any external stylesheet, so a slow font file cannot make the new page miss it. -->
  <style>@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }</style>
  <link href="${A('assets/img/favicon.png')}" rel="icon">
  <link href="${A('assets/img/apple-touch-icon.png')}" rel="apple-touch-icon">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Plus+Jakarta+Sans:ital,wght@0,400;0,600;0,800;1,400&display=swap" rel="stylesheet">
  <link href="${A('assets/css/site.css')}" rel="stylesheet">
  ${slug === 'overview' ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}
</head>
<body>
<!-- Generated from content/resume.json${lang === 'id' ? ' and content/resume.id.json' : ''} by scripts/build.mjs. Edit the content files, not this one. -->
<a class="skip" href="#main">${T.skip}</a>
<header class="bar">
  <a class="bar-name" href="overview">${brandMark(MONOGRAM)}<span class="bar-id"><strong>${escape(cv.name)}</strong><span class="bar-role">${escape(cv.title)}</span></span></a>
  <nav class="bar-nav" aria-label="${T.pagesNav}">${navLinks(slug)}</nav>
  <details class="bar-menu">
    <summary>${T.menu}</summary>
    <nav aria-label="${T.pagesMenu}">${navLinks(slug)}${cvLink('menu-print')}</nav>
  </details>
  ${langSwitch(slug, 'lang-bar')}
  ${cvLink('bar-print')}
</header>
${tabBar(slug)}
<main id="main" class="board">
${heading ? `<h1 class="page-title"><mark>${escape(heading)}</mark></h1>` : ''}
${lede ? `<p class="page-lede">${inline(lede)}</p>` : ''}
${body}
</main>
${contactFooter(`<a class="foot-cv" href="${escape(cv.cvUrl)}" target="_blank" rel="noopener">${T.downloadCv} <span aria-hidden="true">↓</span></a>`, slug)}
${extra}
${script}
</body>
</html>
`;
  }

  const pages = [
    { slug: 'overview', body: `${hero}\n${howIWork}\n${caseTeaser}\n${workTeaser}\n${whatIDo}` },
    { slug: 'experience', heading: T.experienceHeading, lede: cv.experienceNote, body: `${printHeader}\n${experience}\n${other}\n${skills}` },
    { slug: 'portfolio', heading: T.pages.portfolio, lede: cv.portfolioNote, body: `${caseStudy}\n${skillsCase}\n${work}\n${earlier}`, extra: viewerDialog },
    { slug: 'testimonials', heading: T.pages.testimonials, lede: cv.testimonialsNote, body: recommendations },
  ];

  if (T.dir) mkdirSync(`${root}${T.dir}`, { recursive: true });
  for (const p of pages) writeFileSync(`${root}${T.dir}${p.slug}.html`, page(p));

  // The folder root (/ or /id/) sends visitors to its overview, keeping any #anchor. Without JavaScript the meta refresh does it.
  const home = 'overview';
  writeFileSync(`${root}${T.dir}index.html`, `<!DOCTYPE html>
<html lang="${T.htmlLang}">
<head>${meta(home, T.titles[home](NAME), T.descriptions[home])}
  <meta http-equiv="refresh" content="0; url=${home}">
  <script>location.replace('${home}' + location.search + location.hash);</script>
</head>
<body>
<!-- Generated by scripts/build.mjs. -->
<p><a href="${home}">${T.continueTo(NAME)}</a></p>
</body>
</html>
`);
  return pages.map((p) => `${T.dir}${p.slug}.html`).concat(`${T.dir}index.html`);
}

const built = ['en', 'id'].flatMap(buildSite);

// The link-preview card (og:image) is drawn from the same headline, logo, and pen as the site. Render
// scripts/og-card.html at 1200x630 and save it as assets/img/og-card.png whenever these change.
writeFileSync(`${root}scripts/og-card.html`, `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Link preview card</title>
  <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Plus+Jakarta+Sans:wght@600;800&display=swap" rel="stylesheet">
  <link href="../assets/css/site.css" rel="stylesheet">
  <style>
    html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
    .og { position: relative; box-sizing: border-box; width: 1200px; height: 630px; padding: 44px; }
    .og-frame { position: relative; height: 100%; box-sizing: border-box; padding: 52px 56px; background: var(--paper); border: 1px solid var(--line); border-radius: 6px; display: grid; grid-template-columns: 1fr 300px; gap: 48px; align-items: center; }
    .og-brand { position: absolute; top: 36px; left: 52px; display: flex; align-items: center; gap: 12px; font: 800 20px var(--body); }
    .og-brand .bar-mark { width: 60px; height: 60px; margin: 0; }
    .og h1 { margin: 56px 0 0; font: 800 66px/1.06 var(--body); letter-spacing: -0.03em; }
    .og-by { margin: 26px 0 0; font: 600 21px var(--body); white-space: nowrap; color: var(--muted); }
    .og-by strong { color: var(--ink); font-weight: 800; }
    .og .pinned-photo { margin: 0; width: 280px; }
    .og-note { position: absolute; right: 64px; bottom: 34px; margin: 0; font-size: 30px; }
    .og-url { position: absolute; left: 56px; bottom: 40px; margin: 0; font: 600 20px var(--body); color: var(--muted); }
  </style>
</head>
<body>
<!-- Generated by scripts/build.mjs. -->
<div class="og">
  <div class="og-frame">
    <div>
      <p class="og-brand">${brandMark(MONOGRAM)}</p>
      <h1>${penUnder(en.headline, en.headlineMark)}</h1>
      <p class="og-by"><strong>${escape(en.name)}</strong> · ${escape(en.title)}</p>
    </div>
    <figure class="pinned-photo"><img src="../${en.photo}" alt="" width="480" height="480"></figure>
    <p class="og-url">despisatria.github.io</p>
    <p class="note og-note">${escape(en.availability)}</p>
  </div>
</div>
</body>
</html>
`);

console.log(`built ${built.join(', ')}`);
