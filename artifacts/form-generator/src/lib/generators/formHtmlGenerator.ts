import type { ProjectConfig, FormField } from '../../types/project';
import { sanitizeHtml } from '../sanitizers';

function renderFieldHtml(field: FormField): string {
  const req = field.required ? 'required' : '';
  const reqMark = field.required ? ' <span style="color:#C62828">*</span>' : '';
  const placeholder = field.placeholder || field.arabicName;

  if (field.type === 'textarea') {
    return `
    <div class="field-group">
      <label>${sanitizeHtml(field.arabicName)}${reqMark}</label>
      <textarea name="${field.jsKey}" placeholder="${sanitizeHtml(placeholder)}" ${req} rows="4"></textarea>
    </div>`;
  }

  if (field.type === 'select' && field.options.length > 0) {
    const opts = field.options.map(o =>
      `<option value="${sanitizeHtml(o)}">${sanitizeHtml(o)}</option>`
    ).join('');
    return `
    <div class="field-group">
      <label>${sanitizeHtml(field.arabicName)}${reqMark}</label>
      <select name="${field.jsKey}" ${req}>
        <option value="">— اختر —</option>
        ${opts}
      </select>
    </div>`;
  }

  if (field.type === 'checkbox') {
    return `
    <div class="field-group checkbox-group">
      <label class="checkbox-label">
        <input type="checkbox" name="${field.jsKey}" value="yes" ${req}>
        <span>${sanitizeHtml(field.arabicName)}${reqMark}</span>
      </label>
    </div>`;
  }

  return `
    <div class="field-group">
      <label>${sanitizeHtml(field.arabicName)}${reqMark}</label>
      <input type="${field.type}" name="${field.jsKey}"
             placeholder="${sanitizeHtml(placeholder)}" ${req}>
    </div>`;
}

function groupFieldsByStep(fields: FormField[]): Map<number, FormField[]> {
  const map = new Map<number, FormField[]>();
  fields.filter(f => !f.hidden).forEach(f => {
    const step = f.step || 1;
    if (!map.has(step)) map.set(step, []);
    map.get(step)!.push(f);
  });
  return map;
}

