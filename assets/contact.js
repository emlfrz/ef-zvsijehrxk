/* Page Contact : copie, fenêtre de stage, composeur de message. */
{
const { $, $$, copy, reveal } = UI;
const MAIL = "emile.frezza1@gmail.com";
$$("[data-copy]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); copy(b.dataset.copy, "Adresse copiée"); }));

/* Fenêtre de stage : du 15 mars au 2 juillet 2027 */
const start = new Date(2027, 2, 15), end = new Date(2027, 6, 2);
const days = Math.round((end - start) / 864e5) + 1;
$("#weeks").innerHTML = `<span>${Math.floor(days / 7)} semaines</span> de stage`;
const m0 = new Date(2027, 2, 1), m5 = new Date(2027, 7, 1), span = $("#span");
const pos = d => (d - m0) / (m5 - m0) * 100;
span.style.left = pos(start) + "%"; span.style.width = (pos(end) - pos(start)) + "%";
const aObs = new IntersectionObserver(es => { if (es[0].isIntersecting) { $("#avail").classList.add("in"); aObs.disconnect(); } }, { threshold: .4 });
aObs.observe($("#avail"));

/* Composeur */
const f = { name: $("#fName"), org: $("#fOrg"), type: $("#fType"), msg: $("#fMsg") };
const KEY = "ef-contact-draft";
try { const d = JSON.parse(localStorage.getItem(KEY) || "{}"); for (const k in f) if (d[k]) f[k].value = d[k]; } catch (e) {}
function build() {
  const subj = `${f.type.value}${f.org.value.trim() ? " — " + f.org.value.trim() : ""}`;
  const body = `${f.msg.value.trim() || "Bonjour Emile,\n\n…"}\n\n${f.name.value.trim()}${f.org.value.trim() ? "\n" + f.org.value.trim() : ""}`;
  return { subj, body };
}
function update() {
  const { subj, body } = build();
  $("#prev").textContent = `À : ${MAIL}\nObjet : ${subj}\n\n${body}`;
  $("#mailBtn").href = `mailto:${MAIL}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(f).map(([k, el]) => [k, el.value])))); } catch (e) {}
}
Object.values(f).forEach(el => el.addEventListener("input", update));
$("#copyBtn").addEventListener("click", () => { const { subj, body } = build(); copy(`À : ${MAIL}\nObjet : ${subj}\n\n${body}`, "Message copié"); });
$("#form").addEventListener("submit", e => e.preventDefault());
update(); reveal();
}
