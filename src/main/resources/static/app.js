const API_URL = "/api/announcements";

const state = {
  announcements: [],
  filter: "all",
  search: ""
};

const elements = {
  table: document.querySelector("#announcementTable"),
  empty: document.querySelector("#emptyState"),
  modal: document.querySelector("#announcementModal"),
  deleteModal: document.querySelector("#deleteModal"),
  form: document.querySelector("#announcementForm"),
  titleInput: document.querySelector("#titleInput"),
  messageInput: document.querySelector("#messageInput"),
  startDateInput: document.querySelector("#startDateInput"),
  endDateInput: document.querySelector("#endDateInput"),
  idInput: document.querySelector("#announcementId"),
  formError: document.querySelector("#formError"),
  saveButton: document.querySelector("#saveButton"),
  toast: document.querySelector("#toast")
};

function localToday() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function getStatus(announcement) {
  const today = localToday();
  if (announcement.endDate < today) return "expired";
  if (announcement.startDate > today) return "scheduled";
  return "active";
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(`${value}T12:00:00`));
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

async function api(path = "", options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });

  if (!response.ok) {
    let message = "Something went wrong";
    try {
      const error = await response.json();
      message = error.message || Object.values(error.validationErrors || {}).join(", ") || message;
      if (error.validationErrors) {
        message = Object.values(error.validationErrors).join(" ");
      }
    } catch (_) {}
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => elements.toast.classList.remove("show"), 2800);
}

function updateCounts() {
  const counts = {
    all: state.announcements.length,
    active: state.announcements.filter(item => getStatus(item) === "active").length,
    scheduled: state.announcements.filter(item => getStatus(item) === "scheduled").length,
    expired: state.announcements.filter(item => getStatus(item) === "expired").length
  };

  document.querySelector("#totalCount").textContent = counts.all;
  document.querySelector("#activeCount").textContent = counts.active;
  document.querySelector("#scheduledCount").textContent = counts.scheduled;
  document.querySelector("#navCount").textContent = counts.all;
  document.querySelector("#allTabCount").textContent = counts.all;
  document.querySelector("#activeTabCount").textContent = counts.active;
  document.querySelector("#scheduledTabCount").textContent = counts.scheduled;
  document.querySelector("#expiredTabCount").textContent = counts.expired;
}

function renderTable() {
  const search = state.search.toLowerCase();
  const filtered = state.announcements
    .filter(item => state.filter === "all" || getStatus(item) === state.filter)
    .filter(item => item.title.toLowerCase().includes(search) || item.message.toLowerCase().includes(search))
    .sort((a, b) => b.startDate.localeCompare(a.startDate));

  elements.empty.querySelector("h2").textContent = "No announcements found";
  elements.empty.querySelector("p").textContent = "Create an announcement or adjust your search.";
  elements.empty.hidden = filtered.length > 0;
  elements.table.innerHTML = filtered.map(item => {
    const status = getStatus(item);
    return `
      <tr>
        <td>
          <div class="announcement-info">
            <strong>${escapeHtml(item.title)}</strong>
            <p>${escapeHtml(item.message)}</p>
          </div>
        </td>
        <td><span class="status status-${status}">${status[0].toUpperCase()}${status.slice(1)}</span></td>
        <td>${formatDate(item.startDate)}</td>
        <td>${formatDate(item.endDate)}</td>
        <td>
          <div class="row-actions">
            <button class="icon-button" type="button" data-action="edit" data-id="${item.id}" aria-label="Edit ${escapeHtml(item.title)}">
              <svg viewBox="0 0 24 24"><path d="M13.5 6.5L17.5 10.5M4 20L8.5 19L19 8.5C19.8 7.7 19.8 6.4 19 5.6L18.4 5C17.6 4.2 16.3 4.2 15.5 5L5 15.5L4 20Z"/></svg>
            </button>
            <button class="icon-button danger" type="button" data-action="delete" data-id="${item.id}" aria-label="Delete ${escapeHtml(item.title)}">
              <svg viewBox="0 0 24 24"><path d="M4 7H20M9 7V4H15V7M7 7L8 20H16L17 7M10 11V16M14 11V16"/></svg>
            </button>
          </div>
        </td>
      </tr>`;
  }).join("");
}

async function loadAnnouncements() {
  const refreshButton = document.querySelector("#refreshButton");
  const statusDot = document.querySelector(".status-dot");
  const statusTitle = document.querySelector("#apiStatusTitle");
  const statusDetail = document.querySelector("#apiStatusDetail");
  refreshButton?.classList.add("loading");
  try {
    state.announcements = await api();
    statusDot?.classList.remove("offline");
    if (statusTitle) statusTitle.textContent = "API connected";
    if (statusDetail) statusDetail.textContent = "Live system";
    updateCounts();
    renderTable();
  } catch (error) {
    statusDot?.classList.add("offline");
    if (statusTitle) statusTitle.textContent = "API unavailable";
    if (statusDetail) statusDetail.textContent = "Check server";
    elements.empty.hidden = false;
    elements.empty.querySelector("h2").textContent = "Could not load announcements";
    elements.empty.querySelector("p").textContent = "Check that the API is running and try again.";
    showToast(error.message);
  } finally {
    refreshButton?.classList.remove("loading");
  }
}

