'use client';

import React, { useEffect, useRef } from 'react';
import { submitInquiryAction } from '@/actions/inquiry.actions';

export default function SmartSectionRenderer({ section }) {
  const containerRef = useRef(null);
  const s = section?.settings || {};
  let html = s.tpl_html || '';

  // 1. Replace {{TEXT_1..35}}
  for (let i = 1; i <= 35; i++) {
    const token = `{{TEXT_${i}}}`;
    if (html.includes(token)) {
      const val = s[`text_${i}`] ?? '';
      html = html.split(token).join(val);
    }
  }

  // 2. Replace {{IMG_1..10}}
  for (let i = 1; i <= 10; i++) {
    const token = `{{IMG_${i}}}`;
    if (html.includes(token)) {
      const imgObj = s[`img_${i}`];
      const url = typeof imgObj === 'string' ? imgObj : imgObj?.url || '';
      html = html.split(token).join(url);
    }
  }

  // 3. Replace {{BTN_1..8_TEXT}} and {{BTN_1..8_URL}}
  for (let i = 1; i <= 8; i++) {
    const tText = `{{BTN_${i}_TEXT}}`;
    const tUrl = `{{BTN_${i}_URL}}`;
    if (html.includes(tText)) {
      html = html.split(tText).join(s[`btn_${i}_text`] ?? '');
    }
    if (html.includes(tUrl)) {
      html = html.split(tUrl).join(s[`btn_${i}_url`] ?? '#');
    }
  }

  const uid = `sec-smart-${section.id}`;

  // Build dynamic CSS rules for button & typography color overrides
  let dynamicCss = '';
  for (let i = 1; i <= 8; i++) {
    const bg = s[`btn_${i}_bg`] || s.style_all_btn_bg || '';
    const col = s[`btn_${i}_color`] || s.style_all_btn_color || '';
    if (bg || col) {
      dynamicCss += `#${uid} [data-sec-btn="${i}"] {`;
      if (bg) dynamicCss += `background: ${bg} !important; border-color: ${bg} !important;`;
      if (col) dynamicCss += `color: ${col} !important;`;
      dynamicCss += `}\n`;
    }
  }
  if (s.style_all_btn_bg) {
    dynamicCss += `#${uid} a[style*="border-radius"], #${uid} button { background: ${s.style_all_btn_bg} !important; }\n`;
  }
  if (s.style_all_btn_color) {
    dynamicCss += `#${uid} a[style*="border-radius"], #${uid} button { color: ${s.style_all_btn_color} !important; }\n`;
  }
  if (s.style_heading_color) {
    dynamicCss += `#${uid} h1, #${uid} h2, #${uid} h3, #${uid} h4 { color: ${s.style_heading_color} !important; }\n`;
  }
  if (s.style_body_color) {
    dynamicCss += `#${uid} p { color: ${s.style_body_color} !important; }\n`;
  }

  // Wire up interactive forms (e.g. Contact Us inquiry form) to Express backend
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const forms = el.querySelectorAll('form');
    const handlers = [];
    forms.forEach((form) => {
      const handler = async (e) => {
        const inputs = Array.from(form.querySelectorAll('input, textarea, select'));
        const payload = {
          name: '',
          phone: '',
          email: '',
          discipline: 'Contact Page Inquiry',
          message: '',
        };
        inputs.forEach((inp) => {
          const val = inp.value?.trim();
          if (!val) return;
          const ph = (inp.placeholder || inp.name || '').toLowerCase();
          if (ph.includes('name')) payload.name = val;
          else if (ph.includes('phone') || ph.includes('whatsapp') || inp.type === 'tel') payload.phone = val;
          else if (ph.includes('email') || inp.type === 'email') payload.email = val;
          else if (inp.tagName === 'SELECT') payload.discipline = val;
          else payload.message += (payload.message ? ' | ' : '') + val;
        });
        await submitInquiryAction(payload).catch(() => {});
      };
      form.addEventListener('submit', handler);
      handlers.push([form, handler]);
    });
    return () => {
      handlers.forEach(([form, handler]) => form.removeEventListener('submit', handler));
    };
  }, [html]);

  return (
    <div id={uid} ref={containerRef} className="sec-smart-section-wrap">
      {dynamicCss && <style dangerouslySetInnerHTML={{ __html: dynamicCss }} />}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
