import type { ProjectConfig, FormField } from '../../types/project';
import { sanitizeHtml } from '../sanitizers';

function renderFieldHtml(field: FormField): string {
  const req      = field.required ? 'required' : '';
  const reqMark  = field.required ? ' <span style="color:#C62828">*</span>' : '';
  const ph       = sanitizeHtml(field.placeholder || field.arabicName);
  const hint     = field.description
    ? `<span class="field-hint">${sanitizeHtml(field.description)}</span>` : '';
  const label    = `<label for="${field.jsKey}">${sanitizeHtml(field.arabicName)}${reqMark}</label>${hint}`;

  /* ——— textarea ——— */
  if (field.type === 'textarea') {
    return `
    <div class="field-group">
      ${label}
      <textarea id="${field.jsKey}" name="${field.jsKey}"
        placeholder="${ph}" ${req} rows="4"></textarea>
    </div>`;
  }

  /* ——— select ——— */
  if (field.type === 'select') {
    const opts = field.options.map(o =>
      `<option value="${sanitizeHtml(o)}">${sanitizeHtml(o)}</option>`).join('');
    return `
    <div class="field-group">
      ${label}
      <select id="${field.jsKey}" name="${field.jsKey}" ${req}>
        <option value="">— اختر —</option>
        ${opts}
      </select>
    </div>`;
  }

  /* ——— radio ——— */
  if (field.type === 'radio') {
    const radios = field.options.map(o => `
      <label class="radio-label">
        <input type="radio" name="${field.jsKey}" value="${sanitizeHtml(o)}" ${req}>
        <span>${sanitizeHtml(o)}</span>
      </label>`).join('');
    return `
    <div class="field-group">
      ${label}
      <div class="radio-group" role="radiogroup">
        ${radios}
      </div>
    </div>`;
  }

  /* ——— multiselect (checkbox group) ——— */
  if (field.type === 'multiselect') {
    const checks = field.options.map(o => `
      <label class="checkbox-label" style="margin-bottom:6px">
        <input type="checkbox" name="${field.jsKey}__multi" value="${sanitizeHtml(o)}">
        <span>${sanitizeHtml(o)}</span>
      </label>`).join('');
    return `
    <div class="field-group">
      ${label}
      <div class="checkbox-group" id="ms_${field.jsKey}">
        ${checks}
      </div>
      <input type="hidden" id="${field.jsKey}" name="${field.jsKey}" ${req}>
    </div>`;
  }

  /* ——— rating (نجوم) ——— */
  if (field.type === 'rating') {
    const max   = field.maxRating || 5;
    const stars = Array.from({ length: max }, (_, i) => `
      <button type="button" class="star-btn" data-val="${i + 1}"
              onclick="setRating('${field.jsKey}',${i + 1},${max})"
              aria-label="تقييم ${i + 1}">★</button>`).join('');
    return `
    <div class="field-group">
      ${label}
      <div class="rating-group" id="rg_${field.jsKey}">
        ${stars}
      </div>
      <input type="hidden" id="${field.jsKey}" name="${field.jsKey}" ${req}>
    </div>`;
  }

  /* ——— checkbox ——— */
  if (field.type === 'checkbox') {
    return `
    <div class="field-group checkbox-group">
      <label class="checkbox-label">
        <input type="checkbox" id="${field.jsKey}" name="${field.jsKey}" value="yes" ${req}>
        <span>${sanitizeHtml(field.arabicName)}${reqMark}</span>
      </label>
      ${hint}
    </div>`;
  }

  /* ——— number مع min/max ——— */
  const minAttr = field.minValue ? `min="${sanitizeHtml(field.minValue)}"` : '';
  const maxAttr = field.maxValue ? `max="${sanitizeHtml(field.maxValue)}"` : '';

  /* ——— جميع الأنواع الأخرى (text, tel, email, number, url, date, time) ——— */
  return `
    <div class="field-group">
      ${label}
      <input type="${field.type}" id="${field.jsKey}" name="${field.jsKey}"
             placeholder="${ph}" ${req} ${minAttr} ${maxAttr}>
    </div>`;
}

