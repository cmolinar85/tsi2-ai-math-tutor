(() => {
  "use strict";
  const plans = {
    1: [
      ["Review missed questions", "progress"],
      ["Practice one difficult skill", "skills"],
      ["Review key formulas", "resources"]
    ],
    3: [
      ["Take the diagnostic", "diagnostic"],
      ["Practice your two weakest skills", "skills"],
      ["Take a practice test", "test"],
      ["Review mistakes", "progress"]
    ],
    7: [
      ["Take the diagnostic", "diagnostic"],
      ["Identify two skills to work on", "study-plan"],
      ["Practice your weakest skill", "skills"],
      ["Practice your second skill", "skills"],
      ["Ask for help with a difficult question", "tutor"],
      ["Take a practice test", "test"],
      ["Review mistakes and revisit weak areas", "progress"]
    ],
    14: [
      ["Take the diagnostic", "diagnostic"],
      ["Choose three skills to improve", "study-plan"],
      ["Practice one skill at a time", "skills"],
      ["Take a practice test", "test"],
      ["Revisit skills you missed", "skills"],
      ["Take another practice test", "test"],
      ["Review key formulas", "resources"]
    ],
    30: [
      ["Take the diagnostic", "diagnostic"],
      ["Choose your focus areas", "study-plan"],
      ["Practice the weakest areas first", "skills"],
      ["Take a practice test", "test"],
      ["Review mistakes with the tutor", "tutor"],
      ["Practice the remaining difficult skills", "skills"],
      ["Take a final practice test", "test"],
      ["Review key formulas", "resources"]
    ]
  };
  const key = "mathtrail.prep.v1";
  const byId = id => document.getElementById(id);
  const select = byId("prep-window");
  const list = byId("prep-steps");
  const next = byId("prep-next");
  const note = byId("prep-note");
  let state = { duration: "7", checks: {} };
  const unavailable = () => { note.textContent = "Storage unavailable. Checks last until you reload."; };
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (data && Object.hasOwn(plans, data.duration) && data.checks && typeof data.checks === "object") {
      state = data;
    }
  } catch { unavailable(); }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(state)); } catch { unavailable(); }
  }
  select.value = state.duration;
  const tasks = () => plans[select.value];
  const checked = i => state.checks[select.value]?.[i] === true;
  function openTask(index) {
    const destination = tasks()[index]?.[1] || "progress";
    if (destination === "test") byId("home-start-test").click();
    else document.querySelector('.nav-button[data-section="' + destination + '"]').click();
  }
  function update() {
    const total = tasks().length;
    const count = tasks().filter((_, i) => checked(i)).length;
    byId("prep-count").textContent = count + " of " + total + " tasks complete";
    byId("prep-meter").value = count / total;
    next.textContent = count === total ? "Review progress →" : "Open next task →";
  }
  function render() {
    list.replaceChildren();
    tasks().forEach(([title], i) => {
      const row = document.createElement("li");
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = checked(i);
      box.addEventListener("change", () => {
        if (!Array.isArray(state.checks[select.value])) state.checks[select.value] = [];
        state.checks[select.value][i] = box.checked;
        save();
        update();
      });
      label.append(box, title);
      const link = document.createElement("button");
      link.type = "button";
      link.textContent = "Open →";
      link.setAttribute("aria-label", "Open task " + (i + 1) + " — " + title);
      link.addEventListener("click", () => openTask(i));
      row.append(label, link);
      list.append(row);
    });
    update();
  }
  next.addEventListener("click", () => openTask(tasks().findIndex((_, i) => !checked(i))));
  select.addEventListener("change", () => { state.duration = select.value; save(); render(); });
  render();
})();
