const { prisma } = require('../../../lib/prisma');
const AppError = require('../../error/AppError');

async function syncProjectPageItems(items) {
  const projPage = await prisma.cmsPage.findUnique({ where: { slug: 'projects' } });
  if (!projPage) return;
  const sections = Array.isArray(projPage.sections) ? [...projPage.sections] : [];
  if (sections[2]) {
    sections[2] = {
      ...sections[2],
      settings: {
        ...(sections[2].settings || {}),
        project_items: items,
      },
    };
    await prisma.cmsPage.update({
      where: { slug: 'projects' },
      data: { sections },
    });
  }
}

/** Returns all portfolio project items from Neon PostgreSQL. */
async function getProjectItems() {
  const items = await prisma.projectItem.findMany({
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
  });
  return { items };
}

/** Creates a portfolio project and syncs it into the projects page settings. */
async function createProjectItem(body) {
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

  const minRow = await prisma.projectItem.findFirst({ orderBy: { sortOrder: 'asc' } });
  const nextOrder = minRow ? minRow.sortOrder - 1 : 0;

  const newProj = await prisma.projectItem.create({
    data: {
      id: 'proj_' + Date.now(),
      cat: cleanCat,
      badge: (badge && String(badge).trim()) || catBadges[cleanCat] || 'Engineering Project',
      title: String(title).trim(),
      desc: desc ? String(desc).trim() : '',
      img: (img && String(img).trim()) || '/uploads/2026/06/afgg.jpeg',
      btnText: (btnText && String(btnText).trim()) || 'Consult on Similar Scope →',
      btnUrl: (btnUrl && String(btnUrl).trim()) || 'https://wa.me/+8801406080220',
      sortOrder: nextOrder,
    },
  });

  const { items } = await getProjectItems();
  await syncProjectPageItems(items);
  return { item: newProj, items };
}

/** Updates a portfolio project by id and syncs the projects page settings. */
async function updateProjectItem(id, body) {
  const existing = await prisma.projectItem.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Project not found');
  }

  const { title, desc, cat, badge, img, btnText, btnUrl } = body || {};
  const nextTitle = title !== undefined ? String(title).trim() : existing.title;
  if (!nextTitle) {
    throw new AppError(400, 'Project title is required');
  }

  const catBadges = {
    civil: 'Civil & Structural',
    hvac: 'HVAC & Cleanrooms',
    panels: 'Cold Chain & Panels',
    glass: 'Aluminium & Glazing',
  };
  const nextCat =
    cat !== undefined && ['civil', 'hvac', 'panels', 'glass'].includes(cat)
      ? cat
      : existing.cat;
  const nextBadge =
    badge !== undefined
      ? String(badge).trim() || catBadges[nextCat] || existing.badge
      : existing.badge;
  const nextDesc = desc !== undefined ? String(desc).trim() : existing.desc;
  const nextImg =
    img !== undefined ? String(img).trim() || existing.img : existing.img;
  const nextBtnText =
    btnText !== undefined
      ? String(btnText).trim() || 'Consult on Similar Scope →'
      : existing.btnText;
  const nextBtnUrl =
    btnUrl !== undefined
      ? String(btnUrl).trim() || 'https://wa.me/+8801406080220'
      : existing.btnUrl;

  const updatedProj = await prisma.projectItem.update({
    where: { id },
    data: {
      cat: nextCat,
      badge: nextBadge,
      title: nextTitle,
      desc: nextDesc,
      img: nextImg,
      btnText: nextBtnText,
      btnUrl: nextBtnUrl,
    },
  });

  const { items } = await getProjectItems();
  await syncProjectPageItems(items);
  return { item: updatedProj, items };
}

/** Deletes a portfolio project by id and syncs the projects page settings. */
async function deleteProjectItem(id) {
  const existing = await prisma.projectItem.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Project not found');
  }
  await prisma.projectItem.delete({ where: { id } });
  const { items } = await getProjectItems();
  await syncProjectPageItems(items);
  return { items };
}

const ProjectService = { getProjectItems, createProjectItem, updateProjectItem, deleteProjectItem };

module.exports = { ProjectService };