function openModal(announcement = null) {
  elements.form.reset();
  elements.formError.textContent = "";
  elements.idInput.value = announcement?.id || "";
  elements.titleInput.value = announcement?.title || "";
  elements.messageInput.value = announcement?.message || "";
  elements.startDateInput.value = announcement?.startDate || localToday();
  elements.endDateInput.value = announcement?.endDate || localToday();
  document.querySelector("#titleCount").textContent = elements.titleInput.value.length;
  document.querySelector("#messageCount").textContent = elements.messageInput.value.length;
  document.querySelector("#modalEyebrow").textContent = announcement ? "Update" : "Create";
  document.querySelector("#modalTitle").textContent = announcement ? "Edit announcement" : "New announcement";
  elements.saveButton.textContent = announcement ? "Save changes" : "Create announcement";
  elements.modal.hidden = false;
  document.body.style.overflow = "hidden";
  window.setTimeout(() => elements.titleInput.focus(), 50);
}

function closeModal() {
  elements.modal.hidden = true;
  document.body.style.overflow = "";
}

document.querySelector("#newAnnouncementButton").addEventListener("click", () => openModal());
document.querySelector("#closeModalButton").addEventListener("click", closeModal);
document.querySelector("#cancelButton").addEventListener("click", closeModal);
elements.modal.addEventListener("click", event => {
  if (event.target === elements.modal) closeModal();
});

elements.titleInput.addEventListener("input", event => {
  document.querySelector("#titleCount").textContent = event.target.value.length;
});
elements.messageInput.addEventListener("input", event => {
  document.querySelector("#messageCount").textContent = event.target.value.length;
});

elements.form.addEventListener("submit", async event => {
  event.preventDefault();
  elements.formError.textContent = "";
  const id = elements.idInput.value;
  const payload = {
    title: elements.titleInput.value.trim(),
    message: elements.messageInput.value.trim(),
    startDate: elements.startDateInput.value,
    endDate: elements.endDateInput.value
  };

  if (payload.endDate < payload.startDate) {
    elements.formError.textContent = "End date cannot be earlier than start date.";
    return;
  }

  elements.saveButton.disabled = true;
  try {
    if (id) {
      await api(`/${id}`, { method: "PUT", body: JSON.stringify(payload) });
      showToast("Announcement updated");
    } else {
      await api("", { method: "POST", body: JSON.stringify(payload) });
      showToast("Announcement created");
    }
    closeModal();
    await loadAnnouncements();
  } catch (error) {
    elements.formError.textContent = error.message;
  } finally {
    elements.saveButton.disabled = false;
  }
});

elements.table.addEventListener("click", async event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  const announcement = state.announcements.find(item => item.id === id);

  if (button.dataset.action === "edit") {
    openModal(announcement);
  }

  if (button.dataset.action === "delete") {
    document.querySelector("#deleteModalMessage").textContent =
      `"${announcement.title}" will be permanently removed.`;
    elements.deleteModal.hidden = false;
    document.body.style.overflow = "hidden";
    document.querySelector("#confirmDeleteButton").dataset.id = id;
  }
});

document.querySelector("#cancelDeleteButton").addEventListener("click", () => {
  elements.deleteModal.hidden = true;
  document.body.style.overflow = "";
});

document.querySelector("#confirmDeleteButton").addEventListener("click", async event => {
  const id = Number(event.currentTarget.dataset.id);
  event.currentTarget.disabled = true;
  try {
    await api(`/${id}`, { method: "DELETE" });
    elements.deleteModal.hidden = true;
    document.body.style.overflow = "";
    showToast("Announcement deleted");
    await loadAnnouncements();
  } catch (error) {
    showToast(error.message);
  } finally {
    event.currentTarget.disabled = false;
  }
});

elements.deleteModal.addEventListener("click", event => {
  if (event.target === elements.deleteModal) {
    elements.deleteModal.hidden = true;
    document.body.style.overflow = "";
  }
});

document.querySelector("#refreshButton").addEventListener("click", loadAnnouncements);

document.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach(tab => tab.classList.remove("active"));
    button.classList.add("active");
    state.filter = button.dataset.filter;
    renderTable();
  });
});

document.querySelector("#searchInput").addEventListener("input", event => {
  state.search = event.target.value;
  renderTable();
});

document.querySelector(".mobile-menu").addEventListener("click", () => {
  document.querySelector(".sidebar").classList.toggle("open");
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !elements.modal.hidden) closeModal();
  if (event.key === "Escape" && !elements.deleteModal.hidden) {
    elements.deleteModal.hidden = true;
    document.body.style.overflow = "";
  }
  if (event.key === "/" && elements.modal.hidden && elements.deleteModal.hidden) {
    event.preventDefault();
    document.querySelector("#searchInput").focus();
  }
});

document.querySelector("#todayLabel").textContent = new Intl.DateTimeFormat("en", {
  weekday: "short",
  month: "short",
  day: "numeric"
}).format(new Date());

loadAnnouncements();
