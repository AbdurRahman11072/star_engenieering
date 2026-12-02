const { readDb, writeDb } = require('../../../lib/db');
const AppError = require('../../error/AppError');

// Dynamic Portfolio Projects: seed/read items from pages.projects.sections[2]
function extractProjectItems(db) {
  const s2 = db.pages?.projects?.sections?.[2]?.settings || {};
  if (Array.isArray(s2.project_items) && s2.project_items.length > 0) {
    return s2.project_items;
  }
  const getImgUrl = (key, fb) => {
    const v = s2[key];
    if (!v) return fb;
    return typeof v === 'string' ? v : v.url || fb;
  };
  return [
    {
      id: 'proj_seed_1',
      cat: 'civil',
      badge: 'Civil & Structural',
      title: s2.text_3 || 'Tanshir Condominium',
      desc: s2.text_4 || 'Multi-story seismic RCC residential development with deep foundation engineering.',
      img: getImgUrl('img_1', '/uploads/2026/06/afgg.jpeg'),
      btnText: s2.btn_1_text || 'Consult on Civil Scope →',
      btnUrl: s2.btn_1_url || 'https://wa.me/+8801406080220',
    },
    {
      id: 'proj_seed_2',
      cat: 'hvac',
      badge: 'HVAC & Cleanrooms',
      title: s2.text_5 || 'Sterile Cleanroom & Central HVAC',
      desc: s2.text_6 || 'ISO-classified positive pressure cleanroom suites and VRF/chiller air handling.',
      img: getImgUrl('img_2', '/uploads/2026/06/vadim-babenko-IUuVB1nLsQU-unsplash.jpg'),
      btnText: s2.btn_2_text || 'Consult on Cleanroom Scope →',
      btnUrl: s2.btn_2_url || 'https://wa.me/+8801406080220',
    },
    {
      id: 'proj_seed_3',
      cat: 'panels',
      badge: 'Cold Chain & Panels',
      title: s2.text_7 || 'Cold Chain Storage Facility',
      desc: s2.text_8 || 'High-density PUF/PIR insulated cold rooms engineered for sub-zero thermal retention.',
      img: getImgUrl('img_3', '/uploads/2026/06/WhatsApp-Image-2026-05-11-at-3.26.50-PM.jpeg'),
      btnText: s2.btn_3_text || 'Consult on Cold Storage →',
      btnUrl: s2.btn_3_url || 'https://wa.me/+8801406080220',
    },
    {
      id: 'proj_seed_4',
      cat: 'glass',
      badge: 'Aluminium & Glazing',
      title: s2.text_9 || 'Corporate Curtain Wall Facade',
      desc: s2.text_10 || 'Double-glazed unitized curtain walls and spider glass lobby entrances.',
      img: getImgUrl('img_4', '/uploads/2026/06/adfgh.jpeg'),
      btnText: s2.btn_4_text || 'Consult on Glazing Scope →',
      btnUrl: s2.btn_4_url || 'https://wa.me/+8801406080220',
    },
    {
      id: 'proj_seed_5',
      cat: 'civil',
      badge: 'Industrial RCC & Steel',
      title: s2.text_11 || 'Industrial Factory Complex',
      desc: s2.text_12 || 'Heavy-duty industrial floor slabs, steel trusses, and plant infrastructure.',
      img: getImgUrl('img_5', '/uploads/2026/06/ajkla.jpeg'),
      btnText: s2.btn_5_text || 'Consult on Industrial Scope →',
      btnUrl: s2.btn_5_url || 'https://wa.me/+8801406080220',
    },
    {
      id: 'proj_seed_6',
      cat: 'panels',
      badge: 'Thermal Cladding',
      title: s2.text_13 || 'Warehouse Thermal Envelope',
      desc: s2.text_14 || 'Weather-sealed insulated roofing and hygienic partition walls.',
      img: getImgUrl('img_6', '/uploads/2026/06/alkhf.jpeg'),
      btnText: s2.btn_6_text || 'Consult on Cladding Scope →',
      btnUrl: s2.btn_6_url || 'https://wa.me/+8801406080220',
    },
  ];
}

/** Returns all portfolio project items (seeded defaults when none stored). */
function getProjectItems() {
  const db = readDb();
  return { items: extractProjectItems(db) };
}

/** Creates a portfolio project, syncing it into the projects page settings. */
function createProjectItem(body) {
  const db = readDb();
  const { title, desc, cat, badge, img, btnText, btnUrl } = body || {};
  if (!title || !String(title).trim()) {
    throw new AppError(400, 'Project title is required');
  }
  const catBadges = {
    civil: 'Civil & Structural',
    hvac: 'HVAC & Cleanrooms',
    panels: 'Cold Chain & Panels',
    glass: 'Aluminium & Glazing',
  };
  const cleanCat = ['civil', 'hvac', 'panels', 'glass'].includes(cat) ? cat : 'civil';
  const existing = extractProjectItems(db);
  const newProj = {
    id: 'proj_' + Date.now(),
    cat: cleanCat,
    badge: (badge && String(badge).trim()) || catBadges[cleanCat] || 'Engineering Project',
    title: String(title).trim(),
    desc: desc ? String(desc).trim() : '',
    img: (img && String(img).trim()) || '/uploads/2026/06/afgg.jpeg',
    btnText: (btnText && String(btnText).trim()) || 'Consult on Similar Scope →',
    btnUrl: (btnUrl && String(btnUrl).trim()) || 'https://wa.me/+8801406080220',
    createdAt: new Date().toISOString(),
  };
  const updated = [newProj, ...existing];
  if (db.pages?.projects?.sections?.[2]) {
    db.pages.projects.sections[2].settings = {
      ...db.pages.projects.sections[2].settings,
      project_items: updated,
    };
    db.pages.projects.updatedAt = new Date().toISOString();
  }
  writeDb(db);
  return { item: newProj, items: updated };
}

/** Deletes a portfolio project by id and syncs the projects page settings. */
function deleteProjectItem(id) {
  const db = readDb();
  const existing = extractProjectItems(db);
  const filtered = existing.filter((it) => it.id !== id);
  if (filtered.length === existing.length) {
    throw new AppError(404, 'Project not found');
  }
  if (db.pages?.projects?.sections?.[2]) {
    db.pages.projects.sections[2].settings = {
      ...db.pages.projects.sections[2].settings,
      project_items: filtered,
    };
    db.pages.projects.updatedAt = new Date().toISOString();
  }
  writeDb(db);
  return { items: filtered };
}

const ProjectService = { extractProjectItems, getProjectItems, createProjectItem, deleteProjectItem };

module.exports = { ProjectService };
