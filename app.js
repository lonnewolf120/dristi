const reports = [
  {
    id: "r1",
    title: "Impersonation messages reported",
    category: "Online scam",
    area: "North district",
    source: "Public advisory",
    confidence: "Corroborated",
    status: "Priority",
    age: "18 min ago",
    summary: "Several public advisories describe messages impersonating local service providers. Residents are encouraged to verify requests through official channels and avoid sharing credentials.",
    sourceUrl: "https://example.org/public-advisory"
  },
  {
    id: "r2",
    title: "Street lighting outage",
    category: "Public safety",
    area: "Central district",
    source: "Municipal notice",
    confidence: "Verified source",
    status: "Monitoring",
    age: "1 hr ago",
    summary: "A municipal notice reports temporary lighting maintenance. Use well-lit public routes where possible and check official updates for repair progress.",
    sourceUrl: "https://example.org/municipal-notice"
  },
  {
    id: "r3",
    title: "Unusual payment requests",
    category: "Online scam",
    area: "East district",
    source: "Consumer alert",
    confidence: "Corroborated",
    status: "Monitoring",
    age: "3 hrs ago",
    summary: "A consumer alert warns of unsolicited payment requests. Confirm unexpected requests independently and report suspected fraud to the relevant service.",
    sourceUrl: "https://example.org/consumer-alert"
  },
  {
    id: "r4",
    title: "Safe-travel advisory updated",
    category: "Community alert",
    area: "South district",
    source: "Community desk",
    confidence: "Verified source",
    status: "Resolved",
    age: "Yesterday",
    summary: "The community desk has updated its general safe-travel guidance. Check local public advisories and plan with trusted contacts.",
    sourceUrl: "https://example.org/community-guidance"
  }
];

const reportList = document.querySelector("#report-list");
const searchInput = document.querySelector("#report-search");
const statusFilter = document.querySelector("#status-filter");
const emptyState = document.querySelector("#empty-state");
const reportCount = document.querySelector("#report-count");
const dialog = document.querySelector("#report-dialog");
const reportForm = document.querySelector("#report-form");
const toast = document.querySelector("#toast");
let toastTimer;

function createCell(className, text) {
  const cell = document.createElement("td");
  if (className) cell.className = className;
  if (text) cell.textContent = text;
  return cell;
}

function renderReports() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const selectedStatus = statusFilter.value;
  const filtered = reports.filter((report) => {
    const matchesQuery = [report.title, report.category, report.area, report.source]
      .some((value) => value.toLocaleLowerCase().includes(query));
    return matchesQuery && (selectedStatus === "all" || report.status === selectedStatus);
  });

  reportList.replaceChildren();
  for (const report of filtered) {
    const row = document.createElement("tr");
    const titleCell = createCell();
    const title = document.createElement("div");
    title.className = "report-title";
    const symbol = document.createElement("span");
    symbol.className = "report-symbol";
    symbol.setAttribute("aria-hidden", "true");
    symbol.textContent = report.category === "Online scam" ? "↗" : "⌖";
    const name = document.createElement("span");
    name.className = "report-name";
    const heading = document.createElement("strong");
    heading.textContent = report.title;
    const subheading = document.createElement("small");
    subheading.textContent = `${report.category} · ${report.age}`;
    name.append(heading, subheading);
    title.append(symbol, name);
    titleCell.append(title);
    row.append(titleCell, createCell("area-cell", report.area));

    const sourceCell = createCell();
    const source = document.createElement("span");
    source.className = "source-cell";
    const sourceCheck = document.createElement("span");
    sourceCheck.className = "source-check";
    sourceCheck.setAttribute("aria-hidden", "true");
    sourceCheck.textContent = "✓";
    const sourceLink = document.createElement("a");
    sourceLink.href = report.sourceUrl;
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";
    sourceLink.textContent = report.source;
    source.append(sourceCheck, sourceLink);
    sourceCell.append(source);
    row.append(sourceCell);

    const confidenceCell = createCell();
    const confidence = document.createElement("span");
    confidence.className = `confidence${report.confidence === "Unverified" ? " low" : ""}`;
    const confidenceDot = document.createElement("i");
    confidenceDot.setAttribute("aria-hidden", "true");
    confidence.append(confidenceDot, document.createTextNode(report.confidence));
    confidenceCell.append(confidence);
    row.append(confidenceCell);

    const statusCell = createCell();
    const status = document.createElement("span");
    status.className = `status-pill ${report.status.toLowerCase()}`;
    status.textContent = report.status;
    statusCell.append(status);
    row.append(statusCell);

    const actionCell = createCell();
    const action = document.createElement("button");
    action.className = "open-report";
    action.type = "button";
    action.setAttribute("aria-label", `View ${report.title}`);
    action.textContent = "→";
    action.addEventListener("click", () => showReport(report));
    actionCell.append(action);
    row.append(actionCell);
    reportList.append(row);
  }
  emptyState.hidden = filtered.length !== 0;
  reportCount.textContent = `Showing ${filtered.length} of ${reports.length} reports`;
}

function showReport(report) {
  showToast(`${report.title} · ${report.status}. ${report.summary}`);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 5000);
}

function closeDialog() {
  dialog.close();
  reportForm.reset();
  document.querySelector("#form-error").hidden = true;
}

document.querySelector("#open-report").addEventListener("click", () => dialog.showModal());
document.querySelector("#close-report").addEventListener("click", closeDialog);
document.querySelector("#cancel-report").addEventListener("click", closeDialog);
document.querySelector("#show-reports").addEventListener("click", () => {
  document.querySelector("#reports").scrollIntoView({ behavior: "smooth", block: "start" });
  searchInput.focus({ preventScroll: true });
});
document.querySelector("#clear-filters").addEventListener("click", () => {
  searchInput.value = "";
  statusFilter.value = "all";
  renderReports();
});
searchInput.addEventListener("input", renderReports);
statusFilter.addEventListener("change", renderReports);

for (const point of document.querySelectorAll("[data-report]")) {
  const activate = () => {
    const report = reports.find((item) => item.id === point.dataset.report);
    if (report) showReport(report);
  };
  point.addEventListener("click", activate);
  point.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activate();
    }
  });
}

reportForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(reportForm);
  const source = String(formData.get("source") || "").trim();
  const summary = String(formData.get("summary") || "").trim();
  const identifyingDetails = [
    String(formData.get("title") || ""),
    String(formData.get("area") || ""),
    summary
  ].join(" ");
  const safeSource = (() => {
    try {
      return new URL(source).protocol === "https:";
    } catch {
      return false;
    }
  })();
  const unsafeDetails = /\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b|\+?\d[\d\s().-]{7,}\d|\b\d{1,5}\s+[A-Za-z0-9.'-]+\s+(?:street|st|road|rd|avenue|ave|lane|ln|drive|dr)\b/i.test(identifyingDetails);

  if (!safeSource || unsafeDetails || !formData.get("privacy")) {
    document.querySelector("#form-error").hidden = false;
    return;
  }

  const report = {
    id: `r${Date.now()}`,
    title: String(formData.get("title")).trim(),
    category: String(formData.get("category")),
    area: String(formData.get("area")).trim(),
    source: "Community submission",
    confidence: "Unverified",
    status: "Monitoring",
    age: "Just now",
    summary,
    sourceUrl: source
  };
  reports.unshift(report);
  renderReports();
  closeDialog();
  showToast("Report added to this demo session for review. It has not been published or sent.");
});

renderReports();
