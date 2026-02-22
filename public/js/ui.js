// 공통 UI 컴포넌트

export function showToast(message, type = 'info') {
  const existing = document.querySelector('.toast-notification');
  if (existing) existing.remove();

  const colorMap = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-yellow-500 !text-black',
    info: 'bg-blue-500'
  };

  const toast = document.createElement('div');
  toast.className = `toast-notification fixed top-4 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg text-white z-50 transition-opacity duration-300 ${colorMap[type] || colorMap.info}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

export function showLoading(container) {
  if (typeof container === 'string') {
    container = document.getElementById(container);
  }
  container.innerHTML = `
    <div class="flex items-center justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      <span class="ml-3 text-gray-500">로딩 중...</span>
    </div>
  `;
}

export function hideLoading(container) {
  if (typeof container === 'string') {
    container = document.getElementById(container);
  }
  container.innerHTML = '';
}

export function showModal(title, content, onConfirm, confirmText = '확인', cancelText = '취소') {
  const overlay = document.createElement('div');
  overlay.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4';
  overlay.id = 'modal-overlay';

  overlay.innerHTML = `
    <div class="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 transform transition-all">
      <h3 class="text-lg font-bold text-gray-900 mb-2">${title}</h3>
      <div class="text-gray-600 mb-6">${content}</div>
      <div class="flex gap-3">
        <button id="modal-cancel" class="flex-1 py-2.5 px-4 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50">${cancelText}</button>
        <button id="modal-confirm" class="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700">${confirmText}</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  overlay.querySelector('#modal-cancel').onclick = () => overlay.remove();
  overlay.querySelector('#modal-confirm').onclick = () => {
    overlay.remove();
    if (onConfirm) onConfirm();
  };
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.remove();
  });
}

export function showPromptModal(title, message, placeholder, onConfirm, confirmText = '확인', cancelText = '취소') {
  const overlay = document.createElement('div');
  overlay.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4';
  overlay.id = 'modal-overlay';

  overlay.innerHTML = `
    <div class="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 transform transition-all">
      <h3 class="text-lg font-bold text-gray-900 mb-2">${title}</h3>
      <p class="text-gray-600 mb-3">${message}</p>
      <textarea id="modal-input" rows="2" placeholder="${placeholder}"
        class="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none mb-4"></textarea>
      <div class="flex gap-3">
        <button id="modal-cancel" class="flex-1 py-2.5 px-4 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50">${cancelText}</button>
        <button id="modal-confirm" class="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700">${confirmText}</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const input = overlay.querySelector('#modal-input');
  setTimeout(() => input.focus(), 100);

  overlay.querySelector('#modal-cancel').onclick = () => overlay.remove();
  overlay.querySelector('#modal-confirm').onclick = () => {
    const value = input.value.trim();
    overlay.remove();
    if (onConfirm) onConfirm(value);
  };
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.remove();
  });
}

export function showAlert(title, message, onOk) {
  const overlay = document.createElement('div');
  overlay.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4';

  overlay.innerHTML = `
    <div class="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6">
      <h3 class="text-lg font-bold text-gray-900 mb-2">${title}</h3>
      <p class="text-gray-600 mb-6">${message}</p>
      <button class="w-full py-2.5 px-4 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700">확인</button>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.querySelector('button').onclick = () => {
    overlay.remove();
    if (onOk) onOk();
  };
}

export function createStatusBadge(status) {
  const labels = { present: '출석', late: '지각', absent: '결석', excused: '사유결석' };
  const colors = {
    present: 'bg-green-100 text-green-800',
    late: 'bg-yellow-100 text-yellow-800',
    absent: 'bg-red-100 text-red-800',
    excused: 'bg-blue-100 text-blue-800'
  };
  return `<span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-800'}">${labels[status] || status}</span>`;
}

