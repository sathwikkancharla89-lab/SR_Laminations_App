// ---------- Navigation ----------
function showSection(id) {
  document.querySelectorAll("main section").forEach(sec => sec.classList.remove("active"));
  document.getElementById(id).classList.add("active");

  document.querySelectorAll("nav button").forEach(btn => btn.classList.remove("active-btn"));
  document.querySelector(nav button[onclick="showSection('${id}')"]).classList.add("active-btn");
}

// ---------- Persistent Storage ----------
const workers = JSON.parse(localStorage.getItem("workers")) || [];
const projects = JSON.parse(localStorage.getItem("projects")) || [];

// ---------- Populate Project Dropdown ----------
function populateProjectDropdown() {
  const select = document.getElementById("worker-project");
  select.innerHTML = '<option value="">Select Project</option>';
  projects.forEach(p => {
    const option = document.createElement("option");
    option.value = p;
    option.textContent = p;
    select.appendChild(option);
  });
}

// ---------- Populate Filter Dropdown ----------
function populateFilterDropdown() {
  const filter = document.getElementById("filter-project");
  filter.innerHTML = '<option value="">All Projects</option>';
  projects.forEach(p => {
    const option = document.createElement("option");
    option.value = p;
    option.textContent = p;
    filter.appendChild(option);
  });
}

// ---------- Save Functions ----------
function saveWorkers() { localStorage.setItem("workers", JSON.stringify(workers)); }
function saveProjects() { localStorage.setItem("projects", JSON.stringify(projects)); }

// ---------- Render Workers ----------
function renderWorkers(filterProject = "") {
  const workerList = document.getElementById("worker-list");
  workerList.innerHTML = "";

  workers.forEach((w, idx) => {
    if (filterProject && w.project !== filterProject) return;

    const div = document.createElement("div");
    div.classList.add("worker-card");
    div.innerHTML = `
      <strong>${w.name}</strong> (${w.job}) 
      <div class="worker-card-content">
        Phone: ${w.phone} | Address: ${w.address} <br>
        Project: ${w.project} <br>
        Wage: ₹${w.wage} | Advance: ₹${w.advance} | Deduction: ₹${w.deduction} <br>
        <b>Net Balance: ₹${w.net}</b> <br>
        <button class="edit-btn">✏ Edit</button>
        <button class="delete-btn">🗑 Delete</button>
      </div>
    `;
    div.addEventListener("click", () => div.classList.toggle("active"));

    div.querySelector(".delete-btn").addEventListener("click", e => {
      e.stopPropagation();
      workers.splice(idx, 1);
      saveWorkers();
      renderWorkers(filterProject);
    });

    div.querySelector(".edit-btn").addEventListener("click", e => {
      e.stopPropagation();
      populateForm(w, idx);
    });

    workerList.appendChild(div);
  });
}

// ---------- Populate Form for Edit ----------
function populateForm(worker, idx) {
  document.getElementById("worker-name").value = worker.name;
  document.getElementById("worker-phone").value = worker.phone;
  document.getElementById("worker-address").value = worker.address;
  document.getElementById("worker-job").value = worker.job;
  document.getElementById("worker-wage").value = worker.wage;
  document.getElementById("worker-advance").value = worker.advance;
  document.getElementById("worker-deduction").value = worker.deduction;
  document.getElementById("worker-project").value = worker.project;

  workers.splice(idx, 1);
  saveWorkers();
  renderWorkers();
}

// ---------- Worker Form Submit ----------
document.getElementById("worker-form").addEventListener("submit", function(event) {
  event.preventDefault();

  const name = document.getElementById("worker-name").value;
  const phone = document.getElementById("worker-phone").value;
  const address = document.getElementById("worker-address").value;
  const job = document.getElementById("worker-job").value;
  const wage = parseFloat(document.getElementById("worker-wage").value) || 0;
  const advance = parseFloat(document.getElementById("worker-advance").value) || 0;
  const deduction = parseFloat(document.getElementById("worker-deduction").value) || 0;
  const project = document.getElementById("worker-project").value;
  const net = wage - advance - deduction;

  workers.push({name, phone, address, job, wage, advance, deduction, project, net});
  saveWorkers();
  renderWorkers();
  this.reset();
});

// ---------- Render Projects ----------
function renderProjects() {
  const projectList = document.getElementById("project-list");
  projectList.innerHTML = "";

  projects.forEach((p, idx) => {
    const div = document.createElement("div");
    const count = workers.filter(w => w.project === p).length;
    div.textContent = ${p} (${count} worker${count !== 1 ? 's' : ''});

    const delBtn = document.createElement("button");
    delBtn.textContent = "🗑";
    delBtn.style.float = "right";
    delBtn.addEventListener("click", () => {
      projects.splice(idx,1);
      saveProjects();
      renderProjects();
      renderWorkers();
    });

    div.appendChild(delBtn);
    projectList.appendChild(div);
  });

  populateProjectDropdown();
  populateFilterDropdown();
}

// ---------- Add Project ----------
function addProject() {
  const name = prompt("Enter project name:");
  if (name) {
    projects.push(name);
    saveProjects();
    renderProjects();
  }
}

// ---------- Filter Workers ----------
document.getElementById("filter-project").addEventListener("change", function() {
  renderWorkers(this.value);
});

// ---------- Reports ----------
function generateReports() {
  const tbody = document.querySelector("#reports-table tbody");
  tbody.innerHTML = "";

  const projectData = projects.map(p => {
    const projectWorkers = workers.filter(w => w.project === p);
    const totalWage = projectWorkers.reduce((sum, w) => sum + w.wage, 0);
    const totalAdvance = projectWorkers.reduce((sum, w) => sum + w.advance, 0);
    const totalDeduction = projectWorkers.reduce((sum, w) => sum + w.deduction, 0);
    const netPayment = projectWorkers.reduce((sum, w) => sum + w.net, 0);

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p}</td>
      <td>${projectWorkers.length}</td>
      <td>₹${totalWage}</td>
      <td>₹${totalAdvance}</td>
      <td>₹${totalDeduction}</td>
      <td>₹${netPayment}</td>
    `;
    tbody.appendChild(tr);

    return { project: p, netPayment };
  });

  generateChart(projectData);
}

// ---------- Chart ----------
let netChart;
function generateChart(data) {
  const ctx = document.getElementById("netChart").getContext("2d");
  if (netChart) netChart.destroy();

  netChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: data.map(d => d.project),
      datasets: [{
        label: "Net Payment (₹)",
        data: data.map(d => d.netPayment),
        backgroundColor: "rgba(204,0,0,0.7)"
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false }, title: { display: true, text: "Net Payment per Project" } },
      scales: { y: { beginAtZero: true } }
    }
  });
}

document.querySelector("nav button[onclick=\"showSection('reports')\"]").addEventListener("click", generateReports);

// ---------- Export CSV ----------
document.getElementById("export-reports").addEventListener("click", function() {
  const rows = Array.from(document.querySelectorAll("#reports-table tr"));
  const csv = rows.map(row => {
    const cols = Array.from(row.querySelectorAll("th, td"));
    return cols.map(col => "${col.innerText}").join(",");
  }).