function groupFieldsByStep(fields: FormField[]): Map<number, FormField[]> {
  const map = new Map<number, FormField[]>();
  fields.filter(f => !f.hidden && !f.isAuto).forEach(f => {
    const step = f.step || 1;
    if (!map.has(step)) map.set(step, []);
    map.get(step)!.push(f);
  });
  return map;
}

export function generateFormHtml(config: ProjectConfig): string {
  const { orgName, accentColor, logoEmoji, fields, n8n } = config;
  const visibleFields = fields.filter(f => !f.hidden && !f.isAuto);
  const stepMap       = groupFieldsByStep(visibleFields);
  const stepNums      = [...stepMap.keys()].sort();

  if (stepNums.length === 0) return '<!-- لا توجد حقول مرئية -->';

  const stepsHtml = stepNums.map((stepNum, i) => {
    const stepFields = stepMap.get(stepNum)!;
    const isFirst    = i === 0;
    const isLast     = i === stepNums.length - 1;
    const fieldsHtml = stepFields.map(renderFieldHtml).join('');
    const stepTitle  = stepNums.length > 1 ? `<p class="step-label">الخطوة ${i + 1} من ${stepNums.length}</p>` : '';

    return `
  <div id="step${stepNum}" class="step${isFirst ? ' active' : ''}">
    ${stepTitle}
    ${fieldsHtml}
    <div class="step-nav">
      ${i > 0 ? `<button type="button" class="btn-outline" onclick="goStep(${stepNum - 1})">← السابق</button>` : '<span></span>'}
      ${!isLast
        ? `<button type="button" class="btn-primary" onclick="nextStep(${stepNum})">التالي ←</button>`
        : `<button type="submit" id="submitBtn" class="btn-submit">إرسال الطلب ✈</button>`
      }
    </div>
  </div>`;
  });

  const reviewStep = stepNums.length > 1 ? `
  <div id="stepReview" class="step">
    <h3 style="margin-bottom:16px;color:var(--primary)">📋 مراجعة البيانات</h3>
    <div id="reviewContent"></div>
    <div class="step-nav">
      <button type="button" class="btn-outline" onclick="goStep(${Math.max(...stepNums)})">← تعديل</button>
      <button type="submit" id="submitBtn" class="btn-submit">إرسال الطلب ✈</button>
    </div>
  </div>` : '';

  const progressBar = stepNums.length > 1 ? `
  <div class="progress-bar">
    ${stepNums.map((_, i) => `
      <div class="progress-step${i === 0 ? ' active' : ''}" id="prog${i + 1}">
        <div class="step-circle">${i + 1}</div>
        <span>الخطوة ${i + 1}</span>
      </div>
      ${i < stepNums.length - 1 ? '<div class="progress-line"></div>' : ''}
    `).join('')}
  </div>` : '';

  const fieldNamesJson = JSON.stringify(
    Object.fromEntries(visibleFields.map(f => [f.jsKey, f.arabicName]))
  );

  const webhookPlaceholder = n8n.webhookPath
    ? `https://YOUR_N8N_DOMAIN/webhook/${n8n.webhookPath}`
    : '__N8N_WEBHOOK_URL__';

  return `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>نموذج الطلبات — ${sanitizeHtml(orgName)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --primary     : ${accentColor};
      --primary-dark: ${accentColor}DD;
      --success     : #2E7D32;
      --error       : #C62828;
      --font        : 'Cairo', Tahoma, sans-serif;
      --radius-card : 16px;
      --radius-input: 9px;
      --shadow      : 0 8px 32px rgba(0,0,0,.10);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--font);
      background: linear-gradient(135deg,#F4F6FB 0%,#E8EDF8 100%);
      min-height: 100vh;
      padding: 32px 16px;
    }
    .container { max-width: 660px; margin: 0 auto; }

    /* Header */
    .header { text-align: center; margin-bottom: 28px; }
    .header .logo { font-size: 52px; margin-bottom: 10px; filter: drop-shadow(0 4px 8px rgba(0,0,0,.15)); }
    .header h1  { font-size: 24px; font-weight: 800; color: var(--primary); }
    .header p   { color: #666688; font-size: 15px; margin-top: 4px; }

    /* Card */
    .card {
      background: #fff;
      border-radius: var(--radius-card);
      box-shadow: var(--shadow);
      padding: 32px;
    }

    /* Progress */
    .progress-bar {
      display: flex; align-items: center; justify-content: center;
      margin-bottom: 28px; gap: 0;
    }
    .progress-step { display: flex; flex-direction: column; align-items: center; gap: 4px; color: #8888AA; font-size: 12px; }
    .progress-step.active { color: var(--primary); font-weight: 700; }
    .step-circle {
      width: 34px; height: 34px; border-radius: 50%;
      background: #DDE3EF; display: flex; align-items: center; justify-content: center;
      font-weight: 800; font-size: 14px; color: #8888AA; transition: all .3s;
    }
    .progress-step.active .step-circle { background: var(--primary); color: #fff; box-shadow: 0 3px 10px rgba(0,0,0,.2); }
    .progress-step.done  .step-circle  { background: var(--success); color: #fff; }
    .progress-line { width: 40px; height: 2px; background: #DDE3EF; margin: 0 4px 20px; }

    /* Steps */
    .step        { display: none; }
    .step.active { display: block; }
    .step-label  { font-size: 13px; color: #8888AA; margin-bottom: 18px; font-weight: 600; }

    /* Fields */
    .field-group { margin-bottom: 20px; }
    .field-group label {
      display: block; font-weight: 700; color: #1A1A2E; margin-bottom: 4px; font-size: 14px;
    }
    .field-hint {
      display: block; font-size: 12px; color: #8888AA; margin-bottom: 6px; font-weight: 400;
    }
    .field-group input,
    .field-group textarea,
    .field-group select {
      width: 100%; padding: 11px 14px;
      border: 1.5px solid #DDE3EF;
      border-radius: var(--radius-input);
      font-family: var(--font); font-size: 14px; color: #1A1A2E;
      transition: border-color .2s, box-shadow .2s; outline: none; background: #fff;
    }
    .field-group input:focus,
    .field-group textarea:focus,
    .field-group select:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 15%, transparent);
    }
    .field-group input.error,
    .field-group textarea.error,
    .field-group select.error,
    .field-group input[type=hidden].error + .radio-group,
    .field-group input[type=hidden].error + .checkbox-group {
      border-color: var(--error);
      box-shadow: 0 0 0 3px rgba(198,40,40,.10);
    }
    .error-msg { font-size: 12px; color: var(--error); margin-top: 5px; display: none; }
    .error-msg.show { display: block; }

    /* Radio */
    .radio-group { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 4px; }
    .radio-label {
      display: flex; align-items: center; gap: 8px; cursor: pointer;
      background: #F4F6FB; border: 1.5px solid #DDE3EF; border-radius: 8px;
      padding: 8px 14px; font-size: 14px; transition: all .2s;
    }
    .radio-label:hover { border-color: var(--primary); background: #E3F2FD; }
    .radio-label input[type=radio] { width: 16px; height: 16px; accent-color: var(--primary); }
    .radio-label:has(input:checked) {
      background: color-mix(in srgb, var(--primary) 10%, white);
      border-color: var(--primary); font-weight: 700; color: var(--primary);
    }

    /* Multiselect checkboxes */
    .checkbox-group { display: flex; flex-direction: column; gap: 6px; margin-top: 4px; }
    .checkbox-label {
      display: flex; align-items: center; gap: 10px; cursor: pointer;
      background: #F4F6FB; border: 1.5px solid #DDE3EF; border-radius: 8px;
      padding: 8px 14px; font-size: 14px; transition: all .2s;
    }
    .checkbox-label:hover { border-color: var(--primary); background: #E3F2FD; }
    .checkbox-label input[type=checkbox] { width: 17px; height: 17px; accent-color: var(--primary); flex-shrink: 0; }
    .checkbox-label:has(input:checked) {
      background: color-mix(in srgb, var(--primary) 10%, white);
      border-color: var(--primary); font-weight: 700;
    }

    /* Rating stars */
    .rating-group { display: flex; gap: 6px; margin-top: 6px; }
    .star-btn {
      background: none; border: none; cursor: pointer;
      font-size: 32px; color: #DDE3EF; transition: color .15s, transform .15s;
      line-height: 1; padding: 0;
    }
    .star-btn.active { color: #F9A825; transform: scale(1.1); }
    .star-btn:hover  { color: #F9A825; }

    /* Nav Buttons */
    .step-nav {
      display: flex; justify-content: space-between; align-items: center;
      margin-top: 28px; gap: 12px;
    }
    .btn-primary, .btn-submit, .btn-outline {
      padding: 12px 26px; border-radius: 9px; font-family: var(--font);
      font-size: 15px; font-weight: 700; cursor: pointer; border: none; transition: all .2s;
    }
    .btn-primary, .btn-submit { background: var(--primary); color: #fff; }
    .btn-submit { flex: 1; max-width: 280px; }
    .btn-primary:hover, .btn-submit:hover {
      background: var(--primary-dark);
      transform: translateY(-2px); box-shadow: 0 6px 16px rgba(0,0,0,.18);
    }
    .btn-primary:disabled, .btn-submit:disabled { opacity: .6; cursor: not-allowed; transform: none; }
    .btn-outline { background: #fff; color: var(--primary); border: 1.5px solid var(--primary); }
    .btn-outline:hover { background: #E3F2FD; }

    /* Banners */
    .error-banner {
      background: #FFEBEE; border: 1px solid #FFCDD2; border-radius: 9px;
      padding: 12px 16px; color: var(--error); font-size: 14px; margin-bottom: 16px; display: none;
    }
    .error-banner.show { display: flex; align-items: center; gap: 8px; }

    /* Success */
    #successPage { text-align: center; padding: 40px 20px; }
    .success-icon { font-size: 72px; margin-bottom: 16px; animation: popIn .4s ease; }
    @keyframes popIn { from { transform: scale(.5); opacity:0; } to { transform: scale(1); opacity:1; } }
    #successPage h2 { font-size: 22px; color: var(--success); margin-bottom: 12px; }
    #successPage p  { color: #666688; font-size: 15px; margin-bottom: 16px; }
    .req-num-box {
      background: #E8F5E9; border: 2px solid #2E7D32; border-radius: 12px;
      padding: 16px 24px; margin: 16px 0; font-size: 16px; color: var(--success);
    }
    .req-num-box strong { font-size: 26px; display: block; margin-top: 6px; letter-spacing: 2px; }

    /* Review */
    .review-item {
      display: flex; justify-content: space-between; flex-wrap: wrap;
      padding: 10px 0; border-bottom: 1px solid #F0F2F8; gap: 8px;
    }
    .review-item:last-child { border-bottom: none; }
    .review-label { font-weight: 700; color: #555577; font-size: 14px; }
    .review-value { color: #1A1A2E; font-size: 14px; }

    @media (max-width: 500px) {
      .card { padding: 20px 16px; }
      .step-nav { flex-direction: column-reverse; }
      .btn-submit, .btn-primary, .btn-outline { width: 100%; text-align: center; }
      .radio-group { flex-direction: column; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">${logoEmoji}</div>
      <h1>نموذج الطلبات</h1>
      <p>${sanitizeHtml(orgName)}</p>
    </div>

    <div class="card">
      ${progressBar}

      <div id="formWrapper">
        <div id="errorBanner" class="error-banner">⚠️ <span id="errorMsg"></span></div>
        <form id="mainForm" novalidate>
          ${stepsHtml.join('')}
          ${reviewStep}
        </form>
      </div>

      <div id="successPage" style="display:none">
        <div class="success-icon">✅</div>
        <h2>تم استلام طلبك بنجاح!</h2>
        <div class="req-num-box">
          رقم طلبك المرجعي:
          <strong id="requestNumberDisplay">—</strong>
        </div>
        <p>احتفظ بهذا الرقم للمتابعة والاستفسار</p>
        <button type="button" class="btn-primary" onclick="resetForm()" style="margin-top:8px">
          تسجيل طلب آخر
        </button>
      </div>
    </div>
  </div>

  <script>
    const WEBHOOK_URL = '${webhookPlaceholder}';
    const FIELD_NAMES = ${fieldNamesJson};
    const TOTAL_STEPS = ${stepNums.length};
    let   currentStep = ${stepNums[0] || 1};
    const formData    = {};

    /* ——— Navigation ——— */
    function showStep(n) {
      document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
      const t = document.getElementById('step' + n);
      if (t) t.classList.add('active');
      currentStep = n;
      updateProgress();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function updateProgress() {
      for (let i = 1; i <= TOTAL_STEPS; i++) {
        const el = document.getElementById('prog' + i);
        if (!el) continue;
        el.classList.toggle('active', i === currentStep);
        el.classList.toggle('done',   i < currentStep);
      }
    }

    function goStep(n) { showStep(n); }

    function nextStep(num) {
      if (!validateStep(num)) return;
      hideError();
      collectStepData(num);
      if (TOTAL_STEPS > 1 && num === TOTAL_STEPS) {
        buildReview();
        document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
        const rev = document.getElementById('stepReview');
        if (rev) rev.classList.add('active');
      } else {
        showStep(num + 1);
      }
    }

    /* ——— Validation ——— */
    function validateStep(num) {
      const step = document.getElementById('step' + num);
      if (!step) return true;
      let valid = true;

      step.querySelectorAll('[required]').forEach(inp => {
        let val = '';
        if (inp.type === 'checkbox') val = inp.checked ? 'yes' : '';
        else if (inp.type === 'hidden') {
          // multiselect hidden or rating hidden
          val = inp.value;
        } else {
          val = inp.value.trim();
        }

        if (!val) {
          inp.classList.add('error');
          // try to highlight group container
          const grp = inp.closest('.radio-group, .checkbox-group, .rating-group');
          if (grp) grp.style.outline = '2px solid #C62828';
          valid = false;
        } else {
          inp.classList.remove('error');
          const grp = inp.closest('.radio-group, .checkbox-group, .rating-group');
          if (grp) grp.style.outline = '';
        }
      });

      if (!valid) showError('يرجى ملء جميع الحقول الإلزامية');
      return valid;
    }

    /* ——— Data collection ——— */
    function collectStepData(num) {
      const step = document.getElementById('step' + num);
      if (!step) return;

      // النصوص والتواريخ والأرقام
      step.querySelectorAll('input:not([type=radio]):not([type=checkbox]):not([type=hidden]), select, textarea')
        .forEach(inp => { formData[inp.name] = inp.value.trim(); });

      // radio
      step.querySelectorAll('input[type=radio]:checked')
        .forEach(inp => { formData[inp.name] = inp.value; });

      // checkbox العادي
      step.querySelectorAll('input[type=checkbox]:not([name$="__multi"])')
        .forEach(inp => { formData[inp.name] = inp.checked ? 'نعم' : 'لا'; });

      // multiselect: نجمع كل المحددة
      const multiGroups = {};
      step.querySelectorAll('input[type=checkbox][name$="__multi"]').forEach(inp => {
        const key = inp.name.replace('__multi','');
        if (!multiGroups[key]) multiGroups[key] = [];
        if (inp.checked) multiGroups[key].push(inp.value);
      });
      Object.entries(multiGroups).forEach(([k,v]) => {
        formData[k] = v.join('، ');
        // نحدّث الحقل المخفي
        const hidden = document.getElementById(k);
        if (hidden) hidden.value = formData[k];
      });

      // rating (hidden field)
      step.querySelectorAll('input[type=hidden]').forEach(inp => {
        if (inp.value) formData[inp.name] = inp.value;
      });
    }

    /* ——— Review page ——— */
    function buildReview() {
      const container = document.getElementById('reviewContent');
      if (!container) return;
      container.innerHTML = Object.entries(formData)
        .filter(([k]) => FIELD_NAMES[k])
        .map(([k, v]) => \`
          <div class="review-item">
            <span class="review-label">\${FIELD_NAMES[k]}</span>
            <span class="review-value">\${v || '—'}</span>
          </div>\`).join('');
    }

    /* ——— Rating stars ——— */
    function setRating(name, val, max) {
      const hidden = document.getElementById(name);
      if (hidden) { hidden.value = val; hidden.classList.remove('error'); }
      const group = document.getElementById('rg_' + name);
      if (!group) return;
      group.style.outline = '';
      group.querySelectorAll('.star-btn').forEach((btn, i) => {
        btn.classList.toggle('active', i < val);
      });
    }

    /* ——— Multiselect sync ——— */
    document.querySelectorAll('input[type=checkbox][name$="__multi"]').forEach(inp => {
      inp.addEventListener('change', () => {
        const key    = inp.name.replace('__multi','');
        const hidden = document.getElementById(key);
        if (!hidden) return;
        const group  = inp.closest('.checkbox-group');
        const vals   = [...group.querySelectorAll('input:checked')].map(i => i.value);
        hidden.value = vals.join('، ');
        hidden.classList.remove('error');
      });
    });

    /* ——— Error helpers ——— */
    function showError(msg) {
      document.getElementById('errorMsg').textContent = msg;
      document.getElementById('errorBanner').classList.add('show');
    }
    function hideError() {
      document.getElementById('errorBanner').classList.remove('show');
    }

    /* ——— Reset ——— */
    function resetForm() {
      document.getElementById('mainForm').reset();
      Object.keys(formData).forEach(k => delete formData[k]);
      // إعادة ضبط النجوم
      document.querySelectorAll('.star-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('input[type=hidden]').forEach(i => { if(i.id) i.value=''; });
      showStep(${stepNums[0] || 1});
      document.getElementById('successPage').style.display = 'none';
      document.getElementById('formWrapper').style.display = 'block';
      hideError();
    }

    /* ——— Submit ——— */
    document.getElementById('mainForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      collectStepData(currentStep);
      const btn = document.getElementById('submitBtn');
      if (btn) { btn.disabled = true; btn.textContent = '⏳ جارٍ إرسال طلبك...'; }
      hideError();

      try {
        const res = await fetch(WEBHOOK_URL, {
          method : 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body   : JSON.stringify(formData),
        });
        let result;
        try { result = await res.json(); } catch { result = { status: res.ok ? 'success' : 'error' }; }

        if (result.status === 'success') {
          document.getElementById('formWrapper').style.display = 'none';
          document.getElementById('successPage').style.display = 'block';
          document.getElementById('requestNumberDisplay').textContent = result.requestNumber || '—';
        } else {
          showError(result.message || 'حدث خطأ. يرجى المحاولة مجدداً.');
          if (btn) { btn.disabled = false; btn.textContent = 'إرسال الطلب ✈'; }
        }
      } catch {
        showError('تعذّر الاتصال. تحقق من اتصالك بالإنترنت وحاول مجدداً.');
        if (btn) { btn.disabled = false; btn.textContent = 'إرسال الطلب ✈'; }
      }
    });

    /* ——— Clear error on input ——— */
    document.querySelectorAll('input,select,textarea').forEach(inp => {
      inp.addEventListener('input', () => inp.classList.remove('error'));
      inp.addEventListener('change', () => inp.classList.remove('error'));
    });
  </script>
</body>
</html>`;
}
