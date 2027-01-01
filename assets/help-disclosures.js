function revealLinkedDisclosure() {
  let id;
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch {
    return;
  }
  const target = document.getElementById(id);
  const disclosure = target?.closest("details.guide-disclosure, details.release-archive");
  if (!disclosure || disclosure.open) return;

  disclosure.open = true;
  requestAnimationFrame(() => target.scrollIntoView());
}

document.addEventListener("DOMContentLoaded", revealLinkedDisclosure);
window.addEventListener("hashchange", revealLinkedDisclosure);

function initReleaseArchive() {
  const archive = document.querySelector(".download-release-list");
  const toggle = archive?.querySelector(".archive-toggle");
  const groups = archive?.querySelectorAll("details.release-archive");
  if (!toggle || !groups.length) return;

  const expand = toggle.querySelector("[data-expand]");
  const collapse = toggle.querySelector("[data-collapse]");
  const allOpen = () => Array.from(groups).every(group => group.open);
  function syncLabel() {
    expand.hidden = allOpen();
    collapse.hidden = !expand.hidden;
  }
  toggle.addEventListener("click", () => {
    const open = !allOpen();
    groups.forEach(group => { group.open = open; });
    syncLabel();
  });
  groups.forEach(group => group.addEventListener("toggle", syncLabel));
  syncLabel();
  toggle.hidden = false;
}

document.addEventListener("DOMContentLoaded", initReleaseArchive);
