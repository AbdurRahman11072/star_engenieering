const fs = require('fs');
const path = require('path');
const { readDb, writeDb } = require('../../../lib/db');
const { envConfig } = require('../../config/envConfig');
const AppError = require('../../error/AppError');
const { ServiceService } = require('../service/service.service');

const RESOURCES_DIR = path.join(envConfig.UPLOADS_DIR, 'resources');
fs.mkdirSync(RESOURCES_DIR, { recursive: true });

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

/** Seeds the 4 starter PDFs and /resources page in cms-db.json on demand. */
function ensureResourcesInitialized() {
  const db = readDb();
  let changed = false;

  const starterDocs = [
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

  starterDocs.forEach((doc) => {
    const diskPath = path.join(RESOURCES_DIR, doc.fileNameOnDisk);
    if (!fs.existsSync(diskPath)) {
      const buf = buildStarterPdfBuffer(doc.title, `${doc.badge} • ${doc.version}`, doc.bullets);
      fs.writeFileSync(diskPath, buf);
    }
  });

  if (!Array.isArray(db.resources)) {
    db.resources = starterDocs.map((doc) => {
      const diskPath = path.join(RESOURCES_DIR, doc.fileNameOnDisk);
      const stat = fs.existsSync(diskPath) ? fs.statSync(diskPath) : { size: 2048 };
      return {
        id: doc.id,
        title: doc.title,
        category: doc.category,
        badge: doc.badge,
        version: doc.version,
        description: doc.description,
        fileUrl: `/uploads/resources/${doc.fileNameOnDisk}`,
        originalName: doc.originalName,
        fileExt: 'PDF',
        mimeType: 'application/pdf',
        fileSize: stat.size,
        uploadedAt: new Date().toISOString(),
      };
    });
    changed = true;
  }

  if (!db.pages.resources) {
    db.pages.resources = {
      id: 901,
      slug: 'resources',
      title: 'Resources',
      route: '/resources',
      updatedAt: new Date().toISOString(),
      sections: [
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
      ],
    };
    changed = true;
  }

  if (Array.isArray(db.siteSettings?.navbar?.links)) {
    const hasResources = db.siteSettings.navbar.links.some((l) => l.href === '/resources');
    if (!hasResources) {
      const contactIdx = db.siteSettings.navbar.links.findIndex((l) => l.href === '/contact-us');
      const resLink = { label: 'Resources', href: '/resources' };
      if (contactIdx !== -1) {
        db.siteSettings.navbar.links.splice(contactIdx, 0, resLink);
      } else {
        db.siteSettings.navbar.links.push(resLink);
      }
      changed = true;
    }
  }

  if (changed) {
    writeDb(db);
  }
  return db;
}

const ResourceService = {
  RESOURCES_DIR,
  ensureResourcesInitialized,

  /** Lists all published engineering resource documents. */
  getAllResources() {
    const db = ensureResourcesInitialized();
    return { items: db.resources || [] };
  },

  /** Validates and stores an uploaded file or external resource URL. */
  createResource(body, file) {
    const db = ensureResourcesInitialized();
    const { title, category, badge, version, description, externalUrl } = body || {};

    if (!file && !externalUrl) {
      throw new AppError(400, 'Please select a document file to upload');
    }
    if (!title || !String(title).trim()) {
      throw new AppError(400, 'Document title is required');
    }

    const catBadges = {
      corporate: 'Corporate Profile',
      civil: 'Civil & Structural',
      hvac: 'HVAC & Cleanrooms',
      panels: 'Panels & Glazing',
    };
    const cleanCat = ['corporate', 'civil', 'hvac', 'panels'].includes(category) ? category : 'corporate';

    let fileUrl = externalUrl ? String(externalUrl).trim() : '';
    let originalName = 'document.pdf';
    let fileExt = 'DOC';
    let mimeType = 'application/octet-stream';
    let fileSize = 0;

    if (file) {
      fileUrl = `/uploads/resources/${file.filename}`;
      originalName = file.originalname;
      const ext = path.extname(file.originalname).replace('.', '').toUpperCase();
      fileExt = ext || 'FILE';
      mimeType = file.mimetype || 'application/octet-stream';
      fileSize = file.size || 0;
    } else {
      const ext = path.extname(fileUrl.split('?')[0]).replace('.', '').toUpperCase();
      fileExt = ext || 'PDF';
      originalName =
        path.basename(fileUrl.split('?')[0]) ||
        `${ServiceService.slugifyService(title)}.${fileExt.toLowerCase()}`;
    }

    const newDoc = {
      id: 'res_' + Date.now(),
      title: String(title).trim(),
      category: cleanCat,
      badge: (badge && String(badge).trim()) || catBadges[cleanCat] || 'Technical Document',
      version: (version && String(version).trim()) || 'Latest Release',
      description: description ? String(description).trim() : '',
      fileUrl,
      originalName,
      fileExt,
      mimeType,
      fileSize,
      uploadedAt: new Date().toISOString(),
    };

    db.resources = [newDoc, ...(db.resources || [])];
    if (db.pages?.resources) {
      db.pages.resources.updatedAt = new Date().toISOString();
    }
    writeDb(db);
    return { item: newDoc, items: db.resources };
  },

  /** Finds a resource document and resolves its local disk path when stored locally. */
  resolveResourceFile(id) {
    const db = ensureResourcesInitialized();
    const doc = (db.resources || []).find((r) => r.id === id);
    if (!doc) {
      throw new AppError(404, 'Resource document not found');
    }
    if (doc.fileUrl && doc.fileUrl.startsWith('/uploads/')) {
      const rel = doc.fileUrl.replace(/^\/uploads[/\\]/, '');
      const fullPath = path.join(envConfig.UPLOADS_DIR, rel);
      if (fs.existsSync(fullPath)) {
        return { doc, fullPath };
      }
    }
    return { doc, fullPath: null };
  },

  /** Deletes a resource entry from cms-db.json. */
  deleteResource(id) {
    const db = ensureResourcesInitialized();
    const existing = db.resources || [];
    const target = existing.find((r) => r.id === id);
    if (!target) {
      throw new AppError(404, 'Resource not found');
    }
    db.resources = existing.filter((r) => r.id !== id);
    writeDb(db);
    return { items: db.resources };
  },
};

module.exports = { ResourceService };
