const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const UPLOADS_DIR = path.join(__dirname, '..', 'public', 'uploads');
const WP_EXPORT_DIR = process.env.WP_EXPORT_DIR || path.join(DATA_DIR, 'legacy-export');
const WP_UPLOADS_DIR = process.env.WP_UPLOADS_DIR || UPLOADS_DIR;

function normalizeUrl(str) {
  if (typeof str !== 'string') return str;
  let out = str;
  // Normalize upload URLs
  out = out.replace(/https?:\/\/localhost\/my-web\/wp-content\/uploads\//gi, '/uploads/');
  // Normalize page links
  const routeMap = [
    [/https?:\/\/localhost\/my-web\/index\.php\/services\/civil-construction\/?/gi, '/services/civil-construction'],
    [/https?:\/\/localhost\/my-web\/services\/civil-construction\/?/gi, '/services/civil-construction'],
    [/https?:\/\/localhost\/my-web\/index\.php\/services\/total-hvac-solution\/?/gi, '/services/total-hvac-solution'],
    [/https?:\/\/localhost\/my-web\/services\/total-hvac-solution\/?/gi, '/services/total-hvac-solution'],
    [/https?:\/\/localhost\/my-web\/index\.php\/services\/sandwich-panel-installation\/?/gi, '/services/sandwich-panel-installation'],
    [/https?:\/\/localhost\/my-web\/services\/sandwich-panel-installation\/?/gi, '/services/sandwich-panel-installation'],
    [/https?:\/\/localhost\/my-web\/index\.php\/services\/thai-aluminum-glass-works\/?/gi, '/services/thai-aluminum-glass-works'],
    [/https?:\/\/localhost\/my-web\/services\/thai-aluminum-glass-works\/?/gi, '/services/thai-aluminum-glass-works'],
    [/https?:\/\/localhost\/my-web\/index\.php\/about-us\/?/gi, '/about-us'],
    [/https?:\/\/localhost\/my-web\/about-us\/?/gi, '/about-us'],
    [/https?:\/\/localhost\/my-web\/index\.php\/projects\/?/gi, '/projects'],
    [/https?:\/\/localhost\/my-web\/projects\/?/gi, '/projects'],
    [/https?:\/\/localhost\/my-web\/index\.php\/gallery\/?/gi, '/gallery'],
    [/https?:\/\/localhost\/my-web\/gallery\/?/gi, '/gallery'],
    [/https?:\/\/localhost\/my-web\/index\.php\/services\/?/gi, '/services'],
    [/https?:\/\/localhost\/my-web\/services\/?/gi, '/services'],
    [/https?:\/\/localhost\/my-web\/index\.php\/contact-us\/?/gi, '/contact-us'],
    [/https?:\/\/localhost\/my-web\/contact-us\/?/gi, '/contact-us'],
    [/https?:\/\/localhost\/my-web\/?/gi, '/'],
  ];
  for (const [regex, replacement] of routeMap) {
    out = out.replace(regex, replacement);
  }
  return out;
}

function normalizeObject(obj) {
  if (typeof obj === 'string') return normalizeUrl(obj);
  if (Array.isArray(obj)) return obj.map(normalizeObject);
  if (obj && typeof obj === 'object') {
    const res = {};
    for (const [k, v] of Object.entries(obj)) {
      res[k] = normalizeObject(v);
    }
    return res;
  }
  return obj;
}

function copyUploadsRecursive(srcDir, relPath = '', mediaCatalog = []) {
  if (!fs.existsSync(srcDir)) return mediaCatalog;
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    const rel = relPath ? `${relPath}/${entry.name}` : entry.name;
    const fullSrc = path.join(srcDir, entry.name);
    if (entry.isDirectory()) {
      if (['elementor', 'essential-addons-elementor', 'forminator'].includes(entry.name)) continue;
      copyUploadsRecursive(fullSrc, rel, mediaCatalog);
    } else if (/\.(jpe?g|png|webp|svg|gif)$/i.test(entry.name)) {
      const destUpload = path.join(UPLOADS_DIR, rel);
      fs.mkdirSync(path.dirname(destUpload), { recursive: true });
      if (path.resolve(fullSrc) !== path.resolve(destUpload)) {
        fs.copyFileSync(fullSrc, destUpload);
      }
      const stat = fs.statSync(fullSrc);
      mediaCatalog.push({
        id: 'media_' + Buffer.from(rel).toString('hex').slice(0, 10),
        name: entry.name,
        url: `/uploads/${rel}`,
        size: stat.size,
        folder: relPath || 'root',
        uploadedAt: new Date().toISOString(),
      });
    }
  }
  return mediaCatalog;
}