// 학생용 하단 네비게이션 바
export function renderStudentNav(activePage) {
  const nav = document.createElement('nav');
  nav.className = 'fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40';
  nav.innerHTML = `
    <div class="max-w-lg mx-auto flex justify-around py-2">
      <a href="/student/home.html" class="flex flex-col items-center py-1 px-3 ${activePage === 'home' ? 'text-indigo-600' : 'text-gray-400'}">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0h4"/></svg>
        <span class="text-xs mt-0.5">홈</span>
      </a>
      <a href="/student/scan.html" class="flex flex-col items-center py-1 px-3 ${activePage === 'scan' ? 'text-indigo-600' : 'text-gray-400'}">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"/></svg>
        <span class="text-xs mt-0.5">QR스캔</span>
      </a>
      <a href="/student/history.html" class="flex flex-col items-center py-1 px-3 ${activePage === 'history' ? 'text-indigo-600' : 'text-gray-400'}">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>
        <span class="text-xs mt-0.5">출석기록</span>
      </a>
      <a href="/student/friends.html" class="flex flex-col items-center py-1 px-3 ${activePage === 'friends' ? 'text-indigo-600' : 'text-gray-400'}">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
        <span class="text-xs mt-0.5">친구</span>
      </a>
    </div>
  `;
  document.body.appendChild(nav);
}

// 관리자용 사이드/하단 네비게이션
export function renderAdminNav(activePage) {
  const nav = document.createElement('nav');
  nav.className = 'fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 md:top-0 md:left-0 md:bottom-0 md:w-56 md:border-r md:border-t-0';
  nav.innerHTML = `
    <div class="flex justify-around md:flex-col md:justify-start md:py-6 md:gap-1">
      <div class="hidden md:block px-6 pb-4 mb-2 border-b border-gray-200">
        <h2 class="font-bold text-lg text-indigo-600">목자님</h2>
      </div>
      <a href="/admin/dashboard.html" class="flex flex-col md:flex-row items-center py-2 px-3 md:px-6 md:py-3 ${activePage === 'dashboard' ? 'text-indigo-600 md:bg-indigo-50' : 'text-gray-400 md:hover:bg-gray-50'}">
        <svg class="w-6 h-6 md:mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>
        <span class="text-xs md:text-sm mt-0.5 md:mt-0">대시보드</span>
      </a>
      <a href="/admin/students.html" class="flex flex-col md:flex-row items-center py-2 px-3 md:px-6 md:py-3 ${activePage === 'students' ? 'text-indigo-600 md:bg-indigo-50' : 'text-gray-400 md:hover:bg-gray-50'}">
        <svg class="w-6 h-6 md:mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
        <span class="text-xs md:text-sm mt-0.5 md:mt-0">학생관리</span>
      </a>
      <a href="/admin/attendance.html" class="flex flex-col md:flex-row items-center py-2 px-3 md:px-6 md:py-3 ${activePage === 'attendance' ? 'text-indigo-600 md:bg-indigo-50' : 'text-gray-400 md:hover:bg-gray-50'}">
        <svg class="w-6 h-6 md:mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
        <span class="text-xs md:text-sm mt-0.5 md:mt-0">출석관리</span>
      </a>
      <a href="/admin/history.html" class="flex flex-col md:flex-row items-center py-2 px-3 md:px-6 md:py-3 ${activePage === 'history' ? 'text-indigo-600 md:bg-indigo-50' : 'text-gray-400 md:hover:bg-gray-50'}">
        <svg class="w-6 h-6 md:mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
        <span class="text-xs md:text-sm mt-0.5 md:mt-0">통계</span>
      </a>
      <a href="/admin/qr-display.html" class="flex flex-col md:flex-row items-center py-2 px-3 md:px-6 md:py-3 ${activePage === 'qr' ? 'text-indigo-600 md:bg-indigo-50' : 'text-gray-400 md:hover:bg-gray-50'}">
        <svg class="w-6 h-6 md:mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"/></svg>
        <span class="text-xs md:text-sm mt-0.5 md:mt-0">QR표시</span>
      </a>
      <a href="/admin/settings.html" class="flex flex-col md:flex-row items-center py-2 px-3 md:px-6 md:py-3 ${activePage === 'settings' ? 'text-indigo-600 md:bg-indigo-50' : 'text-gray-400 md:hover:bg-gray-50'}">
        <svg class="w-6 h-6 md:mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
        <span class="text-xs md:text-sm mt-0.5 md:mt-0">설정</span>
      </a>
    </div>
  `;
  document.body.appendChild(nav);
}
