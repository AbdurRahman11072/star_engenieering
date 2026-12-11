'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Layers,
  Settings,
  Image as ImageIcon,
  Inbox,
  ExternalLink,
  LogOut,
  Save,
  RotateCcw,
  Upload,
  CheckCircle2,
  Trash2,
  Copy,
  Columns,
  Eye,
  Sliders,
  PlusCircle,
  Briefcase,
  FolderPlus,
  LayoutDashboard,
  FolderKanban,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  ShieldCheck,
  FileText,
  Download,
  Pencil,
  Search,
} from 'lucide-react';
import PageRenderer from '@/components/PageRenderer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { NativeModal } from '@/components/ui/native-modal';
import { RichTextEditor, stripHtmlToText } from '@/components/ui/rich-text-editor';
import { apiFetch } from '@/lib/api';
import {
  savePageAction,
  resetPageAction,
  saveSiteSettingsAction,
  createServiceAction,
  updateServiceAction,
  deleteServiceAction,
  createGalleryItemAction,
  updateGalleryItemAction,
  deleteGalleryItemAction,
  createProjectAction,
  updateProjectAction,
  deleteProjectAction,
  deleteResourceAction,
  updateInquiryStatusAction,
  deleteInquiryAction,
  revalidateCmsCacheAction,
} from '@/actions/cms.actions';
import { cn } from '@/lib/utils';

const BRAND_SWATCHES = [
  '#0d5c3a',
  '#10b981',
  '#1e40af',
  '#0f2b48',
  '#082117',
  '#b91c1c',
  '#d97706',
  '#ffffff',
];

