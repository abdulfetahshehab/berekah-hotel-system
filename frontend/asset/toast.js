
(function () {
  const ICONS = {
    success: '✓',
    error: '✕',
    info: 'i',
  };

  function ensureContainer() {
    let container = document.getElementById('toastContainer');
    if (container) return container;

    container = document.createElement('div');
    container.id = 'toastContainer';
    document.body.appendChild(container);
    return container;
  }

  window.showToast = function (message, type = 'info', duration = 3000) {
    if (!message) return;
    const container = ensureContainer();
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    toast.innerHTML = `
      <span class="toast-icon">${ICONS[type] || ICONS.info}</span>
      <span class="toast-message"></span>
    `;

    // Use textContent for safety (no HTML injection from messages)
    toast.querySelector('.toast-message').textContent = message;

    container.appendChild(toast);

    // Trigger slide-in
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    // Auto-remove
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  };
})();