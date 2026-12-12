const items = [
    [
      "السلامة",
      "Safety",
      "تراجعت عن خطوة نافعة خوفًا من احتمال بعيد.",
      "I held back from a worthwhile step because of a remote possibility.",
      "بالغت في شرح خطأ صغير حتى لا يلومني أحد.",
      "I overexplained a small mistake to avoid blame.",
      "لاحظت ما يستدعي انتباهي وأجّلت التعامل معه.",
      "I noticed something that needed my attention and put it off.",
    ],
    [
      "الشهية",
      "Appetite",
      "واصلت الأكل بعد أن شبعت لأن الطعام أمامي.",
      "I kept eating after I felt full because the food was there.",
      "اتجهت إلى الطعام حين كنت أحتاج إلى من يسمعني.",
      "I reached for food when what I wanted was someone to listen.",
      "انهمكت في شغلي حتى فاتتني وجبة كنت أحتاجها.",
      "I got so caught up in work that I missed a meal I needed.",
    ],
    [
      "الراحة والعادة",
      "Rest and habit",
      "أطلت استراحة قصيرة حتى ضاق وقت واجبي.",
      "I stretched a short break until I had to rush a responsibility.",
      "فتحت هاتفي لأستريح وخرجت منه أشد انشغالًا.",
      "I picked up my phone for a break and ended up feeling busier.",
      "شعرت بتعبي وواصلت ما أفعله مع أنني كنت أستطيع أن أستريح.",
      "I felt tired and kept going when I could have rested.",
    ],
    [
      "التملّك",
      "Possessions",
      "اقتنيت شيئًا وعندي ما يفي بالغرض.",
      "I acquired something when I already had what I needed.",
      "رغبت في شيء بعدما رأيته عند غيري، ونسيت حاجتي الأصلية.",
      "I wanted something after seeing someone else with it and forgot what I needed.",
      "أهملت إصلاح شيء أحتاجه مع قدرتي على إصلاحه.",
      "I neglected to fix something I needed even though I could fix it.",
    ],
    [
      "المودّة بين الزوجين",
      "Affection in marriage",
      "ألححت في طلب القرب حين كان شريكي يحتاج إلى مساحة.",
      "I pressed for closeness when my spouse needed space.",
      "انتظرت أن تُفهم حاجتي إلى المودة من عتابي وحده.",
      "I expected my spouse to hear a need for affection in my complaints alone.",
      "مرّت فرصة للتعبير عن مودّتي وشغلتني عنها أمور صغيرة.",
      "Small distractions kept me from showing affection when I had the chance.",
    ],
    [
      "الأثر",
      "Lasting contributions",
      "تزاحمت مشاريعي حتى تركت عملًا ينفع غيري ناقصًا.",
      "I took on so many projects that I left useful work unfinished.",
      "اهتممت أن يبقى اسمي على العمل أكثر من استمرار نفعه.",
      "I cared more about keeping my name on a project than about its lasting benefit.",
      "وجدت من يحتاج خبرة عندي ولم أخصّص وقتًا لنقلها.",
      "Someone needed a skill I had, and I did not make time to teach it.",
    ],
    [
      "الغضب والدفع",
      "Anger and protection",
      "رفعت صوتي قبل أن أسمع بقية الكلام.",
      "I raised my voice before hearing the other person out.",
      "ضايقني موقف في العمل فاشتدّ كلامي مع أهل البيت.",
      "Something at work upset me and I spoke sharply at home.",
      "قدرت على نصرة شخص بكلمة آمنة فآثرت السكوت.",
      "I could have spoken up safely for someone but kept quiet.",
    ],
    [
      "الحركة والاستكشاف",
      "Curiosity and activity",
      "انتقلت بين أفكار كثيرة قبل أن أختبر واحدة منها.",
      "I moved between ideas without trying one out.",
      "فتحت رابطًا لأفهم مسألة ثم نسيت السؤال الذي بدأت به.",
      "I followed a link to understand something and lost track of my question.",
      "مررت بشيء حيّرني وكان لدي وقت لفهمه وتركته.",
      "I had time to explore something puzzling and let it pass.",
    ],
    [
      "الانتماء",
      "Belonging",
      "وافقت أصحابي على رأي لم أقتنع به خشية أن أنفرد.",
      "I agreed with friends despite my doubts because I feared standing alone.",
      "جاريت ضحك المجموعة مع أنني رأيت أثره على أحد الحاضرين.",
      "I laughed along even though I saw how it affected someone there.",
      "خطر لي أن أطمئن على صديق ثم مضى اليوم من دون أن أفعل.",
      "I thought of checking on a friend and let the day pass without doing it.",
    ],
    [
      "المكانة",
      "Recognition",
      "عدت أتفقد ردود الناس على ما نشرت مرات شغلتني عن عملي.",
      "I checked reactions to my post so often it interrupted my work.",
      "ذكرت جهدي في نجاح مشترك وغفلت عن شركائي.",
      "I described my contribution to a shared success and overlooked my partners.",
      "تجنبت عرض فكرة نافعة حين طلب الحاضرون اقتراحات.",
      "I held back a useful idea when the group asked for suggestions.",
    ],
  ],
  $ = (id) => document.getElementById(id);
let en = Number(new URLSearchParams(location.search).get("lang") === "en"),
  p = -1,
  answers = new Set(),
  chosen = null;