export function generateFormHtml(config: ProjectConfig): string {
  const { orgName, accentColor, logoEmoji, fields } = config;
  const visibleFields = fields.filter(f => !f.hidden);
  const stepMap  = groupFieldsByStep(visibleFields);
  const stepNums = [...stepMap.keys()].sort();

  const stepsHtml = stepNums.map((stepNum, i) => {
    const stepFields = stepMap.get(stepNum)!;
    const isFirst = i === 0;
    const isLast  = i === stepNums.length - 1;
    const fieldsHtml = stepFields.map(renderFieldHtml).join('');
    const stepTitle  = stepNums.length > 1 ? `الخطوة ${i + 1} من ${stepNums.length}` : '';

    return `
  <div id="step${stepNum}" class="step${isFirst ? ' active' : ''}">
    ${stepTitle ? `<p class="step-label">${stepTitle}</p>` : ''}
    ${fieldsHtml}
    <div class="step-nav">
      ${i > 0 ? `<button type="button" class="btn-outline" onclick="goStep(${stepNum - 1})">← السابق</button>` : '<span></span>'}
      ${!isLast
        ? `<button type="button" class="btn-primary" onclick="nextStep(${stepNum})">التالي ←</button>`
        : `<button type="submit" id="submitBtn" class="btn-submit">إرسال الطلب</button>`
      }
    </div>
  </div>`;
  });

  const reviewStep = stepNums.length > 1 ? `
  <div id="stepReview" class="step">
    <h3 style="margin-bottom:16px;color:var(--primary)">مراجعة البيانات</h3>
    <div id="reviewContent"></div>
    <div class="step-nav">
      <button type="button" class="btn-outline" onclick="goStep(${Math.max(...stepNums)})">← تعديل</button>
      <button type="submit" id="submitBtn" class="btn-submit">إرسال الطلب</button>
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
      --primary-dark: ${accentColor}dd;
      --success     : #2E7D32;
      --error       : #C62828;
      --font        : 'Cairo', Tahoma, sans-serif;
      --radius-card : 14px;
      --radius-input: 8px;
      --shadow      : 0 4px 24px rgba(0,0,0,.10);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--font);
      background: #F4F6FB;
      min-height: 100vh;
      padding: 24px 16px;
    }
    .container {
      max-width: 640px;
      margin: 0 auto;
    }
    .header {
      text-align: center;
      margin-bottom: 24px;
    }
    .header .logo { font-size: 48px; margin-bottom: 8px; }
    .header h1 { font-size: 22px; font-weight: 800; color: var(--primary); }
    .header p  { color: #555577; font-size: 14px; }
    .card {
      background: #fff;
      border-radius: var(--radius-card);
      box-shadow: var(--shadow);
      padding: 28px;
    }
    .progress-bar {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 24px;
      gap: 0;
    }
    .progress-step {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      color: #8888AA;
      font-size: 12px;
    }
    .progress-step.active { color: var(--primary); font-weight: 600; }
    .step-circle {
      width: 32px; height: 32px;
      border-radius: 50%;
      background: #DDE3EF;
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 14px; color: #8888AA;
      transition: all .3s;
    }
    .progress-step.active .step-circle {
      background: var(--primary); color: #fff;
    }
    .progress-step.done .step-circle {
      background: #2E7D32; color: #fff;
    }
    .progress-line {
      width: 40px; height: 2px;
      background: #DDE3EF;
      margin: 0 4px; margin-bottom: 20px;
    }
    .step { display: none; }
    .step.active { display: block; }
    .step-label { font-size: 13px; color: #8888AA; margin-bottom: 16px; }
    .field-group { margin-bottom: 18px; }
    .field-group label {
      display: block;
      font-weight: 600;
      color: #1A1A2E;
      margin-bottom: 6px;
      font-size: 14px;
    }
    .field-group input,
    .field-group textarea,
    .field-group select {
      width: 100%;
      padding: 10px 14px;
      border: 1.5px solid #DDE3EF;
      border-radius: var(--radius-input);
      font-family: var(--font);
      font-size: 14px;
      color: #1A1A2E;
      transition: border-color .2s, box-shadow .2s;
      outline: none;
      background: #fff;
    }
    .field-group input:focus,
    .field-group textarea:focus,
    .field-group select:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(21,101,192,.12);
    }
    .field-group input.error,
    .field-group textarea.error,
    .field-group select.error {
      border-color: var(--error);
      box-shadow: 0 0 0 3px rgba(198,40,40,.10);
    }
    .field-group .error-msg {
      font-size: 12px;
      color: var(--error);
      margin-top: 4px;
      display: none;
    }
    .field-group .error-msg.show { display: block; }
    .checkbox-group .checkbox-label {
      display: flex; align-items: center; gap: 10px;
      cursor: pointer; font-weight: 400;
    }
    .checkbox-label input[type=checkbox] { width: 18px; height: 18px; cursor: pointer; }
    .step-nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 24px;
      gap: 12px;
    }
    .btn-primary, .btn-submit, .btn-outline {
      padding: 12px 24px;
      border-radius: 8px;
      font-family: var(--font);
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      transition: all .2s;
    }
    .btn-primary, .btn-submit {
      background: var(--primary);
      color: #fff;
    }
    .btn-submit { flex: 1; max-width: 300px; }
    .btn-primary:hover, .btn-submit:hover {
      background: var(--primary-dark);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0,0,0,.15);
    }
    .btn-primary:disabled, .btn-submit:disabled {
      opacity: .6; cursor: not-allowed; transform: none;
    }
    .btn-outline {
      background: #fff;
      color: var(--primary);
      border: 1.5px solid var(--primary);
    }
    .btn-outline:hover { background: #E3F2FD; }
    .error-banner {
      background: #FFEBEE;
      border: 1px solid #FFCDD2;
      border-radius: 8px;
      padding: 12px 16px;
      color: var(--error);
      font-size: 14px;
      margin-bottom: 16px;
      display: none;
    }
    .error-banner.show { display: block; }
    #successPage {
      text-align: center;
      padding: 40px 20px;
    }
    .success-icon { font-size: 64px; margin-bottom: 16px; }
    #successPage h2 { font-size: 22px; color: var(--success); margin-bottom: 12px; }
    #successPage p  { color: #555577; font-size: 15px; margin-bottom: 16px; }
    .req-num-box {
      background: #E8F5E9;
      border: 2px solid #2E7D32;
      border-radius: 10px;
      padding: 16px 24px;
      margin: 16px 0;
      font-size: 18px;
      color: var(--success);
    }
    .req-num-box strong { font-size: 24px; display: block; margin-top: 4px; }
    .review-item {
      display: flex; justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid #F0F2F8;
    }
    .review-item:last-child { border-bottom: none; }
    .review-label { font-weight: 600; color: #555577; font-size: 14px; }
    .review-value { color: #1A1A2E; font-size: 14px; }
    @media (max-width: 480px) {
      .card { padding: 20px 16px; }
      .step-nav { flex-direction: column-reverse; }
      .btn-submit, .btn-primary, .btn-outline { width: 100%; text-align: center; }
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
        <div id="errorBanner" class="error-banner"></div>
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
          <strong id="requestNumberDisplay"></strong>
        </div>
        <p>احتفظ بهذا الرقم للمتابعة والاستفسار</p>
        <button type="button" class="btn-primary" onclick="resetForm()"
                style="margin-top:8px">تسجيل طلب آخر</button>
      </div>
    </div>
  </div>

  <script>
    const WEBHOOK_URL   = '__N8N_WEBHOOK_URL__';
    const FIELD_NAMES   = ${fieldNamesJson};
    const TOTAL_STEPS   = ${stepNums.length};
    let   currentStep   = ${stepNums[0] || 1};
    const formData      = {};

    function showStep(stepNum) {
      document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
      const target = document.getElementById('step' + stepNum);
      if (target) target.classList.add('active');
      currentStep = stepNum;
      updateProgress();
    }

    function updateProgress() {
      for (let i = 1; i <= TOTAL_STEPS; i++) {
        const el = document.getElementById('prog' + i);
        if (!el) continue;
        el.classList.toggle('active', i === currentStep);
        el.classList.toggle('done',   i < currentStep);
      }
    }

    function goStep(num) { showStep(num); }

    function nextStep(currentNum) {
      const form  = document.getElementById('step' + currentNum);
      const inputs = form.querySelectorAll('input,select,textarea');
      let valid = true;
      inputs.forEach(inp => {
        if (inp.required && !inp.value.trim() && inp.type !== 'checkbox') {
          inp.classList.add('error');
          valid = false;
        } else if (inp.required && inp.type === 'checkbox' && !inp.checked) {
          inp.classList.add('error');
          valid = false;
        } else {
          inp.classList.remove('error');
        }
      });
      if (!valid) {
        showError('يرجى ملء جميع الحقول الإلزامية قبل المتابعة');
        return;
      }
      hideError();
      collectStepData(currentNum);
      if (TOTAL_STEPS > 1 && currentNum === TOTAL_STEPS) {
        buildReview();
        document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
        const rev = document.getElementById('stepReview');
        if (rev) rev.classList.add('active');
      } else {
        showStep(currentNum + 1);
      }
    }

    function collectStepData(stepNum) {
      const form   = document.getElementById('step' + stepNum);
      const inputs = form.querySelectorAll('input,select,textarea');
      inputs.forEach(inp => {
        if (inp.type === 'checkbox') {
          formData[inp.name] = inp.checked ? 'نعم' : 'لا';
        } else {
          formData[inp.name] = inp.value.trim();
        }
      });
    }

    function buildReview() {
      const container = document.getElementById('reviewContent');
      if (!container) return;
      container.innerHTML = Object.entries(formData)
        .filter(([k]) => FIELD_NAMES[k])
        .map(([k, v]) => \`
          <div class="review-item">
            <span class="review-label">\${FIELD_NAMES[k]}</span>
            <span class="review-value">\${v || '—'}</span>
          </div>
        \`).join('');
    }

    function showError(msg) {
      const banner = document.getElementById('errorBanner');
      banner.textContent = msg;
      banner.classList.add('show');
    }

    function hideError() {
      document.getElementById('errorBanner').classList.remove('show');
    }

    function resetForm() {
      document.getElementById('mainForm').reset();
      Object.keys(formData).forEach(k => delete formData[k]);
      showStep(${stepNums[0] || 1});
      document.getElementById('successPage').style.display = 'none';
      document.getElementById('formWrapper').style.display = 'block';
      hideError();
    }

    document.getElementById('mainForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      collectStepData(currentStep);

      const submitBtn = document.querySelector('#submitBtn');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = '⏳ جارٍ إرسال طلبك...';
      }
      hideError();

      try {
        const response = await fetch(WEBHOOK_URL, {
          method : 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body   : JSON.stringify(formData),
        });

        let result;
        try { result = await response.json(); }
        catch { result = { status: response.ok ? 'success' : 'error' }; }

        if (result.status === 'success') {
          document.getElementById('formWrapper').style.display = 'none';
          document.getElementById('successPage').style.display = 'block';
          document.getElementById('requestNumberDisplay').textContent =
            result.requestNumber || '—';
        } else {
          showError(result.message || 'حدث خطأ. يرجى المحاولة مجدداً.');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'إرسال الطلب';
          }
        }
      } catch (err) {
        showError('تعذّر الاتصال بالخادم. تحقق من اتصالك بالإنترنت وحاول مجدداً.');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'إرسال الطلب';
        }
      }
    });

    // إزالة حالة الخطأ عند الكتابة
    document.querySelectorAll('input,select,textarea').forEach(inp => {
      inp.addEventListener('input', () => inp.classList.remove('error'));
    });
  </script>
</body>
</html>`;
}
