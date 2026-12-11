// On a new device accept the first tap while the bilingual library downloads.
// Keep it in memory only. The normal onboarding handler owns persistence.
(() => {
  const params = new URLSearchParams(location.search);
  if (!/^\/(index\.html)?$/.test(location.pathname) || location.hash || [...params.keys()].some(k => k !== "lang") || window.TZ_MOVE) return;
  try {
    if (localStorage.getItem("akhlaq-app-v1") || localStorage.getItem("akhlaq-app-v1:profiles") || localStorage.getItem("tazkiya-sync")) return;
  } catch { return; }
  const sheet = document.getElementById("sheet"), en = params.get("lang") === "en";
  if (!sheet || !sheet.hidden) return;
  const header = document.querySelector(".top");
  if (header) {
    header.inert = true;
    header.style.visibility = "hidden";
  }
  document.documentElement.lang = en ? "en" : "ar";
  document.documentElement.dir = en ? "ltr" : "rtl";
  const groups = [["child", en ? "Kids" : "أطفال", "4-12"], ["teen", en ? "Teens" : "مراهقون", "13-17"], ["adult", en ? "Adults" : "كبار", ""]];
  sheet.innerHTML = `<div class="onb-art edart"><img src="assets/hand.webp" alt=""></div>
    <h2 class="h" id="early-title">${en ? "Who is this profile for?" : "لمن هذا الملف؟"}</h2>
    <div class="segc wide grpseg" role="group" aria-labelledby="early-title">${groups.map(([g,label,age]) =>
      `<button data-act="introed" data-g="${g}" aria-pressed="false"><span class="gn">${label}</span>${age ? `<span class="ga" dir="ltr">${age}</span>` : ""}</button>`).join("")}</div>
    <p class="grp-help" role="status">${en ? "Choose an age group to start on this device." : "اختر الفئة لتبدأ على هذا الجهاز."}</p>`;
  sheet.setAttribute("aria-labelledby", "early-title");
  sheet.classList.add("edition-picker", "tall");
  document.body.classList.add("intro-open", "sheet-open");
  document.getElementById("scrim").hidden = sheet.hidden = false;
  const buttons = sheet.querySelectorAll("button");
  for (const button of buttons) button.onclick = () => {
    window.tzFirstGroup = button.dataset.g;
    for (const b of buttons) {
      b.classList.toggle("on", b === button);
      b.setAttribute("aria-pressed", String(b === button));
    }
    sheet.querySelector(".grp-help").textContent = en ? "Preparing your next step…" : "نجهّز الخطوة التالية…";
  };
})();
