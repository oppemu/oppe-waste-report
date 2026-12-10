
(() => {
  'use strict';
  const allowedHub = new Set(['/Landscape-and-Environment-Section/', '/Landscape-and-Environment-Section/index.html']);
  const view = document.getElementById('report-view');
  const notice = document.getElementById('open-app');
  const status = document.getElementById('import-status');
  let visible = false, controller;
  const hub = () => {
    try {
      const p = window.parent;
      if (p === window || p.location.origin !== window.location.origin || !allowedHub.has(p.location.pathname)) return null;
      const api = p.HubSeparatedReports;
      return typeof api?.request === 'function' && typeof api?.scope === 'function' ? api : null;
    } catch (_) { return null; }
  };
  const request = (payload) => {
    const api = hub();
    if (api) return api.request(window, 'report', payload);
    const error = new Error('เปิดรายงานจากแอปหลักเพื่อใช้ข้อมูลเดิม');
    error.code = 'ACCESS_DENIED';
    return Promise.reject(error);
  };
  const scope = () => hub()?.scope(window, 'report') || null;
  const defaultSignatory = () => {
    const value = hub()?.letterDefaults?.(window, 'report')?.signatory;
    return typeof value === 'string' && value.length <= 80 ? value : '';
  };
  const page = {
    enter() {
      if (!hub()) return false;
      visible = true;
      notice.hidden = true;
      view.hidden = false;
      controller ||= window.HubReportController.create({scope, request, defaultSignatory, viewing:()=>visible && !window.frameElement?.closest('[hidden]')});
      controller.enter();
      return true;
    },
    leave() { visible = false; },
    reset() { visible = false; controller?.reset(); },
    hasData() { return Boolean(controller?.hasData()); },
    dataChanged() { window.dispatchEvent(new Event('mu:data-changed')); },
    profileChanged() { window.dispatchEvent(new Event('mu:profile-changed')); },
  };
  Object.defineProperty(window,'HubSeparatedReportPage',{value:Object.freeze(page)});
  try { page.enter(); }
  catch (error) {
    console.error('Could not start waste report', error);
    status.textContent = 'เปิดรายงานไม่สำเร็จ กรุณากลับไปเปิดจากแอปหลักอีกครั้ง';
    notice.hidden = false;
    view.hidden = true;
  }
})();
