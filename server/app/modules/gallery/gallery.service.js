const { readDb, writeDb } = require('../../../lib/db');
const AppError = require('../../error/AppError');

// Helper: Seed/Read Unified Gallery Items from pages.gallery.sections[1]
function extractGalleryItems(db) {
  const s1 = db.pages?.gallery?.sections?.[1]?.settings || {};
  if (Array.isArray(s1.gallery_items) && s1.gallery_items.length > 0) {
    return s1.gallery_items;
  }
  const getImgUrl = (key, fb) => {
    const v = s1[key];
    if (!v) return fb;
    return typeof v === 'string' ? v : v.url || fb;
  };
  return [
    {
      id: 'gal_seed_1',
      cat: 'civil',
      tag: 'Civil & RCC',
      title: s1.text_1 || 'Heavy RCC Framing & Tower Cranes',
      desc: s1.text_2 || 'Structural concrete columns, slab shuttering, and crane operations.',
      img: getImgUrl('img_1', '/uploads/2026/06/afg.jpeg'),
    },
    {
      id: 'gal_seed_2',
      cat: 'civil',
      tag: 'Civil & RCC',
      title: s1.text_3 || 'Vutail Jame Mosque Domes & RCC',
      desc: s1.text_4 || 'Architectural mosque dome geometry and ornamental facade concrete.',
      img: getImgUrl('img_2', '/uploads/2026/06/assdd.jpeg'),
    },
    {
      id: 'gal_seed_3',
      cat: 'hvac',
      tag: 'HVAC Cleanrooms',
      title: s1.text_5 || 'Pharma Cleanroom & HEPA Cascades',
      desc: s1.text_6 || 'ISO-certified positive pressure cleanroom airlocks and modular walls.',
      img: getImgUrl('img_3', '/uploads/2026/06/WhatsApp-Image-2026-05-11-at-3.23.23-PM.jpeg'),
    },
    {
      id: 'gal_seed_4',
      cat: 'hvac',
      tag: 'HVAC Cleanrooms',
      title: s1.text_7 || 'Central Chiller Plant & Air Trunk Lines',
      desc: s1.text_8 || 'Industrial chilled-water piping, insulated GI ducting, and VRF manifolds.',
      img: getImgUrl('img_4', '/uploads/2026/06/3.23.23-PM.jpeg'),
    },
    {
      id: 'gal_seed_5',
      cat: 'panels',
      tag: 'Sandwich Panels',
      title: s1.text_9 || 'Walk-In Freezer & PUF Envelope',
      desc: s1.text_10 || 'High-density cam-lock PUF thermal panels for sub-zero cold rooms.',
      img: getImgUrl('img_5', '/uploads/2026/06/WhatsApp-Image-2026-05-11-at-3.26.50-PM.jpeg'),
    },
    {
      id: 'gal_seed_6',
      cat: 'panels',
      tag: 'Sandwich Panels',
      title: s1.text_11 || 'Warehouse Insulated Roof Decking',
      desc: s1.text_12 || 'Leak-proof insulated corrugated roof panels for industrial plants.',
      img: getImgUrl('img_6', '/uploads/2026/06/alkhf.jpeg'),
    },
    {
      id: 'gal_seed_7',
      cat: 'glass',
      tag: 'Aluminium & Glass',
      title: s1.text_13 || 'Spider Glazing & Glass Curtain Wall',
      desc: s1.text_14 || 'Unitized double-glazed facade engineered for wind-load resilience.',
      img: getImgUrl('img_7', '/uploads/2026/06/adfgh.jpeg'),
    },
    {
      id: 'gal_seed_8',
      cat: 'glass',
      tag: 'Aluminium & Glass',
      title: s1.text_15 || 'Frameless Acoustic Glass Partitions',
      desc: s1.text_16 || 'Tempered acoustic glass partitions and auto-sensor commercial doors.',
      img: getImgUrl('img_8', '/uploads/2026/06/asssdd.jpeg'),
    },
  ];
}

/** Returns all gallery items (seeded defaults when none stored). */
function getGalleryItems() {
  const db = readDb();
  return { items: extractGalleryItems(db) };
}

/** Creates a gallery item, syncing it into the gallery page settings. */
function createGalleryItem(body) {
  const db = readDb();
  const { title, desc, cat, tag, img } = body || {};
  if (!title || !String(title).trim()) {
    throw new AppError(400, 'Gallery photo title is required');
  }
  if (!img || !String(img).trim()) {
    throw new AppError(400, 'Please upload or select a gallery image');
  }

  const categoryLabels = {
    civil: 'Civil & RCC',
    hvac: 'HVAC Cleanrooms',
    panels: 'Sandwich Panels',
    glass: 'Aluminium & Glass',
  };
  const cleanCat = ['civil', 'hvac', 'panels', 'glass'].includes(cat) ? cat : 'civil';
  const existing = extractGalleryItems(db);
  const newItem = {
    id: 'gal_' + Date.now(),
    cat: cleanCat,
    tag: (tag && String(tag).trim()) || categoryLabels[cleanCat] || 'Engineering Work',
    title: String(title).trim(),
    desc: desc ? String(desc).trim() : '',
    img: String(img).trim(),
    createdAt: new Date().toISOString(),
  };

  const updatedItems = [newItem, ...existing];
  if (db.pages?.gallery?.sections?.[1]) {
    db.pages.gallery.sections[1].settings = {
      ...db.pages.gallery.sections[1].settings,
      gallery_items: updatedItems,
    };
    db.pages.gallery.updatedAt = new Date().toISOString();
  }
  writeDb(db);
  return { item: newItem, items: updatedItems };
}

/** Deletes a gallery item by id and syncs the gallery page settings. */
function deleteGalleryItem(id) {
  const db = readDb();
  const existing = extractGalleryItems(db);
  const filtered = existing.filter((it) => it.id !== id);
  if (filtered.length === existing.length) {
    throw new AppError(404, 'Gallery photo not found');
  }
  if (db.pages?.gallery?.sections?.[1]) {
    db.pages.gallery.sections[1].settings = {
      ...db.pages.gallery.sections[1].settings,
      gallery_items: filtered,
    };
    db.pages.gallery.updatedAt = new Date().toISOString();
  }
  writeDb(db);
  return { items: filtered };
}

const GalleryService = { extractGalleryItems, getGalleryItems, createGalleryItem, deleteGalleryItem };

module.exports = { GalleryService };