const HOME_WIDGET_SCHEMAS = {
  sec_hero_widget: {
    title: '1. Hero Section',
    fields: [
      { key: 'badge_text', label: 'Top Badge Text', type: 'text', group: 'Text & Headings' },
      { key: 'heading_line1', label: 'Heading Line 1', type: 'text', group: 'Text & Headings' },
      { key: 'heading_highlight', label: 'Heading Line 2 (Highlighted)', type: 'text', group: 'Text & Headings' },
      { key: 'heading_color', label: 'Main Heading Color', type: 'color', group: 'Colors' },
      { key: 'description', label: 'Hero Description', type: 'textarea', group: 'Text & Headings' },
      { key: 'hero_image', label: 'Hero Showcase Image', type: 'image', group: 'Images' },
      { key: 'primary_btn_text', label: 'Primary Button Text', type: 'text', group: 'Buttons & Colors' },
      { key: 'primary_btn_url', label: 'Primary Button Link', type: 'url', group: 'Buttons & Colors' },
      { key: 'primary_btn_bg', label: 'Primary Button Background Color', type: 'color', group: 'Buttons & Colors' },
      { key: 'primary_btn_text_color', label: 'Primary Button Text Color', type: 'color', group: 'Buttons & Colors' },
      { key: 'secondary_btn_text', label: 'Secondary Button Text', type: 'text', group: 'Buttons & Colors' },
      { key: 'secondary_btn_url', label: 'Secondary Button Link', type: 'url', group: 'Buttons & Colors' },
      { key: 'secondary_btn_bg', label: 'Secondary Button Background Color', type: 'color', group: 'Buttons & Colors' },
      { key: 'secondary_btn_text_color', label: 'Secondary Button Text Color', type: 'color', group: 'Buttons & Colors' },
      { key: 'rating_title', label: 'Floating Card Rating Title', type: 'text', group: 'Metrics & Badges' },
      { key: 'rating_desc', label: 'Floating Card Text', type: 'textarea', group: 'Metrics & Badges' },
      { key: 'metric1_val', label: 'Metric 1 Value', type: 'text', group: 'Metrics & Badges' },
      { key: 'metric1_lbl', label: 'Metric 1 Label', type: 'text', group: 'Metrics & Badges' },
      { key: 'metric2_val', label: 'Metric 2 Value', type: 'text', group: 'Metrics & Badges' },
      { key: 'metric2_lbl', label: 'Metric 2 Label', type: 'text', group: 'Metrics & Badges' },
      { key: 'metric3_val', label: 'Metric 3 Value', type: 'text', group: 'Metrics & Badges' },
      { key: 'metric3_lbl', label: 'Metric 3 Label', type: 'text', group: 'Metrics & Badges' },
    ],
  },
  sec_pillars_widget: {
    title: '2. The Four Pillars Grid',
    fields: [
      { key: 'section_badge', label: 'Section Badge', type: 'text', group: 'Section Header' },
      { key: 'section_title', label: 'Section Title', type: 'text', group: 'Section Header' },
      { key: 'section_subtitle', label: 'Section Subtitle', type: 'textarea', group: 'Section Header' },
      ...[1, 2, 3, 4].flatMap(i => [
        { key: `p${i}_title`, label: `Pillar ${i} Title`, type: 'text', group: `Pillar Card ${i}` },
        { key: `p${i}_desc`, label: `Pillar ${i} Description`, type: 'textarea', group: `Pillar Card ${i}` },
        { key: `p${i}_image`, label: `Pillar ${i} Image`, type: 'image', group: `Pillar Card ${i}` },
        { key: `p${i}_division`, label: `Pillar ${i} Division Badge`, type: 'text', group: `Pillar Card ${i}` },
        { key: `p${i}_sublabel`, label: `Pillar ${i} Sub-Label`, type: 'text', group: `Pillar Card ${i}` },
        { key: `p${i}_c1`, label: `Pillar ${i} Bullet 1`, type: 'text', group: `Pillar Card ${i}` },
        { key: `p${i}_c2`, label: `Pillar ${i} Bullet 2`, type: 'text', group: `Pillar Card ${i}` },
        { key: `p${i}_c3`, label: `Pillar ${i} Bullet 3`, type: 'text', group: `Pillar Card ${i}` },
        { key: `p${i}_c4`, label: `Pillar ${i} Bullet 4`, type: 'text', group: `Pillar Card ${i}` },
        { key: `p${i}_btn_text`, label: `Pillar ${i} Primary Button Text`, type: 'text', group: `Pillar Card ${i}` },
        { key: `p${i}_btn_url`, label: `Pillar ${i} Primary Button Link`, type: 'url', group: `Pillar Card ${i}` },
        { key: `p${i}_btn_color`, label: `Pillar ${i} Primary Button Color`, type: 'color', group: `Pillar Card ${i}` },
        { key: `p${i}_wa_text`, label: `Pillar ${i} Secondary Button Text`, type: 'text', group: `Pillar Card ${i}` },
        { key: `p${i}_wa_url`, label: `Pillar ${i} Secondary Button Link`, type: 'url', group: `Pillar Card ${i}` },
      ]),
    ],
  },
  sec_delivery_widget: {
    title: '3. 4-Phase Delivery Lifecycle',
    fields: [
      { key: 'section_badge', label: 'Section Badge', type: 'text', group: 'Section Header' },
      { key: 'section_title', label: 'Section Title', type: 'text', group: 'Section Header' },
      { key: 'section_subtitle', label: 'Section Subtitle', type: 'textarea', group: 'Section Header' },
      ...[1, 2, 3, 4].flatMap(i => [
        { key: `s${i}_title`, label: `Phase 0${i} Title`, type: 'text', group: `Phase 0${i}` },
        { key: `s${i}_desc`, label: `Phase 0${i} Description`, type: 'textarea', group: `Phase 0${i}` },
        { key: `s${i}_pill`, label: `Phase 0${i} Deliverable Tag`, type: 'text', group: `Phase 0${i}` },
        { key: `s${i}_meta`, label: `Phase 0${i} Turnaround Note`, type: 'text', group: `Phase 0${i}` },
        { key: `s${i}_color`, label: `Phase 0${i} Badge Color`, type: 'color', group: `Phase 0${i}` },
      ]),
    ],
  },
  sec_projects_widget: {
    title: '4. Featured Projects Showcase',
    fields: [
      { key: 'section_badge', label: 'Section Badge', type: 'text', group: 'Section Header' },
      { key: 'section_title', label: 'Section Title', type: 'text', group: 'Section Header' },
      { key: 'section_subtitle', label: 'Section Subtitle', type: 'textarea', group: 'Section Header' },
      { key: 'all_btn_text', label: 'Header Button Text', type: 'text', group: 'Buttons & Colors' },
      { key: 'all_btn_url', label: 'Header Button Link', type: 'url', group: 'Buttons & Colors' },
      { key: 'all_btn_bg', label: 'Header Button Background Color', type: 'color', group: 'Buttons & Colors' },
      { key: 'all_btn_color', label: 'Header Button Text Color', type: 'color', group: 'Buttons & Colors' },
      { key: 'card_link_text', label: 'Card Action Link Text', type: 'text', group: 'Buttons & Colors' },
      { key: 'card_link_url', label: 'Card Action Link URL', type: 'url', group: 'Buttons & Colors' },
      { key: 'card_link_color', label: 'Card Action Link Color', type: 'color', group: 'Buttons & Colors' },
      ...[1, 2, 3].flatMap(i => [
        { key: `pr${i}_title`, label: `Project ${i} Title`, type: 'text', group: `Project Card ${i}` },
        { key: `pr${i}_desc`, label: `Project ${i} Description`, type: 'textarea', group: `Project Card ${i}` },
        { key: `pr${i}_image`, label: `Project ${i} Image`, type: 'image', group: `Project Card ${i}` },
        { key: `pr${i}_cat`, label: `Project ${i} Category Badge`, type: 'text', group: `Project Card ${i}` },
        { key: `pr${i}_badge_bg`, label: `Project ${i} Badge Color`, type: 'color', group: `Project Card ${i}` },
        { key: `pr${i}_loc`, label: `Project ${i} Location`, type: 'text', group: `Project Card ${i}` },
        { key: `pr${i}_t1`, label: `Project ${i} Tag 1`, type: 'text', group: `Project Card ${i}` },
        { key: `pr${i}_t2`, label: `Project ${i} Tag 2`, type: 'text', group: `Project Card ${i}` },
        { key: `pr${i}_t3`, label: `Project ${i} Tag 3`, type: 'text', group: `Project Card ${i}` },
      ]),
    ],
  },
  sec_industries_widget: {
    title: '5. Sectors We Serve',
    fields: [
      { key: 'section_badge', label: 'Section Badge', type: 'text', group: 'Section Header' },
      { key: 'section_title', label: 'Section Title', type: 'text', group: 'Section Header' },
      { key: 'section_subtitle', label: 'Section Subtitle', type: 'textarea', group: 'Section Header' },
      { key: 'bg_color', label: 'Panel Background Color', type: 'color', group: 'Colors' },
      { key: 'accent_color', label: 'Accent & Icon Color', type: 'color', group: 'Colors' },
      ...[1, 2, 3, 4, 5, 6].flatMap(i => [
        { key: `ind${i}_title`, label: `Sector ${i} Title`, type: 'text', group: `Industry Sectors` },
        { key: `ind${i}_desc`, label: `Sector ${i} Description`, type: 'textarea', group: `Industry Sectors` },
      ]),
    ],
  },
  sec_reviews_widget: {
    title: '6. Client Voices (3D Testimonials)',
    fields: [
      { key: 'section_badge', label: 'Section Badge', type: 'text', group: 'Section Header' },
      { key: 'section_title', label: 'Section Title', type: 'text', group: 'Section Header' },
      { key: 'section_subtitle', label: 'Section Subtitle', type: 'textarea', group: 'Section Header' },
      { key: 'btn_color', label: 'Slider Button & Accent Color', type: 'color', group: 'Colors' },
      ...[1, 2, 3, 4, 5].flatMap(i => [
        { key: `rv${i}_name`, label: `Client ${i} Name`, type: 'text', group: `Review ${i}` },
        { key: `rv${i}_role`, label: `Client ${i} Role`, type: 'text', group: `Review ${i}` },
        { key: `rv${i}_headline`, label: `Client ${i} Headline`, type: 'text', group: `Review ${i}` },
        { key: `rv${i}_quote`, label: `Client ${i} Quote`, type: 'textarea', group: `Review ${i}` },
        { key: `rv${i}_avatar`, label: `Client ${i} Avatar Photo`, type: 'image', group: `Review ${i}` },
      ]),
    ],
  },
  sec_estimator_widget: {
    title: '7. Interactive Project Scope Estimator',
    fields: [
      { key: 'section_badge', label: 'Section Badge', type: 'text', group: 'Section Header' },
      { key: 'section_title', label: 'Section Title', type: 'text', group: 'Section Header' },
      { key: 'section_subtitle', label: 'Section Subtitle', type: 'textarea', group: 'Section Header' },
      { key: 'd1_text', label: 'Discipline 1 Option', type: 'text', group: 'Options' },
      { key: 'd2_text', label: 'Discipline 2 Option', type: 'text', group: 'Options' },
      { key: 'd3_text', label: 'Discipline 3 Option', type: 'text', group: 'Options' },
      { key: 'd4_text', label: 'Discipline 4 Option', type: 'text', group: 'Options' },
      { key: 's1_text', label: 'Sector 1 Option', type: 'text', group: 'Options' },
      { key: 's2_text', label: 'Sector 2 Option', type: 'text', group: 'Options' },
      { key: 's3_text', label: 'Sector 3 Option', type: 'text', group: 'Options' },
      { key: 's4_text', label: 'Sector 4 Option', type: 'text', group: 'Options' },
      { key: 'btn_text', label: 'Submit Button Text', type: 'text', group: 'Buttons & Colors' },
      { key: 'whatsapp_phone', label: 'WhatsApp Phone Number', type: 'text', group: 'Buttons & Colors' },
      { key: 'btn_color', label: 'Submit Button Background Color', type: 'color', group: 'Buttons & Colors' },
      { key: 'btn_text_color', label: 'Submit Button Text Color', type: 'color', group: 'Buttons & Colors' },
    ],
  },
  sec_faq_widget: {
    title: '8. Frequently Asked Questions',
    fields: [
      { key: 'section_badge', label: 'Section Badge', type: 'text', group: 'Section Header' },
      { key: 'section_title', label: 'Section Title', type: 'text', group: 'Section Header' },
      { key: 'section_subtitle', label: 'Section Subtitle', type: 'textarea', group: 'Section Header' },
      { key: 'card_title', label: 'Support Card Title', type: 'text', group: 'Support Card' },
      { key: 'card_desc', label: 'Support Card Description', type: 'textarea', group: 'Support Card' },
      { key: 'btn_text', label: 'Support Button Text', type: 'text', group: 'Support Card' },
      { key: 'btn_url', label: 'Support Button Link', type: 'url', group: 'Support Card' },
      { key: 'btn_bg', label: 'Support Button Background Color', type: 'color', group: 'Support Card' },
      { key: 'btn_color', label: 'Support Button Text Color', type: 'color', group: 'Support Card' },
      ...[1, 2, 3, 4].flatMap(i => [
        { key: `q${i}`, label: `FAQ Question ${i}`, type: 'text', group: 'FAQ Items' },
        { key: `a${i}`, label: `FAQ Answer ${i}`, type: 'textarea', group: 'FAQ Items' },
      ]),
    ],
  },
  sec_cta_banner_widget: {
    title: '9. Direct Engineering Hotline CTA Banner',
    fields: [
      { key: 'badge', label: 'Top Badge Text', type: 'text', group: 'Text & Headings' },
      { key: 'title', label: 'Banner Title', type: 'text', group: 'Text & Headings' },
      { key: 'subtitle', label: 'Banner Subtitle', type: 'textarea', group: 'Text & Headings' },
      { key: 'banner_bg', label: 'Banner Background Color', type: 'color', group: 'Colors' },
      { key: 'btn1_text', label: 'Primary Button Text', type: 'text', group: 'Buttons & Colors' },
      { key: 'btn1_url', label: 'Primary Button Link', type: 'url', group: 'Buttons & Colors' },
      { key: 'btn1_bg', label: 'Primary Button Background Color', type: 'color', group: 'Buttons & Colors' },
      { key: 'btn1_color', label: 'Primary Button Text Color', type: 'color', group: 'Buttons & Colors' },
      { key: 'btn2_text', label: 'Secondary Button Text', type: 'text', group: 'Buttons & Colors' },
      { key: 'btn2_url', label: 'Secondary Button Link', type: 'url', group: 'Buttons & Colors' },
      { key: 'btn2_bg', label: 'Secondary Button Background Color', type: 'color', group: 'Buttons & Colors' },
      { key: 'btn2_color', label: 'Secondary Button Text Color', type: 'color', group: 'Buttons & Colors' },
      { key: 'phone', label: 'Hotline Phone Badge', type: 'text', group: 'Contact Info' },
      { key: 'address', label: 'Office Address Badge', type: 'text', group: 'Contact Info' },
    ],
  },
};

