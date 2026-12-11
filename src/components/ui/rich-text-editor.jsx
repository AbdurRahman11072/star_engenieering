'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link2,
  Heading3,
  RemoveFormatting,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ALLOWED_ELEMENTS = [
  'p',
  'br',
  'b',
  'strong',
  'i',
  'em',
  'u',
  'ul',
  'ol',
  'li',
  'h3',
  'h4',
  'a',
  'span',
];
const ALLOWED_ATTRIBUTES = ['href', 'target', 'rel', 'class'];

let domPurifyPromise;
function loadDOMPurify() {
  domPurifyPromise ??= import('dompurify').then((mod) => mod.default ?? mod);
  return domPurifyPromise;
}

/** Strips HTML tags to clean plain text for table previews and empty-check validation. */
export function stripHtmlToText(input) {
  if (!input) return '';
  return String(input)
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(p|div|li|h[1-6])>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/** Normalizes plain text or rich HTML into clean safe HTML for display. */
async function safeSetHTML(el, rawHtml) {
  if (!el) return;
  const html = String(rawHtml || '');
  if (!html.trim()) {
    el.textContent = '';
    return;
  }

  // If plain text (no HTML tags), keep line breaks safely
  const hasTags = /<[a-z][\s\S]*>/i.test(html);
  const prepared = hasTags
    ? html
    : html
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br />');

  if (typeof Element !== 'undefined' && 'setHTML' in Element.prototype) {
    el.setHTML(prepared, {
      sanitizer: {
        elements: ALLOWED_ELEMENTS,
        attributes: ALLOWED_ATTRIBUTES,
      },
    });
  } else {
    const DOMPurify = await loadDOMPurify();
    el.innerHTML = DOMPurify.sanitize(prepared, {
      ALLOWED_TAGS: [...ALLOWED_ELEMENTS, '#text'],
      ALLOWED_ATTR: ALLOWED_ATTRIBUTES,
      ALLOW_ARIA_ATTR: false,
      ALLOW_DATA_ATTR: false,
      KEEP_CONTENT: false,
    });
  }

  // Harden any anchor elements
  el.querySelectorAll('a').forEach((a) => {
    const href = a.getAttribute('href') || '';
    if (!/^(https?:\/\/|\/|mailto:|tel:)/i.test(href)) {
      a.removeAttribute('href');
    } else if (/^https?:\/\//i.test(href)) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    }
  });
}

/**
 * Safely renders formatted HTML descriptions on public pages (with plain-text SSR fallback).
 */
export function RichTextDisplay({ html, className }) {
  const ref = useRef(null);
  const fallbackText = stripHtmlToText(html);

  useEffect(() => {
    let active = true;
    const node = ref.current;
    if (!node) return;
    safeSetHTML(node, html).catch(() => {
      if (active && node) node.textContent = fallbackText;
    });
    return () => {
      active = false;
    };
  }, [html, fallbackText]);

  if (!fallbackText) return null;

  return (
    <div ref={ref} className={cn('sec-rich-text', className)}>
      {fallbackText}
    </div>
  );
}

const TOOLBAR_ACTIONS = [
  { cmd: 'bold', icon: Bold, label: 'Bold' },
  { cmd: 'italic', icon: Italic, label: 'Italic' },
  { cmd: 'underline', icon: Underline, label: 'Underline' },
  { cmd: 'formatBlock', arg: 'H3', icon: Heading3, label: 'Subheading' },
  { cmd: 'insertUnorderedList', icon: List, label: 'Bullet List' },
  { cmd: 'insertOrderedList', icon: ListOrdered, label: 'Numbered List' },
];

/**
 * Reusable WYSIWYG Rich Text Editor for CMS description fields (Gallery, Projects, Services).
 */
export function RichTextEditor({
  id,
  value = '',
  onChange,
  placeholder = 'Write formatted description...',
  minHeight = 128,
  required = false,
  className,
}) {
  const editorRef = useRef(null);
  const lastHtmlRef = useRef(value || '');
  const [activeCmds, setActiveCmds] = useState({});
  const [focused, setFocused] = useState(false);

  // Sync external value changes (e.g. switching which row is being edited or resetting form)
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const incoming = value || '';
    if (incoming !== lastHtmlRef.current) {
      lastHtmlRef.current = incoming;
      safeSetHTML(el, incoming).catch(() => {
        el.textContent = stripHtmlToText(incoming);
      });
    }
  }, [value]);

  // Initial mount hydration
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const incoming = value || '';
    lastHtmlRef.current = incoming;
    safeSetHTML(el, incoming).catch(() => {
      el.textContent = stripHtmlToText(incoming);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshActiveStates = () => {
    if (typeof document === 'undefined') return;
    const next = {};
    ['bold', 'italic', 'underline', 'insertUnorderedList', 'insertOrderedList'].forEach((cmd) => {
      try {
        next[cmd] = document.queryCommandState(cmd);
      } catch {
        next[cmd] = false;
      }
    });
    setActiveCmds(next);
  };

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    const raw = el.innerHTML;
    const clean = stripHtmlToText(raw) ? raw : '';
    lastHtmlRef.current = clean;
    onChange?.(clean);
  };

  const runCommand = (cmd, arg) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    try {
      if (cmd === 'formatBlock') {
        document.execCommand('formatBlock', false, arg || 'H3');
      } else {
        document.execCommand(cmd, false, arg);
      }
    } catch {
      // Ignore unsupported execCommand edge cases
    }
    emitChange();
    refreshActiveStates();
  };

  const insertLink = () => {
    const el = editorRef.current;
    if (!el || typeof window === 'undefined') return;
    const url = window.prompt('Enter link URL (https://... or /path):', 'https://');
    if (!url) return;
    const trimmed = url.trim();
    if (!/^(https?:\/\/|\/|mailto:|tel:)/i.test(trimmed)) return;
    el.focus();
    try {
      document.execCommand('createLink', false, trimmed);
    } catch {
      // Ignore
    }
    emitChange();
  };

  const clearFormatting = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    try {
      document.execCommand('removeFormat', false);
      document.execCommand('unlink', false);
    } catch {
      // Ignore
    }
    emitChange();
    refreshActiveStates();
  };

  const isEmpty = !stripHtmlToText(value);

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border bg-white transition-all',
        focused
          ? 'border-[#0d5c3a] ring-2 ring-emerald-500/20'
          : 'border-slate-200 hover:border-slate-300',
        className
      )}
    >
      {/* Formatting Toolbar */}
      <div
        role="toolbar"
        aria-label="Text formatting toolbar"
        className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50/90 px-2.5 py-1.5"
      >
        {TOOLBAR_ACTIONS.map(({ cmd, arg, icon: Icon, label }) => {
          const isActive = Boolean(activeCmds[cmd]);
          return (
            <button
              key={cmd}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                runCommand(cmd, arg);
              }}
              title={label}
              aria-label={label}
              aria-pressed={isActive}
              className={cn(
                'inline-flex size-7 items-center justify-center rounded-lg border text-xs transition-colors cursor-pointer',
                isActive
                  ? 'border-emerald-500 bg-emerald-100 text-[#082117]'
                  : 'border-transparent text-slate-600 hover:border-slate-200 hover:bg-white hover:text-[#082117]'
              )}
            >
              <Icon className="size-3.5" />
            </button>
          );
        })}

        <span className="mx-1 h-4 w-px bg-slate-200" aria-hidden="true" />

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            insertLink();
          }}
          title="Insert Link"
          aria-label="Insert Link"
          className="inline-flex size-7 items-center justify-center rounded-lg border border-transparent text-slate-600 transition-colors hover:border-slate-200 hover:bg-white hover:text-[#082117] cursor-pointer"
        >
          <Link2 className="size-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            clearFormatting();
          }}
          title="Clear Formatting"
          aria-label="Clear Formatting"
          className="inline-flex size-7 items-center justify-center rounded-lg border border-transparent text-slate-600 transition-colors hover:border-slate-200 hover:bg-white hover:text-rose-600 cursor-pointer"
        >
          <RemoveFormatting className="size-3.5" />
        </button>
      </div>

      {/* Editable Rich Text Canvas */}
      <div className="relative">
        {isEmpty && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 right-3.5 left-3.5 text-sm text-slate-400"
          >
            {placeholder}
          </div>
        )}
        <div
          id={id}
          ref={editorRef}
          role="textbox"
          aria-multiline="true"
          aria-required={required}
          contentEditable
          suppressContentEditableWarning
          onInput={emitChange}
          onFocus={() => {
            setFocused(true);
            refreshActiveStates();
          }}
          onBlur={() => {
            setFocused(false);
            emitChange();
          }}
          onKeyUp={refreshActiveStates}
          onMouseUp={refreshActiveStates}
          style={{ minHeight }}
          className="sec-rich-text w-full px-3.5 py-3 text-sm leading-relaxed text-slate-800 outline-none"
        />
        {/* Hidden input keeps native HTML5 required form validation working cleanly */}
        {required && (
          <input
            type="text"
            tabIndex={-1}
            aria-hidden="true"
            required
            value={stripHtmlToText(value)}
            onChange={() => {}}
            className="pointer-events-none absolute bottom-0 left-1/2 h-px w-px opacity-0"
          />
        )}
      </div>
    </div>
  );
}