let t = (a, b) => (en ? b : a);
function show() {
  $("leave").textContent = t(
    "مسح والعودة إلى تزكية",
    "Clear and return to Tazkiya",
  );
  $("leave").href = "/?lang=" + t("ar", "en");
  document.documentElement.lang = t("ar", "en");
  document.documentElement.dir = t("rtl", "ltr");
  $("name").textContent = t("مرآتي", "My mirror");
  $("lang").textContent = t("English", "العربية");
  $("wipe").textContent = t("مسح والبدء من جديد", "Clear and restart");
  $("note").textContent = t(
    "للبالغين فقط · بلا حفظ أو إرسال",
    "Adults only · Nothing saved or sent",
  );
  const a = $("app");
  a.replaceChildren();
  function add(s, tag = "p", parent = a) {
    let e = document.createElement(tag);
    e.textContent = s;
    parent.append(e);
    return e;
  }
  function btn(s, f, c = "", parent = a) {
    let b = add(s, "button", parent);
    b.className = c;
    b.onclick = f;
    return b;
  }
  function jump(i) {
    p = i;
    chosen = null;
    show();
    $("app").focus();
    scrollTo(0, 0);
  }
  if (p < 0) {
    add(t("موقف أراجعه", "A moment to revisit"), "h1");
    add(
      t(
        "تذكّر الأسبوع الماضي. اختر ما مرّ بك من المواقف في عشرة أبواب. يكفي أن تخرج بعمل واحد تجرّبه في يومك.",
        "Think of the past week. Pick moments you recognise across ten themes. Leave with one small action to try today.",
      ),
    );
    add(
      t(
        "يمكنك تخطّي أي باب. تبقى الاختيارات هنا حتى تغلق الصفحة أو تمسحها.",
        "Skip any theme. Your choices stay on this page until you close it or clear them.",
      ),
    );
    add(
      t(
        "هذا تأمّل شخصي بلا درجات أو تشخيص. لن تُضاف اختياراتك إلى ملفك.",
        "Personal reflection with no score or diagnosis. Nothing is added to your profile.",
      ),
    );
    btn(
      t("عمري ١٨ عامًا أو أكثر وأريد البدء", "I am 18 or older. Start"),
      () => jump(0),
      "go",
    );
    return;
  }
  if (p < 10) {
    let bar = add("", "progress");
    bar.max = 10;
    bar.value = p + 1;
    bar.setAttribute("aria-label", t("التقدّم", "Progress"));
    add(
      en ? p + 1 + " of 10" : (p + 1).toLocaleString("ar-EG") + " من ١٠",
      "small",
    );
    add(items[p][en], "h1");
    if (p === 4)
      add(
        t(
          "إن لم يناسبك هذا الباب فتخطّه.",
          "Skip this theme if it does not apply to you.",
        ),
        "small",
      );
    add(
      t(
        "أيّ هذه المواقف مرّ بك؟ يمكنك اختيار أكثر من موقف.",
        "Which moments feel familiar? Choose any that apply.",
      ),
    );
    for (let i = 0; i < 3; i++) {
      let id = p * 3 + i;
      let b = btn(
        items[p][2 + 2 * i + en],
        () => {
          if (answers.has(id)) answers.delete(id);
          else answers.add(id);
          b.setAttribute("aria-pressed", answers.has(id));
        },
        "block",
      );
      b.setAttribute("aria-pressed", answers.has(id));
    }
    let f = add("", "footer");
    f.className = "wrap";
    if (p) btn(t("السابق", "Back"), () => jump(p - 1), "", f);
    btn(
      t("تخطّي الباب", "Skip theme"),
      () => {
        for (let i = 0; i < 3; i++) answers.delete(p * 3 + i);
        jump(p + 1);
      },
      "",
      f,
    );
    btn(
      p === 9 ? t("المراجعة", "Review") : t("التالي", "Next"),
      () => jump(p + 1),
      "go",
      f,
    );
    return;
  }
  let moment = (i) => items[Math.floor(i / 3)][2 + 2 * (i % 3) + en];
  if (chosen === null) {
    add(
      answers.size
        ? t("أيّ موقف تختار لليوم؟", "Which moment will you work on today?")
        : t("لم تختر موقفًا هذه المرة", "No moments selected this time"),
      "h1",
    );
    for (let i of answers)
      btn(
        moment(i),
        () => {
          chosen = i;
          show();
          $("app").focus();
          scrollTo(0, 0);
        },
        "block",
      );
    btn(t("الرجوع إلى المواقف", "Back to themes"), () => jump(9));
    return;
  }
  add(t("عمل واحد لليوم", "One thing to try today"), "h1");
  add(moment(chosen));
  add(
    [
      t(
        "قبل أن يتكرر الموقف، اختر حدًا صغيرًا تستطيع الوقوف عنده. ما علامتك لتتوقف؟",
        "Choose a small limit before this happens again. What will remind you to pause?",
      ),
      t(
        "سمّ حاجتك في جملة. ما الفعل الذي يوصلك إليها برفق دون أن تضرّ أحدًا؟",
        "Name what you need in one sentence. What gentle step would meet that need without hurting anyone?",
      ),
      t(
        "اختر خطوة صغيرة تقدر عليها بأمان. متى تجد لها دقيقة اليوم؟",
        "Choose a small step you can take safely. When could you give it a minute today?",
      ),
    ][chosen % 3],
  );
  btn(t("اختيار موقف آخر", "Choose another moment"), () => jump(10));
}
$("app").tabIndex = -1;
$("leave").onclick = clearAll;
$("lang").onclick = () => {
  en = 1 - en;
  show();
};
function clearAll() {
  answers.clear();
  chosen = null;
  p = -1;
  show();
}
$("wipe").onclick = clearAll;
window.addEventListener("pagehide", clearAll);
show();