function slugifyClient(val) {
  return String(val || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const GALLERY_CATEGORY_OPTIONS = [
  { id: 'civil', label: 'Civil & RCC' },
  { id: 'hvac', label: 'HVAC Cleanrooms' },
  { id: 'panels', label: 'Sandwich Panels' },
  { id: 'glass', label: 'Aluminium & Glass' },
];

const RESOURCE_CATEGORY_OPTIONS = [
  { id: 'corporate', label: 'Corporate Profile' },
  { id: 'civil', label: 'Civil & Structural' },
  { id: 'hvac', label: 'HVAC & Cleanrooms' },
  { id: 'panels', label: 'Panels & Glazing' },
];

function formatFileSize(bytes) {
  const n = Number(bytes) || 0;
  if (n <= 0) return 'Document';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function CmsDashboardInner({
  initialAuthenticated = false,
  initialPageSlug: ssrPageSlug = 'home',
  initialTab: ssrTab = 'overview',
  initialData = null,
}) {
  const searchParams = useSearchParams();
  const pageParam = searchParams.get('page');
  const tabParam = searchParams.get('tab');
  const initialPageSlug = pageParam || ssrPageSlug || 'home';
  const initialTab = tabParam || (pageParam ? 'pages' : ssrTab || 'overview');
  const API_V1 = '/api/v1';

  const [authenticated, setAuthenticated] = useState(Boolean(initialAuthenticated));
  const [loginUsername, setLoginUsername] = useState('star_engineering');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(!initialAuthenticated);

  const [activeTab, setActiveTab] = useState(initialTab);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [pagesList, setPagesList] = useState(() => initialData?.pagesList || []);
  const [selectedSlug, setSelectedSlug] = useState(initialPageSlug);
  const [currentPage, setCurrentPage] = useState(() => initialData?.currentPage || null);
  const [selectedSecIdx, setSelectedSecIdx] = useState(0);
  const [activeGroupFilter, setActiveGroupFilter] = useState('ALL');
  const [previewMode, setPreviewMode] = useState('split');

  const [siteSettings, setSiteSettings] = useState(() => initialData?.siteSettings || null);
  const [mediaList, setMediaList] = useState(() => initialData?.mediaList || []);
  const [inquiriesList, setInquiriesList] = useState(() => initialData?.inquiriesList || []);
  const [servicesData, setServicesData] = useState(
    () => initialData?.servicesData || { coreServices: [], customServices: [] }
  );
  const [galleryItems, setGalleryItems] = useState(() => initialData?.galleryItems || []);
  const [projectItems, setProjectItems] = useState(() => initialData?.projectItems || []);
  const [resourcesList, setResourcesList] = useState(() => initialData?.resourcesList || []);
  const [resourceFile, setResourceFile] = useState(null);
  const resourceFileInputRef = useRef(null);
  const hydratedFromSsrRef = useRef(Boolean(initialAuthenticated && initialData));

  const [newResource, setNewResource] = useState({
    title: '',
    category: 'corporate',
    badge: 'Corporate Profile',
    version: '2026 Edition',
    description: '',
  });

  const [newProject, setNewProject] = useState({
    title: '',
    cat: 'civil',
    badge: 'Civil & Structural',
    desc: '',
    img: '',
    btnText: 'Consult on Similar Scope →',
    btnUrl: 'https://wa.me/+8801406080220',
  });

  const [newService, setNewService] = useState({
    title: '',
    slug: '',
    slugTouched: false,
    badge: '',
    desc: '',
    img: '',
    accentColor: '#0d5c3a',
    waUrl: '',
    cap1Title: '',
    cap1Desc: '',
    cap2Title: '',
    cap2Desc: '',
    cap3Title: '',
    cap3Desc: '',
  });

  const [newGallery, setNewGallery] = useState({
    title: '',
    cat: 'civil',
    tag: 'Civil & RCC',
    desc: '',
    img: '',
  });
  const [editingGalleryId, setEditingGalleryId] = useState(null);
  const [showGalleryForm, setShowGalleryForm] = useState(false);
  const [gallerySearch, setGallerySearch] = useState('');
  const [galleryCategoryFilter, setGalleryCategoryFilter] = useState('all');

  const [editingServiceSlug, setEditingServiceSlug] = useState(null);
  const [editingServiceIsCore, setEditingServiceIsCore] = useState(false);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [serviceSearch, setServiceSearch] = useState('');

  const [editingProjectId, setEditingProjectId] = useState(null);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [projectSearch, setProjectSearch] = useState('');
  const [projectCategoryFilter, setProjectCategoryFilter] = useState('all');

  const [mediaModalField, setMediaModalField] = useState(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [saving, setSaving] = useState(false);

  const showToast = (text, type = 'success') => {
    setStatusMsg({ text, type });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  useEffect(() => {
    if (initialAuthenticated) {
      setAuthLoading(false);
      return;
    }
    apiFetch('/auth/me')
      .then(() => setAuthenticated(true))
      .catch(() => setAuthenticated(false))
      .finally(() => setAuthLoading(false));
  }, [initialAuthenticated]);

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setAuthError('');
    try {
      await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });
      hydratedFromSsrRef.current = false;
      setAuthenticated(true);
      showToast('Signed in to Star Engineering CMS Studio');
    } catch (err) {
      setAuthError(err.message || 'Login failed');
    }
  };

  const handleLogout = async () => {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    hydratedFromSsrRef.current = false;
    setAuthenticated(false);
  };

  useEffect(() => {
    if (!authenticated) return;
    if (hydratedFromSsrRef.current) {
      hydratedFromSsrRef.current = false;
      return;
    }
    Promise.all([
      apiFetch('/pages'),
      apiFetch('/site'),
      apiFetch('/media'),
      apiFetch('/inquiries'),
      apiFetch('/services'),
      apiFetch('/gallery'),
      apiFetch('/projects'),
      apiFetch('/resources'),
    ])
      .then(([pRes, sRes, mRes, iRes, srvRes, galRes, prjRes, resRes]) => {
        setPagesList(pRes.data || []);
        setSiteSettings(sRes.data || null);
        setMediaList(mRes.data || []);
        setInquiriesList(iRes.data || []);
        setServicesData(srvRes.data || { coreServices: [], customServices: [] });
        setGalleryItems(galRes.data?.items || []);
        setProjectItems(prjRes.data?.items || []);
        setResourcesList(resRes.data?.items || []);
      })
      .catch((err) => showToast(err.message, 'error'));
  }, [authenticated]);

  useEffect(() => {
    if (!authenticated || !selectedSlug) return;
    if (currentPage && currentPage.slug === selectedSlug) return;
    apiFetch(`/pages/${encodeURIComponent(selectedSlug)}`)
      .then((res) => {
        if (res.data) {
          setCurrentPage(res.data);
          setSelectedSecIdx(0);
          setActiveGroupFilter('ALL');
        }
      })
      .catch(() => {});
  }, [authenticated, selectedSlug]);

  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileSidebarOpen]);

  const updateSectionField = (key, value) => {
    if (!currentPage) return;
    const updatedSections = [...currentPage.sections];
    const targetSec = { ...updatedSections[selectedSecIdx] };
    targetSec.settings = {
      ...targetSec.settings,
      [key]: value,
    };
    updatedSections[selectedSecIdx] = targetSec;
    setCurrentPage({
      ...currentPage,
      sections: updatedSections,
    });
  };

  const handleSavePage = async () => {
    if (!currentPage) return;
    setSaving(true);
    try {
      const res = await savePageAction(currentPage.slug, currentPage);
      if (!res.success) throw new Error(res.message || 'Failed to save page');
      setCurrentPage(res.data.page);
      showToast(`Saved "${currentPage.title}"!`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResetPage = async () => {
    if (!currentPage) return;
    setSaving(true);
    try {
      const res = await resetPageAction(currentPage.slug);
      if (!res.success) throw new Error(res.message || 'Failed to reset page');
      setCurrentPage(res.data.page);
      showToast(`Reset "${currentPage.title}" to factory defaults.`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSiteSettings = async (e) => {
    if (e) e.preventDefault();
    if (!siteSettings) return;
    setSaving(true);
    try {
      const res = await saveSiteSettingsAction(siteSettings);
      if (!res.success) throw new Error(res.message || 'Failed to save site settings');
      setSiteSettings(res.data.siteSettings);
      showToast('Global Site Settings saved!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await apiFetch('/media/upload', {
        method: 'POST',
        body: formData,
      });
      const newMedia = res.data;
      setMediaList([newMedia, ...mediaList]);
      await revalidateCmsCacheAction(['Media'], ['/']);
      showToast(`Uploaded "${newMedia.name}"`);
      if (mediaModalField) {
        applySelectedMedia(newMedia.url);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploadingMedia(false);
    }
  };

  const applySelectedMedia = (url) => {
    if (!mediaModalField) return;
    if (mediaModalField.type === 'section') {
      updateSectionField(mediaModalField.key, { url, id: '' });
    } else if (mediaModalField.type === 'siteLogo') {
      setSiteSettings({ ...siteSettings, logoUrl: url });
    } else if (mediaModalField.type === 'newServiceImg') {
      setNewService((prev) => ({ ...prev, img: url }));
    } else if (mediaModalField.type === 'newGalleryImg') {
      setNewGallery((prev) => ({ ...prev, img: url }));
    } else if (mediaModalField.type === 'newProjectImg') {
      setNewProject((prev) => ({ ...prev, img: url }));
    }
    setMediaModalField(null);
    showToast('Applied selected image');
  };

  const resetProjectForm = () => {
    setEditingProjectId(null);
    setShowProjectForm(false);
    setNewProject({
      title: '',
      cat: 'civil',
      badge: 'Civil & Structural',
      desc: '',
      img: '',
      btnText: 'Consult on Similar Scope →',
      btnUrl: 'https://wa.me/+8801406080220',
    });
  };

  const openAddProjectForm = () => {
    setEditingProjectId(null);
    setNewProject({
      title: '',
      cat: 'civil',
      badge: 'Civil & Structural',
      desc: '',
      img: '',
      btnText: 'Consult on Similar Scope →',
      btnUrl: 'https://wa.me/+8801406080220',
    });
    setShowProjectForm(true);
  };

  const startEditProjectItem = (pItem) => {
    setEditingProjectId(pItem.id);
    setNewProject({
      title: pItem.title || '',
      cat: pItem.cat || 'civil',
      badge: pItem.badge || 'Civil & Structural',
      desc: pItem.desc || '',
      img: pItem.img || '',
      btnText: pItem.btnText || 'Consult on Similar Scope →',
      btnUrl: pItem.btnUrl || 'https://wa.me/+8801406080220',
    });
    setShowProjectForm(true);
    setTimeout(() => {
      document.getElementById('cms-project-form-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleSaveProjectItem = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEditing = Boolean(editingProjectId);
      const res = isEditing
        ? await updateProjectAction(editingProjectId, newProject)
        : await createProjectAction(newProject);
      if (!res.success) {
        throw new Error(res.message || (isEditing ? 'Failed to update project' : 'Failed to add project'));
      }
      setProjectItems(res.data?.items || []);
      if (selectedSlug === 'projects') {
        const prPage = await apiFetch('/pages/projects');
        if (prPage.data) setCurrentPage(prPage.data);
      }
      resetProjectForm();
      showToast(
        isEditing
          ? `Updated "${res.data?.item?.title || 'project'}" in Neon PostgreSQL!`
          : `Added "${res.data?.item?.title || 'project'}" to Portfolio!`
      );
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProjectItem = async (id, title) => {
    if (typeof window !== 'undefined' && !window.confirm(`Delete project "${title || id}" from the portfolio database?`)) {
      return;
    }
    setSaving(true);
    try {
      const res = await deleteProjectAction(id);
      if (!res.success) throw new Error(res.message || 'Failed to delete project');
      setProjectItems(res.data?.items || []);
      if (editingProjectId === id) resetProjectForm();
      if (selectedSlug === 'projects') {
        const prPage = await apiFetch('/pages/projects');
        if (prPage.data) setCurrentPage(prPage.data);
      }
      showToast('Project removed');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadResource = async (e) => {
    e.preventDefault();
    if (!resourceFile) {
      showToast('Please choose a document file (PDF, DOCX, XLSX, TXT, etc.) first', 'error');
      return;
    }
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('file', resourceFile);
      formData.append('title', newResource.title);
      formData.append('category', newResource.category);
      formData.append('badge', newResource.badge);
      formData.append('version', newResource.version);
      formData.append('description', newResource.description);

      const res = await apiFetch('/resources', {
        method: 'POST',
        body: formData,
      });

      setResourcesList(res.data?.items || []);
      setResourceFile(null);
      if (resourceFileInputRef.current) {
        resourceFileInputRef.current.value = '';
      }
      setNewResource({
        title: '',
        category: 'corporate',
        badge: 'Corporate Profile',
        version: '2026 Edition',
        description: '',
      });

      await revalidateCmsCacheAction(['Resources', 'Pages', 'Page:resources'], ['/resources']);
      const pRes = await apiFetch('/pages');
      if (pRes.data) setPagesList(pRes.data);
      if (selectedSlug === 'resources') {
        const rPage = await apiFetch('/pages/resources');
        if (rPage.data) setCurrentPage(rPage.data);
      }
      showToast(res.message || 'Resource document uploaded!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteResource = async (id) => {
    setSaving(true);
    try {
      const res = await deleteResourceAction(id);
      if (!res.success) throw new Error(res.message || 'Failed to remove resource');
      setResourcesList(res.data?.items || []);
      if (selectedSlug === 'resources') {
        const rPage = await apiFetch('/pages/resources');
        if (rPage.data) setCurrentPage(rPage.data);
      }
      showToast('Resource document removed');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const resetServiceForm = () => {
    setEditingServiceSlug(null);
    setEditingServiceIsCore(false);
    setShowServiceForm(false);
    setNewService({
      title: '',
      slug: '',
      slugTouched: false,
      badge: '',
      desc: '',
      img: '',
      accentColor: '#0d5c3a',
      waUrl: '',
      cap1Title: '',
      cap1Desc: '',
      cap2Title: '',
      cap2Desc: '',
      cap3Title: '',
      cap3Desc: '',
    });
  };

  const openAddServiceForm = () => {
    setEditingServiceSlug(null);
    setEditingServiceIsCore(false);
    setNewService({
      title: '',
      slug: '',
      slugTouched: false,
      badge: '',
      desc: '',
      img: '',
      accentColor: '#0d5c3a',
      waUrl: '',
      cap1Title: '',
      cap1Desc: '',
      cap2Title: '',
      cap2Desc: '',
      cap3Title: '',
      cap3Desc: '',
    });
    setShowServiceForm(true);
  };

  const startEditService = (srv) => {
    setEditingServiceSlug(srv.slug);
    setEditingServiceIsCore(Boolean(srv.isCore));
    setNewService({
      title: srv.title || '',
      slug: srv.slug || '',
      slugTouched: true,
      badge: srv.badge || '',
      desc: srv.desc || '',
      img: srv.img || '',
      accentColor: srv.accentColor || '#0d5c3a',
      waUrl: srv.waUrl || 'https://wa.me/+8801406080220',
      cap1Title: '',
      cap1Desc: '',
      cap2Title: '',
      cap2Desc: '',
      cap3Title: '',
      cap3Desc: '',
    });
    setShowServiceForm(true);
    setTimeout(() => {
      document.getElementById('cms-service-form-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEditing = Boolean(editingServiceSlug);
      const res = isEditing
        ? await updateServiceAction(editingServiceSlug, {
            title: newService.title,
            badge: newService.badge,
            desc: newService.desc,
            img: newService.img,
            accentColor: newService.accentColor,
            waUrl: newService.waUrl,
          })
        : await createServiceAction(newService);

      if (!res.success) {
        throw new Error(res.message || (isEditing ? 'Failed to update service' : 'Failed to publish service'));
      }

      if (res.data?.coreServices || res.data?.customServices) {
        setServicesData((prev) => ({
          coreServices: res.data?.coreServices || prev.coreServices,
          customServices: res.data?.customServices || prev.customServices,
        }));
      } else {
        const srvRes = await apiFetch('/services');
        if (srvRes.data) setServicesData(srvRes.data);
      }

      const [pRes, sRes] = await Promise.all([apiFetch('/pages'), apiFetch('/site')]);
      if (pRes.data) setPagesList(pRes.data);
      if (sRes.data) setSiteSettings(sRes.data);

      resetServiceForm();
      showToast(res.message || (isEditing ? 'Service updated in database!' : 'New engineering service published!'));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (slug, title) => {
    if (typeof window !== 'undefined' && !window.confirm(`Delete service "${title || slug}"? This will also remove its detail page and menu link.`)) {
      return;
    }
    setSaving(true);
    try {
      const res = await deleteServiceAction(slug);
      if (!res.success) throw new Error(res.message || 'Failed to delete service');
      setServicesData((prev) => ({
        ...prev,
        customServices: res.data?.customServices || [],
      }));
      if (editingServiceSlug === slug) resetServiceForm();
      const [pRes, sRes] = await Promise.all([apiFetch('/pages'), apiFetch('/site')]);
      if (pRes.data) setPagesList(pRes.data);
      if (sRes.data) setSiteSettings(sRes.data);
      showToast('Custom service removed');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const resetGalleryForm = () => {
    setEditingGalleryId(null);
    setShowGalleryForm(false);
    setNewGallery({
      title: '',
      cat: 'civil',
      tag: 'Civil & RCC',
      desc: '',
      img: '',
    });
  };

  const openAddGalleryForm = () => {
    setEditingGalleryId(null);
    setNewGallery({
      title: '',
      cat: 'civil',
      tag: 'Civil & RCC',
      desc: '',
      img: '',
    });
    setShowGalleryForm(true);
  };

  const startEditGalleryItem = (gItem) => {
    setEditingGalleryId(gItem.id);
    setNewGallery({
      title: gItem.title || '',
      cat: gItem.cat || 'civil',
      tag: gItem.tag || 'Civil & RCC',
      desc: gItem.desc || '',
      img: gItem.img || '',
    });
    setShowGalleryForm(true);
    setTimeout(() => {
      document.getElementById('cms-gallery-form-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleSaveGalleryItem = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEditing = Boolean(editingGalleryId);
      const res = isEditing
        ? await updateGalleryItemAction(editingGalleryId, newGallery)
        : await createGalleryItemAction(newGallery);

      if (!res.success) {
        throw new Error(res.message || (isEditing ? 'Failed to update gallery photo' : 'Failed to add gallery photo'));
      }

      setGalleryItems(res.data?.items || []);
      if (selectedSlug === 'gallery') {
        const gPage = await apiFetch('/pages/gallery');
        if (gPage.data) setCurrentPage(gPage.data);
      }
      resetGalleryForm();
      showToast(
        isEditing
          ? `Updated "${res.data?.item?.title || 'gallery photo'}" in Neon PostgreSQL!`
          : `Added "${res.data?.item?.title || 'gallery photo'}" to Live Gallery!`
      );
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGalleryItem = async (id, title) => {
    if (typeof window !== 'undefined' && !window.confirm(`Delete gallery photo "${title || id}" from the database?`)) {
      return;
    }
    setSaving(true);
    try {
      const res = await deleteGalleryItemAction(id);
      if (!res.success) throw new Error(res.message || 'Failed to remove gallery photo');
      setGalleryItems(res.data?.items || []);
      if (editingGalleryId === id) resetGalleryForm();
      if (selectedSlug === 'gallery') {
        const gPage = await apiFetch('/pages/gallery');
        if (gPage.data) setCurrentPage(gPage.data);
      }
      showToast('Gallery photo removed');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleInquiryStatus = async (id, status) => {
    const res = await updateInquiryStatusAction(id, status);
    if (res.success) {
      setInquiriesList(inquiriesList.map((i) => (i.id === id ? { ...i, status } : i)));
      showToast('Inquiry status updated');
    }
  };

  const handleDeleteInquiry = async (id) => {
    const res = await deleteInquiryAction(id);
    if (res.success) {
      setInquiriesList(inquiriesList.filter((i) => i.id !== id));
      showToast('Inquiry deleted');
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#04100b] text-emerald-200">
        Initializing Star Engineering CMS Studio...
      </div>
    );
  }

  // LOGIN SCREEN
  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#04100b] bg-architectural-grid-dark p-6">
        <Card className="w-full max-w-md border-slate-200 bg-white p-8 sm:p-10 shadow-2xl">
          <div className="flex items-center gap-3.5 mb-5">
            <img
              src="/uploads/2026/05/logo-tr.png"
              alt="Star Engineering"
              className="size-12 rounded-2xl border border-slate-200 p-1.5 object-contain"
            />
            <div>
              <h1 className="font-serif text-2xl font-bold text-[#082117] m-0">
                Star Engineering Studio
              </h1>
              <Badge variant="emerald" className="mt-1 text-[10px]">
                Headless CMS • Express API
              </Badge>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-600 mb-6">
            Sign in to customize text, media library photos, and button colors across all 10 redesigned shadcn &amp; 21st.dev pages.
          </p>

          {authError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="cms-user" className="mb-1.5 block text-xs font-bold text-slate-700">
                Admin Username
              </label>
              <Input
                id="cms-user"
                type="text"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="cms-pass" className="mb-1.5 block text-xs font-bold text-slate-700">
                Password
              </label>
              <Input
                id="cms-pass"
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter admin password"
                autoComplete="current-password"
                required
              />
            </div>
            <Button type="submit" variant="emerald" size="lg" className="w-full">
              Sign In to CMS Studio &rarr;
            </Button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-4 text-center">
            <Link href="/" className="text-xs font-bold text-[#0d5c3a] no-underline hover:underline">
              &larr; Return to Live Website
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const activeSection = currentPage?.sections?.[selectedSecIdx] || null;
  const sectionFields = activeSection?.fields || [];
  const groups = ['ALL', ...Array.from(new Set(sectionFields.map((f) => f.group || 'General')))];
  const visibleFields =
    activeGroupFilter === 'ALL'
      ? sectionFields
      : sectionFields.filter((f) => (f.group || 'General') === activeGroupFilter);

  const totalServicesCount =
    (servicesData.coreServices?.length || 4) + (servicesData.customServices?.length || 0);
  const newInquiriesCount = inquiriesList.filter((i) => i.status === 'new').length;

  const navGroups = [
    {
      heading: 'Workspace',
      items: [
        { id: 'overview', label: 'Dashboard Overview', shortLabel: 'Dashboard', icon: LayoutDashboard },
        {
          id: 'pages',
          label: 'Pages Visual Studio',
          shortLabel: 'Pages',
          icon: Layers,
          badge: pagesList.length,
        },
      ],
    },
    {
      heading: 'Content Collections',
      items: [
        {
          id: 'services',
          label: 'Services Manager',
          shortLabel: 'Services',
          icon: Briefcase,
          badge: totalServicesCount,
        },
        {
          id: 'projects',
          label: 'Projects Portfolio',
          shortLabel: 'Projects',
          icon: FolderKanban,
          badge: projectItems.length,
        },
        {
          id: 'gallery',
          label: 'Gallery Archive',
          shortLabel: 'Gallery',
          icon: FolderPlus,
          badge: galleryItems.length,
        },
        {
          id: 'resources',
          label: 'Resources & Docs',
          shortLabel: 'Resources',
          icon: FileText,
          badge: resourcesList.length,
        },
        {
          id: 'media',
          label: 'Media Library',
          shortLabel: 'Media',
          icon: ImageIcon,
          badge: mediaList.length,
        },
      ],
    },
    {
      heading: 'Global & Leads',
      items: [
        {
          id: 'site',
          label: 'Navbar & Footer',
          shortLabel: 'Global',
          icon: Settings,
        },
        {
          id: 'inquiries',
          label: 'Tender Inquiries',
          shortLabel: 'Inquiries',
          icon: Inbox,
          badge: inquiriesList.length,
          highlightBadge: newInquiriesCount > 0,
        },
      ],
    },
  ];

  const allNavItems = navGroups.flatMap((g) => g.items);
  const activeNavMeta = allNavItems.find((i) => i.id === activeTab) || allNavItems[0];

  const selectMenuTab = (tabId) => {
    setActiveTab(tabId);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="flex min-h-dvh bg-slate-100 text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-[1150] bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Left Vertical Dashboard Sidebar (Fixed Drawer on Mobile, Sticky Rail on Desktop) */}
      <aside
        id="cms-sidebar-drawer"
        aria-label="Admin Sidebar"
        className={cn(
          'fixed inset-y-0 left-0 z-[1200] flex flex-col border-r border-emerald-500/20 bg-[#04100b] text-white transition-all duration-200 lg:sticky lg:top-0 lg:z-[950] lg:h-dvh lg:shrink-0 lg:translate-x-0',
          mobileSidebarOpen ? 'translate-x-0 w-72 shadow-2xl' : '-translate-x-full w-72',
          sidebarCollapsed ? 'lg:w-[76px]' : 'lg:w-64'
        )}
      >
        {/* Sidebar Brand Header */}
        <div
          className={cn(
            'flex min-h-16 items-center border-b border-white/10 px-4',
            sidebarCollapsed ? 'lg:justify-center lg:px-2' : 'justify-between gap-3'
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            <img
              src="/uploads/2026/05/logo-tr.png"
              alt="Star Engineering"
              className="size-9 shrink-0 rounded-xl bg-white p-1 object-contain shadow-sm"
            />
            <div className={cn('min-w-0', sidebarCollapsed && 'lg:hidden')}>
              <div className="truncate text-sm font-extrabold tracking-tight text-white">
                Star Engineering
              </div>
              <div className="truncate font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                CMS Admin Panel
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close sidebar menu"
            className="inline-flex size-8 items-center justify-center rounded-lg bg-white/10 text-slate-300 hover:text-white lg:hidden cursor-pointer border-0"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Vertical Navigation Menu */}
        <nav
          aria-label="Dashboard Navigation"
          className="sec-dark-scroll flex-1 space-y-3.5 overflow-y-auto overscroll-y-contain px-3 py-3"
        >
          {navGroups.map((group) => (
            <div key={group.heading}>
              <div
                className={cn(
                  'mb-1.5 px-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400',
                  sidebarCollapsed && 'lg:sr-only'
                )}
              >
                {group.heading}
              </div>

              <ul className="space-y-0.5 list-none p-0 m-0">
                {group.items.map((item) => {
                  const IconComp = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => selectMenuTab(item.id)}
                        aria-current={active ? 'page' : undefined}
                        title={sidebarCollapsed ? item.label : undefined}
                        className={cn(
                          'group relative flex min-h-9 w-full items-center gap-3 rounded-xl px-3 py-1.5 text-left text-xs transition-colors cursor-pointer border-0',
                          sidebarCollapsed && 'lg:justify-center lg:px-2',
                          active
                            ? 'bg-emerald-500 font-extrabold text-[#04100b] shadow-[0_8px_20px_-6px_rgba(16,185,129,0.55)]'
                            : 'bg-transparent font-semibold text-slate-300 hover:bg-white/[0.08] hover:text-white'
                        )}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#04100b]"
                          />
                        )}
                        <IconComp
                          aria-hidden="true"
                          className={cn(
                            'size-4 shrink-0',
                            active ? 'text-[#04100b]' : 'text-emerald-400/85 group-hover:text-emerald-300'
                          )}
                        />
                        <span className={cn('flex-1 truncate', sidebarCollapsed && 'lg:sr-only')}>
                          {item.label}
                        </span>
                        {item.badge !== undefined && (
                          <span
                            className={cn(
                              'inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold',
                              sidebarCollapsed && 'lg:hidden',
                              active
                                ? 'bg-[#04100b]/15 text-[#04100b]'
                                : item.highlightBadge
                                  ? 'bg-amber-400 text-[#04100b]'
                                  : 'bg-white/10 text-slate-300'
                            )}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom Sidebar Admin Actions */}
        <div className="space-y-1.5 border-t border-white/10 p-2.5">
          <div
            className={cn(
              'flex items-center gap-2.5 rounded-xl bg-white/[0.05] px-2.5 py-2',
              sidebarCollapsed && 'lg:justify-center lg:px-2'
            )}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <div className={cn('min-w-0 flex-1', sidebarCollapsed && 'lg:hidden')}>
              <div className="truncate text-xs font-bold text-white">star_engineering</div>
              <div className="truncate text-[10px] text-emerald-400">Administrator</div>
            </div>
          </div>

          <Link
            href={currentPage?.route || '/'}
            target="_blank"
            title="Open Live Website"
            className={cn(
              'flex min-h-9 w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white no-underline transition-colors hover:bg-white/20',
              sidebarCollapsed && 'lg:px-2'
            )}
          >
            <ExternalLink className="size-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
            <span className={cn(sidebarCollapsed && 'lg:sr-only')}>Open Live Site</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className={cn(
              'flex min-h-9 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-transparent px-3 py-2 text-xs font-semibold text-slate-300 transition-colors hover:bg-red-500/15 hover:border-red-400/30 hover:text-red-200 cursor-pointer',
              sidebarCollapsed && 'lg:px-2'
            )}
          >
            <LogOut className="size-3.5 shrink-0" aria-hidden="true" />
            <span className={cn(sidebarCollapsed && 'lg:sr-only')}>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Right Main Workspace Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Slim Contextual Top Bar */}
        <header className="sticky top-0 z-[900] flex min-h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-3">
            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-expanded={mobileSidebarOpen}
              aria-controls="cms-sidebar-drawer"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 lg:hidden cursor-pointer"
            >
              <Menu className="size-4" aria-hidden="true" />
              <span>Menu</span>
            </button>

            {/* Desktop Sidebar Collapse Toggle */}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={sidebarCollapsed ? 'Expand sidebar menu' : 'Collapse sidebar menu'}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:inline-flex size-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="size-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="size-4" aria-hidden="true" />
              )}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-extrabold text-[#082117]">
                  {activeNavMeta.label}
                </span>
                {activeTab === 'pages' && currentPage && (
                  <Badge variant="emerald" className="text-[10px]">
                    {currentPage.title} ({currentPage.route})
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeTab !== 'pages' && (
              <button
                type="button"
                onClick={() => {
                  setSelectedSlug('home');
                  setActiveTab('pages');
                }}
                className="hidden sm:inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-[#0d5c3a] hover:bg-emerald-50 cursor-pointer"
              >
                <Sliders className="size-3.5" aria-hidden="true" />
                <span>Visual Page Editor</span>
              </button>
            )}
            <Link
              href={currentPage?.route || '/'}
              target="_blank"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[#082117] px-3.5 py-1.5 text-xs font-bold text-white no-underline hover:bg-[#0d5c3a]"
            >
              <span>View Live</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </header>

        {/* Toast */}
        {statusMsg && (
          <div
            role="status"
            aria-live="polite"
            className={cn(
              'fixed right-6 bottom-6 z-[2000] flex items-center gap-2.5 rounded-2xl px-5 py-3.5 text-sm font-bold text-white shadow-2xl',
              statusMsg.type === 'error' ? 'bg-red-700' : 'bg-[#0d5c3a]'
            )}
          >
            <CheckCircle2 className="size-4" />
            <span>{statusMsg.text}</span>
          </div>
        )}

        <main className="flex flex-1 flex-col">

      {/* TAB 0: CENTRALIZED DASHBOARD OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="mx-auto w-full max-w-6xl space-y-8 p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#082117] p-7 text-white shadow-xl bg-architectural-grid-dark">
            <div>
              <Badge variant="dark" className="mb-2.5 text-emerald-300">
                Public Website Clean • All Admin Tools Centralized Here
              </Badge>
              <h1 className="font-serif text-3xl font-bold text-white sm:text-4xl">
                Star Engineering CMS Dashboard
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
                Manage every page section, hero ticker, button color, engineering service, portfolio project, gallery photo, navbar/footer setting, and customer tender inquiry from one dashboard.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedSlug('home');
                  setActiveTab('pages');
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-[#04100b] shadow-md hover:bg-emerald-400 cursor-pointer border-0"
              >
                <Sliders className="size-3.5" />
                <span>Edit Home Page</span>
              </button>
              <Link
                href="/"
                target="_blank"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-bold text-white no-underline hover:bg-white/20"
              >
                <span>View Clean Live Site</span>
                <ExternalLink className="size-3.5" />
              </Link>
            </div>
          </div>

          {/* Quick Action Manager Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {[
              {
                tab: 'services',
                title: 'Services Manager',
                stat: `${(servicesData.coreServices?.length || 4) + (servicesData.customServices?.length || 0)} Services`,
                desc: 'Add divisions, generate /services/<slug> pages, and sync Navbar.',
                cta: '+ Manage Services',
              },
              {
                tab: 'projects',
                title: 'Projects Manager',
                stat: `${projectItems.length} Projects`,
                desc: 'Publish or remove executed portfolio projects across 4 divisions.',
                cta: '+ Manage Projects',
              },
              {
                tab: 'gallery',
                title: 'Gallery Manager',
                stat: `${galleryItems.length} Photos`,
                desc: 'Upload field supervision photos with live category filters.',
                cta: '+ Manage Photos',
              },
              {
                tab: 'resources',
                title: 'Resources & Docs',
                stat: `${resourcesList.length} Documents`,
                desc: 'Upload PDFs, checklists & specs for customers to read or download.',
                cta: '+ Upload Document',
              },
              {
                tab: 'site',
                title: 'Navbar & Footer',
                stat: 'Global Brand',
                desc: 'Edit logo, tagline, hotline, CTA colors & compliance badges.',
                cta: 'Global Settings',
              },
            ].map((card) => (
              <Card
                key={card.tab}
                className="flex flex-col justify-between border-slate-200/90 bg-white p-5 shadow-sm hover:border-emerald-500/45"
              >
                <div>
                  <Badge variant="emerald" className="mb-2.5 text-[10px]">
                    {card.stat}
                  </Badge>
                  <h2 className="font-serif text-xl font-bold text-[#082117]">{card.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{card.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab(card.tab)}
                  className="mt-4 inline-flex min-h-9 w-full items-center justify-center rounded-xl bg-[#082117] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0d5c3a] cursor-pointer border-0"
                >
                  {card.cta}
                </button>
              </Card>
            ))}
          </div>

          {/* All Website Pages Quick Visual Editor Grid */}
          <Card className="p-6 sm:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#082117]">
                  All Website Pages ({pagesList.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Select any page below to open the live Split-Screen Visual Inspector and edit every heading, text, image, ticker item, and button color.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('media')}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <ImageIcon className="size-3.5 text-[#0d5c3a]" />
                  <span>Media Library ({mediaList.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('inquiries')}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Inbox className="size-3.5 text-[#0d5c3a]" />
                  <span>Tender Inbox ({inquiriesList.length})</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pagesList.map((pg) => (
                <div
                  key={pg.slug}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-colors hover:border-emerald-500/45 hover:bg-white"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-[#082117]">{pg.title}</div>
                    <div className="font-mono text-[11px] text-slate-500">
                      {pg.route} • {pg.sectionCount} sections
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSlug(pg.slug);
                      setActiveTab('pages');
                    }}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#0d5c3a] px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer border-0"
                  >
                    <Sliders className="size-3" />
                    <span>Edit</span>
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* TAB 1: PAGE & COMPONENT VISUAL EDITOR */}
      {activeTab === 'pages' && (
        <div className="flex flex-1 min-h-[calc(100dvh-56px)]">
          {/* Inspector Sidebar */}
          {previewMode !== 'preview' && (
            <aside
              className={cn(
                'sticky top-14 flex h-[calc(100dvh-56px)] flex-col border-r border-slate-200 bg-white',
                previewMode === 'editor' ? 'w-full' : 'w-[390px] xl:w-[430px] shrink-0'
              )}
            >
              <div className="border-b border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      1. Page
                    </label>
                    <select
                      value={selectedSlug}
                      onChange={(e) => setSelectedSlug(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-900"
                    >
                      {pagesList.map((p) => (
                        <option key={p.slug} value={p.slug}>
                          {p.title} ({p.route})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      2. Section
                    </label>
                    <select
                      value={selectedSecIdx}
                      onChange={(e) => {
                        setSelectedSecIdx(Number(e.target.value));
                        setActiveGroupFilter('ALL');
                      }}
                      className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-[#0d5c3a]"
                    >
                      {(currentPage?.sections || []).map((sec, idx) => (
                        <option key={sec.id} value={idx}>
                          {sec.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="emerald"
                    onClick={handleSavePage}
                    disabled={saving}
                    className="flex-1 h-10 text-xs"
                  >
                    <Save className="size-3.5" />
                    <span>{saving ? 'Saving...' : `Save "${currentPage?.title || 'Page'}"`}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleResetPage}
                    disabled={saving}
                    title="Reset page to factory defaults"
                  >
                    <RotateCcw className="size-3.5" />
                  </Button>
                </div>
              </div>

              {/* Group Filter Bar */}
              <div className="sec-light-scroll flex gap-1.5 overflow-x-auto border-b border-slate-200 px-4 py-2.5 bg-white">
                {groups.map((grp) => (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setActiveGroupFilter(grp)}
                    className={cn(
                      'whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer border-0',
                      activeGroupFilter === grp
                        ? 'bg-[#082117] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    )}
                  >
                    {grp}
                  </button>
                ))}
              </div>

              {/* Scrollable Field Controls */}
              <div className="sec-light-scroll flex-1 space-y-4 overflow-y-auto p-4">
                {visibleFields.map((field) => {
                  const rawVal = activeSection?.settings?.[field.key];

                  if (field.type === 'image') {
                    const imgUrl = typeof rawVal === 'string' ? rawVal : rawVal?.url || '';
                    return (
                      <div
                        key={field.key}
                        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5"
                      >
                        <label className="block text-xs font-bold text-slate-800">{field.label}</label>
                        {imgUrl && (
                          <div className="h-28 overflow-hidden rounded-xl bg-[#082117]">
                            <img src={imgUrl} alt={field.label} className="h-full w-full object-cover" />
                          </div>
                        )}
                        <Button
                          type="button"
                          variant="default"
                          size="sm"
                          onClick={() => setMediaModalField({ type: 'section', key: field.key })}
                          className="w-full"
                        >
                          <ImageIcon className="size-3.5" />
                          <span>Choose / Upload Image</span>
                        </Button>
                        <Input
                          type="text"
                          value={imgUrl}
                          onChange={(e) => updateSectionField(field.key, { url: e.target.value, id: '' })}
                          placeholder="Image URL..."
                          className="h-9 text-xs"
                        />
                      </div>
                    );
                  }

                  if (field.type === 'color') {
                    const colorVal = rawVal || '';
                    return (
                      <div
                        key={field.key}
                        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5"
                      >
                        <label className="block text-xs font-bold text-slate-800">{field.label}</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={/^#[0-9a-fA-F]{6}$/.test(colorVal) ? colorVal : '#0d5c3a'}
                            onChange={(e) => updateSectionField(field.key, e.target.value)}
                            className="h-9 w-11 cursor-pointer rounded-lg border border-slate-300 bg-white p-0.5"
                          />
                          <Input
                            type="text"
                            value={colorVal}
                            onChange={(e) => updateSectionField(field.key, e.target.value)}
                            placeholder="#0d5c3a or default"
                            className="h-9 flex-1 font-mono text-xs"
                          />
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {BRAND_SWATCHES.map((sw) => (
                            <button
                              key={sw}
                              type="button"
                              onClick={() => updateSectionField(field.key, sw)}
                              title={sw}
                              style={{ backgroundColor: sw }}
                              className={cn(
                                'size-6 rounded-md border cursor-pointer',
                                colorVal === sw ? 'ring-2 ring-slate-900 border-white' : 'border-slate-300'
                              )}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (field.type === 'textarea') {
                    return (
                      <div key={field.key}>
                        <label className="mb-1.5 block text-xs font-bold text-slate-700">
                          {field.label}
                        </label>
                        <Textarea
                          rows={3}
                          value={rawVal ?? ''}
                          onChange={(e) => updateSectionField(field.key, e.target.value)}
                          className="text-xs"
                        />
                      </div>
                    );
                  }

                  return (
                    <div key={field.key}>
                      <label className="mb-1.5 block text-xs font-bold text-slate-700">
                        {field.label}
                      </label>
                      <Input
                        type="text"
                        value={rawVal ?? ''}
                        onChange={(e) => updateSectionField(field.key, e.target.value)}
                        className="h-10 text-xs"
                      />
                    </div>
                  );
                })}
              </div>
            </aside>
          )}

          {/* Live Redesigned Preview Canvas */}
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-200/70 px-5 py-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <span className="size-2 rounded-full bg-emerald-500" />
                <span>
                  Live Redesigned Preview: {currentPage?.title} &mdash; {activeSection?.title}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'split', label: 'Split', icon: Columns },
                  { id: 'editor', label: 'Inspector', icon: Sliders },
                  { id: 'preview', label: 'Full Preview', icon: Eye },
                ].map((m) => {
                  const IconComp = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPreviewMode(m.id)}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer',
                        previewMode === m.id
                          ? 'border-[#082117] bg-[#082117] text-white'
                          : 'border-slate-300 bg-white text-slate-700'
                      )}
                    >
                      <IconComp className="size-3" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {previewMode !== 'editor' && (
              <div className="flex-1 overflow-y-auto bg-background">
                <PageRenderer page={currentPage} hideCmsFloatingBtn={true} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: SERVICES MANAGER (TABLE + ADD / EDIT / DELETE ENGINEERING SERVICES) */}
      {activeTab === 'services' && (() => {
        const allServices = [
          ...(servicesData.coreServices || []),
          ...(servicesData.customServices || []),
        ];
        const filteredServices = allServices.filter((srv) => {
          const q = serviceSearch.trim().toLowerCase();
          if (!q) return true;
          return (
            (srv.title || '').toLowerCase().includes(q) ||
            (srv.badge || '').toLowerCase().includes(q) ||
            (srv.slug || '').toLowerCase().includes(q) ||
            (srv.desc || '').toLowerCase().includes(q)
          );
        });

        return (
          <div className="mx-auto w-full max-w-7xl space-y-6 p-6 sm:p-10">
            {/* Top Bar */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <Badge variant="emerald" className="mb-2">
                  Neon PostgreSQL • Full Service CRUD
                </Badge>
                <h2 className="font-serif text-3xl font-bold text-[#082117]">
                  Engineering Services ({allServices.length})
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Add, edit, update, or remove engineering divisions directly in the database. Updates sync to{' '}
                  <code>/services</code>, detail pages, and the navigation menu.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/services"
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0d5c3a] no-underline hover:bg-emerald-50"
                >
                  <span>View /services</span>
                  <ExternalLink className="size-3.5" />
                </Link>
                <Button
                  type="button"
                  variant="emerald"
                  onClick={() => (showServiceForm && !editingServiceSlug ? resetServiceForm() : openAddServiceForm())}
                >
                  <PlusCircle className="size-4" />
                  <span>{showServiceForm && !editingServiceSlug ? 'Close Form' : 'Add New Service'}</span>
                </Button>
              </div>
            </div>

            {/* Add / Edit Service Panel */}
            {showServiceForm && (
              <Card id="cms-service-form-card" className="border-emerald-200 bg-white p-6 sm:p-8 shadow-md">
                <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <Badge variant={editingServiceSlug ? 'secondary' : 'emerald'} className="mb-2">
                      {editingServiceSlug
                        ? editingServiceIsCore
                          ? 'Editing Core Flagship Division'
                          : 'Editing Custom Service'
                        : 'Auto-Creates Card + Detail Page + Navbar Link'}
                    </Badge>
                    <h3
                      id="cms-add-service-title"
                      className="font-serif text-2xl font-bold text-[#082117]"
                    >
                      {editingServiceSlug ? `Edit Service: ${newService.title || editingServiceSlug}` : 'Add New Engineering Service'}
                    </h3>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={resetServiceForm}>
                    <X className="size-3.5" />
                    <span>Cancel</span>
                  </Button>
                </div>

                <form
                  aria-labelledby="cms-add-service-title"
                  onSubmit={handleSaveService}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label htmlFor="srv-title" className="mb-1 block text-xs font-bold text-slate-800">
                        Service Title <span aria-hidden="true">*</span>
                      </label>
                      <Input
                        id="srv-title"
                        name="title"
                        required
                        value={newService.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewService((prev) => ({
                            ...prev,
                            title: val,
                            slug: editingServiceSlug || prev.slugTouched ? prev.slug : slugifyClient(val),
                          }));
                        }}
                        placeholder="e.g. Fire Protection & MEP Systems"
                      />
                    </div>

                    <div>
                      <label htmlFor="srv-badge" className="mb-1 block text-xs font-bold text-slate-800">
                        Division Short Badge
                      </label>
                      <Input
                        id="srv-badge"
                        name="badge"
                        value={newService.badge}
                        onChange={(e) => setNewService((prev) => ({ ...prev, badge: e.target.value }))}
                        placeholder="e.g. Fire & MEP"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label htmlFor="srv-slug" className="mb-1 block text-xs font-bold text-slate-800">
                        URL Slug (lowercase-dashes) <span aria-hidden="true">*</span>
                      </label>
                      <Input
                        id="srv-slug"
                        name="slug"
                        required
                        disabled={Boolean(editingServiceSlug)}
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        aria-describedby="srv-slug-help"
                        value={newService.slug}
                        onChange={(e) =>
                          setNewService((prev) => ({
                            ...prev,
                            slug: slugifyClient(e.target.value),
                            slugTouched: true,
                          }))
                        }
                        placeholder="fire-protection-mep"
                        className="font-mono text-xs disabled:bg-slate-100 disabled:text-slate-500"
                      />
                      <span id="srv-slug-help" className="mt-1 block font-mono text-[11px] text-emerald-700">
                        /services/{newService.slug || 'your-service-slug'}
                      </span>
                    </div>

                    <div>
                      <label htmlFor="srv-wa" className="mb-1 block text-xs font-bold text-slate-800">
                        WhatsApp Inquiry URL
                      </label>
                      <Input
                        id="srv-wa"
                        name="waUrl"
                        value={newService.waUrl}
                        onChange={(e) => setNewService((prev) => ({ ...prev, waUrl: e.target.value }))}
                        placeholder="https://wa.me/+8801406080220"
                        className="text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label htmlFor="srv-img" className="mb-1 block text-xs font-bold text-slate-800">
                        Service Cover Photo
                      </label>
                      {newService.img && (
                        <div className="mb-2.5 h-32 overflow-hidden rounded-2xl bg-[#082117]">
                          <img
                            src={newService.img}
                            alt="Service preview"
                            className="block h-full w-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="default"
                          size="sm"
                          onClick={() => setMediaModalField({ type: 'newServiceImg' })}
                          className="shrink-0"
                        >
                          <Upload className="size-3.5" />
                          <span>Choose / Upload Photo</span>
                        </Button>
                        <Input
                          id="srv-img"
                          name="img"
                          autoCorrect="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          value={newService.img}
                          onChange={(e) => setNewService((prev) => ({ ...prev, img: e.target.value }))}
                          placeholder="/uploads/... or Cloudinary URL"
                          className="h-9 text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="srv-desc" className="mb-1 block text-xs font-bold text-slate-800">
                        Service Overview Summary <span aria-hidden="true">*</span>
                      </label>
                      <RichTextEditor
                        id="srv-desc"
                        required
                        minHeight={132}
                        value={newService.desc}
                        onChange={(val) => setNewService((prev) => ({ ...prev, desc: val }))}
                        placeholder="Describe scope, engineering standards, and turnkey deliverables..."
                      />
                    </div>
                  </div>

                  <fieldset className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                    <legend className="px-1.5 text-xs font-bold text-slate-800">
                      Primary Button Accent Color
                    </legend>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <input
                        id="srv-accent"
                        name="accentColor"
                        type="color"
                        aria-label="Custom hex color"
                        value={newService.accentColor}
                        onChange={(e) =>
                          setNewService((prev) => ({ ...prev, accentColor: e.target.value }))
                        }
                        className="h-8 w-10 cursor-pointer rounded-lg border border-slate-300 bg-white p-0.5"
                      />
                      {BRAND_SWATCHES.filter((sw) => sw !== '#ffffff').map((sw) => (
                        <button
                          key={sw}
                          type="button"
                          onClick={() => setNewService((prev) => ({ ...prev, accentColor: sw }))}
                          style={{ backgroundColor: sw }}
                          title={sw}
                          className={cn(
                            'size-7 rounded-lg border cursor-pointer',
                            newService.accentColor === sw
                              ? 'ring-2 ring-slate-900 border-white'
                              : 'border-slate-300'
                          )}
                        />
                      ))}
                    </div>
                  </fieldset>

                  {!editingServiceSlug && (
                    <fieldset className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5">
                      <legend className="px-1.5 text-xs font-bold text-slate-800">
                        Optional Key Sub-Capabilities (Editable Later in Pages Studio)
                      </legend>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <div>
                          <label htmlFor="srv-cap1" className="mb-1 block text-[11px] font-semibold text-slate-700">
                            Capability 1 Title
                          </label>
                          <Input
                            id="srv-cap1"
                            name="cap1Title"
                            value={newService.cap1Title}
                            onChange={(e) =>
                              setNewService((prev) => ({ ...prev, cap1Title: e.target.value }))
                            }
                            placeholder="e.g. Design & BOQ"
                            className="h-9 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="srv-cap2" className="mb-1 block text-[11px] font-semibold text-slate-700">
                            Capability 2 Title
                          </label>
                          <Input
                            id="srv-cap2"
                            name="cap2Title"
                            value={newService.cap2Title}
                            onChange={(e) =>
                              setNewService((prev) => ({ ...prev, cap2Title: e.target.value }))
                            }
                            placeholder="e.g. Turnkey Supply"
                            className="h-9 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="srv-cap3" className="mb-1 block text-[11px] font-semibold text-slate-700">
                            Capability 3 Title
                          </label>
                          <Input
                            id="srv-cap3"
                            name="cap3Title"
                            value={newService.cap3Title}
                            onChange={(e) =>
                              setNewService((prev) => ({ ...prev, cap3Title: e.target.value }))
                            }
                            placeholder="e.g. QA & Handover"
                            className="h-9 text-xs"
                          />
                        </div>
                      </div>
                    </fieldset>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={resetServiceForm}>
                      Cancel
                    </Button>
                    <Button type="submit" variant="emerald" disabled={saving}>
                      {editingServiceSlug ? <Save className="size-4" /> : <PlusCircle className="size-4" />}
                      <span>
                        {saving
                          ? editingServiceSlug
                            ? 'Updating Service...'
                            : 'Publishing Service...'
                          : editingServiceSlug
                            ? 'Save Service Changes'
                            : 'Publish New Service & Detail Page'}
                      </span>
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            {/* Services Data Table */}
            <Card className="p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="relative w-full max-w-sm">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="search"
                    value={serviceSearch}
                    onChange={(e) => setServiceSearch(e.target.value)}
                    placeholder="Search services by title, badge, or slug..."
                    className="h-9 pl-9 text-xs"
                  />
                </div>
                <span className="text-xs font-medium text-slate-500">
                  Showing {filteredServices.length} of {allServices.length} services
                </span>
              </div>

              <div
                tabIndex={0}
                role="region"
                aria-labelledby="cms-services-table-caption"
                className="cms-table-wrapper sec-light-scroll"
              >
                <table
                  className="cms-responsive-table"
                  style={{
                    '--col-2': '"Type & Badge"',
                    '--col-3': '"Route & Overview"',
                    '--col-4': '"Actions"',
                  }}
                >
                  <caption id="cms-services-table-caption">
                    Active Star Engineering Services Directory
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Service</th>
                      <th scope="col">Type &amp; Badge</th>
                      <th scope="col">Route &amp; Overview</th>
                      <th scope="col" className="text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredServices.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-10 text-center text-sm text-slate-500">
                          No services match your search.
                        </td>
                      </tr>
                    ) : (
                      filteredServices.map((srv) => (
                        <tr
                          key={srv.slug}
                          className={editingServiceSlug === srv.slug ? 'bg-emerald-50/50' : ''}
                        >
                          <th scope="row" className="min-w-[230px]">
                            <div className="flex items-center gap-3">
                              <div className="h-12 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-[#082117]">
                                {srv.img ? (
                                  <img
                                    src={srv.img}
                                    alt={srv.title}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-emerald-400">
                                    <Briefcase className="size-4" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span
                                    className="inline-block size-2.5 shrink-0 rounded-full border border-slate-200"
                                    style={{ backgroundColor: srv.accentColor || '#0d5c3a' }}
                                    title={`Accent: ${srv.accentColor || '#0d5c3a'}`}
                                  />
                                  <span className="font-serif text-sm font-bold text-[#082117]">
                                    {srv.title}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </th>

                          <td className="whitespace-nowrap">
                            <div className="flex flex-col items-start gap-1.5">
                              <Badge variant={srv.isCore ? 'secondary' : 'emerald'} className="text-[10px]">
                                {srv.isCore ? 'Core Division' : 'Custom Service'}
                              </Badge>
                              <span className="text-xs font-medium text-slate-600">
                                {srv.badge || 'Specialized Division'}
                              </span>
                            </div>
                          </td>

                          <td className="max-w-xs">
                            <div className="font-mono text-[11px] font-semibold text-emerald-700">
                              {srv.route}
                            </div>
                            {stripHtmlToText(srv.desc) && (
                              <p className="mt-1 line-clamp-2 text-xs text-slate-600 m-0">
                                {stripHtmlToText(srv.desc)}
                              </p>
                            )}
                          </td>

                          <td className="w-px whitespace-nowrap">
                            <div className="flex flex-nowrap items-center justify-end gap-1.5">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => startEditService(srv)}
                                disabled={saving}
                                className="h-8 shrink-0 whitespace-nowrap px-2.5 text-xs"
                              >
                                <Pencil className="size-3.5 text-[#0d5c3a]" />
                                <span>Edit</span>
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedSlug(srv.slug);
                                  setActiveTab('pages');
                                }}
                                className="h-8 shrink-0 whitespace-nowrap px-2.5 text-xs"
                                title="Edit all 6 sections of this service detail page"
                              >
                                <Sliders className="size-3.5 text-slate-600" />
                                <span>Sections</span>
                              </Button>
                              <Link
                                href={srv.route}
                                target="_blank"
                                className="inline-flex h-8 shrink-0 items-center justify-center rounded-xl bg-[#082117] px-2.5 text-xs font-bold text-white no-underline hover:bg-[#0d5c3a]"
                                title="Open live service page"
                              >
                                <ExternalLink className="size-3.5" />
                              </Link>
                              {!srv.isCore && (
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => handleDeleteService(srv.slug, srv.title)}
                                  disabled={saving}
                                  className="h-8 shrink-0 whitespace-nowrap px-2.5 text-xs"
                                  title="Delete custom service"
                                >
                                  <Trash2 className="size-3.5" />
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        );
      })()}

      {/* TAB: GALLERY MANAGER (TABLE + ADD / EDIT / DELETE SITE GALLERY PHOTOS) */}
      {activeTab === 'gallery' && (() => {
        const filteredGallery = galleryItems.filter((gItem) => {
          const matchesCat =
            galleryCategoryFilter === 'all' || gItem.cat === galleryCategoryFilter;
          const q = gallerySearch.trim().toLowerCase();
          const matchesSearch =
            !q ||
            (gItem.title || '').toLowerCase().includes(q) ||
            (gItem.tag || '').toLowerCase().includes(q) ||
            (gItem.desc || '').toLowerCase().includes(q) ||
            (gItem.cat || '').toLowerCase().includes(q);
          return matchesCat && matchesSearch;
        });

        return (
          <div className="mx-auto w-full max-w-7xl space-y-6 p-6 sm:p-10">
            {/* Top Bar */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <Badge variant="emerald" className="mb-2">
                  Neon PostgreSQL • Live /gallery Sync
                </Badge>
                <h2 className="font-serif text-3xl font-bold text-[#082117]">
                  Gallery Manager ({galleryItems.length})
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Add, edit, update, or remove site photographs directly in Neon PostgreSQL. Changes reflect immediately on{' '}
                  <code>/gallery</code>.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/gallery"
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0d5c3a] no-underline hover:bg-emerald-50"
                >
                  <span>View /gallery</span>
                  <ExternalLink className="size-3.5" />
                </Link>
                <Button
                  type="button"
                  variant="emerald"
                  onClick={() => (showGalleryForm && !editingGalleryId ? resetGalleryForm() : openAddGalleryForm())}
                >
                  <PlusCircle className="size-4" />
                  <span>{showGalleryForm && !editingGalleryId ? 'Close Form' : 'Add Gallery Photo'}</span>
                </Button>
              </div>
            </div>

            {/* Add / Edit Gallery Form Panel */}
            {showGalleryForm && (
              <Card id="cms-gallery-form-card" className="border-emerald-200 bg-white p-6 sm:p-8 shadow-md">
                <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <Badge variant={editingGalleryId ? 'secondary' : 'emerald'} className="mb-2">
                      {editingGalleryId ? 'Editing Existing Gallery Record' : 'Live Filter & Lightbox Sync'}
                    </Badge>
                    <h3
                      id="cms-add-gallery-title"
                      className="font-serif text-2xl font-bold text-[#082117]"
                    >
                      {editingGalleryId ? `Edit Photo: ${newGallery.title || editingGalleryId}` : 'Add New Gallery Photo'}
                    </h3>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={resetGalleryForm}>
                    <X className="size-3.5" />
                    <span>Cancel</span>
                  </Button>
                </div>

                <form
                  aria-labelledby="cms-add-gallery-title"
                  onSubmit={handleSaveGalleryItem}
                  className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                  {/* Left: Photo Preview & Picker */}
                  <div className="space-y-3 lg:col-span-5">
                    <label htmlFor="gal-img" className="block text-xs font-bold text-slate-800">
                      Photograph <span aria-hidden="true">*</span>
                    </label>
                    {newGallery.img ? (
                      <div className="h-48 overflow-hidden rounded-2xl border border-slate-200 bg-[#082117]">
                        <img
                          src={newGallery.img}
                          alt="Gallery photo preview"
                          className="block h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-36 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-xs font-medium text-slate-400">
                        No photo selected yet
                      </div>
                    )}
                    <Button
                      type="button"
                      variant="default"
                      onClick={() => setMediaModalField({ type: 'newGalleryImg' })}
                      className="w-full"
                    >
                      <Upload className="size-3.5" />
                      <span>Choose / Upload Photo</span>
                    </Button>
                    <Input
                      id="gal-img"
                      name="img"
                      required
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={newGallery.img}
                      onChange={(e) => setNewGallery((prev) => ({ ...prev, img: e.target.value }))}
                      placeholder="/uploads/... or Cloudinary URL"
                      className="h-9 text-xs"
                    />
                  </div>

                  {/* Right: Details */}
                  <div className="space-y-4 lg:col-span-7">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="gal-title" className="mb-1 block text-xs font-bold text-slate-800">
                          Photo Title <span aria-hidden="true">*</span>
                        </label>
                        <Input
                          id="gal-title"
                          name="title"
                          required
                          value={newGallery.title}
                          onChange={(e) => setNewGallery((prev) => ({ ...prev, title: e.target.value }))}
                          placeholder="e.g. ISO Class 7 Cleanroom Airlock"
                        />
                      </div>

                      <div>
                        <label htmlFor="gal-tag" className="mb-1 block text-xs font-bold text-slate-800">
                          Card Overlay Badge Text
                        </label>
                        <Input
                          id="gal-tag"
                          name="tag"
                          value={newGallery.tag}
                          onChange={(e) => setNewGallery((prev) => ({ ...prev, tag: e.target.value }))}
                          placeholder="Civil & RCC"
                        />
                      </div>
                    </div>

                    <fieldset className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                      <legend className="px-1.5 text-xs font-bold text-slate-800">
                        Filter Category <span aria-hidden="true">*</span>
                      </legend>
                      <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
                        {GALLERY_CATEGORY_OPTIONS.map((opt) => (
                          <div
                            key={opt.id}
                            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2"
                          >
                            <input
                              type="radio"
                              id={`gal-cat-${opt.id}`}
                              name="gallery_cat"
                              value={opt.id}
                              checked={newGallery.cat === opt.id}
                              onChange={() =>
                                setNewGallery((prev) => ({
                                  ...prev,
                                  cat: opt.id,
                                  tag: prev.tag && editingGalleryId ? prev.tag : opt.label,
                                }))
                              }
                              className="size-4 accent-[#0d5c3a] cursor-pointer"
                            />
                            <label
                              htmlFor={`gal-cat-${opt.id}`}
                              className="text-xs font-semibold text-slate-800 cursor-pointer"
                            >
                              {opt.label}
                            </label>
                          </div>
                        ))}
                      </div>
                    </fieldset>

                    <div>
                      <label htmlFor="gal-desc" className="mb-1 block text-xs font-bold text-slate-800">
                        Caption / Site Scope Description
                      </label>
                      <RichTextEditor
                        id="gal-desc"
                        minHeight={116}
                        value={newGallery.desc}
                        onChange={(val) => setNewGallery((prev) => ({ ...prev, desc: val }))}
                        placeholder="Describe engineering details, location, or materials..."
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                      <Button type="button" variant="outline" onClick={resetGalleryForm}>
                        Cancel
                      </Button>
                      <Button type="submit" variant="emerald" disabled={saving}>
                        {editingGalleryId ? <Save className="size-4" /> : <PlusCircle className="size-4" />}
                        <span>
                          {saving
                            ? editingGalleryId
                              ? 'Updating Photo...'
                              : 'Adding Photo...'
                            : editingGalleryId
                              ? 'Save Gallery Changes'
                              : 'Add Photo to Live Gallery'}
                        </span>
                      </Button>
                    </div>
                  </div>
                </form>
              </Card>
            )}

            {/* Gallery Data Table */}
            <Card className="p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setGalleryCategoryFilter('all')}
                    className={cn(
                      'rounded-full px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                      galleryCategoryFilter === 'all'
                        ? 'bg-[#082117] text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    )}
                  >
                    All ({galleryItems.length})
                  </button>
                  {GALLERY_CATEGORY_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGalleryCategoryFilter(opt.id)}
                      className={cn(
                        'rounded-full px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                        galleryCategoryFilter === opt.id
                          ? 'bg-[#0d5c3a] text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full max-w-xs">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="search"
                    value={gallerySearch}
                    onChange={(e) => setGallerySearch(e.target.value)}
                    placeholder="Search gallery photos..."
                    className="h-9 pl-9 text-xs"
                  />
                </div>
              </div>

              <div
                tabIndex={0}
                role="region"
                aria-labelledby="cms-gallery-table-caption"
                className="cms-table-wrapper sec-light-scroll"
              >
                <table
                  className="cms-responsive-table"
                  style={{
                    '--col-2': '"Category & Badge"',
                    '--col-3': '"Description"',
                    '--col-4': '"Actions"',
                  }}
                >
                  <caption id="cms-gallery-table-caption">
                    Published Site Gallery Photographs
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Photo &amp; Title</th>
                      <th scope="col">Category &amp; Badge</th>
                      <th scope="col">Description</th>
                      <th scope="col" className="text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredGallery.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-10 text-center text-sm text-slate-500">
                          No gallery photos found. Click &ldquo;Add Gallery Photo&rdquo; to publish one.
                        </td>
                      </tr>
                    ) : (
                      filteredGallery.map((gItem) => (
                        <tr
                          key={gItem.id}
                          className={editingGalleryId === gItem.id ? 'bg-emerald-50/50' : ''}
                        >
                          <th scope="row" className="min-w-[240px]">
                            <div className="flex items-center gap-3">
                              <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-[#082117]">
                                <img
                                  src={gItem.img}
                                  alt={gItem.title}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="font-serif text-sm font-bold text-[#082117]">
                                  {gItem.title}
                                </div>
                                <div className="mt-0.5 truncate max-w-[220px] font-mono text-[10px] text-slate-400">
                                  {gItem.img}
                                </div>
                              </div>
                            </div>
                          </th>

                          <td className="whitespace-nowrap">
                            <div className="flex flex-col items-start gap-1">
                              <Badge variant="emerald" className="text-[10px]">
                                {gItem.tag}
                              </Badge>
                              <span className="font-mono text-[10px] uppercase text-slate-500">
                                Filter: {gItem.cat}
                              </span>
                            </div>
                          </td>

                          <td className="max-w-xs">
                            <p className="line-clamp-2 text-xs text-slate-600 m-0">
                              {stripHtmlToText(gItem.desc) || (
                                <span className="italic text-slate-400">No caption</span>
                              )}
                            </p>
                          </td>

                          <td className="w-px whitespace-nowrap">
                            <div className="flex flex-nowrap items-center justify-end gap-1.5">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => startEditGalleryItem(gItem)}
                                disabled={saving}
                                className="h-8 shrink-0 whitespace-nowrap px-2.5 text-xs"
                              >
                                <Pencil className="size-3.5 text-[#0d5c3a]" />
                                <span>Edit</span>
                              </Button>
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteGalleryItem(gItem.id, gItem.title)}
                                disabled={saving}
                                className="h-8 shrink-0 whitespace-nowrap px-2.5 text-xs"
                              >
                                <Trash2 className="size-3.5" />
                                <span>Delete</span>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        );
      })()}

      {/* TAB: PROJECTS MANAGER (TABLE + ADD / EDIT / DELETE PORTFOLIO PROJECTS) */}
      {activeTab === 'projects' && (() => {
        const filteredProjects = projectItems.filter((pItem) => {
          const matchesCat =
            projectCategoryFilter === 'all' || pItem.cat === projectCategoryFilter;
          const q = projectSearch.trim().toLowerCase();
          const matchesSearch =
            !q ||
            (pItem.title || '').toLowerCase().includes(q) ||
            (pItem.badge || '').toLowerCase().includes(q) ||
            (pItem.desc || '').toLowerCase().includes(q) ||
            (pItem.cat || '').toLowerCase().includes(q);
          return matchesCat && matchesSearch;
        });

        return (
          <div className="mx-auto w-full max-w-7xl space-y-6 p-6 sm:p-10">
            {/* Top Bar */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <Badge variant="emerald" className="mb-2">
                  Neon PostgreSQL • Live /projects Portfolio Sync
                </Badge>
                <h2 className="font-serif text-3xl font-bold text-[#082117]">
                  Projects Portfolio ({projectItems.length})
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Add, edit, update, or remove completed and ongoing engineering projects directly in Neon PostgreSQL.
                  Changes appear immediately on <code>/projects</code>. (To edit the 3 Featured Projects on Home, open Home &rarr; Section 4 in Pages.)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/projects"
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0d5c3a] no-underline hover:bg-emerald-50"
                >
                  <span>View /projects</span>
                  <ExternalLink className="size-3.5" />
                </Link>
                <Button
                  type="button"
                  variant="emerald"
                  onClick={() => (showProjectForm && !editingProjectId ? resetProjectForm() : openAddProjectForm())}
                >
                  <PlusCircle className="size-4" />
                  <span>{showProjectForm && !editingProjectId ? 'Close Form' : 'Add Portfolio Project'}</span>
                </Button>
              </div>
            </div>

            {/* Add / Edit Project Form Panel */}
            {showProjectForm && (
              <Card id="cms-project-form-card" className="border-emerald-200 bg-white p-6 sm:p-8 shadow-md">
                <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <Badge variant={editingProjectId ? 'secondary' : 'emerald'} className="mb-2">
                      {editingProjectId ? 'Editing Existing Portfolio Record' : 'Live /projects Portfolio Sync'}
                    </Badge>
                    <h3
                      id="cms-add-project-title"
                      className="font-serif text-2xl font-bold text-[#082117]"
                    >
                      {editingProjectId ? `Edit Project: ${newProject.title || editingProjectId}` : 'Add Portfolio Project'}
                    </h3>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={resetProjectForm}>
                    <X className="size-3.5" />
                    <span>Cancel</span>
                  </Button>
                </div>

                <form
                  aria-labelledby="cms-add-project-title"
                  onSubmit={handleSaveProjectItem}
                  className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                  {/* Left: Project Photo */}
                  <div className="space-y-3 lg:col-span-5">
                    <label htmlFor="prj-img" className="block text-xs font-bold text-slate-800">
                      Project Photo <span aria-hidden="true">*</span>
                    </label>
                    {newProject.img ? (
                      <div className="h-48 overflow-hidden rounded-2xl border border-slate-200 bg-[#082117]">
                        <img
                          src={newProject.img}
                          alt="Project preview"
                          className="block h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-36 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-xs font-medium text-slate-400">
                        No project photo selected yet
                      </div>
                    )}
                    <Button
                      type="button"
                      variant="default"
                      onClick={() => setMediaModalField({ type: 'newProjectImg' })}
                      className="w-full"
                    >
                      <Upload className="size-3.5" />
                      <span>Choose / Upload Photo</span>
                    </Button>
                    <Input
                      id="prj-img"
                      name="img"
                      required
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={newProject.img}
                      onChange={(e) => setNewProject((prev) => ({ ...prev, img: e.target.value }))}
                      placeholder="/uploads/... or Cloudinary URL"
                      className="h-9 text-xs"
                    />
                  </div>

                  {/* Right: Project Details */}
                  <div className="space-y-4 lg:col-span-7">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="prj-title" className="mb-1 block text-xs font-bold text-slate-800">
                          Project Title <span aria-hidden="true">*</span>
                        </label>
                        <Input
                          id="prj-title"
                          name="title"
                          required
                          value={newProject.title}
                          onChange={(e) => setNewProject((prev) => ({ ...prev, title: e.target.value }))}
                          placeholder="e.g. Gazipur Pharma Cleanroom Complex"
                        />
                      </div>

                      <div>
                        <label htmlFor="prj-badge" className="mb-1 block text-xs font-bold text-slate-800">
                          Badge Label
                        </label>
                        <Input
                          id="prj-badge"
                          name="badge"
                          value={newProject.badge}
                          onChange={(e) => setNewProject((prev) => ({ ...prev, badge: e.target.value }))}
                          placeholder="Civil & Structural"
                        />
                      </div>
                    </div>

                    <fieldset className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                      <legend className="px-1.5 text-xs font-bold text-slate-800">
                        Discipline Filter Category <span aria-hidden="true">*</span>
                      </legend>
                      <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
                        {GALLERY_CATEGORY_OPTIONS.map((opt) => (
                          <div
                            key={opt.id}
                            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2"
                          >
                            <input
                              type="radio"
                              id={`prj-cat-${opt.id}`}
                              name="project_cat"
                              value={opt.id}
                              checked={newProject.cat === opt.id}
                              onChange={() =>
                                setNewProject((prev) => ({
                                  ...prev,
                                  cat: opt.id,
                                  badge: prev.badge && editingProjectId ? prev.badge : opt.label,
                                }))
                              }
                              className="size-4 accent-[#0d5c3a] cursor-pointer"
                            />
                            <label
                              htmlFor={`prj-cat-${opt.id}`}
                              className="text-xs font-semibold text-slate-800 cursor-pointer"
                            >
                              {opt.label}
                            </label>
                          </div>
                        ))}
                      </div>
                    </fieldset>

                    <div>
                      <label htmlFor="prj-desc" className="mb-1 block text-xs font-bold text-slate-800">
                        Project Scope Summary
                      </label>
                      <RichTextEditor
                        id="prj-desc"
                        minHeight={116}
                        value={newProject.desc}
                        onChange={(val) => setNewProject((prev) => ({ ...prev, desc: val }))}
                        placeholder="Describe engineering deliverables, location, and technical highlights..."
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="prj-btntxt" className="mb-1 block text-xs font-bold text-slate-800">
                          Action Link Text
                        </label>
                        <Input
                          id="prj-btntxt"
                          name="btnText"
                          value={newProject.btnText}
                          onChange={(e) =>
                            setNewProject((prev) => ({ ...prev, btnText: e.target.value }))
                          }
                          className="h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label htmlFor="prj-btnurl" className="mb-1 block text-xs font-bold text-slate-800">
                          Action Link URL
                        </label>
                        <Input
                          id="prj-btnurl"
                          name="btnUrl"
                          autoCorrect="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          value={newProject.btnUrl}
                          onChange={(e) =>
                            setNewProject((prev) => ({ ...prev, btnUrl: e.target.value }))
                          }
                          className="h-9 text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                      <Button type="button" variant="outline" onClick={resetProjectForm}>
                        Cancel
                      </Button>
                      <Button type="submit" variant="emerald" disabled={saving}>
                        {editingProjectId ? <Save className="size-4" /> : <PlusCircle className="size-4" />}
                        <span>
                          {saving
                            ? editingProjectId
                              ? 'Updating Project...'
                              : 'Adding Project...'
                            : editingProjectId
                              ? 'Save Project Changes'
                              : 'Publish Project to Portfolio'}
                        </span>
                      </Button>
                    </div>
                  </div>
                </form>
              </Card>
            )}

            {/* Projects Data Table */}
            <Card className="p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setProjectCategoryFilter('all')}
                    className={cn(
                      'rounded-full px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                      projectCategoryFilter === 'all'
                        ? 'bg-[#082117] text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    )}
                  >
                    All ({projectItems.length})
                  </button>
                  {GALLERY_CATEGORY_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setProjectCategoryFilter(opt.id)}
                      className={cn(
                        'rounded-full px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                        projectCategoryFilter === opt.id
                          ? 'bg-[#0d5c3a] text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full max-w-xs">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="search"
                    value={projectSearch}
                    onChange={(e) => setProjectSearch(e.target.value)}
                    placeholder="Search portfolio projects..."
                    className="h-9 pl-9 text-xs"
                  />
                </div>
              </div>

              <div
                tabIndex={0}
                role="region"
                aria-labelledby="cms-projects-table-caption"
                className="cms-table-wrapper sec-light-scroll"
              >
                <table
                  className="cms-responsive-table"
                  style={{
                    '--col-2': '"Category & Badge"',
                    '--col-3': '"Scope & Action CTA"',
                    '--col-4': '"Actions"',
                  }}
                >
                  <caption id="cms-projects-table-caption">
                    Published Star Engineering Portfolio Projects
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Project</th>
                      <th scope="col">Category &amp; Badge</th>
                      <th scope="col">Scope &amp; Action CTA</th>
                      <th scope="col" className="text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProjects.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-10 text-center text-sm text-slate-500">
                          No portfolio projects found. Click &ldquo;Add Portfolio Project&rdquo; to publish one.
                        </td>
                      </tr>
                    ) : (
                      filteredProjects.map((pItem) => (
                        <tr
                          key={pItem.id}
                          className={editingProjectId === pItem.id ? 'bg-emerald-50/50' : ''}
                        >
                          <th scope="row" className="min-w-[240px]">
                            <div className="flex items-center gap-3">
                              <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-[#082117]">
                                <img
                                  src={pItem.img}
                                  alt={pItem.title}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="font-serif text-sm font-bold text-[#082117]">
                                  {pItem.title}
                                </div>
                                <div className="mt-0.5 truncate max-w-[220px] font-mono text-[10px] text-slate-400">
                                  {pItem.img}
                                </div>
                              </div>
                            </div>
                          </th>

                          <td className="whitespace-nowrap">
                            <div className="flex flex-col items-start gap-1">
                              <Badge variant="emerald" className="text-[10px]">
                                {pItem.badge}
                              </Badge>
                              <span className="font-mono text-[10px] uppercase text-slate-500">
                                Filter: {pItem.cat}
                              </span>
                            </div>
                          </td>

                          <td className="max-w-xs">
                            {stripHtmlToText(pItem.desc) && (
                              <p className="line-clamp-2 text-xs text-slate-600 m-0">
                                {stripHtmlToText(pItem.desc)}
                              </p>
                            )}
                            {pItem.btnText && (
                              <div className="mt-1 truncate text-[11px] font-semibold text-emerald-700">
                                {pItem.btnText}
                              </div>
                            )}
                          </td>

                          <td className="w-px whitespace-nowrap">
                            <div className="flex flex-nowrap items-center justify-end gap-1.5">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => startEditProjectItem(pItem)}
                                disabled={saving}
                                className="h-8 shrink-0 whitespace-nowrap px-2.5 text-xs"
                              >
                                <Pencil className="size-3.5 text-[#0d5c3a]" />
                                <span>Edit</span>
                              </Button>
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteProjectItem(pItem.id, pItem.title)}
                                disabled={saving}
                                className="h-8 shrink-0 whitespace-nowrap px-2.5 text-xs"
                              >
                                <Trash2 className="size-3.5" />
                                <span>Delete</span>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        );
      })()}

      {/* TAB: RESOURCES & CUSTOMER DOCUMENTS MANAGER */}
      {activeTab === 'resources' && (
        <div className="mx-auto w-full max-w-6xl p-6 sm:p-10">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left: Upload New Document Form */}
            <Card className="p-6 sm:p-8 lg:col-span-5">
              <div className="mb-5 border-b border-slate-100 pb-4">
                <Badge variant="emerald" className="mb-2">
                  Read Online &amp; 1-Click Customer Download
                </Badge>
                <h2
                  id="cms-upload-resource-title"
                  className="font-serif text-3xl font-bold text-[#082117]"
                >
                  Upload Resource Document
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Upload PDF brochures, BNBC/ISO technical checklists, BOQ templates, or datasheets directly onto{' '}
                  <code>/resources</code>.
                </p>
              </div>

              <form
                method="POST"
                action={`${API_V1}/resources`}
                encType="multipart/form-data"
                aria-labelledby="cms-upload-resource-title"
                onSubmit={handleUploadResource}
                className="space-y-4"
              >
                <div>
                  <label htmlFor="res-file" className="mb-1.5 block text-xs font-bold text-slate-800">
                    Document File (PDF, DOCX, XLSX, TXT, CAD, Image) <span aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={resourceFileInputRef}
                    id="res-file"
                    name="file"
                    type="file"
                    required
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.md,.zip,.dwg,.dxf,.png,.jpg,.jpeg,.webp"
                    onChange={(e) => {
                      const f = e.target.files?.[0] || null;
                      setResourceFile(f);
                      if (f && !newResource.title.trim()) {
                        const baseName = f.name
                          .replace(/\.[^/.]+$/, '')
                          .replace(/[-_]+/g, ' ')
                          .replace(/\b\w/g, (ch) => ch.toUpperCase());
                        setNewResource((prev) => ({ ...prev, title: baseName }));
                      }
                    }}
                    className="block w-full rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-3.5 text-xs font-medium text-slate-700 file:mr-3 file:rounded-full file:border-0 file:bg-[#0d5c3a] file:px-4 file:py-2 file:text-xs file:font-bold file:text-white hover:border-emerald-500/50 cursor-pointer"
                  />
                  {resourceFile && (
                    <div className="mt-2 flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-50/70 px-3 py-2 text-xs font-semibold text-[#0d5c3a]">
                      <span className="truncate">{resourceFile.name}</span>
                      <span className="ml-2 shrink-0 font-mono text-[11px]">
                        {formatFileSize(resourceFile.size)}
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="res-title" className="mb-1 block text-xs font-bold text-slate-800">
                    Document Title <span aria-hidden="true">*</span>
                  </label>
                  <Input
                    id="res-title"
                    name="title"
                    required
                    value={newResource.title}
                    onChange={(e) => setNewResource((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g. BNBC 2020 Seismic Structural QA Manual"
                  />
                </div>

                <fieldset className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <legend className="px-1.5 text-xs font-bold text-slate-800">
                    Document Category <span aria-hidden="true">*</span>
                  </legend>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {RESOURCE_CATEGORY_OPTIONS.map((opt) => (
                      <div
                        key={opt.id}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2"
                      >
                        <input
                          type="radio"
                          id={`res-cat-${opt.id}`}
                          name="category"
                          value={opt.id}
                          checked={newResource.category === opt.id}
                          onChange={() =>
                            setNewResource((prev) => ({
                              ...prev,
                              category: opt.id,
                              badge: opt.label,
                            }))
                          }
                          className="size-4 accent-[#0d5c3a] cursor-pointer"
                        />
                        <label
                          htmlFor={`res-cat-${opt.id}`}
                          className="text-xs font-semibold text-slate-800 cursor-pointer"
                        >
                          {opt.label}
                        </label>
                      </div>
                    ))}
                  </div>
                </fieldset>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="res-badge" className="mb-1 block text-xs font-bold text-slate-800">
                      Card Badge Label
                    </label>
                    <Input
                      id="res-badge"
                      name="badge"
                      value={newResource.badge}
                      onChange={(e) => setNewResource((prev) => ({ ...prev, badge: e.target.value }))}
                      placeholder="Corporate Profile"
                      className="h-9 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="res-ver" className="mb-1 block text-xs font-bold text-slate-800">
                      Version / Edition
                    </label>
                    <Input
                      id="res-ver"
                      name="version"
                      value={newResource.version}
                      onChange={(e) =>
                        setNewResource((prev) => ({ ...prev, version: e.target.value }))
                      }
                      placeholder="2026 Edition"
                      className="h-9 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="res-desc" className="mb-1 block text-xs font-bold text-slate-800">
                    Summary Description
                  </label>
                  <Textarea
                    id="res-desc"
                    name="description"
                    rows={3}
                    value={newResource.description}
                    onChange={(e) =>
                      setNewResource((prev) => ({ ...prev, description: e.target.value }))
                    }
                    placeholder="Briefly describe what customers will find inside this document..."
                  />
                </div>

                <Button
                  type="submit"
                  variant="emerald"
                  size="lg"
                  disabled={saving}
                  className="w-full"
                >
                  <Upload className="size-4" />
                  <span>{saving ? 'Uploading Document...' : 'Upload & Publish Resource'}</span>
                </Button>
              </form>
            </Card>

            {/* Right: Published Customer Documents List */}
            <Card className="p-6 sm:p-8 lg:col-span-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-serif text-2xl font-bold text-[#082117]">
                    Published Resources ({resourcesList.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Customers can read these online in the built-in viewer or download them on{' '}
                    <code>/resources</code>.
                  </p>
                </div>
                <Link
                  href="/resources"
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-[#0d5c3a] no-underline hover:bg-emerald-50"
                >
                  <span>View /resources</span>
                  <ExternalLink className="size-3" />
                </Link>
              </div>

              <div className="space-y-3">
                {resourcesList.map((doc) => {
                  const viewHref = doc.fileUrl?.startsWith('http')
                    ? doc.fileUrl
                    : `${API_V1}/resources/${doc.id}/view`;
                  const dlHref = `${API_V1}/resources/${doc.id}/download`;

                  return (
                    <div
                      key={doc.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#082117] font-mono text-[10px] font-bold text-emerald-300">
                          {(doc.fileExt || 'PDF').toUpperCase()}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-bold text-[#082117]">
                              {doc.title}
                            </span>
                            <Badge variant="emerald" className="text-[10px]">
                              {doc.badge}
                            </Badge>
                          </div>
                          <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                            {doc.originalName} • {formatFileSize(doc.fileSize)}
                            {doc.version ? ` • ${doc.version}` : ''}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={viewHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-8 items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 no-underline hover:border-emerald-500"
                        >
                          <Eye className="size-3.5 text-[#0d5c3a]" aria-hidden="true" />
                          <span>Read</span>
                        </a>
                        <a
                          href={dlHref}
                          download={doc.originalName || true}
                          className="inline-flex min-h-8 items-center gap-1 rounded-xl bg-[#082117] px-3 py-1.5 text-xs font-bold text-white no-underline hover:bg-[#0d5c3a]"
                        >
                          <Download className="size-3.5" aria-hidden="true" />
                          <span>Download</span>
                        </a>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteResource(doc.id)}
                          disabled={saving}
                          className="h-8 px-2.5"
                          title="Delete resource document"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: GLOBAL SITE SETTINGS (COMPLETE NAVBAR & FOOTER CONTROLS) */}
      {activeTab === 'site' && siteSettings && (
        <div className="mx-auto w-full max-w-5xl p-6 sm:p-10">
          <Card className="p-6 sm:p-10">
            <form onSubmit={handleSaveSiteSettings} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <h2 className="font-serif text-3xl font-bold text-[#082117]">
                    Global Brand, Navbar &amp; Footer Settings
                  </h2>
                  <p className="text-sm text-slate-500">
                    Customize brand identity, navigation CTA colors, contact telemetry, and footer authority strips site-wide.
                  </p>
                </div>
                <Button type="submit" variant="emerald" disabled={saving}>
                  <Save className="size-4" />
                  <span>{saving ? 'Saving...' : 'Save Global Settings'}</span>
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="gs-title" className="mb-1.5 block text-xs font-bold text-slate-700">
                    Navbar Brand Title
                  </label>
                  <Input
                    id="gs-title"
                    name="siteTitle"
                    value={siteSettings.siteTitle || ''}
                    onChange={(e) => setSiteSettings({ ...siteSettings, siteTitle: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="gs-subline" className="mb-1.5 block text-xs font-bold text-slate-700">
                    Navbar Brand Subline (Under Title)
                  </label>
                  <Input
                    id="gs-subline"
                    name="brandTagline"
                    value={siteSettings.brandTagline || 'Civil • HVAC • Cleanroom • Glazing'}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, brandTagline: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label htmlFor="gs-logo" className="mb-1.5 block text-xs font-bold text-slate-700">
                    Brand Logo
                  </label>
                  <div className="flex gap-2">
                    <Input
                      id="gs-logo"
                      name="logoUrl"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={siteSettings.logoUrl || ''}
                      onChange={(e) => setSiteSettings({ ...siteSettings, logoUrl: e.target.value })}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setMediaModalField({ type: 'siteLogo' })}
                    >
                      Browse
                    </Button>
                  </div>
                </div>
                <div>
                  <label htmlFor="gs-email" className="mb-1.5 block text-xs font-bold text-slate-700">
                    Official Corporate Email
                  </label>
                  <Input
                    id="gs-email"
                    name="email"
                    type="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={siteSettings.email || ''}
                    onChange={(e) => setSiteSettings({ ...siteSettings, email: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="gs-phone" className="mb-1.5 block text-xs font-bold text-slate-700">
                    Hotline &amp; WhatsApp
                  </label>
                  <Input
                    id="gs-phone"
                    name="phone"
                    value={siteSettings.phone || ''}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, phone: e.target.value, whatsapp: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label htmlFor="gs-addr" className="mb-1.5 block text-xs font-bold text-slate-700">
                    Dhaka Headquarters Address
                  </label>
                  <Input
                    id="gs-addr"
                    name="address"
                    value={siteSettings.address || ''}
                    onChange={(e) => setSiteSettings({ ...siteSettings, address: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="gs-wh-addr" className="mb-1.5 block text-xs font-bold text-slate-700">
                    Warehouse &amp; Fabrication Yard Address
                  </label>
                  <Input
                    id="gs-wh-addr"
                    name="warehouseAddress"
                    value={siteSettings.warehouseAddress || ''}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, warehouseAddress: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 border-t border-slate-100 pt-5">
                <div>
                  <label htmlFor="gs-ctatxt" className="mb-1.5 block text-xs font-bold text-slate-700">
                    Navbar CTA Text
                  </label>
                  <Input
                    id="gs-ctatxt"
                    name="ctaText"
                    value={siteSettings.navbar?.ctaText || ''}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        navbar: { ...siteSettings.navbar, ctaText: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label htmlFor="gs-ctaurl" className="mb-1.5 block text-xs font-bold text-slate-700">
                    Navbar CTA Link
                  </label>
                  <Input
                    id="gs-ctaurl"
                    name="ctaUrl"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={siteSettings.navbar?.ctaUrl || ''}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        navbar: { ...siteSettings.navbar, ctaUrl: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label htmlFor="gs-ctabg" className="mb-1.5 block text-xs font-bold text-slate-700">
                    CTA Background Color
                  </label>
                  <input
                    id="gs-ctabg"
                    type="color"
                    value={
                      siteSettings.navbar?.ctaBgColor &&
                      siteSettings.navbar.ctaBgColor !== '#ffffff'
                        ? siteSettings.navbar.ctaBgColor
                        : '#082117'
                    }
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        navbar: { ...siteSettings.navbar, ctaBgColor: e.target.value },
                      })
                    }
                    className="h-11 w-full cursor-pointer rounded-xl border border-slate-200 p-1"
                  />
                </div>
                <div>
                  <label htmlFor="gs-ctacol" className="mb-1.5 block text-xs font-bold text-slate-700">
                    CTA Text Color
                  </label>
                  <input
                    id="gs-ctacol"
                    type="color"
                    value={siteSettings.navbar?.ctaTextColor || '#ffffff'}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        navbar: { ...siteSettings.navbar, ctaTextColor: e.target.value },
                      })
                    }
                    className="h-11 w-full cursor-pointer rounded-xl border border-slate-200 p-1"
                  />
                </div>
              </div>

              <div className="space-y-4 border-t border-slate-100 pt-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="ft-title" className="mb-1.5 block text-xs font-bold text-slate-700">
                      Footer Brand Heading
                    </label>
                    <Input
                      id="ft-title"
                      value={siteSettings.footer?.brandTitle || 'Star Engineering'}
                      onChange={(e) =>
                        setSiteSettings({
                          ...siteSettings,
                          footer: { ...siteSettings.footer, brandTitle: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="ft-sub" className="mb-1.5 block text-xs font-bold text-slate-700">
                      Footer Subtitle
                    </label>
                    <Input
                      id="ft-sub"
                      value={siteSettings.footer?.brandSub || 'Corporation • Bangladesh'}
                      onChange={(e) =>
                        setSiteSettings({
                          ...siteSettings,
                          footer: { ...siteSettings.footer, brandSub: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="ft-status" className="mb-1.5 block text-xs font-bold text-slate-700">
                      Footer Live Status Text
                    </label>
                    <Input
                      id="ft-status"
                      value={siteSettings.footer?.statusText || 'Deployment Standby Nationwide'}
                      onChange={(e) =>
                        setSiteSettings({
                          ...siteSettings,
                          footer: { ...siteSettings.footer, statusText: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="ft-desc" className="mb-1.5 block text-xs font-bold text-slate-700">
                    Footer Brand Description
                  </label>
                  <Textarea
                    id="ft-desc"
                    value={siteSettings.footer?.description || ''}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        footer: { ...siteSettings.footer, description: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ft-copy" className="mb-1.5 block text-xs font-bold text-slate-700">
                      Copyright Notice
                    </label>
                    <Input
                      id="ft-copy"
                      value={siteSettings.footer?.copyright || ''}
                      onChange={(e) =>
                        setSiteSettings({
                          ...siteSettings,
                          footer: { ...siteSettings.footer, copyright: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="ft-badges" className="mb-1.5 block text-xs font-bold text-slate-700">
                      Compliance Badges (comma-separated)
                    </label>
                    <Input
                      id="ft-badges"
                      value={(siteSettings.footer?.badges || []).join(', ')}
                      onChange={(e) =>
                        setSiteSettings({
                          ...siteSettings,
                          footer: {
                            ...siteSettings.footer,
                            badges: e.target.value
                              .split(',')
                              .map((b) => b.trim())
                              .filter(Boolean),
                          },
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* TAB 3: MEDIA LIBRARY */}
      {activeTab === 'media' && (
        <div className="mx-auto w-full max-w-6xl p-6 sm:p-10">
          <Card className="p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-3xl font-bold text-[#082117]">
                  Media Library ({mediaList.length} Assets)
                </h2>
                <p className="text-sm text-slate-500">
                  Upload engineering site photos to Cloudinary &amp; Neon PostgreSQL.
                </p>
              </div>
              <label className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#0d5c3a] to-[#10b981] px-6 text-sm font-bold text-white shadow-md cursor-pointer">
                <Upload className="size-4" />
                <span>{uploadingMedia ? 'Uploading...' : 'Upload Image'}</span>
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {mediaList.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
                >
                  <div className="h-32 bg-[#082117]">
                    <img src={item.url} alt={item.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="p-3 space-y-2">
                    <div className="truncate text-xs font-bold text-slate-800" title={item.name}>
                      {item.name}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(item.url);
                        showToast('Copied URL: ' + item.url);
                      }}
                      className="w-full h-8 text-[11px]"
                    >
                      <Copy className="size-3" />
                      <span>Copy URL</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* TAB 4: INQUIRIES INBOX */}
      {activeTab === 'inquiries' && (
        <div className="mx-auto w-full max-w-5xl p-6 sm:p-10">
          <Card className="p-6 sm:p-8">
            <h2 className="font-serif text-3xl font-bold text-[#082117]">
              Customer Inquiries &amp; Tender Inbox ({inquiriesList.length})
            </h2>
            <p className="mt-1 mb-6 text-sm text-slate-500">
              Submissions from the Contact form, Homepage Scope Estimator, and Footer Tender Gateway.
            </p>

            <div className="space-y-4">
              {inquiriesList.map((inq) => (
                <div
                  key={inq.id}
                  className={cn(
                    'flex flex-wrap items-start justify-between gap-4 rounded-2xl border p-5',
                    inq.status === 'new'
                      ? 'border-emerald-500/30 bg-emerald-50/50'
                      : 'border-slate-200 bg-slate-50'
                  )}
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <strong className="text-base text-[#082117]">{inq.name}</strong>
                      <Badge variant={inq.status === 'new' ? 'emerald' : 'secondary'}>
                        {inq.status}
                      </Badge>
                      <span className="text-xs font-semibold text-slate-500">{inq.discipline}</span>
                    </div>
                    <div className="mt-1 text-xs font-medium text-slate-600 space-x-3">
                      {inq.phone && <span>Phone: {inq.phone}</span>}
                      {inq.email && <span>Email: {inq.email}</span>}
                      {inq.company && <span>Company: {inq.company}</span>}
                    </div>
                    <p className="mt-2 text-sm text-slate-700 m-0">{inq.message}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {inq.status === 'new' && (
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={() => handleInquiryStatus(inq.id, 'reviewed')}
                      >
                        Mark Reviewed
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteInquiry(inq.id)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
        </main>
      </div>

      {/* Native <dialog> Media Picker Modal */}
      <NativeModal
        open={Boolean(mediaModalField)}
        onClose={() => setMediaModalField(null)}
        title="Select or Upload Media Asset"
        subtitle="Click any photo below to apply it immediately"
      >
        <div className="mb-4 flex justify-end">
          <label className="inline-flex h-10 items-center gap-2 rounded-full bg-[#0d5c3a] px-5 text-xs font-bold text-white cursor-pointer">
            <Upload className="size-3.5" />
            <span>{uploadingMedia ? 'Uploading...' : 'Upload New Photo'}</span>
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4">
          {mediaList.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => applySelectedMedia(m.url)}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-0 text-left transition-all hover:border-emerald-500 hover:shadow-md cursor-pointer"
            >
              <div className="h-28 overflow-hidden bg-[#082117]">
                <img
                  src={m.url}
                  alt={m.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="truncate px-3 py-2 text-xs font-bold text-slate-800">{m.name}</div>
            </button>
          ))}
        </div>
      </NativeModal>
    </div>
  );
}

export default function CmsStudioClient(props) {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading CMS Studio...</div>}>
      <CmsDashboardInner {...props} />
    </Suspense>
  );
}
