const user = "rinelu";
const perPage = 5;

const pinnedNames = [
  "dotfiles",
  "kepler",
  "Kine",
];

const pinnedList = document.getElementById("pinned-list");
const list = document.getElementById("project-list");
const rangesEl = document.getElementById("ranges");

let projects = [];

function renderPinned(repos) {
  pinnedList.innerHTML = "";

  repos.forEach(repo => {
    const li = document.createElement("li");
    li.className = "pinned";
    li.innerHTML = `
      <a href="${repo.html_url}" target="_blank">${repo.name}</a>
      <p>${repo.description || "No description"}</p>
    `;
    pinnedList.appendChild(li);
  });
}

function renderRange(start) {
  list.innerHTML = "";

  projects.slice(start, start + perPage).forEach(repo => {
    const li = document.createElement("li");
    li.className = "project";
    li.innerHTML = `
      <a href="${repo.html_url}" target="_blank">${repo.name}</a>
      <p>${repo.description || "No description"}</p>
    `;
    list.appendChild(li);
  });

  document.querySelectorAll(".range").forEach(r => {
    r.classList.toggle("active", Number(r.dataset.start) === start);
  });
}

function createRanges() {
  rangesEl.innerHTML = "";

  if (projects.length <= perPage) return;

  for (let i = 0; i < projects.length; i += perPage) {
    const span = document.createElement("span");
    span.className = "range";
    span.dataset.start = i;
    span.textContent = `${i + 1}-${Math.min(i + perPage, projects.length)}`;
    span.onclick = () => renderRange(i);
    rangesEl.appendChild(span);
  }
}

fetch(`https://api.github.com/users/${user}/repos?per_page=100`)
  .then(res => res.json())
  .then(repos => {
    const clean = repos.filter(r => !r.fork);

    const pinned = clean.filter(r => pinnedNames.includes(r.name));
    const rest = clean.filter(r => !pinnedNames.includes(r.name));

    /* ⭐ Sort non-pinned */
    rest.sort((a, b) => {
      if (b.stargazers_count !== a.stargazers_count) {
        return b.stargazers_count - a.stargazers_count;
      }
      return new Date(b.updated_at) - new Date(a.updated_at);
    });

    projects = rest;

    if (pinned.length) {
      renderPinned(pinned);
    }

    createRanges();
    renderRange(0);
  });