function buildSmartSectionFields(settings) {
  const fields = [];
  for (let i = 1; i <= 35; i++) {
    if (settings[`has_text_${i}`] === 'yes') {
      const val = String(settings[`text_${i}`] || '');
      const preview = val.length > 42 ? val.slice(0, 42) + '…' : val;
      fields.push({
        key: `text_${i}`,
        label: `Text #${i} (${preview || 'Editable Text'})`,
        type: val.length > 85 ? 'textarea' : 'text',
        group: 'Texts & Headings',
      });
    }
  }
  for (let i = 1; i <= 10; i++) {
    if (settings[`has_img_${i}`] === 'yes') {
      fields.push({
        key: `img_${i}`,
        label: `Image #${i}`,
        type: 'image',
        group: 'Images (Media Library)',
      });
    }
  }
  for (let i = 1; i <= 8; i++) {
    if (settings[`has_btn_${i}`] === 'yes') {
      const btxt = settings[`btn_${i}_text`] || `Button #${i}`;
      fields.push(
        { key: `btn_${i}_text`, label: `Button #${i} Text (${btxt})`, type: 'text', group: 'Buttons & Colors' },
        { key: `btn_${i}_url`, label: `Button #${i} Link URL`, type: 'url', group: 'Buttons & Colors' },
        { key: `btn_${i}_bg`, label: `Button #${i} Background Color`, type: 'color', group: 'Buttons & Colors' },
        { key: `btn_${i}_color`, label: `Button #${i} Text Color`, type: 'color', group: 'Buttons & Colors' }
      );
    }
  }
  fields.push(
    { key: 'style_all_btn_bg', label: 'Override All Buttons Background Color', type: 'color', group: 'Section Style Overrides' },
    { key: 'style_all_btn_color', label: 'Override All Buttons Text Color', type: 'color', group: 'Section Style Overrides' },
    { key: 'style_heading_color', label: 'Override Section Headings Color', type: 'color', group: 'Section Style Overrides' },
    { key: 'style_body_color', label: 'Override Section Paragraphs Color', type: 'color', group: 'Section Style Overrides' }
  );
  return fields;
}

