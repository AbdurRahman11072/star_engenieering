const { prisma } = require('../../../lib/prisma');
const AppError = require('../../error/AppError');

async function syncGalleryPageItems(items) {
  const galleryPage = await prisma.cmsPage.findUnique({ where: { slug: 'gallery' } });
  if (!galleryPage) return;
  const sections = Array.isArray(galleryPage.sections) ? [...galleryPage.sections] : [];
  if (sections[1]) {
    sections[1] = {
      ...sections[1],
      settings: {
        ...(sections[1].settings || {}),
        gallery_items: items,
      },
    };
    await prisma.cmsPage.update({
      where: { slug: 'gallery' },
      data: { sections },
    });
  }
}

/** Returns all gallery items from Neon PostgreSQL. */
async function getGalleryItems() {
  const items = await prisma.galleryItem.findMany({
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
  });
  return { items };
}

/** Creates a gallery item and syncs it into the gallery page settings. */
async function createGalleryItem(body) {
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

  const minRow = await prisma.galleryItem.findFirst({ orderBy: { sortOrder: 'asc' } });
  const nextOrder = minRow ? minRow.sortOrder - 1 : 0;

  const newItem = await prisma.galleryItem.create({
    data: {
      id: 'gal_' + Date.now(),
      cat: cleanCat,
      tag: (tag && String(tag).trim()) || categoryLabels[cleanCat] || 'Engineering Work',
      title: String(title).trim(),
      desc: desc ? String(desc).trim() : '',
      img: String(img).trim(),
      sortOrder: nextOrder,
    },
  });

  const { items } = await getGalleryItems();
  await syncGalleryPageItems(items);
  return { item: newItem, items };
}

/** Updates an existing gallery item by id and syncs the gallery page settings. */
async function updateGalleryItem(id, body) {
  const existing = await prisma.galleryItem.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Gallery photo not found');
  }

  const { title, desc, cat, tag, img } = body || {};
  const nextTitle = title !== undefined ? String(title).trim() : existing.title;
  const nextImg = img !== undefined ? String(img).trim() : existing.img;

  if (!nextTitle) {
    throw new AppError(400, 'Gallery photo title is required');
  }
  if (!nextImg) {
    throw new AppError(400, 'Please upload or select a gallery image');
  }

  const categoryLabels = {
    civil: 'Civil & RCC',
    hvac: 'HVAC Cleanrooms',
    panels: 'Sandwich Panels',
    glass: 'Aluminium & Glass',
  };
  const nextCat =
    cat !== undefined && ['civil', 'hvac', 'panels', 'glass'].includes(cat)
      ? cat
      : existing.cat;
  const nextTag =
    tag !== undefined
      ? String(tag).trim() || categoryLabels[nextCat] || existing.tag
      : existing.tag;
  const nextDesc = desc !== undefined ? String(desc).trim() : existing.desc;

  const updatedItem = await prisma.galleryItem.update({
    where: { id },
    data: {
      title: nextTitle,
      cat: nextCat,
      tag: nextTag,
      desc: nextDesc,
      img: nextImg,
    },
  });

  const { items } = await getGalleryItems();
  await syncGalleryPageItems(items);
  return { item: updatedItem, items };
}

/** Deletes a gallery item by id and syncs the gallery page settings. */
async function deleteGalleryItem(id) {
  const existing = await prisma.galleryItem.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Gallery photo not found');
  }
  await prisma.galleryItem.delete({ where: { id } });
  const { items } = await getGalleryItems();
  await syncGalleryPageItems(items);
  return { items };
}

const GalleryService = { getGalleryItems, createGalleryItem, updateGalleryItem, deleteGalleryItem };

module.exports = { GalleryService };
