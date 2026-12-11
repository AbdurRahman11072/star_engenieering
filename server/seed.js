require('dotenv/config');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { prisma } = require('./lib/prisma');
const { envConfig } = require('./app/config/envConfig');

function collectBundledImages(dir, baseDir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'resources') continue;
      results.push(...collectBundledImages(full, baseDir));
    } else if (/\.(jpg|jpeg|png|webp|gif|svg)$/i.test(entry.name)) {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      const folder = path.dirname(rel) === '.' ? 'root' : path.dirname(rel);
      const id = 'media_' + crypto.createHash('sha1').update(rel).digest('hex').slice(0, 12);
      results.push({
        id,
        name: entry.name,
        url: `/uploads/${rel}`,
        size: fs.statSync(full).size,
        folder,
      });
    }
  }
  return results;
}

function buildStarterPdfBuffer(title, subtitle, bullets = []) {
  const esc = (s) =>
    String(s || '')
      .replace(/[^\x20-\x7E]/g, '-')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');

  const contentLines = [
    'BT',
    '/F1 18 Tf',
    '54 736 Td',
    `(${esc('STAR ENGINEERING CORPORATION')}) Tj`,
    '/F2 10 Tf',
    '0 -16 Td',
    `(${esc('B/9, South Banasree, Dhaka-1219, Bangladesh  |  Phone/WhatsApp: +8801406080220')}) Tj`,
    '/F1 15 Tf',
    '0 -34 Td',
    `(${esc(title)}) Tj`,
    '/F2 11 Tf',
    '0 -18 Td',
    `(${esc(subtitle)}) Tj`,
    '0 -28 Td',
  ];
  bullets.forEach((b) => {
    contentLines.push(`(${esc('-  ' + b)}) Tj`);
    contentLines.push('0 -20 Td');
  });
  contentLines.push('0 -26 Td');
  contentLines.push(`(${esc('Official Engineering Reference Document - Star Engineering Corporation, Dhaka.')}) Tj`);
  contentLines.push('ET');
  const streamBody = contentLines.join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `6 0 obj\n<< /Length ${Buffer.byteLength(streamBody, 'utf8')} >>\nstream\n${streamBody}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((obj) => {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  });
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

const STARTER_DOCS = [
  {
    id: 'res_seed_1',
    fileNameOnDisk: 'star-engineering-corporate-profile-2026.pdf',
    originalName: 'Star-Engineering-Corporate-Profile-2026.pdf',
    title: 'Corporate Pre-Qualification & Turnkey Capability Profile',
    category: 'corporate',
    badge: 'Corporate Profile',
    version: '2026 Edition',
    description:
      'Executive overview of Star Engineering Corporation divisions, leadership, safety governance, and 3-tier milestone execution framework.',
    bullets: [
      '4 Core Divisions: Civil & RCC, Total HVAC & Cleanrooms, PUF/PIR Panels, Thai Glass Works',
      '24-48 Hour Transparent Engineering BOQ & CAD Feasibility Turnaround',
      '3-Tier Milestone Contract Structure Tied Strictly to Verified Site Deliverables',
      'Full Compliance with BNBC 2020, ISO 14644-1, and PWD/RAJUK Standards',
    ],
  },
  {
    id: 'res_seed_2',
    fileNameOnDisk: 'bnbc-2020-structural-concrete-qa-checklist.pdf',
    originalName: 'BNBC-2020-Structural-Concrete-QA-Checklist.pdf',
    title: 'BNBC 2020 Structural & Heavy RCC Quality Assurance Protocol',
    category: 'civil',
    badge: 'Civil & Structural',
    version: 'BNBC 2020 Rev 2',
    description:
      'Field inspection checklist covering geotechnical soil testing, rebar tensile verification, slump/cylinder testing, and seismic detailing.',
    bullets: [
      'Sub-soil Investigation, Pile Load Testing & Deep Foundation Verification',
      'BUET Lab Rebar Yield Strength & Concrete Cylinder Crush Testing',
      'Seismic Shear Wall, Column Joint Confinement & Shuttering Alignment QA',
      'Stage-by-Stage Structural Engineer Sign-off Prior to Slab Casting',
    ],
  },
  {
    id: 'res_seed_3',
    fileNameOnDisk: 'iso-14644-cleanroom-hvac-validation-guide.pdf',
    originalName: 'ISO-14644-Cleanroom-HVAC-Validation-Guide.pdf',
    title: 'ISO 14644-1 Pharmaceutical Cleanroom & HVAC Commissioning Guide',
    category: 'hvac',
    badge: 'HVAC & Cleanrooms',
    version: 'ISO 14644-1',
    description:
      'Technical guide for positive pressure cascades, HEPA terminal filtration, air changes per hour (ACH), and chiller/VRF balancing.',
    bullets: [
      'ISO Class 5 to Class 8 Sterile Room Pressure Differential Cascade Design',
      'Terminal H13/H14 HEPA Filter DOP/PAO Integrity Leak Testing',
      'Central Chiller, VRF/VRV & Dehumidification Psychrometric Control',
      'Airborne Particle Count Validation & As-Built Handover Documentation',
    ],
  },
  {
    id: 'res_seed_4',
    fileNameOnDisk: 'puf-pir-cold-room-and-curtain-wall-specs.pdf',
    originalName: 'PUF-PIR-Cold-Storage-Curtain-Wall-Datasheet.pdf',
    title: 'PUF/PIR Cold Room Panels & Curtain Wall Glazing Datasheet',
    category: 'panels',
    badge: 'Panels & Glazing',
    version: 'Spec Sheet v3.1',
    description:
      'Thermal conductivity ratings, panel thicknesses (50mm–200mm), cam-lock vapor sealing, and double-glazed acoustic curtain wall specs.',
    bullets: [
      'High-Density PUF (40-42 kg/m3) & Fire-Retardant PIR Insulated Sandwich Panels',
      'Temperature Range Selection: +15C Pharma Stores down to -40C Blast Freezers',
      'Unitized Double-Glazed Low-E Curtain Walls Engineered for Wind Loads',
      'Acoustic Tempered Office Partitions & Commercial Auto-Sensor Doors',
    ],
  },
];

const DEFAULT_GALLERY = [
  {
    id: 'gal_seed_1',
    cat: 'civil',
    tag: 'Civil & RCC',
    title: 'Heavy RCC Framing & Tower Cranes',
    desc: 'Structural concrete columns, slab shuttering, and crane operations.',
    img: '/uploads/2026/06/afg.jpeg',
  },
  {
    id: 'gal_seed_2',
    cat: 'civil',
    tag: 'Civil & RCC',
    title: 'Vutail Jame Mosque Domes & RCC',
    desc: 'Architectural mosque dome geometry and ornamental facade concrete.',
    img: '/uploads/2026/06/assdd.jpeg',
  },
  {
    id: 'gal_seed_3',
    cat: 'hvac',
    tag: 'HVAC Cleanrooms',
    title: 'Pharma Cleanroom & HEPA Cascades',
    desc: 'ISO-certified positive pressure cleanroom airlocks and modular walls.',
    img: '/uploads/2026/06/WhatsApp-Image-2026-05-11-at-3.23.23-PM.jpeg',
  },
  {
    id: 'gal_seed_4',
    cat: 'hvac',
    tag: 'HVAC Cleanrooms',
    title: 'Central Chiller Plant & Air Trunk Lines',
    desc: 'Industrial chilled-water piping, insulated GI ducting, and VRF manifolds.',
    img: '/uploads/2026/06/3.23.23-PM.jpeg',
  },
  {
    id: 'gal_seed_5',
    cat: 'panels',
    tag: 'Sandwich Panels',
    title: 'Walk-In Freezer & PUF Envelope',
    desc: 'High-density cam-lock PUF thermal panels for sub-zero cold rooms.',
    img: '/uploads/2026/06/WhatsApp-Image-2026-05-11-at-3.26.50-PM.jpeg',
  },
  {
    id: 'gal_seed_6',
    cat: 'panels',
    tag: 'Sandwich Panels',
    title: 'Warehouse Insulated Roof Decking',
    desc: 'Leak-proof insulated corrugated roof panels for industrial plants.',
    img: '/uploads/2026/06/alkhf.jpeg',
  },
  {
    id: 'gal_seed_7',
    cat: 'glass',
    tag: 'Aluminium & Glass',
    title: 'Spider Glazing & Glass Curtain Wall',
    desc: 'Unitized double-glazed facade engineered for wind-load resilience.',
    img: '/uploads/2026/06/adfgh.jpeg',
  },
  {
    id: 'gal_seed_8',
    cat: 'glass',
    tag: 'Aluminium & Glass',
    title: 'Frameless Acoustic Glass Partitions',
    desc: 'Tempered acoustic glass partitions and auto-sensor commercial doors.',
    img: '/uploads/2026/06/asssdd.jpeg',
  },
];

const DEFAULT_PROJECTS = [
  {
    id: 'proj_seed_1',
    cat: 'civil',
    badge: 'Civil & Structural',
    title: 'Tanshir Condominium',
    desc: 'Multi-story seismic RCC residential development with deep foundation engineering.',
    img: '/uploads/2026/06/afgg.jpeg',
    btnText: 'Consult on Civil Scope →',
    btnUrl: 'https://wa.me/+8801406080220',
  },
  {
    id: 'proj_seed_2',
    cat: 'hvac',
    badge: 'HVAC & Cleanrooms',
    title: 'Sterile Cleanroom & Central HVAC',
    desc: 'ISO-classified positive pressure cleanroom suites and VRF/chiller air handling.',
    img: '/uploads/2026/06/vadim-babenko-IUuVB1nLsQU-unsplash.jpg',
    btnText: 'Consult on Cleanroom Scope →',
    btnUrl: 'https://wa.me/+8801406080220',
  },
  {
    id: 'proj_seed_3',
    cat: 'panels',
    badge: 'Cold Chain & Panels',
    title: 'Cold Chain Storage Facility',
    desc: 'High-density PUF/PIR insulated cold rooms engineered for sub-zero thermal retention.',
    img: '/uploads/2026/06/WhatsApp-Image-2026-05-11-at-3.26.50-PM.jpeg',
    btnText: 'Consult on Cold Storage →',
    btnUrl: 'https://wa.me/+8801406080220',
  },
  {
    id: 'proj_seed_4',
    cat: 'glass',
    badge: 'Aluminium & Glazing',
    title: 'Corporate Curtain Wall Facade',
    desc: 'Double-glazed unitized curtain walls and spider glass lobby entrances.',
    img: '/uploads/2026/06/adfgh.jpeg',
    btnText: 'Consult on Glazing Scope →',
    btnUrl: 'https://wa.me/+8801406080220',
  },
  {
    id: 'proj_seed_5',
    cat: 'civil',
    badge: 'Industrial RCC & Steel',
    title: 'Industrial Factory Complex',
    desc: 'Heavy-duty industrial floor slabs, steel trusses, and plant infrastructure.',
    img: '/uploads/2026/06/ajkla.jpeg',
    btnText: 'Consult on Industrial Scope →',
    btnUrl: 'https://wa.me/+8801406080220',
  },
  {
    id: 'proj_seed_6',
    cat: 'panels',
    badge: 'Thermal Cladding',
    title: 'Warehouse Thermal Envelope',
    desc: 'Weather-sealed insulated roofing and hygienic partition walls.',
    img: '/uploads/2026/06/alkhf.jpeg',
    btnText: 'Consult on Cladding Scope →',
    btnUrl: 'https://wa.me/+8801406080220',
  },
];

async function runSeed() {
  console.log('Ensuring baseline Neon PostgreSQL CMS records...');

  // 1. Ensure SiteConfig exists
  await prisma.siteConfig.upsert({
    where: { id: 'global' },
    update: {},
    create: {
      id: 'global',
      siteTitle: 'Star Engineering Corporation',
      brandTagline: 'Civil • HVAC • Cleanroom • Glazing',
      tagline: 'Engineering Landmarks. Controlling Climates.',
      logoUrl: '/uploads/2026/05/logo-tr.png',
      phone: '+8801406080220',
      whatsapp: '+8801406080220',
      email: 'info@starengineeringbd.com',
      address: 'B/9, South Banasree, Dhaka-1219, Bangladesh',
      warehouseAddress: 'Plot 42, BSCIC Industrial Estate, Tongi, Gazipur-1710, Bangladesh',
      ceoName: 'Rifat Hasan',
      navbar: {},
      footer: {},
    },
  });

  // 2. Ensure /resources page exists
  const existingResourcesPage = await prisma.cmsPage.findUnique({ where: { slug: 'resources' } });
  if (!existingResourcesPage) {
    const defaultResourcesSections = [
      {
        id: 'resources_hero',
        title: '1. Resources Hero Header',
        widgetType: 'sec_smart_section',
        settings: {
          badge: 'Technical Documentation & Client Downloads',
          text_1: 'Engineering Specifications, Profiles & Compliance Guides.',
          text_2:
            'Read online or download official Star Engineering pre-qualification profiles, BNBC structural checklists, ISO cleanroom standards, and technical datasheets.',
        },
        fields: [
          { key: 'badge', label: 'Hero Top Badge', type: 'text', group: 'Header' },
          { key: 'text_1', label: 'Main Heading', type: 'text', group: 'Header' },
          { key: 'text_2', label: 'Subtitle Description', type: 'textarea', group: 'Header' },
        ],
      },
      {
        id: 'resources_cta',
        title: '2. Bottom Request Drawings CTA',
        widgetType: 'sec_smart_section',
        settings: {
          text_1: 'Need Project-Specific CAD Drawings or a Custom BOQ?',
          text_2:
            'Our structural, HVAC, and glazing engineers prepare tailored shop drawings and itemized tender estimates within 24–48 hours.',
          btn_1_text: 'Request Custom BOQ via WhatsApp →',
          btn_1_url: 'https://wa.me/+8801406080220',
          btn_2_text: 'Contact Engineering Desk',
          btn_2_url: '/contact-us',
        },
        fields: [
          { key: 'text_1', label: 'CTA Heading', type: 'text', group: 'CTA' },
          { key: 'text_2', label: 'CTA Subtitle', type: 'textarea', group: 'CTA' },
          { key: 'btn_1_text', label: 'Primary Button Text', type: 'text', group: 'CTA' },
          { key: 'btn_1_url', label: 'Primary Button URL', type: 'url', group: 'CTA' },
        ],
      },
    ];
    await prisma.cmsPage.create({
      data: {
        slug: 'resources',
        title: 'Resources',
        route: '/resources',
        sections: defaultResourcesSections,
        seedSections: defaultResourcesSections,
      },
    });
  }

  // 3. Ensure Gallery Items exist if table is empty
  if ((await prisma.galleryItem.count()) === 0) {
    for (let i = 0; i < DEFAULT_GALLERY.length; i++) {
      const g = DEFAULT_GALLERY[i];
      await prisma.galleryItem.create({
        data: {
          id: g.id,
          cat: g.cat,
          tag: g.tag,
          title: g.title,
          desc: g.desc || '',
          img: g.img,
          sortOrder: i,
        },
      });
    }
  }

  // 4. Ensure Project Items exist if table is empty
  if ((await prisma.projectItem.count()) === 0) {
    for (let i = 0; i < DEFAULT_PROJECTS.length; i++) {
      const p = DEFAULT_PROJECTS[i];
      await prisma.projectItem.create({
        data: {
          id: p.id,
          cat: p.cat,
          badge: p.badge,
          title: p.title,
          desc: p.desc || '',
          img: p.img,
          btnText: p.btnText || 'Consult on Similar Scope →',
          btnUrl: p.btnUrl || 'https://wa.me/+8801406080220',
          sortOrder: i,
        },
      });
    }
  }

  // 5. Ensure starter PDFs exist on disk and ResourceDocument table has baseline entries if empty
  const resDir = path.join(envConfig.UPLOADS_DIR, 'resources');
  fs.mkdirSync(resDir, { recursive: true });
  STARTER_DOCS.forEach((doc) => {
    const diskPath = path.join(resDir, doc.fileNameOnDisk);
    if (!fs.existsSync(diskPath)) {
      fs.writeFileSync(diskPath, buildStarterPdfBuffer(doc.title, `${doc.badge} • ${doc.version}`, doc.bullets));
    }
  });

  if ((await prisma.resourceDocument.count()) === 0) {
    for (const d of STARTER_DOCS) {
      await prisma.resourceDocument.create({
        data: {
          id: d.id,
          title: d.title,
          category: d.category,
          badge: d.badge,
          version: d.version,
          description: d.description,
          fileUrl: `/uploads/resources/${d.fileNameOnDisk}`,
          resourceType: 'local',
          originalName: d.originalName,
          fileExt: 'PDF',
          mimeType: 'application/pdf',
          fileSize: fs.statSync(path.join(resDir, d.fileNameOnDisk)).size,
        },
      });
    }
  }

  // 6. Sync bundled static media library images into MediaAsset with unique IDs
  await prisma.mediaAsset.deleteMany({ where: { id: 'media_323032362f' } });
  const bundledImages = collectBundledImages(envConfig.UPLOADS_DIR, envConfig.UPLOADS_DIR);
  for (const img of bundledImages) {
    await prisma.mediaAsset.upsert({
      where: { id: img.id },
      update: {
        name: img.name,
        url: img.url,
        size: img.size,
        folder: img.folder,
      },
      create: {
        id: img.id,
        name: img.name,
        url: img.url,
        size: img.size,
        folder: img.folder,
      },
    });
  }

  const [pagesCount, galleryCount, projectsCount, resourcesCount, mediaCount, inquiriesCount] =
    await Promise.all([
      prisma.cmsPage.count(),
      prisma.galleryItem.count(),
      prisma.projectItem.count(),
      prisma.resourceDocument.count(),
      prisma.mediaAsset.count(),
      prisma.inquiry.count(),
    ]);

  console.log(
    `Neon PostgreSQL verified: ${pagesCount} pages, ${galleryCount} gallery items, ${projectsCount} projects, ${resourcesCount} resources, ${mediaCount} media assets, ${inquiriesCount} inquiries.`
  );
}

runSeed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
