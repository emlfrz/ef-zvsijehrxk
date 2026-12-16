/* Page Contact : copie, composeur de message. */
{
const { $, $$, copy, reveal } = UI;
const MAIL = "emile.frezza1@gmail.com";
$$("[data-copy]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); copy(b.dataset.copy, "Adresse copiée"); }));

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
