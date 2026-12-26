// Built by @frenkiofficial — https://github.com/frenkiofficial
const P_FIELDS = ["clinic","owner","pet","species","care","vet","date","time","price","discount","msgType","channel","tone","perk","note"];
let pSelected = 0, pCopies = 0, pPreset = 0;
function pMoney(n){ return "$" + Number(n || 0).toFixed(2); }
function pFinalPrice(d){ return Math.max(0, Number(d.price || 0) * (1 - Math.min(90, Math.max(0, Number(d.discount || 0))) / 100)); }
function pChecks(d){
  return [
    ["Clinic / shop named", !!d.clinic.trim()], ["Owner greeted by name", !!d.owner.trim()],
    ["Pet named", !!d.pet.trim()], ["Care / product clear", !!d.care.trim()],
    ["Vet / groomer named", !!d.vet.trim()], ["Date included", !!d.date.trim()],
    ["Price shown", Number(d.price) > 0], ["Perk included", !!d.perk.trim()],
    ["Helpful note added", !!d.note.trim()],
    ["Easy reply action", ["WhatsApp","SMS","Email"].includes(d.channel)]
  ];
}
function pScore(d){ return pChecks(d).filter(c => c[1]).length * 10; }
function pVariants(d){
  const pay = pMoney(pFinalPrice(d));
  const deal = Number(d.discount) > 0 ? ` (${d.discount}% off ${pMoney(d.price)})` : "";
  const when = `${d.date} at ${d.time}`;
  const optOut = d.channel === "Email" ? "\n\nPrefer fewer emails? Reply UNSUBSCRIBE." : "\nReply STOP to opt out.";
  const subject = d.channel === "Email" ? `Subject: ${d.pet}'s ${d.care} at ${d.clinic} — ${d.date}\n\n` : "";
  const emoji = { dog: "🐶", cat: "🐱", rabbit: "🐰", bird: "🐦" }[d.species] || "🐾";
  const openings = {
    "Care reminder": [`Hi ${d.owner}! A friendly reminder for ${d.pet} from ${d.clinic} ${emoji}`, `Hello ${d.owner}, this is ${d.clinic} about ${d.pet}.`, `Hi ${d.owner} — ${d.pet} is due for a visit to ${d.clinic}!`],
    "Special offer": [`Hi ${d.owner}! A little treat for ${d.pet} from ${d.clinic} ✨`, `Hello ${d.owner}, ${d.clinic} has an offer picked for ${d.pet}.`, `Hi ${d.owner} — pamper time for ${d.pet} at ${d.clinic}.`],
    "Reorder reminder": [`Hi ${d.owner}! ${d.pet}'s favourites are running low at ${d.clinic} ${emoji}`, `Hello ${d.owner}, this is ${d.clinic} with a reorder reminder for ${d.pet}.`, `Hi ${d.owner} — time to restock for ${d.pet}?`]
  };
  const open = openings[d.msgType] || openings["Care reminder"];
  const action = d.msgType === "Reorder reminder"
    ? "Reply YES and we will set it aside for pickup or delivery."
    : "Reply YES to confirm, or tell us if you need a new time.";
  const perk = d.perk.trim() ? `\nIncluded: ${d.perk.trim()}.` : "";
  const note = d.note.trim() ? `\nGood to know: ${d.note.trim()}` : "";
  if (d.tone === "Short & sweet") {
    return [
      `${subject}Hi ${d.owner}, ${d.clinic}: ${d.pet}'s ${d.care} with ${d.vet}, ${when}. ${pay}${deal}. ${action}${optOut}`,
      `${subject}${d.owner}, ${d.pet} is due for ${d.care} at ${d.clinic} on ${when} with ${d.vet}. ${pay}${deal}. ${action}${optOut}`,
      `${subject}Hi ${d.owner}! ${d.care} for ${d.pet}, ${when}, ${d.vet} at ${d.clinic}. ${pay}${deal}.${perk}\n${action}${optOut}`
    ];
  }
  const sign = d.tone === "Professional" ? `\n\nKind regards,\nThe ${d.clinic} team` : `\n\nGive ${d.pet} a pat from us,\n${d.clinic}`;
  return [
    `${subject}${open[0]}\n\n${d.pet}'s ${d.care} with ${d.vet} is booked for ${when}. Total: ${pay}${deal}.${perk}${note}\n\n${action}${sign}${optOut}`,
    `${subject}${open[1]}\n\n${d.care} for ${d.pet} with ${d.vet} — ${when}, ${pay}${deal}.${perk}${note}\n\n${action}${sign}${optOut}`,
    `${subject}${open[2]}\n\nWe have ${d.pet} down for ${d.care} with ${d.vet} on ${when}. You will pay ${pay}${deal}.${perk}${note}\n\n${action}${sign}${optOut}`
  ];
}
function pRead(){ const d = {}; P_FIELDS.forEach(id => { d[id] = document.getElementById(id).value; }); return d; }
function pRender(){
  const d = pRead(), variants = pVariants(d), text = variants[pSelected];
  document.getElementById("statScore").textContent = pScore(d) + " / 100";
  document.getElementById("statPrice").textContent = pMoney(pFinalPrice(d));
  document.getElementById("statChars").textContent = text.length;
  document.getElementById("statCopies").textContent = pCopies;
  document.getElementById("previewTitle").textContent = `Preview — ${d.channel} · variant ${pSelected + 1} of 3`;
  document.getElementById("previewText").textContent = text;
  document.getElementById("previewMeta").textContent = `${d.msgType} · ${d.tone} · ${text.length} characters · owner pays ${pMoney(pFinalPrice(d))}` + (Number(d.discount) > 0 ? ` after ${d.discount}% off` : "");
  document.getElementById("checklist").innerHTML = pChecks(d).map(c => `<li class="${c[1] ? "ok" : ""}">${c[1] ? "✓" : "○"} ${c[0]}</li>`).join("");
  document.getElementById("variants").innerHTML = variants.map((v, i) => `<button class="variant ${i === pSelected ? "active" : ""}" data-variant="${i}"><b>Variant ${i + 1} · ${v.length} characters</b>${v.replace(/</g, "&lt;")}</button>`).join("");
  document.querySelectorAll("[data-variant]").forEach(btn => btn.addEventListener("click", () => { pSelected = Number(btn.dataset.variant); pRender(); }));
  document.querySelectorAll("#presets button").forEach((btn, i) => btn.classList.toggle("active", i === pPreset));
}
function pApplyPreset(i){
  pPreset = i; pSelected = 0;
  const p = PET_DATA.presets[i];
  P_FIELDS.forEach(id => { document.getElementById(id).value = p[id]; });
  document.getElementById("copyNote").textContent = "";
  pRender();
}
if (typeof document !== "undefined") {
  document.getElementById("presets").innerHTML = PET_DATA.presets.map((p, i) => `<button data-preset="${i}">${p.label}</button>`).join("");
  document.querySelectorAll("[data-preset]").forEach(btn => btn.addEventListener("click", () => pApplyPreset(Number(btn.dataset.preset))));
  P_FIELDS.forEach(id => document.getElementById(id).addEventListener("input", pRender));
  document.getElementById("copyBtn").addEventListener("click", async () => {
    const text = pVariants(pRead())[pSelected];
    try { await navigator.clipboard.writeText(text); } catch (e) {}
    pCopies++; pRender();
    document.getElementById("copyNote").textContent = "Copied ✓ — ready to paste into " + pRead().channel + ".";
  });
  document.getElementById("resetBtn").addEventListener("click", () => { pCopies = 0; pApplyPreset(0); });
  pApplyPreset(0);
}
if (typeof module !== "undefined") module.exports = { pMoney, pFinalPrice, pChecks, pScore, pVariants };
