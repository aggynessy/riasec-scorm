// Lightweight modal controller (no dependencies).
// Provides confirm() and alert() APIs and handles focus + escape key.

export function createModalController() {
  const modalEl = document.getElementById("appModal");
  const titleEl = document.getElementById("modalTitle");
  const descEl = document.getElementById("modalDesc");

  const btnOk = document.getElementById("modalOkBtn");
  const btnCancel = document.getElementById("modalCancelBtn");
  const btnClose = document.getElementById("modalCloseBtn");

  if (!modalEl || !titleEl || !descEl || !btnOk || !btnCancel || !btnClose) {
    throw new Error("Modal markup not found. Ensure uiShell.js includes #appModal structure.");
  }

  let resolveFn = null;
  let lastActive = null;

  function open({ title, message, okText = "OK", cancelText = "Cancel", showCancel = true }) {
    lastActive = document.activeElement;

    titleEl.textContent = title ?? "Confirm";
    descEl.textContent = message ?? "";
    btnOk.textContent = okText;
    btnCancel.textContent = cancelText;

    btnCancel.style.display = showCancel ? "" : "none";

    modalEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    // Focus management
    (showCancel ? btnCancel : btnOk).focus();

    return new Promise((resolve) => {
      resolveFn = resolve;
    });
  }

  function close(result) {
    modalEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");

    // Restore focus
    if (lastActive && typeof lastActive.focus === "function") {
      lastActive.focus();
    }

    if (resolveFn) {
      const r = resolveFn;
      resolveFn = null;
      r(result);
    }
  }

  // Click handling (backdrop + close)
  modalEl.addEventListener("click", (e) => {
    const backdrop = e.target.closest("[data-modal-close]");
    if (backdrop) close(false);
  });

  btnClose.addEventListener("click", () => close(false));
  btnCancel.addEventListener("click", () => close(false));
  btnOk.addEventListener("click", () => close(true));

  // ESC key to close
  window.addEventListener("keydown", (e) => {
    if (modalEl.getAttribute("aria-hidden") === "true") return;
    if (e.key === "Escape") close(false);
  });

  return {
    confirm({ title, message, okText, cancelText }) {
      return open({ title, message, okText: okText ?? "Restart", cancelText: cancelText ?? "Cancel", showCancel: true });
    },
    alert({ title, message, okText }) {
      return open({ title, message, okText: okText ?? "OK", cancelText: "", showCancel: false });
    }
  };
}