function runSeed() {
  const defaultSnapshotPath = path.join(DATA_DIR, 'cms-seed-default.json');
  const exportPayloadPath = path.join(WP_EXPORT_DIR, 'elementor_all_pages_payload.json');

  if (!fs.existsSync(exportPayloadPath) && fs.existsSync(defaultSnapshotPath)) {
    fs.copyFileSync(defaultSnapshotPath, path.join(DATA_DIR, 'cms-db.json'));
    console.log('Restored cms-db.json from cms-seed-default.json snapshot.');
    return;
  }

  console.log('1. Copying media uploads...');
  const mediaCatalog = copyUploadsRecursive(WP_UPLOADS_DIR);
  console.log(`   Copied ${mediaCatalog.length} media files to backend and frontend.`);

  console.log('2. Reading Elementor payload and page dumps...');
  const payloadRaw = JSON.parse(fs.readFileSync(exportPayloadPath, 'utf8'));
  const pagesDump = JSON.parse(fs.readFileSync(path.join(WP_EXPORT_DIR, 'pages_dump.json'), 'utf8'));

  const PAGE_META = {
    14: { slug: 'home', title: 'Home', route: '/' },
    16: { slug: 'about-us', title: 'About Us', route: '/about-us' },
    20: { slug: 'projects', title: 'Projects', route: '/projects' },
    22: { slug: 'gallery', title: 'Gallery', route: '/gallery' },
    31: { slug: 'services', title: 'Services', route: '/services' },
    37: { slug: 'contact-us', title: 'Contact Us', route: '/contact-us' },
    39: { slug: 'civil-construction', title: 'Civil Construction', route: '/services/civil-construction' },
    41: { slug: 'total-hvac-solution', title: 'Total HVAC Solution', route: '/services/total-hvac-solution' },
    43: { slug: 'thai-aluminum-glass-works', title: 'Thai Aluminum & Glass Works', route: '/services/thai-aluminum-glass-works' },
    45: { slug: 'sandwich-panel-installation', title: 'Sandwich Panel Installation', route: '/services/sandwich-panel-installation' },
  };

  const pages = {};

  for (const [pidStr, pData] of Object.entries(payloadRaw)) {
    const pid = Number(pidStr);
    const meta = PAGE_META[pid];
    if (!meta) continue;

    const normalizedData = normalizeObject(pData);
    const sections = [];

    for (let idx = 0; idx < (normalizedData.elements || []).length; idx++) {
      const container = normalizedData.elements[idx];
      const widget = (container.elements && container.elements[0]) || container;
      const widgetType = widget.widgetType;
      const settings = widget.settings || {};

      let title = settings.section_label || `Section ${idx + 1}`;
      let fields = [];

      if (HOME_WIDGET_SCHEMAS[widgetType]) {
        title = HOME_WIDGET_SCHEMAS[widgetType].title;
        fields = HOME_WIDGET_SCHEMAS[widgetType].fields;
      } else if (widgetType === 'sec_smart_section_widget') {
        title = `${idx + 1}. ${settings.section_label || 'Page Section'}`;
        fields = buildSmartSectionFields(settings);
      }

      sections.push({
        id: widget.id || `sec_${pid}_${idx}`,
        widgetType,
        title,
        settings,
        fields,
      });
    }

    pages[meta.slug] = {
      id: pid,
      slug: meta.slug,
      title: meta.title,
      route: meta.route,
      custom_css: normalizedData.custom_css || '',
      custom_js: normalizedData.custom_js || '',
      updatedAt: new Date().toISOString(),
      sections,
    };
  }

  const siteSettings = {
    siteTitle: 'Star Engineering Corporation',
    tagline: 'Engineering Landmarks. Controlling Climates.',
    logoUrl: '/uploads/2026/05/logo-tr.png',
    phone: '+8801406080220',
    whatsapp: '+8801406080220',
    email: 'info@starengineeringbd.com',
    address: 'B/9, South Banasree, Dhaka-1219, Bangladesh',
    ceoName: 'Rifat Hasan',
    navbar: {
      ctaText: 'Request a Quote',
      ctaUrl: '/contact-us',
      ctaBgColor: '#ffffff',
      ctaTextColor: '#1d4ed8',
      ctaBorderColor: '#1d4ed8',
      links: [
        { label: 'Home', href: '/' },
        { label: 'About Us', href: '/about-us' },
        {
          label: 'Services',
          href: '/services',
          children: [
            { label: 'Civil Construction', href: '/services/civil-construction' },
            { label: 'Total HVAC Solution', href: '/services/total-hvac-solution' },
            { label: 'Sandwich Panel Installation', href: '/services/sandwich-panel-installation' },
            { label: 'Thai Aluminum & Glass Works', href: '/services/thai-aluminum-glass-works' },
          ],
        },
        { label: 'Gallery', href: '/gallery' },
        { label: 'Projects', href: '/projects' },
        { label: 'Contact Us', href: '/contact-us' },
      ],
    },
    footer: {
      brandTitle: 'Star Engineering',
      brandSub: 'Corporation • Bangladesh',
      description:
        'Premier multi-disciplinary engineering contractor delivering heavy RCC framing, ISO pharmaceutical cleanrooms, walk-in cold storage facilities, and modern architectural glass facades nationwide.',
      copyright: '© 2026 Star Engineering Corporation. All rights reserved.',
      statusText: 'Deployment Standby Nationwide',
      badges: ['BNBC 2020 Compliant', 'ISO 9001:2015 Ready', 'PWD & RAJUK Standard'],
      ribbon: [
        { title: '50+ Turnkey Deliveries', subtitle: 'Industrial, Commercial & Civic' },
        { title: 'BNBC 2020 & ISO Standards', subtitle: 'Strict Structural & MEP Compliance' },
        { title: 'Fast BOQ & Tender Audit', subtitle: 'Quotes Reviewed in 24–48 Hours' },
        { title: 'Engineering Squad Standby', subtitle: 'Dhaka HQ & Nationwide Deployment' },
      ],
      socials: {
        facebook: 'https://facebook.com/',
        linkedin: 'https://linkedin.com/',
        whatsapp: 'https://wa.me/+8801406080220',
      },
    },
  };

  const initialInquiries = [
    {
      id: 'inq_demo_1',
      name: 'Engr. Mahmudul Hasan',
      company: 'Apex Pharma Ltd.',
      phone: '+8801711002233',
      email: 'mahmud@apexpharma.com.bd',
      discipline: 'Total HVAC & Cleanroom',
      sector: 'Pharma Cleanroom / Lab',
      message: 'Requesting ISO Class 7 cleanroom HVAC & PUF panel BOQ for our Gazipur facility.',
      status: 'new',
      createdAt: new Date().toISOString(),
    },
  ];

  const dbPayload = {
    siteSettings,
    pages,
    media: mediaCatalog,
    inquiries: initialInquiries,
  };

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(path.join(DATA_DIR, 'cms-db.json'), JSON.stringify(dbPayload, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'cms-seed-default.json'), JSON.stringify(dbPayload, null, 2), 'utf8');
  console.log(`3. Successfully wrote cms-db.json with ${Object.keys(pages).length} pages and ${mediaCatalog.length} media assets!`);
}

runSeed();
