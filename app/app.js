/* Tazkiya (تزكية), formerly Akhlaq Path: the sideways-hand app. Static, no build. Demo user only. */
(function () {
  "use strict";

  /* ---------- content ---------- */
  const FB = window.AKHLAQ_FALLBACK || { stages: {}, virtues: [] };
  const RAW = (window.AKHLAQ_CONTENT && window.AKHLAQ_CONTENT.stages) ? window.AKHLAQ_CONTENT : null;
  const ORDER = ["zombie", "pig", "monkey", "human", "sabiq"];
  const LOWER = ["zombie", "pig", "monkey"];
  const C = { stages: {}, virtues: (RAW && RAW.virtues && RAW.virtues.length) ? RAW.virtues : (FB.virtues || []) };
  // editions: "kids" (content.js) and "adult" (content/content-adult.js, loaded on demand).
  // Keep story IDs and progress keys stable. A child without a band sees only shared stories.
  const storyBand = st => st.edition === "adult" ? "18+" :
    ["4-8", "9-14", "15+"].includes(st.age) ? st.age : "shared";
  const storyLabel = band => band === "9-14" ? "9–12" : band === "15+" ? "13–17" : band;
  function storyAllowed(x, tag, band) {
    const floor = band === "18+" ? 18 : band === "15+" ? 13 : band === "9-14" ? 9 : 4;
    if (!x?.id || x.id === "monkey-r12" || (x.adultOnly && band !== "18+")) return false;
    if (x.minAge != null && (!Number.isInteger(x.minAge) || x.minAge > floor)) return false;
    return band === "18+" ? tag === "18+" : tag === "all" || (band !== "shared" && tag === band);
  }
  let builtStories = "", activeStories = "";
  const ADULT = () => (window.AKHLAQ_CONTENT_ADULT && window.AKHLAQ_CONTENT_ADULT.stages) ? window.AKHLAQ_CONTENT_ADULT : null;
  let ED = "kids"; // edition of the content currently built into C
  // Age-specific readings. Keep source passages available for existing stage questions.
  const storiesByAge = {"4-8":{"band":"4-8","items":{"pig-d1q":{"en":{"id":"pig-d1q","band":"4-8","lang":"en","title":"The star stamp","body":["There was one star stamp on the table. Layla stamped a star on her hand and another on her paper.","Anas held out his paper. “I’ve still got the whole sky to fill!” said Layla.","“I only need one star. Look.” Anas had drawn a little boat at night.","Layla handed him the stamp. He stamped a star above the boat and handed it back.","Layla slid her paper next to his. “Now your boat has a great big sky!”"],"question":"What did Layla do with the stamp when she saw the boat?","answer":"She handed it to Anas.","options":["She handed it to Anas.","She stamped a star on her hand.","She finished her sky first."],"why":"She had stamped her hand before Anas showed her the boat.","evidence":4},"ar":{"id":"pig-d1q","band":"4-8","lang":"ar","title":"ختم النجمة","body":["كان على الطاولة ختم واحد على شكل نجمة. طبعت ليلى نجمة على يدها، ثم نجمة على ورقتها.","مدّ أنس ورقته. قالت ليلى «بقيت لي السماء كلّها!»","قال أنس «وأنا أحتاج نجمة واحدة. انظري». كان قد رسم قاربًا صغيرًا في الليل.","ناولته ليلى الختم. طبَع نجمة فوق القارب وأعاد إليها الختم.","قرّبت ليلى ورقتها من ورقته. قالت «الآن لقاربك سماء كبيرة!»"],"question":"ماذا فعلت ليلى بالختم حين رأت القارب؟","answer":"أعطت أنسًا الختم.","options":["أعطت أنسًا الختم.","طبعت به نجمة على يدها.","أكملت به سماءها أولًا."],"why":"كانت قد طبعت نجمة على يدها قبل أن يريها أنس القارب.","evidence":4}},"human-d3q":{"en":{"id":"human-d3q","band":"4-8","lang":"en","title":"A paper ear","body":["Hanaa made a paper rabbit. It had two long ears and a pink nose.","Her brother Badr picked it up by one ear and made it jump over a chair. The ear stayed in his hand. The rabbit landed under the chair.","Badr slipped the ear into his pocket. Then he heard Hanaa ask, “Where’s his ear?”","He took it out. “I tore it when I played with him. I’m sorry, Hanaa. Shall we stick it back on?”","Hanaa held the ear in place while Badr taped it on. One ear stood up and the other flopped to the side.","“Can you hear me?” Badr whispered into the floppy ear. Hanaa made the rabbit nod twice."],"question":"What did Badr do with the ear when he heard Hanaa’s question?","answer":"He took it out and said he had torn it.","options":["He put it in his pocket.","He took it out and said he had torn it.","He left it under the chair."],"why":"The ear was in his pocket when he heard the question. The rabbit was under the chair.","evidence":4},"ar":{"id":"human-d3q","band":"4-8","lang":"ar","title":"أذن من ورق","body":["صنعت هناء أرنبًا من ورق. له أذنان طويلتان وأنف وردي.","أمسكه أخوها بدر من أذنه وقفز به فوق الكرسي. بقيت الأذن في يده، ووقع الأرنب تحت الكرسي.","وضع بدر الأذن في جيبه. ثم سمع هناء تسأل «أين أذنُه؟».","أخرجها وقال «أنا قطعتُها حين لعبتُ به. آسف يا هناء. هل نُلصقها؟».","أمسكت هناء الأذن في مكانها وثبّتها بدر بشريط لاصق. صارت أذنٌ واقفة وأذنٌ مائلة.","همس بدر في الأذن المائلة «هل تسمعني؟». حرّكت هناء رأس الأرنب مرتين."],"question":"حين سمع بدر سؤال هناء، ماذا فعل بالأذن؟","answer":"أخرجها وقال إنه قطعها.","options":["وضعها في جيبه.","أخرجها وقال إنه قطعها.","تركها تحت الكرسي."],"why":"كانت الأذن في جيبه حين سمع السؤال. تحت الكرسي كان الأرنب.","evidence":4}},"monkey-d2q":{"en":{"id":"monkey-d2q","band":"4-8","lang":"en","title":"Stop, little cat","body":["Reem put two paper ears on her head. Now she was a cat chasing her brother Nader. He laughed and leapt across the rug.","At the door Nader put out his palm. “Stop!”","Reem stood still. “Shall we keep playing?” Nader shook his head. “I want to sit down.”","The cat sat down a little way off. A moment later Nader slid an empty saucer towards her. “Here’s your milk.”"],"question":"What did Reem do as soon as she heard “Stop”?","answer":"She stopped where she was.","evidence":3},"ar":{"id":"monkey-d2q","band":"4-8","lang":"ar","title":"توقّفي يا قطّة","body":["وضعت ريم أذنين من ورق فوق رأسها. صارت قطّة تطارد أخاها نادر. ضحك نادر وقفز فوق السجادة.","عند الباب قال نادر «توقّفي!» ومدّ كفّه أمامه.","وقفت ريم مكانها وسألته «نكمل؟». هزّ نادر رأسه وقال «أريد أن أجلس».","جلست القطّة بعيدًا قليلًا. وبعد لحظة دفع نادر نحوها طبقًا فارغًا. «هذا حليبك»."],"question":"ماذا فعلت ريم فور سماعها «توقّفي»؟","answer":"وقفت مكانها.","evidence":3}},"human-r2":{"en":{"id":"human-r2","band":"4-8","lang":"en","title":"Room for the picture","body":["Noor stuck her picture on the class board. Laith came running past and knocked a cup of water over it.","“I ruin everything,” said Laith. Noor looked at the paper. “Only this corner got wet.”","Laith fetched a little towel and dried the corner. “Where shall I put my picture?” he asked Noor.","Noor moved her picture over. “Here, next to mine.”"],"question":"What did Laith do to fix Noor’s picture after the water spilled?","answer":"He dried the corner with a little towel.","evidence":3},"ar":{"id":"human-r2","band":"4-8","lang":"ar","title":"مكان للصورة","body":["لصقت نور صورتها على لوحة الصف. مرّ ليث مسرعًا فاصطدم بكوب ماء وانسكب الماء على الصورة.","قال ليث «أنا أفسد كل شيء». نظرت نور إلى الورقة وقالت «هذا الركن فقط ابتلّ».","أحضر ليث منشفة صغيرة وجفّف الركن. سأل نور «أين أعلّق صورتي؟».","حرّكت نور صورتها قليلًا. «هنا، بجانب صورتي»."],"question":"ماذا فعل ليث لإصلاح صورة نور بعدما انسكب الماء؟","answer":"جفّف الركن بمنشفة صغيرة.","evidence":3}},"zombie-r2":{"en":{"id":"zombie-r2","band":"4-8","lang":"en","title":"A house at my feet","body":["Faris was counting paving stones as he walked. One, two, three. He heard Salma call, “Watch out for the house!”","Faris looked up. “What house?” Salma pointed down.","He saw a tiny heap of sand and an ant pulling a grain into a hole. He moved his foot to the next paving stone.","He sat beside Salma. This time they counted how many ants went into the house."],"question":"What did Faris do with his foot when he saw the ant?","answer":"He moved it to the next paving stone.","evidence":3},"ar":{"id":"zombie-r2","band":"4-8","lang":"ar","title":"بيت عند قدمي","body":["كان فارس يمشي ويعدّ بلاط الرصيف. واحد، اثنان، ثلاثة. سمع سلمى تقول «انتبه للبيت!».","رفع فارس رأسه. «أيّ بيت؟». أشارت سلمى إلى الأرض.","رأى كومة رمل صغيرة ونملة تجرّ حبّة إلى فتحة فيها. نقل قدمه إلى البلاطة التالية.","جلس إلى جانب سلمى. هذه المرّة عدّا معًا كم نملة دخلت البيت."],"question":"ماذا فعل فارس بقدمه حين رأى النملة؟","answer":"نقلها إلى البلاطة التالية.","evidence":3}},"pig-d3q":{"en":{"id":"pig-d3q","band":"4-8","lang":"en","title":"The runaway scarf","body":["Rana was making a train out of empty boxes. Dad walked past with a pile of folded clothes. A scarf slipped off, then a sock.","“Dad, shall I bring them to you?” “Yes, please. Last room down the hall.”","Rana rolled up the scarf and tucked it into the last carriage with the sock.","Rana whistled at the bedroom door. Dad held out his hand. “My luggage is here!”"],"question":"How did Rana deliver the scarf and sock?","answer":"She carried them in the last carriage of her train.","evidence":3},"ar":{"id":"pig-d3q","band":"4-8","lang":"ar","title":"الوشاح الهارب","body":["كانت رنا تصنع قطارًا من علب فارغة. مرّ أبوها يحمل كومة من الثياب المطويّة. سقط وشاح، ثم سقط جورب.","«بابا، هل أوصلهما لك؟» قال «نعم، إلى الغرفة الأخيرة».","لفّت رنا الوشاح ووضعته مع الجورب في آخر عربة.","عند باب الغرفة صفّرت رنا. مدّ أبوها يده وقال «وصلت أمتعتي!»."],"question":"كيف أوصلت رنا الوشاح والجورب؟","answer":"حملتهما في آخر عربة من قطارها.","evidence":3}},"monkey-d1q":{"en":{"id":"monkey-d1q","band":"4-8","lang":"en","title":"A car for the bird","body":["Ziyad stuck three wheels on his paper car. Then he spotted a box of coloured feathers. “I’ll make a bird!”","He pushed the car aside to make room for the bird. It tipped over. “Oh, I forgot you!”","Ziyad put the feathers back in the box and attached the fourth wheel. He tried the car again. It stood straight.","When he finally made his bird, it had a seat beside the driver."],"question":"What did Ziyad add to make the car stand straight?","answer":"The fourth wheel.","evidence":3},"ar":{"id":"monkey-d1q","band":"4-8","lang":"ar","title":"سيارة للطائر","body":["ألصق زياد ثلاث عجلات بسيارته المصنوعة من الورق. ثم لمح علبة الريش الملوّن. «سأصنع طائرًا!»","دفع السيارة ليُفسح مكانًا للطائر. مالت على جنبها. «آه، نسيتُكِ!».","أعاد زياد الريش إلى العلبة وألصق العجلة الرابعة. جرّب السيارة فاستقامت.","وحين صنع طائره أخيرًا، كان له مقعد بجانب السائق."],"question":"ماذا أضاف زياد إلى السيارة حتى تستقيم؟","answer":"العجلة الرابعة.","evidence":3}},"human-d2q":{"en":{"id":"human-d2q","band":"4-8","lang":"en","title":"Before we go out","body":["Malik told his sister Nada, “I’ll fill the bird’s water bowl.” Then he heard his bike bell in the hall. Grandpa had fixed it!","He put on his helmet and ran to the door. The bird chirped in the next room. Malik looked down. He was still holding the empty bowl.","Malik went back, filled the bowl and put it in place. The bird dipped its beak into the water.","“My turn for a drink!” Malik called from inside his helmet. He asked Nada for his bottle."],"question":"What did Malik fill before asking for his bottle?","answer":"The bird’s bowl, filled with water.","evidence":3},"ar":{"id":"human-d2q","band":"4-8","lang":"ar","title":"قبل أن نخرج","body":["قال مالك لأخته ندى «سأملأ وعاء الماء للعصفور». ثم سمع صوت جرس درّاجته في الممر. أصلحها جدّه!","لبس خوذته وركض إلى الباب. من الغرفة جاء صوت العصفور. نظر مالك إلى يديه. كان لا يزال يحمل الوعاء الفارغ.","عاد مالك وملأ الوعاء ووضعه في مكانه. غمس العصفور منقاره في الماء.","صاح مالك من خلف خوذته «الآن دوري أن أشرب!» وطلب من ندى زجاجته."],"question":"ما الذي ملأه مالك قبل أن يطلب زجاجته؟","answer":"وعاء العصفور بعد أن ملأه بالماء.","evidence":3}},"monkey-r2":{"en":{"id":"monkey-r2","band":"4-8","lang":"en","title":"The narrow tunnel","body":["Jana dug a tunnel in the sand for her toy car. Omar walked past and half the tunnel fell in. Jana grabbed a handful of sand and raised her hand.","She opened her fingers over the tunnel. The sand fell back onto the sand. “I’m angry. Walk round the other side, Omar.”","Omar walked round the tunnel. Jana started digging again. This time she left a wide path beside it for Omar’s feet."],"question":"Where did the sand in Jana’s hand land?","answer":"On the sand by the tunnel.","evidence":2},"ar":{"id":"monkey-r2","band":"4-8","lang":"ar","title":"النفق الضيّق","body":["صنعت جنى من الرمل نفقًا لسيارتها. مرّ عمر بجانبه فانهار نصفه. قبضت جنى على حفنة رمل ورفعت يدها.","فتحت أصابعها فوق النفق. تساقط الرمل على الرمل. قالت «أنا غاضبة. امشِ من الجهة الأخرى يا عمر».","دار عمر حول النفق. أخذت جنى تحفر من جديد. هذه المرّة تركت إلى جانبه طريقًا عريضًا لقدمي عمر."],"question":"أين سقط الرمل الذي كان في يد جنى؟","answer":"على الرمل عند النفق.","evidence":2}},"pig-r2":{"en":{"id":"pig-r2","band":"4-8","lang":"en","title":"Two red berries","body":["Maha put two strawberries on her pancake. She loved them so much that she’d saved them for the last bite.","Badr came to the table. He lifted the lid of the empty dish and put it back. “Do you like strawberries too?” Maha asked. Badr nodded.","Maha put one berry on his pancake and kept one on hers.","Badr ate his berry first. Maha ate her way round hers until only the last bite was left."],"question":"How many berries were left on Maha’s pancake after she shared with Badr?","answer":"One berry.","evidence":3},"ar":{"id":"pig-r2","band":"4-8","lang":"ar","title":"حبتان حمراوان","body":["وضعت مها حبّتي فراولة على فطيرتها. كانت قد تركتهما لآخر لقمة، فهي تحبّهما كثيرًا.","جاء بدر إلى المائدة. رفع غطاء الطبق الفارغ ثم أعاده. قالت مها «تحبّ الفراولة أيضًا؟». أومأ بدر.","نقلت مها حبّة إلى فطيرته وأبقت حبّة على فطيرتها.","أكل بدر حبّته أوّلًا. أمّا مها فأكلت ما حول الحبّة من فطيرتها حتى بقيت لها آخر لقمة."],"question":"كم حبّة بقيت على فطيرة مها بعد أن شاركت بدرًا؟","answer":"حبّة واحدة.","evidence":3}},"zombie-d2q":{"en":{"id":"zombie-d2q","band":"4-8","lang":"en","title":"The sleeping bell","body":["Lina’s brother hung a bell on the door handle so they could play shop. “Open the door just a little so the bell won’t hit the wall,” he said. “Okay,” said Lina.","She pushed hard. The bell clanged against the wall and fell silent. Her brother hung it up again.","Lina put her hand on the handle. “I only need a little gap.” She opened the door slowly and slipped in sideways.","The bell gave a soft ring. “Welcome to my first customer!” her brother said."],"question":"How did Lina open the door the second time?","answer":"She opened it slowly, just a little way.","evidence":3},"ar":{"id":"zombie-d2q","band":"4-8","lang":"ar","title":"الجرس النائم","body":["علّق أخو لينا جرسًا على مقبض الباب ليلعبا لعبة الدكّان. قال «افتحي الباب قليلًا حتى لا يصطدم الجرس بالحائط». قالت لينا «حاضر».","دفعت الباب بقوّة. طَنّ الجرس على الحائط ثم سكت. أعاد أخوها تعليقه.","وضعت لينا يدها على المقبض وقالت «فتحة صغيرة تكفيني». فتحت الباب ببطء ودخلت من الجانب.","رنّ الجرس رنّة خفيفة. قال أخوها «أهلًا بأوّل زبونة!»."],"question":"كيف فتحت لينا الباب في المرّة الثانية؟","answer":"فتحته قليلًا وببطء.","evidence":3}},"zombie-d3q":{"en":{"id":"zombie-d3q","band":"4-8","lang":"en","title":"The morning hunt","body":["Every time Hani came home, he took off his shoes as he walked. One by the door, one under the table. Every morning the hunt began.","Hani drew two shoes side by side on a piece of cardboard. He put it by the door. When he came back from playing, he parked each shoe on its outline.","In the morning both shoes were waiting for him. His cat was asleep on top of them."],"question":"What did Hani draw on the cardboard?","answer":"Two shoes side by side.","evidence":2},"ar":{"id":"zombie-d3q","band":"4-8","lang":"ar","title":"البحث كل صباح","body":["كلّما عاد هاني إلى البيت، خلع حذاءه وهو يمشي. فردة عند الباب وفردة تحت المائدة. وفي الصباح يبدأ البحث.","رسم هاني على قطعة كرتون شكل حذاءين متجاورين. وضعها عند الباب. وحين عاد من اللعب أوقف كلّ فردة فوق رسمها.","في الصباح وجد الحذاءين في انتظاره. ووجد فوقهما قطّته نائمة."],"question":"ماذا رسم هاني على قطعة الكرتون؟","answer":"شكل حذاءين جنبًا إلى جنب.","evidence":2}},"sabiq-r2":{"en":{"id":"sabiq-r2","band":"4-8","lang":"en","title":"Joud’s hands are full","body":["Joud came into nursery carrying a plant in both hands. Each child was to put a name card next to their plant. Joud looked at the cards and then at her hands.","Amna noticed. “Shall I carry your card?” Joud nodded and pointed to the card with a fish on it.","Amna pushed the card into the soil. Joud laughed. “I’ve never seen a fish living under a tree before!”"],"question":"How did Amna know which card to pick up?","answer":"Joud pointed to the card with a fish on it.","evidence":2},"ar":{"id":"sabiq-r2","band":"4-8","lang":"ar","title":"يدا جود مشغولتان","body":["دخلت جود الروضة تحمل نبتة بكلتا يديها. كان على كلّ طفل أن يضع اسمه بجوار نبتته. نظرت جود إلى البطاقات ثم إلى يديها.","رأت آمنة ذلك وسألت «أحمل بطاقتك؟». أومأت جود وأشارت إلى البطاقة التي عليها سمكة.","غرست آمنة البطاقة في التراب. ضحكت جود وقالت «أوّل مرّة أرى سمكة تسكن تحت شجرة!»."],"question":"كيف عرفت آمنة أيّ بطاقة تأخذ؟","answer":"أشارت جود إلى البطاقة التي عليها سمكة.","evidence":2}},"sabiq-r4":{"en":{"id":"sabiq-r4","band":"4-8","lang":"en","title":"A cloth flower","body":["Before bed Noura heard Grandma say, “I love opening my book in the morning, but I keep losing my place.”","“Tomorrow I’ll make her a bookmark,” Noura thought. In the morning she found a green ribbon with a cloth flower in her basket.","Noura laid the ribbon across Grandma’s glasses next to the book and left the flower dangling over the edge of the table.","That evening the flower was peeking out between two pages."],"question":"Where was the flower that evening?","answer":"It was peeking out between two pages.","evidence":4},"ar":{"id":"sabiq-r4","band":"4-8","lang":"ar","title":"زهرة من القماش","body":["قبل النوم سمعت نورا جدّتها تقول «أحبّ أن أفتح كتابي في الصباح، لكنّي أضيع بين الصفحات».","قالت نورا في نفسها «سأصنع لها غدًا علامة». وفي الصباح وجدت في سلّتها شريطًا أخضر عليه زهرة قماش.","وضعت نورا الشريط فوق نظّارة جدّتها إلى جوار الكتاب، وتركت الزهرة تتدلّى من حافّة الطاولة.","وفي المساء كانت الزهرة تطلّ من بين صفحتين."],"question":"أين وجدت الزهرة مكانها في المساء؟","answer":"كانت تطلّ من بين صفحتين.","evidence":4}}}},"9-14":{"band":"9-14","items":{"pig-d1q":{"en":{"id":"pig-d1q","band":"9-14","lang":"en","title":"Three tries","body":["Omar and his two teammates took their model car to the track. They had time for three tries before the next team’s turn.","Omar launched the car. It veered left and hit the barrier. He took it back to the start and reached for the button again.","“I fitted the wheels and I haven’t had a go yet,” said Reem. “And I want to see where it veers off,” said Hana.","Omar pulled his hand back. “I’ve had my go. Reem, you launch it now. Hana, watch the bend. Then swap.”","The car didn’t win the race. But Hana came back to the table with a strip of tape that had been dragging on the left wheel. Nobody could see it from the start."],"question":"What did Omar suggest for the two remaining tries?","answer":"Reem and Hana swap launching and watching","options":["Reem and Hana swap launching and watching","Omar launches while both teammates watch","Reem launches the car both times"],"why":"He suggested Reem launch first while Hana watched, then they’d swap. Omar had already had a turn.","evidence":4},"ar":{"id":"pig-d1q","band":"9-14","lang":"ar","title":"ثلاث محاولات","body":["حمل عمر وزميلتاه سيّارتهم الصغيرة إلى مسار السباق. بقي وقت لثلاث محاولات قبل أن يأتي دور الفريق التالي.","أطلق عمر السيارة. مالت يسارًا واصطدمت بالحاجز. أعادها إلى خط البداية، ومدّ يده إلى الزر مرة أخرى.","قالت ريم «أنا ركّبت العجلات ولم أجرّبها بعد». وقالت هناء «وأنا أريد أن أرى أين تنحرف».","سحب عمر يده. قال «أنا أخذت محاولتي. ريم تطلقها الآن، وهناء تراقب المنعطف، ثم تتبادلان الدور».","لم تفز السيارة بالسباق. لكنّ هناء عادت إلى الطاولة ومعها شريط لاصق كان يجرّ العجلة اليسرى. لم يكن أحد يراه من خط البداية."],"question":"ماذا اقترح عمر للمحاولتين الباقيتين؟","answer":"تتبادل ريم وهناء الإطلاق والمراقبة","options":["تتبادل ريم وهناء الإطلاق والمراقبة","يطلق عمر السيارة وتراقب زميلتاه","تطلق ريم السيارة في المحاولتين"],"why":"اقترح أن تبدأ ريم وتراقب هناء، ثم تتبادلا الدور. كان عمر قد جرّب السيارة.","evidence":4}},"human-d3q":{"en":{"id":"human-d3q","band":"9-14","lang":"en","title":"A goal on paper","body":["Nada sat beside the pitch keeping score. In the last minute she bent down to pick up her pencil. The referee blew his whistle and she added a mark for her team.","Her friends ran over. The sheet showed three goals for them and two for the other team.","“When did we score the third goal?” asked the goalkeeper. “That last whistle was for the end of the match.”","Nada checked the marks with the referee. She had the pencil, and her friends were already cheering. She wished the referee would correct the score himself.","She held up the sheet and told both teams, “I counted the final whistle as a goal for us. I’m sorry.” She crossed out the last mark and wrote two goals for each team.","“Another game?” asked the goalkeeper. Nada turned the sheet over and drew two empty boxes."],"question":"What score did Nada record after checking with the referee?","answer":"Two goals for each team","options":["Three goals for Nada’s team and two for the other","Two goals for each team","One goal for each team"],"why":"Nada took one goal off her own team’s score only.","evidence":5},"ar":{"id":"human-d3q","band":"9-14","lang":"ar","title":"هدف على الورقة","body":["جلست ندى بجوار الملعب تسجّل الأهداف. في آخر دقيقة انحنت لتلتقط قلمها. صفّر الحكم، فوضعت ندى خطًّا جديدًا لفريقها.","ركض أصدقاؤها إليها. على الورقة ثلاثة أهداف لهم وهدفان للفريق الآخر.","سألها حارس المرمى «متى دخل الهدف الثالث؟ الصفّارة الأخيرة كانت لنهاية المباراة».","راجعت ندى العلامات مع الحكم. كان معها القلم، وكان أصدقاؤها قد بدأوا يهتفون. تمنّت لو يصحّح الحكم النتيجة بنفسه.","رفعت الورقة وقالت للفريقين «حسبتُ صفّارة النهاية هدفًا لنا. أنا آسفة». شطبت الخطّ الأخير وكتبت هدفين لكلّ فريق.","سألها الحارس «نلعب جولة أخرى؟». قلبت ندى الورقة ورسمت خانتين فارغتين."],"question":"كم هدفًا سجّلت ندى لكلّ فريق بعد مراجعة النتيجة؟","answer":"هدفان لكلّ فريق","options":["ثلاثة أهداف لفريق ندى وهدفان للآخر","هدفان لكلّ فريق","هدف واحد لكلّ فريق"],"why":"حذفت ندى هدفًا واحدًا من رصيد فريقها وحده.","evidence":5}},"monkey-d2q":{"en":{"id":"monkey-d2q","band":"9-14","lang":"en","title":"The second whistle","body":["Saif led the treasure hunt. He told the players to start on one whistle and stop on two. Mazen stood at the front of his team.","The corner of the blue envelope poked out from under the bench. Mazen reached for it and heard two blasts. “Just a few more inches!” his teammate yelled.","Mazen pulled his hand back and left the envelope where it was. Saif had spotted a string stretched between two players’ feet.","Once Saif had cleared the string, he blew the whistle once. This time the youngest player on the team beat Mazen to the envelope."],"question":"What did Saif see that made him stop the game?","answer":"A string stretched between two players’ feet.","evidence":3},"ar":{"id":"monkey-d2q","band":"9-14","lang":"ar","title":"الصافرة الثانية","body":["قاد سيف لعبة البحث عن الكنز. اتفق مع اللاعبين أن ينطلقوا عند صفّارة واحدة ويتوقّفوا عند صفّارتين. وقف مازن في مقدّمة فريقه.","ظهر طرف الظرف الأزرق تحت المقعد. مدّ مازن يده، وسمع صفّارتين. صاح زميله «بقي شبر واحد!»","سحب مازن يده وترك الظرف مكانه. كان سيف قد رأى خيطًا مشدودًا بين قدمي لاعبَين.","بعدما أزال سيف الخيط، أطلق صفّارة واحدة. هذه المرّة سبقت مازن إلى الظرف أصغر لاعبة في الفريق."],"question":"ما الذي رآه سيف فاستدعى إيقاف اللعبة؟","answer":"خيطًا مشدودًا بين قدمي لاعبَين.","evidence":3}},"human-r2":{"en":{"id":"human-r2","band":"9-14","lang":"en","title":"The list of names","body":["Basma was picking players for her team. Beside Maha’s name she wrote “unreliable”. Maha read the list. “When did I let the team down?”","“Thursday. We waited for you at the pitch.” Maha took out her schedule. “I did miss Thursday’s practice. I came to the three before it.”","Basma apologised and crossed out the label. In its place she wrote “Missed Thursday’s practice.”","Maha pointed to a blank space at the top of the sheet. “How will we know who told the coach they’d be late?” Basma drew another column."],"question":"What did Basma write in place of the original label?","answer":"“Missed Thursday’s practice.”","evidence":3},"ar":{"id":"human-r2","band":"9-14","lang":"ar","title":"ورقة الأسماء","body":["اختارت بسمة لاعبات فريقها. أمام اسم مها كتبت «لا يُعتمد عليها». قرأت مها الورقة وسألت «متى تركتُ الفريق؟».","قالت بسمة «يوم الخميس. انتظرناك عند الملعب». أخرجت مها جدولها. «فاتني تدريب الخميس فعلًا. حضرتُ التدريبات الثلاثة قبله».","اعتذرت بسمة وشطبت الوصف. كتبت مكانه «غابت عن تدريب الخميس».","أشارت مها إلى خانة فارغة أعلى الورقة. «كيف نعرف مَن أخبر المدرّبة أنّه سيتأخّر؟». فرسمت بسمة عمودًا جديدًا."],"question":"ما الجملة التي حلّت محلّ الوصف الأول؟","answer":"«غابت عن تدريب الخميس».","evidence":3}},"zombie-r2":{"en":{"id":"zombie-r2","band":"9-14","lang":"en","title":"Three taps","body":["Tala’s team had one minute to make the sounds of a storm. Tala shook a tin of rice for rain. Hazem beat a drum for thunder.","At the second rehearsal Hazem asked, “Where’s the traveller knocking at the door?” Tala was sure she hadn’t heard a knock.","They played back the recording. Tala turned down the rain track and heard three soft taps.","During the performance the storm fell quiet for a moment. Before the third tap a child in the front row called out, “Let him in!”"],"question":"What did Tala change so she could hear the taps on the recording?","answer":"She turned down the rain track.","evidence":3},"ar":{"id":"zombie-r2","band":"9-14","lang":"ar","title":"ثلاث دقّات","body":["كان على فريق تالا أن يصنع في دقيقة واحدة أصوات عاصفة. هزّت تالا علبة الأرز للمطر، وضرب حازم الدفّ للرعد.","في التدريب الثاني سأل حازم «أين صوت المسافر الذي يطرق الباب؟». أقسمت تالا أنها لم تسمع أحدًا يطرق.","شغّلوا التسجيل. خفّضت تالا صوت المطر في المقطع، فسمعت ثلاث دقّات خفيفة.","في العرض سكنت العاصفة لحظة. وقبل الدقّة الثالثة صاح طفل من الصف الأول «افتحوا له!»."],"question":"ما الذي غيّرته تالا لتسمع الدقّات في التسجيل؟","answer":"خفّضت صوت المطر.","evidence":3}},"pig-d3q":{"en":{"id":"pig-d3q","band":"9-14","lang":"en","title":"The card with no number","body":["After the science fair everyone headed outside. At the door Joud spotted Rabie collecting the name cards alone. There were five minutes of break left.","She took two steps back. “What’s left?” “I have to get every card into the right class envelope.”","Joud opened the envelopes and lined them up on the front row of seats. Rabie read out the class numbers while she slipped each card into its envelope.","One card had no number. Rabie laughed and glanced down at the shirt he’d pinned it to. “That one’s mine!”"],"question":"What job did Rabie take on once Joud joined him?","answer":"He read out the class number on each card.","evidence":3},"ar":{"id":"pig-d3q","band":"9-14","lang":"ar","title":"بطاقة بلا رقم","body":["بعد معرض العلوم خرج الجميع إلى الساحة. عند الباب رأت جود زميلها ربيعًا يجمع بطاقات الأسماء وحده. بقيت خمس دقائق للّعب.","عادت خطوتين وسألته «ماذا بقي؟». قال «عليّ أن أعيد كل بطاقة إلى ظرف فصلها».","فتحت جود الأظرف ورتّبتها فوق مقاعد الصفّ الأول. أخذ ربيع يقرأ رقم الفصل وهي تضع البطاقة في ظرفها.","بقيت بطاقة واحدة بلا رقم. ضحك ربيع ونظر إلى القميص الذي كان يعلّقها عليه. «هذه لي!»."],"question":"ما العمل الذي تولّاه ربيع بعد أن انضمّت إليه جود؟","answer":"كان يقرأ رقم الفصل على كل بطاقة.","evidence":3}},"monkey-d1q":{"en":{"id":"monkey-d1q","band":"9-14","lang":"en","title":"A cardboard house","body":["Mariam was measuring the walls of a cardboard house. Every new idea sent her digging in the box. She came back with three buttons for windows and no idea how long the wall was.","She stuck a small note to the end of her ruler. When she thought of curtains, she wrote “curtains” on the note and kept measuring.","This time all four walls met at the corners. Mariam held the note up to a window to check its width.","She folded the note like a fan and hung it over the window. Her first curtain was ready."],"question":"How did Mariam keep the curtain idea without interrupting her measuring?","answer":"She wrote it on a note stuck to her ruler.","evidence":2},"ar":{"id":"monkey-d1q","band":"9-14","lang":"ar","title":"بيت من الكرتون","body":["كانت مريم تقيس جدران بيت من الكرتون. مع كل فكرة جديدة تترك المسطرة وتبحث عن شيء في الصندوق. عادت بثلاثة أزرار للشبابيك ونسيت طول الجدار.","ألصقت ورقة صغيرة بطرف المسطرة. حين خطرت لها فكرة الستائر كتبت «ستائر» على الورقة وأكملت القياس.","هذه المرة التقت الجدران الأربعة عند الزوايا. رفعت مريم الورقة إلى النافذة لتقيس عرضها.","طوَت الورقة مثل المروحة وعلّقتها فوق النافذة. كانت الستارة الأولى جاهزة."],"question":"كيف احتفظت مريم بفكرة الستائر من دون أن تترك القياس؟","answer":"كتبتها على ورقة ملصقة بالمسطرة.","evidence":2}},"human-d2q":{"en":{"id":"human-d2q","band":"9-14","lang":"en","title":"Before assembly","body":["Hind promised Tamer she’d bring the letters for the class magazine title before morning assembly. She cut them out that evening and left them to dry on the table.","At the school gate she opened her bag. The letters were still on the table at home. Her friends had started her favourite game in the yard.","She found Tamer. “I forgot them. Could I write the title by hand on this strip?” They tried one letter. Then Tamer held the strip while Hind finished the title.","The bell rang as they put up the magazine. That evening Hind found enough letters on her table for the second issue."],"question":"What alternative did Hind try with Tamer?","answer":"Writing the title by hand on a strip.","evidence":3},"ar":{"id":"human-d2q","band":"9-14","lang":"ar","title":"قبل الطابور","body":["وعدت هند تامر أن تُحضر حروف عنوان مجلّة الفصل قبل طابور الصباح. قصّت الحروف مساءً، وتركتها تجف على الطاولة.","عند باب المدرسة فتحت حقيبتها. الحروف على الطاولة في البيت. وفي الساحة بدأ أصحابها لعبة تحبّها.","ذهبت إلى تامر وقالت «نسيتها. هل ينفع أن أكتب العنوان بيدي على هذا الشريط؟». جرّبا حرفًا واحدًا، ثم أمسك تامر الشريط وأكملت هند العنوان.","رنّ الجرس وهما يعلّقان المجلّة. في المساء وجدت هند على طاولتها حروفًا تكفي للعدد الثاني."],"question":"ما البديل الذي جرّبته هند مع تامر؟","answer":"كتابة العنوان باليد على شريط.","evidence":3}},"monkey-r2":{"en":{"id":"monkey-r2","band":"9-14","lang":"en","title":"A clue in clay","body":["Anas found a deep fingerprint in the side of his clay pot. Sara stood beside him. “Why did you…” He stopped. His own finger was hovering over her pot.","He drew his hand back. “Did you see what happened to the pot?” Sara said, “It was tipping off the shelf and I caught it. I left that mark. I’m sorry.”","Anas rubbed the mark. It wouldn’t come out. He pressed his finger beside it, then pressed again.","When the pot dried, a ring of fingerprints ran all the way round it. Only Sara and Anas knew where the ring began."],"question":"Why did Sara grab Anas’s pot?","answer":"She saw it tipping off the shelf.","evidence":2},"ar":{"id":"monkey-r2","band":"9-14","lang":"ar","title":"دليل من الطين","body":["وجد أنس أثر إصبع عميقًا في جانب الإناء الذي صنعه من الطين. كانت سارة تقف بجانبه. صاح «لماذا…» وتوقّف. كان إصبعه الآن فوق إنائها هي.","أبعد يده وسأل «هل رأيتِ ما حدث للإناء؟». قالت سارة «بدأ يميل من فوق الرفّ فأمسكتُه. تركتُ هذه العلامة. آسفة».","مرّر أنس إصبعه على الأثر. لم يختفِ. ضغط بإصبعه بجواره، ثم ضغط مرّة أخرى.","عندما جفّ الإناء، دار حوله صفّ كامل من البصمات. لم يعرف أحد غير سارة وأنس من أين بدأ الصفّ."],"question":"لماذا أمسكت سارة إناء أنس؟","answer":"رأته يميل من فوق الرفّ.","evidence":2}},"pig-r2":{"en":{"id":"pig-r2","band":"9-14","lang":"en","title":"A slice by the window","body":["There were six slices of cheese pie in the box, one for each member of the art team. Layan took the paint jars to the sink. A big canvas hid her seat.","Everyone in the room took a slice. A teammate pointed to the last one. “Shall we split the spare?” Noor had been hoping for seconds.","Noor noticed the clean jars by the sink. “Layan hasn’t had her share.” She put the last slice on a plate by the window and covered it.","Layan came back with wet hands. Noor passed her a napkin and pointed at the plate. Five blue fingerprints appeared on the napkin."],"question":"Why did Noor keep the last slice whole?","answer":"It was Layan’s share and she hadn’t had it yet.","evidence":3},"ar":{"id":"pig-r2","band":"9-14","lang":"ar","title":"قطعة عند النافذة","body":["كان في الصندوق ستّ قطع من فطيرة الجبن، واحدة لكلّ عضو في فريق الرسم. حملت ليان برطمانات الألوان إلى المغسلة وغاب مقعدها خلف لوحة كبيرة.","أخذ كلّ من في الغرفة قطعة. أشار زميل إلى الأخيرة وقال «نقسم الزائدة؟». كانت نور تتمنّى قطعة ثانية.","لاحظت نور البرطمانات النظيفة قرب المغسلة ثم قالت «ليان لم تأخذ حصّتها». وضعت القطعة الأخيرة في طبق بجوار النافذة وغطّتها.","عادت ليان ويداها مبلّلتان. دفعت نور إليها منديلاً وأشارت إلى الطبق. ارتسم على المنديل أثر خمسة أصابع زرقاء."],"question":"لماذا أبقت نور القطعة الأخيرة كاملة؟","answer":"كانت حصّة ليان التي لم تأخذها بعد.","evidence":3}},"zombie-d2q":{"en":{"id":"zombie-d2q","band":"9-14","lang":"en","title":"The trolley at the door","body":["Before the class exhibition opened, Jana told Sami, “Put the lamp cord under the table so nobody trips over it.” Sami nodded and got busy hanging pictures.","The man with the book trolley came in. He stopped at the cord. “Which way can I get through?”","“Now I see where you meant,” said Sami. He asked the teacher to move the cord. The teacher ran it under the table and Sami moved the chair out of the aisle.","The trolley rolled through and came back with another box. This time Sami didn’t even look up from the pictures."],"question":"What did the teacher move, and what did Sami move himself?","answer":"The teacher moved the cord and Sami moved the chair.","evidence":3},"ar":{"id":"zombie-d2q","band":"9-14","lang":"ar","title":"العربة عند الباب","body":["قبل فتح معرض الفصل قالت جنى لسامي «ضع سلك المصباح تحت الطاولة حتى لا يتعثّر به أحد». هزّ سامي رأسه وانشغل بتعليق الصور.","دخل صاحب العربة التي تحمل الكتب. توقّف عند السلك وقال «من أين أمرّ؟».","قال سامي «فهمت الآن أين تقصدين». طلب من المعلّم أن ينقل السلك. مرّر المعلّم السلك تحت الطاولة وأبعد سامي الكرسي عن الممرّ.","مرّت العربة وعادت محمّلة بصندوق ثانٍ. هذه المرة لم يرفع سامي رأسه عن الصور."],"question":"ماذا نقل المعلّم وأيّ شيء أزاحه سامي بنفسه؟","answer":"نقل المعلّم السلك وأزاح سامي الكرسي.","evidence":3}},"zombie-d3q":{"en":{"id":"zombie-d3q","band":"9-14","lang":"en","title":"Two doors in a story","body":["Whenever Layla sat down to write her competition story, she sorted her pencils, sharpened one and tried to think of a title. Three days went by. The page stayed blank.","On the fourth day she wrote on the cover of her notebook, “One line before I sort my pencils.” She opened it and wrote, “Someone knocked on the door from the inside.”","She picked up the second pencil. Who could be behind the door if everyone was outside? She wrote the question under her first line.","By supper the pencils were still a mess. The story had two doors now, and still no title."],"question":"What did Layla decide to do before sorting her pencils?","answer":"Write one line of the story.","evidence":2},"ar":{"id":"zombie-d3q","band":"9-14","lang":"ar","title":"بابان في قصّة","body":["كلّما جلست ليلى لتكتب قصّة المسابقة رتّبت أقلامها، وبرت واحدًا منها، ثم بحثت عن عنوان. مرّت ثلاثة أيام وصفحتها بيضاء.","في اليوم الرابع كتبت على غلاف الدفتر «سطر واحد قبل ترتيب الأقلام». فتحته وكتبت «طرق أحدهم الباب من الداخل».","أمسكت القلم الثاني. من يكون خلف الباب إذا كان الجميع في الخارج؟ عادت إلى السطر وكتبت تحته سؤالها.","عند العشاء كانت الأقلام مبعثرة كما هي. وصار للقصّة بابان، ولم تجد لها عنوانًا بعد."],"question":"أيّ عمل قرّرت ليلى أن تسبق به ترتيب الأقلام؟","answer":"كتابة سطر واحد من القصّة.","evidence":2}},"sabiq-r2":{"en":{"id":"sabiq-r2","band":"9-14","lang":"en","title":"A map on the cover","body":["On library day three new pupils asked Hasan where to find the adventure books. Each time he walked them to the shelf behind the pillar.","Hasan drew a short route from the door to the shelf on his notebook cover. He asked Huda to try the map on her own. She ended up at the cookbooks.","“There are two pillars,” Huda said. Hasan added the wall clock beside the right pillar to his drawing.","Huda tried the map again. When she came back she was reading the first chapter of a journey around the world."],"question":"What landmark did Hasan add to show which pillar he meant?","answer":"The wall clock.","evidence":3},"ar":{"id":"sabiq-r2","band":"9-14","lang":"ar","title":"خريطة على الغلاف","body":["في يوم المكتبة سأل ثلاثة تلاميذ جدد حسنًا أين يجدون كتب المغامرات. في كل مرة مشى معهم إلى الرفّ خلف العمود.","رسم حسن طريقًا قصيرًا من الباب إلى الرفّ على غلاف دفتره. طلب من هدى أن تجرّب الخريطة وحدها. وصلت إلى كتب الطبخ.","قالت هدى «عندنا عمودان». أضاف حسن إلى الرسم ساعة الحائط بجوار العمود المقصود.","جرّبت هدى الخريطة ثانية. وحين عادت كانت تقرأ الفصل الأول من رحلة حول العالم."],"question":"ما العلامة التي أضافها حسن لتمييز العمود المقصود؟","answer":"ساعة الحائط.","evidence":3}},"sabiq-r4":{"en":{"id":"sabiq-r4","band":"9-14","lang":"en","title":"A pen that works","body":["There was a tin of spare pens in the activity room. Basel tried three pens before he found one that worked.","As he put it back he decided to come five minutes early the next day. He asked the supervisor for scrap paper and an empty tin.","In the morning he drew a line with each pen. He put the working pens back and left the rest in the other tin for the supervisor to check.","He sat at the back. A classmate arrived late, took the first pen he found, signed his name and joined the game."],"question":"How did Basel test the pens before sorting them?","answer":"He drew a line with each pen.","evidence":3},"ar":{"id":"sabiq-r4","band":"9-14","lang":"ar","title":"القلم الذي يكتب","body":["في قاعة الأنشطة علبة أقلام يستعير منها من نسي قلمه. جرّب باسل ثلاثة أقلام قبل أن يجد واحدًا يكتب.","وهو يعيد القلم قرّر أن يأتي غدًا قبل النشاط بخمس دقائق. طلب من المشرفة ورقة قديمة وعلبة فارغة.","رسم في الصباح خطًّا بكلّ قلم. أعاد الأقلام التي تكتب إلى علبتها ووضع الباقي في العلبة الأخرى لتفحصها المشرفة.","جلس في آخر القاعة. دخل زميل متأخر، وأخذ أوّل قلم ووقّع به اسمه، ثم انضمّ إلى اللعب."],"question":"كيف اختبر باسل الأقلام قبل فرزها؟","answer":"رسم خطًّا بكلّ قلم.","evidence":3}}}},"15+":{"band":"15+","items":{"pig-d1q":{"en":{"id":"pig-d1q","band":"15+","lang":"en","title":"Who opens the interview?","body":["At the final rehearsal for the school radio show, Mariam put her name down for the introduction and the first question. She’d arranged the interview with the runner and had waited a month for this chance.","The producer cut their slot in half. They had time for an introduction and one question. “Take the mic,” her teammate said. “I’ll record it as usual.”","She was about to press record when she noticed the card in his hand. He’d crossed out half a question and rewritten it in blue.","“If you had the choice, which part would you want?” she asked. “The question. I want to know how she got back on the track after that last defeat.”","Mariam kept her name by the introduction and put his by the question. Once she’d introduced their guest, she turned the mic towards him and he asked his question.","The runner fell silent. Mariam pointed at the clock, then lowered her hand. Seven seconds remained when their guest said, “The first day back, I walked.”"],"question":"How did they split the time on the mic after Mariam asked her teammate?","answer":"Mariam introduced the guest and her teammate asked the question","options":["Mariam introduced the guest and her teammate asked the question","Her teammate introduced the guest and Mariam asked the question","Mariam did both parts while her teammate recorded the interview"],"why":"Mariam kept the introduction and passed the mic for the question her teammate chose. He’d offered to record before she asked what he wanted.","evidence":5},"ar":{"id":"pig-d1q","band":"15+","lang":"ar","title":"من يفتتح اللقاء؟","body":["في البروفة الأخيرة لإذاعة المدرسة، كتبت مريم اسمها أمام الافتتاح وأمام السؤال الأول. هي التي رتّبت اللقاء مع العدّاءة، وكانت تنتظر هذه الفرصة منذ شهر.","قلّص المشرف وقت اللقاء إلى النصف. لم يبقَ إلا الافتتاح وسؤال واحد. قال لها زميلها «خذي الميكروفون، وسأتولّى التسجيل كالعادة».","كادت تضغط زر التسجيل. ثم رأت في يده بطاقة عليها سؤال شطب نصفه وأعاد كتابته بقلم أزرق.","سألته «لو اخترت أنت، أيّ جزء تريد؟». قال «السؤال. أريد أن أعرف كيف رجعت إلى المضمار بعد آخر هزيمة».","أبقت مريم اسمها أمام الافتتاح وكتبت اسمه أمام السؤال. وحين انتهت من تقديم الضيفة أدارت الميكروفون نحوه، فطرح سؤاله.","سكتت العدّاءة قليلًا. أشارت مريم إلى الساعة، ثم أنزلت يدها. بقيت سبع ثوانٍ حين قالت الضيفة «في أول يوم عدت فيه، مشيت»."],"question":"كيف توزّع وقت الميكروفون بعد أن سألت مريم زميلها؟","answer":"قدّمت مريم الضيفة وطرح زميلها السؤال","options":["قدّمت مريم الضيفة وطرح زميلها السؤال","قدّم زميلها الضيفة وطرحت مريم السؤال","تولّت مريم الجزأين وسجّل زميلها اللقاء"],"why":"احتفظت مريم بالافتتاح ومرّرت الميكروفون للسؤال الذي اختاره زميلها. عرضُه أن يسجّل اللقاء كان قبل سؤاله عمّا يريد.","evidence":5}},"human-d3q":{"en":{"id":"human-d3q","band":"15+","lang":"en","title":"The missing credit","body":["Minutes before entries closed, Samer uploaded the team’s film to the festival site. In the morning he shared the link with the school film club.","Salma sent him a message. “I watched the credits twice. Where’s my name?” She’d spent three mornings recording the market at dawn.","He opened two nearly identical files on his laptop. He’d submitted the older one. When he tried to replace it, the screen said, “Editing closed.”","“I uploaded the wrong version. I’m sorry, Salma. I want to correct my post in the club. How would you like your name to appear?” She sent him her name and asked for a sound recording credit.","He added her name and role to the club post and wrote to the festival asking to replace the file.","That evening Salma asked, “Did they change the film there?” Samer replied, “I credited you for sound recording in the club post. I’m still waiting to hear from the festival.”"],"question":"Which correction did the last message confirm?","answer":"The club post credited Salma for her work","options":["Samer was given access to edit his entry again","The club post credited Salma for her work","The credits changed in the film on the festival site"],"why":"Samer edited his own post. He hadn’t yet received a reply to his request to replace the film.","evidence":6},"ar":{"id":"human-d3q","band":"15+","lang":"ar","title":"الاسم الغائب","body":["قبل إغلاق باب المشاركة بدقائق، رفع سامر فيلم الفريق إلى موقع المهرجان. وفي الصباح شارك رابط الفيلم مع نادي المدرسة.","وصلته رسالة من سلمى «شاهدتُ النهاية مرتين. أين اسمي؟». كانت قد سجّلت أصوات السوق فجرًا على مدى ثلاثة أيام.","فتح ملفّين متشابهين على حاسوبه. أرسل النسخة الأقدم. حاول استبدالها، فظهرت عبارة «انتهى موعد التعديل».","كتب لها «رفعتُ النسخة الخطأ. آسف يا سلمى. أريد أن أصحّح ما نشرته في النادي. كيف تحبّين أن أكتب اسمك؟». أرسلت له الاسم وطلبت أن يذكر تسجيل الصوت.","أضاف اسمها ومهمّتها إلى منشور النادي، وراسل إدارة المهرجان يطلب استبدال الملف.","في المساء سألت سلمى «هل تغيّر الفيلم هناك؟». أجاب سامر «أضفتُ اسمك إلى منشور النادي لتسجيل الصوت. ما زلت أنتظر ردّ المهرجان»."],"question":"أيّ تصحيح تأكّد حصوله في آخر رسالة؟","answer":"ظهر اسم سلمى ومهمّتها في منشور النادي","options":["أُعيد فتح باب التعديل لسامر","ظهر اسم سلمى ومهمّتها في منشور النادي","تغيّرت أسماء المشاركين في نهاية الفيلم المعروض بالمهرجان"],"why":"عدّل سامر منشوره بنفسه. أمّا طلب استبدال الفيلم فلم يصله ردّ عليه بعد.","evidence":6}},"monkey-d2q":{"en":{"id":"monkey-d2q","band":"15+","lang":"en","title":"Out of frame","body":["Dina was filming backstage at the school play. Aya laughed as she wrestled with a jammed door on the set, and everyone joined in. It looked like the perfect ending for the film.","When Aya noticed the lens, she said, “Stop filming.” Dina stopped the camera. “I thought you were laughing with us.” Aya replied, “I was. I don’t want to be in the film.”","Dina offered to delete the clip. Aya agreed, and Dina deleted it in front of her.","The film ended with a shot of the door alone. It opened at the first push. From behind the camera came Dina’s voice. “Now you work?”"],"question":"What did Aya make clear about laughing and being in the film?","answer":"She really was laughing, but she didn’t want to be in the film.","evidence":2},"ar":{"id":"monkey-d2q","band":"15+","lang":"ar","title":"خارج الكادر","body":["كانت دينا تصوّر كواليس العرض المدرسي. ضحكت آية وهي تحاول فكّ باب علق في الديكور، فضحك من حولها. بدت اللقطة مثالية لنهاية الفيلم.","حين انتبهت آية إلى العدسة قالت «أوقفي التصوير». أوقفت دينا الكاميرا. قالت لها «حسبت أنك تضحكين معنا». ردّت آية «كنت أضحك فعلًا. لا أريد أن أظهر في الفيلم».","عرضت دينا عليها حذف اللقطة. وافقت آية، فحذفتها دينا أمامها.","انتهى الفيلم بلقطة للباب وحده. انفتح من أول دفعة، ومن خارج الكادر جاء صوت دينا «الآن؟»."],"question":"ما الذي أوضحته آية عن ضحكها وظهورها في الفيلم؟","answer":"كانت تضحك فعلًا، لكنها لم ترد أن تظهر في الفيلم.","evidence":2}},"human-r2":{"en":{"id":"human-r2","band":"15+","lang":"en","title":"One line in the minutes","body":["Before the club minutes went out, Ali read what Hala had written about him. “Ali has no respect for other people’s views.” He remembered interrupting his teammate during her presentation of the trip budget.","“I interrupted her twice and apologised to her. I want that on the record. Could we write down exactly what happened?”","Hala reread her notes and wrote, “Ali interrupted the presentation twice and then apologised to the speaker.”","At the next meeting Ali wrote his objection in the margin. By the time his turn came, the speaker had answered half of it."],"question":"Which two actions did Hala record in the final wording?","answer":"Interrupting twice and then apologising.","evidence":3},"ar":{"id":"human-r2","band":"15+","lang":"ar","title":"سطر في المحضر","body":["قبل إرسال محضر اجتماع النادي، قرأ علي ما كتبته هالة عنه. «علي لا يحترم آراء الآخرين». تذكّر كيف قاطع زميلته وهي تعرض ميزانية الرحلة.","قال «قاطعتُها مرتين، واعتذرت لها. أريد أن يبقى هذا في المحضر. لكن هل يمكن أن نكتب ما حدث بالضبط؟».","أعادت هالة قراءة ملاحظاتها وكتبت «قاطع علي العرض مرتين، ثم اعتذر للمتحدثة».","في الاجتماع التالي كتب علي اعتراضه على هامش الورقة. وحين جاء دوره، كانت المتحدثة قد أجابت عن نصفه."],"question":"ما الفعلان اللذان أثبتتهما هالة في الصياغة الأخيرة؟","answer":"المقاطعة مرتين ثم الاعتذار.","evidence":3}},"zombie-r2":{"en":{"id":"zombie-r2","band":"15+","lang":"en","title":"Beyond the attendance sheet","body":["Marwan ticked off names at the training room door. At the end of the month he told the coach, “Adam hasn’t missed a day.” The coach asked, “What did he pick for his project?”","He didn’t know. He sat beside Adam every Thursday. They’d say hello and Marwan would turn to the late arrivals.","This time Marwan closed the register and asked Adam about his project. Adam showed him a map of pavements his sister found hard to navigate in her wheelchair.","On their way out they stopped at the threshold of the training room itself. “This one too?” Marwan asked. Adam took out his pen and marked a dot at the door."],"question":"What did Marwan ask Adam about that the register couldn’t tell him?","answer":"He asked about Adam’s project and found out what he was mapping.","evidence":3},"ar":{"id":"zombie-r2","band":"15+","lang":"ar","title":"خارج جدول الحضور","body":["كان مروان يضع علامة أمام كل اسم عند باب قاعة التدريب. في نهاية الشهر قال للمدرّب «لم يغب آدم يومًا». سأله المدرّب «وماذا اختار لمشروعه؟».","لم يعرف. كان يجلس إلى جوار آدم كل خميس. يتبادلان التحية، ثم ينشغل مروان بتسجيل المتأخرين.","هذه المرّة أغلق مروان جدول الحضور وسأل آدم عن مشروعه. أراه آدم خريطة للأرصفة التي يصعب على أخته عبورها بكرسيها المتحرك.","عند الخروج توقّفا أمام عتبة القاعة نفسها. قال مروان «هذه أيضًا؟». أخرج آدم قلمه ورسم نقطة عند الباب."],"question":"عن أيّ شيء سأل مروان آدم ولم يجد جوابه في جدول الحضور؟","answer":"سأله عن مشروعه، فعرف ما الذي يرسمه على الخريطة.","evidence":3}},"pig-d3q":{"en":{"id":"pig-d3q","band":"15+","lang":"en","title":"Last one out","body":["Every Thursday Yusuf left the rehearsal room with the cast. Each time he saw Ghada at the door waiting for the last person to leave.","One evening he forgot his script. Twenty minutes later she was still coiling cables and putting chairs back in rows. “Want a hand tonight?” “I’m almost done tonight. What about next week?”","Yusuf suggested using the last ten minutes of every rehearsal to put the room back in order. The team agreed. Yusuf and a teammate took the chairs.","At the door Ghada asked, “Got your script?” He opened his bag to check. It was the first time they’d walked down the stairs together."],"question":"What did Yusuf suggest that would cover the following week too?","answer":"The team agreed to set aside time to tidy up at every rehearsal.","evidence":3},"ar":{"id":"pig-d3q","band":"15+","lang":"ar","title":"آخر من يطفئ النور","body":["كان يوسف يغادر قاعة المسرح مع الممثلين كل خميس. وفي كل مرة كان يرى غادة عند الباب تنتظر أن يخرج آخر واحد منهم.","نسي نصّه ذات مساء. عاد بعد عشرين دقيقة فوجدها ما زالت تفكّ الأسلاك وتعيد الكراسي إلى الصفوف. قال «أساعدك الليلة؟». قالت «الليلة أوشكت أن أنتهي. والأسبوع المقبل؟».","اقترح يوسف أن يخصّص الفريق آخر عشر دقائق من كلّ بروفة لترتيب القاعة. وافقوا، واختار يوسف وزميله ترتيب الكراسي.","عند الباب سألت غادة «هل معك نصّك؟». فتح حقيبته ليتأكّد. كانت تلك أوّل مرة ينزلان فيها الدرج معًا."],"question":"ما الذي اقترحه يوسف ليشمل الأسبوع المقبل أيضًا؟","answer":"اتفق الفريق على وقت ثابت للترتيب في كلّ بروفة.","evidence":3}},"monkey-d1q":{"en":{"id":"monkey-d1q","band":"15+","lang":"en","title":"At seventeen seconds","body":["Yasmin was checking subtitles for a short interview. Each unfamiliar word sent her to a new page. Half an hour later she was reading about the history of the harbour. The interview was still at seventeen seconds.","An urgent message came in from her sister. Before replying, Yasmin marked the spot where static had drowned out a word. “17 seconds. Did he say marina or studio?”","When she came back, she played the next few seconds instead of opening another page. The man said, “This is where I keep my brushes and paints.”","She typed “studio” and cleared that note from the top of the file. A note about the harbour could wait its turn."],"question":"What did Yasmin hear that pointed to “studio”?","answer":"The man mentioned his brushes and paints.","evidence":3},"ar":{"id":"monkey-d1q","band":"15+","lang":"ar","title":"عند الثانية السابعة عشرة","body":["كانت ياسمين تراجع ترجمة مقابلة قصيرة. كلما سمعت كلمة غريبة فتحت صفحة للبحث عنها. بعد نصف ساعة كانت تقرأ عن تاريخ الميناء، والمقابلة متوقفة عند الثانية السابعة عشرة.","وصلتها رسالة ضرورية من أختها. قبل أن تردّ دوّنت موضع الكلمة التي غطّاها التشويش. «الثانية ١٧. هل قال مَرْسى أم مَرْسَم؟».","حين عادت شغّلت الثواني التالية بدل أن تفتح صفحة جديدة. قال الرجل «وهنا أترك فرشي وألواني».","كتبت «مَرْسَم» ومسحت ملاحظة واحدة من أعلى الملف. بقيت ملاحظة عن الميناء تنتظر دورها."],"question":"ما الذي سمعته ياسمين فرجّح كلمة «مَرْسَم»؟","answer":"ذكر الرجل فرشه وألوانه.","evidence":3}},"human-d2q":{"en":{"id":"human-d2q","band":"15+","lang":"en","title":"Six o’clock","body":["Salim promised Lamia the final cycle route map by six. She’d booked a slot at the print shop for half past six.","At four the bridge closed for repairs. Nobody on the team had tried the alternative route. Salim typed “I’ll try” and erased it. What could Lamia do with that?","He called her. “I can send the first section at six. I need until tomorrow morning to check the detour.” Lamia chose to postpone printing. They agreed to ride the route together.","The first section arrived at six. The next morning they mapped a way around a long flight of steps that hadn’t shown up in the photos."],"question":"What could Salim send at six, and what needed more time?","answer":"He could send the first section of the map. He needed until morning to check the detour.","evidence":3},"ar":{"id":"human-d2q","band":"15+","lang":"ar","title":"الساعة السادسة","body":["وعد سليم لمياء بإرسال النسخة النهائية من خريطة مسار الدرّاجات عند السادسة. حجزت لمياء موعدًا في المطبعة عند السادسة والنصف.","عند الرابعة أُغلق الجسر للصيانة. بقي طريق بديل لم يجرّبه أحد في الفريق. كتب سليم «سأحاول» ثم مسحها. ماذا ستفعل لمياء بهذه الكلمة؟","اتصل بها وقال «أستطيع إرسال خريطة الجزء الأول في السادسة. أحتاج إلى صباح الغد للتأكد من الطريق البديل». اختارت لمياء تأجيل الطباعة واتفقا أن يجرّبا الطريق معًا.","وصل الجزء الأول في السادسة. وفي الصباح رسما طريقًا يلتفّ حول درج طويل لم يظهر في صور الطريق."],"question":"ما الذي استطاع سليم إرساله في السادسة، وما الذي احتاج إلى وقت أطول؟","answer":"استطاع إرسال خريطة الجزء الأول. احتاج إلى الصباح ليتأكّد من الطريق البديل.","evidence":3}},"monkey-r2":{"en":{"id":"monkey-r2","band":"15+","lang":"en","title":"Ten seconds of video","body":["Bassem posted a clip of Adel missing a penalty in the team chat. He replayed it twice in slow motion. Adel typed a reply reminding Bassem of a penalty he’d missed too.","Adel read his reply before sending it. If they started this, how many clips could each of them find of the other?","He erased the reply and wrote, “Bassem, please take that clip down. I didn’t agree to have it posted. Send me the full play privately so I can review it.”","The clip disappeared from the chat. When the full video arrived, Adel paused it three steps before the kick. “That’s where I started leaning.”"],"question":"What did Adel ask Bassem to do in the group and in private?","answer":"Take down the group clip and send him the full play privately.","evidence":3},"ar":{"id":"monkey-r2","band":"15+","lang":"ar","title":"مقطع من عشر ثوانٍ","body":["نشر باسم في مجموعة الفريق مقطعًا لعادل وهو يضيّع ركلة الجزاء. كرّر فيه اللقطة مرتين بالحركة البطيئة. كتب عادل ردًّا يذكّره بركلة أضاعها هو أيضًا.","قرأ عادل ردّه قبل الإرسال. لو فتحا هذا الباب فكم مقطعًا سيجده كلّ واحد منهما للآخر؟","مسح الردّ وكتب «يا باسم، احذف المقطع من فضلك. لم أوافق على نشره. أرسل لي اللقطة كاملة على الخاص لأراجعها».","اختفى المقطع من المجموعة. وحين وصل الفيديو الكامل وضع عادل إصبعه على الشاشة قبل الركلة بثلاث خطوات. «هنا بدأت أميل»."],"question":"ماذا طلب عادل بشأن المقطع في المجموعة، وماذا طلب لنفسه؟","answer":"أن يحذف المقطع من المجموعة ويرسل إليه اللقطة الكاملة على الخاص.","evidence":3}},"pig-r2":{"en":{"id":"pig-r2","band":"15+","lang":"en","title":"What was left of the trip","body":["On the way back from camp the coach broke down. Malik took out the cheese sandwich he’d saved for supper. “Have you got any food left?” Karim asked. “My bag’s on the first coach.”","“Take the whole sandwich, Karim. Malik won’t mind,” a teammate said. Everyone turned to look. Malik was hungry and didn’t like having someone else decide what he’d give.","He sat beside Karim. “I need half. Would you like the other half?” “Yes. And I have enough water for both of us.”","When the coach finally moved, they were gathering the crumbs in the sandwich wrapper. Malik couldn’t remember which half had been bigger."],"question":"How did Malik’s offer differ from his teammate’s suggestion?","answer":"He offered half the sandwich. His teammate had suggested giving the whole thing.","evidence":3},"ar":{"id":"pig-r2","band":"15+","lang":"ar","title":"ما بقي من الرحلة","body":["في طريق العودة من المخيّم تعطّلت الحافلة. أخرج مالك شطيرة الجبن التي ادّخرها للعشاء. سأله كريم «هل بقي معك طعام؟ تركت حقيبتي في الحافلة الأولى».","قال زميل لكريم «خذ الشطيرة كلّها، مالك لن يمانع». التفتت الوجوه إليه. كان جائعًا، وضايقه أن يقرّر غيره ما سيعطيه.","جلس إلى جوار كريم وقال «أحتاج نصفها. هل يناسبك النصف الآخر؟». قال كريم «نعم، ومعي ما يكفينا من الماء».","حين تحرّكت الحافلة أخيرًا كانا يجمعان الفتات في ورقة الشطيرة. لم يتذكّر مالك أيّ النصفين كان أكبر."],"question":"كيف اختلف عرض مالك عن اقتراح زميله؟","answer":"عرض نصف الشطيرة، وكان زميله قد اقترح الشطيرة كلّها.","evidence":3}},"zombie-d2q":{"en":{"id":"zombie-d2q","band":"15+","lang":"en","title":"The back row","body":["After the first practice talk Sanaa told Hind, “I can’t read the chart from here.” Hind replied, “I’ve already made the title bigger twice.”","Hind sat in Sanaa’s seat in the back row while Sanaa took the controls. The title was perfectly clear.","“Do you mean the little numbers below the bars?” Hind asked. “Exactly. I can’t tell which month each bar stands for.”","Hind split the chart across two slides. At the next rehearsal Sanaa raised her hand from the back row. “Why did the number drop in March?”"],"question":"Which part of the chart had Sanaa found hard to read?","answer":"The small numbers below the bars that identified the months.","evidence":3},"ar":{"id":"zombie-d2q","band":"15+","lang":"ar","title":"آخر صفّ","body":["بعد أول عرض تجريبي قالت سناء لهند «لا أستطيع قراءة الرسم من هنا». ردّت هند «كبّرت العنوان مرتين».","جلست هند مكان سناء في آخر صفّ، وأمسكت سناء بجهاز العرض. بدا العنوان واضحًا فعلًا.","قالت هند «تقصدين الأرقام الصغيرة تحت الأعمدة؟». قالت سناء «بالضبط. لا أعرف أيّ شهر يمثّله كل عمود».","قسّمت هند الرسم بين شريحتين. في البروفة التالية رفعت سناء يدها من آخر صفّ. «لماذا انخفض العدد في مارس؟»."],"question":"أيّ جزء من الرسم كانت سناء تجد صعوبة في قراءته؟","answer":"الأرقام الصغيرة تحت الأعمدة التي تدلّ على الشهور.","evidence":3}},"zombie-d3q":{"en":{"id":"zombie-d3q","band":"15+","lang":"en","title":"One more episode?","body":["Nadim would put on a short episode over dinner. He took his plate to the kitchen as the credits rolled. By the time he came back, the next episode had started, so he sat down to finish it.","He tried setting a bedtime reminder. It sat in the corner of the screen for two episodes.","The next evening he switched off autoplay before he started watching. When he came back from the kitchen, the screen was waiting for him to choose.","On Thursday he chose a second episode. The night before training he turned off the screen after one and put his running shoes by the door."],"question":"What did Nadim choose on Thursday and on the night before training?","answer":"He watched another episode on Thursday and stopped after one the night before training.","evidence":4},"ar":{"id":"zombie-d3q","band":"15+","lang":"ar","title":"حلقة أخرى؟","body":["كان نديم يفتح حلقة قصيرة أثناء العشاء. يرفع طبقه مع شارة النهاية، وحين يعود من المطبخ يجد الحلقة التالية قد بدأت فيجلس ليكملها.","جرّب أن يكتب تذكيرًا بموعد النوم. ظلّ التذكير ظاهرًا في زاوية الشاشة طوال حلقتين.","في الليلة التالية أوقف التشغيل التلقائي قبل أن يبدأ المشاهدة. حين عاد من المطبخ كانت الشاشة تنتظر أن يختار.","ليلة الخميس اختار حلقة ثانية. وفي الليلة التي سبقت التدريب أغلق الشاشة بعد الأولى ووضع حذاء الجري عند الباب."],"question":"ماذا اختار نديم ليلة الخميس، وماذا اختار قبل التدريب؟","answer":"شاهد حلقة ثانية يوم الخميس، وأغلق الشاشة بعد الأولى قبل التدريب.","evidence":4}},"sabiq-r2":{"en":{"id":"sabiq-r2","band":"15+","lang":"en","title":"Before booking opens","body":["Sahar volunteered to help run a neighbourhood film screening. Last year the seats went in ten minutes. This time she wanted people who missed out to get an early invitation.","She asked Rami, who’d missed out, when he’d like to get the message. “It came in time. I couldn’t tell from the announcement whether the films had Arabic subtitles. By the time I found out, booking had closed.”","Sahar checked the films with the organisers. Before booking opened, she added the spoken language and available subtitles under each title.","On the day of the screening Rami arrived with his grandfather. His grandfather pointed to a short film in the programme. “That’s the one I picked.”"],"question":"Why did Rami miss out even though the invitation arrived on time?","answer":"He only found out about Arabic subtitles after booking had closed.","evidence":2},"ar":{"id":"sabiq-r2","band":"15+","lang":"ar","title":"قبل فتح الحجز","body":["تطوّعت سحر لتنظيم عرض أفلام في الحيّ. في العام السابق نفدت المقاعد في عشر دقائق. هذه المرة أرادت أن تصل الدعوة مبكّرًا إلى من فاتهم العرض.","سألت رامي، وهو من الذين فاتهم العرض، متى يفضّل أن تصله الرسالة. قال «وصلتني في وقتها. لم أجد في الإعلان إن كانت الأفلام مترجمة إلى العربية. وحين عرفت، كان الحجز قد انتهى».","راجعت سحر الأفلام مع المنظّمين، وأضافت تحت كلّ عنوان لغة الحوار ولغات الترجمة المتاحة قبل فتح الحجز.","يوم العرض وصل رامي ومعه جدّه. أشار الجدّ إلى فيلم قصير في البرنامج وقال «هذا الذي اخترته أنا»."],"question":"لماذا فات رامي الحجز مع أن الدعوة وصلته في وقتها؟","answer":"لم يعرف إن كانت هناك ترجمة عربية إلا بعد انتهاء الحجز.","evidence":2}},"sabiq-r4":{"en":{"id":"sabiq-r4","band":"15+","lang":"en","title":"The smaller file","body":["After each astronomy club meeting Mariam uploaded full-resolution sky photos. As he left, Yazan said, “I wait till I get to the library to download them. One photo uses up most of my data.”","She decided to make a smaller version for the next meeting. When she tried compressing the photos that evening, two stars vanished from Orion.","Mariam adjusted the image quality until both stars came back. She put two links under each photo and listed the file size beside each one.","She didn’t tell the group who’d mentioned their data allowance. On the way home she got a message from Yazan. “Look below the belt. Is that the nebula?”"],"question":"What showed Mariam that image quality had improved after her adjustment?","answer":"Both stars came back.","evidence":3},"ar":{"id":"sabiq-r4","band":"15+","lang":"ar","title":"نسخة خفيفة","body":["بعد كلّ لقاء في نادي الفلك كانت مريم ترفع صور السماء بدقّتها الكاملة. قال يزن وهو يغادر «أنتظر حتى أصل إلى المكتبة لأحمّلها. معظم باقة الإنترنت عندي تذهب في صورة واحدة».","قرّرت أن تجهّز في اللقاء المقبل نسخة خفيفة. جرّبت ضغط الصور مساءً فاختفت نجمتان من كوكبة الجبّار.","عدّلت مريم جودة الصورة حتى ظهرت النجمتان. ثم وضعت تحت كلّ صورة رابطين وكتبت حجم الملف بجوار كلّ رابط.","لم تذكر في المجموعة اسم من حدّثها عن باقته. وفي طريق العودة وصلتها رسالة من يزن «انظري تحت الحزام. أهذا هو السديم؟»."],"question":"كيف عرفت مريم أن جودة الصورة تحسّنت بعد التعديل؟","answer":"ظهرت النجمتان من جديد.","evidence":3}}}}};
  const sceneIds = new Set(["pig-d1q", "human-d3q", "monkey-d2q", "human-r2", "zombie-r2", "pig-d3q", "monkey-d1q", "human-d2q", "monkey-r2", "pig-r2", "zombie-d2q", "zombie-d3q", "sabiq-r2", "sabiq-r4"]);
  const supersededAudio = new Set(["deg-pig-0", "deg-human-2", "deg-monkey-1", "human-r2", "zombie-r2", "deg-pig-2", "deg-monkey-0", "deg-human-1", "monkey-r2", "pig-r2", "deg-zombie-1", "deg-zombie-2", "sabiq-r2", "sabiq-r4"]);
  function sceneBand(band) { return ["4-8", "9-14", "15+"].includes(band); }
  function sceneItem(id, band, lang) {
    if (!sceneBand(band) || !sceneIds.has(id) || !["ar","en"].includes(lang)) return null;
    const file = storiesByAge?.[band];
    const row = file?.items?.[id]?.[lang];
    if (file?.band !== band || row?.id !== id || row.band !== band || row.lang !== lang) return null;
    if (!Array.isArray(row.body) || !Number.isInteger(row.evidence) || !row.body[row.evidence - 1]) return null;
    // This local set is single-script per field. Do not generalise to mixed-language books.
    if (row.options != null && (!Array.isArray(row.options) || row.options.length !== 3 || !row.options.includes(row.answer))) return null;
    const strings = [row.title, row.question, row.answer, ...row.body, ...(row.options || [])];
    if (row.why != null) strings.push(row.why);
    const expected = lang === "ar" ? /[ء-ي]/ : /[A-Za-z]/;
    const foreign = lang === "ar" ? /[A-Za-z]/ : /[ء-ي]/;
    if (!strings.every(t => typeof t === "string" && expected.test(t) && !foreign.test(t))) return null;
    return row;
  }
  function currentScene(item) {
    if (!item?.sceneId || S.edition !== "kids" || item.sceneBand !== storyBand(S) ||
        builtStories !== item.sceneBand || (activeStories && activeStories !== storyOwner())) return null;
    const row = sceneItem(item.sceneId, item.sceneBand, L());
    return row && row === item.sceneRows[L()] ? row : null;
  }
  function withScene(item, band, degree) {
    const id = degree ? item.q?.id : item.id;
    if (!sceneBand(band) || !sceneIds.has(id)) return item;
    const ar = sceneItem(id, band, "ar"), en = sceneItem(id, band, "en");
    const title = {ar: ar?.title || "القراءة غير متاحة", en: en?.title || "Reading unavailable"};
    const body = {ar: ar?.body || [], en: en?.body || []};
    const tag = {sceneId:id, sceneBand:band, sceneRows:{ar,en}};
    if (degree) return {...item, ...tag, story:body, sceneTitle:title, stageText:item.story};
    return {...tag, id, ages:item.ages, title, body, stageText:item};
  }
  function sceneQuestion(row) {
    const label = L()==="ar" ? "الجواب وشاهده" : "Answer and evidence";
    const options = row.options ? "<ol>"+row.options.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ol>" : "";
    return '<section class="card scene-question"><h3>'+esc(row.question)+'</h3>'+options+
      '<details><summary>'+label+'</summary><p>'+esc(row.answer)+'</p><blockquote>'+
      esc(row.body[row.evidence-1])+'</blockquote>'+(row.why ? '<p>'+esc(row.why)+'</p>' : '')+'</details></section>';
  }
  function buildC(ed, band = storyBand(S)) {
    builtStories = band;
    const A = ed === "adult" ? ADULT() : null;
    ORDER.forEach(id => {
      const ad = A && A.stages[id], k = (RAW && RAW.stages[id]) || {};
      const a = ad || k, b = FB.stages[id] || {};
      const s = {};
      ["name", "short", "signs", "climb", "degrees", "tasks", "selfcheck"].forEach(key => {
        const v = a[key], kv = ad ? k[key] : null;
        s[key] = (v && (!Array.isArray(v) || v.length)) ? v : (kv && (!Array.isArray(kv) || kv.length)) ? kv : (b[key] || (key === "name" || key === "short" ? { ar: "", en: "" } : []));
      });
      // No fallback across editions on a missing stage or while a script is loading.
      const source = ed === "adult" ? ad : k;
      const rows = key => Array.isArray(source?.[key]) ? source[key] : [];
      if (band === "18+") s.degrees = Array.isArray(ad?.degrees) ? ad.degrees : [];
      s.readings = rows("readings").filter(r => storyAllowed(r, r?.ages, band));
      if (ed === "kids" && sceneBand(band)) {
        s.degrees = rows("degrees").map(d => withScene(d,band,true));
        s.readings = s.readings.map(r => withScene(r,band,false));
      }
      const allowed = new Set(s.readings.map(r => r.id));
      s.quiz = rows("quiz").filter(q => q && allowed.has(q.readingId) &&
        storyAllowed(q, q.ages ?? (band === "shared" ? "all" : band), band));
      s.parent = (!ad && a.parent && (a.parent.ar || a.parent.en)) ? a.parent : null;
      s.adult = !!ad;
      C.stages[id] = s;
    });
    const kidsOnb = (RAW && Array.isArray(RAW.onboarding) && RAW.onboarding.length) ? RAW.onboarding : null;
    const kidsDaily = (RAW && Array.isArray(RAW.daily)) ? RAW.daily : [];
    C.onboarding = (A && Array.isArray(A.onboarding) && A.onboarding.length) ? A.onboarding : kidsOnb;
    C.daily = A ? (Array.isArray(A.daily) ? A.daily : []).concat(kidsDaily.filter(d => !A.stages[d.stage])) : kidsDaily;
    // Choice stories store their band in age, not ages.
    const okCh = a => (Array.isArray(a) ? a : []).filter(x => x && x.id && ORDER.includes(x.stage) && Array.isArray(x.opts) && x.opts.length >= 2);
    const kidsCh = okCh(RAW && RAW.choices), adCh = okCh(A && A.choices);
    C.choices = (ed === "adult" ? adCh : kidsCh).filter(x => storyAllowed(x, x.age, band));
    ED = A ? "adult" : "kids";
  }
  buildC("kids", "shared");
  C.faq = (RAW && Array.isArray(RAW.faq)) ? RAW.faq : [];
  const okBooks = a => (Array.isArray(a) ? a : []).filter(b => b && b.id && Array.isArray(b.chapters) && b.chapters.length);
  C.books = okBooks(Array.isArray(window.AKHLAQ_BOOKS) ? window.AKHLAQ_BOOKS : RAW && RAW.books);
  // books may move to content/books.js (window.AKHLAQ_BOOKS); it is loaded only when a book screen needs it
  let booksState = Array.isArray(window.AKHLAQ_BOOKS) ? "ready" : "idle"; // AKHLAQ_BOOKS wins; content.books serves meanwhile
  C.circle = (RAW && Array.isArray(RAW.circle)) ? RAW.circle.slice().sort((a, b) => (a.week || 0) - (b.week || 0)) : [];
  C.muhasaba = (RAW && RAW.muhasaba) || FB.muhasaba || null;
  C.muhasabaPh = !(RAW && RAW.muhasaba);
  const USING_FALLBACK = !RAW;

  /* ---------- geometry on hand.webp (1448 x 1086) ---------- */
  const G = {
    zombie: { finger: "little", color: "#8f8f8a",
      poly: "155,880 180,845 300,830 480,825 620,815 660,880 610,945 480,940 300,935 180,920",
      cap: { x: 145, y: 828, w: 500, h: 110, rot: 0 }, chip: [252, 882],
      degs: [[565, 880], [440, 882], [272, 884]] },
    pig: { finger: "ring", color: "#ee865b",
      poly: "60,740 80,700 200,693 480,688 620,690 650,760 610,810 480,808 200,802 80,785",
      cap: { x: 48, y: 688, w: 595, h: 120, rot: 0 }, chip: [152, 746],
      degs: [[530, 748], [340, 746], [162, 746]] },
    monkey: { finger: "middle", color: "#e6af3f",
      poly: "45,600 60,565 200,545 480,550 620,550 650,610 610,685 480,680 200,655 60,640",
      cap: { x: 32, y: 545, w: 605, h: 118, rot: 0 }, chip: [142, 600],
      degs: [[520, 606], [340, 602], [152, 600]] },
    human: { finger: "index", color: "#39afc6",
      poly: "100,430 130,398 300,385 480,392 600,398 650,470 610,530 560,548 400,500 200,490 110,470",
      cap: { x: 88, y: 382, w: 545, h: 118, rot: 0 }, chip: [192, 440],
      degs: [[540, 446], [392, 440], [212, 440]] },
    sabiq: { finger: "thumb", color: "#d9a21b",
      poly: "515,165 540,130 580,130 700,190 850,270 960,330 900,410 780,400 720,360 640,280 540,220",
      cap: { x: 487, y: 202, w: 470, h: 120, rot: 31 }, chip: [604, 190],
      degs: [[830, 312], [622, 196]] }
  };
  const FINGER = {
    little: { ar: "الخنصر", en: "little finger" }, ring: { ar: "البنصر", en: "ring finger" }, middle: { ar: "الوسطى", en: "long finger" },
    index: { ar: "السبابة", en: "index finger" }, thumb: { ar: "الإبهام", en: "thumb" }
  };

  /* ---------- finger mappings (placeholder, compared live from settings) ---------- */
  const FINGERS = ["little", "ring", "middle", "index", "thumb"];
  const GF = {}; ORDER.forEach(id => { GF[G[id].finger] = G[id]; });
  const MAPS = {
    one: { L: { little: "zombie", ring: "pig", middle: "monkey", index: "human", thumb: "sabiq" }, R: null },
    two: { L: { little: "zombie", ring: "pig", middle: "monkey", index: "slot", thumb: "human" },
           R: { little: "v:v-salih", ring: "v:v-shahid", middle: "v:v-siddiq", index: "v:v-muqarrab", thumb: "prophets" } },
    right: { L: null, R: { little: "v:v-salih", ring: "v:v-shahid", middle: "v:v-siddiq", index: "v:v-muqarrab", thumb: "prophets" } }
  };
  const VCOL = { little: "#4daf89", ring: "#39afc6", middle: "#987bc1", index: "#d9a21b", thumb: "#e6af3f" };
  const MODE = () => (MAPS[S.map] ? S.map : "one");
  // which finger a stage sits on in the active left hand (falls back to the one-hand mapping)
  function fingerOf(id) {
    const L = MAPS[MODE()].L || MAPS.one.L;
    for (const f of FINGERS) if (L[f] === id) return f;
    return null;
  }
  function findVirtue(vid) {
    const list = C.virtues || [];
    return list.find(v => v.id === vid) || null;
  }

  /* ---------- strings ---------- */
  const U = {
    brand: ["تزكية", "Tazkiya"],
    hello: ["أهلًا يا {n}", "Hello, {n}"],
    helloSub: ["تبدأ من الخنصر وتصعد إلى الإبهام، وفي كل عُقلة سمة تتعرّف عليها.", "You start at the little finger and climb to the thumb, and every joint on the way holds a trait to get to know."],
    hint: ["اضغط على كل إصبع لتعرف رمزيته وأين أنت منه", "Tap each finger to learn what it stands for and where you are on it"],
    principle: ["قيمة الإنسان من قيمة أخلاقه وقيمه وسلوكياته، وكل إصبع يمثّل درجة من درجات الوعي.", "A person's worth is the worth of their character, values and behaviour, and each finger stands for a degree of awareness."],
    ph: ["عنصر مؤقت", "placeholder"],
    open: ["افتح المرحلة", "Open this stage"],
    jLit: ["أضاء {a} من {b} مفاصل", "{a} of {b} joints lit"], jNone: ["لم يضئ مفصل بعد", "No joints lit yet"], jSome: ["أول مفصل يقترب من ضوئه", "Your first joint is on its way"], jHow: ["يضيء المفصل حين تنهي قصصه وأسئلته ومهامه.", "A joint lights up when you finish its stories, questions and tasks."],
    degNote: ["الأولى عند الكف، والأخيرة عند طرف الإصبع. لكل سمة سيئة علاجها، ثم ما تصير إليه حين تتحول إلى خير.", "The first sits by the palm, the last at the fingertip. Each bad trait has its cure, and then what it becomes once it turns to good."], dgCure: ["كيف نتخلّص منها", "How to leave it behind"], dgTurn: ["حين تتحول إلى خير", "When it turns to good"], turnTo: ["تتحول إلى: {x}", "Turns into: {x}"],
    degrees: ["العُقَل وسماتها", "The joints and their traits"],
    signsOf: ["سمات ", ""], signsSuffix: ["", " signs"],
    signsSub: ["علامات تظهر في اليوم. اضغط «لاحظتها اليوم» على ما رأيته في نفسك.", "Signs that show up in a day. Tap \"noticed today\" on any you saw in yourself."],
    noticed: ["لاحظتها اليوم", "Noticed today"],
    climb: ["كيف أصعد منها", "How to climb"],
    readings: ["قراءات", "Readings"],
    minutes: ["دقائق", "min"], ages: ["العمر", "Ages"], agesAll: ["للجميع", "all ages"],
    read: ["قرأتها", "Read"],
    quiz: ["اختبار", "Quiz"], startQuiz: ["ابدأ الاختبار", "Start the quiz"], questions: ["أسئلة", "questions"],
    tasks: ["مهام", "Tasks"], tasksTab: ["المهام", "Tasks"], handTab: ["افهم المبدأ", "The principle"], meTab: ["يدي", "My hand"],
    back: ["رجوع", "Back"],
    continue: ["تابع من هنا", "Pick up here"],
    rightHand: ["اليد اليمنى: درجات الكمال", "The right hand: ranks of virtue"],
    rightHandSub: ["بعد الإبهام تبدأ يد أخرى للفضائل. الترتيب على الأصابع مقترح.", "Beyond the thumb another hand begins, for virtues. Order on the fingers is a proposal."],
    summitT: ["النور فوق الإبهام", "The light beyond the thumb"],
    summitB: ["النور هو نور الهداية التي أتى بها الأنبياء عليهم السلام، وبنورهم ورسالاتهم يُهتدى.", "The light is the light of guidance the prophets, peace be upon them, brought; by their light and their messages we are guided."],
    close: ["إغلاق", "Close"],


    textSize: ["حجم الخط", "Text size"],
    toQuiz: ["اختبر فهمك", "Check your understanding"],
    comp: ["فهم", "Understanding"], sit: ["ماذا تفعل؟", "What would you do?"],
    right: ["أحسنت", "Well done"], wrong: ["ليس تمامًا", "Not quite"],
    optRight: ["الإجابة الصحيحة", "the right answer"], optMine: ["اختيارك", "your choice"],
    fsDown: ["A−، خط أصغر", "A−, smaller text"], fsUp: ["A+، خط أكبر", "A+, larger text"],
    next: ["التالي", "Next"], finish: ["النتيجة", "See result"],
    result: ["النتيجة", "Result"], again: ["أعد الاختبار", "Try again"],
    already: ["أجبت عنه من قبل.", "You answered this one before."],
    moved: ["خطوة جديدة في طريقك", "A new step on your way"],
    noQuiz: ["لا أسئلة هنا بعد.", "No questions here yet."],
    did: ["فعلتها", "I did it"], waiting: ["تنتظر تأكيد الوالد", "Waiting for a parent"], confirmed: ["أنجزتها", "Done"],
    confirm: ["تأكيد", "Confirm"], notYet: ["ليس بعد", "Not yet"],
    parentMode: ["وضع الوالدين", "Parent mode"], parentOn: ["وضع الوالدين مفعّل", "Parent mode is on"], exitParent: ["خروج", "Exit"],
    pinT: ["أدخل رمز الوالدين", "Enter the parent PIN"], pinDemo: ["رمز تجريبي: 1234", "Demo PIN: 1234"], pinErr: ["الرمز غير صحيح", "Wrong PIN"],
    selfT: ["تقييم ذاتي", "Self-check"], selfQ: ["أي إصبع ظهر فيك أكثر اليوم؟", "Which finger showed most in you today?"], selfSaved: ["سُجّل تقييمك لليوم", "Today's self-check saved"],
    myT: ["مهامي اليومية", "My daily tasks"], mySub: ["مهامك الشخصية لكل يوم، تبدأ من جديد كل صباح.", "Your own tasks for each day. They start fresh every morning."],
    myEmpty: ["لا مهام بعد. اكتب مهمة، أو اختر من الاقتراحات.", "No tasks yet. Write one, or pick a suggestion."], myPh: ["مهمة جديدة، مثل: أرتّب سريري", "A new task, e.g. make my bed"],
    myAdd: ["أضف", "Add"], mySug: ["اقتراحات", "Suggestions"], myLink: ["صِلها بإصبع:", "Link to a finger:"], myDel: ["احذف", "Remove"], myNone: ["بلا", "None"],
    myToday: ["تمّ {a} من {b} اليوم", "{a} of {b} done today"], stageTasksT: ["مهام المراحل", "Stage tasks"], stageTasksSub: ["مهام لكل إصبع، وكل مهمة تنجزها تقرّب مفصلًا من ضوئه.", "Tasks for each finger. Each one you finish brings a joint closer to lighting up."],
    dashToday: ["يومي", "My day"], dashWeek: ["آخر سبعة أيام", "The last seven days"], dashStreak: ["أيامك على الطريق هذا الشهر: {n}", "Your days on the path this month: {n}"],
    dashMission: ["مهمة مرحلتك", "Your stage's task"], dashReads: ["قراءات اليوم", "Readings today"], dashAns: ["إجابات اليوم", "Answers today"], dashGo: ["إلى المهام", "To tasks"],
    statMy: ["مهمة يومية تمّت", "daily tasks done"], statDays: ["يوم نشاط", "active days"],
    meT: ["يدي", "My hand"], toWork: ["إلى العمل: أنجز مهام هذه المرحلة", "To work: do this stage's tasks"], learnStage: ["افهم وتعلّم: كيف تزكّي نفسك في هذه المرحلة", "Understand and learn: purifying yourself at this stage"], tLearn: ["تعلّم", "Learn"], readStage: ["اقرأ عن المرحلة", "Read about this stage"], tToday: ["اليوم", "Today"], tTodayT: ["مهام اليوم", "Today's tasks"], tMission: ["مهمة مرحلتك", "Your stage's task"], tStages: ["مهام المراحل", "Tasks by stage"], tMore: ["اقتراحات وربط بإصبع", "Suggestions and linking to a finger"], tSteps: ["مهام لكل سمة", "Tasks for each trait"], readOk: ["✓ سُجّلت قراءتك", "✓ Your reading is recorded"], readWait: ["تُسجَّل القراءة حين تصل إلى آخرها وتقرؤها على مهل.", "The reading is recorded once you reach the end, reading at a steady pace."], readSaved: ["سُجّلت القراءة", "Reading recorded"], recT: ["سجلّ التقدم", "Progress record"], recSub: ["ما قرأته وما أجبت عنه وما أنجزته، بتاريخه، محفوظًا على هذا الجهاز.", "What you read, answered and did, with dates, saved on this device."], recSubShort: ["ما قُرئ وما أُجيب وما أُنجز، بتاريخه", "What was read, answered and done, with dates"], recDays: ["أيام الحضور", "Days present"], recStreak: ["أيامك على الطريق هذا الشهر", "Your days on the path this month"], recSince: ["البداية", "Started"], recReads: ["قصص قُرئت", "Stories read"], recChaps: ["فصول كتب قُرئت", "Book chapters read"], recAns: ["أسئلة أُجيب عنها", "Questions answered"], recRight: ["صحيحة من أول مرة", "Right first time"], recTasks: ["مهام منجزة", "Tasks done"], recNotRead: ["لم تُقرأ بعد", "Not read yet"], recMin: ["{n} د", "{n} min"], recSec: ["أقل من دقيقة", "under a minute"], recQuiz: ["الاختبار: أُجيب عن {a} من {b}، منها {c} صحيحة من أول مرة.", "Quiz: {a} of {b} answered, {c} right first time."], recLast14: ["آخر أسبوعين", "Last two weeks"], recOpen: ["سجلّ التقدم المفصّل", "Detailed progress record"], recNone: ["لا شيء بعد", "Nothing yet"], bkT: ["حفظ البيانات", "Keeping your data"], bkPersistOk: ["محفوظة على هذا الجهاز، والمتصفح لن يحذفها من تلقاء نفسه.", "Saved on this device; the browser will not clear it on its own."], bkPersistNo: ["محفوظة على هذا الجهاز، لكن المتصفح قد يحذفها إن امتلأت ذاكرته أو مُسحت بيانات المواقع. ثبّت التطبيق، واحفظ نسخة احتياطية من حين لآخر.", "Saved on this device, but the browser may clear it if storage fills up or site data is cleared. Install the app and save a backup now and then."], bkExport: ["احفظ نسخة احتياطية", "Save a backup"], bkImport: ["استعد من نسخة", "Restore a backup"], bkLast: ["آخر نسخة احتياطية: {d}", "Last backup: {d}"], bkNever: ["لم تُحفظ نسخة احتياطية بعد.", "No backup saved yet."], bkAsk: ["ستحلّ النسخة المختارة محل كل البيانات الحالية على هذا الجهاز. أنكمل؟", "The chosen backup will replace all current data on this device. Continue?"], bkYes: ["نعم، استعد النسخة", "Yes, restore it"], bkBad: ["هذا الملف ليس نسخة احتياطية من تزكية", "This file is not a Tazkiya backup"], bkSaved: ["حُفظ ملف النسخة الاحتياطية", "Backup file saved"], presT: ["حضورك اليوم", "Your presence today"], presOk: ["✓ حضرت اليوم", "✓ You showed up today"], presNo: ["ما زال اليوم أمامك: قصة قصيرة، أو مهمة صغيرة.", "Today is still ahead of you: a short story, or a small task."], presStart: ["ابدأ تحديًا من مهام المراحل", "Start a challenge from the stage tasks"], trToday: ["أنجزتها اليوم", "Done today"], trDoneToday: ["✓ اليوم", "✓ Today"], trOf: ["{n} من 7 أيام", "{n} of 7 days"], trDayN: ["اليوم {n} من 7. أحسنت", "Day {n} of 7. Well done"], trWeekDone: ["أتممت سبعة أيام، وفُتحت العادة الثابتة", "Seven days done: the lasting habit is open"], trHabitMeta: ["متتالية: {s} · كل الأيام: {a}", "In a row: {s} · All days: {a}"], trHabitDay: ["فعلتها اليوم. متتالية: {s}", "Done today. In a row: {s}"], trActive: ["تحدياتي الجارية", "My running challenges"], trActiveSub: ["تحدي الأيام السبعة والعادات الثابتة. علّم ما فعلته اليوم.", "Seven-day challenges and lasting habits. Mark what you did today."], trNone: ["حين تنجز «الخطوة الأولى» لسمة في مهام المراحل، يظهر تحديها هنا كل يوم.", "When you finish a trait's first step in the stage tasks, its challenge shows up here every day."], stepLearn: ["افهم السمات", "Understand the traits"], stepRead: ["اقرأ القصص", "Read the stories"], stepQuiz: ["اختبر فهمك", "Check your understanding"], stepWork: ["إلى العمل", "To work"], secLearn: ["افهم: سمات هذه المرحلة", "Understand: this stage's traits"], secRead: ["اقرأ: قصص هذه المرحلة", "Read: this stage's stories"], readSub: ["كتب بفصول تُقرأ على أيام، وقصص قصيرة تُقرأ في دقائق. في آخر كل قصة أسئلة عنها.", "Chapter books to read over several days, and short stories that take a few minutes. Each story ends with questions about it."], booksH: ["كتب بفصول", "Chapter books"], storiesH: ["قصص قصيرة", "Short stories"], allBooks: ["كل كتب المكتبة ({n})", "The whole library ({n})"], quizSub: ["أسئلة من قصص هذه المرحلة وسماتها، تراجع بها ما فهمت.", "Questions from this stage's stories and traits, to review what you understood."], nTraits: ["{n} سمات", "{n} traits"], nTraits2: ["سمتان", "2 traits"], oneBook: ["كتاب واحد", "1 book"], nBooks: ["{n} كتب", "{n} books"], toTrait: ["إلى مهام هذه السمة", "To this trait's tasks"], obsT: ["علامات لاحظتها اليوم", "Signs I noticed today"], tiersSub: ["لكل سمة ثلاث درجات: خطوة أولى، ثم سبعة أيام، ثم عادة ثابتة. تُفتح كل درجة بعد إنجاز التي قبلها.", "Each trait has three levels: a first step, then seven days, then a lasting habit. Each level opens once the one before it is done."], tierStep: ["خطوة أولى", "First step"], tierWeek: ["سبعة أيام", "Seven days"], tierHabit: ["عادة ثابتة", "Lasting habit"], signsOfNm: ["سمات {s}", "Signs of {s}"], tQuiz: ["اختبر فهمك", "Check your understanding"], tStageTasks: ["مهام عامة", "General tasks"], tDone: ["{a} من {b}", "{a} of {b}"], pwaInstall: ["ثبّت التطبيق على جهازك", "Install the app on this device"], pwaHow: ["للتثبيت: افتح قائمة المتصفح واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».", "To install: open the browser menu and choose \"Install app\" or \"Add to Home Screen\"."], pwaT: ["التطبيق على جهازك", "The app on your device"],
    statRead: ["قراءة", "readings"], statRight: ["إجابة صحيحة", "right answers"], statTasks: ["مهمة مؤكدة", "tasks confirmed"],
    rules: ["مهمة منجزة: +2 نحو المرتبة الأعلى. إجابة صحيحة: +1. إجابة خاطئة: −1. والغياب عن التطبيق لا يغيّر شيئًا.", "Completed task: +2 toward the higher stage. Right answer: +1. Wrong answer: −1. Being away from the app changes nothing."],
    reset: ["ابدأ هذا الملف من جديد", "Start this profile over"], resetDone: ["بدأ الملف من جديد", "The profile starts afresh"],
    demo: ["مستخدم تجريبي: {n}", "Demo user: {n}"],
    fallbackNote: ["محتوى تجريبي مؤقت إلى أن يصل ملف المحتوى", "Temporary demo content until the content file arrives"],
    welcomeBack: ["أهلًا بعودتك يا {n}", "Welcome back, {n}"], quizWord: ["اختبار", "quiz"], taskWord: ["مهمة", "task"],
    selfLog: ["تقييم ذاتي: {f}", "Self-check: {f}"],
    lower: ["الإصبع الأدنى", "Lower finger"], higher: ["الإصبع الأعلى", "Higher finger"], nextReading: ["القراءة التالية", "Next reading"],
    parentCard: ["يفعل الطفل المهمة، ثم يؤكدها الوالد.", "The child does the task, then a parent confirms it."],
    perFinger: ["التقدم في كل إصبع", "Progress on each finger"], rShort: ["قراءة", "read"], qShort: ["سؤال", "answered"], tShort: ["مهمة", "tasks"],
    next2: ["التالي", "Next"], prev2: ["السابق", "Back"],
    scT: ["تقييم ذاتي", "Self-check"], scSub: ["أجب بصدق، فهذا لك وحدك.", "Answer honestly. It's just for you."],
    often: ["غالبًا", "Often"], sometimes: ["أحيانًا", "Sometimes"], rarely: ["نادرًا", "Rarely"],
    scTally: ["«غالبًا» في {a} من {b}", "\u201cOften\u201d on {a} of {b}"], pickFinger: ["اختر إصبعًا", "Pick a finger"],
    forParents: ["للوالدين", "For parents"],
    card: ["بطاقة الإشارة", "Sign card"], cardOf: ["سمات {f}", "{F} signs"], print: ["اطبع", "Print"], share: ["شارك", "Share"], copied: ["نُسخ نص البطاقة", "Card text copied"],
    cardFoot: ["تزكية · tazkiya.family", "Tazkiya · tazkiya.family"],
    today: ["مهمة مرحلتك", "Your stage's task"],
    aloud: ["اقرأها بصوت عالٍ", "Read aloud"], aloudExit: ["عرض النص كاملًا", "Show full text"],
    rightHandWord: ["اليد اليمنى", "the right hand"],
    settings: ["الإعدادات", "Settings"], mapT: ["توزيع المراتب", "Stage mapping"],
    mapPh: ["اختر التوزيع لنقارن", "Pick a mapping to compare"],
    mapOne: ["يد واحدة", "One hand"], mapOneD: ["الخنصر سلوكيات الموتى أحياء (الزومبي)، ثم سلوكيات الخنزير، ثم سلوكيات القرد، والسبابة الآدمية (المسلم)، والإبهام السابق بالخيرات.", "Little finger: living-dead (zombie) behaviours, then pig behaviours, monkey behaviours, the index true humanity (the Muslim), the thumb racing to good."],
    mapTwo: ["يدان", "Two hands"], mapTwoD: ["اليسرى للأخلاق الدنيا وتنتهي بالآدمية (المسلم) في الإبهام، والسبابة خانة مفتوحة. واليمنى لدرجات الكمال.", "The left hand holds the lower ladder, ending with true humanity (the Muslim) at the thumb; the index is an open slot. The right hand holds the ranks of virtue."],
    mapRight: ["اليد اليمنى وحدها", "Right hand only"], mapRightD: ["عرض درجات الكمال وحدها على يد واحدة.", "Shows only the ranks of virtue on one hand."],
    leftT: ["اليد اليسرى: من الغفلة إلى الإنسان", "Left hand: from heedless to human"],
    rightT: ["اليد اليمنى: درجات الكمال", "Right hand: ranks of virtue"],
    rightSub: ["اضغط على إصبع لتقرأ عن درجته.", "Tap a finger to read about its rank."],
    slotT: ["خانة مفتوحة", "An open slot"], slotB: ["مرتبة حيوانية ثالثة محتملة لم تُحسم بعد، وتبقى السبابة فارغة إلى أن تُحسم.", "A possible third animal stage, not decided yet. The index stays empty until it is decided."],
    prophetsT: ["الاقتداء بالأنبياء عليهم السلام", "Following the Prophets, peace be upon them"],
    readVirtue: ["اقرأ عنها", "Read about it"], practice: ["تمرين", "Practice"],
    faqT: ["أسئلة الوالدين", "Parents' questions"],
    audioOffline: ["يحتاج الاستماع إلى اتصال بالإنترنت. يمكنك متابعة القراءة هنا.", "Listening needs an internet connection. You can keep reading here."],
    audioRetry: ["تعذّر تشغيل التسجيل. اضغط على زر الاستماع للمحاولة مرة أخرى.", "The recording could not play. Use the listen button to try again."],
    ttsPlay: ["استمع", "Listen"], ttsStop: ["أوقف القراءة", "Stop reading"], ttsGo: ["تابع الاستماع", "Continue listening"], ttsVerse: ["اقرأ الآية بنفسك، ثم تابع الاستماع", "Read the verse yourself, then continue listening"], askChild: ["اسأل طفلك:", "Ask your child:"],
    faqLink: ["أسئلة الوالدين", "Parents' questions"],
    profT: ["الملف", "Profile"], profPh: ["يُحفظ على هذا الجهاز فقط", "Kept on this device only"],
    profName: ["الاسم", "Name"], boy: ["ولد", "Boy"], girl: ["بنت", "Girl"], profNote: ["اختيار «بنت» يعرض صيغة المؤنث حيث توفّرها المادة.", "\u201cGirl\u201d uses feminine Arabic wording where the content has it."],
    save: ["حفظ", "Save"], famTalk: ["حديث العائلة بعد الكتاب", "Family talk after the book"], famAct: ["نشاط الأسبوع معًا", "This week's shared activity"],
    wkBook: ["أنهى كتاب «{b}»", "Finished “{b}”"], climbSmall: ["خطوة صغيرة إلى أعلى", "A small step up"],
    storyQ: ["إلى الخطوة والسؤال على يدك", "To the step and the question, on your hand"], readFirst: ["اقرأ", "Read"],
    nextRead: ["القراءة التالية", "Next reading"], toMission: ["إلى مهام اليوم", "To today's tasks"], awaitT: ["بانتظار تأكيدك", "Waiting for your confirmation"],
    resetAsk: ["سيُمحى تقدّم هذا الملف كله، ويبدأ من المقدمة والجولة الأولى. يحسن حفظ نسخة احتياطية قبل ذلك.", "All progress of this profile will be cleared, and it starts again from the intro and the first tour. Saving a backup first is wise."],
    resetYes: ["نعم، من جديد", "Yes, start over"], resetNo: ["إلغاء", "Cancel"], loading: ["يُحمَّل…", "Loading…"],
    tourTouch: ["المس {f}", "Touch your {f}"], tourIs: ["{f}: {s}", "Your {f}: {s}"], tourName: ["اسم لسلوك نرتقي منه.", "A name for a behaviour we rise from."],
    tourTry: ["جرّب: {f}", "Try your {f}"], tourLight: ["وفوق الإبهام نور. المسه", "Above the thumb there is a light. Touch it"],
    tourLightT: ["النور فوق الإبهام", "The light above the thumb"], tourLightIs: ["هو نور الهداية التي أتى بها الأنبياء عليهم السلام، وبنورهم ورسالاتهم يُهتدى.", "It is the light of guidance the prophets, peace be upon them, brought; by their light and their messages we are guided."],
    tourEnd: ["كل إصبع سلوك نتعلّم أن نرتقي منه.", "Each finger is a behaviour we learn to rise from."], tourEndSub: ["ابدأ من الإصبع الذي تجد نفسك عنده اليوم، واصعد منه خطوة.", "Start from the finger where you find yourself today, and take one step up from there."],
    filmAgain: ["شاهد قصة اليد من جديد", "Watch the story of the hand again"], tourNext: ["التالي", "Next"], tourGo: ["لنبدأ", "Let's begin"], tourSkip: ["تخطَّ الجولة", "Skip the tour"], tourAgain: ["أعد الجولة الأولى", "Replay the first tour"],
    wkT: ["ملخص الأسبوع", "This week"], wkSub: ["لكل طفل وحده، بلا مقارنة بين الإخوة. الأيام السبعة الأخيرة.", "Each child on their own, with no comparison between siblings. The last seven days."],
    wkReads: ["قراءات وفصول", "readings and chapters"], wkAns: ["إجابات", "answers"], wkRight: ["صحيحة", "right"], wkTasks: ["مهام أكّدتموها", "tasks you confirmed"], wkCircle: ["حلقة العائلة", "family circle"],
    wkMoved: ["أكثر ما عملتم عليه: {f} ({s})", "Worked on most: {f} ({s})"],
    wkFocus: ["اقتراح للأسبوع القادم", "A focus for next week"], wkFocusWhy: ["من {s}", "from {s}"],
    wkQuiet: ["لم يُسجَّل شيء هذا الأسبوع بعد. قصة واحدة قبل النوم تكفي لتبدأوا.", "Nothing recorded this week yet. One story at bedtime is enough to get going."], bookProgP: ["قرأت {a} من {b} صفحات", "{a} of {b} pages read"], yourAge: ["عمرك", "your age"], bookPg: ["{c} صفحات", "{c} pages"], pgOf: ["الصفحة {a} من {b}", "Page {a} of {b}"],
    pgQ: ["سؤال عن الصفحة", "A question about this page"], pgNext: ["الصفحة التالية", "Next page"], chQ1: ["سؤال عن الفصل", "A question on this chapter"],
    abT: ["عن منصة تزكية", "About the Tazkiya platform"], abShort: ["للوالدين: الإطار والمبادئ", "For parents: the frame and the principles"],
    abSub: ["صفحة قصيرة للوالدين: ما منصة تزكية، ومن أين جاءت فكرة اليد، وكيف تُقرأ.", "A short page for parents: what the Tazkiya platform is, where the hand comes from, and how to read it."],
    abFrameT: ["الإطار: آية فاطر", "The frame: the verse of Fatir"],
    abFrame1: ["في هذه الآية ثلاثة أقسام: ظالم لنفسه، ومقتصد، وسابق بالخيرات بإذن الله. واليد ترسم هذا الطريق: الأصابع الثلاثة الأولى سلوكيات يظلم بها المرء نفسه (الغفلة، والأخذ بلا شبع، والاندفاع)، والإصبع الرابع هو الإنسان المقتصد، والإبهام هو السبق إلى الخير.", "The verse names three groups: those who wrong themselves, the moderate, and those who race ahead in good deeds by Allah's permission. The hand draws this path: the first three fingers are behaviours by which a person wrongs themselves (heedlessness, taking without end, rushing), the fourth finger is the moderate human, and the thumb is racing ahead in good."],
    abFrame2: ["على كل عُقلة من الإصبع سمة. ولكل سمة سيئة علاجها، ثم ما تصير إليه حين تتحول إلى خير. والصعود خطوة بعد خطوة، بسلوك يراه الطفل ويستطيع فعله اليوم.", "Each joint of a finger holds a trait. Each bad trait has its cure, and then what it becomes once it turns to good. The climb is step by step, through behaviour the child can see and do today."],
    abSummitT: ["النور فوق اليد", "The light above the hand"],
    abSummit: ["النور هو نور الهداية التي أتى بها الأنبياء عليهم السلام، وبنورهم ورسالاتهم يُهتدى. وتحته السابق بالخيرات: سلوك المبادرة بالخير، وهو بداية الترقي، ودرجات كثيرة يتفاوت الناس فيها تفاوتًا كبيرًا.", "The light is the light of guidance the prophets, peace be upon them, brought; by their light and their messages we are guided. Below it is racing to good: the behaviour of taking the lead in good. It is where the ascent begins, with many degrees in which people differ greatly."],
    abRuleT: ["المبدأ الهادي", "The guiding principle"],
    abRule: ["«الروح هي الكلمة هي الهداية، وبقدر ما تتبعها تصعد»", "“The spirit is the word is the guidance, and the more you follow it, the higher you climb.”"],
    abRule2: ["قد يجمع الطفل نقاطًا كثيرة، ويبقى حين يغضب كما كان. ما نفرح به حقًّا أن نراه يسكت قبل أن يرد، أو يعطي أخاه من غير أن يُطلب منه. والنقاط والأختام تذكّره بما فعل.", "A child can pile up points and still flare up just as before. What truly gladdens us is seeing them go quiet before answering back, or share with a brother or sister unasked. The points and stamps are there to remind them of what they did."],
    abMixT: ["أيام الغياب", "Days away"],
    abMix: ["إن مرض الطفل أسبوعًا أو سافرتم، وجد يده كما تركها. تضيء المفاصل بما يفعله هو: قصة قرأها، أو سؤال أجاب عنه، أو مهمة أنجزها.", "If your child is ill for a week, or you travel, the hand is waiting just as they left it. Joints light up with what they do: a story read, a question answered or a task finished."],
    libContinue: ["متابعة القراءة", "Continue reading"], libQuery: ["بحث في القصص والكتب", "Search stories and books"],
    libResults: ["النتائج", "Results"], libNone: ["لم نجد نتيجة. جرّب كلمة أخرى.", "No matches. Try another word."],
    libBook: ["كتاب", "Book"], libStory: ["قراءة قصيرة", "Short read"], libStories: ["القراءات القصيرة فقط", "Short reads only"],
    openShort: ["المرحلة", "Stage"], libT: ["المكتبة", "Library"], libSub: ["لكل إصبع كتب قصيرة، مرتبة حسب العمر. بعد كل فصل سؤال أو سؤالان.", "Short books for each finger, arranged by age. One or two questions after each chapter."],
    libEmpty: ["الكتب في الطريق.", "The books are on their way."], bookCh: ["{c} فصول", "{c} chapters"], bookProg: ["قرأت {a} من {b} فصول", "{a} of {b} chapters read"],
    bookStart: ["ابدأ القراءة", "Start reading"], bookCont: ["تابع القراءة", "Continue reading"], bookAgain: ["اقرأ من جديد", "Read again"], bookQ: ["{a}/{b} صحيحة", "{a}/{b} right"],
    chOf: ["الفصل {a} من {b}", "Chapter {a} of {b}"], chQ: ["أسئلة عن الفصل", "Questions on this chapter"], chNext: ["الفصل التالي", "Next chapter"], chLocked: ["يُفتح بعد قراءة الفصل الذي قبله", "Opens after the chapter before it is read"], pgLocked: ["تُفتح بعد قراءة الصفحة التي قبلها", "Opens after the page before it is read"], chGate: ["هذا الفصل يُفتح بعد أن تقرأ الفصل {n}. القصة تُقرأ من أولها بالترتيب.", "This chapter opens once you have read chapter {n}. A story is read from its beginning, in order."], pgGate: ["هذه الصفحة تُفتح بعد أن تقرأ الصفحة {n}. القصة تُقرأ من أولها بالترتيب.", "This page opens once you have read page {n}. A story is read from its beginning, in order."], chGo: ["إلى الفصل {n}", "Go to chapter {n}"], pgGo: ["إلى الصفحة {n}", "Go to page {n}"], chDone: ["عودة إلى الكتاب", "Back to the book"], parentGT: ["في وضع الوالدين، خاطبني بصيغة:", "In parent mode, address me as:"], father: ["أب", "Father"], mother: ["أم", "Mother"],
    parentGNote: ["تُستعمل لمراجعة المساء حين يقرؤها الوالد. بلا اختيار: صيغة المذكر.", "Used for the evening review when a parent reads it (affects Arabic wording)."], revAdults: ["للكبار والوالدين", "for teens 15+ and parents"], more: ["المزيد: خطوة الصعود والسؤال", "More: the step up and the question"], moreS: ["الخطوة والسؤال", "Step and question"], less: ["عودة إلى اليد", "Back to the hand"], srcT: ["المصادر", "Sources"], srcSub: ["كل آية وحديث في التطبيق بمرجعه، ومعه القصة التي ورد فيها.", "Every verse and hadith in the app with its reference, and the story it appears in."],
    srcQuran: ["آية ومرجع قرآني", "Quran references"], srcHadith: ["حديث", "hadith"],
    srcLink: ["المصادر", "Sources"], posterT: ["اليد في البيت", "The hand at home"], posterSub: ["لوحة للثلاجة: لكل إصبع علامتان وخطوة صعود.", "A poster for the fridge: two signs and one step up for each finger."],
    posterPhrase: ["جملة البيت: «هذه من سمات الإصبع...»، تقال عن الفعل الذي رأيته للتو.", "The family phrase: \u201cThat's a ...-finger trait\u201d, said about the thing you just saw happen."], posterLink: ["لوحة البيت للطباعة", "Printable home poster"], degree: ["السمة", "Trait"], rolesSec: ["قدوات: النبي صلى الله عليه وآله وسلم وآل البيت عليهم السلام والصحابة", "Role models: the Prophet (peace and blessings be upon him and his family), his family (peace be upon them) and the Companions"],
    tagSummit: ["النبي صلى الله عليه وآله وسلم", "The Prophet (peace and blessings be upon him and his family)"], tagComp: ["آل البيت والصحابة", "Family and Companions"],
    dgLooks: ["كيف تبدو", "What it looks like"], dgStory: ["القصة", "The story"], dgStep: ["خطوة الصعود", "The step up"], dgQ: ["سؤال واحد", "One question"],
    dgDoor: ["افتح {f}", "Open the {f}"], dgBack: ["إلى صفحة المرحلة", "To the stage page"], summitSec: ["القمة التي نقتدي بها", "The summit we follow"], summitSecSub: ["هدي النبي صلى الله عليه وآله وسلم قمة يُهتدى بها، ومعه آل بيته عليهم السلام وأصحابه أمثلة حيّة في هذا الباب.", "The Prophet (peace and blessings be upon him and his family) and his guidance are a summit that guides the way; his family (peace be upon them) and Companions are living examples on this theme."], famT: ["العائلة", "Family"], famPh: ["حتى أربعة ملفات على هذا الجهاز، ولكل ملف طبعته وسجلّه", "Up to four profiles on this device, each with its own edition and record"],
    famAdd: ["إضافة ملف", "Add profile"], famDel: ["حذف هذا الملف", "Delete this profile"], famDelQ: ["حذف ملف {n} وكل تقدّمه من هذا الجهاز؟", "Delete {n}'s profile and all its progress from this device?"],
    famGlance: ["العائلة في لمحة", "The family at a glance"], famOpen: ["افتح", "Open"], badgesT: ["أختام الطريق", "Stamps on the way"], badgesSub: ["يُطبع ختم كلما فعلت شيئًا بنفسك، مثل أول مهمة، أو أول مرة رآك أحد أهلك تفعل خيرًا. وتحت كل ختم ما فعلته ومتى.", "A stamp is inked each time you do something yourself, like a first task, or the first time someone in your family saw you do good. Under each stamp: what you did, and when."],
    circleDone: ["قمنا بها هذا الأسبوع", "We did it this week"], circleDid: ["تمّت حلقة هذا الأسبوع", "This week's circle is done"], climbDeg: ["صعدتَ في {f}", "You climbed on the {f}"], climbStep: ["خطوة إلى أعلى، نحو {s}", "A step up, toward {s}"], ageT: ["الفئة العمرية (اختياري)", "Age band (optional)"], ageNote: ["تُقدَّم القراءات المناسبة لها أولًا.", "Readings for this age come first."],
    circleT: ["حلقة العائلة", "Family circle"], circleWeek: ["الأسبوع {w} من {n} · عشر دقائق", "Week {w} of {n} · ten minutes"], circleUses: ["القراءة", "Reading"],
    revT: ["مراجعة المساء", "Evening review"], revSub: ["دقائق هادئة قبل النوم. لا يُحفظ شيء هنا، ولا يغيّر شيئًا في اليد.", "A few quiet minutes before sleep. Nothing you think here is saved, and it changes nothing on the hand."],
    revLink: ["مراجعة المساء", "Evening review"], revDone: ["انتهيت", "Done"], revThanks: ["تقبّل الله منّا. ليلة هادئة.", "May Allah accept it from us. Sleep well."],
    revDoneToday: ["تمّت مراجعة الليلة.", "You reviewed today."],
    showSign: ["أشِر إلى الإصبع", "Show the sign"],
    signTitle: ["هذه من سمات {f}", "This is a trait of {f}"],
    signLead: ["أشِر إلى إصبع طفلك، ثم اقرآ معًا:", "Point at your child's finger, then read together:"],
    signLeadTeen: ["انظر إلى إصبعك، واقرأ:", "Look at your own finger, and read:"], // the teen reads this page alone (24 Nov 2026)
    climbHint: ["والصعود منها:", "And the way up:"],
    signOf: ["سمة {a} من {b}", "Sign {a} of {b}"],
    introT: ["يدك سلّم", "Your hand is a ladder"],
    intro1: ["كل إصبع مرحلة: من الخنصر في الأسفل إلى الإبهام في الأعلى، والنور بعده.", "Each finger is a stage: from the little finger at the bottom to the thumb at the top, with the light beyond."],
    intro2: ["كلنا فينا شيء من كل إصبع، وكل واحد منا يستطيع أن يصعد.", "Each of us has a little of every finger, and every one of us can climb."],
    intro3: ["تصعد بالقراءة والاختبار والمهام.", "You climb by reading, quizzes and tasks."],
    start: ["لنبدأ", "Let's start"],
    notFound: ["لم نجد هذه الصفحة.", "Page not found."], home: ["إلى اليد", "Back to the hand"],
    // profiles, the edition link, install, share, updates, storage (security and install pass, 22 Nov 2026)
    agT: ["الفئة العمرية", "Age group"], agChild: ["أطفال", "Kids"], agTeen: ["مراهقون", "Teens"], agAdult: ["كبار", "Adults"],
    agChildD: ["من 4 إلى 12 سنة: قصص وأمثلة من يوم الطفل في البيت والمدرسة", "Ages 4 to 12: stories and examples from a child's day at home and school"],
    agTeenD: ["من 13 إلى 17 سنة: المحتوى نفسه، والكتب الأنسب لهذا العمر في أول المكتبة", "Ages 13 to 17: the same path, with the books best suited to this age first in the library"],
    agAdultD: ["18 سنة فما فوق: أمثلة من العمل والبيت والعبادة", "18 and over: examples from work, home and worship"],
    agNote: ["اختر الفئة، فيتغير المحتوى لهذا الملف ويبقى سجلّه محفوظًا.", "Pick a group: the content changes for this profile, and its record stays saved."],
    agSwitched: ["صار المحتوى لفئة «{e}»", "The content is now for {e}"], agBand: ["عمر الطفل", "Child's age"], famOpen: ["ملفات العائلة", "Family profiles"],
    fxT: ["الصوت والاهتزاز", "Sound and vibration"], fxSnd: ["أصوات خفيفة عند اللمس", "Soft sounds on touch"], fxAmb: ["خلفية هادئة", "Calm background"],
    fxOff: ["بلا", "None"], fxWind: ["نسيم", "Breeze"], fxStream: ["جدول ماء", "Stream"], fxRain: ["مطر خفيف", "Light rain"],
    fxHap: ["اهتزاز خفيف عند التنقل", "Light vibration as you move"], fxVol: ["مستوى الصوت", "Volume"], fxOn: ["تشغيل", "On"], fxOffL: ["إيقاف", "Off"],
    fxNote: ["الأصوات قطرات ماء وأنفاس هادئة، والخلفية من أصوات الطبيعة، وكلها تعمل دون إنترنت.", "The sounds are water drops and soft breaths, the background is made of nature sounds, and all of it works offline."],
    profLine: ["الملف: {p}", "Profile: {p}"], profOf: ["ملف «{n}»", "{n}'s profile"], profAdultOf: ["ملف الكبار", "the adult profile"], profChange: ["تغيير", "Change"], adultDef: ["ملف الكبار", "Adult profile"],
    helloA: ["أهلًا بك", "Welcome"], welcomeBackA: ["أهلًا بعودتك", "Welcome back"], namePhA: ["الاسم (اختياري)", "Name (optional)"],
    linkAdultT: ["رابط طبعة الكبار", "The adults' edition link"], linkKidsT: ["رابط طبعة الصغار", "The children's edition link"],
    linkAdultB: ["هذا الجهاز يفتح {p} بطبعة الصغار. لكل ملف سجلّه، فيمكن إنشاء ملف للكبار بجانبه دون أن يتغير {p}.", "This device opens {p} in the children's edition. Each profile keeps its own record, so an adult profile can be added beside it and {p} stays as it is."],
    linkKidsB: ["هذا الجهاز يفتح {p} بطبعة الكبار. لكل ملف سجلّه، فيمكن إنشاء ملف للصغار بجانبه دون أن يتغير {p}.", "This device opens {p} in the adults' edition. Each profile keeps its own record, so a children's profile can be added beside it and {p} stays as it is."],
    linkNewA: ["إنشاء ملف للكبار", "Create an adult profile"], linkNewK: ["إنشاء ملف للصغار", "Create a children's profile"],
    linkConvA: ["استعمال {p} للكبار (لا تقدّم فيه بعد)", "Use {p} for adults (it has no progress yet)"], linkConvK: ["استعمال {p} للصغار (لا تقدّم فيه بعد)", "Use {p} for children (it has no progress yet)"],
    linkStay: ["المتابعة في {p}", "Continue in {p}"], linkFull: ["على هذا الجهاز أربعة ملفات، وهي الحد. احذف ملفًا من الإعدادات، ثم افتح الرابط من جديد.", "This device already has four profiles, the limit. Delete one in Settings, then open the link again."],
    linkOpenSet: ["فتح الإعدادات", "Open Settings"], linkSwitched: ["فُتح {p}", "Opened {p}"],
    addT: ["ملف جديد", "New profile"], addB: ["لمن هذا الملف؟ لكل ملف طبعته وسجلّه.", "Who is this profile for? Each profile has its own edition and record."],
    shareT: ["مشاركة تزكية", "Share Tazkiya"], shareBtn: ["مشاركة", "Share"], shareSub: ["رابطان: واحد للصغار وآخر للكبار. التطبيق يعمل في المتصفح ويُثبَّت على الهاتف والحاسوب.", "Two links, one for children and one for adults. The app runs in the browser and installs on phones and computers."],
    shareKids: ["رابط طبعة الصغار", "Children's edition link"], shareAdult: ["رابط طبعة الكبار", "Adults' edition link"], shareCopy: ["نسخ الرابط", "Copy link"], shareSend: ["مشاركة الرابط", "Share the link"],
    shareCopied: ["نُسخ الرابط", "Link copied"], shareText: ["تزكية: منصة عون شخصي في الأخلاق والقيم للأطفال وأهلهم، يرتقون فيها على أصابع اليد بالقصة والمهمة اليومية، بالعربية والإنجليزية.", "Tazkiya: a platform of personal help in character and values for children and their families, rising finger by finger through stories and daily tasks, in Arabic and English."],
    shareTextA: ["تزكية للكبار: منصة عون شخصي في الأخلاق والقيم، بالتعلّم والعمل اليومي والتدريب، من الغفلة إلى السبق بالخيرات.", "Tazkiya for adults: a platform of personal help in character and values, through learning, daily practice and training, from heedlessness to racing ahead in good."],
    instT: ["ثبّت تزكية على شاشتك", "Install Tazkiya on your screen"], instSub: ["يفتح من أيقونته كأي تطبيق، ويعمل دون اتصال.", "It opens from its icon like any app, and works offline."],
    instNow: ["تثبيت", "Install"], instHow: ["كيف أثبّته؟", "How do I install it?"], instLater: ["لاحقًا", "Later"],
    iosT: ["التثبيت على آيفون وآيباد", "Installing on iPhone and iPad"],
    ios1: ["اضغط زر المشاركة {i} في سفاري: أسفل الشاشة على آيفون، وأعلاها على آيباد.", "Tap the Share button {i} in Safari: at the bottom on iPhone, at the top on iPad."],
    ios2: ["مرّر القائمة واختر «إضافة إلى الشاشة الرئيسية». إن لم تجده فاضغط «عرض المزيد».", "Scroll the list and choose “Add to Home Screen”. If you cannot see it, tap “View More”."],
    ios3: ["اضغط «إضافة»، ثم افتح تزكية من أيقونتها.", "Tap “Add”, then open Tazkiya from its icon."],
    iosNote: ["على آيفون للتطبيق المثبّت تخزين منفصل عن سفاري. إن كان لك تقدّم في سفاري فاحفظ نسخة احتياطية هنا، ثم استعدها داخل التطبيق المثبّت.", "On iPhone the installed app keeps its storage apart from Safari. If you have progress in Safari, save a backup here, then restore it inside the installed app."],
    iosOther: ["إن لم يظهر الخيار في متصفح آخر، فافتح الرابط في سفاري.", "If another browser does not show the option, open the link in Safari."],
    deskHow: ["في كروم وإيدج على الحاسوب: أيقونة التثبيت في شريط العنوان، أو القائمة ثم «تثبيت تزكية». وعلى أندرويد: قائمة كروم ثم «تثبيت التطبيق».", "In Chrome or Edge on a computer: the install icon in the address bar, or the menu, then “Install Tazkiya”. On Android: the Chrome menu, then “Install app”."],
    instDone: ["تزكية مثبّت على هذا الجهاز.", "Tazkiya is installed on this device."],
    updT: ["نسخة جديدة من تزكية جاهزة", "A new version of Tazkiya is ready"], updNow: ["حدّث الآن", "Update now"],
    storeFull: ["ذاكرة المتصفح ممتلئة، فلم يُحفظ آخر تغيير. احفظ نسخة احتياطية الآن، ثم أفرغ مساحة على الجهاز.", "The browser's storage is full, so the last change was not saved. Save a backup now, then free some space on the device."],
    storeOff: ["المتصفح يمنع الحفظ على هذا الجهاز (ربما التصفح الخاص)، فالتقدّم يبقى حتى إغلاق الصفحة فقط.", "This browser blocks saving on this device (private browsing, perhaps), so progress lasts only until the page closes."],
    bkBig: ["الملف أكبر من أن يكون نسخة احتياطية من تزكية.", "This file is too large to be a Tazkiya backup."],
    bkProf: ["الملفات ({n})", "Profiles ({n})"], bkFail: ["تعذّر حفظ النسخة على هذا الجهاز، فبقيت بياناتك كما كانت.", "The backup could not be stored on this device, so your data stays as it was."],
    navMain: ["التنقل الرئيسي", "Main navigation"], navSteps: ["خطوات المرحلة", "Stage steps"],
    // the two doors of every stage (23 Nov 2026): the same words and colours wherever a stage appears
    doorLearn: ["افهم وتعلّم", "Understand and learn"], doorLearnSub: ["كيف تزكّي نفسك في هذه المرحلة", "Purifying yourself at this stage"],
    doorWork: ["إلى العمل", "To work"], doorWorkSub: ["أنجز مهام هذه المرحلة", "Do this stage's tasks"], navDoors: ["بابا المرحلة: افهم وتعلّم، وإلى العمل", "The stage's two doors: learn, and work"],
    startHere: ["ابدأ هنا", "Start here"], wReview: ["راجع نفسك اليوم", "Look at yourself today"],
    tasksSub: ["ابدأ بمهام اليوم، ثم ادخل مرحلة من بابيها.", "Start with today's tasks, then enter a stage through one of its two doors."],
    tStagesT: ["مراحلك", "Your stages"], tStagesSub: ["لكل مرحلة بابان: افهم وتعلّم، ثم إلى العمل.", "Each stage has two doors: understand and learn, then to work."],
    // one clear step (redesign direction 1, 26 Nov 2026): the home's next step, the finger's path and the page of everything else
    hgT: ["ماذا تعني يدك؟", "What your hand means"], hgFive: ["الأصابع الخمسة", "The five fingers"],
    mhLead: ["قال النبي صلى الله عليه وآله وسلم:", "The Prophet, peace and blessings be upon him and his family, said:"], mhEn: ["", "The Muslim is the one from whose tongue and hand the Muslims are safe."], mhRef: ["البخاري 10، ومسلم 41", "al-Bukhari 10, Muslim 41"],
    mhWhy: ["من هنا جاء اسم هذه الإصبع. يأمن الناس كلامك ويدك، ثم تؤدي ما عليك وترجع عن خطئك.", "This is where the finger gets its name. People are safe from what you say and do. Then you do what you owe, and turn back from your mistakes."], hgNow: ["نعمل عليه الآن", "Working on it now"],
    nxT: ["خطوتك التالية", "Your next step"],fWeek: ["إصبعك هذا الأسبوع:", "This week's finger:"],
    lpRead: ["قصة", "Story"], lpAsk: ["سؤال", "Question"], lpTask: ["مهمة", "Task"],
    nxGoRead: ["اقرأ القصة", "Read the story"], nxGoAsk: ["أجب عن السؤال", "Answer the question"], nxGoTask: ["اعرف مهمتك", "See your task"],
    nxAskOn: ["سؤال عن القصة", "A question on the story"], nxHomeTask: ["مهمة في البيت", "A task at home"],
    nxAllDone: ["قطعت طرق يدك كلها", "You have walked every path on your hand"], nxAllDoneSub: ["في المكتبة كتب بفصول لكل إصبع، وفي المهام تحديات الأيام السبعة.", "The library has chapter books for every finger, and the tasks hold the seven-day challenges."],
    nxToLib: ["إلى المكتبة", "To the library"],
    moreLink: ["الحضور والأختام وكل تقدّمي", "Presence, stamps and all my progress"], meAllT: ["كل تقدّمي", "All my progress"],
    pathH: ["طريقك في {f}", "Your path on the {f}"], pathSub: ["قصة، ثم سؤالها، ثم مهمة في البيت. ما قطعته عليه علامة، والمضيئة خطوتك الآن.", "A story, then its question, then a task at home. What you have done is ticked, and the glowing stop is where you are now."],
    pathDeg: ["الدرجة {d}", "Degree {d}"], pathAll: ["كل ما في هذه المرحلة", "Everything in this stage"],
    stDone: ["قطعتها", "done"], stNow: ["أنت هنا", "you are here"], stLater: ["لاحقًا", "later"],
    stTaskSub: ["مهمة في البيت", "Task at home"],
    bkSealH: ["ختمٌ على {f}", "A stamp on your {f}"], bkAskT: ["سؤال من القصة", "A question from the story"],
    bkListen: ["استمع إلى القصة", "Listen to the story"], bkListenQ: ["استمع إلى السؤال", "Listen to the question"], bkPause: ["أوقف", "Pause"],
    bkRetry: ["ارجع إلى القصة، ثم جرّب مرة أخرى.", "Look back at the story, then try again."], bkFromStart: ["اقرأها من أولها", "Read it from the start"],
    toAsk: ["إلى السؤال", "To the question"], tkT: ["مهمتك في البيت", "Your task at home"],
    tkNote: ["افعلها في يومك، ثم ارجع إليها واضغط «فعلتها».", "Do it during your day, then come back and tap “I did it”."],
    tkLater: ["سأفعلها اليوم", "I'll do it today"], toNext: ["إلى خطوتك التالية", "To your next step"],
    tSuggest: ["مقترحة لك الآن", "Suggested for you now"], todayAll: ["✓ أتممت مهام اليوم. تابع في المرحلة المقترحة لك.", "✓ Today's tasks are done. Carry on in the stage suggested for you."],
    docTag: ["عون شخصي في الأخلاق والقيم والتربية", "personal help in character, values and upbringing"], privacyL: ["الخصوصية", "Privacy"], trainingL: ["التدريب", "Training"], trainingK: ["تدريب للكبار", "Training for adults"], parentsL: ["صفحة الوالدين", "For parents"],
    // the platform as it presents itself (23 Nov 2026): personal help in character and values, through learning, practice and training
    platLine: ["منصة تزكية: عون شخصي في الأخلاق والقيم، للتربية والتعليم والتدريب والتطوير.", "The Tazkiya platform: personal help in character and values, for upbringing, learning, training and growth."],
    abPlatT: ["منصة تزكية", "The Tazkiya platform"],
    abPlat1: ["تزكية منصة عون شخصي في الأخلاق والقيم. تقرأ فيها قصة عن الصبر مثلًا، أو آية أو حديثًا فيه، ثم تجرّبه في يومك بمهمة صغيرة، فتضيء مفاصل يدك إصبعًا بعد إصبع.", "Tazkiya is a platform of personal help in character and values. You might read a story about patience, or a verse or hadith on it, then try it out in your day with a small task, and watch the joints of your hand light up, finger by finger."],
    abPlat2: ["وللكبار تدريب على المنهج، حضوريًّا أو عن بُعد: للوالدين والمعلّمين والمرشدين ومسؤولي الطفولة والمؤسسات، تقدّمه مؤسسة تمسك للبحوث والنشر والتدريب.", "For adults there is training in the method, in person or online: for parents, teachers, counsellors, early-childhood staff and institutions, offered by the Temessek Foundation for Research, Publishing and Training."],
    abPlat2A: ["ومن أراد أن يتعمّق في المنهج، أو يحمله إلى بيته ومدرسته ومؤسسته، فله تدريب حضوري أو عن بُعد تقدّمه مؤسسة تمسك للبحوث والنشر والتدريب، للوالدين والمعلّمين والمرشدين ومسؤولي الطفولة.", "To go deeper into the method, or to carry it into your home, school or institution, the Temessek Foundation for Research, Publishing and Training offers training in person or online, for parents, teachers, counsellors and early-childhood staff."]
  };

  /* ---------- state ---------- */
  const KEY = "akhlaq-app-v1", PKEY = KEY + ":profiles", PMAX = 4;
  // family mode: up to 4 demo profiles; profile p1 keeps the original key
  const keyOf = id => (id === "p1" ? KEY : KEY + ":" + id);
  /* stored data is checked field by field (on load and on restore): known keys only, the right types, bounded sizes.
     Anything else is dropped, so a hand-edited or foreign file can never put markup or odd values into the page. */
  const ID_RE = /^[\w.:#\/\-]{1,90}$/, DAY_RE = /^\d{4}-\d{2}-\d{2}$/, PID_RE = /^p[1-9]$/, STAGE_IDS = ["zombie", "pig", "monkey", "human", "sabiq"];
  const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
  const num = (v, a, b) => { const n = Number(v); return typeof v !== "boolean" && v !== null && v !== "" && Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : undefined; };
  const ts = v => num(v, 0, 4102444800000); // a timestamp up to 2100
  const txt = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f<>{}]/g, "").trim().slice(0, n) : "");
  const oneOf = (v, list, d) => (list.includes(v) ? v : d);
  function cmap(m, val, max, keyRe) { const o = {}; if (!isObj(m)) return o; let k = 0; const keys = Object.keys(m); if (keyRe === DAY_RE) keys.sort().reverse(); /* keep the newest days */ for (const key of keys) { if (k >= max) break; if (!(keyRe || ID_RE).test(key) || BADKEY.has(key)) continue; const v = val(m[key]); if (v !== undefined) { o[key] = v; k++; } } return o; }
  const bool = v => (typeof v === "boolean" ? v : undefined);
  const BADKEY = new Set(["__proto__", "constructor", "prototype"]); // never copied from a backup into a plain object
  const AV_ALL = ["g", "cat", "lion", "owl", "rabbit", "falcon", "turtle", "boy", "girl", "man", "woman"]; // a profile's chosen picture ("g": the account holder's Google picture)
  const TW_MAX = 1500, TW_LEN = 200, TWID_RE = /^[a-z0-9-]{1,24}$/, NOTE_MAX = 1000, NOTE_LEN = 8000;
  // the free writing keeps its line breaks: other control characters and markup signs go, long runs of empty lines shrink
  const noteTx = v => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f<>{}]/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{4,}/g, "\n\n\n").trim().slice(0, NOTE_LEN) : "");
  // Keep legacy fields intact on their original device without handing them to the UI or family sync.
  const legacyKeys = ["notes","good","bad","bless","chal","khabia","twV","twDraft","twIntro","aiSeen","aiOn","aiConsent","journal","draft","quotes","summary"];
  function publicProfile(o) {
    const out={...o};
    for(const k of legacyKeys)delete out[k];
    return out;
  }
  function profileRaw(id,state) {
    const prev=JSON.parse(localStorage.getItem(keyOf(id))||"{}"),out=publicProfile(state);
    for(const k of legacyKeys)if(Object.hasOwn(prev||{},k))out[k]=prev[k];
    return JSON.stringify(out);
  }
  /* What was written in the first journal (until 24 Dec 2026) stays inside its profile's stored record, out of S and out of
     sync. These read it, clean it as stored data, and join it with a restored copy: nothing written is dropped or replaced. */
  const OLD_KEYS = ["notes", "bless", "chal", "khabia"], OLD_MAX = 5000;
  function cleanOld(o) {
    if (!isObj(o)) return null;
    const w = { twV: 2 }, seen = {}, first = o.twV !== 2; // before version 2 the lines were in two lists, good and bad
    const line = (x, long, bare) => { if (!isObj(x)) return null; const t0 = ts(x.t), tx = long ? noteTx(x.tx) : txt(x.tx, TW_LEN); if (!t0 || (!tx && !bare)) return null;
      const e = { id: typeof x.id === "string" && TWID_RE.test(x.id) ? x.id : Math.round(t0).toString(36), t: t0 }, u0 = ts(x.u); if (tx) e.tx = tx; if (u0 && u0 > t0) e.u = u0;
      if (!long) { if (STAGE_IDS.includes(x.f)) e.f = x.f; if (["hand", "ai", "deed", "eve", "over"].includes(x.src)) e.src = x.src; }
      else if (typeof x.d === "string" && DAY_RE.test(x.d)) e.d = x.d;
      return e; };
    const put = (k, e) => { if (!e || w[k].length >= OLD_MAX) return; const id0 = e.id.slice(0, 18); for (let n = 2; seen[k].has(e.id); n++) e.id = id0 + "-" + n; seen[k].add(e.id); w[k].push(e); };
    const arr = k => (Array.isArray(o[k]) ? o[k] : []);
    OLD_KEYS.forEach(k => { w[k] = []; seen[k] = new Set(); arr(k).forEach(x => { const e = line(x, k === "notes", k === "khabia"); if (e && k === "chal" && x.done === true) e.done = true; put(k, e); }); });
    if (first) {
      arr("good").forEach(x => { const kh = isObj(x) && x.k === "kh", e = line(x, false, kh); if (e && !kh) e.src = x.k === "ni" ? "eve" : "deed"; put(kh ? "khabia" : "bless", e); });
      arr("bad").forEach(x => { const e = line(x, false); if (e && x.fx === true) e.done = true; put("chal", e); });
    }
    const dr = noteTx(o.twDraft); if (dr) w.twDraft = dr;
    return oldN(w) ? w : null;
  }
  const oldN = w => (w ? OLD_KEYS.reduce((n, k) => n + w[k].length, 0) + (w.twDraft ? 1 : 0) : 0);
  function oldOf(id) { try { return cleanOld(JSON.parse(localStorage.getItem(keyOf(id)) || "null")); } catch (e) { return null; } }
  // a restored copy joins what the device already holds: the same line comes once, and a differing line keeps its own place
  function joinOld(raw, add) {
    if (!add) return raw;
    const o = JSON.parse(raw), w = cleanOld(o) || { twV: 2, notes: [], bless: [], chal: [], khabia: [] };
    OLD_KEYS.forEach(k => { const has = new Set(w[k].map(e => e.t + "|" + (e.tx || ""))); w[k] = w[k].concat(add[k].filter(e => !has.has(e.t + "|" + (e.tx || "")))); });
    if (add.twDraft && !w.twDraft) w.twDraft = add.twDraft;
    else if (add.twDraft && add.twDraft !== w.twDraft && !w.notes.some(e => e.tx === add.twDraft)) w.notes.push({ id: "draft", t: Date.now(), tx: add.twDraft });
    delete o.good; delete o.bad;
    return JSON.stringify(Object.assign(o, cleanOld(w)));
  }
  function cleanState(o) {
    if(isObj(o))o=publicProfile(o);
    if (!isObj(o) || !isObj(o.mix)) return null;
    const mix = {}; let sum = 0;
    for (const k of STAGE_IDS) { const n = num(o.mix[k], 0, 100); mix[k] = n === undefined ? 0 : Math.round(n); sum += mix[k]; }
    const s = { v: 1, mix: sum > 0 && sum <= 500 ? mix : null };
    if(typeof o.reviewDay==="string" && /^\d{4}-\d{2}-\d{2}$/.test(o.reviewDay))s.reviewDay=o.reviewDay;
    s.lang = oneOf(o.lang, ["ar", "en"], "ar"); s.fs = Math.round(num(o.fs, 15, 32) || 19);
    if (ts(o.resetAt)) s.resetAt = ts(o.resetAt);
    for (const k of ["questionStage", "taskStage"]) if (isObj(o[k])) s[k] = cmap(o[k], v => oneOf(v, STAGE_IDS), 3000);
    s.answered = cmap(o.answered, bool, 3000); s.ansT = cmap(o.ansT, ts, 3000);
    s.read = cmap(o.read, v => (v === true ? true : ts(v)), 3000); s.readSecs = cmap(o.readSecs, v => num(v, 0, 864000), 3000);
    s.tasks = cmap(o.tasks, v => (typeof v === "string" && /^[a-z]{1,12}$/.test(v) ? v : undefined), 3000); s.taskT = cmap(o.taskT, ts, 3000);
    s.tr = cmap(o.tr, v => (Array.isArray(v) ? v.filter(d => typeof d === "string" && DAY_RE.test(d)).slice(-400) : undefined), 500);
    s.trPts = cmap(o.trPts, v => num(v, 0, 1000), 500);
    s.bookRead = cmap(o.bookRead, v => (v === true ? true : ts(v)), 3000);
    const perDay = val => m => cmap(m, val, 200);
    s.seen = cmap(o.seen, perDay(bool), 800, DAY_RE);
    s.sc = cmap(o.sc, perDay(v => (typeof v === "string" && /^[a-z]{1,16}$/.test(v) ? v : undefined)), 800, DAY_RE);
    s.self = cmap(o.self, v => oneOf(v, STAGE_IDS, undefined), 800, DAY_RE);
    s.myDone = cmap(o.myDone, perDay(bool), 120, DAY_RE);
    s.rev = cmap(o.rev, bool, 800, DAY_RE);
    s.circles = cmap(o.circles, v => (typeof v === "string" && DAY_RE.test(v) ? v : undefined), 200);
    s.my = (Array.isArray(o.my) ? o.my : []).filter(x => isObj(x) && typeof x.id === "string" && ID_RE.test(x.id) && txt(x.tx, 60)).slice(0, 20)
      .map(x => ({ id: x.id, tx: txt(x.tx, 60), s: oneOf(x.s, STAGE_IDS, "") }));
    const evt = x => { if (!isObj(x)) return null; const e = { t: ts(x.t) || 0 };
      if (typeof x.k === "string" && /^[a-z]{1,8}$/.test(x.k)) e.k = x.k;
      ["s", "a", "b", "self"].forEach(k => { if (STAGE_IDS.includes(x[k])) e[k] = x[k]; });
      if (typeof x.ok === "boolean") e.ok = x.ok; if (num(x.n, 0, 100) !== undefined) e.n = num(x.n, 0, 100);
      if (x.why != null) e.why = txt(x.why, 40); return e; };
    s.hist = (Array.isArray(o.hist) ? o.hist : []).slice(0, 30).map(evt).filter(Boolean);
    s.ev = (Array.isArray(o.ev) ? o.ev : []).slice(-500).map(evt).filter(Boolean);
    s.parent = false;
    s.last = typeof o.last === "string" && DAY_RE.test(o.last) ? o.last : undefined;
    s.start = typeof o.start === "string" && DAY_RE.test(o.start) ? o.start : undefined;
    s.revealDay = typeof o.revealDay === "string" && DAY_RE.test(o.revealDay) ? o.revealDay : undefined;
    s.name = txt(o.name, 20); s.gender = oneOf(o.gender, ["m", "f"], ""); s.age = oneOf(o.age, ["4-8", "9-14", "15+"], "");
    s.av = oneOf(o.av, AV_ALL, undefined);
    s.edition = oneOf(o.edition, ["kids", "adult"], ""); s.parentG = oneOf(o.parentG, ["m", "f"], "");
    s.map = oneOf(o.map, ["one", "two", "right"], undefined);
    if (typeof o.intro === "boolean") s.intro = o.intro; if (typeof o.tour === "boolean") s.tour = o.tour; if (typeof o.routeTour === "boolean") s.routeTour = o.routeTour; if (typeof o.guide === "boolean") s.guide = o.guide;
    s.chs = cmap(o.chs, v => (isObj(v) && num(v.c, 0, 3) !== undefined ? Object.assign({ c: Math.round(num(v.c, 0, 3)) }, ts(v.t) ? { t: ts(v.t) } : {}) : undefined), 300);
    s.eve = cmap(o.eve, v => { if (!isObj(v)) return undefined;
      const e = Object.assign({}, STAGE_IDS.includes(v.f) ? { f: v.f } : {}, txt(v.g, 120) ? { g: txt(v.g, 120) } : {}, txt(v.m, 120) ? { m: txt(v.m, 120) } : {}, txt(v.w, 120) ? { w: txt(v.w, 120) } : {},
        v.told === true ? { told: true } : {}, ["y", "n"].includes(v.p) ? { p: v.p } : {});
      return Object.keys(e).length || ts(v.t) ? Object.assign(e, ts(v.t) ? { t: ts(v.t) } : {}) : undefined; }, 800, DAY_RE);
    s.plan = isObj(o.plan) && typeof o.plan.d === "string" && DAY_RE.test(o.plan.d) && typeof o.plan.t === "string" && ID_RE.test(o.plan.t) && ["school", "meal", "bed", ""].includes(o.plan.w || "")
      ? Object.assign({ d: o.plan.d, t: o.plan.t, w: o.plan.w || "" }, txt(o.plan.i, 120) ? { i: txt(o.plan.i, 120) } : {}) : undefined;
    s.recall = isObj(o.recall) && typeof o.recall.d === "string" && DAY_RE.test(o.recall.d) && typeof o.recall.q === "string" && ID_RE.test(o.recall.q) && Number.isInteger(o.recall.p) && o.recall.p >= 0 && o.recall.p < 9
      ? { d: o.recall.d, q: o.recall.q, p: o.recall.p } : undefined;
    s.obs = cmap(o.obs, m => cmap(m, r => { if (!isObj(r) || !STAGE_IDS.includes(r.f)) return undefined; const x = { f: r.f };
      ["d0", "d1", "d2"].forEach(k => { if (["more", "same", "less"].includes(r[k])) x[k] = r[k]; }); return x; }, 36, /^\d{4}-\d{2}$/), 4, PID_RE);
    // Do not migrate any legacy notebook into the shared profile.
    s.notes=[]; s.bless=[]; s.chal=[]; s.khabia=[];
    if (num(o.burnY, 1300, 1800) !== undefined) s.burnY = Math.round(num(o.burnY, 1300, 1800));
    Object.keys(s).forEach(k => { if (s[k] === undefined || s[k] === null) delete s[k]; });
    return s;
  }
  function cleanProfiles(p) {
    if (!isObj(p) || !Array.isArray(p.list)) return null;
    const list = [...new Set(p.list.filter(id => typeof id === "string" && PID_RE.test(id)))].slice(0, PMAX);
    if (!list.length) return null;
    if (!list.includes("p1")) list.unshift("p1"), list.splice(PMAX);
    return { active: list.includes(p.active) ? p.active : list[0], list };
  }
  function loadProfiles() { try { const p = cleanProfiles(JSON.parse(localStorage.getItem(PKEY) || "null")); if (p) return p; } catch (e) {} return { active: "p1", list: ["p1"] }; }
  function saveProfiles() { try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch (e) { storeFail(e); } }
  // a failed write (storage full, or blocked as in some private modes) is said once, plainly; the data stays in memory meanwhile
  let storeWarned = false;
  function storeFail(e) {
    if (storeWarned) return; storeWarned = true;
    const full = e && (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED" || e.code === 22 || e.code === 1014);
    setTimeout(() => { try { toast(u(full ? "storeFull" : "storeOff"), 7000); } catch (x) {} }, 300);
  }
  let P = loadProfiles(); if (!P.list.includes(P.active)) P.active = P.list[0];
  const MEM = {}; // in-memory fallback when storage is blocked
  const ymd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const today = () => ymd(new Date());
  function fresh() {
    return { v: 1, lang: "ar", fs: 19, mix: { zombie: 5, pig: 20, monkey: 30, human: 35, sabiq: 10 },
      answered: {}, ansT: {}, read: {}, readSecs: {}, tasks: {}, taskT: {}, tr: {}, trPts: {}, seen: {}, self: {}, hist: [], parent: false, last: today(), start: today(), name: "", gender: "", age: "", edition: "", notes: [], bless: [], chal: [], khabia: [], twV: 2 };
  }
  function load() {
    return loadOf(P.active);
  }
  function loadOf(id) {
    let raw = null;
    try { raw = localStorage.getItem(keyOf(id)); const s = cleanState(JSON.parse(raw || "null")); if (s) return Object.assign(fresh(), s); } catch (e) {}
    // saved data that cannot be read is about to be replaced: keep one copy of it beside, for a later repair (audit, 1 Dec 2026)
    try { const k = keyOf(id) + ":unreadable"; if (raw && raw.length < 3e6 && !localStorage.getItem(k)) localStorage.setItem(k, raw); } catch (e) {}
    if (MEM[id]) return Object.assign(fresh(), MEM[id]);
    return fresh();
  }
  function save() { MEM[P.active] = JSON.parse(JSON.stringify(publicProfile(S))); try { localStorage.setItem(keyOf(P.active), profileRaw(P.active,S)); } catch (e) { storeFail(e); } askPersist(); syncSoon(); }
  // ask the browser to keep this site's storage (installed apps usually get it silently)
  let PERSIST = false, persistAsked = false;
  try { if (navigator.storage && navigator.storage.persisted) navigator.storage.persisted().then(v => { PERSIST = !!v; }); } catch (e) {}
  let userActed = false; document.addEventListener("click", () => { userActed = true; }, { once: true, capture: true });
  function askPersist() {
    if (persistAsked || PERSIST || !userActed) return; persistAsked = true;
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().then(v => { PERSIST = !!v; }); } catch (e) {}
  }
  const BKKEY = "tazkiya-backup-at";
  const fmtDate = ts => { try { return new Date(ts).toLocaleDateString(L() === "ar" ? "ar-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return ymd(new Date(ts)); } };
  const fmtShort = ts => { try { return new Date(ts).toLocaleDateString(L() === "ar" ? "ar-u-nu-latn" : "en-GB", { day: "numeric", month: "short" }); } catch (e) { return ymd(new Date(ts)); } };
  const DEFNAMES = [["نور", "Nour"], ["سلمى", "Salma"], ["آدم", "Adam"], ["ليلى", "Layla"]];
  const defName = id => DEFNAMES[Math.max(0, P.list.indexOf(id)) % 4][S && S.lang === "en" ? 1 : 0];
  const nameOf = (id, st) => ((st && st.name) || "").trim() || (st && st.edition === "adult" ? U.adultDef[S && S.lang === "en" ? 1 : 0] : defName(id));
  // "Salma's profile" / "the adult profile": how a profile is named inside a sentence
  const profPhrase = (id, st) => (st && st.edition === "adult" && !(st.name || "").trim() ? fmt(U.profAdultOf, {}) : fmt(U.profOf, { n: nameOf(id, st) }));
  function switchProfile(id, after) {
    if (!P.list.includes(id) || id === P.active) return;
    save(); const par = S.parent, lang = S.lang; P.active = id; saveProfiles();
    S = loadOf(id); S.parent = par; S.lang = lang; RS = null; WDRAFT = null; QZ = null; homeSel = null; homeDeg = -1; TWD = null; TWE = null; TWX = null; TW_LAST = ""; OLD_ALL = false; aiStopRequests(); clearTimeout(BURN_T); BURN = null; save();
    applyEdition(() => { render(true); if (after) after(); else if (sheetState && sheetState.kind === "settings") settingsSheet(); setTimeout(sawCheck, 450); });
  }
  let S = load();

  const params = new URLSearchParams(location.search);
  const CANON = "https://tazkiya.family/"; // the public address (since 23 Nov 2026)
  // progress carried over from the former address arrives in the fragment (#move=…): read it once, then clear it from the address
  let MOVE_IN = null;
  if (/^#move=/.test(location.hash)) { MOVE_IN = location.hash.slice(6); try { history.replaceState(null, "", location.pathname + location.search + "#/"); } catch (e) { location.hash = "#/"; } }
  if (params.get("reset") === "1" && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) { S = fresh(); try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {} }
  if (params.get("lang") === "en" || params.get("lang") === "ar") S.lang = params.get("lang");
  // ?ed=adult (or ?ed=kids) opens that edition directly, and never changes a profile behind its owner's back:
  // - a brand-new profile (no edition chosen, not used) simply takes the linked edition;
  // - if another profile on the device already uses that edition, the link opens it (and says so);
  // - otherwise the app asks: create a profile of that edition beside this one, use this one (only while it has
  //   no progress), or stay. The question is shown after the first render (edLink).
  const hasProgress = st => !!(Object.keys(st.read || {}).length || Object.keys(st.answered || {}).length || Object.keys(st.tasks || {}).length || Object.keys(st.bookRead || {}).length || (st.my || []).length || Object.keys(st.tr || {}).length || (st.notes || []).length || (st.bless || []).length || (st.chal || []).length || (st.khabia || []).length);
  const edOf = st => (st.edition === "adult" ? "adult" : "kids");
  const GRP = st => (st.edition === "adult" ? "adult" : st.age === "15+" ? "teen" : "child");
  const GRPK = { child: "agChild", teen: "agTeen", adult: "agAdult" }, GRPS = ["child", "teen", "adult"];
  const FX = (k, a) => { try { if (window.TZFX) window.TZFX.play(k, a); } catch (e) {} };
  // Story links may choose a page, never a different profile or edition.
  function storyLink() {
    try { return ["read", "quiz", "choice", "stage", "deg", "today", "wird", "library", "book", "record"].includes(decodeURIComponent(location.hash.replace(/^#\/?/, "").split("/")[0])); }
    catch { return true; }
  }
  let edLink = null, edLinkNote = null;
  { const AD_PATH = /\/adult\/(index\.html)?$/.test(location.pathname);
    const ep = params.get("ed") || (AD_PATH ? "adult" : null);
    if ((storyLink() || (ORDER.includes(params.get("sel")) && params.has("deg"))) && (ep === "adult" || ep === "kids")) {
      try {
        params.delete("ed");
        const q = params.toString();
        history.replaceState(history.state, "", location.pathname.replace(/adult\/(index\.html)?$/, "") + (q ? "?" + q : "") + location.hash);
      } catch {}
    } else if (ep === "adult" || ep === "kids") {
      if (edOf(S) === ep) { if (!S.edition) S.edition = ep; }
      else if (!S.edition && !S.intro && !hasProgress(S)) S.edition = ep; // a brand-new profile with no edition chosen yet
      else {
        const other = P.list.find(id => id !== P.active && edOf(loadOf(id)) === ep);
        if (other) { P.active = other; saveProfiles(); const lang = S.lang; S = loadOf(other); S.lang = lang; edLinkNote = other; }
        else edLink = ep;
      }
      save();
      try { params.delete("ed"); const q = params.toString(); history.replaceState(null, "", location.pathname.replace(/adult\/(index\.html)?$/, "") + (q ? "?" + q : "") + location.hash); } catch (e) {}
    }
  }
  // service worker: a new version waits until the user taps "Update now", so a page never changes under a reader
  let swWaiting = null, swReload = false;
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    try {
      // registered once the page has loaded, so its install downloads do not compete with the first view
      const swReg = () => navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(reg => {
        const offer = w => { if (w && navigator.serviceWorker.controller) { swWaiting = w; updateBar(); } };
        if (reg.waiting) offer(reg.waiting);
        reg.addEventListener("updatefound", () => { const w = reg.installing; if (w) w.addEventListener("statechange", () => { if (w.state === "installed") offer(w); }); });
        document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
      }).catch(() => {});
      if (document.readyState === "complete") swReg(); else window.addEventListener("load", swReg, { once: true });
      navigator.serviceWorker.addEventListener("controllerchange", () => { if (swReload) { swReload = false; location.reload(); } });
    } catch (e) {}
  }
  function updateBar() {
    if (!swWaiting || document.getElementById("updBar")) return;
    const d = document.createElement("div"); d.id = "updBar"; d.className = "updbar"; d.setAttribute("role", "status");
    d.innerHTML = `<span>${esc(u("updT"))}</span><button type="button" class="btn" data-act="swupdate">${esc(u("updNow"))}</button>`;
    document.body.appendChild(d);
  }
  let installEv = null;
  const UAS = navigator.userAgent || "";
  const IOS = /iPad|iPhone|iPod/.test(UAS) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const INSTKEY = "tazkiya-install-later", BKLATER = "tazkiya-backup-later";
  const ANDROID = /Android/i.test(UAS);
  const MAC_SAFARI = !IOS && /Macintosh/.test(UAS) && /Safari\//.test(UAS) && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Firefox/.test(UAS);
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEv = e; instBtn(); if (["home", "me"].includes(route().name) && sheet.hidden && !COACH) render(true); });
  window.addEventListener("appinstalled", () => { installEv = null; instBtn(); if (["home", "me"].includes(route().name)) render(true); });
  // the install button in the top bar: shown while the app can be installed (Chrome's prompt, or Safari's steps on iPhone and iPad)
  function instBtn() {
    const b = document.getElementById("instBtn"); if (!b) return;
    const on = !STANDALONE() && (!!installEv || IOS);
    b.hidden = !on; document.body.classList.toggle("has-inst", on); if (!on) return;
    b.dataset.act = installEv ? "install" : "ioshow";
    const w = u("instNow"); b.querySelector("span").textContent = w; b.setAttribute("aria-label", u("instT")); b.title = u("instT");
  }
  const STANDALONE = () => { try { return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; } catch (e) { return false; } };
  S.parent = false; // parent mode is off for now (owner decision, 21 Nov 2026)
  Object.keys(S.tasks || {}).forEach(k => { if (S.tasks[k] === "done") delete S.tasks[k]; });
  if (!S.start) S.start = today();
  // opening moment: once per day, colour fills the hand from the little finger up
  let revealPending = false;
  try { revealPending = S.revealDay !== today() && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}


  /* ---------- helpers ---------- */
  const L = () => S.lang;
  const UF = { "mhWhy": "من هنا جاء اسم هذه الإصبع. يأمن الناس كلامكِ ويدكِ، ثم تؤدين ما عليكِ وترجعين عن خطئكِ.", "jHow": "يضيء المفصل حين تنهين قصصه وأسئلته ومهامه.", "signLeadTeen": "انظري إلى إصبعك، واقرئي:", "agNote": "اختاري الفئة، فيتغير المحتوى لهذا الملف ويبقى سجلّه محفوظًا.", "chGate": "هذا الفصل يُفتح بعد أن تقرئي الفصل {n}. القصة تُقرأ من أولها بالترتيب.", "pgGate": "هذه الصفحة تُفتح بعد أن تقرئي الصفحة {n}. القصة تُقرأ من أولها بالترتيب.", "readWait": "تُسجَّل القراءة حين تصلين إلى آخرها وتقرئينها على مهل.", "recSub": "ما قرأتِه وما أجبتِ عنه وما أنجزتِه، بتاريخه، محفوظًا على هذا الجهاز.", "bkPersistNo": "محفوظة على هذا الجهاز، لكن المتصفح قد يحذفها إن امتلأت ذاكرته أو مُسحت بيانات المواقع. ثبّتي التطبيق، واحفظي نسخة احتياطية من حين لآخر.", "bkExport": "احفظي نسخة احتياطية", "bkImport": "استعيدي من نسخة", "bkYes": "نعم، استعيدي النسخة", "presOk": "✓ حضرتِ اليوم", "presNo": "ما زال اليوم أمامكِ: قصة قصيرة، أو مهمة صغيرة.", "presStart": "ابدئي تحديًا من مهام المراحل", "trWeekDone": "أتممتِ سبعة أيام، وفُتحت العادة الثابتة", "trActiveSub": "تحدي الأيام السبعة والعادات الثابتة. علّمي ما فعلتِه اليوم.", "trNone": "حين تنجزين «الخطوة الأولى» لسمة في مهام المراحل، يظهر تحديها هنا كل يوم.", "quizSub": "أسئلة من قصص هذه المرحلة وسماتها، تراجعين بها ما فهمتِ.", "signsSub": "علامات تظهر في اليوم. اضغطي «لاحظتها اليوم» على ما رأيتِه في نفسك.", "badgesSub": "يُطبع ختم كلما فعلتِ شيئًا بنفسكِ، مثل أول مهمة، أو أول مرة رآكِ أحد أهلكِ تفعلين خيرًا. وتحت كل ختم ما فعلتِه ومتى.", "helloSub": "تبدئين من الخنصر وتصعدين إلى الإبهام، وفي كل عُقلة سمة تتعرّفين عليها.", "tourEndSub": "ابدئي من الإصبع الذي تجدين نفسكِ عنده اليوم، واصعدي منه خطوة.", "abPlat1": "تزكية منصة عون شخصي في الأخلاق والقيم. تقرئين فيها قصة عن الصبر مثلًا، أو آية أو حديثًا فيه، ثم تجرّبينه في يومكِ بمهمة صغيرة، فتضيء مفاصل يدكِ إصبعًا بعد إصبع.", "stageTasksSub": "مهام لكل إصبع، وكل مهمة تنجزينها تقرّب مفصلًا من ضوئه.", "wkBook": "أنهت كتاب «{b}»", "storyQ": "إلى الخطوة والسؤال على يدكِ", "readFirst": "اقرئي", "tourTouch": "المسي {f}", "tourTry": "جرّبي: {f}", "tourLight": "وفوق الإبهام نور. المسيه", "tourSkip": "تخطَّي الجولة", "tourAgain": "أعيدي الجولة الأولى", "bookProgP": "قرأتِ {a} من {b} صفحات", "bookProg": "قرأتِ {a} من {b} فصول", "bookStart": "ابدئي القراءة", "bookCont": "تابعي القراءة", "bookAgain": "اقرئي من جديد", "climbDeg": "صعدتِ في {f}", "climbStep": "خطوة إلى أعلى، نحو {s}", "hint": "اضغطي على كل إصبع لتعرفي رمزيته وأين أنتِ منه", "yourShare": "نصيبكِ منها الآن", "startQuiz": "ابدئي الاختبار", "continue": "تابعي من هنا", "toQuiz": "اختبري فهمكِ", "sit": "ماذا تفعلين؟", "right": "أحسنتِ", "again": "أعيدي الاختبار", "already": "أجبتِ عنه من قبل.", "selfQ": "أي إصبع ظهر فيكِ أكثر اليوم؟", "selfSaved": "سُجّل تقييمكِ لليوم", "toWork": "إلى العمل: أنجزي مهام هذه المرحلة", "learnStage": "افهمي وتعلّمي: كيف تزكّين نفسك في هذه المرحلة", "tQuiz": "اختبري فهمكِ", "pwaHow": "للتثبيت: افتحي قائمة المتصفح واختاري «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».", "confirmed": "أنجزتِها", "welcomeBack": "أهلًا بعودتكِ يا {n}", "scSub": "أجيبي بصدق، فهذا لكِ وحدكِ.", "pickFinger": "اختاري إصبعًا", "aloud": "اقرئيها بصوت عالٍ", "rightSub": "اضغطي على إصبع لتقرئي عن درجته.", "readVirtue": "اقرئي عنها", "sabiqShare": "نصيبكِ من السبق بالخيرات", "introT": "يدكِ سلّم", "intro3": "تصعدين بالقراءة والاختبار والمهام.", "ttsPlay": "استمعي", "ttsGo": "تابعي الاستماع", "ttsVerse": "اقرئي الآية بنفسكِ، ثم تابعي الاستماع", "instT": "ثبّتي تزكية على شاشتك", "ios1": "اضغطي زر المشاركة {i} في سفاري: أسفل الشاشة على آيفون، وأعلاها على آيباد.", "ios2": "مرّري القائمة واختاري «إضافة إلى الشاشة الرئيسية». إن لم تجديه فاضغطي «عرض المزيد».", "ios3": "اضغطي «إضافة»، ثم افتحي تزكية من أيقونتها.", "iosNote": "على آيفون للتطبيق المثبّت تخزين منفصل عن سفاري. إن كان لكِ تقدّم في سفاري فاحفظي نسخة احتياطية هنا، ثم استعيديها داخل التطبيق المثبّت.", "iosOther": "إن لم يظهر الخيار في متصفح آخر، فافتحي الرابط في سفاري.", "storeFull": "ذاكرة المتصفح ممتلئة، فلم يُحفظ آخر تغيير. احفظي نسخة احتياطية الآن، ثم أفرغي مساحة على الجهاز.", "linkFull": "على هذا الجهاز أربعة ملفات، وهي الحد. احذفي ملفًا من الإعدادات، ثم افتحي الرابط من جديد.", "helloA": "أهلًا بكِ", "welcomeBackA": "أهلًا بعودتكِ", "doorLearn": "افهمي وتعلّمي", "doorLearnSub": "كيف تزكّين نفسك في هذه المرحلة", "doorWorkSub": "أنجزي مهام هذه المرحلة", "startHere": "ابدئي هنا", "wReview": "راجعي نفسك اليوم", "tasksSub": "ابدئي بمهام اليوم، ثم ادخلي مرحلة من بابيها.", "todayAll": "✓ أتممتِ مهام اليوم. تابعي في المرحلة المقترحة لكِ.", "nxGoRead": "اقرئي القصة", "nxGoAsk": "أجيبي عن السؤال", "nxGoTask": "اعرفي مهمتكِ", "nxAllDone": "قطعتِ طرق يدكِ كلها", "pathH": "طريقكِ في {f}", "pathSub": "قصة، ثم سؤالها، ثم مهمة في البيت. ما قطعتِه عليه علامة، والمضيئة خطوتكِ الآن.", "stDone": "قطعتِها", "stNow": "أنتِ هنا", "tkT": "مهمتكِ في البيت", "tkNote": "افعليها في يومكِ، ثم ارجعي إليها واضغطي «فعلتها».", "nxT": "خطوتكِ التالية", "fWeek": "إصبعكِ هذا الأسبوع:", "toNext": "إلى خطوتكِ التالية", "bkListen": "استمعي إلى القصة", "bkListenQ": "استمعي إلى السؤال", "bkPause": "أوقفي", "bkRetry": "ارجعي إلى القصة، ثم جرّبي مرة أخرى.", "bkFromStart": "اقرئيها من أولها" };
  const GEN = () => (S.parent && route().name === "review" ? (S.parentG === "f" ? "f" : "") : S.gender);
  // adult edition: the same interface in an adult register (UA), with feminine Arabic where it differs (UAF)
  const UA = {
    edT: ["الطبعة", "Edition"], edKids: ["للصغار", "For children"], edAdult: ["للكبار", "For adults"],
    edNote: ["لكل ملف طبعته: ملف بطبعة الكبار وآخر بطبعة الصغار على الجهاز نفسه، ولكلٍّ سجلّه.", "Each profile has its own edition, so an adult profile and a child's profile can share this device, each with its own record."],
    edAskT: ["لمن هذا الملف؟", "Who is this profile for?"], edAskB: ["اختر الفئة لتبدأ على هذا الجهاز.", "Choose an age group to start on this device."],
    edKidsD: ["قصص وأمثلة من يوم الطفل والبيت والمدرسة", "Stories and examples from a child's day at home and school"],
    edAdultD: ["18 سنة فما فوق: أمثلة من العمل والبيت والعبادة", "18 and over: examples from work, home and worship"],
    edSwitched: ["تحوّل هذا الملف إلى طبعة {e}", "This profile now uses the {e} edition"],
    boy: ["رجل", "Man"], girl: ["امرأة", "Woman"], profNote: ["اختيار «امرأة» يعرض صيغة المؤنث حيث توفّرها المادة.", "“Woman” uses feminine Arabic wording where the content has it."],
    myPh: ["مهمة جديدة، مثل: أقرأ صفحة من القرآن بعد الفجر", "A new task, e.g. read a page of Quran after Fajr"],
    secRead: ["اقرأ: قصص هذه المرحلة ومقالاتها", "Read: this stage's stories and articles"], storiesH: ["قصص ومقالات قصيرة", "Short stories and articles"],
    readSub: ["كتب بفصول تُقرأ على أيام، وقصص ومقالات قصيرة تُقرأ في دقائق. في آخر كل واحدة أسئلة عنها.", "Chapter books to read over several days, and short stories and articles that take a few minutes. Each one ends with questions about it."],
    libSub: ["كتب للكبار بفصول تُقرأ على أيام. بعد كل فصل سؤال أو سؤالان.", "Chapter books for adults, read over several days. One or two questions after each chapter."],
    abShort: ["الإطار والمبادئ", "The frame and the principles"], abSub: ["صفحة قصيرة: ما منصة تزكية، ومن أين جاءت فكرة اليد، وكيف تُقرأ.", "A short page: what the Tazkiya platform is, where the hand comes from, and how to read it."],
    abFrame2: ["على كل عُقلة من الإصبع سمة. ولكل سمة سيئة علاجها، ثم ما تصير إليه حين تتحول إلى خير. والصعود خطوة بعد خطوة، بسلوك تراه في يومك وتستطيع فعله اليوم.", "Each joint of a finger holds a trait. Each bad trait has its cure, and then what it becomes once it turns to good. The climb is step by step, through behaviour you can see in your own day and do today."],
    abMix: ["إن انشغلت أسبوعًا أو سافرت، وجدت يدك كما تركتها. تضيء المفاصل بما تفعله أنت: قراءة، أو سؤال أجبت عنه، أو مهمة أنجزتها.", "If you are busy for a week, or travelling, your hand is waiting just as you left it. Joints light up with what you do: a reading, a question answered or a task finished."],
    wkSub: ["الأيام السبعة الأخيرة، لك وحدك.", "The last seven days, for you alone."],
    wkQuiet: ["لم يُسجَّل شيء هذا الأسبوع بعد. قراءة واحدة الليلة تكفي لتبدأ.", "Nothing recorded this week yet. One reading tonight is enough to start."],
    abRule2: ["قد تجمع نقاطًا كثيرة، وتبقى حين تغضب كما كنت. ما يفرحك حقًّا أن تجد نفسك تسكت قبل أن ترد، أو تعطي قبل أن يُطلب منك. والنقاط والأختام تذكّرك بما فعلت.", "You can pile up points and still flare up just as before. What truly gladdens you is catching yourself going quiet before you answer, or giving before anyone asks. The points and stamps are there to remind you of what you did."],
    signLead: ["انظر إلى الإصبع، واقرأ:", "Look at the finger, and read:"], posterPhrase: ["تذكير للبيت: كل إصبع سلوك نرتقي منه.", "A reminder for home: each finger is a behaviour we rise from."]
  };
  const UAF = { edAskB: "اختاري الفئة لتبدئي على هذا الجهاز.", readSub: "كتب بفصول تُقرأ على أيام، وقصص ومقالات قصيرة تُقرأ في دقائق. في آخر كل واحدة أسئلة عنها.", abFrame2: "على كل عُقلة من الإصبع سمة. ولكل سمة سيئة علاجها، ثم ما تصير إليه حين تتحول إلى خير. والصعود خطوة بعد خطوة، بسلوك ترينه في يومك وتستطيعين فعله اليوم.", abMix: "إن انشغلتِ أسبوعًا أو سافرتِ، وجدتِ يدكِ كما تركتِها. تضيء المفاصل بما تفعلينه أنتِ: قراءة، أو سؤال أجبتِ عنه، أو مهمة أنجزتِها.", wkSub: "الأيام السبعة الأخيرة، لكِ وحدكِ.", wkQuiet: "لم يُسجَّل شيء هذا الأسبوع بعد. قراءة واحدة الليلة تكفي لتبدئي.", abRule2: "قد تجمعين نقاطًا كثيرة، وتبقين حين تغضبين كما كنتِ. ما يفرحكِ حقًّا أن تجدي نفسكِ تسكتين قبل أن تردي، أو تعطين قبل أن يُطلب منكِ. والنقاط والأختام تذكّركِ بما فعلتِ.", signLead: "انظري إلى الإصبع، واقرئي:" };
  const ADU = () => S.edition === "adult";
  /* strings for the five improvements of 22 Nov 2026 (docs/FIVE-IDEAS.md): U children, UF children feminine, UA adults, UAF adult feminine */
  Object.assign(U, {
  });
  Object.assign(U, {
    eveT: ["محاسبة المساء", "Evening reckoning"], eveCardSub: ["دقيقة واحدة قبل النوم: لحظة أحببتها، وشكر، واستغفار، ودعاء.", "One minute before sleep: a moment you liked, a thanks, a plea for forgiveness and a prayer."],
    eveLinkSub: ["دقيقة قبل النوم تحاسب فيها يومك", "A minute before sleep to look back on your day"],
    eveQ1: ["أين كنتَ اليوم أكثر الوقت؟", "Where were you most of today?"], eveQ1s: ["المس الإصبع.", "Touch the finger."],
    eveQ2: ["على أي شيء تشكر الله اليوم؟", "What do you thank Allah for today?"], eveQ2s: ["سطر واحد، إن شئت.", "One line, if you like."],
    eveQ2ph: ["مثل: ضحكة أخي في الصباح", "e.g. my little brother's laugh this morning"],
    eveQ3: ["أستغفر الله", "Astaghfirullah"], eveQ3s: ["قلها مرة واحدة وأنت تعنيها، ثم المس الزر.", "Say it once and mean it, then tap the button."],
    eveQ3b: ["أستغفر الله", "Astaghfirullah"], eveQ3en: ["", "I ask Allah's forgiveness"],
    eveQ4: ["دعاء الختام", "The closing prayer"],
    eveDuaEn: ["", "O Allah, give my soul its taqwa and purify it, for You are the best of those who purify it. You are its Guardian and its Master."],
    eveDuaRef: ["من دعاء النبي صلى الله عليه وآله وسلم · صحيح مسلم 2722", "A supplication of the Prophet, peace and blessings be upon him and his family · Sahih Muslim 2722"],
    eveAmen: ["آمين", "Amin"], eveNext: ["التالي", "Next"], eveSkip: ["تخطَّ", "Skip"],
    eveDone: ["تمّت محاسبة الليلة. تصبح على خير.", "Tonight's reckoning is done. Good night."],
    eveDoneT: ["حاسبتَ نفسك الليلة", "You looked back on your day tonight"], eveYour: ["أكثر يومك", "Most of your day"], eveThanks: ["شكرتَ الله على", "You thanked Allah for"],
    eveHome: ["إلى يدي", "Back to my hand"], eveSteps: ["خطوات المحاسبة", "Reckoning steps"],
    eveRemind: ["ذكّرني كل مساء", "Remind me every evening"],
    eveRemSub: ["يُحفظ على جهازك ملف تقويم صغير فيه تذكير يومي في الساعة التي تختارها. افتحه فيُضاف إلى تقويمك، ولا يُرسل شيء إلى أي مكان.", "A small calendar file with a daily reminder at the time you choose is saved on your device. Open it to add it to your calendar; nothing is sent anywhere."],
    eveAt: ["الساعة", "Time"], eveIcsGo: ["احفظ ملف التذكير", "Save the reminder file"], eveIcsOk: ["حُفظ ملف التذكير. افتحه ليُضاف إلى تقويمك.", "The reminder file is saved. Open it to add it to your calendar."],
    eveIcsT: ["محاسبة المساء · تزكية", "Evening reckoning · Tazkiya"], eveIcsD: ["دقيقة قبل النوم: لحظة أحببتها، وشكر، واستغفار، ودعاء.", "One minute before sleep: a moment you liked, a thanks, a plea for forgiveness and a prayer."],
    recEveT: ["محاسبة المساء", "Evening reckoning"], recEveN: ["ليالي المحاسبة", "Nights of reckoning"],
    recEve14: ["ما تفعله غدًا بطريقة أخرى، في آخر أسبوعين", "What you'd do differently, over the last two weeks"], recEveNone: ["لم تبدأ محاسبة المساء بعد.", "No evening reckoning yet."]
  });
  Object.assign(U, {
    eveM: ["ما أجمل شيء فعلته اليوم؟", "What is the best thing you did today?"], eveMs: ["سطر واحد يكفي.", "One line is enough."],
    eveMph: ["مثل: ساعدت أمي في ترتيب المائدة", "e.g. I helped Mum set the table"], eveMtold: ["حكيتها لأمي أو أبي", "I told it to Mum or Dad"],
    eveMyoung: ["احكِها لأمك أو أبيك، أو اكتبها إن شئت.", "Tell it to your mum or dad, or write it if you like."],
    eveW: ["ما الموقف الذي تريد أن تفعله غدًا بطريقة أحسن؟", "Which moment from today would you do better tomorrow?"], eveWs: ["اكتبه إن شئت، ثم المس الإصبع الذي يشبهه.", "Write it if you like, then touch the finger it belongs to."],
    eveWph: ["مثل: رفعت صوتي على أخي", "e.g. I raised my voice at my brother"],
    evePlanQ: ["قلت في الصباح إنك ستفعل مهمتك {w}. هل فعلتها؟", "This morning you planned to do your task {w}. Did you do it?"], evePlanY: ["فعلتها", "I did"], evePlanN: ["ليس بعد", "Not yet"],
    eveYourM: ["أحببت", "You liked"], eveYourW: ["غدًا بطريقة أخرى", "Tomorrow, differently"],
    tkWhen: ["متى تفعلها؟", "When will you do it?"], tkW_school: ["بعد المدرسة", "after school"], tkW_meal: ["عند الطعام", "at a meal"], tkW_bed: ["قبل النوم", "before bed"],
    tkIf: ["إذا... فإني...", "If..., then I..."], tkIfPh: ["إذا... فإني... مثل: إذا رفع أخي صوته، فإني أسكت وأعدّ إلى ثلاثة", "If..., then I... e.g. If my brother raises his voice, then I stay quiet and count to three"],
    rcT: ["سؤال يعود", "A question comes back"], rcSub: ["من «{s}» التي قرأتها قبل أيام", "From “{s}”, which you read a few days ago"],
    bedT: ["قبل النوم", "Before sleep"], bedSub: ["طريق قصير مع أمك أو أبيك.", "A short path with your mum or dad."],
    bed1: ["صفحة من «{s}»", "A page of “{s}”"], bed2: ["محاسبة المساء معًا", "The evening reckoning together"], bed3: ["ثم دعاء الختام", "Then the closing prayer"],
    bedRem: ["ذكّرني وقت النوم", "Remind me at bedtime"],
    kObsT: ["هذا الشهر", "This month"], kObsSubM: ["مقارنة بالشهر الماضي، كيف تراه؟ لا يراها هو، وتبقى على جهازك.", "Compared with last month, how do you see him? He never sees this; it stays on your device."],
    kObsSubF: ["مقارنة بالشهر الماضي، كيف تراها؟ لا تراها هي، وتبقى على جهازك.", "Compared with last month, how do you see her? She never sees this; it stays on your device."],
    kObs_more: ["أكثر", "More"], kObs_same: ["كما كان", "The same"], kObs_less: ["أقل", "Less"], kObsDone: ["سُجّل هذا الشهر", "Noted for this month"],
    prevW: ["الأسبوع السابق", "Previous week"], nextW: ["الأسبوع التالي", "Next week"]
  });
  Object.assign(UF, { eveM: "ما أجمل شيء فعلتِه اليوم؟", eveMyoung: "احكيها لأمك أو أبيك، أو اكتبيها إن شئتِ.", eveW: "ما الموقف الذي تريدين أن تفعليه غدًا بطريقة أحسن؟",
    eveWs: "اكتبيه إن شئتِ، ثم المسي الإصبع الذي يشبهه.", eveWph: "مثل: رفعت صوتي على أختي", evePlanQ: "قلتِ في الصباح إنك ستفعلين مهمتك {w}. هل فعلتِها؟", eveYourM: "أحببتِ",
    tkWhen: "متى تفعلينها؟", tkIfPh: "إذا... فإني... مثل: إذا رفعت أختي صوتها، فإني أسكت وأعدّ إلى ثلاثة", rcSub: "من «{s}» التي قرأتِها قبل أيام", bedSub: "طريق قصير مع أمك أو أبيك.", bedRem: "ذكّريني وقت النوم" });
  Object.assign(UF, { eveQ1: "أين كنتِ اليوم أكثر الوقت؟", eveQ1s: "المسي الإصبع.", eveQ2: "على أي شيء تشكرين الله اليوم؟", eveQ2s: "سطر واحد، إن شئتِ.", eveQ2ph: "مثل: ضحكة أختي في الصباح",
    eveQ3s: "قوليها مرة واحدة وأنتِ تعنينها، ثم المسي الزر.", eveSkip: "تخطَّي", eveDone: "تمّت محاسبة الليلة. تصبحين على خير.", eveDoneT: "حاسبتِ نفسك الليلة", eveThanks: "شكرتِ الله على",
    eveRemind: "ذكّريني كل مساء", eveRemSub: "يُحفظ على جهازك ملف تقويم صغير فيه تذكير يومي في الساعة التي تختارينها. افتحيه فيُضاف إلى تقويمك، ولا يُرسل شيء إلى أي مكان.", eveIcsOk: "حُفظ ملف التذكير. افتحيه ليُضاف إلى تقويمك.", recEveNone: "لم تبدئي محاسبة المساء بعد." });
  Object.assign(U, {
    khBtn: ["خبيئة: فعلتُ خيرًا في السر", "A hidden deed: I did good in secret"],
    khLead: ["قال النبي صلى الله عليه وآله وسلم في السبعة الذين يظلهم الله في ظله يوم لا ظل إلا ظله:", "Of the seven whom Allah shades on the Day when there is no shade but His, the Prophet, peace and blessings be upon him and his family, named:"],
    khEn: ["", "“a man who gave in charity and hid it, so that his left hand did not know what his right hand spent.” (meaning)"],
    khRef: ["صحيح البخاري 1423", "Sahih al-Bukhari 1423"],
    khNote: ["اكتبها لنفسك في سطر، سرًّا بينك وبين الله.", "Write it for yourself in one line, a secret between you and Allah."],
    khSave: ["سجّلتُها", "I've noted it"], khSaved: ["كُتبت بين نعم الله عليك. يعلمها الله.", "Written among Allah's blessings on you. Allah knows it."]
  });
  Object.assign(UF, { khNote: "اكتبيها لنفسكِ في سطر، سرًّا بينكِ وبين الله.", khSaved: "كُتبت بين نعم الله عليكِ. يعلمها الله." });
  Object.assign(UA, {
    khBtn: ["خبيئة: عملتُ خيرًا في السر", "A hidden deed: I did good in secret"]
  });
  Object.assign(UAF, { khBtn: "خبيئة: عملتُ خيرًا في السر" });
  Object.assign(U, {
    pactT: ["ميثاق أسرتكم", "Your family's pact"],
    pactNone: ["اختاروا سمة واحدة يعمل عليها البيت كله هذا الأسبوع، كلٌّ في ملفه، حتى يوم الجمعة.", "Choose one trait the whole household works on this week, each in their own profile, until Friday."],
    pactPick: ["اختاروا ميثاق الأسبوع", "Choose this week's pact"], pactPickT: ["ميثاق الأسبوع: سمة واحدة للبيت كله", "This week's pact: one trait for the whole home"],
    pactPickSub: ["يظهر الميثاق في كل ملف على هذا الجهاز، ولكل ملف مهمته فيه بحسب طبعته، وينتهي يوم الجمعة.", "The pact shows in every profile on this device, each with its own task for it, and ends on Friday."],
    pactNow: ["ميثاق أسرتكم هذا الأسبوع: {v}", "Your family's pact this week: {v}"],
    pactLeft1: ["بقي يوم واحد", "1 day left"], pactLeft2: ["بقي يومان", "2 days left"], pactLeftN: ["بقي {c} أيام", "{c} days left"],
    pactToday: ["مهمتك اليوم في هذه السمة", "Your task today for this trait"], pactGo: ["إلى المهمة", "To the task"],
    pactEnded: ["انتهى أسبوع «{v}».", "The week of “{v}” has ended."], pactHowQ: ["كيف كان أسبوعكم؟", "How was your week?"],
    pactHow_good: ["طيب", "Good"], pactHow_mid: ["بين بين", "So-so"], pactHow_hard: ["صعب", "Hard"],
    pactSaved: ["ميثاق هذا الأسبوع: {v}", "This week's pact: {v}"], pactPast: ["مواثيق سابقة", "Past pacts"],
    sawT: ["رأيتُ خيرًا", "I saw good"],
    sawSub: ["رأيت خيرًا من أحد أهلك اليوم؟ أخبره، فيصله في ملفه.", "Did you see good in someone at home today? Tell them, and it reaches their profile."],
    sawBtn: ["رأيتُ خيرًا من…", "I saw good in…"], sawWho: ["من رأيت منه خيرًا؟", "Whom did you see good in?"],
    sawWhat: ["ما الخير الذي رأيته؟", "What good did you see?"], sawWhatSub: ["اختر سمة، أو اكتب سطرًا قصيرًا.", "Pick a trait, or write a short line."],
    sawPh: ["مثل: ساعدني في حمل الأكياس", "e.g. helped me carry the bags"], sawSend: ["أرسل", "Send"],
    sawSent: ["وصل. سيجده في ملفه حين يفتحه.", "Sent. It will be waiting when their profile opens."],
    sawOne: ["هذا الملف وحده على الجهاز. أضف ملفًا لفرد من الأسرة، فيصله ما تراه فيه من خير.", "This is the only profile on this device. Add a profile for a family member, and the good you see in them will reach it."],
    sawAdd: ["أضف ملفًا لفرد من الأسرة", "Add a profile for a family member"],
    sawGotT: ["رأى فيك أهلك خيرًا", "Your family saw good in you"], sawGotM: ["رأى فيك {w} خيرًا", "{w} saw good in you"], sawGotF: ["رأت فيك {w} خيرًا", "{w} saw good in you"],
    sawGotOk: ["الحمد لله", "Al-hamdu lillah"], sawAdultName: ["أحد الكبار في البيت", "A grown-up at home"],
    sawMine: ["ما رآه أهلي فيّ ({c})", "What my family saw in me ({c})"], seenT: ["ما رآه أهلي فيّ", "What my family saw in me"],
    seenNone: ["لم يصل شيء بعد. ما يراه أهلك فيك من خير يظهر هنا.", "Nothing yet. The good your family sees in you will appear here."]
  });
  Object.assign(UF, { sawSub: "رأيتِ خيرًا من أحد أهلك اليوم؟ أخبريه، فيصله في ملفه.", sawWho: "من رأيتِ منه خيرًا؟", sawWhat: "ما الخير الذي رأيتِه؟", sawWhatSub: "اختاري سمة، أو اكتبي سطرًا قصيرًا.",
    sawSend: "أرسلي", sawOne: "هذا الملف وحده على الجهاز. أضيفي ملفًا لفرد من الأسرة، فيصله ما ترينه فيه من خير.", sawAdd: "أضيفي ملفًا لفرد من الأسرة", sawPh: "مثل: ساعدتني في حمل الأكياس" });
  /* Tadwin «علّم بالقلم», version 2 (docs/TADWIN-SPEC.md, approved by the owner on 23 Nov 2026) */
  Object.assign(U, {
    twTab: ["التدوين", "Journal"], twT: ["التدوين", "Journal"], twRef: ["العلق: 4", "al-ʿAlaq 96:4"], twEn: ["", "“who taught by the pen” (meaning)"],
    twWhyLink: ["لماذا نكتب؟", "Why do we write?"], twWhyT: ["لماذا نكتب؟", "Why do we write?"],
    twWhy1: ["كم مرة وعدت نفسك بشيء، ثم نسيته في اليوم التالي؟ اكتبه هنا، تجده غدًا كما كتبته.", "How often have you promised yourself something and forgotten it by the next day? Write it here, and it will be waiting for you tomorrow, just as you wrote it."],
    twWhy2: ["والقلم نعمة من الله، ذكره في أول ما نزل من القرآن:", "The pen is a gift from Allah. He named it in the very first verses of the Quran to come down:"],
    twWhy3: ["ومع كل واحد منا ملائكة كرام يكتبون ما يعمل:", "Noble angels are with each of us, writing what we do:"],
    twV11En: ["", "“noble, recording” (meaning)"], twV11Ref: ["الانفطار: 11", "al-Infiṭār 82:11"],
    twWhy4: ["ونحن نكتب أيضًا. اكتب كما تحكي لصديق تحبه: ماذا جرى في المدرسة، ومن أضحكك، وما الذي ضايقك ولم تقله لأحد.", "We write too. Write the way you would tell a good friend: what happened at school, who made you laugh, what bothered you that you didn't tell anyone."],
    twWhy5: ["وبعد أيام اقرأ ما كتبت. ستجد نعمًا من الله نسيت أن تشكره عليها، وأشياء صعبة تريد أن تعمل عليها. الصعب منها تكتبه في صفحة التحديات، وفي آخر السنة الهجرية نحرق هذه الصفحة ونبدأ من جديد. أما دفترك ونعمك فتبقى معك.", "A few days later, read what you wrote. You'll find blessings from Allah you forgot to thank Him for, and hard things you want to work on. The hard things go on the challenges page; at the end of the Hijri year we burn that page and start again. Your notebook and your blessings stay with you."],
    twWhy6: ["وكل ما تكتبه هنا لك وحدك.", "Everything you write here is yours alone."],
    twWhyGo: ["لنبدأ الكتابة", "Let's start writing"], twWhyBack: ["إلى التدوين", "Back to the journal"],
    twWriteT: ["اكتب", "Write"], twWritePh: ["اكتب ما في قلبك اليوم", "Write what is in your heart today"],
    twWriteSave: ["احفظ في دفتري", "Save to my notebook"], twEditT: ["ما كتبته يوم {d}", "What you wrote on {d}"],
    twEditSave: ["احفظ التعديل", "Save the change"], twEditCancel: ["إلغاء", "Cancel"],
    twNoteSaved: ["حُفظت في دفترك", "Saved to your notebook"], twNoteEdited: ["حُفظ التعديل", "Change saved"],
    twNb: ["دفتري", "My notebook"], twNbNone: ["ما تكتبه يُحفظ هنا بتاريخه.", "What you write is kept here with its date."],
    twNbAll: ["دفتري كله ({c})", "My whole notebook ({c})"], twNbSub: ["آخر ما كُتب فيه، بتاريخه.", "The latest pages, with their dates."], twNbN: ["عدد الصفحات: {c}", "Pages: {c}"],
    twOpen: ["افتح", "Open"], twEdited: ["عُدّلت", "edited"], twMoreN: ["اعرض الكل ({c})", "Show all ({c})"],
    twExtErr: ["لم يصل الجواب هذه المرة. حاول بعد قليل.", "No answer came this time. Try again in a little while."],
    twExtSign: ["التحليل يعمل بعد الدخول إلى حسابك.", "The analysis works once you are signed in to your account."], twOk: ["حسنًا", "OK"],
    twExtNone: ["لم يجد التحليل سطورًا في هذه الصفحة. أضف ما تراه بيدك.", "The analysis found no lines in this page. Add what you see by hand."],
    // the journal analysis, adults only (27 Nov 2026)
    aiT: ["تحليل التدوين للكبار وحدهم", "Journal analysis, for adults only"],
    aiB: ["إن شئت، يقرأ الذكاء الاصطناعي ما تكتبه هنا أو تصوّره من دفترك الورقي، ويضع كل سطر في قائمته بتاريخ يومه: نعم الله عليك، ومجاهداتك، وخبيئتك. تكتب أنت بحرية، وتجد صفحاتك مرتبة.", "If you wish, AI reads what you write here or photograph from your paper notebook, and puts each line in its list, dated to its day: God's blessings on you, your struggles, and your hidden deeds. You write freely, and find your pages in order."],
    aiGo: ["فعّل التحليل", "Turn on the analysis"], aiOptT: ["قبل تفعيل التحليل", "Before you turn it on"],
    aiOpt1: ["للكبار وحدهم: لصاحب الحساب في ملفه، وقد تجاوز ثماني عشرة سنة. لا يعمل في طبعة الصغار ولا في ملفات الأبناء.", "For adults only: the account holder, over eighteen, in their own profile. It never runs in the children's edition or in a child's profile."],
    aiOpt2: ["حين تحفظ صفحة أو تصوّرها، يُرسل نصها أو صورتها إلى خدمة ذكاء اصطناعي لتحليلها، ثم تعود السطور إلى تدوينك. بعد التفعيل، تُرسل أيضًا صفحاتك السابقة التي لم تُحلَّل بعد. اسم الخدمة وتفاصيلها في صفحة الخصوصية.", "When you save or photograph a page, its text or photo goes to an AI service to be analysed, and the lines come back to your journal. Turning on analysis also sends earlier pages that have not yet been analysed. The service and its details are on the privacy page."],
    aiOpt3: ["لا تحفظ الخدمة صفحتك ولا تدرّب نماذجها عليها، وتمحو سجلات مراقبة سوء الاستعمال خلال ثلاثين يومًا.", "The service does not keep your page or train its models on it, and erases its abuse-monitoring logs within 30 days."],
    aiOpt4: ["يمكنك إيقافه متى شئت من صفحة التدوين.", "You can turn it off at any time on the journal page."],
    aiYes: ["أقرّ بأنني فوق ثماني عشرة سنة، وأوافق", "I confirm I am over eighteen, and I agree"],
    aiOnL: ["التحليل يعمل: كل صفحة تحفظها تُرتَّب سطورها في نعمك ومجاهداتك وخبيئتك.", "Analysis is on: each page you save is sorted into your blessings, struggles and hidden deeds."],
    aiPaused: ["التحليل غير متاح الآن. يمكنك مواصلة الكتابة وحفظ الصفحات دون تحليل.", "Analysis is unavailable. You can still write and save pages without analysis."],
    aiOff: ["أوقفه", "Turn off"], aiOffDone: ["أُوقف التحليل، فلا يُرسل شيء بعد الآن.", "The analysis is off. Nothing is sent from now on."],
    aiOnDone: ["فُعّل التحليل. احفظ صفحة، فتظهر سطورها في قوائمك.", "The analysis is on. Save a page and its lines appear in your lists."],
    aiWait: ["يقرأ ما كتبت ويرتّب قوائمك…", "Reading what you wrote and filling your lists…"],
    aiBack: ["يرتّب صفحاتك السابقة في قوائمك، بقي {c}…", "Sorting your earlier pages into your lists, {c} left…"],
    aiBackDone: ["رُتّبت صفحاتك السابقة كلها في قوائمك.", "All your earlier pages are now in your lists."],
    aiDone: ["أُضيفت سطور هذه الصفحة إلى قوائمك بتاريخها. عدّل أي سطر أو احذفه كما تحب.", "This page's lines are in your lists, with its date. Edit or remove any of them as you like."],
    aiRedo: ["حلّل", "Analyse"], aiPhoto: ["صوّر صفحة من دفترك", "Photograph a notebook page"], aiPhotoWait: ["يقرأ الصفحة المصوّرة…", "Reading the photographed page…"],
    aiPhotoDone: ["حُفظت الصفحة في دفتري بتاريخها، وأُضيفت سطورها إلى قوائمك.", "The page is saved in My notebook with its date, and its lines are in your lists."],
    aiPhotoNone: ["لم تُقرأ في هذه الصورة كتابة. جرّب صورة أوضح في ضوء جيد.", "No writing could be read in this photo. Try a clearer one in good light."],
    aiPhotoBad: ["تعذّر فتح هذه الصورة. جرّب صورة أخرى.", "This photo could not be opened. Try another one."],
    // the family account (Google sign-in, sync) and the adult statement before the first extraction
    accT: ["حساب الأسرة", "Family account"],
    accSub: ["حساب اختياري لحفظ تقدّم الملفات على أجهزتك. مزامنة الأسرة لا تشمل الدفتر الخاص.", "An optional account keeps profile progress across devices. Family sync excludes the private journal."],
    accGoogle: ["الدخول بحساب جوجل", "Sign in with Google"], accPriv: ["الخصوصية: ما يُحفظ وكيف يُمحى", "Privacy: what is kept and how it is erased"],
    accNow: ["تجري المزامنة…", "Syncing…"], accLast: ["آخر مزامنة: {d}", "Last synced: {d}"],
    accFail: ["تعذّرت المزامنة الآن، وتُعاد وحدها حين يعود الاتصال.", "Sync could not run just now. It tries again on its own once the connection is back."],
    accSyncNow: ["مزامنة الآن", "Sync now"], accOut: ["الخروج من الحساب", "Sign out"], accDel: ["حذف الحساب", "Delete the account"],
    accDelQ: ["يُمحى الحساب وكل ما فيه من الخادم في الحال، ولا يمكن استرجاعه. ويبقى ما على هذا الجهاز كما هو.", "The account and everything in it are erased from the server at once, with no way back. What is on this device stays as it is."],
    accDelYes: ["حذف الحساب نهائيًا", "Delete it for good"], accDeleted: ["حُذف الحساب، وبقي التقدّم المحلي.", "The account is deleted. Local progress remains on this device."],
    accIn: ["تم الدخول. تُحفظ ملفات هذا الجهاز الآن على الإنترنت.", "Signed in. This device's profiles are now kept online."],
    accOutDone: ["تم الخروج من الحساب، وبقي التقدّم المحلي.", "Signed out. Local progress remains on this device."],
    accErr: ["لم يكتمل الدخول هذه المرة. تمكن المحاولة بعد قليل.", "Sign-in did not finish this time. You can try again shortly."],
    adFail: ["لم يُحفظ الإقرار هذه المرة. تمكن المحاولة بعد قليل.", "The statement was not saved this time. You can try again shortly."],
    twBlT: ["نِعَم الله عليّ", "God's blessings on me"],
    twBlSub: ["كل خير في يومك نعمة من الله: ما وجدته في كتابتك، والخير الذي وفّقك إليه، وما رآه أهلك فيك.", "Every good thing in your day is a blessing from Allah: what you found in your writing, the good He helped you do, and what your family saw in you."],
    twAddBl: ["أضف نعمة", "Add a blessing"], twAddDeed: ["اكتب حسنة", "Write a good deed"], twKhBtn: ["خبيئة", "Hidden deed"],
    twBlNone: ["أول نعمة تكتبها تظهر هنا.", "The first blessing you write shows here."],
    twNewBl: ["نعمة من نعم الله عليك", "A blessing from Allah"], twPhBl: ["مثل: جدتي التي زارتنا اليوم", "e.g. My grandmother, who visited us today"],
    twNewDeed: ["حسنة وفّقك الله إليها", "A good deed Allah helped you do"], twPhDeed: ["مثل: ساعدتُ أمي في ترتيب المائدة", "e.g. I helped set the table"],
    twTagDeed: ["حسنة", "Good deed"], twTagEve: ["من المحاسبة", "From the evening"], twTagAi: ["من كتابتي", "From my writing"], twTagOver: ["شكر", "Thanks"],
    twKh: ["خبيئة", "Hidden deed"], twKhOld: ["خبيئة يعلمها الله", "A hidden deed Allah knows"],
    twOverLine: ["تجاوزتُ بفضل الله: {v}", "By Allah's grace I overcame: {v}"],
    twChT: ["تحدّياتي", "My challenges"],
    twChSub: ["ما صعب عليك تكتبه هنا، وتعمل عليه خطوة خطوة. اربطه بإصبع، فيقترح عليك التطبيق مهمة.", "What was hard goes here, to work on step by step. Link it to a finger and the app suggests a task."],
    twAddCh: ["أضف تحديًا", "Add a challenge"], twChNone: ["لا شيء هنا بعد. اضغط «أضف» واكتب شيئًا يصعب عليك، مثل: «أغضب حين أخسر».", "Nothing here yet. Tap “Add” and write one thing you find hard, like “I get angry when I lose”."],
    twNewCh: ["تحدٍّ تعمل عليه", "A challenge to work on"], twPhCh: ["مثل: أن أهدأ حين يغضبني أخي", "e.g. Staying calm when my brother annoys me"],
    twFingerCh: ["اربطه بإصبع، فنقترح عليك مهمة (إن شئت)", "Link it to a finger for a suggested task (if you like)"],
    twOver: ["تجاوزته بفضل الله", "I overcame it, by Allah's grace"], twOverDone: ["✓ تجاوزته بفضل الله", "✓ Overcome, by Allah's grace"],
    twOverToast: ["الحمد لله. كُتب الشكر في نعمك", "Al-hamdu lillah. A thanks is written among your blessings"],
    twTask: ["مهمة تعينك", "A task to help"], twTaskGo: ["إلى المهمة", "To the task"],
    twFinger: ["الإصبع (إن شئت)", "Finger (if you like)"], twSave: ["احفظ", "Save"], twSaved: ["حُفظ", "Saved"], twEditLine: ["عدّل السطر", "Edit the line"],
    twEdit: ["عدّل", "Edit"], twDel: ["احذف", "Remove"], twDelQ: ["يُمحى هذا السطر.", "This line will be wiped."], twDelNoteQ: ["تُمحى هذه الكتابة من دفترك.", "This writing will be wiped from your notebook."],
    twDelYes: ["احذفه", "Remove it"], twDelNo: ["إلغاء", "Cancel"], twDeleted: ["حُذف", "Removed"],
    twOwner: ["التدوين لصاحب الملف وحده، يفتحه من ملفه.", "The journal belongs to the profile's owner, who opens it from their own profile."],
    twEveNi: ["كُتبت النعمة في «نِعَم الله عليّ»", "The blessing is written in “God's blessings on me”"],
    khPh: ["ما الخير الذي فعلته في السر؟", "What good did you do in secret?"],
    yeT: ["ختام السنة", "Closing the year"], yeYear: ["{y} هـ", "{y} AH"],
    yeSub: ["تُختم السنة الهجرية {y}. نحرق صفحة التحديات، ثم نراجع نعم الله علينا في السنة ونشكره.", "The Hijri year {y} is closing. We burn the challenges page, then look back on Allah's blessings this year and thank Him."],
    yeSubClean: ["تُختم السنة الهجرية {y}. راجع نعم الله عليك في هذه السنة واحمده عليها.", "The Hijri year {y} is closing. Look back on Allah's blessings on you this year and praise Him for them."],
    yeBurn: ["احرق صفحة التحديات", "Burn the challenges page"], yeReview: ["راجع نعم السنة", "Look back on the year's blessings"],
    yeAsk: ["تُمحى صفحة التحديات كلها من هذا الجهاز، ولا رجوع فيها. ويبقى دفترك ونعمك.", "The whole challenges page is wiped from this device for good. Your notebook and your blessings remain."],
    yeYes: ["نعم، احرقها", "Yes, burn it"], yeNo: ["ليس الآن", "Not now"],
    yeVEn: ["", "“So truly with hardship comes ease.” (meaning)"], yeVRef: ["الشرح: 5", "al-Sharḥ 94:5"],
    yeGoodT: ["نعم الله عليك في سنتك", "Allah's blessings on you this year"], yeNext: ["التالي", "Next"], yeHamd: ["الحمد لله", "Al-hamdu lillah"],
    yeHamdSub: ["على كل نعمة أنعم بها في هذه السنة.", "for every blessing He gave this year."], yeEnd: ["إلى التدوين", "To the journal"],
    yeNone: ["صفحة النعم تنتظر سطور السنة الجديدة.", "The blessings page is waiting for the new year's lines."],
    yeNbGo: ["اختر من دفترك ما تحرقه", "Choose what to burn from your notebook"], yeNbT: ["دفترك باقٍ معك", "Your notebook stays with you"],
    yeNbSub: ["إن شئت، اختر من كتابات السنة ما تحرقه أيضًا. وما تتركه يبقى.", "If you like, choose any of this year's writings to burn too. Whatever you leave stays."],
    yeNbBurn: ["احرق ما اخترت ({c})", "Burn what I chose ({c})"], yeNbKeep: ["يبقى الدفتر كما هو", "Keep the notebook as it is"],
    yeNbDone: ["احترق ما اخترته من دفترك", "What you chose from your notebook is burnt"]
  });
  Object.assign(UF, {
    twWhy1: "كم مرة وعدتِ نفسكِ بشيء، ثم نسيتِه في اليوم التالي؟ اكتبيه هنا، تجدينه غدًا كما كتبتِه.",
    twWhy4: "ونحن نكتب أيضًا. اكتبي كما تحكين لصديقة تحبينها: ماذا جرى في المدرسة، ومن أضحككِ، وما الذي ضايقكِ ولم تقوليه لأحد.",
    twWhy5: "وبعد أيام اقرئي ما كتبتِ. ستجدين نعمًا من الله نسيتِ أن تشكريه عليها، وأشياء صعبة تريدين أن تعملي عليها. الصعب منها تكتبينه في صفحة التحديات، وفي آخر السنة الهجرية نحرق هذه الصفحة ونبدأ من جديد. أما دفتركِ ونعمكِ فتبقى معكِ.",
    twWhy6: "وكل ما تكتبينه هنا لكِ وحدكِ.",
    twWritePh: "اكتبي ما في قلبكِ اليوم", twWriteSave: "احفظي في دفتري", twEditT: "ما كتبتِه يوم {d}", twEditSave: "احفظي التعديل",
    twNoteSaved: "حُفظت في دفتركِ", twNbNone: "ما تكتبينه يُحفظ هنا بتاريخه.", twOpen: "افتحي", twMoreN: "اعرضي الكل ({c})",
    twExtErr: "لم يصل الجواب هذه المرة. حاولي بعد قليل.", twExtSign: "التحليل يعمل بعد الدخول إلى حسابكِ.", twExtNone: "لم يجد التحليل سطورًا في هذه الصفحة. أضيفي ما ترينه بيدكِ.",
    aiB: "إن شئتِ، يقرأ الذكاء الاصطناعي ما تكتبينه هنا أو تصوّرينه من دفتركِ الورقي، ويضع كل سطر في قائمته بتاريخ يومه: نعم الله عليكِ، ومجاهداتكِ، وخبيئتكِ. تكتبين بحرية، وتجدين صفحاتكِ مرتبة.",
    aiGo: "فعّلي التحليل", aiOpt1: "للكبار وحدهم: لصاحبة الحساب في ملفها، وقد تجاوزت ثماني عشرة سنة. لا يعمل في طبعة الصغار ولا في ملفات الأبناء.",
    aiOpt2: "حين تحفظين صفحة أو تصوّرينها، يُرسل نصها أو صورتها إلى خدمة ذكاء اصطناعي لتحليلها، ثم تعود السطور إلى تدوينكِ. بعد التفعيل، تُرسل أيضًا صفحاتك السابقة التي لم تُحلَّل بعد. اسم الخدمة وتفاصيلها في صفحة الخصوصية.", aiOpt4: "يمكنكِ إيقافه متى شئتِ من صفحة التدوين.",
    aiOnL: "التحليل يعمل: كل صفحة تحفظينها تُرتَّب سطورها في نعمكِ ومجاهداتكِ وخبيئتكِ.", aiOff: "أوقفيه", aiOnDone: "فُعّل التحليل. احفظي صفحة، فتظهر سطورها في قوائمكِ.",
    aiWait: "يقرأ ما كتبتِ ويرتّب قوائمكِ…", aiBack: "يرتّب صفحاتكِ السابقة في قوائمكِ، بقي {c}…", aiBackDone: "رُتّبت صفحاتكِ السابقة كلها في قوائمكِ.", aiDone: "أُضيفت سطور هذه الصفحة إلى قوائمكِ بتاريخها. عدّلي أي سطر أو احذفيه كما تحبين.",
    aiRedo: "حلّلي", aiPhoto: "صوّري صفحة من دفتركِ", aiPhotoDone: "حُفظت الصفحة في دفتري بتاريخها، وأُضيفت سطورها إلى قوائمكِ.",
    aiPhotoNone: "لم تُقرأ في هذه الصورة كتابة. جرّبي صورة أوضح في ضوء جيد.", aiPhotoBad: "تعذّر فتح هذه الصورة. جرّبي صورة أخرى.",
    twBlSub: "كل خير في يومكِ نعمة من الله: ما وجدتِه في كتابتكِ، والخير الذي وفّقكِ إليه، وما رآه أهلكِ فيكِ.",
    twAddBl: "أضيفي نعمة", twAddDeed: "اكتبي حسنة", twBlNone: "أول نعمة تكتبينها تظهر هنا.", twNewBl: "نعمة من نعم الله عليكِ", twNewDeed: "حسنة وفّقكِ الله إليها",
    twChSub: "ما صعب عليكِ تكتبينه هنا، وتعملين عليه خطوة خطوة. اربطيه بإصبع، فيقترح عليكِ التطبيق مهمة.",
    twAddCh: "أضيفي تحديًا", twChNone: "لا شيء هنا بعد. اضغطي «أضف» واكتبي شيئًا يصعب عليكِ، مثل: «أغضب حين أخسر».", twNewCh: "تحدٍّ تعملين عليه", twPhCh: "مثل: أن أهدأ حين تغضبني أختي",
    twFingerCh: "اربطيه بإصبع، فنقترح عليكِ مهمة (إن شئتِ)", twFinger: "الإصبع (إن شئتِ)", twOverToast: "الحمد لله. كُتب الشكر في نعمكِ",
    twSave: "احفظي", twEdit: "عدّلي", twEditLine: "عدّلي السطر", twDel: "احذفي", twDelYes: "احذفيه", twDelNoteQ: "تُمحى هذه الكتابة من دفتركِ.",
    khPh: "ما الخير الذي فعلتِه في السر؟",
    yeSubClean: "تُختم السنة الهجرية {y}. راجعي نعم الله عليكِ في هذه السنة واحمديه عليها.", yeBurn: "احرقي صفحة التحديات", yeReview: "راجعي نعم السنة",
    yeAsk: "تُمحى صفحة التحديات كلها من هذا الجهاز، ولا رجوع فيها. ويبقى دفتركِ ونعمكِ.", yeGoodT: "نعم الله عليكِ في سنتكِ",
    yeNbGo: "اختاري من دفتركِ ما تحرقينه", yeNbT: "دفتركِ باقٍ معكِ", yeNbSub: "إن شئتِ، اختاري من كتابات السنة ما تحرقينه أيضًا. وما تتركينه يبقى.",
    yeNbBurn: "احرقي ما اخترتِ ({c})", yeNbDone: "احترق ما اخترتِه من دفتركِ" });
  Object.assign(UA, {
    twWhy1: ["ما الذي كان يشغل قلبك يوم الثلاثاء الماضي؟ أكثرنا لا يذكر. لو كتبته تلك الليلة لوجدته الآن بتفاصيله.", "What was weighing on your heart last Tuesday? Most of us can't say. Had you written it down that night, it would be here now, every detail of it."],
    twWhy2: ["وفي أول ما نزل من القرآن ذِكرُ القلم، أداةِ العلم والحفظ:", "The pen is named in the very first revelation of the Quran, the tool of knowledge and of keeping:"],
    twWhy3: ["وعلى كل إنسان حافظون يكتبون عمله:", "Over every person are guardians who write down their deeds:"],
    twWhy4: ["والمحاسبة تبدأ من الورقة. اكتب يومك كما جرى، دون أن تجمّله: الكلمة التي ندمت عليها في الاجتماع، والمكالمة التي أجّلتها، ولحظة شكرت فيها. حين تراه مكتوبًا تعرف أين تقف منه.", "Self-reckoning starts on the page. Write your day as it went, without dressing it up: the word you regretted in the meeting, the call you keep putting off, a moment you felt grateful. Once it is written down, you can see where you stand."],
    twWhy5: ["وبعد أيام تقرأ ما كتبت، فتجد نعمًا من الله فاتك أن تشكره عليها، ومواضع تجاهد فيها نفسك. المجاهدات تُكتب في صفحتها، وهذه الصفحة تحترق في ختام السنة الهجرية فتبدأ السنة التالية خالية منها. أما الدفتر والنعم فتبقى لك.", "A few days on, you read it back and find blessings from Allah you never got round to thanking Him for, and places where you are struggling with yourself. Those go on the challenges page, and that page is burnt at the close of the Hijri year, so the next year starts without it. The notebook and the blessings stay yours."],
    twWhy6: ["وكل ذلك لك وحدك.", "All of it is yours alone."],
    twPhBl: ["مثل: عافية في البدن، وأهل يحبونني", "e.g. Good health, and a family that loves me"], twPhDeed: ["مثل: صبرتُ على زميل أخطأ في حقي", "e.g. I was patient with a colleague who wronged me"],
    twChT: ["مجاهداتي", "My challenges"],
    twChSub: ["ما تجاهد فيه نفسك تكتبه هنا، وتعمل عليه بالمحاسبة والعمل. اربطه بإصبع، فيقترح عليك التطبيق مهمة من مهامه.", "What you strive against in yourself goes here, to work on through reckoning and practice. Link it to a finger and the app suggests one of its tasks."],
    twAddCh: ["أضف مجاهدة", "Add a challenge"], twChNone: ["لا شيء هنا بعد. اضغط «أضف» واكتب أمرًا واحدًا، مثل: «أرفع صوتي حين أتعب».", "Nothing here yet. Tap “Add” and write one thing, like “I raise my voice when I am tired”."],
    twNewCh: ["مجاهدة تعمل عليها", "A challenge to work on"], twPhCh: ["مثل: أن أصلي الفجر في وقته", "e.g. Praying Fajr on time"],
    twFingerCh: ["اربطها بإصبع، فنقترح عليك مهمة (إن شئت)", "Link it to a finger for a suggested task (if you like)"],
    twOver: ["تجاوزتها بفضل الله", "I overcame it, by Allah's grace"], twOverDone: ["✓ تجاوزتها بفضل الله", "✓ Overcome, by Allah's grace"],
    yeSub: ["تُختم السنة الهجرية {y}. نحرق صفحة المجاهدات، ثم نراجع نعم الله علينا في السنة ونشكره.", "The Hijri year {y} is closing. We burn the challenges page, then look back on Allah's blessings this year and thank Him."],
    yeBurn: ["احرق صفحة المجاهدات", "Burn the challenges page"],
    yeAsk: ["تُمحى صفحة المجاهدات كلها من هذا الجهاز، ولا رجوع فيها. ويبقى دفترك ونعمك.", "The whole challenges page is wiped from this device for good. Your notebook and your blessings remain."],
    khNote: ["سطر لك وحدك، يبقى سرًّا بينك وبين الله.", "A line for you alone, kept as a secret between you and Allah."]
  });
  Object.assign(UAF, {
    twWhy1: "ما الذي كان يشغل قلبكِ يوم الثلاثاء الماضي؟ أكثرنا لا يذكر. لو كتبتِه تلك الليلة لوجدتِه الآن بتفاصيله.",
    twWhy4: "والمحاسبة تبدأ من الورقة. اكتبي يومكِ كما جرى، دون أن تجمّليه: الكلمة التي ندمتِ عليها في الاجتماع، والمكالمة التي أجّلتِها، ولحظة شكرتِ فيها. حين ترينه مكتوبًا تعرفين أين تقفين منه.",
    twWhy5: "وبعد أيام تقرئين ما كتبتِ، فتجدين نعمًا من الله فاتكِ أن تشكريه عليها، ومواضع تجاهدين فيها نفسكِ. المجاهدات تُكتب في صفحتها، وهذه الصفحة تحترق في ختام السنة الهجرية فتبدأ السنة التالية خالية منها. أما الدفتر والنعم فتبقى لكِ.",
    twWhy6: "وكل ذلك لكِ وحدكِ.",
    twChSub: "ما تجاهدين فيه نفسكِ تكتبينه هنا، وتعملين عليه بالمحاسبة والعمل. اربطيه بإصبع، فيقترح عليكِ التطبيق مهمة من مهامه.",
    twAddCh: "أضيفي مجاهدة", twChNone: "لا شيء هنا بعد. اضغطي «أضف» واكتبي أمرًا واحدًا، مثل: «أرفع صوتي حين أتعب».", twNewCh: "مجاهدة تعملين عليها",
    twFingerCh: "اربطيها بإصبع، فنقترح عليكِ مهمة (إن شئتِ)", yeBurn: "احرقي صفحة المجاهدات",
    yeAsk: "تُمحى صفحة المجاهدات كلها من هذا الجهاز، ولا رجوع فيها. ويبقى دفتركِ ونعمكِ.", khNote: "سطر لكِ وحدكِ، يبقى سرًّا بينكِ وبين الله." });
  /* the Tadwin page, reordered (owner notes, 25 Nov 2026): write, my notebook, the blessings with small round actions
     (a blessing, a good deed, a hidden deed, «رأيت خيرًا»), «ما رآه أهلي فيّ» as a badge that opens a sheet, the challenges
     right under the blessings, and the evening reckoning closing the day */
  Object.assign(U, {
    twBlSub: ["اكتب كل خير رأيته في يومك، صغيرًا كان أو كبيرًا، واحمد الله عليه.", "Write down every good thing in your day, small or large, and thank Allah for it."],
    twQBl: ["نعمة", "Blessing"], twQDeed: ["حسنة", "Good deed"], twQKh: ["خبيئة", "Hidden deed"], twQSaw: ["رأيتُ خيرًا", "I saw good"], twQCh: ["أضف", "Add"],
    seenPill: ["ما رآه أهلي فيّ", "What my family saw"],
    eveLinkSub: ["دقيقة في آخر اليوم تنظر فيها إلى يومك بهدوء وإنصاف: تحمد الله على خيره، وتختار شيئًا واحدًا تعود إليه غدًا.", "A minute at the end of the day to look over it calmly and fairly: thank Allah for its good, and pick one thing to come back to tomorrow."]
  });
  Object.assign(UF, { twBlSub: "اكتبي كل خير رأيتِه في يومكِ، صغيرًا كان أو كبيرًا، واحمدي الله عليه.", twQSaw: "رأيتُ خيرًا",
    eveLinkSub: "دقيقة في آخر اليوم تنظرين فيها إلى يومكِ بهدوء وإنصاف: تحمدين الله على خيره، وتختارين شيئًا واحدًا تعودين إليه غدًا." });
  Object.assign(UAF, { twBlSub: "اكتبي كل خير رأيتِه في يومكِ، صغيرًا كان أو كبيرًا، واحمدي الله عليه.",
    eveLinkSub: "دقيقة في آخر اليوم تنظرين فيها إلى يومكِ بهدوء وإنصاف: تحمدين الله على خيره، وتختارين شيئًا واحدًا تعودين إليه غدًا." });
  Object.assign(U, {
    chT: ["قصص تختار فيها", "Stories where you choose"], chTag: ["تختار فيها", "You choose"], chOut: ["ما حدث", "What happened"],
    chTry: ["جرّب الاختيار الآخر", "Try the other choice"], chOn: ["تابع إلى الخاتمة", "On to the ending"], chEndT: ["الخاتمة", "The ending"],
    chToTasks: ["إلى مهام «{v}»", "To the tasks for “{v}”"], chFirst: ["اختيارك الأول", "Your first choice"], chAgain: ["اقرأ القصة من أولها", "Read the story again"]
  });
  Object.assign(U, {
    shareQr: ["يمسحه هاتف آخر بالكاميرا", "Scan it with another phone's camera"], shareQrAlt: ["رمز QR للرابط {v}", "QR code for {v}"],
    parT: ["صفحة للوالدين", "A page for parents"], trLink: ["التدريب على منهج سلّم اليد", "Training in the Tazkiya Hand Method"], trLinkK: ["للكبار: التدريب على المنهج", "For adults: training in the method"], parSub: ["ما التطبيق، والخصوصية، والتثبيت، والنسخة الاحتياطية", "What it is, privacy, installing, and backups"],
    bkFileT: ["نسخة تزكية الاحتياطية", "Tazkiya backup"],
    oldT: ["كتاباتي السابقة", "My earlier writing"], oldSub: ["ما كُتب في الدفتر الأول قبل 24 ديسمبر 2026.", "What was written in the first journal, before 24 December 2026."],
    oldWhere: ["محفوظ على هذا الجهاز دون عبارة سر، ويقرؤه من يفتح هذا الملف. ويدخل في النسخة الاحتياطية.", "Kept on this device without a passphrase, so anyone who opens this profile can read it. Backups include it."],
    oldSave: ["احفظ نسخة نصّية", "Save a text copy"], oldSaved: ["حُفظت النسخة", "Copy saved"], oldPages: ["الصفحات", "Pages"], oldDraft: ["مسودة لم تُحفظ", "A draft that was not saved"],
    itpT: ["ثبّت تزكية حتى يبقى تقدّمك", "Install Tazkiya so your progress stays"],
    itpSub: ["سفاري يمسح بيانات المواقع التي لم تُفتح أسبوعًا. على الشاشة الرئيسية يبقى تقدّمك محفوظًا.", "Safari clears the data of sites not opened for a week. On the Home Screen your progress stays saved."],
    itpTMac: ["احفظ تقدّمك", "Keep your progress"],
    itpSubMac: ["سفاري يمسح بيانات المواقع التي لم تُفتح أسبوعًا. احفظ نسخة احتياطية، أو أضف تزكية إلى Dock من قائمة «ملف».", "Safari clears the data of sites not opened for a week. Save a backup, or add Tazkiya to the Dock from the File menu."],
    bkRemT: ["احفظ نسخة احتياطية", "Save a backup"],
    bkRemSub: ["مضى أكثر من أسبوعين على آخر نسخة. النسخة ملف صغير يعيد التقدّم إن ضاع.", "It has been over two weeks since the last backup. A backup is a small file that brings your progress back if it is lost."],
    bkRemNever: ["لم تُحفظ نسخة بعد. النسخة ملف صغير يعيد التقدّم إن ضاع.", "No backup has been saved yet. A backup is a small file that brings your progress back if it is lost."],
    iosMove: ["لك تقدّم في سفاري؟ احفظ نسخة هناك، ثم استعدها هنا.", "Have progress in Safari? Save a backup there, then restore it here."],
    eveGcal: ["أضِف إلى تقويم جوجل", "Add to Google Calendar"], eveIcsOther: ["ملف لتقويم آخر", "A file for another calendar"],
    fxIos: ["على آيفون لا تُسمع الأصوات والهاتف على الصامت.", "On iPhone the sounds are silent while the phone is on silent mode."]
  });
  Object.assign(UF, { itpT: "ثبّتي تزكية حتى يبقى تقدّمك", itpSubMac: "سفاري يمسح بيانات المواقع التي لم تُفتح أسبوعًا. احفظي نسخة احتياطية، أو أضيفي تزكية إلى Dock من قائمة «ملف».",
    bkRemT: "احفظي نسخة احتياطية", itpTMac: "احفظي تقدّمك", iosMove: "لكِ تقدّم في سفاري؟ احفظي نسخة هناك، ثم استعيديها هنا.", eveGcal: "أضيفي إلى تقويم جوجل" });
  Object.assign(U, {
    moveT: ["انتقلت تزكية إلى tazkiya.family", "Tazkiya has moved to tazkiya.family"],
    moveB: ["تقدّمك محفوظ في هذا الجهاز على العنوان القديم. بضغطة واحدة ينتقل معك إلى العنوان الجديد داخل الرابط نفسه، دون أن يمرّ بأي خادم.", "Your progress is saved on this device under the old address. One tap carries it to the new address inside the link itself, without passing through any server."],
    moveGo: ["انقل تقدّمي وافتح الموقع الجديد", "Move my progress and open the new site"],
    moveBig: ["تقدّمك أكبر من أن ينتقل داخل الرابط. احفظ نسخة احتياطية، ثم افتح الموقع الجديد واستعدها من الإعدادات.", "Your progress is too large to travel inside the link. Save a backup, then open the new site and restore it from Settings."],
    moveOpen: ["افتح الموقع الجديد", "Open the new site"],
    moveInT: ["تقدّمك من العنوان القديم", "Your progress from the old address"],
    moveInAsk: ["انقل هذا التقدّم إلى هنا؟", "Bring this progress here?"],
    moveInOver: ["في هذا الموقع تقدّم محفوظ من قبل، والنقل يحلّ محله.", "This site already has saved progress; the move replaces it."],
    moveInYes: ["انقل التقدّم", "Move the progress"],
    moveHere: ["في هذا الجهاز تقدّم محفوظ، فلم يُنقل شيء فوقه. لنقل تقدّم آخر: احفظ نسخة احتياطية في الجهاز الآخر، ثم استعدها هنا من الإعدادات.", "This device already has saved progress, so nothing was moved over it. To bring other progress: save a backup on the other device, then restore it here from Settings."],
    moveBad: ["تعذّرت قراءة التقدّم المنقول. افتح العنوان القديم واحفظ نسخة احتياطية، ثم استعدها هنا من الإعدادات.", "The moved progress could not be read. Open the old address and save a backup, then restore it here from Settings."]
  });
  Object.assign(UF, { moveBig: "تقدّمك أكبر من أن ينتقل داخل الرابط. احفظي نسخة احتياطية، ثم افتحي الموقع الجديد واستعيديها من الإعدادات.",
    moveHere: "في هذا الجهاز تقدّم محفوظ، فلم يُنقل شيء فوقه. لنقل تقدّم آخر: احفظي نسخة احتياطية في الجهاز الآخر، ثم استعيديها هنا من الإعدادات.",
    moveBad: "تعذّرت قراءة التقدّم المنقول. افتحي العنوان القديم واحفظي نسخة احتياطية، ثم استعيديها هنا من الإعدادات." });
  Object.assign(UF, { chTry: "جرّبي الاختيار الآخر", chOn: "تابعي إلى الخاتمة", chAgain: "اقرئي القصة من أولها" });
  Object.assign(UA, {
    eveQ1: ["ارجع إلى يومك من أوله: أين ذهب أكثره؟", "Go back over your day from the morning: where did most of it go?"],
    eveQ1s: ["المس الإصبع الذي غلب على يومك.", "Touch the finger that ruled your day."],
    eveQ2: ["ما النعمة التي تشكر الله عليها اليوم؟", "Which blessing do you thank Allah for today?"], eveQ2ph: ["مثل: عافية في البدن، أو كلمة طيبة سمعتها", "e.g. good health, or a kind word I heard"],
    eveQ3s: ["قلها بحضور قلب، لما كان اليوم من تقصير، ثم المس.", "Say it with a present heart, for the day's shortcomings, then tap."],
    eveDone: ["تمّت محاسبة الليلة. نومًا هنيئًا.", "Tonight's reckoning is done. Sleep well."]
  });
  Object.assign(UA, {
    eveM: ["ما الذي فعلته اليوم وأنت راضٍ عنه؟", "What did you do today that you are glad of?"], eveMph: ["مثل: صبرت على زميل في نقاش صعب", "e.g. I was patient with a colleague in a hard discussion"],
    eveW: ["ما الموقف من اليوم الذي تريد أن تفعله غدًا بطريقة أحسن؟", "Which moment from today would you handle better tomorrow?"], eveWs: ["اكتبه إن شئت، ثم المس الإصبع الذي جاء منه.", "Write it if you like, then touch the finger it came from."],
    eveWph: ["مثل: قاطعت أخي قبل أن يكمل كلامه", "e.g. I cut my brother off before he finished"]
  });
  Object.assign(UAF, { eveM: "ما الذي فعلتِه اليوم وأنتِ راضية عنه؟", eveW: "ما الموقف من اليوم الذي تريدين أن تفعليه غدًا بطريقة أحسن؟", eveWs: "اكتبيه إن شئتِ، ثم المسي الإصبع الذي جاء منه." });
  Object.assign(UAF, { eveQ1: "ارجعي إلى يومكِ من أوله: أين ذهب أكثره؟", eveQ1s: "المسي الإصبع الذي غلب على يومك.", eveQ2: "ما النعمة التي تشكرين الله عليها اليوم؟", eveQ3s: "قوليها بحضور قلب، لما كان اليوم من تقصير، ثم المسي.", eveDone: "تمّت محاسبة الليلة. نومًا هنيئًا." });
  /* the stage page as cards (owner notes after trying it on a phone, 23 Nov 2026) */
  Object.assign(U, {
    rolesH: ["قدوتنا", "Our role models"],
    readKinds: ["ثلاثة ألوان من القراءة، تختار منها ما يناسب وقتك.", "Three kinds of reading: pick the one that suits your time."],
    kBooks: ["كتب بفصول", "Chapter books"], kBooksD: ["قصة طويلة تُقرأ فصلًا فصلًا على أيام.", "A longer story, read a chapter at a time over several days."],
    tagWorld: ["من حكايات العالم", "World tales"], tagWisdom: ["من تجارب العالم", "From the world's experience"],
    kShort: ["قصص قصيرة", "Short stories"], kShortD: ["كل قصة تُقرأ في دقائق، وفي آخرها أسئلة عنها.", "Each one takes a few minutes and ends with questions about it."],
    kChoice: ["ماذا تفعل لو كنت في القصة؟", "What would you do in the story?"],
    kChoiceD: ["تقرأ موقفًا قصيرًا، ثم تختار ما يفعله البطل، وترى ما يحدث بعد اختيارك.", "Read a short situation, choose what the hero does, and see what happens next."],
    chGo: ["اقرأ واختر", "Read and choose"], chAgainGo: ["اختر من جديد", "Choose again"],
    quizWhy: ["بعد أن تقرأ قصة، أجب عن أسئلتها لتعرف ما فهمت منها. والقصة وأسئلتها ومهمتها تضيء مفصلًا في يدك.", "After you read a story, answer its questions to see what you understood. A story, its questions and its task light up a joint of your hand."],
    quizOn: ["أسئلة عن", "Questions on"], qDone: ["أجبت {a} من {b}", "{a} of {b} answered"], quizAll: ["كل أسئلة المرحلة معًا", "All of this stage's questions together"],
    qSrc: ["السؤال عن", "This question is about"]
  });
  Object.assign(UF, { readKinds: "ثلاثة ألوان من القراءة، تختارين منها ما يناسب وقتك.", kChoice: "ماذا تفعلين لو كنتِ في القصة؟", kChoiceD: "تقرئين موقفًا قصيرًا، ثم تختارين ما يفعله البطل، وترين ما يحدث بعد اختيارك.",
    chGo: "اقرئي واختاري", chAgainGo: "اختاري من جديد", quizWhy: "بعد أن تقرئي قصة، أجيبي عن أسئلتها لتعرفي ما فهمتِ منها. والقصة وأسئلتها ومهمتها تضيء مفصلًا في يدك.", qDone: "أجبتِ {a} من {b}" });
  Object.assign(UA, {
    kBooksD: ["كتاب يُقرأ فصلًا فصلًا على أيام.", "A book read a chapter at a time over several days."],
    kShort: ["مقالات وقصص قصيرة", "Short articles and stories"], kShortD: ["كل واحدة تُقرأ في دقائق، وفي آخرها أسئلة عنها.", "Each one takes a few minutes and ends with questions about it."],
    quizWhy: ["بعد كل قراءة أسئلة قصيرة عنها، تعرف بها ما فهمت منها. والقصة وأسئلتها ومهمتها تضيء مفصلًا في يدك.", "Each reading has a few questions about it, to see what you took from it. A story, its questions and its task light up a joint of your hand."]
  });
  Object.assign(UAF, { quizWhy: "بعد كل قراءة أسئلة قصيرة عنها، تعرفين بها ما فهمتِ منها. والقصة وأسئلتها ومهمتها تضيء مفصلًا في يدك." });
  /* sign-in, the language toggle and the settings (same notes) */
  Object.assign(U, {
    setT: ["الحساب والإعدادات", "Account and settings"], accHomeT: ["احفظ تقدّم أسرتك", "Keep your family's progress safe"],
    accWhy1: ["يبقى محفوظًا إن ضاع الجهاز أو تغيّر", "It stays safe if a device is lost or replaced"], accWhy2: ["يصل إلى أجهزة الأسرة كلها", "It reaches every device in the family"],
    accWhy3: ["حساب واحد للوالد، والأبناء ملفات داخله", "One account for the parent, with the children as profiles inside it"],
    gSign: ["تسجيل الدخول باستخدام Google", "Sign in with Google"], accLater: ["المتابعة على هذا الجهاز فقط", "Continue on this device only"],
    peopleT: ["أفراد الأسرة", "Family members"], avT: ["الصورة", "Picture"], avG: ["صورتي في جوجل", "My Google picture"],
    avcat: ["قطة", "Cat"], avlion: ["شبل", "Lion cub"], avowl: ["بومة", "Owl"], avrabbit: ["أرنب", "Rabbit"], avfalcon: ["صقر", "Falcon"], avturtle: ["سلحفاة", "Turtle"], avman: ["رجل", "Man"], avwoman: ["امرأة", "Woman"], owner: ["صاحب الحساب", "Account holder"], famAddS: ["إضافة", "Add"], profOfP: ["ملف {p}", "{p}'s profile"],
    sGender: ["ولد أم بنت", "Boy or girl"], fxSndS: ["أصوات اللمس", "Touch sounds"], fxHapS: ["اهتزاز خفيف", "Light vibration"], moreT: ["المزيد", "More"]
  });
  Object.assign(UA, { sGender: ["رجل أم امرأة", "Man or woman"] });
  // the age group as one segmented control (owner decision, 24 Nov 2026): short labels, one helper line that follows the choice
  Object.assign(U, {
    agChildH: ["قصص وأمثلة من يوم الطفل في البيت والمدرسة.", "Stories and examples from a child's day at home and school."],
    agTeenH: ["المسار نفسه، والكتب الأنسب لهذا العمر أولًا.", "The same path, with the books best suited to this age first."],
    agAdultH: ["من 18 سنة: أمثلة من العمل والبيت والعبادة.", "18 and over: examples from work, home and worship."]
  });
  const GRPA = { child: "4-12", teen: "13-17", adult: "" };
  const CHILD_AGE_OPTIONS = [["4-8", "4-8", 1], ["9-14", "9-12", 1]];
  // one tap: the segment lights up and the helper line changes at once; cur "" = nothing chosen yet (helper shows `idle`)
  const grpSeg = (act, cur, idle) => `<div class="segc wide grpseg" role="group" aria-label="${esc(u("agT"))}">${GRPS.map(g => { const on = cur === g;
      return `<button class="${on ? "on" : ""}" data-act="${act}" data-g="${g}" aria-pressed="${on}"><span class="gn">${esc(u(GRPK[g]))}</span>${GRPA[g] ? `<span class="ga" dir="ltr">${GRPA[g]}</span>` : ""}</button>`; }).join("")}</div>
    <p class="grp-help" aria-live="polite">${esc(cur ? u(GRPK[cur] + "H") : (idle || ""))}</p>`;
  // shows the tapped segment and its helper line before the sheet moves on
  const grpMark = el => { const box = el.closest(".grpseg"); if (!box) return;
    box.querySelectorAll("button").forEach(b => { const on = b === el; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    const h = box.nextElementSibling; if (h && h.classList.contains("grp-help")) h.textContent = u(GRPK[el.dataset.g] + "H"); };
  let grpBusy = 0;
  const qN = n => L() === "ar" ? (n === 1 ? "سؤال واحد" : n === 2 ? "سؤالان" : n <= 10 ? `${n} أسئلة` : `${n} سؤالًا`) : `${n} question${n === 1 ? "" : "s"}`;
  const svgI = p => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
  const IC = {
    book: svgI('<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z"/><path d="M12 6.5V19"/>'),
    story: svgI('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h4"/>'),
    fork: svgI('<path d="M12 21v-6"/><path d="M12 15 7 9V4"/><path d="M12 15l5-6V4"/><path d="M5 6l2-2 2 2M15 6l2-2 2 2"/>'),
    clock: svgI('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    chev: svgI('<path d="M9 6l6 6-6 6"/>')
  };
  const ED_KEYS = new Set(["edT", "edKids", "edAdult", "edNote", "edAskT", "edAskB", "edKidsD", "edAdultD", "edSwitched"]); // shared by both editions
  const u = k => {
    const ar = L() === "ar", f = ar && GEN() === "f";
    let s;
    if (UA[k] && (ADU() || ED_KEYS.has(k))) s = (f && UAF[k]) || UA[k][ar ? 0 : 1];
    else s = (f && UF[k]) || (U[k] || ["", ""])[ar ? 0 : 1];
    return (s || "").split("{n}").join(NAME());
  };
  const AR = o => (GEN() === "f" && o.ar_f != null ? o.ar_f : o.ar);
  // a task written in two versions by age (owner's decision, 1 Dec 2026): a48 for 4-8, a914 for 9-14; other ages read the base text
  const ageV = o => (o && (o.a48 || o.a914) && !ADU() ? (S.age === "4-8" ? o.a48 : S.age === "9-14" ? o.a914 : null) || o : o);
  const t = o => { if (o?.id === "human-t2" && !ADU()) return promiseText(S); o = ageV(o); return o == null ? "" : typeof o === "string" ? o : L() === "ar" ? (AR(o) != null ? AR(o) : (o.en != null ? o.en : "")) : (o.en != null ? o.en : (AR(o) != null ? AR(o) : "")); };
  const ageRank = r => (!S.age ? 0 : r.ages === S.age ? 0 : (r.ages === "all" || !r.ages) ? 1 : 2);
  const byAge = list => S.age ? list.map((r, i) => [r, i]).sort((a, b) => ageRank(a[0]) - ageRank(b[0]) || a[1] - b[1]).map(x => x[0]) : list;
  const NAME = () => nameOf(P.active, S);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (pair, o) => { let s = Array.isArray(pair) ? pair[L() === "ar" ? 0 : 1] : pair; Object.keys(o).forEach(k => { s = s.split("{" + k + "}").join(o[k]); }); return s; };
  const nm = id => t(C.stages[id].name);
  const isStage = id => typeof id === "string" && ORDER.includes(id) && Object.prototype.hasOwnProperty.call(C.stages, id);
  const fing = id => { const f = fingerOf(id); return f ? t(FINGER[f]) : u("rightHandWord"); };
  const BK = () => (L() === "ar" ? "→" : "←");
  function move(a, b, n, mix = S.mix) { const k = Math.max(0, Math.min(n, mix[a])); mix[a] -= k; mix[b] += k; return k; }
  function ev(e) { S.ev = (S.ev || []).concat([Object.assign({ t: Date.now() }, e)]).slice(-500); }
  function log(e) { S.hist.unshift(Object.assign({ t: Date.now() }, e)); S.hist = S.hist.slice(0, 30); if (e && e.a && e.b) ev({ k: "mv", a: e.a, b: e.b, n: e.n || 1 }); }

  function scoreQuiz(stage, ok, id, state = S) {
    (state.questionStage ||= {})[id] = stage;
    const moves = [];
    const mv = (a, b, n) => { const k = move(a, b, n, state.mix); if (k) moves.push({ a, b, n: k }); return k; };
    if (ok) {
      let need = 1; // a right answer lifts one point, a done task two (owner's decision, 1 Dec 2026: the deed weighs more than knowing)
      if (LOWER.includes(stage)) need -= mv(stage, "human", need);
      if (stage === "sabiq") need -= mv("human", "sabiq", need);
      for (const s of LOWER) { if (need <= 0) break; need -= mv(s, "human", need); }
      if (need > 0) mv("human", "sabiq", need);
    } else {
      if (LOWER.includes(stage)) { if (!mv("human", stage, 1)) mv("sabiq", stage, 1); }
      else if (!mv("sabiq", "human", 1)) mv("human", "monkey", 1);
    }
    return moves;
  }
  function scoreTask(stage, id, state = S) {
    (state.taskStage ||= {})[id] = stage;
    // a confirmed task lifts two points: out of its own lower stage, else out of the lowest filled ones, else human toward sabiq
    const moves = [], mv = (a, b, n) => { const k = move(a, b, n, state.mix); if (k) moves.push({ a, b, n: k }); return k; };
    let need = 2;
    for (const s of LOWER.includes(stage) ? [stage].concat(LOWER) : LOWER) { if (need <= 0) break; need -= mv(s, "human", need); }
    if (need > 0) mv("human", "sabiq", need);
    return moves;
  }
  const moveText = () => u("moved");

  // climbing feedback: a quiet ink bloom on the finger that rose, with one warm line
  function climb(moves) {
    const up = (moves || []).find(m => ORDER.indexOf(m.b) > ORDER.indexOf(m.a));
    if (!up) return false;
    const b = up.b, after = S.mix[b], before = after - up.n, f = fingerOf(b); setTimeout(() => FX("rise"), 220);
    const deg = Math.floor(after / 10) > Math.floor(before / 10);
    const fn = f ? t(FINGER[f]) : u("rightHandWord");
    const rr = route(), kidsBook = rr.name === "chapter" && (bookOf(rr.id) || {}).picture === true;
    const line = kidsBook ? u("climbSmall") : fmt(deg ? (L() === "ar" && GEN() === "f" ? UF.climbDeg : U.climbDeg) : (L() === "ar" && GEN() === "f" ? UF.climbStep : U.climbStep), { f: fn, s: nm(b) });
    const R = !f, g = R ? GR.thumb : GF[f], src = R ? "assets/right-hand-virtues.webp" : "assets/hand.webp";
    const old = document.querySelector(".climb"); if (old) old.remove();
    // The floating hand can cover an explanation and Next on small phones.
    if (["quiz","read","chapter"].includes(rr.name)) {
      const feedback = rr.name === "chapter" ? null : view.querySelector(".fb.ok");
      if (feedback) {
        const note = document.createElement("span");
        note.className = "climb-note"; note.textContent = line; feedback.appendChild(note);
        feedback.scrollIntoView({block:"nearest"});
      }
      return true;
    }
    const d = document.createElement("div"); d.className = "climb"; d.setAttribute("aria-hidden", "true");
    d.innerHTML = `<div class="mini"><img src="${src}" alt=""><svg viewBox="0 0 1448 1086" aria-hidden="true">
      <circle class="bloom" cx="${g.chip[0]}" cy="${g.chip[1]}" r="120" fill="${G[b].color}"/>
      <circle class="bloom b2" cx="${g.chip[0]}" cy="${g.chip[1]}" r="120" fill="none" stroke="#24364b" stroke-width="10"/></svg></div>
      <p>${esc(line)}</p>`;
    document.body.appendChild(d); say(d.textContent.trim().replace(/\s+/g, " "));
    let reduce = false; try { reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    const bye = () => { d.classList.add("out"); setTimeout(() => d.remove(), 450); document.removeEventListener("pointerdown", bye, true); };
    setTimeout(() => document.addEventListener("pointerdown", bye, true), 50);
    setTimeout(bye, reduce ? 3200 : 3000);
    return true;
  }
  // one polite live region present from the start: screen readers miss a region that appears already filled
  const srLive = document.createElement("div"); srLive.className = "vh"; srLive.setAttribute("aria-live", "polite"); srLive.id = "srLive";
  document.body.appendChild(srLive);
  function say(msg) { srLive.textContent = ""; setTimeout(() => { srLive.textContent = msg; }, 60); }
  function toast(msg, ms) {
    const old = document.querySelector(".toast"); if (old) old.remove();
    const d = document.createElement("div"); d.className = "toast" + (ms ? " long" : ""); d.setAttribute("aria-hidden", "true"); d.textContent = msg;
    document.body.appendChild(d); setTimeout(() => d.remove(), ms || 2700); say(msg);
  }

  // returning on a later day: a warm welcome only, the mix never changes for being away (owner decision, 17 Nov)
  const WELCOME_BACK = !!S.last && S.last < today();
  S.last = today(); save();

  /* ---------- the hand ---------- */
  const mx = x => 1448 - x;
  const mpoly = (poly, R) => R ? poly.split(" ").map(p => { const [x, y] = p.split(",").map(Number); return mx(x) + "," + y; }).join(" ") : poly;
  const mpt = (p, R) => R ? [mx(p[0]), p[1]] : p;
  function targetColor(tg, f) {
    if (!tg) return "#b9b2a6";
    if (G[tg]) return G[tg].color;
    if (tg === "slot") return "#b9b2a6";
    return VCOL[f];
  }
  function targetLabel(tg) {
    if (G[tg]) return nm(tg);
    if (tg === "slot") return u("slotT");
    if (tg === "prophets") return u("prophetsT");
    const v = findVirtue(String(tg).slice(2)); return v ? t(v.name) : "";
  }
  // o: side "L"|"R", selF (finger), deg, chips, interactive, focusF
  // Right hand of virtues: its own illustration (assets/right-hand-virtues.webp, 1448x1086), measured in its own coordinates
  const GR = {
    thumb:  { poly: [[520, 360], [860, 100], [990, 160], [720, 400]], cap: { x: 570, y: 180, w: 390, h: 124, rot: -30 }, chip: [905, 165], degs: [[690, 300], [860, 200]] },
    index:  { poly: [[760, 372], [1362, 368], [1362, 522], [760, 540]], cap: { x: 850, y: 380, w: 505, h: 112, rot: -1 }, chip: [1290, 430], degs: [[960, 440], [1110, 435], [1260, 430]] },
    middle: { poly: [[800, 540], [1418, 536], [1418, 672], [800, 672]], cap: { x: 860, y: 545, w: 548, h: 110, rot: 0 }, chip: [1340, 600], degs: [[980, 600], [1150, 600], [1320, 600]] },
    ring:   { poly: [[800, 672], [1402, 672], [1402, 812], [800, 812]], cap: { x: 850, y: 690, w: 540, h: 115, rot: 0 }, chip: [1325, 748], degs: [[970, 748], [1140, 748], [1310, 748]] },
    little: { poly: [[780, 812], [1312, 812], [1312, 958], [780, 958]], cap: { x: 830, y: 818, w: 470, h: 118, rot: 0 }, chip: [1235, 877], degs: [[930, 877], [1080, 877], [1225, 877]] }
  };
  const RLIGHT = [990, 160];
  function handX(o) {
    o = Object.assign({ side: "L", selF: null, deg: -1, chips: true, interactive: true, focusF: null, reveal: false, map: null, light: null, degs: true }, o);
    const R = o.side === "R", geo = f => (R ? GR[f] : GF[f]), map = o.map || (MAPS[MODE()][o.side]) || MAPS.one.L, uid = o.side + Math.random().toString(36).slice(2, 7);
    const lightOn = o.light != null ? o.light : (R || MODE() === "one");
    let s = `<svg viewBox="0 0 1448 1086" preserveAspectRatio="xMidYMid meet" aria-hidden="${o.interactive ? "false" : "true"}">
      <defs><filter id="rough${uid}"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7"/></filter>
      <radialGradient id="glowg${uid}"><stop offset="0" stop-color="#f6c65a" stop-opacity=".55"/><stop offset=".45" stop-color="#f6c65a" stop-opacity=".18"/><stop offset="1" stop-color="#f6c65a" stop-opacity="0"/></radialGradient>`;
    if (o.focusF) s += `<filter id="soft${uid}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="26"/></filter>
      <mask id="veilm${uid}"><rect width="1448" height="1086" fill="#fff"/><polygon points="${mpoly(geo(o.focusF).poly, false)}" fill="#000" filter="url(#soft${uid})"/></mask>`;
    s += `</defs>`;
    if (lightOn) s += `<circle class="glow" cx="${R ? RLIGHT[0] : 470}" cy="${R ? RLIGHT[1] : 95}" r="170" fill="url(#glowg${uid})" pointer-events="none"/>`;
    if (o.focusF) s += `<rect width="1448" height="1086" fill="#fbe9d6" opacity=".62" mask="url(#veilm${uid})"/>`;
    if (o.selF) {
      const f = o.selF, g = geo(f), c = g.cap, x = c.x, rot = c.rot, cx = x + c.w / 2, cy = c.y + c.h / 2;
      s += (R ? `<rect class="tint" x="${x + 4}" y="${c.y + 4}" width="${c.w - 8}" height="${c.h - 8}" rx="${(c.h - 8) / 2}" transform="rotate(${rot} ${cx} ${cy})" fill="${targetColor(map[f], f)}"/>` : `<polygon class="tint" points="${mpoly(g.poly, false)}" fill="${targetColor(map[f], f)}"/>`) + `
        <rect class="ring on" x="${x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="${c.h / 2}" transform="rotate(${rot} ${cx} ${cy})"
        stroke="#24364b" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" filter="url(#rough${uid})"/>
        <rect class="ring on two" x="${x - 7}" y="${c.y - 6}" width="${c.w + 12}" height="${c.h + 11}" rx="${(c.h + 11) / 2}" transform="rotate(${rot - 0.8} ${cx} ${cy})"
        stroke="#24364b" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" filter="url(#rough${uid})"/>`;
    }
    if (o.hintF) {
      const g = geo(o.hintF), c = g.cap, cx = c.x + c.w / 2, cy = c.y + c.h / 2;
      s += `<rect class="tour-ring" x="${c.x - 10}" y="${c.y - 9}" width="${c.w + 20}" height="${c.h + 18}" rx="${(c.h + 18) / 2}" transform="rotate(${c.rot} ${cx} ${cy})" pointer-events="none"/>`;
    }
    if (o.interactive) {
      if (lightOn) s += `<circle class="summit" cx="${R ? RLIGHT[0] : 470}" cy="${R ? RLIGHT[1] - 10 : 80}" r="95" data-act="summit" role="button" tabindex="0" aria-label="${esc(u("summitT"))}"/>`;
      FINGERS.forEach(f => {
        s += `<polygon class="hit" points="${mpoly(geo(f).poly, false)}" data-act="finger" data-side="${o.side}" data-f="${f}" role="button" tabindex="0" aria-label="${esc(t(FINGER[f]) + ": " + targetLabel(map[f]))}"/>`;
      });
    }
    FINGERS.forEach(f => {
      const g = geo(f), tg = map[f];
      if (o.degs && (o.selF === f || o.focusF === f) && G[tg]) {
        g.degs.forEach((p0, i) => {
          if (i >= (C.stages[tg].degrees.length || g.degs.length)) return;
          const p = mpt(p0, false), act = o.deg === i;
          s += `<g class="deg" ${o.interactive ? `data-act="deg" data-s="${tg}" data-side="${o.side}" data-i="${i}" role="button" tabindex="0"` : ""} aria-label="${esc((C.stages[tg].degrees[i] ? t(C.stages[tg].degrees[i].name) : ""))}">
            <circle cx="${p[0]}" cy="${p[1]}" r="${act ? 30 : 24}" fill="${act ? "#24364b" : "#fcf6ee"}"/>
            <text x="${p[0]}" y="${p[1] + 9}" text-anchor="middle" direction="ltr" style="fill:${act ? "#fcf6ee" : "#24364b"}">${i + 1}</text></g>`;
        });
      } else if (o.chips && G[tg] && o.selF !== f) {
        const fill = jointFill(tg);
        g.degs.forEach((p0, i) => { if (i >= fill.length) return; const p = mpt(p0, false); s += `<g class="jnt${fill[i] === 1 ? " lit" : ""}" pointer-events="none">${jointMark(p[0], p[1], fill[i], targetColor(tg, f))}</g>`; });
      }
    });
    s += `</svg>`;
    const src = `assets/${R ? "right-hand-virtues" : "hand"}.webp`;
    return `<div class="handbox ${R ? "rside" : ""}"><div class="hand ${R ? "right" : ""} ${o.reveal ? "revealing" : ""}"><img src="${src}" alt="${esc(u(R ? "rightT" : "helloSub"))}" draggable="false" decoding="async"${R ? ' loading="lazy"' : ""}>${o.reveal ? `<div class="inkveil" aria-hidden="true"></div>` : ""}${s}</div></div>`;
  }
  // stage-keyed wrapper used by stage, sign and card pages
  function hand(o) {
    o = Object.assign({ chips: true, sel: null, deg: -1, interactive: true, focus: null }, o);
    const f = o.focus || o.sel;
    if (f && !fingerOf(f) && MODE() !== "one") return handX({ side: "R", chips: false, interactive: false });
    return handX({ side: "L", selF: o.sel ? fingerOf(o.sel) : null, deg: o.deg, chips: o.chips, interactive: o.interactive, focusF: o.focus ? fingerOf(o.focus) : null });
  }

  /* ---------- sheet ---------- */
  const sheet = document.getElementById("sheet"), scrim = document.getElementById("scrim");
  let sheetState = null; // {kind, s, i}
  let closeT = 0;
  function openSheet(html, st) {
    clearTimeout(closeT);
    document.body.classList.remove("intro-open");
    const sfk = !sheet.hidden && sheetState && st && sheetState.kind === st.kind ? focusKey(sheet) : null;
    sheet.classList.remove("tall", "movefull"); sheet.classList.toggle("edition-picker", st?.kind === "intro"); sheet.classList.toggle("expanded", !!(st && st.expanded)); sheetState = st; sheet.innerHTML = `<button class="grab" data-act="sheetmore" aria-label="${esc(u("more"))}" tabindex="-1"></button><button class="x" data-act="close" aria-label="${esc(u("close"))}">×</button>` + html;
    sheet.hidden = false; scrim.hidden = !(st && st.kind === "pin"); sheet.classList.remove("closing"); document.body.classList.add("sheet-open"); sheetPush();
    setInert(!(st && HAND_SHEETS.includes(st.kind)));
    if (st && ["stage", "virtue", "slot", "prophets"].includes(st.kind) && !st.expanded) keepHandInView();
    const hd = sheet.querySelector("h2"); if (hd) { hd.id = "sheetT"; hd.tabIndex = -1; sheet.setAttribute("aria-labelledby", "sheetT"); } else sheet.removeAttribute("aria-labelledby");
    const ae = document.activeElement; if (ae && ae !== document.body && ae !== view && !sheet.contains(ae)) rememberFocus(ae);
    a11yAfter(sheet, sfk);
    setTimeout(() => { const f = hd || sheet.querySelector(".btn, button, a"); if (f && !sheet.contains(document.activeElement)) f.focus({ preventScroll: true }); }, 50);
  }
  /* keyboard focus across a redraw (a11y audit, 1 Dec 2026): the control that had focus gets it back; if it is gone or now
     disabled (an answered option), the answer's feedback, else the page heading, so Tab goes on from where the person was */
  const FKEYS = ["side", "f", "s", "i", "k", "v", "q", "g", "a", "p", "e", "d", "m", "n", "id"];
  function focusKey(host) {
    const ae = document.activeElement;
    if (!ae || ae === document.body || !host.contains(ae)) return null;
    if (ae.id) return "#" + CSS.escape(ae.id);
    if (ae.dataset && ae.dataset.act) return `[data-act="${CSS.escape(ae.dataset.act)}"]` + FKEYS.filter(k => ae.dataset[k] != null).map(k => `[data-${k}="${CSS.escape(ae.dataset[k])}"]`).join("");
    if (ae.getAttribute && ae.getAttribute("href")) return `a[href="${CSS.escape(ae.getAttribute("href"))}"]`;
    return "";
  }
  function a11yAfter(host, fk) {
    // right and wrong are not told by colour alone
    host.querySelectorAll(".opt.right, .opt.wrong").forEach(o => { if (!o.querySelector(".vh")) o.insertAdjacentHTML("beforeend", `<span class="vh"> (${esc(u(o.classList.contains("right") ? "optRight" : "optMine"))})</span>`); });
    host.querySelectorAll('.fb[role="status"]').forEach(f => { f.tabIndex = -1; });
    if (fk == null) return;
    let n = null; try { n = fk ? host.querySelector(fk) : null; } catch (e) {}
    if (!n || n.disabled || n.offsetParent === null) n = host.querySelector('.fb[role="status"]') || null;
    if (!n) { const h = host.querySelector("h1, h2"); if (h) { if (!h.hasAttribute("tabindex")) h.tabIndex = -1; n = h; } }
    if (n) try { n.focus({ preventScroll: true }); } catch (e) {}
  }
  let lastFocus = null, lastFocusSel = null;
  function rememberFocus(el) { lastFocus = el; lastFocusSel = el.dataset && el.dataset.act ? `[data-act="${el.dataset.act}"]` + ["side", "f", "s", "i"].filter(k => el.dataset[k] != null).map(k => `[data-${k}="${el.dataset[k]}"]`).join("") : null; }
  const focusables = () => [...sheet.querySelectorAll('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])')].filter(e => e.offsetParent !== null);
  const HAND_SHEETS = ["stage", "virtue", "slot", "prophets", "summit", "tour", "joint"];
  function setInert(on) { ["view", "tabs"].forEach(id => { const e = document.getElementById(id); if (e) e.inert = !!on; }); }
  /* the phone's back button closes an open sheet (owner's decision, 1 Dec 2026): opening one adds a history entry on the same
     address. Closing it from the page only marks that entry as left behind (no step back of our own, which could undo a
     navigation that follows at once); when back is then pressed on it, the press lands on the same page, so the step the
     person meant is taken for them */
  let staleAt = null; // the address of the entry a closed sheet left behind, while it is the current one
  const onSheetEntry = () => !!(history.state && history.state.tzSheet);
  function sheetPush() {
    if (onSheetEntry()) return;
    try { if (history.state && history.state.tzStale) history.replaceState(Object.assign({}, history.state, { tzStale: 0, tzSheet: 1 }), "");
      else history.pushState(Object.assign({}, history.state, { tzSheet: 1, tzStale: 0 }), ""); staleAt = null; } catch (e) {}
  }
  function sheetUnpush() { if (onSheetEntry()) try { history.replaceState(Object.assign({}, history.state, { tzSheet: 0, tzStale: 1 }), ""); staleAt = location.hash; } catch (e) {} }
  window.addEventListener("popstate", e => {
    const st = e.state || {}, was = staleAt, open = !sheet.hidden && !sheet.classList.contains("closing");
    staleAt = !open && (st.tzStale || st.tzSheet) ? location.hash : null;
    if (open) { closeSheet(true); return; }
    if (was !== null && was === location.hash && !st.tzStale && !st.tzSheet) history.back();
  });
  function closeSheet(fromBack) {
    if (sheet.hidden) return;
    if (fromBack !== true) sheetUnpush();
    setInert(false);
    sheet.classList.add("closing"); scrim.hidden = true; document.body.classList.remove("sheet-open", "intro-open");
    const back = sheet.contains(document.activeElement), lf0 = lastFocus, sel0 = lastFocusSel; lastFocus = null;
    clearTimeout(closeT); closeT = setTimeout(() => { sheet.hidden = true; sheet.classList.remove("closing"); }, 300);
    const was = sheetState; sheetState = null;
    // closing the age-group question without an answer is not having seen the introduction: the next open asks again (owner's decision, 30 Nov 2026)
    if (was && ["stage", "virtue", "slot", "prophets"].includes(was.kind) && handRoute()) { homeSel = null; homeDeg = -1; render(true); }
    if (was && was.kind === "who" && !S.intro) setTimeout(introSheet, 330); // closing the «who» sheet still leads to the story
    if (was && was.kind === "joint") { HM.d = -1; HM.story = false; if (handRoute()) render(true); }
    if (back) { let lf = lf0 && document.contains(lf0) ? lf0 : (sel0 ? view.querySelector(sel0) : null); (lf || view).focus({ preventScroll: true }); }
  }
  function degList(id, sel) {
    return `<ol class="degs">${C.stages[id].degrees.map((d, i) => `<li class="${i === sel ? "sel" : ""}"><span class="num">${i + 1}</span><div><b>${esc(t(d.name))}</b><span>${esc(t(d.desc))}</span>${d.turnName ? `<span class="turn">${esc(fmt(U.turnTo, { x: t(d.turnName) }))}</span>` : ""}</div></li>`).join("")}</ol>`;
  }
  /* the two doors of a stage (23 Nov 2026): blue «افهم وتعلّم» → #/stage/<id>, green «إلى العمل» → #/stage/<id>/work.
     The same component, words and colours in the finger sheet, the Tasks list and at the top of both stage pages;
     on a stage page the open door is marked (aria-current) and the other one switches. */
  function workUrl(id, i) { return "#/stage/" + id + "/work" + (i != null ? "/t" + i : ""); }
  const DOOR_IC = {
    learn: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z"/><path d="M12 6.5v13"/></svg>',
    work: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="m8 12.3 2.7 2.7L16.2 9.4"/></svg>'
  };
  function door(id, k, cur, full) {
    const on = cur === k, L1 = k === "learn" ? "doorLearn" : "doorWork";
    return `<a class="door ${k}${on ? " on" : ""}${full ? " full" : ""}" href="${k === "learn" ? "#/stage/" + id : workUrl(id)}" data-act="go"${on ? ' aria-current="page"' : ""}>
      <span class="dic">${DOOR_IC[k]}</span><span class="dtx"><b>${esc(u(L1))}</b><span>${esc(u(L1 + "Sub"))}</span></span></a>`;
  }
  function doors(id, cur) { return `<nav class="doors${cur ? " here" : ""}" aria-label="${esc(nm(id) + ": " + u("navDoors"))}">${door(id, "learn", cur)}${door(id, "work", cur)}</nav>`; }
  function stageSheet(id, i) {
    const st = C.stages[id];
    openSheet(`<div class="meta"><span>${esc(fing(id))}</span><span>·</span><span>${esc(jointText(id))}</span></div>
      <h2 class="h" style="color:${G[id].color === "#e6af3f" ? "#a8770f" : G[id].color === "#8f8f8a" ? "#5f5f5a" : G[id].color}">${esc(nm(id))}</h2>
      <p class="short${i >= 0 && st.degrees[i] && st.degrees[i].looks ? " degmode" : ""}">${esc(t(st.short))}</p>
      <ul class="dchips">${st.degrees.map((d, k) => `<li class="${k === i ? "sel" : ""}"><span class="num">${k + 1}</span>${esc(t(d.name))}</li>`).join("")}</ul>
      ${i >= 0 && st.degrees[i] ? `<p class="desc">${esc(t(st.degrees[i].desc))}</p>${degDetail(id, i)}` : ""}
      ${i >= 0 && st.degrees[i] && st.degrees[i].looks ? "" : doors(id)}`, { kind: "stage", s: id, i, expanded: sheetExpandNext });
    sheetExpandNext = false; sheet.classList.toggle("degsheet", i >= 0 && !!(st.degrees[i] && st.degrees[i].looks));
  }
  let DQ = null; // degree question state {id, sq, picked}
  let sheetExpandNext = false;
  // keep the tapped finger (its pen ring) in view above the sheet
  function keepHandInView() {
    requestAnimationFrame(() => {
      if (sheet.hidden || sheet.classList.contains("expanded")) return;
      const ring = view.querySelector(".hand .ring.on") || view.querySelector(".hand .tint");
      const box = ring ? ring.getBoundingClientRect() : null; if (!box || !box.height) return;
      const top = 56, bottom = window.innerHeight - sheet.getBoundingClientRect().height;
      const want = top + (bottom - top) * 0.5, now = box.top + box.height / 2;
      window.scrollTo({ top: Math.max(0, window.scrollY + now - want), behavior: RMO() ? "auto" : "smooth" });
    });
  }
  function setExpanded(on) {
    sheet.classList.toggle("expanded", on); if (sheetState) sheetState.expanded = on;
    const b = sheet.querySelector(".more-btn"); if (b) { b.setAttribute("aria-expanded", on); b.innerHTML = `${esc(u(on ? "less" : "moreS"))} <span aria-hidden="true">${on ? "▴" : "▾"}</span>`; }
    if (on) { const m = sheet.querySelector(".sheet-more"); if (m) setTimeout(() => m.scrollIntoView({ block: "nearest", behavior: RMO() ? "auto" : "smooth" }), 60); }
    else { sheet.scrollTop = 0; keepHandInView(); }
  }
  function degDetail(id, i) {
    const st = C.stages[id], d = st.degrees[i]; if (!d || !(d.looks || d.step || d.q || d.story)) return "";
    let h = "";
    const looks = d.looks ? `<div class="dg"><h3>${esc(u("dgLooks"))}</h3><p>${esc(t(d.looks))}</p></div>` : "";
    if (d.sceneId && !currentScene(d)) return vMissing();
    const story = d.story ? t(d.story) : null;
    const storyBtn = story && story.length ? `<a class="btn ghost dg-story" href="#/deg/${id}/${i}" data-act="go">📖 ${esc(u("dgStory"))}</a>` : "";
    const exp = sheetExpandNext;
    let more = "";
    if (d.step) more += `<div class="dg step"><h3>${esc(u(d.turn ? "dgCure" : "dgStep"))}</h3><p>${esc(t(d.step))}</p></div>`;
    if (d.turn) more += `<div class="dg turn"><h3>${esc(u("dgTurn"))}: ${esc(t(d.turnName))}</h3><p>${esc(t(d.turn))}</p></div>`;
    if (d.q && d.q.options) {
      if (!DQ || DQ.id !== d.q.id || DQ.owner !== activeStories) DQ = { owner: activeStories, id: d.q.id, sq: shuffleQ(d.q), picked: null };
      const q = DQ.sq, ans = DQ.picked != null, ok = ans && DQ.picked === q.correct;
      if (d.sceneId && d.stageText?.[L()]?.length) more += `<details class="card"><summary>${L()==="ar" ? "اقرأ النص المرتبط بسؤال المرحلة" : "Read the passage for the stage question"}</summary>${d.stageText[L()].map(p=>`<p>${esc(p)}</p>`).join("")}</details>`;
      more += `<div class="dg q"><h3>${esc(u("dgQ"))}</h3><p>${esc(t(q.q))}</p><div class="opts">${q.options.map((op, k) => {
        let c = ""; if (ans) c = k === q.correct ? "right" : k === DQ.picked ? "wrong" : "dim";
        return `<button class="opt ${c}" data-act="dpick" data-s="${id}" data-d="${i}" data-i="${k}" ${ans ? "disabled" : ""}><span class="l">${(L() === "ar" ? "أبجده" : "ABCDE")[k]}</span><span>${esc(t(op))}</span></button>`; }).join("")}</div>
        ${ans ? `<div class="fb ${ok ? "ok" : "no"}" role="status"><b>${esc(u(ok ? "right" : "wrong"))}</b>${q.why ? `<p>${esc(t(q.why))}</p>` : ""}</div>` : ""}</div>`;
    }
    const last = i === st.degrees.length - 1, nx = ORDER[ORDER.indexOf(id) + 1];
    if (last && nx) more += `<a class="btn ghost block" href="#/stage/${nx}" data-act="go">${esc(fmt(U.dgDoor, { f: fing(nx) }))} →</a>`;
    h += looks + `<div class="dg-actions">${storyBtn}${more ? `<button class="more-btn" data-act="sheetmore" aria-expanded="${exp}" aria-controls="sheetMore">${esc(u(exp ? "less" : "moreS"))} <span aria-hidden="true">${exp ? "▴" : "▾"}</span></button>` : ""}<a class="btn dark-mini" href="${workUrl(id, i)}" data-act="go" aria-label="${esc(u("toWork"))}">${esc(u("tasksTab"))}</a></div>
      ${more ? `<div class="sheet-more" id="sheetMore">${more}</div>` : ""}`;
    return h;
  }
  function pager(n, endHref) {
    const last = aloudIx >= n - 1;
    return `<div class="pager"><button class="small-btn" data-act="aloudprev" ${aloudIx ? "" : "disabled"} aria-label="${esc(u("prev2"))}">${L() === "ar" ? "\u2192" : "\u2190"}</button>
      <span dir="ltr">${aloudIx + 1} / ${n}</span>
      ${last ? (endHref ? `<a class="btn pg-next pg-ask" href="${endHref}">${esc(u("toAsk"))} ${L() === "ar" ? "←" : "→"}</a>` : `<span class="pg-end">✓</span>`) : `<button class="btn pg-next" data-act="aloudnext">${esc(u("next2"))} ${L() === "ar" ? "\u2190" : "\u2192"}</button>`}</div>`;
  }
  function openDegOnHand(id, i) {
    const f = fingerOf(id); if (!f) { stageSheet(id, i); return; }
    if (hmOn() && G[id] && C.stages[id].degrees[i]) { HM.f = id; HM.d = i; HM.story = false; render(true); jointSheet(id, i); return; }
    homeSel = "L:" + f; homeDeg = i; render(true); sheetExpandNext = true; stageSheet(id, i);
  }
  function vDegStory(id, i) {
    const st = C.stages[id], d = st && st.degrees[+i]; if (!d || !d.story) return vMissing();
    const sample = currentScene(d); if (d.sceneId && !sample) return vMissing();
    const body = t(d.story) || []; if (!body.length) return vMissing();
    aloudIx = Math.max(0, Math.min(aloudIx, body.length - 1)); const lastP = aloudIx === body.length - 1;
    return `<div class="wrap article aloud${lastP ? " last" : ""}" style="--fs:${Math.max(S.fs, 24)}px">
      <div class="reader-bar"><a class="back" href="#/stage/${id}">${BK()} ${esc(nm(id))}</a><span class="fsz">${ttsBtn("deg-" + id + "-" + i, aloudIx + 1, 1)}</span></div>
      <p class="meta" style="margin:0"><span>${esc(fing(id))} · ${esc(u("degree"))} ${+i + 1}</span></p>
      <h1 class="h">${esc(sample ? sample.title : t(d.name))}</h1>
      <div class="aloud-page"><p>${esc(body[aloudIx])}</p></div>
      ${pager(body.length)}
      ${lastP && sample ? sceneQuestion(sample) : ""}
      ${lastP && !sample && d.step ? `<div class="card ask"><b>${esc(u(d.turn ? "dgCure" : "dgStep"))}</b><p>${esc(t(d.step))}</p></div>` : ""}
      ${lastP && !sample && d.turn ? `<div class="card ask turnc"><b>${esc(u("dgTurn"))}: ${esc(t(d.turnName))}</b><p>${esc(t(d.turn))}</p></div>` : ""}
      ${lastP ? `<a class="btn block work" style="margin-top:18px" href="${workUrl(id, +i)}">${esc(u("toTrait"))} →</a>
        <a class="btn ghost block" style="margin-top:10px" href="#/stage/${id}">${esc(u("dgBack"))}</a>` : ""}</div>`;
  }
  function summitSheet() {
    openSheet(`<h2 class="h" style="color:#a8770f">${esc(u("summitT"))}</h2><p class="short">${esc(u("summitB"))}</p>
      <button class="btn block ghost" data-act="close">${esc(u("close"))}</button>`, { kind: "summit" });
  }
  function virtueSheet(vid, f) {
    const v = findVirtue(vid);
    if (!v) { openSheet(`<h2 class="h">${esc(u("rightT"))}</h2><button class="btn block ghost" data-act="close">${esc(u("close"))}</button>`, { kind: "virtue" }); return; }
    openSheet(`<div class="meta"><span>${esc(t(FINGER[f]))} · ${esc(u("rightHandWord"))}</span></div>
      <h2 class="h" style="color:${VCOL[f] === "#e6af3f" || VCOL[f] === "#d9a21b" ? "#a8770f" : VCOL[f]}">${esc(t(v.name))}</h2>
      <p class="short">${esc(t(v.desc))}</p>
      ${v.ref ? `<p class="meta"><bdi>${esc(refFmt(v.ref))}</bdi></p>` : ""}
      ${v.reading ? `<a class="btn block" href="#/virtue/${encodeURIComponent(v.id)}" data-act="go">${esc(u("readVirtue"))}</a>` : ""}`, { kind: "virtue", v: vid, f });
  }
  function slotSheet() {
    openSheet(`<h2 class="h" style="color:#6d675d">${esc(u("slotT"))}</h2><p class="short">${esc(u("slotB"))}</p>
      <p></p><button class="btn block ghost" data-act="close">${esc(u("close"))}</button>`, { kind: "slot" });
  }
  function prophetsSheet() {
    openSheet(`<h2 class="h" style="color:#a8770f">${esc(u("prophetsT"))}</h2><p class="short">${esc(u("summitB"))}</p>
      <button class="btn block ghost" data-act="close">${esc(u("close"))}</button>`, { kind: "prophets" });
  }
  // settings (owner notes, 23 Nov 2026): the account first, then the people as drawn faces, this profile's choices as
  // one-tap segments, sound as switches, and the rest as one short list of rows with the same icons and colours
  function settingsSheet() {
    const ord = ["p1"].concat(P.list.filter(x => x !== "p1")).filter(x => P.list.includes(x));
    const person = id => { const st = id === P.active ? S : loadOf(id), on = id === P.active;
      return `<button class="person${on ? " on" : ""}" data-act="prof" data-p="${id}" aria-pressed="${on}"><span class="av">${avatarHtml(st, id)}</span><span class="pn">${esc(nameOf(id, st))}</span>${id === "p1" && ACC.me ? `<small>${esc(u("owner"))}</small>` : ""}</button>`; };
    const seg = (act, key, items, cur, cls, extra) => `<div class="segc${cls ? " " + cls : ""}" role="group">${items.map(([v, l, raw]) => { const on = cur === v; return `<button class="${on ? "on" : ""}" data-act="${act}"${extra || ""} data-${key}="${v}" aria-pressed="${on}"${raw ? ' dir="ltr"' : ""}>${raw ? esc(l) : esc(u(l))}</button>`; }).join("")}</div>`;
    const X = window.TZFX, fx = X && (X.hasAudio() || X.canHaptic()) ? X.prefs() : null;
    const sw = (k, label) => `<div class="srow"><span class="sl">${esc(u(label))}</span><button class="sw${fx[k] ? " on" : ""}" role="switch" aria-checked="${!!fx[k]}" aria-label="${esc(u(label))}" data-act="fxset" data-k="${k}" data-v="${fx[k] ? 0 : 1}"><i></i></button></div>`;
    const row = (act, ic, label) => `<button class="slink" data-act="${act}"><span class="si" aria-hidden="true">${ic}</span><span class="sl">${esc(u(label))}</span><span class="rc-go" aria-hidden="true">${IC.chev}</span></button>`;
    const link = (href, ic, label) => `<a class="slink" href="${href}" data-act="go"><span class="si" aria-hidden="true">${ic}</span><span class="sl">${esc(u(label))}</span><span class="rc-go" aria-hidden="true">${IC.chev}</span></a>`;
    let at = 0; try { at = +localStorage.getItem(BKKEY) || 0; } catch (e) {}
    const inst = STANDALONE() ? "" : installEv ? row("install", SI.inst, "pwaInstall") : row(IOS ? "ioshow" : "pwahow", SI.inst, "pwaT");
    openSheet(`<h2 class="h">${esc(u("setT"))}</h2>
      ${accCard("settings")}
      <h3 class="sg-h">${esc(u("peopleT"))}</h3>
      <div class="people">${ord.map(person).join("")}${P.list.length < PMAX ? `<button class="person add" data-act="profadd"><span class="av" aria-hidden="true">+</span><span class="pn">${esc(u("famAddS"))}</span></button>` : ""}</div>
      <h3 class="sg-h">${esc(fmt(u("profOfP"), { p: nameOf(P.active, S) }))}</h3>
      <div class="sgroup">
        <div class="srow col"><span class="sl">${esc(u("avT"))}</span>${avPick()}</div>
        <label class="srow"><span class="sl">${esc(u("profName"))}</span><input id="profName" type="text" maxlength="20" autocomplete="off" value="${esc(S.name || "")}" placeholder="${esc(ADU() ? u("namePhA") : L() === "ar" ? "نور" : "Nour")}"></label>
        <div class="srow"><span class="sl">${esc(u("sGender"))}</span>${seg("setgender", "g", [["m", "boy"], ["f", "girl"]], S.gender)}</div>
        <div class="srow col"><span class="sl">${esc(u("agT"))}</span>${grpSeg("setgrp", GRP(S))}</div>
        ${GRP(S) !== "child" ? "" : `<div class="srow"><span class="sl">${esc(u("agBand"))}</span>${seg("setage", "a", CHILD_AGE_OPTIONS, S.age)}</div>`}
      </div>
      ${fx ? `<h3 class="sg-h">${esc(u("fxT"))}</h3><div class="sgroup">
        ${X.hasAudio() ? sw("snd", "fxSndS") : ""}${X.canHaptic() ? sw("hap", "fxHapS") : ""}
        ${X.hasAudio() ? `<div class="srow col"><span class="sl">${esc(u("fxAmb"))}</span>${seg("fxset", "v", [["off", "fxOff"], ["wind", "fxWind"], ["stream", "fxStream"], ["rain", "fxRain"]], fx.amb, "wide", ' data-k="amb"')}</div>
        <label class="srow"><span class="sl">${esc(u("fxVol"))}</span><input id="fxVol" type="range" min="0" max="100" step="5" value="${fx.vol}"></label>` : ""}
        ${IOS && X.hasAudio() ? `<p class="sg-note fxios">${esc(u("fxIos"))}</p>` : ""}</div>` : ""}
      ${ADU() ? "" : `<h3 class="sg-h">${esc(u("hmSetH"))}</h3><div class="sgroup"><div class="srow"><span class="sl">${esc(u("hmSet"))}</span><button class="sw${hmPref() ? " on" : ""}" role="switch" aria-checked="${hmPref()}" aria-label="${esc(u("hmSet"))}" data-act="hmset"><i></i></button></div>
        <p class="sg-note">${esc(u("hmSetSub"))}</p></div>`}
      <h3 class="sg-h">${esc(u("bkT"))}</h3>
      <div class="sgroup" id="setKeep">${keepWhy && keepWhy !== "bkRemNever" ? `<p class="sg-note keepwhy">${esc(u(keepWhy))}</p>` : ""}<p class="sg-note${keepWhy === "bkRemNever" ? " keepwhy" : ""}">${esc(at ? fmt(U.bkLast, { d: fmtDate(at) }) : u("bkNever"))}${ACC.me ? "" : " " + esc(u(PERSIST || STANDALONE() ? "bkPersistOk" : "bkPersistNo"))}</p>
        <div class="bkrow"><button class="btn ghost sm" data-act="bkexport">${esc(u("bkExport"))}</button><button class="btn ghost sm" data-act="bkimport">${esc(u("bkImport"))}</button></div>
        <input type="file" id="bkFile" accept=".json,application/json" hidden></div>
      <h3 class="sg-h">${esc(u("moreT"))}</h3>
      <div class="sgroup list">
        ${oldMine() ? link("#/old", SI.pen, "oldT") : ""}${link("#/library", IC.book, "libT")}${link("#/record", SI.rec, "recT")}${row("sharesheet", SI.share, "shareT")}${inst}
        ${row("mapsheet", SI.map, "mapT")}${row("filmplay", SI.film, "filmAgain")}${row("tourstart", SI.tour, "tourAgain")}${link("#/about", SI.info, "abT")}
      </div>
      <p class="sdanger"><button class="linkbtn" data-act="resetask">${esc(u("reset"))}</button>${P.list.length > 1 && P.active !== "p1" ? `<button class="linkbtn" data-act="profdel">${esc(u("famDel"))}</button>` : ""}</p>`, { kind: "settings" });
    sheet.classList.add("tall", "setsheet");
  }
  // one tap picks the current profile's picture: its Google picture (the account holder only), two drawn faces, six animals
  function avPick() {
    const mine = P.active === "p1" && !!gpic(), ad = S.edition === "adult", faces = ad ? ["man", "woman"] : ["boy", "girl"];
    const cur = S.av && (S.av !== "g" || mine) ? S.av : mine ? "g" : S.gender ? faces[S.gender === "m" ? 0 : 1] : "";
    const opts = (mine ? ["g"] : []).concat(faces, AV_ANI);
    return `<div class="avpick" role="group" aria-label="${esc(u("avT"))}">${opts.map(v => { const on = cur === v, lab = u(v === "g" ? "avG" : v === "boy" || v === "girl" ? v : "av" + v);
      return `<button class="avo${on ? " on" : ""}" data-act="setav" data-v="${v}" aria-pressed="${on}" aria-label="${esc(lab)}" title="${esc(lab)}"><span class="av">${v === "g" ? avatarSvg({ edition: S.edition, gender: S.gender }, "p1") + gImg() : avatarSvg(S, P.active, v)}</span></button>`; }).join("")}</div>`;
  }
  const subBack = () => `<button class="back sback" data-act="settings">${BK()} ${esc(u("setT"))}</button>`;
  function mapSheet() {
    const m = MODE();
    openSheet(`${subBack()}<h2 class="h">${esc(u("mapT"))}</h2><p class="short">${esc(u("mapPh"))}</p>
      <div class="maps">${[["one", "mapOne", "mapOneD"], ["two", "mapTwo", "mapTwoD"], ["right", "mapRight", "mapRightD"]].map(([k, a, d]) =>
        `<button class="mapopt ${m === k ? "on" : ""}" data-act="setmap" data-m="${k}" aria-pressed="${m === k}"><b>${esc(u(a))}</b><span>${esc(u(d))}</span></button>`).join("")}</div>`, { kind: "map" });
  }
  function pwaHowSheet() { openSheet(`${subBack()}<h2 class="h">${esc(u("pwaT"))}</h2><p class="short">${esc(u("deskHow"))}</p><button class="btn block ghost" data-act="ioshow">${esc(u("iosT"))}</button>`, { kind: "pwahow" }); }
  // the "Sign in with Google" button as Google's branding asks: white, the four-colour G, Google's wording
  const G_LOGO = `<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true" focusable="false"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
  const gBtn = () => `<a class="gsi" href="api/auth/google/start"><span class="gsi-logo">${G_LOGO}</span><span class="gsi-t">${esc(u("gSign"))}</span></a>`;
  const signLater = () => { try { return !!localStorage.getItem("tazkiya-signin-later"); } catch (e) { return false; } };
  // On the hand page, the account card also offers to continue on this device.
  function accCard(where) {
    if (!ACC.me && !SYNC && !ACC.google) { if (Date.now() - ACC.chk > 60000) accCheck(false); return ""; }
    const priv = `<a class="acc-priv" href="privacy/" target="_blank" rel="noopener">${esc(u("accPriv"))}</a>`;
    if (!ACC.me) {
      if (!ACC.google) return "";
      return `<div class="acc out ${where}"><b class="acc-t">${esc(u("accHomeT"))}</b>
        <ul class="acc-why"><li>${esc(u("accWhy1"))}</li><li>${esc(u("accWhy2"))}</li><li>${esc(u("accWhy3"))}</li></ul>
        ${gBtn()}${where === "home" ? `<button class="linkbtn acc-later" data-act="signlater">${esc(u("accLater"))}</button>` : ""}${priv}</div>`;
    }
    const st = ACC.run || (SYNC && !SYNC.at) ? u("accNow") : ACC.err ? u("accFail") : SYNC && SYNC.at ? fmt(U.accLast, { d: fmtDate(SYNC.at) + " " + new Date(SYNC.at).toLocaleTimeString(L() === "ar" ? "ar-u-nu-latn" : "en-GB", { hour: "2-digit", minute: "2-digit" }) }) : "";
    return `<div class="acc in"><div class="acc-id"><span class="acc-g" aria-hidden="true">${G_LOGO}</span><div><b>${esc(u("accT"))}</b><bdi>${esc(ACC.me.email)}</bdi><span class="m" role="status">${esc(st)}</span></div></div>
      <div class="bkrow"><button class="btn ghost sm" data-act="accsync">${esc(u("accSyncNow"))}</button><button class="btn ghost sm" data-act="accout">${esc(u("accOut"))}</button></div>
      <p class="acc-links">${priv}<button class="linkbtn" data-act="accdel">${esc(u("accDel"))}</button></p></div>`;
  }
  /* the profiles' pictures (owner request, 24 Nov 2026): a drawn face (girl, boy, woman, man, or a plain friendly face while none
     is chosen), or one of six friendly animals picked with one tap. The account holder's own profile (p1) shows their Google
     picture once signed in, over the drawn face, which stays in view if the picture does not load. Only p1 can pick it. */
  const AV_ANI = ["cat", "lion", "owl", "rabbit", "falcon", "turtle"];
  let GPIC_BAD = false;
  const gpic = () => (ACC.me && ACC.me.picture && !GPIC_BAD ? ACC.me.picture : "");
  const avUsesG = (st, id) => id === "p1" && !!gpic() && (!st || !st.av || st.av === "g");
  const gImg = () => `<img class="gpic" src="${esc(gpic())}" alt="" referrerpolicy="no-referrer" decoding="async">`;
  function avatarHtml(st, id) { return avatarSvg(st, id) + (avUsesG(st, id) ? gImg() : ""); }
  function animalSvg(v) {
    const L0 = "#2b2f3a", eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 2.1}" fill="${L0}"/><circle cx="${x + .7}" cy="${y - .8}" r=".7" fill="#fff"/>`;
    const smile = (y, w) => `<path d="M${32 - (w || 3.4)} ${y}c1.6 1.9 ${(w || 3.4) * 2 - 3.2} 1.9 ${(w || 3.4) * 2} 0" stroke="${L0}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    const blush = (y, dx) => `<circle cx="${32 - (dx || 9)}" cy="${y}" r="2.3" fill="#ef8f80" opacity=".45"/><circle cx="${32 + (dx || 9)}" cy="${y}" r="2.3" fill="#ef8f80" opacity=".45"/>`;
    let bg, p;
    if (v === "cat") { bg = "#dcebf5";
      p = `<path d="M15.5 27 18.5 10l11 9.5z M48.5 27 45.5 10l-11 9.5z" fill="#e8964a"/><path d="M19.6 21.5 21 14l5.4 4.8z M44.4 21.5 43 14l-5.4 4.8z" fill="#f4b9a8"/>
        <ellipse cx="32" cy="36" rx="18.5" ry="16" fill="#e8964a"/><ellipse cx="32" cy="42.5" rx="9.5" ry="7" fill="#f8dcbc"/>
        <path d="M32 20.5v5.5M26 21.5l1.6 4.4M38 21.5l-1.6 4.4" stroke="#c46f2b" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="25" cy="34" rx="2.3" ry="2.9" fill="${L0}"/><ellipse cx="39" cy="34" rx="2.3" ry="2.9" fill="${L0}"/><circle cx="25.8" cy="33" r=".8" fill="#fff"/><circle cx="39.8" cy="33" r=".8" fill="#fff"/>
        <path d="M29.8 39.4h4.4L32 41.8z" fill="#d9687a"/><path d="M32 41.8v1.4m0 0c-.9 1.2-2.6 1.3-3.6.4m3.6-.4c.9 1.2 2.6 1.3 3.6.4" stroke="${L0}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
        <path d="M21.5 40.5l-8.5-1.6M21.5 43.5l-8 1.6M42.5 40.5l8.5-1.6M42.5 43.5l8 1.6" stroke="${L0}" stroke-width="1" stroke-linecap="round" opacity=".5"/>`; }
    else if (v === "lion") { bg = "#e3efd9";
      const tufts = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${(32 + 17 * Math.cos(a)).toFixed(1)}" cy="${(34 + 17 * Math.sin(a)).toFixed(1)}" r="7.2"/>`; }).join("");
      p = `<g fill="#c8782a">${tufts}<circle cx="32" cy="34" r="17"/></g><circle cx="21.5" cy="23.5" r="4.6" fill="#eab35e"/><circle cx="42.5" cy="23.5" r="4.6" fill="#eab35e"/><circle cx="21.5" cy="23.5" r="2.3" fill="#d4934a"/><circle cx="42.5" cy="23.5" r="2.3" fill="#d4934a"/>
        <ellipse cx="32" cy="35.5" rx="13.5" ry="12.6" fill="#f0c372"/><ellipse cx="32" cy="41" rx="7.4" ry="5.2" fill="#fbe5b8"/>${eye(26.8, 33.5)}${eye(37.2, 33.5)}
        <path d="M29.5 38h5l-2.5 2.7z" fill="#7a4a2a"/><path d="M32 40.7v1.3m0 0c-.9 1.1-2.4 1.2-3.3.4m3.3-.4c.9 1.1 2.4 1.2 3.3.4" stroke="#7a4a2a" stroke-width="1.3" fill="none" stroke-linecap="round"/>${blush(39, 9.6)}`; }
    else if (v === "owl") { bg = "#ece2f4";
      p = `<path d="M14.5 24 18 11.5l7.5 6.5c4.2-1.6 8.8-1.6 13 0l7.5-6.5 3.5 12.5c2.6 4.6 3.5 10 3 16-1.2 11.5-9.4 18.5-20.5 18.5S12.7 51.5 11.5 40c-.5-6 .4-11.4 3-16z" fill="#8a6446"/>
        <ellipse cx="32" cy="47" rx="11.5" ry="9.5" fill="#dcbc92"/><path d="M27 45.5q2 2 4 0M33 45.5q2 2 4 0M30 50.5q2 2 4 0" stroke="#a7825c" stroke-width="1.3" fill="none" stroke-linecap="round"/>
        <circle cx="24.5" cy="31.5" r="7.6" fill="#fff"/><circle cx="39.5" cy="31.5" r="7.6" fill="#fff"/><circle cx="25" cy="32" r="3.6" fill="${L0}"/><circle cx="39" cy="32" r="3.6" fill="${L0}"/><circle cx="26.3" cy="30.6" r="1.2" fill="#fff"/><circle cx="40.3" cy="30.6" r="1.2" fill="#fff"/>
        <path d="M29.4 37.4h5.2L32 42z" fill="#f0a63a"/>`; }
    else if (v === "rabbit") { bg = "#f6e2c6";
      p = `<g transform="rotate(-9 24 17)"><ellipse cx="24" cy="17" rx="5.6" ry="13.5" fill="#efeaf2"/><ellipse cx="24" cy="18" rx="2.6" ry="9.5" fill="#f3b6c6"/></g><g transform="rotate(9 40 17)"><ellipse cx="40" cy="17" rx="5.6" ry="13.5" fill="#efeaf2"/><ellipse cx="40" cy="18" rx="2.6" ry="9.5" fill="#f3b6c6"/></g>
        <ellipse cx="32" cy="40" rx="16.5" ry="15" fill="#f7f4f8"/>${eye(25.8, 37.5, 2.3)}${eye(38.2, 37.5, 2.3)}<ellipse cx="32" cy="42.6" rx="2.4" ry="1.7" fill="#e58aa0"/>
        <path d="M32 44.2v1.6m0 0c-1 1.1-2.6 1.2-3.5.3m3.5-.3c1 1.1 2.6 1.2 3.5.3" stroke="${L0}" stroke-width="1.3" fill="none" stroke-linecap="round"/><rect x="30.5" y="46.2" width="3" height="3.4" rx=".7" fill="#fff" stroke="#cfc6d4" stroke-width=".7"/>${blush(43.5, 10)}`; }
    else if (v === "falcon") { bg = "#dcebf5";
      p = `<path d="M13 64c-1.5-15 .5-29 9-38.5C28 18.5 37.5 15.5 45 20c6 3.6 8.5 10 8 17-.5 9-2 18-4 27z" fill="#7b6a5a"/>
        <path d="M22 64c-1.6-10 .4-18.5 7.5-23 6-3.6 12.4-1.6 15.5 4 2.6 4.8 2 12 .5 19z" fill="#f5efe4"/><path d="M28 40l3 3M33 47l3 3M27 52l3 3M37 55l3 3" stroke="#b9a58e" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M31.5 33.5c-3 4.5-3.6 9-2.2 13.5" stroke="#3a3029" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <path d="M31 25.5q5.5-3.2 11 0" stroke="#3a3029" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="36.5" cy="29.5" r="4.8" fill="#f2c53d"/><circle cx="36.5" cy="29.5" r="2.7" fill="${L0}"/><circle cx="37.5" cy="28.5" r=".9" fill="#fff"/>
        <path d="M44 27.5c5.5-.6 9 2.2 8.6 8.6-1.4-2.2-3.4-3-6.2-2.7z" fill="#f2c53d"/><path d="M50.2 33.8c1.4.8 2.2 1.6 2.4 2.3-1-.8-1.9-1.1-3-1.1z" fill="#3a3029"/>`; }
    else { bg = "#fbe7cf";
      p = `<rect x="25.5" y="38" width="13" height="12" rx="6" fill="#93c873"/><ellipse cx="32" cy="58" rx="27" ry="15" fill="#5f9145"/>
        <path d="M14 55q18-14 36 0" stroke="#4a7536" stroke-width="2.2" fill="none"/><path d="M22 60l5-5 5 5 5-5 5 5" stroke="#4a7536" stroke-width="2" fill="none" stroke-linejoin="round"/>
        <ellipse cx="32" cy="30.5" rx="14.5" ry="13" fill="#9fd27d"/><circle cx="26" cy="28.5" r="3.6" fill="#fff"/><circle cx="38" cy="28.5" r="3.6" fill="#fff"/>${eye(26.4, 29.2, 2.1)}${eye(37.6, 29.2, 2.1)}
        ${smile(35.5, 4.4)}${blush(34.5, 9.5)}`; }
    return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64" fill="${bg}"/>${p}</svg>`;
  }
  function avatarSvg(st, id, pick) {
    const v = pick || (st && st.av);
    if (AV_ANI.includes(v)) return animalSvg(v);
    const face = { boy: [false, "m"], girl: [false, "f"], man: [true, "m"], woman: [true, "f"] }[v];
    const ad = face ? face[0] : (st && st.edition) === "adult", g = face ? face[1] : st && st.gender, k = Math.max(0, (parseInt(String(id || "p1").slice(1), 10) || 1) - 1) % 4;
    const bg = ["#dbeaf0", "#f6e2c6", "#e0efe3", "#ece2f4"][k];
    const skin = "#f2c6a2", line = "#2b2f3a", hair = "#3b2a22";
    const eyes = y => `<circle cx="27" cy="${y}" r="1.8" fill="${line}"/><circle cx="37" cy="${y}" r="1.8" fill="${line}"/>`;
    const cheeks = `<circle cx="23.8" cy="36.5" r="2.4" fill="#ef8f80" opacity=".4"/><circle cx="40.2" cy="36.5" r="2.4" fill="#ef8f80" opacity=".4"/>`;
    const smile = y => `<path d="M27.6 ${y}c2.5 2.4 6.3 2.4 8.8 0" stroke="${line}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    const body = c => `<path d="M10 66c1-12 10-18 22-18s21 6 22 18z" fill="${c}"/><rect x="27.5" y="41" width="9" height="9" rx="4" fill="#e3ad88"/>`;
    let p;
    if (g === "f") { const hj = ad ? "#4f7a8c" : "#d98aa6", hd = ad ? "#3d6272" : "#c06f8d";
      p = `<path d="M12 66c0-9 2.5-15 6-19-3-4-4.5-9-4.5-14.5C13.5 21 22 13 32 13s18.5 8 18.5 19.5c0 5.5-1.5 10.5-4.5 14.5 3.5 4 6 10 6 19z" fill="${hj}"/>
        <ellipse cx="32" cy="33" rx="12.6" ry="13.4" fill="${hd}"/><ellipse cx="32" cy="33" rx="11.4" ry="12.3" fill="${skin}"/>${eyes(32.5)}${cheeks}${smile(38)}`; }
    else if (g === "m") {
      p = `${body(ad ? "#3f6f5c" : "#4f8fb0")}<ellipse cx="32" cy="31" rx="13" ry="${ad ? 14.5 : 13.5}" fill="${skin}"/>
        <path d="M18.8 ${ad ? 28 : 29}c0-9.5 6-15 13.2-15s13.2 5.5 13.2 15c-3-3.8-7.8-5.8-13.2-5.8s-10.2 2-13.2 5.8z" fill="${hair}"/>${eyes(31.5)}${cheeks}
        ${ad ? `<path d="M19.2 32.5c.3 9.2 5.8 13.6 12.8 13.6s12.5-4.4 12.8-13.6c-1.6 3.9-3.7 6.2-6.1 7.2-1.6-.9-4-1.4-6.7-1.4s-5.1.5-6.7 1.4c-2.4-1-4.5-3.3-6.1-7.2z" fill="${hair}"/>` : ""}${smile(37.2)}`; }
    else p = `${body(ad ? "#8a7a5c" : "#e0a24b")}<ellipse cx="32" cy="31.5" rx="13" ry="13.5" fill="${skin}"/><path d="M28.5 19.5c1.5-3.5 6.5-3.5 7.5 0" stroke="${hair}" stroke-width="2.2" fill="none" stroke-linecap="round"/>${eyes(31.5)}${cheeks}${smile(37.2)}`;
    return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64" fill="${bg}"/>${p}</svg>`;
  }
  const SI = {
    rec: svgI('<path d="M5 19V9M10 19V5M15 19v-7M20 19v-4"/>'),
    share: svgI('<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M6 11H5v9h14v-9h-1"/>'),
    inst: svgI('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19h14"/>'),
    map: svgI('<path d="M8 21v-9.5a1.5 1.5 0 0 1 3 0V12V5.5a1.5 1.5 0 0 1 3 0V12v-1.5a1.5 1.5 0 0 1 3 0V13v-.5a1.5 1.5 0 0 1 3 0V16a5 5 0 0 1-5 5z"/><path d="M8 14.5 6.2 12.7a1.6 1.6 0 0 0-2.3 2.2L8 19.5"/>'),
    pen: svgI('<path d="M4 20l1.1-4.6L15.6 4.9a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.6 18.9z"/><path d="M13.6 6.9l3.5 3.5"/><path d="M13 20h7"/>'),
    film: svgI('<circle cx="12" cy="12" r="8.5"/><path d="M10 8.8v6.4l5.2-3.2z"/>'),
    tour: svgI('<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'),
    info: svgI('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>')
  };
  let introIx = 0;
  function edSheet() {
    openSheet(`<div class="onb-art edart"><img src="assets/hand.webp" alt=""></div>
      <h2 class="h">${esc(u("edAskT"))}</h2>${grpSeg("introed", "", u("edAskB"))}
      <div class="ed-account">${!ACC.me && ACC.google ? gBtn() : ""}</div>`, { kind: "intro" });
    document.body.classList.add("intro-open");
    sheet.classList.add("tall");
  }
  // first open (owner decision, 22 Nov 2026): the age group, then the animated story of the hand (intro.js), then the
  // tour. The story replaces the three welcome cards; on an installed iPhone app with no progress, the card that
  // offers to bring a Safari backup follows the story.
  /* first-visit audit (3 Dec 2026): right after the edition, one short sheet asks what the app needs to speak rightly from the
     first screen: the child's age band (else a child of five gets the 9-14 path) and how to address the reader (else a mother
     reads «ابدأ» everywhere). Both stay optional and change later in the settings; «تابع» goes on to the story of the hand. */
  function whoSheet() {
    if (GRP(S) !== "child" && L() === "en") { introSheet(); return; } // English addresses a man and a woman alike
    const g = GRP(S), sg = (act, key, items, cur) => `<div class="segc wide" role="group">${items.map(([v, l, raw]) => { const on = cur === v;
      return `<button class="${on ? "on" : ""}" data-act="${act}" data-${key}="${v}" aria-pressed="${on}"${raw ? ' dir="ltr"' : ""}>${raw ? esc(l) : esc(u(l))}</button>`; }).join("")}</div>`;
    openSheet(`<div class="onb-art edart"><img src="assets/hand.webp" alt=""></div><h2 class="h">${esc(u(g === "adult" ? "whoTA" : "whoT"))}</h2>
      <div class="who">${g === "child" ? `<p class="who-k">${esc(u("agBand"))}</p>${sg("setage", "a", CHILD_AGE_OPTIONS, S.age)}` : ""}
      ${g === "adult" ? "" : `<p class="who-k">${esc(u("sGender"))}</p>`}${sg("setgender", "g", [["m", "boy"], ["f", "girl"]], S.gender)}</div>
      <p class="sub who-note">${esc(u(g === "child" ? "whoNote" : "whoNoteA"))}</p><button class="btn block" data-act="whogo">${esc(u("whoGo"))}</button>`, { kind: "who" });
    document.body.classList.add("intro-open");
    sheet.classList.add("tall");
  }
  function introSheet() {
    if (!S.edition) { edSheet(); return; }
    if (!sheet.hidden) { sheetState = null; closeSheet(); }
    playFilm(true);
  }
  let filmBusy = false;
  const FILMV = "tazkiya-film-visit";
  const filmVisit = () => { try { return sessionStorage.getItem(FILMV) === "1"; } catch (e) { return true; } };
  function playFilm(first) {
    if (filmBusy) return; filmBusy = true;
    try { sessionStorage.setItem(FILMV, "1"); } catch (e) {}
    // a story that could not load was not seen: the first open is recorded only after it played or was skipped
    const end = (skipped, failed) => { filmBusy = false; if (failed) { if (first) { S.intro = true; save(); } coachAuto(); return; } filmDone(first, skipped); };
    const go = () => {
      if (!window.TZINTRO) { end(true, true); return; }
      let reduce = false; try { reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
      window.TZINTRO.play({ lang: L(), adult: ADU(), fem: S.gender === "f", reduce, speed: +params.get("filmspeed") || 1, fx: FX, voice: gvFilm(), onEnd: end });
    };
    if (window.TZINTRO) { go(); return; }
    const sc = document.createElement("script"); sc.src = "intro.js?v=2"; sc.onload = go; sc.onerror = () => end(true, true); document.head.appendChild(sc);
  }
  function filmDone(first, skipped) {
    if (!first) { coachAuto(); return; }
    S.intro = true; save();
    if (IOS && STANDALONE() && !hasProgress(S)) { iosMoveSheet(); return; }
    // the film ends on «this is your hand, we will explain it now»: an adult's hand is on its own tab, so the first open goes there
    if (ADU() && !S.guide && route().name === "home") { coachPending = "hand"; location.hash = "#/me"; return; }
    coachAuto();
  }
  // a first open on another page (a shared reading, today's reading) keeps that page: the hand's guide waits for the hand page (coachAuto)
  function iosMoveSheet() {
    openSheet(`<div class="card ios-move"><p>${esc(u("iosMove"))}</p><button class="btn ghost" data-act="bkimport">${esc(u("bkImport"))}</button><input type="file" id="bkFile" accept=".json,application/json" hidden></div>
      <div class="row"><button class="btn" data-act="introok">${esc(u("start"))}</button></div>`, { kind: "iosmove" });
  }
  let pinBuf = "", pinErr = false;
  function pinSheet() {
    openSheet(`<h2 class="h">${esc(u("pinT"))}</h2><p class="meta">${esc(u("pinDemo"))}</p>
      <div class="pin-dots">${[0, 1, 2, 3].map(i => `<i class="${i < pinBuf.length ? "f" : ""}"></i>`).join("")}</div>
      <div class="err" role="alert">${pinErr ? esc(u("pinErr")) : ""}</div>
      <div class="pad">${["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map(k => k ? `<button data-act="pin" data-k="${k}" aria-label="${k === "⌫" ? "delete" : k}">${k}</button>` : "<span></span>").join("")}</div>`, { kind: "pin" });
  }

  /* ---------- views ---------- */
  let homeSel = null, homeDeg = -1, pendingSummit = false, pendingDeg = null, pendingIntro = false;
  function suggest() {
    // the lower stage with the biggest share, first unread reading in it
    const ids = LOWER.slice().sort((a, b) => S.mix[b] - S.mix[a]).concat(["human", "sabiq"]);
    for (const id of ids) for (const r of C.stages[id].readings) if (!S.read[r.id]) return { id, r };
    const id = ids[0]; return { id, r: C.stages[id].readings[0] };
  }
  const promiseIds = ["human-r1", "human-r8", "human-r9"];
  const forAge = st => st.age === "4-8" ? 0 : st.age === "9-14" ? 1 : 2;
  function promiseText(st, ask = false) {
    const lines = ask ? [
      ["متى جاء دور صاحبك؟ هيا نجرّب العدّ معًا.", "When was your friend’s turn? Let’s count together."],
      ["ما الذي ساعدك على تذكّر الموعد؟ هل نجرّب تذكيرًا معًا؟", "What helped you remember the time? Shall we try a reminder together?"],
      ["هل تحب أن نفكّر معًا في طريقة لتغيير الموعد باحترام؟", "Would you like to think together about how to change plans respectfully?"]
    ] : [
      ["أقول لصاحبي «دورك بعد عشرة». أعدّ إلى عشرة وأعطيه اللعبة.", "I say, “Your turn after ten.” I count to ten and pass the toy."],
      ["أتفق مع أحد في البيت على وقت لإعادة شيء استعرته. أعيده في موعده.", "I agree on a time to return something I borrowed at home. I give it back on time."],
      ["أفي اليوم بوعد صغير. إن تغيّرت خطتي، أخبر صاحب الوعد قبل الموعد ونتفق على بديل.", "I keep a small promise today. If plans change, I let the other person know in advance and agree on another time."]
    ];
    return lines[forAge(st)][L() === "ar" ? 0 : 1];
  }
  function weekTask(id, st = S) {
    return ["human-t4","pig-t6","ap-t6","as-t5","as-t6"].includes(id) || (id === "sabiq-t3" && st.age === "9-14");
  }
  function weekDays(id, st = S) {
    return new Set(((st.tr || {})["week:" + id] || []).filter(d => d <= today()));
  }
  function weekStatus(id, st = S) {
    const days = weekDays(id, st), n = Math.min(7, days.size);
    return L() === "ar" ? n + " من ٧ أيام" + (days.has(today()) && n < 7 ? " · سُجّل اليوم" : "") :
      n + " of 7 days" + (days.has(today()) && n < 7 ? " · Logged today" : "");
  }
  function promiseStory() {
    return !ADU() && C.stages.human?.readings.find(r => r.id === promiseIds[forAge(S)]);
  }
  function todaysMission() {
    const r = promiseStory(), tk = r && C.stages.human.tasks.find(x => x.id === "human-t2");
    if (tk && (!S.tasks[tk.id] && isToday(S.read[r.id]) || isToday(S.taskT?.[tk.id]))) return { ...tk, stage: "human" };
    if (!C.daily.length) return null;
    const n = Math.floor(Date.parse(today()) / 864e5);
    // first-visit audit (3 Dec 2026): «مهمة مرحلتك» comes from the finger being worked on, so it agrees with the hand; once
    // one is done today it stays the day's mission
    const doneToday = C.daily.find(d => isToday((S.taskT || {})[d.id]) && S.tasks[d.id]); if (doneToday) return doneToday;
    const f = ADU() ? wirdFinger() : curFinger(), own = C.daily.filter(d => d.stage === f), l = own.length ? own : C.daily;
    return l[n % l.length];
  }
  function missionCard(m) {
    if (!m || !C.stages[m.stage]) return "";
    const st = S.tasks[m.id];
    const act = st === "ok" ? `<span class="status ok">\u2713 ${esc(u("confirmed"))}</span>`
      : st === "done" ? (S.parent ? `<div class="row"><button class="small-btn dark" data-act="tconfirm" data-s="${m.stage}" data-t="${esc(m.id)}">${esc(u("confirm"))}</button><button class="small-btn" data-act="treject" data-t="${esc(m.id)}">${esc(u("notYet"))}</button></div>` : `<span class="status wait">${esc(u("waiting"))}</span>`)
      : `<button class="small-btn dark" data-act="dailydid" data-s="${m.stage}" data-t="${esc(m.id)}">${esc(u("did"))}</button>`;
    return `<div class="card mission"><div class="meta"><span class="bullet" style="background:${G[m.stage].color};margin:0"></span>${esc(u("today"))} · ${esc(fing(m.stage))}</div>
      <p style="margin:6px 0 10px;font-size:16px">${esc(t(m))}</p>${act}</div>`;
  }
  function homeHands() {
    const m = MODE(), selSide = homeSel ? homeSel.split(":")[0] : null, selF = homeSel ? homeSel.split(":")[1] : null;
    const rv = revealPending && !homeSel; let first = true;
    if (revealPending) { revealPending = false; S.revealDay = today(); save(); }
    const L = side => { const r = rv && first; first = false; return handX({ side, selF: selSide === side ? selF : null, deg: selSide === side ? homeDeg : -1, reveal: r }); };
    if (m === "one") return `${L("L")}<p class="hint">${esc(u("hint"))}</p>`;
    let h = "";
    if (MAPS[m].L) h += `<h2 class="h hand-h">${esc(u("leftT"))}</h2>${L("L")}`;
    if (MAPS[m].R) h += `<h2 class="h hand-h">${esc(u("rightT"))}</h2><p class="hint" style="margin-top:-4px">${esc(u("rightSub"))}</p>${L("R")}`;
    return `<div class="hands ${m}">${h}</div>`;
  }
  /* ---------- the hand as a map (redesign direction 3, approved 26 Nov 2026 as a trial; the default since 27 Nov 2026, with a settings switch to turn it off) ----------
     Children's and teens' edition, one-hand map only. Each finger's joints sit at its degrees (G.degs). A joint is lit when every
     stop that the finger's path (stations, direction 1) groups under that degree is done. A tap on a finger zooms the picture onto it
     (the SVG viewBox), the degree names appear on its joints, and a joint opens its panel: the degree's
     name, description, what it looks like, its story and how to climb from it. The rule is in the project's decision notes. */
  const HMKEY = "tazkiya-handmap";
  // on unless the person turned it off (owner decision 27 Nov 2026: the map is the default); an explicit stored "0" keeps it off
  const hmPref = () => { try { return localStorage.getItem(HMKEY) !== "0"; } catch (e) { return true; } };
  const hmOn = () => hmPref() && !ADU() && MODE() === "one";
  const HM = { f: null, d: -1, story: false, from: null, anim: false };
  const HM_HOME = [10, 100, 1010, 880];
  Object.assign(U, {
    hmSet: ["اليد الخريطة", "Hand as a map"], hmSetH: ["شكل اليد", "The hand's look"],
    hmSetSub: ["مفاصل تضيء بما قطعته من طريق كل إصبع، ولمسة على الإصبع تقرّبه.", "Joints light up as you walk each finger's path, and a tap on a finger brings it close."],
    hmAria: ["اليد الخريطة: خمسة أصابع ومفاصلها", "The hand as a map: five fingers and their joints"],
    hmHint: ["كل مفصل مضيء خطوة قطعتها. اضغط إصبعًا لتقترب منه.", "Every lit joint is a step you have taken. Tap a finger to come closer."],
    hmHintZ: ["اضغط مفصلًا لتعرف درجته", "Tap a joint to open its step"],
    hmWhole: ["اليد كلها", "Whole hand"], hmOf: ["المفصل {a} من {b}", "Joint {a} of {b}"], hmLitW: ["مضيء", "lit"],
    hmLitS: ["مضيء: قطعتَ محطاته في طريق الإصبع.", "Lit: you have walked its stops on the finger's path."],
    hmDimS: ["يضيء حين تقطع محطاته في طريق الإصبع.", "It lights up when you walk its stops on the finger's path."],
    hmTell: ["اقرأ قصة هذا المفصل", "Read this joint's story"], hmStoryH: ["قصة هذا المفصل", "This joint's story"],
    hmClimb: ["كيف أصعد منه", "How I climb past it"]
  });
  Object.assign(UF, { hmSetSub: "مفاصل تضيء بما قطعتِه من طريق كل إصبع، ولمسة على الإصبع تقرّبه.", hmHint: "كل مفصل مضيء خطوة قطعتِها. اضغطي إصبعًا لتقتربي منه.",
    hmHintZ: "اضغطي مفصلًا لتعرفي درجته", hmLitS: "مضيء: قطعتِ محطاته في طريق الإصبع.", hmDimS: "يضيء حين تقطعين محطاته في طريق الإصبع.", hmTell: "اقرئي قصة هذا المفصل" });
  // How far each joint of a finger is walked, 0 to 1. Lit joints took the place of the percentages (owner's decision,
  // 25 Dec 2026): everyone begins with unlit joints, and a wrong answer takes nothing away.
  function jointFill(id) {
    const st = C.stages[id], sts = stations(id), part = a => a.length ? a.filter(s => s.done).length / a.length : 0;
    return st.degrees.map((_, i) => { const mine = sts.filter(s => s.deg === i); return part(mine.length ? mine : sts); });
  }
  const hmLit = id => jointFill(id).map(f => f === 1);
  const jointText = id => { const l = hmLit(id); const n = l.filter(Boolean).length; return n ? fmt(u("jLit"), { a: n, b: l.length }) : u(jointFill(id).some(Boolean) ? "jSome" : "jNone"); };
  const jointDots = id => `<span class="jdots" role="img" aria-label="${esc(jointText(id))}" title="${esc(jointText(id))}" style="--c:${MC(id)}">${jointFill(id).map(f =>
    `<i class="${f === 1 ? "on" : f ? "part" : ""}"${f && f < 1 ? ` style="--f:${Math.max(12, Math.round(f * 100))}%"` : ""}></i>`).join("")}</span>`;
  // one joint on a picture of the hand: a dotted ring, an arc for the part already walked, or the lit joint
  function jointMark(x, y, f, color, glow) {
    return f === 1
      ? `<circle cx="${x}" cy="${y}" r="34" fill="#fff" opacity="${glow ? .75 : .45}"${glow ? ` filter="url(#${glow})"` : ""}/><circle class="jr" cx="${x}" cy="${y}" r="21" fill="#fffaf3" stroke="#24364b" stroke-width="3"/><circle cx="${x}" cy="${y}" r="12" fill="${color}" stroke="#24364b" stroke-width="2"/>`
      : `<circle class="jr" cx="${x}" cy="${y}" r="14" fill="rgba(255,250,243,${f ? .85 : .45})" stroke="rgba(36,54,75,.55)" stroke-width="3.5" stroke-dasharray="6 5"/>${f ? `<circle class="jarc" cx="${x}" cy="${y}" r="21" fill="none" stroke="#24364b" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="${Math.max(12, Math.round(f * 100))} 100" transform="rotate(-90 ${x} ${y})"/>` : ""}`;
  }
  function hmView(id, ar) {
    const p = G[id].poly.split(" ").map(s => s.split(",").map(Number)), xs = p.map(a => a[0]), ys = p.map(a => a[1]);
    const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
    let W = w * 1.08, H = h + 200; // room for the degree names above and below the joints
    if (W / H < ar) W = H * ar; else H = W / ar;
    return [x + w / 2 - W / 2, y + h / 2 - H / 2 - (id === "sabiq" ? 30 : 0), W, H].map(n => Math.round(n));
  }
  const hmAR = z => (z && innerWidth < 900 ? 16 / 10 : HM_HOME[2] / HM_HOME[3]);
  function hmSvg(vb) {
    const z = HM.f, uid = "hm" + Math.random().toString(36).slice(2, 7), ar = L() === "ar";
    let s = `<svg class="hmsvg" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="${esc(u("hmAria"))}">
      <defs><radialGradient id="${uid}g" cx="42%" cy="50%" r="60%"><stop offset="72%" stop-color="#fff"/><stop offset="100%" stop-color="#000"/></radialGradient>
        <mask id="${uid}m"><rect width="1448" height="1086" fill="url(#${uid}g)"/></mask>
        <radialGradient id="${uid}l"><stop offset="0" stop-color="#f6c65a" stop-opacity=".55"/><stop offset=".45" stop-color="#f6c65a" stop-opacity=".18"/><stop offset="1" stop-color="#f6c65a" stop-opacity="0"/></radialGradient>
        <filter id="${uid}w" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
        ${z ? `<filter id="${uid}b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>
        <mask id="${uid}v"><rect x="-200" y="-200" width="1848" height="1486" fill="#fff"/><polygon points="${G[z].poly}" fill="#000" filter="url(#${uid}b)"/></mask>` : ""}</defs>
      <image href="assets/hand.webp" width="1448" height="1086" mask="url(#${uid}m)"/>
      <circle class="glow" cx="470" cy="95" r="170" fill="url(#${uid}l)" pointer-events="none"/>`;
    if (z) s += `<rect class="hm-veil" x="-200" y="-200" width="1848" height="1486" fill="#fbe9d6" opacity=".66" mask="url(#${uid}v)" pointer-events="none"/>`;
    else s += `<circle class="summit" cx="470" cy="80" r="95" data-act="summit" role="button" tabindex="0" aria-label="${esc(u("summitT"))}"/>`;
    ORDER.forEach(id => {
      const g = G[id], on = z === id, fill = jointFill(id), lit = fill.map(f => f === 1), dg = C.stages[id].degrees;
      s += `<g class="hmf${on ? " on" : z ? " off" : ""}" data-s="${id}"><polygon class="hit" points="${g.poly}" data-act="hmf" data-s="${id}" role="button" tabindex="${on ? -1 : 0}" aria-label="${esc(t(FINGER[g.finger]) + ": " + nm(id) + " · " + jointText(id))}"/>`;
      g.degs.forEach((p, i) => {
        if (!dg[i]) return;
        const [x, y] = p, lt = lit[i];
        s += `<g class="hmj${lt ? " lit" : ""}${on && HM.d === i ? " sel" : ""}" data-act="hmj" data-s="${id}" data-i="${i}"${on ? ` role="button" tabindex="0" aria-label="${esc(fmt(u("hmOf"), { a: i + 1, b: dg.length }) + ": " + t(dg[i].name) + (lt ? " · " + u("hmLitW") : ""))}"` : ' aria-hidden="true"'}>
          ${on ? `<circle cx="${x}" cy="${y}" r="46" fill="transparent"/>` : ""}${jointMark(x, y, fill[i], g.color, uid + "w")}</g>`;
      });
      s += `</g>`;
    });
    if (z) {
      const g = G[z], dg = C.stages[z].degrees, vv = hmView(z, hmAR(true)), placed = []; // names stay inside the zoomed view
      g.degs.forEach((p, i) => {
        if (!dg[i]) return;
        const name = t(dg[i].name).replace(/[«»"“”]/g, ""), w = Math.min(vv[2] - 24, Math.max(130, Math.round(name.length * (ar ? 16 : 16.5)) + 44));
        const up = z === "sabiq" || i % 2 === 0, cx = Math.max(vv[0] + w / 2 + 12, Math.min(vv[0] + vv[2] - w / 2 - 12, p[0]));
        let cy = up ? p[1] - 64 : p[1] + 64; // a name that would cover another one moves one row further out
        while (placed.some(q => Math.abs(q.cy - cy) < 52 && cx - w / 2 < q.x2 + 8 && cx + w / 2 > q.x1 - 8)) cy += up ? -56 : 56;
        placed.push({ cy, x1: cx - w / 2, x2: cx + w / 2 });
        s += `<g class="hml${HM.d === i ? " sel" : ""}" data-act="hmj" data-s="${z}" data-i="${i}" aria-hidden="true"><rect x="${cx - w / 2}" y="${cy - 25}" width="${w}" height="50" rx="25"/>
          <text x="${cx}" y="${cy + 10}" text-anchor="middle" direction="${ar ? "rtl" : "ltr"}">${esc(name)}</text></g>`;
      });
    }
    return s + `</svg>`;
  }
  function hmBlock() {
    if (revealPending) { revealPending = false; S.revealDay = today(); save(); }
    if (HM.f && !G[HM.f]) HM.f = null;
    const z = HM.f, vb = HM.from || (z ? hmView(z, hmAR(true)) : HM_HOME);
    return `<div class="hmap${z ? " zoomed" : ""}${HM.anim && !RMO() ? " hm-in" : ""}"${z ? ` style="--c:${G[z].color}"` : ""}>
      ${z ? `<div class="hm-top"><button class="pill hm-back" type="button" data-act="hmout">${BK()} ${esc(u("hmWhole"))}</button><span class="hm-n"><i class="dotc" style="background:${G[z].color}"></i><b>${esc(fing(z))}</b> · ${esc(nm(z))}</span></div>` : ""}
      <div class="hm-stage">${hmSvg(vb)}</div>
      <p class="hint hm-hint">${esc(u(z ? "hmHintZ" : "hmHint"))}</p>
      ${z ? `<p class="hm-pct">${jointDots(z)} ${esc(jointText(z))}</p>` : ""}</div>`;
  }
  // after each render: fit the zoomed view to the stage's real shape, and animate from where the picture was (or jump there)
  function hmAfter() {
    const svg = view.querySelector(".hmsvg");
    if (svg) {
      const st = svg.parentNode, ar = st.clientWidth / Math.max(1, st.clientHeight), to = HM.f ? hmView(HM.f, ar || hmAR(true)) : HM_HOME;
      if (HM.anim && HM.from && !RMO()) hmZoomTo(svg, to); else svg.setAttribute("viewBox", to.join(" "));
    }
    HM.from = null; HM.anim = false;
  }
  function hmZoomTo(svg, to, ms) {
    const from = svg.getAttribute("viewBox").split(/\s+/).map(Number), t0 = performance.now(), dur = ms || 650, ease = x => 1 - Math.pow(1 - x, 3);
    svg.classList.add("moving");
    const step = now => {
      if (!svg.isConnected) return;
      const p = Math.min(1, (now - t0) / dur), e = ease(p);
      svg.setAttribute("viewBox", from.map((f, i) => (f + (to[i] - f) * e).toFixed(1)).join(" "));
      if (p < 1) requestAnimationFrame(step); else svg.classList.remove("moving");
    };
    requestAnimationFrame(step);
  }
  const hmNow = () => { const s = view.querySelector(".hmsvg"); return s ? s.getAttribute("viewBox").split(/\s+/).map(Number) : null; };
  function hmGo(id) {
    if (sheetState && sheetState.kind === "joint") closeSheet();
    HM.from = hmNow(); HM.f = id; HM.d = -1; HM.story = false; HM.anim = true;
    FX("step", Math.max(0, ORDER.indexOf(id))); render(true);
  }
  function hmOut() {
    HM.from = hmNow(); HM.f = null; HM.d = -1; HM.story = false; HM.anim = true; FX("tick");
    if (sheetState && sheetState.kind === "joint") closeSheet(); else render(true);
    const f = view.querySelector(".hmsvg .hit"); if (f) f.focus({ preventScroll: true });
  }
  function jointSheet(id, i) {
    const st = C.stages[id], d = st && st.degrees[i]; if (!d) return;
    const sample = currentScene(d); if (d.sceneId && !sample) { openSheet(vMissing(), { kind:"joint", s:id, i }); return; }
    const lt = hmLit(id)[i], story = d.story ? t(d.story) : null, climb = d.step || (st.climb && st.climb[i]);
    openSheet(`<div class="meta"><span>${esc(fing(id))}</span><span>·</span><span>${esc(fmt(u("hmOf"), { a: numL(i + 1), b: numL(st.degrees.length) }))}</span></div>
      <h2 class="h" style="color:${darker(id)}">${esc(t(d.name))}</h2>
      <p class="hm-state${lt ? " lit" : ""}" style="--c:${G[id].color}"><i aria-hidden="true"></i>${esc(u(lt ? "hmLitS" : "hmDimS"))}</p>
      <p class="hm-desc">${esc(t(d.desc))}</p>
      ${d.looks ? `<div class="dg"><h3>${esc(u("dgLooks"))}</h3><p>${esc(t(d.looks))}</p></div>` : ""}
      ${story && story.length ? (HM.story ? `<div class="dg hm-story"><h3>${esc(sample ? sample.title : u("hmStoryH"))}</h3>${story.map(p => `<p>${esc(p)}</p>`).join("")}</div>`
        : `<button class="btn ghost block hm-tell" type="button" data-act="hmstory">${esc(u("hmTell"))}</button>`) : ""}
      ${sample && HM.story ? sceneQuestion(sample) : ""}
      ${!sample && climb ? `<div class="dg step"><h3>${esc(u("hmClimb"))}</h3><p>${esc(t(climb))}</p></div>` : ""}
      <a class="linkbtn hm-all" href="#/stage/${id}" data-act="go">${esc(u("pathAll"))}</a>`, { kind: "joint", s: id, i });
  }
  /* ---------- the voiced guide (owner's request, 2 Dec 2026: the newcomer must be guided from the first second) ----------
     One narrator explains the page the visitor is on, one part at a time: the part being explained is lit and the rest dimmed,
     the words show in a card, a tap anywhere goes on, Skip from the first second, and the «؟» button replays it. Two guides:
     the hand (first arrival on «يدي»; it replaces the silent tour of 22 Nov) and a stage's route (first visit to a stage).
     Recordings: assets/audio/<lang>/guide-<set>-<kids|adult>[.f]/<n>.mp3, n = the script line (the strings hand<n>, route<n>),
     one narrator per edition; a set not listed in GUIDE_AUDIO runs with the same words and no voice. The intro film (intro.js)
     uses the same player. Quranic verses are never voiced (owner's rule): the film stops its narrator at the verse. */
  Object.assign(U, {
    coSkip: ["تخطَّ الشرح", "Skip"], coNext: ["التالي", "Next"], coEnd: ["تم", "Done"], coTap: ["المس أي مكان للمتابعة", "Tap anywhere to go on"],
    coSnd: ["الصوت", "Voice"], coListen: ["المس هنا لتسمع الشرح", "Tap here to hear it"], coHelp: ["اشرح لي هذه الصفحة", "Explain this page"],
    coHandGo: ["ابدأ من هنا", "Start here"], coRouteGo: ["ابدأ بالخطوة الأولى", "Start with step one"], coLabel: ["شرح الصفحة", "About this page"],
    hand1: ["هذه يدك. فيها خمس أصابع، وكل إصبع مرحلة من مراحل الأخلاق. نبدأ من الخنصر في الأسفل، ونصعد إلى الإبهام في الأعلى.", "This is your hand. It has five fingers, and each finger is a stage of character. We start at the little finger at the bottom, and climb to the thumb at the top."],
    hand2: ["الخنصر لسلوكيات الموتى أحياء: جسد يتحرك وقلب نائم، لا ينتبه لما حوله، ولا يسمع النصيحة.", "The little finger is for living-dead behaviours: the body moves but the heart is asleep. It does not notice what is around it, and does not hear advice."],
    hand3: ["البنصر لسلوكيات الخنزير: أن يريد الإنسان كل شيء لنفسه، ولا يرى حاجة غيره.", "The ring finger is for pig behaviours: wanting everything for yourself, and not seeing what others need."],
    hand4: ["الوسطى لسلوكيات القرد: العجلة، والغضب، ورفع الصوت، وترك الاستماع.", "The long finger is for monkey behaviours: rushing, anger, raising your voice, and not listening."],
    hand5: ["السبابة للآدمية: يسلم الناس من لسانه ويده، ويؤدي ما عليه، ويرجع عن خطئه إذا أخطأ.", "The index finger is for true humanity: people are safe from your tongue and your hand, you do what is due, and you turn back when you make a mistake."],
    hand6: ["والإبهام للسابق بالخيرات: يسارع إلى الخير قبل أن يُطلب منه، ويعين غيره على الصعود.", "And the thumb is for racing to good: hurrying to do good before anyone asks, and helping others climb."],
    hand7: ["وفوق الإبهام نور: نور الهداية الذي جاء به الأنبياء عليهم السلام. نحو هذا النور نصعد.", "Above the thumb there is a light: the light of guidance that the prophets brought, peace be upon them. That light is where we are climbing."],
    hand8: ["كل مفصل في يدك ينتظر أن يضيء. اقرأ قصته، وأجب عن أسئلتها، وجرّب مهمتها، فيضيء.", "Every joint of your hand is waiting to light up. Read its story, answer the questions, try the task, and it lights."],
    hand9: ["والدوائر الصغيرة على الأصابع سمات تتعرف عليها. كل دائرة تضيء حين تقطع خطوتها.", "The small circles on the fingers are traits to get to know. Each one lights up when you take its step."],
    hand10: ["ابدأ من الإصبع المكتوب عليه «نعمل عليه الآن». اضغطه، وستجد هناك سماته وقصصه وأسئلته.", "Start with the finger marked “Working on it now”. Tap it, and you will find its traits, its stories and its questions."],
    hand11: ["وفي أسفل الشاشة: «المهام» فيها ما تفعله اليوم. ولتسمع هذا الشرح مرة أخرى، اضغط علامة السؤال أعلى الصفحة.", "At the bottom of the screen, “Tasks” holds what to do today. To hear this again, tap the question mark at the top of the page."],
    route1: ["هذه صفحة مرحلة من مراحل يدك. ستبدأ فيها الآن، خطوة بعد خطوة.", "This is the page of one stage of your hand. You are about to start it, one step at a time."],
    route2: ["الخطوة الأولى: «افهم السمات». تعرّف على سمات هذا الإصبع، واحدة بعد واحدة.", "Step one: “Understand the traits”. Get to know this finger’s traits, one by one."],
    route3: ["الخطوة الثانية: «اقرأ القصص». في كل قصة موقف يشبه ما يحدث معك.", "Step two: “Read the stories”. Each story has a moment like the ones in your own day."],
    route4: ["الخطوة الثالثة: «اختبر فهمك». أسئلة قصيرة عن القصص التي قرأتها.", "Step three: “Check your understanding”. Short questions about the stories you have read."],
    route5: ["وبعدها «إلى العمل»: مهام صغيرة تفعلها في يومك. ابدأ الآن بالخطوة الأولى.", "Then “To work”: small tasks to do in your day. Now start with step one."]
  });
  Object.assign(UF, {
    coSkip: "تخطَّي الشرح", coListen: "المسي هنا لتسمعي الشرح", coTap: "المسي أي مكان للمتابعة", coHelp: "اشرحي لي هذه الصفحة", coHandGo: "ابدئي من هنا", coRouteGo: "ابدئي بالخطوة الأولى",
    hand1: "هذه يدكِ. فيها خمس أصابع، وكل إصبع مرحلة من مراحل الأخلاق. نبدأ من الخنصر في الأسفل، ونصعد إلى الإبهام في الأعلى.",
    hand8: "كل مفصل في يدكِ ينتظر أن يضيء. اقرئي قصته، وأجيبي عن أسئلتها، وجرّبي مهمتها، فيضيء.",
    hand9: "والدوائر الصغيرة على الأصابع سمات تتعرفين عليها. كل دائرة تضيء حين تقطعين خطوتها.",
    hand10: "ابدئي من الإصبع المكتوب عليه «نعمل عليه الآن». اضغطيه، وستجدين هناك سماته وقصصه وأسئلته.",
    hand11: "وفي أسفل الشاشة: «المهام» فيها ما تفعلينه اليوم. ولتسمعي هذا الشرح مرة أخرى، اضغطي علامة السؤال أعلى الصفحة.",
    route1: "هذه صفحة مرحلة من مراحل يدكِ. ستبدئين فيها الآن، خطوة بعد خطوة.",
    route2: "الخطوة الأولى: «افهم السمات». تعرّفي على سمات هذا الإصبع، واحدة بعد واحدة.",
    route3: "الخطوة الثانية: «اقرأ القصص». في كل قصة موقف يشبه ما يحدث معكِ.",
    route4: "الخطوة الثالثة: «اختبر فهمك». أسئلة قصيرة عن القصص التي قرأتِها.",
    route5: "وبعدها «إلى العمل»: مهام صغيرة تفعلينها في يومكِ. ابدئي الآن بالخطوة الأولى."
  });
  Object.assign(UA, {
    hand1: ["هذه يدك. كل إصبع فيها مرحلة من مراحل الأخلاق، من الخنصر في الأسفل إلى الإبهام في الأعلى.", "This is your hand. Each finger is a stage of character, from the little finger at the bottom to the thumb at the top."],
    hand2: ["الخنصر للغفلة: يمضي اليوم بالعادة لا بالقصد، والجسد حاضر والقلب في مكان آخر.", "The little finger is heedlessness: the day runs on habit, not intention, the body present and the heart somewhere else."],
    hand3: ["البنصر للشهوة والأنانية: أن تأخذ النفس أكثر مما تحتاج، وقبل غيرها.", "The ring finger is appetite and selfishness: the self taking more than it needs, and before others."],
    hand4: ["الوسطى للتشتت والاندفاع: يرد الإنسان قبل أن يفهم، ويغضب قبل أن يفكر.", "The long finger is distraction and impulse: replying before understanding, and getting angry before thinking."],
    hand5: ["السبابة للآدمية: يسلم الناس من لسانه ويده، ويؤدي ما عليه، ويرجع عن خطئه إذا أخطأ.", "The index finger is true humanity: people are safe from one’s tongue and hand, one does what is owed, and turns back from a mistake."],
    hand6: ["والإبهام للسبق إلى الخير: يبادر بالخير قبل أن يُطلب منه، ويخفي عمله، ويأخذ بيد غيره.", "The thumb is racing to good: doing good before being asked, hiding one’s deeds, and taking others by the hand."],
    hand7: ["وفوق الإبهام نور الهداية الذي جاء به الأنبياء عليهم السلام. إليه يكون الصعود.", "Above the thumb is the light of guidance the prophets brought, peace be upon them. That is where the climb leads."],
    hand8: ["المفاصل على الأصابع تبيّن ما قطعته من الطريق. يضيء المفصل حين تنهي قراءاته وأسئلته ومهامه.", "The joints on the fingers show how far you have walked. A joint lights up when you finish its readings, questions and tasks."],
    hand9: ["ابدأ من المرحلة المكتوب عليها «نعمل عليه الآن». اضغطها، وستجد سماتها وقصصها وأسئلتها.", "Start with the stage marked “Working on it now”. Tap it, and you will find its traits, its stories and its questions."],
    hand10: ["وفي أسفل الشاشة: «المهام» فيها قراءة اليوم ومهمته. ولتسمع هذا الشرح مرة أخرى، اضغط علامة السؤال أعلى الصفحة.", "At the bottom of the screen, “Tasks” holds today’s reading and today’s task. To hear this again, tap the question mark at the top of the page."],
    route1: ["هذه صفحة مرحلة من مراحل يدك. ستبدأ فيها الآن، خطوة بعد خطوة.", "This is the page of one stage of your hand. You are about to start it, one step at a time."],
    route2: ["الخطوة الأولى: «افهم السمات». تعرّف على سمات هذه المرحلة، وعلاج كل سمة.", "Step one: “Understand the traits”. Get to know this stage’s traits, and the remedy for each."],
    route3: ["الخطوة الثانية: «اقرأ القصص». قصص قصيرة ومواقف من الحياة اليومية.", "Step two: “Read the stories”. Short stories and moments from everyday life."],
    route4: ["الخطوة الثالثة: «اختبر فهمك». أسئلة قصيرة تثبّت ما فهمته.", "Step three: “Check your understanding”. Short questions that fix what you have understood."],
    route5: ["وبعدها «إلى العمل»: مهام عملية لهذه المرحلة تفعلها في يومك. ابدأ الآن بالخطوة الأولى.", "Then “To work”: practical tasks for this stage, to do in your day. Now start with step one."]
  });
  Object.assign(UAF, {
    hand1: "هذه يدكِ. كل إصبع فيها مرحلة من مراحل الأخلاق، من الخنصر في الأسفل إلى الإبهام في الأعلى.",
    hand8: "المفاصل على الأصابع تبيّن ما قطعتِه من الطريق. يضيء المفصل حين تنهين قراءاته وأسئلته ومهامه.",
    hand9: "ابدئي من المرحلة المكتوب عليها «نعمل عليه الآن». اضغطيها، وستجدين سماتها وقصصها وأسئلتها.",
    hand10: "وفي أسفل الشاشة: «المهام» فيها قراءة اليوم ومهمته. ولتسمعي هذا الشرح مرة أخرى، اضغطي علامة السؤال أعلى الصفحة.",
    route1: "هذه صفحة مرحلة من مراحل يدكِ. ستبدئين فيها الآن، خطوة بعد خطوة.",
    route2: "الخطوة الأولى: «افهم السمات». تعرّفي على سمات هذه المرحلة، وعلاج كل سمة.",
    route4: "الخطوة الثالثة: «اختبر فهمك». أسئلة قصيرة تثبّت ما فهمتِه.",
    route5: "وبعدها «إلى العمل»: مهام عملية لهذه المرحلة تفعلينها في يومكِ. ابدئي الآن بالخطوة الأولى."
  });
  ["coSkip", "coNext", "coEnd", "coTap", "coSnd", "coListen", "coHelp", "coHandGo", "coRouteGo", "coLabel"].forEach(k => { UA[k] = U[k]; if (UF[k]) UAF[k] = UF[k]; });
  // the recordings that are ready, "<lang>/guide-<set>-<edition>[.f]"; a test may set window.TZ_GUIDE_AUDIO before load
  const GUIDE_REC = ["ar/guide-intro-kids", "ar/guide-intro-kids.f", "en/guide-intro-kids", "ar/guide-intro-adult", "ar/guide-intro-adult.f", "en/guide-intro-adult", "ar/guide-hand-kids", "ar/guide-hand-kids.f", "en/guide-hand-kids", "ar/guide-hand-adult", "ar/guide-hand-adult.f", "en/guide-hand-adult", "ar/guide-route-kids", "ar/guide-route-kids.f", "en/guide-route-kids", "ar/guide-route-adult", "ar/guide-route-adult.f", "en/guide-route-adult", "en/guide-intro-kids.f"];
  const GUIDE_AUDIO = new Set((Array.isArray(window.TZ_GUIDE_AUDIO) ? window.TZ_GUIDE_AUDIO : GUIDE_REC).filter(x => typeof x === "string" && /^(ar|en)\/guide-[a-z]+-(kids|adult)(\.f)?$/.test(x)));
  const GVKEY = "tazkiya-guide-voice";
  const gvOn = () => { try { return localStorage.getItem(GVKEY) !== "0"; } catch (e) { return true; } };
  const gvSet = on => { try { localStorage.setItem(GVKEY, on ? "1" : "0"); } catch (e) {} };
  function gvKey(set) {
    const b = L() + "/guide-" + set + "-" + (ADU() ? "adult" : "kids");
    return GEN() === "f" && GUIDE_AUDIO.has(b + ".f") ? b + ".f" : GUIDE_AUDIO.has(b) ? b : null;
  }
  let GVA = null, gvDone = null;
  const gvFlag = on => { try { window.TZ_AUDIO_PLAYING = on; } catch (e) {} // fx.js lowers the background sound by it; iPhone plays through the silent switch
    try { if (navigator.audioSession) navigator.audioSession.type = on ? "playback" : "ambient"; } catch (e) {} };
  /* clip n of a guide recording, on one shared element (on an iPhone an element once started by a tap may start later clips
     by itself); resolves "end", "blocked" (the browser waits for a tap), "fail", "stop" or "none" */
  function gvPlay(key, n) {
    gvStop();
    if (!key) return Promise.resolve("none");
    if (!GVA) { GVA = new Audio(); GVA.preload = "auto"; }
    const a = GVA, i = key.indexOf("/");
    return new Promise(res => {
      const done = r => { if (gvDone !== done) return; gvDone = null; a.onended = a.onerror = null; gvFlag(false); res(r); };
      gvDone = done;
      a.onended = () => done("end"); a.onerror = () => done("fail");
      a.src = "assets/audio/" + key.slice(0, i) + "/" + key.slice(i + 1) + "/" + n + ".mp3";
      gvFlag(true);
      try { const p = a.play(); if (p && p.catch) p.catch(e => done(e && e.name === "NotAllowedError" ? "blocked" : "fail")); } catch (e) { done("fail"); }
    });
  }
  function gvStop() { const d = gvDone; if (GVA) { try { GVA.pause(); } catch (e) {} } if (d) d("stop"); }
  function gvPause(p) { if (!GVA || !gvDone) return; try { if (p) GVA.pause(); else { const q = GVA.play(); if (q && q.catch) q.catch(() => {}); } } catch (e) {} }
  // what intro.js gets: the film's narration for this edition, language and wording
  function gvFilm() {
    const key = gvKey("intro");
    return { has: !!key, on: () => !!key && gvOn(), play: n => gvPlay(key, n), stop: gvStop, pause: gvPause,
      toggle() { gvSet(!gvOn()); if (!gvOn()) gvStop(); return gvOn(); }, label: [u("coSnd"), u("coListen")] };
  }

  let COACH = null, coachPending = null;
  // the steps of each guide: k is the script line (string hand<k> or route<k>, clip <k>.mp3), at the parts it lights:
  // a list of alternatives, the first that finds something wins, and every match of it is lit together;
  // mute: the words changed after the recording was made, so the line shows for its reading time with no voice
  const COACH_STEPS = {
    hand() {
      const h = "#view .h1-hero ", A = ADU(), fq = id => [`${h}polygon.hit[data-s="${id}"], ${h}polygon.hit[data-f="${fingerOf(id)}"]`];
      return [{ k: 1, at: [h + ".hm-stage", h + ".handbox", h] }]
        .concat(ORDER.map((id, j) => ({ k: 2 + j, at: fq(id) })))
        .concat([{ k: 7, at: [h + "circle.summit"], pad: 18 }, { k: 8, at: [h + "g.jnt", h + "g.hmj"], mute: true }],
          A ? [] : [{ k: 9, at: [h + "g.hmj"], need: true }],
          [{ k: A ? 9 : 10, at: ["#view .hg-row.now", "#view .hguide"] }, { k: A ? 10 : 11, at: ["#tabs"], go: "hand" }]);
    },
    route() {
      return [{ k: 1, at: ["#view .stage-title .st-sym, #view .stage-title .finger, #view .stage-title h1"] },
        { k: 2, at: ["#view .steps4 a:nth-child(1)"] }, { k: 3, at: ["#view .steps4 a:nth-child(2)"] }, { k: 4, at: ["#view .steps4 a:nth-child(3)"] },
        { k: 5, at: ["#view .stage-title .door.work", "#view .door.work"], go: "route" }];
    }
  };
  const coEls = st => { for (const s of st.at) { const l = [...document.querySelectorAll(s)].filter(e => { const r = e.getBoundingClientRect(); return r.width || r.height; }); if (l.length) return l; } return []; };
  function coRect(els) {
    let t = 1e9, l = 1e9, b = -1e9, r = -1e9;
    els.forEach(e => { const x = e.getBoundingClientRect(); t = Math.min(t, x.top); l = Math.min(l, x.left); b = Math.max(b, x.bottom); r = Math.max(r, x.right); });
    return els.length ? { t, l, b, r, w: r - l, h: b - t } : null;
  }
  function coachStart(set) {
    coachEnd(true);
    const steps = COACH_STEPS[set]().filter(st => !st.need || coEls(st).length);
    if (!steps.length) return;
    const ar = L() === "ar", root = document.createElement("div");
    root.className = "coach"; root.id = "coach";
    root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", u("coLabel"));
    root.dir = ar ? "rtl" : "ltr"; root.lang = ar ? "ar" : "en";
    root.innerHTML = `<div class="coach-ring" aria-hidden="true"></div>
      <div class="coach-card"><div class="coach-top"><div class="coach-dots" aria-hidden="true">${steps.map(() => "<i></i>").join("")}</div>
        <button class="coach-snd" type="button" data-co="snd" aria-pressed="false" hidden><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path class="w" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="x" d="m16 9.5 5 5m0-5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span></span></button></div>
        <p class="coach-tx" aria-live="polite"></p>
        <div class="coach-row"><button class="btn coach-next" type="button" data-co="next"></button></div>
        <p class="coach-hint">${esc(u("coTap"))}</p>
        <button class="coach-skip" type="button" data-co="skip">${esc(u("coSkip"))}</button></div>`;
    COACH = { set, steps, i: -1, key: gvKey(set), vs: "", root, t: 0, prev: document.activeElement };
    root.addEventListener("click", coachClick);
    document.addEventListener("keydown", coachKey, true);
    window.addEventListener("resize", coachPlace); window.addEventListener("scroll", coachPlace, { passive: true });
    document.body.append(root); document.body.classList.add("coach-open");
    ["view", "tabs"].forEach(id => { const e = document.getElementById(id); if (e) e.inert = true; });
    const top = document.querySelector("header.top"); if (top) top.inert = true;
    coachGo(0);
  }
  function coachSay() {
    const c = COACH; if (!c) return;
    const i = c.i, snd = c.root.querySelector(".coach-snd");
    clearTimeout(c.t);
    if (!c.key || !gvOn()) { c.vs = ""; c.root.classList.remove("need", "speaking"); gvStop(); return; }
    if (c.steps[i].mute) {
      c.vs = ""; c.root.classList.remove("need", "speaking"); gvStop();
      if (i < c.steps.length - 1) c.t = setTimeout(() => { if (COACH === c && c.i === i) coachGo(i + 1); }, 7500);
      return;
    }
    c.vs = "play"; c.root.classList.add("speaking"); c.root.classList.remove("need");
    gvPlay(c.key, c.steps[i].k).then(r => {
      if (COACH !== c || c.i !== i) return;
      c.root.classList.remove("speaking");
      if (r === "blocked") { c.vs = "blocked"; c.root.classList.add("need"); snd.querySelector("span").textContent = u("coListen"); return; }
      c.vs = "";
      if (r === "end" && i < c.steps.length - 1) c.t = setTimeout(() => { if (COACH === c && c.i === i) coachGo(i + 1); }, 900);
    });
  }
  function coachGo(i) {
    const c = COACH; if (!c) return;
    c.i = i; const st = c.steps[i], last = i === c.steps.length - 1;
    c.root.querySelectorAll(".coach-dots i").forEach((d, k) => { d.className = k < i ? "done" : k === i ? "on" : ""; });
    const tx = c.root.querySelector(".coach-tx"); tx.textContent = u(c.set + st.k);
    tx.classList.remove("in"); void tx.offsetWidth; tx.classList.add("in");
    const nb = c.root.querySelector(".coach-next"); nb.textContent = u(last ? (st.go === "hand" ? "coHandGo" : st.go === "route" ? "coRouteGo" : "coEnd") : "coNext");
    c.root.classList.toggle("last", last);
    const snd = c.root.querySelector(".coach-snd"); snd.hidden = !c.key; snd.setAttribute("aria-pressed", String(gvOn())); snd.classList.toggle("off", !gvOn());
    snd.querySelector("span").textContent = u("coSnd");
    // bring the lit part into view (the tab bar is always there), then place the ring on it
    const els = coEls(st), r = coRect(els);
    if (r && !els.some(e => e.closest("#tabs"))) {
      const y = window.scrollY + r.t + r.h / 2 - window.innerHeight * (r.h > window.innerHeight * .5 ? .5 : .36);
      window.scrollTo({ top: Math.max(0, y), behavior: RMO() ? "auto" : "smooth" });
    }
    coachPlace(); setTimeout(coachPlace, 380); setTimeout(coachPlace, 800);
    coachSay(); // the tap that moves it ticks (coachClick); a step reached by itself makes no buzz, and the first comes before any tap
    setTimeout(() => { if (COACH === c && c.i === i) nb.focus({ preventScroll: true }); }, 40);
  }
  function coachPlace() {
    const c = COACH; if (!c) return;
    const st = c.steps[c.i], els = coEls(st), r = coRect(els), ring = c.root.querySelector(".coach-ring"), card = c.root.querySelector(".coach-card");
    if (!r) { c.root.classList.add("free"); return; }
    c.root.classList.remove("free");
    const p = st.pad || 10, vw = window.innerWidth, vh = window.innerHeight;
    const L0 = Math.max(4, r.l - p), T0 = Math.max(4, r.t - p), R0 = Math.min(vw - 4, r.r + p), B0 = Math.min(vh - 4, r.b + p);
    Object.assign(ring.style, { left: L0 + "px", top: T0 + "px", width: Math.max(24, R0 - L0) + "px", height: Math.max(24, B0 - T0) + "px" });
    c.root.classList.toggle("up", (T0 + B0) / 2 > vh * .52);
  }
  function coachClick(e) {
    const c = COACH; if (!c) return;
    const b = e.target.closest("[data-co]"), k = b ? b.dataset.co : "tap";
    if (k === "skip") { coachEnd(); return; }
    if (k === "snd") {
      if (c.vs === "blocked") { coachSay(); return; }
      gvSet(!gvOn()); coachSay();
      b.setAttribute("aria-pressed", String(gvOn())); b.classList.toggle("off", !gvOn()); return;
    }
    if (k === "tap" && c.vs === "blocked") { coachSay(); return; } // the first tap only starts the voice
    const last = c.i >= c.steps.length - 1;
    if (!last) { FX("tick"); coachGo(c.i + 1); return; }
    if (k !== "next") return;
    const go = c.steps[c.i].go; coachEnd();
    if (go === "hand") { const f = curFinger() || ORDER[0]; location.hash = "#/stage/" + f; }
    else if (go === "route") { const a = document.querySelector("#view .steps4 a"); if (a) location.hash = a.getAttribute("href"); }
  }
  function coachKey(e) {
    if (!COACH) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); coachEnd(); return; }
    if (e.key === "Tab") { const f = [...COACH.root.querySelectorAll("button")].filter(x => !x.hidden && x.offsetParent !== null); if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
  }
  // quiet: closed by another guide or a page change, without marking it seen
  function coachEnd(quiet) {
    const c = COACH; if (!c) return; COACH = null;
    clearTimeout(c.t); gvStop();
    document.removeEventListener("keydown", coachKey, true);
    window.removeEventListener("resize", coachPlace); window.removeEventListener("scroll", coachPlace);
    ["view", "tabs"].forEach(id => { const e = document.getElementById(id); if (e) e.inert = false; });
    const top = document.querySelector("header.top"); if (top) top.inert = false;
    document.body.classList.remove("coach-open");
    c.root.classList.add("bye"); setTimeout(() => c.root.remove(), RMO() ? 0 : 260);
    if (!quiet && c.set === "hand" && view.querySelector(".family-trail")) window.scrollTo(0, 0);
    if (!quiet) { if (c.set === "hand") { S.guide = true; S.tour = true; } else S.routeTour = true; save(); }
    try { if (c.prev && document.contains(c.prev) && c.prev.focus) c.prev.focus({ preventScroll: true }); } catch (e) {}
  }
  // after a render: a guide not yet seen starts on its page, once nothing else is on screen
  function coachAuto() {
    if (COACH || !BOOTED || !S.intro || !sheet.hidden || filmBusy || (window.TZINTRO && window.TZINTRO.open)) return;
    const r = route();
    if (coachPending && handRoute() && coachPending === "hand") { coachPending = null; coachStart("hand"); return; }
    if (handRoute() && !S.guide) coachStart("hand");
    else if (r.name === "stage" && r.door !== "work" && !S.routeTour && C.stages[r.id]) coachStart("route");
  }
  // the hand's guide again (Settings, the ? button, ?tour=1): on the hand page
  function startTour() { if (handRoute()) coachStart("hand"); else { coachPending = "hand"; location.hash = HANDH(); } }
  const helpBtn = set => `<button class="helpq" type="button" data-act="coach" data-set="${set}" aria-label="${esc(u("coHelp"))}" title="${esc(u("coHelp"))}"><span aria-hidden="true">${L() === "ar" ? "؟" : "?"}</span></button>`;
  function presenceBlock() {
    const act = activeTiers(), here = actDays().has(today());
    return `<section class="sec card pres"><div class="dash-h"><h2 class="h" style="font-size:20px;margin:0">${esc(u("presT"))}</h2>${here ? `<span class="m ok">${esc(u("presOk"))}</span>` : ""}</div>
      ${here ? "" : `<p class="sub" style="margin:6px 0 0">${esc(u("presNo"))}</p>`}
      ${act.length ? `<ul class="mylist">${act.map(a => tierRow(a.s, a.x, true, u(a.x.k) + " · " + t(a.d.name))).join("")}</ul>` : `<a class="btn block work" style="margin-top:10px" href="#/tasks">${esc(u("presStart"))}</a>`}</section>`;
  }

  /* ---------- choice stories (FIVE-IDEAS 5): #/choice/<id>; read = the ending reached; the first choice is kept ---------- */
  let CHQ = null; // {id, pick}
  const chOf = id => (C.choices || []).find(x => x.id === id);
  const choicesFor = id => byAge((C.choices || []).filter(x => x.stage === id).map(x => Object.assign({ ages: x.age }, x)));
  const chIsDone = x => !!(S.chs && S.chs[x.id] && S.chs[x.id].t);
  const chTrait = x => traitOf(x.stage + ":" + (x.trait | 0));
  function chRow(x) {
    const tr = chTrait(x);
    return `<a class="chcard" href="#/choice/${encodeURIComponent(x.id)}"><span class="tx"><b>${esc(t(x.title))}</b>${tr ? `<span class="m">${esc(tr.label)}</span>` : ""}</span>
      <span class="chgo">${esc(u(chIsDone(x) ? "chAgainGo" : "chGo"))} <span aria-hidden="true">${IC.chev}</span></span>${chIsDone(x) ? `<span class="rc-done" aria-label="${esc(u("read"))}">✓</span>` : ""}</a>`;
  }
  function vChoice(id) {
    const x = chOf(id); if (!x) return vMissing();
    if (!CHQ || CHQ.id !== id) CHQ = { id, pick: null, end: false };
    const tr = chTrait(x), back = `<div class="reader-bar"><a class="back" href="#/stage/${x.stage}/read">${BK()} ${esc(nm(x.stage))}</a></div>`;
    const intro = (t(x.intro) || []).map(p => `<p>${esc(p)}</p>`).join("");
    if (CHQ.end) {
      const first = S.chs && S.chs[id] && x.opts[S.chs[id].c];
      return `<div class="wrap article choice" style="--fs:${S.fs}px">${back}<h1 class="h">${esc(t(x.title))}</h1>
        <p class="ch-k">${esc(u("chEndT"))}</p><div class="body ch-end"><p>${esc(t(x.end))}</p></div>
        <div class="read-end"></div>${first ? `<p class="sub ch-first">${esc(u("chFirst"))}: ${esc(t(first.t))}</p>` : ""}
        ${tr ? `<a class="btn block work" href="${workUrl(x.stage, tr.i)}">${esc(fmt(u("chToTasks"), { v: tr.label }))}</a>` : ""}
        <button class="btn block ghost" style="margin-top:10px" data-act="chrestart">${esc(u("chAgain"))}</button></div>`;
    }
    const pk = CHQ.pick, o = pk != null ? x.opts[pk] : null;
    return `<div class="wrap article choice" style="--fs:${S.fs}px">${back}<h1 class="h">${esc(t(x.title))}</h1>
      <div class="body">${intro}</div>
      <div class="card ch-q"><p>${esc(t(x.q))}</p></div>
      <div class="opts ch-opts">${x.opts.map((op, i) => `<button class="opt ${pk == null ? "" : i === pk ? "right" : "dim"}" data-act="chpick" data-i="${i}" ${pk != null ? "disabled" : ""}><span class="l">${(L() === "ar" ? "أبجده" : "ABCDE")[i]}</span><span>${esc(t(op.t))}</span></button>`).join("")}</div>
      ${o ? `<div class="fb ch-fb ${o.weak ? "weak" : "ok"}" role="status"><b>${esc(u("chOut"))}</b><p>${esc(t(o.out))}</p><p class="ch-why">${esc(t(o.why))}</p></div>
        ${o.weak ? `<button class="btn block" style="margin-top:14px" data-act="chagain">${esc(u("chTry"))}</button><button class="btn block ghost" style="margin-top:8px" data-act="chend">${esc(u("chOn"))}</button>`
          : `<button class="btn block" style="margin-top:14px" data-act="chend">${esc(u("chOn"))}</button>`}` : ""}
    </div>`;
  }

  /* ---------- the family pact and "I saw good" (FIVE-IDEAS 4): device-level family data (tazkiya-family) ---------- */
  const FKEY = "tazkiya-family", PACT_HOW = ["good", "mid", "hard"], VKEY_RE = /^(zombie|pig|monkey|human|sabiq):[0-2]$/;
  function cleanFamily(o) {
    const f = { past: [], seen: [] }; if (!isObj(o)) return f;
    const pk = x => isObj(x) && typeof x.v === "string" && VKEY_RE.test(x.v) && typeof x.from === "string" && DAY_RE.test(x.from) && typeof x.to === "string" && DAY_RE.test(x.to);
    if (pk(o.pact)) f.pact = { v: o.pact.v, from: o.pact.from, to: o.pact.to };
    f.past = (Array.isArray(o.past) ? o.past : []).filter(pk).slice(-104).map(x => Object.assign({ v: x.v, from: x.from, to: x.to }, PACT_HOW.includes(x.how) ? { how: x.how } : {}));
    f.seen = (Array.isArray(o.seen) ? o.seen : []).filter(x => isObj(x) && typeof x.from === "string" && PID_RE.test(x.from) && typeof x.to === "string" && PID_RE.test(x.to) && x.from !== x.to && ts(x.t)).slice(-300).map(x => {
      const m = { id: typeof x.id === "string" && /^[a-z0-9]{1,16}$/.test(x.id) ? x.id : ts(x.t).toString(36), from: x.from, to: x.to, t: ts(x.t) };
      if (typeof x.v === "string" && VKEY_RE.test(x.v)) m.v = x.v; const tx = txt(x.tx, 120); if (tx) m.tx = tx; if (ts(x.got)) m.got = ts(x.got);
      if (typeof x.tk === "string" && ID_RE.test(x.tk) && !BADKEY.has(x.tk)) m.tk = x.tk; // a task a parent witnessed in «مع أولادي» (direction 4)
      return m; }).filter(m => m.v || m.tx);
    return f;
  }
  let F = (() => { try { return cleanFamily(JSON.parse(localStorage.getItem(FKEY) || "null")); } catch (e) { return cleanFamily(null); } })();
  function saveFamily() { try { localStorage.setItem(FKEY, JSON.stringify(F)); } catch (e) { storeFail(e); } }
  function traitOf(v) { const [s, i] = String(v || "").split(":"), st = C.stages[s], d = st && st.degrees[+i]; return d ? { s, i: +i, d, label: t(d.turnName || d.name) } : null; }
  const allTraits = () => [].concat(...ORDER.map(s => C.stages[s].degrees.map((d, i) => traitOf(s + ":" + i)))).filter(Boolean);
  const dayAdd = (d, n) => { const [y, m, dd] = d.split("-").map(Number); return ymd(new Date(y, m - 1, dd + n)); };
  const dayDiff = (a, b) => { const p = d => { const [y, m, dd] = d.split("-").map(Number); return Date.UTC(y, m - 1, dd); }; return Math.round((p(b) - p(a)) / 864e5); };
  const nextFriday = d => { const [y, m, dd] = d.split("-").map(Number), k = (5 - new Date(y, m - 1, dd).getDay() + 7) % 7; return dayAdd(d, k || 7); };
  const leftText = n => n === 1 ? u("pactLeft1") : n === 2 ? u("pactLeft2") : fmt(u("pactLeftN"), { c: n });
  function pactTask(tr) { const ts0 = tiersOf(tr.s, tr.d); return ts0.find(x => S.tasks[x.id] !== "ok") || ts0[ts0.length - 1] || null; }
  function pactPast() {
    const past = F.past.slice().reverse().filter(p => traitOf(p.v)); if (!past.length) return "";
    return `<details class="pact-past"><summary>${esc(u("pactPast"))} (${past.length})</summary><ul class="rec-list">${past.map(p => `<li><span>${esc(traitOf(p.v).label)}</span><span class="m"><bdi>${esc(fmtShort(Date.parse(p.from)))} – ${esc(fmtShort(Date.parse(p.to)))}</bdi>${p.how ? " · " + esc(u("pactHow_" + p.how)) : ""}</span></li>`).join("")}</ul></details>`;
  }
  function pactCard() {
    const p = F.pact, tr = p && traitOf(p.v);
    if (!tr) return `<section class="sec card pact"><h2 class="h pact-h">${esc(u("pactT"))}</h2><p class="sub">${esc(u("pactNone"))}</p><button class="btn block" data-act="pactpick">${esc(u("pactPick"))}</button>${pactPast()}</section>`;
    const left = dayDiff(today(), p.to);
    if (left <= 0) return `<section class="sec card pact"><h2 class="h pact-h">${esc(u("pactT"))}</h2><p>${esc(fmt(u("pactEnded"), { v: tr.label }))}</p><p class="pact-q"><b>${esc(u("pactHowQ"))}</b></p>
      <div class="seg3 pact-how">${PACT_HOW.map(h => `<button class="tog" data-act="pacthow" data-h="${h}">${esc(u("pactHow_" + h))}</button>`).join("")}</div>${pactPast()}</section>`;
    const x = pactTask(tr), on = x && (x.k === "tierStep" ? S.tasks[x.id] === "ok" : trHas(x.id));
    return `<section class="sec card pact"><p class="pact-k">${esc(u("pactT"))}</p><h2 class="h pact-v"><i class="dotc" style="background:${G[tr.s].color}"></i> ${esc(fmt(u("pactNow"), { v: tr.label }))}</h2><p class="m pact-left">${esc(leftText(left))}</p>
      ${x ? `<div class="pact-task"><span class="ttag">${esc(u("pactToday"))} · ${esc(u(x.k))}</span><p>${on ? "✓ " : ""}${esc(t(x.tx))}</p><a class="small-btn dark" href="${workUrl(tr.s, tr.i)}">${esc(u("pactGo"))}</a></div>` : ""}${pactPast()}</section>`;
  }
  function pactSheet() {
    openSheet(`<h2 class="h">${esc(u("pactPickT"))}</h2><p class="short">${esc(u("pactPickSub"))}</p>
      ${ORDER.map(s => `<p class="pact-st"><i class="dotc" style="background:${G[s].color}"></i> ${esc(sNm(s))}</p><div class="pact-opts">${C.stages[s].degrees.map((d, i) => `<button class="tog" data-act="pactset" data-v="${s}:${i}">${esc(traitOf(s + ":" + i).label)}</button>`).join("")}</div>`).join("")}`, { kind: "pact", expanded: true });
  }
  let SAW = null; // {to, v}
  const sawName = id => { const st = id === P.active ? S : loadOf(id); return st.edition === "adult" && !(st.name || "").trim() ? u("sawAdultName") : nameOf(id, st); };
  const sawGot = m => { const st = m.from === P.active ? S : loadOf(m.from); return fmt(u(st.gender === "f" ? "sawGotF" : "sawGotM"), { w: sawName(m.from) }); };
  const sawWhat = m => [m.v && traitOf(m.v) ? traitOf(m.v).label : "", m.tx || ""].filter(Boolean).join(" · ");
  const sawMine = () => F.seen.filter(m => m.to === P.active && P.list.includes(m.from));
  function sawSheet() {
    const others = P.list.filter(id => id !== P.active);
    if (!others.length) { openSheet(`<h2 class="h">${esc(u("sawT"))}</h2><p class="short">${esc(u("sawOne"))}</p>${P.list.length < PMAX ? `<button class="btn block" data-act="profadd">${esc(u("sawAdd"))}</button>` : ""}`, { kind: "saw" }); return; }
    if (!SAW || !others.includes(SAW.to)) {
      openSheet(`<h2 class="h">${esc(u("sawWho"))}</h2><div class="saw-who">${others.map(id => `<button class="mapopt" data-act="sawto" data-p="${id}"><b>${esc(sawName(id))}</b></button>`).join("")}</div>`, { kind: "saw" }); return;
    }
    const tx = (document.getElementById("sawTx") || {}).value || "";
    openSheet(`<h2 class="h">${esc(u("sawWhat"))}</h2><p class="short">${esc(sawName(SAW.to))} · ${esc(u("sawWhatSub"))}</p>
      <div class="pact-opts">${allTraits().map(tr => `<button class="tog ${SAW.v === tr.s + ":" + tr.i ? "on" : ""}" data-act="sawv" data-v="${tr.s}:${tr.i}" aria-pressed="${SAW.v === tr.s + ":" + tr.i}">${esc(tr.label)}</button>`).join("")}</div>
      <input id="sawTx" class="eve-in" type="text" maxlength="120" autocomplete="off" dir="auto" value="${esc(tx)}" placeholder="${esc(u("sawPh"))}" aria-label="${esc(u("sawPh"))}">
      <button class="btn block" data-act="sawsend">${esc(u("sawSend"))}</button>`, { kind: "saw", expanded: true });
  }
  // new messages for the profile now open: one quiet sheet, then they stay in "What my family saw in me"
  function sawCheck() {
    if (sheetState && sheetState.kind !== "settings") return;
    const nw = sawMine().filter(m => !m.got); if (!nw.length) return;
    const now = Date.now(); nw.forEach(m => { m.got = now; }); saveFamily(); FX("ok");
    sawGotSheet(nw.map(m => m.id));
  }
  function sawGotSheet(ids) {
    const ms = F.seen.filter(m => ids.includes(m.id) && m.to === P.active);
    openSheet(`<h2 class="h">${esc(u("sawGotT"))}</h2><ul class="saw-list">${ms.map(m => `<li><b>${esc(sawGot(m))}:</b> <bdi>${esc(sawWhat(m))}</bdi></li>`).join("")}</ul>
      <button class="btn block" data-act="close">${esc(u("sawGotOk"))}</button><button class="linkbtn" type="button" data-act="seenopen" style="display:block;margin:8px auto 0">${esc(u("seenT"))}</button>`, { kind: "sawgot", ids });
  }
  /* ---------- the hidden deed, khabī'a: a written line among «نِعَم الله عليّ», marked 🤲; no points, no mix, no presence,
     seen only by the profile's owner ---------- */
  const KH_AR = "وَرَجُلٌ تَصَدَّقَ بِصَدَقَةٍ فَأَخْفَاهَا حَتَّى لَا تَعْلَمَ شِمَالُهُ مَا تُنْفِقُ يَمِينُهُ";
  function khSheet() { TWD = { k: "kh", f: "" }; twSheet(true); }

  /* ---------- Tadwin «علّم بالقلم», version 2 (docs/TADWIN-SPEC.md, approved 23 Nov 2026): #/tadwin, kept by the profile's owner alone.
     Top to bottom: the free writing, saved to «دفتري»; «استخرج النعم والتحديات» (only when the server answers); «نِعَم الله عليّ»;
     «تحدّياتي» (adults «مجاهداتي»); «رأيتُ خيرًا». Never shown in the record, the parent views or the family features; carried by the backup.
     Verses matched to Tanzil (quran-uthmani and quran-simple), shown in the vowelled simple script like the rest of the app. ---------- */
  const PEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1.1-4.6L15.6 4.9a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.6 18.9z"/><path d="M13.6 6.9l3.5 3.5"/><path d="M13 20h7"/></svg>';
  const V_QALAM = "الَّذِي عَلَّمَ بِالْقَلَمِ", V_KIRAM = "كِرَامًا كَاتِبِينَ", V_YUSR = "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا";
  const twList = k => (Array.isArray(S[k]) ? S[k] : []);
  const twId = now => (now.toString(36) + Math.random().toString(36).slice(2, 6)).slice(0, 24);
  const twClean = v => String(v || "").replace(/[\r\n\t]+/g, " ").replace(/[<>{}\u0000-\u001f]/g, "").trim().slice(0, TW_LEN);
  const RMO = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const verse = (ar, en, ref, cls) => `<figure class="quote tw-q${cls ? " " + cls : ""}"><p class="qar" lang="ar">﴿${esc(ar)}﴾</p>${L() === "en" ? `<p class="qen" lang="en">${esc(u(en))}</p>` : ""}<figcaption class="ref"><bdi>${esc(refFmt(u(ref)))}</bdi></figcaption></figure>`;
  // the Hijri date (Umm al-Qura); the closing card shows from 20 Dhu al-Hijja to 10 Muharram
  const HJ = (() => { try { return new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric", year: "numeric" }); } catch (e) { return null; } })();
  function hijri(t) { if (!HJ) return null; try { const p = {}; HJ.formatToParts(new Date(t)).forEach(x => { p[x.type] = x.value; }); const y = parseInt(p.year, 10), m = parseInt(p.month, 10), d = parseInt(p.day, 10); return y && m && d ? { y, m, d } : null; } catch (e) { return null; } }
  const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const BURN_TEST = params.get("burntest") === "1" && LOCAL; // testing only: the closing card outside its days, on a local server
  function yearEnd() { const h = hijri(Date.now()); if (!h) return 0; if (BURN_TEST) return h.y; return h.m === 12 && h.d >= 20 ? h.y : h.m === 1 && h.d <= 10 ? h.y - 1 : 0; }
  function yeCard() {
    const y = yearEnd(); if (!y || S.burnY === y) return "";
    const n = twList("chal").length;
    return `<section class="sec card ye-card"><p class="pact-k">${esc(u("yeT"))} · <bdi>${esc(fmt(u("yeYear"), { y }))}</bdi></p><p class="sub">${esc(fmt(u(n ? "yeSub" : "yeSubClean"), { y }))}</p>
      <button class="btn block" data-act="${n ? "burnask" : "burnreview"}">${esc(u(n ? "yeBurn" : "yeReview"))}</button></section>`;
  }

  /* The journal analysis: the client of POST /api/extract (outputs/server/src/extract.js). No AI for children (owner decision,
     23 Nov 2026): it exists only on the account holder's own profile (p1) in the adult edition, for a signed-in adult who
     has attested being 18 or older. It shows only when GET /api/health answers {ok: true, ai: true} and GET /api/me answers 200 with
     account.adult_at set (POST /api/account/adult), each within 2.5 s, checked at most once a minute. On the static site both answer
     with a page, so it stays hidden. Kids' profiles and family members' profiles never check. */
  function apiJson(path, opt, ms, ac = typeof AbortController === "function" ? new AbortController() : null) {
    const tm = setTimeout(() => { if (ac) ac.abort(); }, ms || 2500);
    return fetch(path, Object.assign({ credentials: "same-origin", cache: "no-store", headers: { accept: "application/json" } }, opt || {}, ac ? { signal: ac.signal } : {}))
      .then(r => { const ct = (r.headers.get("content-type") || "").toLowerCase();
        return ct.includes("application/json") ? r.json().then(b => ({ status: r.status, body: b }), () => ({ status: r.status, body: null })) : { status: r.status, body: null }; })
      .finally(() => clearTimeout(tm));
  }
  const extMine = () => ADU() && P.active === "p1"; // the server's OWNER_PID
  function extCheck() { if (extMine() && !ACC.busy && (!ACC.asked || Date.now() - ACC.chk > 60000)) accCheck(false, true); }
  const extOn = () => false;
  /* The journal analysis (the owner's request, 27 Nov 2026): with the adult's one-time consent (S.aiOn, the time it was given),
     each page they save, or photograph from a paper notebook, goes to POST /api/extract, which asks OpenAI on the server. The
     answer becomes dated lines in the existing lists, each one editable and removable like a line written by hand:
       good       -> bless  {src: "ai", n: the page's id}   «نعم الله عليّ» (good deeds, achievements, blessings)
       challenges -> chal   {src: "ai", n}                  «تحدياتي» / «مجاهداتي»
       hidden     -> khabia {n}                             the hidden deed, never scored or counted
     Each line takes the page's time, so it sits on the page's day. Saving a page again replaces its earlier lines from the
     analysis, unless the writer has edited one, or marked a challenge overcome. Adults only, as above; the children's edition
     never draws any of this, and never calls the server. */
  const aiLive = () => false;
  const aiRequests = new Set();
  let AIQ = null; // {tok, n: the page's id ("" for a photo still being read), ph: "wait" | "pwait" | "done" | "pdone" | "none" | "pnone" | "bad" | "err" | "sign", care}
  const AI_ST = { paused: "aiPaused", back: "aiBack", bdone: "aiBackDone", wait: "aiWait", pwait: "aiPhotoWait", done: "aiDone", pdone: "aiPhotoDone", none: "twExtNone", pnone: "aiPhotoNone", bad: "aiPhotoBad", err: "twExtErr", sign: "twExtSign" };
  function aiStatus() {
    const q = AIQ, busy = q && (q.ph === "wait" || q.ph === "pwait" || q.ph === "back");
    return `<div id="ai-st" class="ai-st" role="status" aria-live="polite">${q ? `<p class="${busy ? "ex-wait" : q.ph === "done" || q.ph === "pdone" || q.ph === "bdone" ? "tw-ok" : ""}">${busy ? `<span class="ex-dot" aria-hidden="true"></span> ` : q.ph === "done" || q.ph === "pdone" || q.ph === "bdone" ? `<span aria-hidden="true">✓</span> ` : ""}${esc(fmt(u(AI_ST[q.ph] || "twExtErr"), { c: q.left || 0 }))}</p>${q.care ? `<p class="ex-care" role="note">${esc(q.care)}</p>` : ""}` : ""}</div>`;
  }
  // the 18+ line on the journal page: a calm card before the consent, a short line with «أوقفه» after it
  function aiBar() {
    if (!extMine() || !ACC.ai) return "";
    if (aiLive()) return `<div class="ai-bar on"><p><span class="ai-18" aria-hidden="true">18+</span> ${esc(u("aiOnL"))} <button class="linkbtn" data-act="aioff" type="button">${esc(u("aiOff"))}</button></p>
      ${ACC.aiImg ? `<label class="btn ghost block ai-photo">${CAM_I}<span>${esc(u("aiPhoto"))}</span><input type="file" accept="image/*" data-ai-photo hidden></label>` : ""}</div>`;
    return `<div class="ai-bar"><p class="ai-t"><span class="ai-18" aria-hidden="true">18+</span> ${esc(u("aiT"))}</p><p class="sub">${esc(u("aiB"))}</p>
      <button class="btn ghost block" data-act="aiopt" type="button">${esc(u("aiGo"))}</button></div>`;
  }
  const CAM_I = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.6"/></svg>';
  // the status and the lists change in place: the page is not redrawn under a writer who is typing
  function aiPaint() {
    [["ai-st", aiStatus], ["tw-bless", twBless], ["tw-chal", twChal]].forEach(([id, f]) => { const el = document.getElementById(id); if (el) el.outerHTML = f(); });
  }
  function aiPost(body, ms, tok, id, ok, fail) {
    const request = new AbortController(), consent = S.aiOn, email = ACC.me.email;
    aiRequests.add(request);
    const current = () => aiRequests.has(request) && P.active === body.pid && aiLive() && S.aiOn === consent && ACC.me.email === email;
    apiJson("/api/extract", { method: "POST", headers: API_H, body: JSON.stringify(body) }, ms, request).then(r => {
      if (!current()) { if (aiRequests.has(request) && fail) fail(); return; }
      const mine = AIQ && AIQ.tok === tok;
      if (r.status === 200 && isObj(r.body)) { ok(r.body, mine); return; }
      if (r.status === 403 && isObj(r.body) && r.body.error === "adult_attestation_required") { ACC.me.adult_at = 0; if (mine) AIQ = null; if (fail) fail(); aiPaint(); aiOptSheet(id); return; }
      if (r.status === 401) { ACC.me = null; SYNC = null; }
      if (mine) { AIQ.ph = r.status === 401 ? "sign" : r.body?.error === "ai_unavailable" ? "paused" : "err"; aiPaint(); }
      if (fail) fail();
    }).catch(() => {
      if (current() && AIQ && AIQ.tok === tok) { AIQ.ph = "err"; aiPaint(); }
      if (aiRequests.has(request) && fail) fail();
    }).finally(() => aiRequests.delete(request));
  }
  // one page: its earlier lines from the analysis go, the new ones come with the page's time
  function aiApply(n, b) {
    const ls = v => [...new Set((Array.isArray(v) ? v : []).filter(x => typeof x === "string").map(twClean).filter(Boolean))].slice(0, 6);
    const good = ls(Array.isArray(b.good) ? b.good : b.blessings), ch = ls(b.challenges), kh = ls(b.hidden);
    const fresh = e => e.n === n.id && !e.u;
    S.bless = twList("bless").filter(e => !(fresh(e) && e.src === "ai"));
    S.chal = twList("chal").filter(e => !(fresh(e) && e.src === "ai" && !e.done));
    S.khabia = twList("khabia").filter(e => !fresh(e));
    const now = Date.now(); let c = 0;
    const add = (key, tx, extra) => { S[key] = twList(key).concat([Object.assign({ id: twId(now + c), t: n.t + c, tx, n: n.id }, extra)]).slice(-TW_MAX); c++; };
    good.forEach(tx => add("bless", tx, { src: "ai" })); ch.forEach(tx => add("chal", tx, { src: "ai" })); kh.forEach(tx => add("khabia", tx, {}));
    save();
    return c;
  }
  function aiRun(id, left, next) {
    const n = twList("notes").find(e => e.id === id); if (!n || !extOn() || n.tx.length < 10) return;
    if (!aiLive()) { aiOptSheet(id); return; }
    const tok = Date.now() + Math.random(); AIQ = { tok, n: id, ph: next ? "back" : "wait", left: left || 0, care: "" }; aiPaint();
    const body = { pid: P.active, text: n.tx, edition: "adult", lang: L() }; if (S.gender) body.gender = S.gender; // only the adult's own writing
    aiPost(body, 90000, tok, id, (b, mine) => {
      const cur = twList("notes").find(e => e.id === id);
      if (!cur || cur.tx !== body.text) { if (next) next(); return; }
      S.aiSeen = (Array.isArray(S.aiSeen) ? S.aiSeen.filter(x => x !== id) : []).concat([id]).slice(-NOTE_MAX);
      const c = aiApply(cur, b), care = txt(b.care, 300);
      if (next) { if (mine && left <= 1) AIQ.ph = "bdone"; aiPaint(); next(); return; }
      if (mine) { AIQ.ph = c ? "done" : "none"; AIQ.care = care; aiPaint(); if (!document.getElementById("ai-st")) toast(u(c ? "aiDone" : "twExtNone"), 4500); }
      else aiPaint();
    }, next ? () => { AIB = false; } : null);
  }
  /* The owner's request (3 Dec 2026): once the analysis is on, the pages written before are analysed too, without a button:
     one at a time, newest first, while the journal page is open. A page counts as done once its answer came back (S.aiSeen),
     or if lines from it are already in the lists. Any error stops the round; the next visit to the journal page goes on. */
  let AIB = false;
  function aiStopRequests() {
    for (const request of aiRequests) request.abort();
    aiRequests.clear();
    AIB = false;
    AIQ = null;
  }
  function aiBackfill() {
    if (AIB || !aiLive() || !document.getElementById("ai-st")) return;
    const seen = new Set(Array.isArray(S.aiSeen) ? S.aiSeen : []);
    const had = new Set([...twList("bless"), ...twList("chal"), ...twList("khabia")].map(e => e.n).filter(Boolean));
    const todo = twList("notes").filter(e => e.tx.length >= 10 && !seen.has(e.id) && !had.has(e.id)).sort((a, b) => b.t - a.t);
    if (!todo.length || (AIQ && (AIQ.ph === "wait" || AIQ.ph === "pwait"))) return;
    AIB = true;
    aiRun(todo[0].id, todo.length, () => { AIB = false; setTimeout(aiBackfill, 1200); });
  }
  // a photographed page: made smaller on the device (1600 px at most, JPEG), read on the server, kept as a page of the notebook
  function aiShrink(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), img = new Image();
      const end = (f, v) => { URL.revokeObjectURL(url); f(v); };
      img.onload = () => {
        try {
          const w = img.naturalWidth, h = img.naturalHeight; if (!w || !h) throw new Error("empty");
          const enc = (max, q) => { const k = Math.min(1, max / Math.max(w, h)), cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
            const x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(img, 0, 0, cv.width, cv.height); return cv.toDataURL("image/jpeg", q); };
          let d = enc(1600, 0.85); if (d.length > 1900000) d = enc(1400, 0.72); if (d.length > 1900000) d = enc(1100, 0.6);
          if (!/^data:image\/jpeg;base64,/.test(d) || d.length > 1900000) throw new Error("size");
          end(res, d);
        } catch (e) { end(rej, e); }
      };
      img.onerror = () => end(rej, new Error("decode"));
      img.src = url;
    });
  }
  const dayNoon = d => { const [y, m, dd] = d.split("-").map(Number); return new Date(y, m - 1, dd, 12).getTime(); };
  function aiPhoto(input) {
    const f = input.files && input.files[0]; input.value = "";
    if (!f || !aiLive() || !ACC.aiImg) return;
    const tok = Date.now() + Math.random(), pid = P.active, consent = S.aiOn; AIQ = { tok, n: "", ph: "pwait", care: "" }; aiPaint();
    const bad = () => { if (AIQ && AIQ.tok === tok) { AIQ.ph = "bad"; aiPaint(); } };
    if (f.type && !/^image\//.test(f.type)) { bad(); return; }
    aiShrink(f).then(image => {
      if (P.active !== pid || !aiLive() || S.aiOn !== consent || AIQ?.tok !== tok) return;
      const body = { pid, image, edition: "adult", lang: L() }; if (S.gender) body.gender = S.gender;
      aiPost(body, 130000, tok, "", (b, mine) => {
        const tx = noteTx(b.text);
        if (!tx) { if (mine) { AIQ.ph = "pnone"; aiPaint(); } return; }
        const now = Date.now(), d = typeof b.date === "string" && DAY_RE.test(b.date) && b.date <= today() && dayNoon(b.date) >= MIN_T ? b.date : "";
        const n = { id: twId(now), t: d && d !== today() ? dayNoon(d) : now, d: d || today(), tx };
        S.notes = twList("notes").concat([n]).slice(-NOTE_MAX); TW_LAST = n.id;
        aiApply(n, b); FX("ok");
        if (mine) { AIQ.n = n.id; AIQ.ph = "pdone"; AIQ.care = txt(b.care, 300); }
        const nb = document.getElementById("tw-nb"); if (nb) nb.outerHTML = twNotebook();
        aiPaint();
      });
    }, bad);
  }
  document.addEventListener("change", e => { const el = e.target; if (el && el.matches && el.matches("input[data-ai-photo]")) aiPhoto(el); });


  /* ---------- the family account and sync (owner decision, 23 Nov 2026: accounts launch; sign-in with Google only).
     Optional: the app stays complete signed out and offline, and nothing here runs until someone signs in on this device.
     Signed in, every profile's journal (notes, blessings, challenges, hidden deeds) and the rest of its progress (one
     "state" object) go to POST /api/sync (outputs/server/src/sync.js). A line goes up when its content differs from what was
     last synced (a hash per line in SKEY), a line gone from the device goes up as a deletion, and the server's last-write-wins
     answer comes back and is cleaned by cleanState like any stored data. The first sync of a device pulls the account's copy
     before pushing, so a new device never overwrites the family's progress. Display settings (language, font size, map,
     the first-open screens) stay per device. ---------- */
  var SYNC = null, SYNC_T = 0, SYNC_QUIET = false; // var: save() can run before this block
  const SKEY = "tazkiya-sync", SYNC_MAX = 250000, MIN_T = Date.UTC(2020, 0, 1), PROF_MAX = 4;
  const ACC = { srv: false, google: false, ai: false, aiImg: false, me: null, asked: false, chk: 0, busy: false, run: false, again: false, err: false, last: 0 };
  const JK = Object.create(null), KJ = Object.create(null);
  const ST_SKIP = new Set(["notes", "bless", "chal", "khabia", "twV", "twDraft", "parent", "fs", "lang", "intro", "tour", "map"]); // twDraft: a page not yet saved stays here
  const API_H = { "content-type": "application/json", accept: "application/json", "x-tazkiya": "1" };
  const canon = v => (Array.isArray(v) ? "[" + v.map(canon).join(",") + "]"
    : isObj(v) ? "{" + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}"
    : JSON.stringify(v === undefined ? null : v));
  const hsh = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36) + "." + s.length.toString(36); };
  const entHash = e => { const o = Object.assign({}, e); delete o.u; return hsh(canon(o)); };
  const stOf = s => { s=publicProfile(s); const o = {}; Object.keys(s).forEach(k => { if (!ST_SKIP.has(k)) o[k] = s[k]; }); return o; };
  const stHash = s => hsh(canon(stOf(s)));
  function syncLoad() {
    try { const o = JSON.parse(localStorage.getItem(SKEY) || "null");
      if (isObj(o) && typeof o.email === "string" && o.email) return { email: o.email, cursor: typeof o.cursor === "string" ? o.cursor : "0", base: isObj(o.base) ? o.base : {},
        gone: Array.isArray(o.gone) ? o.gone.filter(p => PID_RE.test(p)) : [], fresh: Array.isArray(o.fresh) ? o.fresh.filter(p => PID_RE.test(p)) : [],
        prof: isObj(o.prof) ? o.prof : {}, linked: o.linked === true, at: num(o.at, 0, 4102444800000) || 0 }; } catch (e) {}
    return null;
  }
  function syncStore() { if (SYNC) try { localStorage.setItem(SKEY, JSON.stringify(SYNC)); } catch (e) {} }
  function syncForget() { hideDiary(); SYNC = null; clearTimeout(SYNC_T); try { localStorage.removeItem(SKEY); } catch (e) {} }
  // after a change: within a few seconds, and at most every 20 seconds (typing saves often; the server allows 600 syncs an hour)
  function syncSoon(ms) { if (!SYNC || SYNC_QUIET) return; clearTimeout(SYNC_T); SYNC_T = setTimeout(syncNow, ms != null ? ms : Math.max(4000, 20000 - (Date.now() - ACC.last))); }
  const stateOf = id => (id === P.active ? S : loadOf(id));
  // writes a profile's state after changes from the account, cleaned like stored data, without starting another sync
  function putState(id, st) {
    const c = cleanState(JSON.parse(JSON.stringify(st)));
    if (!c) return stateOf(id); // a copy the app would not load is never applied
    const s = Object.assign(fresh(), c);
    if (id === P.active) { s.parent = S.parent; S = s; storyHandoff(); SYNC_QUIET = true; try { save(); } finally { SYNC_QUIET = false; } }
    else { MEM[id] = s; try { localStorage.setItem(keyOf(id), profileRaw(id,s)); } catch (e) { storeFail(e); } }
    return s;
  }
  function dropProfile(id) { // deleted on another device of the account
    if (id === "p1" || !P.list.includes(id)) return;
    try { localStorage.removeItem(keyOf(id)); localStorage.removeItem(keyOf(id) + ":unreadable"); } catch (e) {} delete MEM[id];
    P.list = P.list.filter(x => x !== id); if (SYNC) delete SYNC.base[id];
    if (P.active === id) { const lang = S.lang; P.active = "p1"; S = loadOf("p1"); S.lang = lang; storyHandoff(); }
    saveProfiles(); F.seen = F.seen.filter(m => m.to !== id && m.from !== id); saveFamily();
  }
  // the account's profiles: new ones join this device (up to four), deleted ones leave it (except on the first sync, where this
  // device's profile in that place is a new person and goes up as fresh)
  function adoptProfiles(list, first) {
    if (!Array.isArray(list)) return false;
    let changed = false; SYNC.prof = {};
    list.forEach(p => {
      if (!isObj(p) || typeof p.pid !== "string" || !PID_RE.test(p.pid)) return;
      SYNC.prof[p.pid] = p.gone ? 1 : 0;
      if (p.gone) {
        if (P.list.includes(p.pid) && p.pid !== "p1" && !SYNC.fresh.includes(p.pid)) { if (first) SYNC.fresh.push(p.pid); else { dropProfile(p.pid); changed = true; } }
        return;
      }
      if (!P.list.includes(p.pid) && P.list.length < PMAX && !SYNC.gone.includes(p.pid)) {
        P.list.push(p.pid);
        const s = Object.assign(fresh(), { name: txt(p.name, 20), edition: p.edition === "adult" ? "adult" : "kids", intro: true, tour: true });
        MEM[p.pid] = s; try { localStorage.setItem(keyOf(p.pid), profileRaw(p.pid,s)); } catch (e) { storeFail(e); }
        changed = true;
      }
    });
    if (changed) saveProfiles();
    return changed;
  }
  // which profiles of this device go up: the account holds four at most
  function syncPids() {
    const live = Object.keys(SYNC.prof).filter(p => SYNC.prof[p] === 0), out = [];
    let n = live.length;
    P.list.forEach(p => { if (live.includes(p)) out.push(p); else if (n < PROF_MAX) { n++; out.push(p); } });
    return out;
  }
  // this device's changes since the last sync, and the hash of every line as it was sent (snap)
  function localChanges(pids) {
    const out = [], snap = {}, now = Date.now();
    pids.forEach(pid => {
      const st = stateOf(pid), b = SYNC.base[pid] || {}, here = new Set();
      Object.keys(JK).forEach(k => (Array.isArray(st[k]) ? st[k] : []).forEach(e => {
        const key = JK[k] + ":" + e.id; here.add(key);
        const h = entHash(e); snap[pid + "|" + key] = h;
        if (b[key] === h) return;
        // the server would refuse these (it checks the same rules): they stay on this device
        if (!TWID_RE.test(e.id) || !Number.isInteger(e.t) || e.t < MIN_T || e.t > now + 86400000 || (k !== "khabia" && !e.tx)) return;
        const data = {}; Object.keys(e).forEach(f => { if (f !== "id" && f !== "t" && f !== "u") data[f] = e[f]; });
        out.push({ pid, kind: JK[k], id: e.id, t: e.t, u: now, data });
      }));
      Object.keys(b).forEach(key => {
        if (key === "state:main" || here.has(key)) return;
        const i = key.indexOf(":"), kind = key.slice(0, i), id = key.slice(i + 1);
        if (!KJ[kind] || !TWID_RE.test(id)) { delete b[key]; return; }
        snap[pid + "|" + key] = null; out.push({ pid, kind, id, t: now, u: now, del: true });
      });
      // Send every state before paging journal uploads advances the cursor.
      const so = stOf(st), sj = JSON.stringify(so), sh = hsh(canon(so)); snap[pid + "|state:main"] = sh;
      if (b["state:main"] !== sh && sj.length <= SYNC_MAX) out.unshift({ pid, kind: "state", id: "main", t: now, u: now, data: { s: so } });
    });
    return { out, snap };
  }
  // The server serializes snapshots. Replay only achievements absent from
  // the winning snapshot, using the same scoring rules as an interactive tap.
  function mergeProgress(local, remote) {
    if ((local.resetAt || 0) !== (remote.resetAt || 0))
      return (local.resetAt || 0) > (remote.resetAt || 0) ? local : remote;
    // A concurrent withdrawal of consent on either device wins.
    if (!local.aiOn || !local.aiConsent) { delete remote.aiOn; delete remote.aiConsent; }
    for (const k of ["read", "bookRead", "readSecs", "rev", "circles", "chs"])
      if (local[k]) remote[k] = { ...local[k], ...remote[k] };
    for (const [id, v] of Object.entries(local.chs || {})) if (v.t && !remote.chs[id].t) remote.chs[id] = v;
    for (const [id, days] of Object.entries(local.tr))
      remote.tr[id] = [...new Set([...(remote.tr[id] || []), ...days])].sort().slice(-400);
    // Older clients kept stage and time in their recent activity only.
    const oldStage = (k, t) => local.ev?.find(e => e.k === k && e.t === t)?.s;
    const replay = [];
    for (const [id, ok] of Object.entries(local.answered)) {
      if (Object.hasOwn(remote.answered, id)) continue;
      remote.answered[id] = ok;
      const t = local.ansT[id], stage = local.questionStage?.[id] || oldStage("q", t);
      if (t) remote.ansT[id] = t;
      if (stage) replay.push({ t, run: () => scoreQuiz(stage, ok, id, remote) });
    }
    for (const [id, status] of Object.entries(local.tasks)) {
      if (status !== "ok" || remote.tasks[id] === "ok") continue;
      remote.tasks[id] = status;
      const t = local.taskT[id], stage = local.taskStage?.[id] || oldStage("task", t);
      if (t) remote.taskT[id] = t;
      if (stage) replay.push({ t, run: () => scoreTask(stage, id, remote) });
    }
    for (const [id, n] of Object.entries(local.trPts)) {
      const prev = remote.trPts[id] || 0, stage = local.taskStage?.[id];
      if (n <= prev) continue;
      remote.trPts[id] = n;
      if (stage) for (let i = prev; i < n; i++) scoreTask(stage, id, remote);
    }
    // Two devices may each have fewer than seven dates but jointly have a week.
    // Run after task replay has been queued, so an existing award wins.
    const weekly = { "pig-t6":"pig", "human-t4":"human", "ap-t6":"pig", "as-t5":"sabiq", "as-t6":"sabiq" };
    if (remote.age === "9-14") weekly["sabiq-t3"] = "sabiq";
    for (const [id, stage] of Object.entries(weekly)) {
      const dates = [...new Set(remote.tr["week:" + id] || [])].filter(d => d <= today()).sort();
      if (dates.length < 7 || remote.tasks[id] === "ok") continue;
      remote.tasks[id] = "ok";
      const t = remote.taskT[id] = Date.parse(dates[6] + "T12:00:00");
      replay.push({ t, run: () => scoreTask(stage, id, remote) });
    }
    replay.sort((a,b) => a.t - b.t).forEach(e => e.run());
    return remote;
  }
  // the server's rows, applied unless this device changed the same line while the request was out (it goes up next time)
  function applyRows(rows, snap) {
    if (!Array.isArray(rows) || !rows.length) return false;
    const by = {}; let touched = false;
    rows.forEach(r => { if (isObj(r) && typeof r.pid === "string" && P.list.includes(r.pid) && (KJ[r.kind] || r.kind === "state") && typeof r.id === "string") (by[r.pid] = by[r.pid] || []).push(r); });
    Object.keys(by).forEach(pid => {
      const cur = stateOf(pid), st = JSON.parse(JSON.stringify(cur)), b = SYNC.base[pid] = SYNC.base[pid] || {}, done = [];
      let serverHash;
      by[pid].forEach(r => {
        const key = r.kind + ":" + r.id, sk = pid + "|" + key;
        if (r.kind === "state") {
          if (r.id !== "main" || !isObj(r.data) || !isObj(r.data.s)) return;
          const clean = cleanState({ ...r.data.s, notes: st.notes });
          if (!clean?.mix) return;
          const remote = Object.assign(fresh(), clean);
          serverHash = stHash(remote);
          // An acknowledgement may arrive after another tap or an opt-out.
          // Keep that entire newer local edit and queue it against this base.
          const echo = snap && snap[sk] === stHash(r.data.s) && snap[sk] !== stHash(cur);
          const dirty = snap && sk in snap && b[key] !== stHash(cur);
          const incoming = echo ? cur : dirty && serverHash !== stHash(cur)
            ? mergeProgress(cur, remote) : remote;
          const keep = {}; Object.keys(st).forEach(k => { if (ST_SKIP.has(k)) keep[k] = st[k]; });
          Object.keys(st).forEach(k => delete st[k]); Object.assign(st, stOf(incoming), keep);
          done.push(key); return;
        }
        const k = KJ[r.kind], list = Array.isArray(st[k]) ? st[k] : [], was = (Array.isArray(cur[k]) ? cur[k] : []).find(e => e.id === r.id);
        if (!r.del && !isObj(r.data)) return;
        const row = r.del ? null : Object.assign({}, r.data, { id: r.id, t: r.t });
        if (!r.del && snap && sk in snap && (was ? entHash(was) : null) !== snap[sk]) {
          // The device changed the entry during sync. Record what the server received so the next sync can send that change,
          // especially when a just-created page was deleted before its first save was acknowledged.
          if (row) b[key] = entHash(row); else delete b[key];
          return;
        }
        st[k] = list.filter(e => e.id !== r.id);
        if (row) {
          if (r.u > r.t) row.u = r.u;
          st[k].push(row);
          st[k].sort((a, c) => a.t - c.t);
        }
        done.push(key);
      });
      if (!done.length) return;
      const s = putState(pid, st); touched = true;
      done.forEach(key => {
        if (key === "state:main") {
          b[key] = serverHash;
          if (serverHash !== stHash(s)) ACC.again = true;
          return;
        }
        const i = key.indexOf(":"), e = (Array.isArray(s[KJ[key.slice(0, i)]]) ? s[KJ[key.slice(0, i)]] : []).find(x => x.id === key.slice(i + 1));
        if (e) b[key] = entHash(e); else delete b[key];
      });
    });
    return touched;
  }
  const syncOk = r => r.status === 200 && isObj(r.body) && typeof r.body.cursor === "string" && Array.isArray(r.body.changes);
  async function syncNow() {
    if (!SYNC) return;
    if (ACC.run) { ACC.again = true; return; }
    if (navigator.onLine === false) return;
    ACC.run = true; ACC.again = false; ACC.last = Date.now(); clearTimeout(SYNC_T);
    const post = body => apiJson("/api/sync", { method: "POST", headers: API_H, body: JSON.stringify(body) }, 20000);
    let touched = false, failed = false;
    try {
      if (!SYNC.linked) { // the first sync of this device: the account's copy comes first
        let r, more = true;
        while (more) { r = await post({ since: SYNC.cursor }); if (!syncOk(r)) throw r;
          if (adoptProfiles(r.body.profiles, true)) touched = true;
          if (applyRows(r.body.changes, null)) touched = true; SYNC.cursor = r.body.cursor; more = r.body.more === true; }
        SYNC.linked = true; syncStore();
      }
      for (const pid of SYNC.gone.slice()) { // profiles deleted on this device
        const d = await apiJson("/api/profiles/" + pid, { method: "DELETE", headers: API_H }, 10000);
        if (d.status === 200 || d.status === 404) SYNC.gone = SYNC.gone.filter(x => x !== pid); else if (d.status === 401) throw d;
      }
      const pids = syncPids(), { out, snap } = localChanges(pids);
      const profiles = pids.map(pid => { const st = stateOf(pid); return Object.assign({ pid, name: txt(st.name, 20), edition: st.edition === "adult" ? "adult" : "kids" }, SYNC.fresh.includes(pid) ? { fresh: true } : {}); });
      let i = 0, r, sendProf = true;
      do {
        const chunk = out.slice(i, i + 200), body = { since: SYNC.cursor, reconcile: true }; i += 200;
        if (sendProf) body.profiles = profiles; if (chunk.length) body.changes = chunk;
        r = await post(body);
        if (r.status === 409 && isObj(r.body) && PID_RE.test(r.body.pid || "")) { dropProfile(r.body.pid); touched = true; ACC.again = true; break; }
        if (!syncOk(r)) throw r;
        SYNC.fresh = [];
        if (adoptProfiles(r.body.profiles, false)) touched = true;
        (Array.isArray(r.body.rejected) ? r.body.rejected : []).forEach(x => { // a challenge from before the year-end burn: it goes here too
          if (isObj(x) && x.reason === "burned" && P.list.includes(x.pid) && x.kind === "challenge") {
            const st = stateOf(x.pid); if ((st.chal || []).some(e => e.id === x.id)) { putState(x.pid, Object.assign({}, st, { chal: st.chal.filter(e => e.id !== x.id) })); touched = true; }
            if (SYNC.base[x.pid]) delete SYNC.base[x.pid]["challenge:" + x.id];
          } });
        if (applyRows(r.body.changes, snap)) touched = true;
        SYNC.cursor = r.body.cursor; sendProf = false;
      } while (i < out.length || r.body.more === true);
      SYNC.at = Date.now(); ACC.err = false;
    } catch (r) {
      failed = true;
      if (r && r.status === 401) { hideDiary(); ACC.me = null; SYNC = null; } // signed out elsewhere: what is stored stays, for the same account later
      else ACC.err = true;
    } finally {
      ACC.run = false; syncStore();
      if (touched || (sheetState && sheetState.kind === "settings")) accRefresh(touched);
      if (ACC.again && SYNC) syncSoon(1500);
    }
  }
  // after sync or a sign-in change: the settings sheet and the current page show the new state (never under someone typing)
  function accRefresh(syncChanged) {
    setBtnFace();
    if (sheetState && sheetState.kind === "settings") {
      const y = sheet.scrollTop;
      if (syncChanged) render(true);
      settingsSheet(); sheet.scrollTop = y;
      return;
    }
    if (sheetState && sheetState.kind === "intro" && !S.edition) {
      const account = sheet.querySelector(".ed-account");
      const showGoogle = !ACC.me && !!ACC.google;
      if (account && !!account.firstElementChild !== showGoogle) account.innerHTML = showGoogle ? gBtn() : "";
      return;
    }
    const ae = document.activeElement;
    if (!sheet.hidden || (ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName))) return;
    render(true);
  }
  // signedIn: just back from Google; ask: the adult's journal asks even on a device never signed in (the extract button)
  function accCheck(signedIn, ask) {
    if (ACC.busy || !/^https?:$/.test(location.protocol) || typeof fetch !== "function") return;
    ACC.busy = true; ACC.chk = Date.now();
    const stored = syncLoad(), was = canon([ACC.srv, ACC.google, ACC.ai, ACC.aiImg, ACC.me]);
    apiJson("/api/health").then(h => {
      const ok = h.status === 200 && isObj(h.body) && h.body.ok === true;
      ACC.srv = ok; ACC.google = ok && isObj(h.body.sign_in) && h.body.sign_in.google === true; ACC.ai = ok && h.body.ai === true; ACC.aiImg = ACC.ai && h.body.ai_image === true;
      if (ok && (signedIn || stored || ask)) { ACC.asked = true; return apiJson("/api/me"); }
      return null; // never signed in on this device: no account request
    }).then(m => {
      if (!m) return;
      if (m.status === 200 && isObj(m.body) && isObj(m.body.account)) {
        const pic = m.body.account.picture;
        ACC.me = { email: txt(m.body.account.email, 254), adult_at: num(m.body.account.adult_at, 0, 4102444800000) || 0,
          picture: typeof pic === "string" && pic.length <= 1000 && /^https:\/\/lh3\.googleusercontent\.com\/[^\s"'<>]*$/.test(pic) ? pic : "" };
        if (!SYNC) { SYNC = stored && stored.email === ACC.me.email ? stored : { email: ACC.me.email, cursor: "0", base: {}, gone: [], fresh: [], prof: {}, linked: false, at: 0 }; syncStore(); }
        if (signedIn) toast(u("accIn"), 4000);
        syncSoon(0);
      } else if (m.status === 401) { hideDiary(); ACC.me = null; SYNC = null; }
    }).catch(() => {}).then(() => { ACC.busy = false; if (was !== canon([ACC.srv, ACC.google, ACC.ai, ACC.aiImg, ACC.me])) accRefresh(); });
  }
  function accInit() {
    const h = location.hash, inNow = /^#\/signed-in/.test(h), err = /^#\/signin/.test(h);
    if (inNow || err) { try { history.replaceState(null, "", location.pathname + location.search + "#/"); } catch (e) {} if (err) toast(u("accErr"), 5000); }
    accCheck(inNow); // also on a device never signed in: only /api/health, to know whether to offer the Google button
    window.addEventListener("online", () => { if (SYNC) syncSoon(500); else if (syncLoad()) accCheck(false); });
    window.addEventListener("storage", e => {
      if ((e.key === SKEY || e.key === null) && storyAccount() !== sessionAccount) {
        retireStoryPage(); location.reload(); return;
      }
      if ((e.key === PKEY || e.key === keyOf(P.active) || e.key === null) && storySurface()) checkStoryDisk();
    });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && SYNC && Date.now() - (SYNC.at || 0) > 60000) syncSoon(500); });
  }
  // the account block in settings: shown once the server answers (never on a copy of the site without it)
  function accDelSheet() {
    openSheet(`<h2 class="h">${esc(u("accDel"))}</h2><p class="short">${esc(u("accDelQ"))}</p>
      <div class="row"><button class="btn ghost" data-act="close">${esc(u("twDelNo"))}</button><button class="btn" data-act="accdelyes">${esc(u("accDelYes"))}</button></div>`, { kind: "accdel" });
  }
  function accOut() {
    hideDiary();
    apiJson("/api/auth/logout", { method: "POST", headers: API_H, body: "{}" }, 8000).catch(() => null).then(r => {
      if (!r || (r.status !== 200 && r.status !== 401)) { toast(u("accFail"), 4000); return; }
      aiStopRequests(); ACC.me = null; syncForget(); toast(u("accOutDone"), 4000); accRefresh();
    });
  }
  async function accDelete() {
    hideDiary();
    // this account's unsaved diary text, if any waits on this device, goes with the account
    const drafts = draftSlots(DRAFT).length ? await apiJson("/api/journal/status", { method: "POST", headers: API_H, body: "{}" }, 10000).catch(() => null) : null;
    apiJson("/api/account", { method: "DELETE", headers: API_H, body: JSON.stringify({ confirm: "delete" }) }, 10000).catch(() => null).then(r => {
      if (!r || (r.status !== 200 && r.status !== 401)) { toast(u("accFail"), 4000); return; }
      const salt = drafts && drafts.body && drafts.body.salt;
      if (salt) try { draftSlots(DRAFT + salt + ":").forEach(k => localStorage.removeItem(k)); } catch (e) {}
      aiStopRequests(); ACC.me = null; syncForget(); sheetState = null; closeSheet(); toast(u("accDeleted"), 5000); render(true);
    });
  }
  // before the first analysis, once: the account holder states they are over eighteen (kept with its time on the server)
  // and agrees that their pages go to OpenAI to be read (kept on this profile as S.aiOn)
  function aiOptSheet(id) {
    openSheet(`<h2 class="h">${esc(u("aiOptT"))}</h2><ul class="ai-opt">${["aiOpt1", "aiOpt2", "aiOpt3", "aiOpt4"].map(k => `<li>${esc(u(k))}</li>`).join("")}</ul>
      <button class="btn block" data-act="adultyes" data-id="${esc(id || "")}">${esc(u("aiYes"))}</button>
      <p style="margin:10px 0 0"><a class="linkbtn" href="privacy/" target="_blank" rel="noopener">${esc(u("accPriv"))}</a></p>`, { kind: "adult" });
  }
  function adultYes(id) {
    if (!extOn() || sheetState?.kind !== "adult") return;
    const consentSheet = sheetState, email = ACC.me.email;
    const go = () => { S.aiOn = Date.now(); S.aiConsent = 1; save(); sheetState = null; closeSheet(); FX("ok"); render(true); toast(u("aiOnDone"), 4000); if (id) aiRun(id); else setTimeout(aiBackfill, 600); };
    if (ACC.me.adult_at) { go(); return; }
    apiJson("/api/account/adult", { method: "POST", headers: API_H, body: JSON.stringify({ confirm: true }) }, 10000).catch(() => null).then(r => {
      if (sheetState !== consentSheet || !extOn() || ACC.me.email !== email) return;
      if (r && r.status === 200 && isObj(r.body) && r.body.adult_at) { ACC.me.adult_at = num(r.body.adult_at, 0, 4102444800000) || Date.now(); go(); }
      else if (r && r.status === 401) { ACC.me = null; SYNC = null; sheetState = null; closeSheet(); extSignSheet(); }
      else toast(u("adFail"), 4000);
    });
  }
  function extSignSheet() {
    openSheet(`<h2 class="h">${esc(u("aiT"))}</h2><p class="short">${esc(u("twExtSign"))}</p>
      ${ACC.google ? `<a class="btn block" href="api/auth/google/start">${esc(u("accGoogle"))}</a>` : ""}
      <p style="margin:10px 0 0"><a class="linkbtn" href="privacy/" target="_blank" rel="noopener">${esc(u("accPriv"))}</a></p>`, { kind: "extsign" });
  }

  // the free writing: a new page, or an entry of the notebook reopened (TWE: its id; TWX: its text being edited)
  let TWE = null, TWX = null, TW_LAST = "", NB_N = 30, BL_ALL = false, CH_ALL = false, DR_T = 0;
  const twAfter = () => `<div class="tw-after" role="status"><p class="tw-ok"><span aria-hidden="true">✓</span> ${esc(u("twNoteSaved"))}</p></div>`;
  function twWrite() {
    const ed = TWE ? twList("notes").find(e => e.id === TWE) : null; if (!ed) { TWE = null; TWX = null; }
    const val = ed ? (TWX != null ? TWX : ed.tx) : (S.twDraft || ""), last = !ed && TW_LAST ? twList("notes").find(e => e.id === TW_LAST) : null;
    return `<section class="tw-write${ed ? " editing" : ""}" id="tw-write"><h2 class="h tw-wh" id="twWriteH">${PEN}<span>${esc(ed ? fmt(u("twEditT"), { d: fmtDate(ed.t) }) : u("twWriteT"))}</span></h2>
      <textarea id="twNote" class="tw-note" rows="9" maxlength="${NOTE_LEN}" dir="auto" autocomplete="off" spellcheck="true" placeholder="${esc(u("twWritePh"))}" aria-labelledby="twWriteH">${esc(val)}</textarea>
      <div class="tw-wacts"><button class="btn" data-act="nbsave">${esc(u(ed ? "twEditSave" : "twWriteSave"))}</button>${ed ? `<button class="btn ghost" data-act="nbcancel">${esc(u("twEditCancel"))}</button>` : ""}</div>
      ${last ? twAfter(last) : ""}${extMine() ? aiStatus() + aiBar() : ""}</section>`;
  }
  const more = (n, shown, k) => n > shown ? `<button class="linkbtn tw-more" data-act="twall" data-k="${k}">${esc(fmt(u("twMoreN"), { c: n }))}</button>` : "";
  /* «دفتري» (fixed 24 Nov 2026): it was a closed fold that every redraw and reload closed again, so what was written seemed gone
     until the fold was opened. Now the latest three pages stay in view under the writing box, with their dates, and
     «دفتري كله» opens the whole notebook at #/tadwin/nb, month by month. */
  const nbItem = (e, full) => `<li class="tw-e nb-e${TWE === e.id ? " on" : ""}"><div class="tw-e-top"><span class="tw-d">${esc(fmtDate(e.t))}</span>${e.u ? `<span>· ${esc(u("twEdited"))}</span>` : ""}</div>
        <p class="nb-tx${full ? " full" : ""}" dir="auto">${esc(e.tx)}</p><div class="nb-acts"><button class="linkbtn" data-act="nbopen" data-id="${esc(e.id)}">${esc(u("twOpen"))}</button>${extOn() && e.tx.length >= 10 ? `<button class="linkbtn" data-act="exgo" data-id="${esc(e.id)}">${esc(u("aiRedo"))}</button>` : ""}<button class="linkbtn tw-del" data-act="twdel" data-k="notes" data-id="${esc(e.id)}">${esc(u("twDel"))}</button></div></li>`;
  function twNotebook() {
    const all = twList("notes").slice().sort((a, b) => b.t - a.t), list = all.slice(0, 3);
    return `<section class="tw-nb" id="tw-nb"><div class="nb-head"><h2 class="h">${esc(u("twNb"))}</h2>${all.length ? `<b class="nb-c" dir="ltr">${all.length}</b>` : ""}</div>
      ${all.length ? `<p class="sub nb-sub">${esc(u("twNbSub"))}</p><ul class="tw-list nb-list">${list.map(e => nbItem(e)).join("")}</ul>
        <a class="btn ghost block nb-all" href="#/tadwin/nb">${BOOK_I}<span>${esc(fmt(u("twNbAll"), { c: all.length }))}</span></a>` : `<p class="tw-none">${esc(u("twNbNone"))}</p>`}</section>`;
  }
  const BOOK_I = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/></svg>';
  const fmtMonth = ts => { try { return new Date(ts).toLocaleDateString(L() === "ar" ? "ar-u-nu-latn" : "en-GB", { month: "long", year: "numeric" }); } catch (e) { return ymd(new Date(ts)).slice(0, 7); } };
  function vNotebook() {
    const all = twList("notes").slice().sort((a, b) => b.t - a.t), list = all.slice(0, NB_N);
    let h = "", m = "";
    list.forEach(e => { const k = fmtMonth(e.t); if (k !== m) { h += `${m ? "</ul>" : ""}<h2 class="nb-month">${esc(k)}</h2><ul class="tw-list nb-list">`; m = k; } h += nbItem(e, true); });
    if (m) h += "</ul>";
    return `<div class="wrap tw nbp"><div class="st-back"><a class="back" href="#/tadwin">${BK()} ${esc(u("twWhyBack"))}</a></div>
      <header class="tw-head"><h1 class="h tw-h">${esc(u("twNb"))}</h1>${all.length ? `<p class="sub center" dir="auto">${esc(fmt(u("twNbN"), { c: all.length }))}</p>` : ""}</header>
      ${all.length ? h + (all.length > list.length ? `<button class="btn ghost block tw-more" data-act="nbmore">${esc(fmt(u("twMoreN"), { c: all.length }))}</button>` : "") : `<p class="tw-none">${esc(u("twNbNone"))}</p>`}
      <a class="btn block nb-write" href="#/tadwin">${PEN}<span>${esc(u("twWriteT"))}</span></a></div>`;
  }
  function nbSave() {
    const el = document.getElementById("twNote"), tx = noteTx(el ? el.value : "");
    if (!tx) { if (el) el.focus(); return; }
    const now = Date.now();
    if (TWE) {
      const e = twList("notes").find(x => x.id === TWE), changed = !!e && e.tx !== tx; if (changed) { e.tx = tx; e.u = now; }
      TWE = null; TWX = null; if (changed && aiLive()) TW_LAST = e.id; save(); FX("ok"); render(true); toast(u("twNoteEdited"));
      if (changed && aiLive()) aiRun(e.id);
      return;
    }
    const e = { id: twId(now), t: now, d: today(), tx }; S.notes = twList("notes").concat([e]).slice(-NOTE_MAX); delete S.twDraft; TW_LAST = e.id;
    AIQ = null; save(); FX("ok"); render(true); toast(u("twNoteSaved"));
    if (aiLive() && tx.length >= 10) aiRun(e.id);
    { const a = view.querySelector(".tw-after"); if (a) a.scrollIntoView({ block: "nearest", behavior: RMO() ? "auto" : "smooth" }); }
  }

  // «نِعَم الله عليّ» and «تحدّياتي»: short lines (200 characters), by hand or accepted from the extraction
  const BL_TAG = { deed: "twTagDeed", eve: "twTagEve", ai: "twTagAi", over: "twTagOver" };
  function chTask(e) {
    const st = C.stages[e.f], l = st && Array.isArray(st.tasks) ? st.tasks : []; if (!l.length) return null;
    const open = l.filter(x => S.tasks[x.id] !== "ok"), pool = open.length ? open : l; let h = 0;
    for (const c of e.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return pool[h % pool.length];
  }
  function twLine(e, k) {
    const f = e.f && G[e.f] ? `<span class="tw-f"><i class="dotc" style="background:${G[e.f].color}"></i> ${esc(fing(e.f))}</span>` : "";
    const tag = k === "khabia" ? `<span class="tw-tag kh"><span aria-hidden="true">🤲</span> ${esc(u("twKh"))}</span>` : k === "bless" && BL_TAG[e.src] ? `<span class="tw-tag ${e.src}">${esc(u(BL_TAG[e.src]))}</span>` : "";
    let extra = "";
    if (k === "chal") {
      const tk = !e.done && e.f ? chTask(e) : null;
      extra = (tk ? `<div class="ch-task"><span class="ttag">${esc(u("twTask"))} · ${esc(fing(e.f))}</span><p>${esc(t(tk))}</p><a class="small-btn dark" href="${workUrl(e.f)}">${esc(u("twTaskGo"))}</a></div>` : "")
        + (e.done ? `<p class="ch-done">${esc(u("twOverDone"))}</p>` : `<button class="btn ghost ch-over" data-act="chover" data-id="${esc(e.id)}">${esc(u("twOver"))}</button>`);
    }
    return `<li class="tw-e${e.done ? " done" : ""}"><div class="tw-e-top"><span class="tw-d">${esc(fmtDate(e.t))}</span>${tag}${f}<span class="tw-ea"><button class="linkbtn" data-act="twedit" data-k="${k}" data-id="${esc(e.id)}">${esc(u("twEdit"))}</button><button class="linkbtn tw-del" data-act="twdel" data-k="${k}" data-id="${esc(e.id)}">${esc(u("twDel"))}</button></span></div><p dir="auto">${esc(e.tx || u("twKhOld"))}</p>${extra}</li>`;
  }
  // «ما رآه أهلي فيّ»: a small badge beside the blessings' title; the list opens in a sheet
  function twSeen() {
    const n = sawMine().length;
    return `<button class="tw-seen-pill" id="tw-seen" data-act="seenopen" type="button"><span aria-hidden="true">${EYE_I}</span><span>${esc(u("seenPill"))}</span>${n ? `<b dir="ltr">${n}</b>` : ""}</button>`;
  }
  function seenSheet() {
    const ms = sawMine().slice().reverse();
    openSheet(`<h2 class="h">${esc(u("seenT"))}</h2>${ms.length ? `<ul class="saw-list big">${ms.map(m => `<li><span class="m">${esc(fmtShort(m.t))}</span><b>${esc(sawGot(m))}</b><p>${esc(sawWhat(m))}</p></li>`).join("")}</ul>` : `<p class="short">${esc(u("seenNone"))}</p>`}
      <button class="btn block ghost" style="margin-top:10px" data-act="close">${esc(u("sawGotOk"))}</button>`, { kind: "seen" });
  }
  const svgQ = p => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const EYE_I = svgQ('<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>');
  const Q_I = {
    bless: svgQ('<path d="M12 5v14M5 12h14"/>'),
    deed: svgQ('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
    kh: svgQ('<path d="M7 11V7.5a1.5 1.5 0 0 1 3 0V11"/><path d="M10 10V6a1.5 1.5 0 0 1 3 0v4"/><path d="M13 10V7a1.5 1.5 0 0 1 3 0v6c0 3.9-2.7 7-6 7h-.5A5.5 5.5 0 0 1 5 16.8L4 13.5a1.5 1.5 0 0 1 2.7-1.2L8 14"/>'),
    saw: EYE_I
  };
  const qBtn = (act, k, ic, l) => `<button class="tw-q${k ? " q-" + k : ""}" data-act="${act}"${k && act === "twadd" ? ` data-k="${k}"` : ""} type="button"><span class="qc">${ic}</span><span class="ql">${esc(u(l))}</span></button>`;
  const blItems = () => twList("bless").map(e => ({ e, k: "bless" })).concat(twList("khabia").map(e => ({ e, k: "khabia" }))).sort((a, b) => b.e.t - a.e.t);
  function twBless() {
    const items = blItems(), shown = BL_ALL ? items : items.slice(0, 12);
    return `<section class="tw-paper good" id="tw-bless"><div class="tw-ph"><h2 class="h">${esc(u("twBlT"))}</h2>${twSeen()}</div><p class="sub">${esc(u("twBlSub"))}</p>
      <div class="tw-qs" role="group" aria-label="${esc(u("twBlT"))}">${qBtn("twadd", "bless", Q_I.bless, "twQBl")}${qBtn("twadd", "deed", Q_I.deed, "twQDeed")}${qBtn("khab", "kh", Q_I.kh, "twQKh")}${qBtn("sawopen", "saw", Q_I.saw, "twQSaw")}</div>
      ${items.length ? `<ul class="tw-list">${shown.map(x => twLine(x.e, x.k)).join("")}</ul>${BL_ALL ? "" : more(items.length, shown.length, "bless")}` : `<p class="tw-none">${esc(u("twBlNone"))}</p>`}</section>`;
  }
  function twChal() {
    const items = twList("chal").slice().sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || b.t - a.t), shown = CH_ALL ? items : items.slice(0, 12);
    return `<section class="tw-paper chal" id="tw-chal"><div class="tw-ph"><h2 class="h">${esc(u("twChT"))}</h2><button class="tw-q q-ch" data-act="twadd" data-k="chal" type="button" aria-label="${esc(u("twAddCh"))}"><span class="qc">${Q_I.bless}</span><span class="ql">${esc(u("twQCh"))}</span></button></div><p class="sub">${esc(u("twChSub"))}</p>
      ${items.length ? `<ul class="tw-list">${shown.map(e => twLine(e, "chal")).join("")}</ul>${CH_ALL ? "" : more(items.length, shown.length, "chal")}` : `<p class="tw-none">${esc(u("twChNone"))}</p>`}</section>`;
  }
  /* «كتاباتي السابقة» (#/old): the first journal's writing in the profile it was written in, to read and to save as text. Not in the parent view. */
  let OLD_ALL = false;
  const oldMine = () => (S.parent ? null : oldOf(P.active));
  const oldTag = (e, k) => (k === "khabia" ? u("twKh") : e.done ? u("twOverDone") : BL_TAG[e.src] ? u(BL_TAG[e.src]) : "");
  const oldParts = w => [["notes", "oldPages", w.notes], ["bless", "twBlT", w.bless.map(e => [e, "bless"]).concat(w.khabia.map(e => [e, "khabia"]))], ["chal", "twChT", w.chal]]
    .map(([k, l, v]) => [k, l, v.map(x => (Array.isArray(x) ? x : [x, k])).sort((a, b) => b[0].t - a[0].t)]).filter(x => x[2].length);
  function vOld() {
    const w = oldMine(); if (!w) return vMissing();
    const parts = oldParts(w), cut = 30, li = ([e, k]) => { const g = oldTag(e, k); return `<li class="tw-e${k === "notes" ? " nb-e" : ""}"><div class="tw-e-top"><span class="tw-d">${esc(fmtDate(e.t))}</span>${g ? `<span class="tw-tag ${k === "khabia" ? "kh" : e.done ? "over" : e.src}">${esc(g)}</span>` : ""}${e.f && G[e.f] ? `<span class="tw-f"><i class="dotc" style="background:${G[e.f].color}"></i> ${esc(fing(e.f))}</span>` : ""}</div><p class="nb-tx full" dir="auto">${esc(e.tx || u("twKhOld"))}</p></li>`; };
    const total = oldN(w), long = !OLD_ALL && parts.some(x => x[2].length > cut);
    return `<div class="wrap tw nbp oldp"><div class="st-back"><a class="back" href="${journalDoor() ? "#/tadwin" : "#/"}">${BK()} ${esc(u(journalDoor() ? "twTab" : "meTab"))}</a></div>
      <header class="tw-head"><h1 class="h tw-h">${esc(u("oldT"))}</h1><p class="sub center">${esc(u("oldSub"))}</p></header>
      <p class="sub">${esc(u("oldWhere"))}</p><button class="btn block" data-act="oldsave">${esc(u("oldSave"))}</button>
      ${w.twDraft ? `<h2 class="nb-month">${esc(u("oldDraft"))}</h2><ul class="tw-list nb-list"><li class="tw-e nb-e"><p class="nb-tx full" dir="auto">${esc(w.twDraft)}</p></li></ul>` : ""}
      ${parts.map(([, l, v]) => `<h2 class="nb-month">${esc(u(l))} (${v.length})</h2><ul class="tw-list nb-list">${(OLD_ALL ? v : v.slice(0, cut)).map(li).join("")}</ul>`).join("")}
      ${long ? `<button class="btn ghost block tw-more" data-act="oldall">${esc(fmt(u("twMoreN"), { c: total }))}</button>` : ""}</div>`;
  }
  function oldText(w) {
    const out = [u("oldT") + " · " + u("brand"), nameOf(P.active, S)];
    if (w.twDraft) out.push("", "== " + u("oldDraft") + " ==", "", w.twDraft);
    oldParts(w).forEach(([, l, v]) => { out.push("", "== " + u(l) + " (" + v.length + ") =="); v.forEach(([e, k]) => { const g = oldTag(e, k); out.push("", fmtDate(e.t) + (g ? " · " + g : "") + (e.f && G[e.f] ? " · " + fing(e.f) : ""), e.tx || u("twKhOld")); }); });
    return "\ufeff" + out.join("\n").replace(/\n/g, "\r\n") + "\r\n";
  }
  // Only the primary adult experience offers the door. Authorization lives on the server.
  function journalDoor() { return ADU() && P.active==="p1" && !S.parent; }
  let diary = null;
  // Unsaved diary text waits on this device, encrypted with the diary's own key: a slot per open diary, removed once the server confirms.
  const DRAFT="tazkiya-diary-draft:";
  const draftSlots=pre=>{try{return Object.keys(localStorage).filter(k=>k.startsWith(pre));}catch{return[];}};
  function hideDiary() { if(diary) diary.stop(); }
  function mountDiary(root) {
    if (!root || !journalDoor() || document.hidden) return;
    const lang=L(), tr=(ar,en)=>lang==="ar"?ar:en;
    let closeReading=()=>{},resumeReading=()=>{};
    const ctx=diary={lang,owner:storyAccount(),stop};
    let slot="", old=[], dirty=new Set(), held=null, sent="", kept=0, restored=false;
    let active=true, info, token, key, pages, revision, expire, poll, timer, pause, pending, running, failed=false, count=0, saved=0;
    const here=()=>active && root.isConnected && journalDoor() && !document.hidden && ctx.owner===storyAccount() && route().name==="tadwin";
    const $=id=>root.querySelector("#j-"+id);
    const btn=(id,label,main=false)=>'<button type="button" id="j-'+id+'" class="'+(main?'btn':'linkbtn')+'">'+esc(label)+'</button>';
    const retry=tr("حاول مجددًا","Try again"),back=tr("العودة","Back"),locked=tr("الدفتر مقفل","Journal locked");
    const api=async(action,fields={},keepalive=false,signal)=>{
      const res=await fetch("/api/journal/"+action,{method:"POST",headers:{"x-tazkiya":"1","content-type":"application/json"},
        body:JSON.stringify(fields),cache:"no-store",credentials:"same-origin",redirect:"error",keepalive,signal});
      if(!res.ok)throw res.status;
      return res.json();
    };
    const grant=()=>({scope:info.scope,grant:token});
    function stop(withdraw=false) {
      if(!active)return;
      closeReading();active=false;diary=null;
      clearTimeout(expire);clearTimeout(pause);clearTimeout(timer);clearInterval(poll);
      root.querySelectorAll("input,textarea").forEach(el=>el.value="");
      root.replaceChildren();window.removeEventListener("beforeunload",warn);window.removeEventListener("online",flush);
      const ticket=token && grant();
      token=key=pages=pending=info=null;
      if(ticket)return api(withdraw?"withdraw":"lock",ticket,true).catch(()=>null);
    }
    function end(msg,withdraw=false){
      const res=stop(withdraw);
      if(!root.isConnected || !journalDoor())return;
      root.innerHTML='<p role="status" id="j-end"></p>'+btn("again",tr("فتح الدفتر","Unlock journal"),true);
      $("end").textContent=msg||locked;
      $("again").onclick=()=>{ if(!document.hidden && !diary)mountDiary(root); };
      if(withdraw)Promise.resolve(res).then(r=>{
        if($("end"))$("end").textContent=r?.locked?tr("سحبت إقرارك. بقيت الصفحات مشفّرة.","Consent withdrawn. Your pages remain encrypted."):tr("أُقفل الدفتر. لم يتأكد سحب الإقرار، حاول مجددًا.","Locked. Withdrawal was not confirmed. Please retry.");
      });
    }
    function warn(e){if(count!==saved){e.preventDefault();e.returnValue="";}}
    async function seal(data,local=false) {
      const iv=crypto.getRandomValues(new Uint8Array(12)),enc=new TextEncoder();
      const raw=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode(info.salt)},key,enc.encode(JSON.stringify(data)));
      if(!local && raw.byteLength>269980)throw "size";
      return btoa(Array.from([...iv,...new Uint8Array(raw)],c=>String.fromCharCode(c)).join("")).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
    }
    async function unseal(box){
      const bytes=Uint8Array.from(atob(box.replaceAll("-","+").replaceAll("_","/")),c=>c.charCodeAt(0));
      const raw=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.subarray(0,12),additionalData:new TextEncoder().encode(info.salt)},key,bytes.subarray(12));
      const data=JSON.parse(new TextDecoder().decode(raw));
      if(!Array.isArray(data)||!data.every(p=>typeof p.text==="string" && typeof p.day==="string" && typeof p.step==="string")) throw Error();
      return data;
    }
    // "sent" marks our own save in flight, so a revision made by it is not mistaken for another device's.
    function hold(){
      if(!held)return false;
      try{localStorage.setItem(slot,JSON.stringify({rev:revision,sent,mine:held.mine,box:held.box}));return true;}catch{return false;}
    }
    async function shade(){
      const v=count,mine=pages.flatMap((p,k)=>dirty.has(p)?[k]:[]);
      try{
        const box=await seal(pages,true);
        if(v<=kept||v<=saved)return; // a newer copy, or the server, already has it
        held={box,mine};
        if(hold()){kept=v;forget();} // the new copy already contains whatever was restored
      }catch{}
    }
    function forget(){
      try{old.forEach(([k,raw])=>{if(localStorage.getItem(k)===raw)localStorage.removeItem(k);});}catch{}
      old=[];
    }
    function settle(){
      held=null;dirty.clear();forget();
      try{localStorage.removeItem(slot);}catch{}
    }
    async function restore(box,data){
      const same=JSON.stringify;
      let list=data;
      for(const k of draftSlots(DRAFT+info.salt+":")){
        let raw,rec,mine;
        try{raw=localStorage.getItem(k);rec=JSON.parse(raw);mine=await unseal(rec.box);}catch{continue;}
        if(!active)return data;
        const marked=(rec.mine||[]).map(n=>mine[n]).filter(Boolean);
        if(list===data && (rec.rev===box.revision || rec.sent && rec.rev+1===box.revision && box.cipher.startsWith(rec.sent))){
          if(same(mine)!==same(data)){list=mine;marked.forEach(p=>dirty.add(p));}
        }else{
          // Another device saved meanwhile: keep its pages, and add ours beside them.
          const extra=marked.filter(p=>(p.text||p.step||p.clarify)&&!list.some(q=>same(q)===same(p)));
          if(extra.length){list=[...extra,...list];extra.forEach(p=>dirty.add(p));}
        }
        old.push([k,raw]);
      }
      return list;
    }
    function gate(){
      const setup=!info.exists;
      root.innerHTML='<p>'+tr("لصاحب الحساب الشخصي فقط. يُشفّر هذا الدفتر هنا ويُحفظ على الخادم خارج مزامنة الأسرة. لا تفتحْه بحساب مشترك.","For your own account only. This journal is encrypted here and saved on the server outside family sync. Do not use a shared account.")+'</p>'+
        (setup?'<p>'+tr("اختر عبارة خاصة من ١٢ حرفًا على الأقل. إذا فقدتها فلن نستطيع استعادة الصفحات. لا ننسخ الصفحات القديمة هنا.","Choose a unique passphrase of at least 12 characters. Lost phrases cannot be recovered. Previous notebooks are not imported.")+'</p>':"")+
        '<form autocomplete="off"><label>'+tr("عبارة الدفتر السرية","Journal passphrase")+'<input id="j-pass" type="password" autocomplete="off" minlength="12" maxlength="256" required></label>'+
        (setup?'<label>'+tr("كرّر العبارة","Repeat passphrase")+'<input id="j-confirm" type="password" autocomplete="off" required></label>':"")+
        (!info.accepted?'<label><input id="j-accept" type="checkbox" required> '+tr("أقرّ بأنني بلغت ١٨ عامًا وأن هذا حسابي الشخصي وأوافق على حفظ دفتري مشفّرًا.","I am 18 or older, this is my personal account, and I consent to encrypted journal storage.")+'</label>':"")+
        '<button class="btn" id="j-go">'+(setup?tr("إنشاء دفتري","Create my journal"):tr("فتح دفتري","Unlock my journal"))+'</button></form><p role="status" id="j-msg"></p>';
      root.querySelector("form").onsubmit=async e=>{
        e.preventDefault();
        if(!here() || $("go").disabled)return;
        if((setup && $("pass").value!==$("confirm").value)||$("pass").value.trim().length<12){$("msg").textContent=tr("راجع طول العبارة وتطابقها.","Check length and matching passphrases.");return;}
        $("go").disabled=true;
        const enc=new TextEncoder(),password=enc.encode($("pass").value), accept=!!$("accept")?.checked;
        $("pass").value=""; if(setup)$("confirm").value="";
        $("msg").textContent=tr("جارٍ التحقّق…","Checking…");
        try{
          const base=await crypto.subtle.importKey("raw",password,"PBKDF2",false,["deriveBits"]);password.fill(0);
          if(!here())return;
          const bits=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",iterations:600000,salt:enc.encode(info.salt)},base,512));
          if(!here())return;
          const proof=Array.from(bits.subarray(32),b=>b.toString(16).padStart(2,"0")).join("");
          const aes=await crypto.subtle.importKey("raw",bits.subarray(0,32),"AES-GCM",false,["encrypt","decrypt"]);bits.fill(0);
          if(!here())return;
          key=aes;
          const scope=info.scope,initial=setup?await seal([]):undefined;
          if(!here())return;
          const opened=await api("open",{scope,proof,accept,initial});
          if(!here()){api("lock",{scope,grant:opened.grant},true).catch(()=>{});return;}
          token=opened.grant;
          expire=setTimeout(()=>end(),Math.min(900000,Math.max(0,opened.expires-Date.now())));
          const box=await api("read",grant());
          if(!here())return;
          const data=await unseal(box.cipher);
          if(!here())return;
          slot=DRAFT+info.salt+":"+crypto.randomUUID();
          const list=await restore(box,data);
          if(!here())return;
          pages=list;revision=box.revision;restored=list!==data;
          poll=setInterval(async()=>{try{await api("check",grant());}catch(e){if(active&&(e===401||e===403))end();}},30000);
          window.addEventListener("beforeunload",warn);window.addEventListener("online",flush);
          edit(0);
          if(restored)changed();else settle();
        }catch(e){
          if(here())end(e===429?tr("محاولات كثيرة. انتظر قليلًا.","Too many attempts. Wait a few minutes."):tr("تعذّر الفتح. راجع العبارة والاتصال وتسجيل الدخول.","Could not unlock. Check your passphrase, connection and sign-in."));
        }
      };
    }
    const waitHere=tr("آخر تعديل محفوظ مشفّرًا على هذا الجهاز، ولم يصل إلى الخادم بعد.","Your last edit is kept encrypted on this device. It has not reached the server yet.");
    const waitSave=tr("لم يُحفظ آخر تعديل بعد. أبقِ الصفحة مفتوحة.","Last edit not saved yet. Keep this page open.");
    function status(s,again=false){
      if(!$("save"))return;
      $("save").textContent=s;
      $("retry").hidden=!again;
    }
    async function flush(){
      if(running||!here()||!token||count===saved)return;
      running=true;failed=false;
      const version=count;
      try {
        if(!pending){
          const cipher=await seal(pages);
          if(!here())return;
          pending={version,wire:{...grant(),write:crypto.randomUUID(),revision,cipher}};
          sent=cipher.slice(0,64);hold();
        }
        const ack=await api("save",pending.wire);
        if(!here())return;
        if(ack.write!==pending.wire.write||ack.revision!==revision+1)throw 409;
        revision=ack.revision;saved=pending.version;pending=null;sent="";
        if(saved===count){
          settle();
          status(restored?tr("استعدنا آخر ما كتبته قبل إغلاق الصفحة، وحُفظ الآن.","We restored what you last wrote before the page closed. It is saved now."):tr("حُفظت التعديلات مشفّرة","Changes saved encrypted"));
          restored=false;resumeReading();
        }else hold();
      } catch(e) {
        failed=true;
        if(!active)return;
        if(e===401||e===403){end(tr("انتهى الإذن. لم يتأكد حفظ آخر تعديل.","Locked. Your last edit was not confirmed."));return;}
        status(e===409?kept===count?tr("حُفظت نسخة أحدث من جهاز آخر. أقفل الدفتر ثم افتحه، وستجد تعديلك معها.","Another device saved a newer version. Lock and reopen the journal to find your edit beside it."):tr("توجد نسخة أحدث. احتفظ بتعديلك قبل إعادة الفتح.","A newer version exists. Keep your edit before reopening."):
          e==="size"?tr("امتلأ الدفتر. اختصر النص ليُحفظ.","Journal full. Shorten the text to save."):kept===count?waitHere:waitSave,e!==409);
      } finally {
        running=false;
        if(!failed && here() && count!==saved)flush();
      }
    }
    function changed(p){
      if(p)dirty.add(p);
      ++count;status(waitSave);shade();
      clearTimeout(timer);timer=setTimeout(flush,300);
    }
    function edit(i){
      closeReading();resumeReading=()=>{};clearTimeout(pause);
      if(!pages.length)pages.push({text:"",step:"",day:today()});
      const p=pages[i];
      root.innerHTML='<div class="jrow">'+btn("lock",tr("قفل الآن","Lock now"))+btn("new",tr("صفحة جديدة","New page"))+
        '<select id="j-pick" aria-label="'+tr("صفحاتي","My pages")+'">'+pages.map((v,k)=>'<option value="'+k+'" '+(k===i?"selected":"")+'>'+esc(v.day)+' · '+(pages.length-k)+'</option>').join("")+'</select></div>'+
        '<p class="jhint">'+tr("يُحفظ نصّك مشفّرًا تلقائيًا. يمكنك طلب قراءة بالذكاء الاصطناعي أسفل الصفحة.","Your writing is encrypted and saved automatically. You can opt into AI reflection below.")+'</p>'+
        '<textarea id="j-text" rows="8" maxlength="16000" dir="auto" autocomplete="off" spellcheck="false" aria-label="'+tr("تدوينتي","My entry")+'" placeholder="'+tr("ما الذي جرى اليوم؟","What happened today?")+'"></textarea>'+
        '<div class="jrow"><small id="j-save" role="status"></small>'+btn("retry",retry)+'</div><div id="j-reflect"></div>'+
        '<label id="j-meaning">'+tr("ما قصدته بكلماتي","What I meant")+'<textarea dir="auto" id="j-clarify" rows="2" autocomplete="off" spellcheck="false" maxlength="500"></textarea></label>'+
        '<label id="j-action">'+tr("خطوتي التالية بكلماتي","My next step in my words")+'<textarea dir="auto" id="j-step" rows="2" autocomplete="off" spellcheck="false" maxlength="500"></textarea></label>'+
        '<details><summary>'+tr("خصوصية الدفتر","Journal privacy")+'</summary><p>'+tr("يُقفل عند مغادرة الصفحة أو بعد ١٥ دقيقة. إن أُغلقت الصفحة أو انقطع الاتصال قبل الحفظ، بقي آخر ما كتبته مشفّرًا على هذا الجهاز حتى تفتح الدفتر هنا. لا يشمل النسخ الاحتياطي العائلي صفحاتك. سحب الإقرار يقفل الدفتر دون محو الصفحات.","Locks on leaving this page or after 15 minutes. If the page closes or the connection drops before saving, your last writing stays encrypted on this device until you unlock the journal here. Family backups exclude this journal. Withdrawing consent locks it without erasing pages.")+'</p>'+
        btn("withdraw",tr("سحب الإقرار","Withdraw consent"))+btn("delete",tr("حذف هذه الصفحة","Delete this entry"))+'</details>';
      $("clarify").value=p.clarify||"";$("meaning").hidden=!p.clarify;

      $("text").value=p.text;$("step").value=p.step;$("action").hidden=!p.step;
      status(count!==saved?waitSave:p.text||p.step?tr("نسخة محفوظة","Saved copy"):"",failed);
      const leave=()=>count===saved || confirm(kept===count?tr("لم يصل آخر تعديل إلى الخادم. سيبقى مشفّرًا على هذا الجهاز وتجده عند فتح الدفتر هنا. هل تتابع؟","Your last edit has not reached the server. It stays encrypted on this device and returns when you unlock the journal here. Continue?"):tr("لم يتأكد الحفظ. قد تفقد آخر تعديل. هل تتابع؟","Save unconfirmed. You may lose your last edit. Continue?"));
      $("lock").onclick=()=>{if(leave())end();};
      $("withdraw").onclick=()=>{if(leave())end(tr("جارٍ سحب الإقرار…","Withdrawing consent…"),true);};
      $("delete").onclick=()=>{
        if(!confirm(tr("هل تحذف هذه الصفحة من الدفتر؟","Delete this page from your journal?")))return;
        pages.splice(i,1);edit(0);changed();
      };
      $("retry").onclick=flush;
      $("pick").onchange=e=>edit(+e.target.value);
      $("new").onclick=()=>{
        if(p.text||p.step||p.clarify)pages.unshift({day:today(),text:"",step:""});
        edit(0);$("text").focus();
      };
      $("step").oninput=e=>{p.step=e.target.value;changed(p);
        if(controller && $("reading")&&!$("correct")){cancel();panel(tr("حُدّثت خطوتك الخاصة. لن تُرسل للتحليل.","Private step updated. It will not be sent for analysis."));}
      };
      const ref=$("reflect");
      const still=()=>here() && ref.isConnected;
      let permit=null,turn=0,controller,waiting=false,last="",composing=false;
      const cancel=()=>{turn++;controller?.abort();clearTimeout(pause);waiting=false;};
      const revoke=value=>{if(value && token)api("stop",{...grant(),permit:value},true).catch(()=>{});};
      closeReading=()=>{cancel();revoke(permit);permit=null;ref.replaceChildren();};
      const stopReading=()=>{
        closeReading();
        startBox(tr("توقف التحليل. لن نعرض أي رد قيد الانتظار.","Analysis stopped. Pending replies will not be shown."));
      };
      const tag=tr("قراءة بالذكاء الاصطناعي","AI reflection");
      function startBox(msg=""){
        if(!still())return;
        if(!info.reading){ref.textContent=tr("التحليل غير متاح الآن. يمكنك مواصلة الكتابة.","Analysis is unavailable. You can still write.");return;}
        ref.innerHTML='<p role="status">'+esc(msg)+'</p><details id="j-info"><summary>'+tag+'</summary><p>'+
          tr("بموافقتك، يقرأ خادم تزكية وOpenAI نص هذه الصفحة وتوضيحك فقط. يُرسلان بعد الحفظ مع كل توقّف عن الكتابة لمدة ٨ ثوانٍ. لا نرسل خطوتك الخاصة أو أي صفحة أخرى.","With your permission, Tazkiya’s server and OpenAI read just this entry and your clarification. They are sent after saving and each 8-second pause in writing. Your private step and other pages are excluded.")+
          '</p><p>'+tr("تجنّب الأسماء ومعلومات الاتصال. لا نحفظ الرد. قد تحتفظ OpenAI بالنصوص لمراقبة إساءة الاستخدام لمدة تصل إلى ٣٠ يومًا في المعتاد. قد يخطئ التحليل. يمكنك إيقافه في أي وقت، وينتهي عند مغادرة الصفحة.","Avoid names and contact details. We do not save the reply. OpenAI may retain content for abuse monitoring, generally for up to 30 days. AI can be wrong. Stop at any time. Permission ends when you leave this entry.")+
          '</p>'+btn("allow",tr("أوافق على تحليل هذه الصفحة","Allow AI for this entry"),true)+'</details>';
        $("allow").onclick=async()=>{
          const current=++turn;$("allow").disabled=true;
          try {
            const access=await api("allow",{...grant(),accept:"openai-page-v1"});
            if(current!==turn||!still()){revoke(access.permit);return;}
            permit=access.permit;last="";queue();
          }catch(e){if(still()&&turn===current)problem(e);}
        };
      }
      function panel(msg){
        ref.innerHTML='<div class="jrow"><strong>'+tag+'</strong>'+btn("disable",tr("إيقاف","Stop"))+'</div><p id="j-reading" role="status"></p>';
        $("disable").onclick=stopReading;
        $("reading").textContent=msg;
      }
      function problem(code){
        if(code===401||code===403){end(tr("انتهى الإذن. افتح الدفتر من جديد.","Access expired. Unlock again."));return;}
        const msg=code===429?tr("بلغت حدّ القراءات. يمكنك مواصلة الكتابة.","Reading limit reached. You can keep writing."):
          code===409?tr("تغيّرت النسخة. لن نعرض الرد السابق.","The version changed. The previous reply was discarded."):
          code===400?tr("راجع طول النص وأزل الروابط وبيانات الاتصال قبل التحليل.","Check length and remove links and contact details before analysis."):
          tr("تعذّرت القراءة الآن. يمكنك متابعة الكتابة.","Could not read this entry now. You can keep writing.");
        if(!permit)return startBox(msg);
        panel(msg);
        if(code!==429 && code!==409 && code!==400){
          ref.insertAdjacentHTML("beforeend",btn("againAI",retry));
          $("againAI").onclick=()=>{last="";queue(true);};
        }
      }
      function queue(now=false){
        cancel();
        if(!permit || !still())return;
        const body=p.text.trim(),note=(p.clarify||"").trim();
        if(composing||body.length<8 || (note&&note.length<3)||/[،,:…]$|\.{2,}$/.test(note||body)){
          panel(tr("سأنتظر حتى تكتمل الفكرة.","Waiting for a complete thought."));return;
        }
        if(body.length>3500){panel(tr("هذه الصفحة أطول من حدّ التحليل، ٣٥٠٠ حرف. لن نرسل جزءًا منها.","Above the 3,500-character limit. We won’t send a partial entry."));return;}
        if(/https?:\/\/|[\w.+-]+@[\w.-]+\.[a-z]+|(?:[\d٠-٩۰-۹][\s().+\-]*){8}|\b(?:sk-|Bearer\s+)\S{12,}/iu.test(body+" "+note))return problem(400);
        if(last===JSON.stringify([body,note])){panel(tr("سبق طلب قراءة هذه الصياغة.","This wording has already been submitted."));return;}
        panel(tr("التحليل مفعّل لهذه الصفحة بعد الحفظ والتوقّف عن الكتابة.","Analysis is on for this entry after saving and a pause."));
        const current=turn;
        function begin(){
          if(!still()||!permit||current!==turn)return;
          if(count!==saved){waiting=true;panel(tr("بانتظار تأكيد الحفظ. لم يُرسل النص للتحليل.","Waiting for save confirmation. Nothing sent for analysis."));return;}
          readTurn(current,body,note);
        }
        if(now)begin();
        else{
          pause=setTimeout(begin,8000);
          ref.insertAdjacentHTML("beforeend",btn("now",tr("تحليل الآن","Read now")));
          $("now").onclick=()=>{clearTimeout(pause);begin();};
        }
      }
      resumeReading=()=>{if(waiting&&still()&&permit)queue(true);};
      async function readTurn(current,entry,clarification){
        const rev=revision,version=count;
        last=JSON.stringify([entry,clarification]);
        controller=new AbortController();
        panel(tr("جارٍ قراءة ما كتبت…","Reading your words…"));
        const valid=()=>still()&&permit&&current===turn&&rev===revision&&version===count;
        try{
          const r=await api("analyze",{...grant(),permit,revision:rev,entry,clarification,lang},false,controller.signal);
          if(!valid()||r.revision!==rev)return;
          const x=r.result;
          if(x.kind==="abstain")return panel(tr("لا يكفي ما كُتب لاستنتاج واضح. يمكنك تركه كما هو.","There isn’t enough context for a clear reading. It’s fine to leave this as it is."));
          if(x.kind==="urgent")return panel(tr("سلامتك أولًا. إن كان الخطر فوريًا، تواصل الآن مع خدمات الطوارئ المحلية أو شخص موثوق قريب منك.","Your safety comes first. If there is immediate danger, contact local emergency services or someone you trust nearby now."));
          panel(x.reply);
          const detail=(label,value)=>value?'<p><strong>'+esc(label)+'</strong><br><bdi>'+esc(value)+'</bdi></p>':"";
          const ask=x.kind==="clarify";
          ref.insertAdjacentHTML("beforeend",'<details><summary>'+tr("من كلامي","In my words")+'</summary><blockquote dir="auto">'+esc(x.quote)+'</blockquote></details>'+
            detail(tr("نقطة قوة","A strength"),x.strength)+detail(tr("احتمال آخر","Another possibility"),x.alternative)+detail(tr("خطوة ممكنة","One possible step"),x.step)+
            '<div class="jrow">'+btn("correct",ask?tr("أوضّح","Clarify"):tr("أصحّح الفهم","Correct this"))+(!ask?btn("next",tr("أكتب خطوتي","Write my step")):"")+btn("skip",tr("رفض القراءة","Dismiss reading"))+'</div>');
          $("correct").onclick=()=>{$("meaning").hidden=false;$("clarify").focus();};
          if($("next"))$("next").onclick=()=>{$("action").hidden=false;$("step").focus();};
          $("skip").onclick=()=>{closeReading();startBox(tr("استُبعدت القراءة وبقي نصّك كما هو.","Reading dismissed. Your original words are unchanged."));};
        }catch(e){if(valid())problem(e);}
      }
      $("text").oninput=e=>{p.text=e.target.value;changed(p);queue();};
      $("clarify").oninput=e=>{p.clarify=e.target.value;changed(p);queue();};
      for(const el of [$("text"),$("clarify")]){
        el.oncompositionstart=()=>{composing=true;cancel();};
        el.oncompositionend=()=>{composing=false;queue();};
      }
      startBox();
    }
    root.innerHTML='<p>'+tr("جارٍ التحقق من الحساب…","Checking your account…")+'</p>';
    function signin(msg){
      root.innerHTML='<p>'+esc(msg)+'</p><a class="btn" href="/api/auth/google/start">'+tr("الدخول بجوجل","Sign in with Google")+'</a> '+btn("retry",retry);
      $("retry").onclick=()=>{stop();mountDiary(root);};
    }
    api("status").then(data=>{
      if(!here())return;
      info=data;
      if(!info.exists&&!info.fresh)return signin(tr("لإعداد الدفتر لأول مرة، سجّل الدخول مجددًا ثم عُد إلى التدوين.","Sign in again and return here for first-time setup."));
      gate();
    }).catch(e=>{if(here())signin(e===401?tr("الدفتر مقفل. سجّل الدخول بحسابك الشخصي للبالغين ثم عُد هنا.","Locked. Sign in with your personal adult account, then return here."):tr("تعذّر التحقق من حساب البالغ. تحقّق من الاتصال ومزامنة الملف الرئيسي.","Unable to confirm an adult account. Check your connection and primary profile sync."));});
  }
  function coverDiary(){if(diary){hideDiary();const el=document.getElementById("journal-root");if(el)el.replaceChildren();}}
  window.addEventListener("pagehide",coverDiary,true);
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden)coverDiary();
    else if(!diary&&journalDoor()&&route().name==="tadwin")render(true);
  },true);
  window.addEventListener("pageshow",e=>{if(e.persisted&&route().name==="tadwin"){coverDiary();render(true);}});
  window.addEventListener("storage",e=>{
    if(!diary)return;
    let mismatch=false;
    try{ mismatch=e.key===keyOf("p1")&&JSON.parse(e.newValue||"null")?.edition!=="adult"; }catch{mismatch=true;}
    if(e.key===null||e.key===PKEY||e.key===SKEY&&storyAccount()!==diary.owner||mismatch){
      coverDiary();location.reload();
    }
  });

  function vTadwin(r) {
    if (S.parent) return `<div class="wrap tw"><header class="tw-head"><span class="tw-pen" aria-hidden="true">${PEN}</span><h1 class="h tw-h">${esc(u("twT"))}</h1></header><p class="sub center">${esc(u("twOwner"))}</p></div>`;
    if (BURN) return vBurn();
    if (r.sc === "nb") return vNotebook();
    if (r.sc === "why" || (!S.twIntro && !r.sec)) return vTwWhy(r.sc === "why" && S.twIntro);
    extCheck(); setTimeout(aiBackfill, 800);
    return `<div class="wrap tw"><header class="tw-head"><h1 class="h tw-h">${esc(u("twT"))}</h1>
      <p class="tw-verse" lang="ar">﴿${esc(V_QALAM)}﴾</p>${L() === "en" ? `<p class="tw-ven">${esc(u("twEn"))}</p>` : ""}
      <p class="tw-ref"><bdi>${esc(refFmt(u("twRef")))}</bdi><a class="linkbtn tw-whyl" href="#/tadwin/why">${esc(u("twWhyLink"))}</a></p></header>
      ${yeCard()}${twWrite()}${twNotebook()}<div class="tw-day">${twBless()}${twChal()}</div><div class="tw-eve">${eveLink()}</div></div>`;
  }
  function vTwWhy(again) {
    return `<div class="wrap tw tw-why">${again ? `<div class="st-back"><a class="back" href="#/tadwin">${BK()} ${esc(u("twWhyBack"))}</a></div>` : ""}
      <header class="tw-head"><span class="tw-pen big" aria-hidden="true">${PEN}</span><h1 class="h tw-h">${esc(u("twWhyT"))}</h1></header>
      <p>${esc(u("twWhy1"))}</p><p>${esc(u("twWhy2"))}</p>${verse(V_QALAM, "twEn", "twRef")}
      <p>${esc(u("twWhy3"))}</p>${verse(V_KIRAM, "twV11En", "twV11Ref")}
      <p>${esc(u("twWhy4"))}</p><p>${esc(u("twWhy5"))}</p><p class="tw-own">${esc(u("twWhy6"))}</p>
      ${again ? `<a class="btn block" href="#/tadwin">${esc(u("twWhyBack"))}</a>` : `<div class="tw-go"><button class="btn block" data-act="twstart">${esc(u("twWhyGo"))}</button></div>`}</div>`;
  }
  // writing or editing a line. TWD.k: "bless" | "deed" (a good deed, kept among the blessings) | "chal" | "kh" (a hidden deed); TWD.id when editing
  let TWD = null;
  const TW_SH = { bless: ["twNewBl", "twPhBl"], deed: ["twNewDeed", "twPhDeed"], chal: ["twNewCh", "twPhCh"], kh: ["khBtn", "khPh"] };
  const twKey = k => (k === "chal" ? "chal" : k === "kh" ? "khabia" : "bless");
  function twSheet(fresh) {
    if (!TWD || !TW_SH[TWD.k]) return;
    const k = TWD.k, el = !fresh && sheetState && sheetState.kind === "tw" ? document.getElementById("twTx") : null, tx = el ? el.value : (TWD.tx || "");
    const head = k === "kh" && !TWD.id ? `<h2 class="h kh-h">${esc(u("khBtn"))}</h2><p class="short">${esc(u("khLead"))}</p>
      <figure class="quote kh-q" style="margin-inline:0"><p class="qar" lang="ar">«${esc(KH_AR)}»</p>${L() === "en" ? `<p class="qen" lang="en">${esc(u("khEn"))}</p>` : ""}
        <figcaption class="ref"><bdi>${esc(u("khRef"))}</bdi></figcaption></figure><p class="sub">${esc(u("khNote"))}</p>`
      : `<h2 class="h">${esc(u(TWD.id ? "twEditLine" : TW_SH[k][0]))}</h2>`;
    const fs = k === "kh" ? "" : `<p class="tw-fl">${esc(u(k === "chal" ? "twFingerCh" : "twFinger"))}</p><div class="pact-opts tw-fs">${ORDER.map(s => `<button class="tog${TWD.f === s ? " on" : ""}" data-act="twf" data-s="${s}" aria-pressed="${TWD.f === s}"><i class="dotc" style="background:${G[s].color}"></i> ${esc(fing(s))}</button>`).join("")}</div>`;
    openSheet(`${head}<textarea id="twTx" class="eve-in tw-in" rows="3" maxlength="${TW_LEN}" autocomplete="off" dir="auto" placeholder="${esc(u(TW_SH[k][1]))}" aria-label="${esc(u(TW_SH[k][1]))}">${esc(tx)}</textarea>
      ${fs}<button class="btn block" data-act="${k === "kh" ? "khsave" : "twsave"}">${esc(u(k === "kh" && !TWD.id ? "khSave" : "twSave"))}</button>`, { kind: "tw", expanded: true });
  }
  function twSave() {
    if (!TWD) return;
    const inp = document.getElementById("twTx"), tx = twClean(inp && inp.value);
    if (!tx) { if (inp) inp.focus(); return; }
    const k = TWD.k, key = twKey(k), now = Date.now();
    if (TWD.id) {
      const e = twList(key).find(x => x.id === TWD.id);
      if (e) { e.tx = tx; e.u = now; if (key !== "khabia") { if (STAGE_IDS.includes(TWD.f)) e.f = TWD.f; else delete e.f; } }
    } else {
      const e = { id: twId(now), t: now, tx }; if (key !== "khabia" && STAGE_IDS.includes(TWD.f)) e.f = TWD.f;
      if (key === "bless") e.src = k === "deed" ? "deed" : "hand"; if (key === "chal") e.src = "hand";
      S[key] = twList(key).concat([e]).slice(-TW_MAX);
    }
    TWD = null; save(); FX("ok"); closeSheet(); render(true);
    toast(u(k === "kh" ? "khSaved" : "twSaved"));
  }
  function twOver(id) {
    const e = twList("chal").find(x => x.id === id); if (!e || e.done) return;
    const now = Date.now(); e.done = true; e.dt = now; e.u = now;
    const b = { id: twId(now), t: now, tx: twClean(fmt(u("twOverLine"), { v: e.tx })), src: "over", n: e.id }; if (e.f) b.f = e.f;
    S.bless = twList("bless").concat([b]).slice(-TW_MAX); save(); FX("done"); render(true); toast(u("twOverToast"), 3500);
  }
  function twDelSheet(k, id) {
    openSheet(`<h2 class="h">${esc(u(k === "notes" ? "twDelNoteQ" : "twDelQ"))}</h2><button class="btn block" data-act="twdelyes">${esc(u("twDelYes"))}</button><button class="btn block ghost" style="margin-top:8px" data-act="close">${esc(u("twDelNo"))}</button>`, { kind: "twdel", k, id });
  }
  // the close of the year: one confirmation, the challenges page burns with ﴿فَإِنَّ مَعَ الْعُسْرِ يُسْرًا﴾, then the year's blessings one by one,
  // then «الحمد لله»; the notebook stays, and an optional last step lets the writer choose entries of the year to burn too
  let BURN = null, BURN_T = 0; // {y, ph: 0 burning | 1 the year's blessings | 2 praise | 3 choosing from the notebook, i, list, pick}
  function burnAskSheet() {
    openSheet(`<h2 class="h">${esc(u("yeBurn"))}</h2><p class="short">${esc(u("yeAsk"))}</p><button class="btn block" data-act="burnyes">${esc(u("yeYes"))}</button><button class="btn block ghost" style="margin-top:8px" data-act="close">${esc(u("yeNo"))}</button>`, { kind: "burnask" });
  }
  const inYear = (e, y) => { const h = hijri(e.t); return !!h && h.y === y; };
  function burnStart(burn) {
    const y = yearEnd(); if (!y || S.burnY === y) return;
    const list = blItems().filter(x => inYear(x.e, y)).reverse().slice(-40);
    if (burn) S.chal = []; S.burnY = y; save(); // the deletion is real
    if (burn && SYNC) apiJson("/api/burn", { method: "POST", headers: API_H, body: JSON.stringify({ pid: P.active }) }, 10000).catch(() => null).then(() => syncSoon(500));
    BURN = { y, ph: burn ? 0 : list.length ? 1 : 2, i: 0, list, pick: [] };
    sheetState = null; closeSheet(); FX(burn ? "tick" : "ok");
    const r = route(); if (r.name !== "tadwin" || r.sc) location.hash = "#/tadwin"; else { render(); window.scrollTo(0, 0); }
    burnTick();
  }
  function burnNext() {
    if (!BURN) return;
    if (BURN.ph === 0) { BURN.ph = BURN.list.length ? 1 : 2; BURN.i = 0; }
    else if (BURN.ph === 1) { if (BURN.i < BURN.list.length - 1) BURN.i++; else BURN.ph = 2; }
    FX(BURN.ph === 2 ? "done" : "tick"); render(); window.scrollTo(0, 0); burnTick();
  }
  function burnTick() { clearTimeout(BURN_T); if (!BURN || BURN.ph >= 2 || RMO()) return; BURN_T = setTimeout(() => { if (BURN && route().name === "tadwin") burnNext(); }, BURN.ph === 0 ? 6500 : 3400); }
  function burnEnd() { clearTimeout(BURN_T); BURN = null; if (route().sc) location.hash = "#/tadwin"; else { render(); window.scrollTo(0, 0); } }
  function vBurn() {
    const b = BURN, yn = twList("notes").filter(e => inYear(e, b.y)); let h = "";
    if (b.ph === 0) h = `<div class="burn-box${RMO() ? " rm" : ""}" aria-hidden="true"><div class="burn-paper">${"<i></i>".repeat(7)}</div><span class="burn-edge"></span>${[1, 2, 3, 4, 5, 6].map(k => `<span class="burn-spark s${k}"></span>`).join("")}</div>${verse(V_YUSR, "yeVEn", "yeVRef", "burn-v")}`;
    else if (b.ph === 1) { const x = b.list[b.i], e = x.e;
      const tag = x.k === "khabia" ? `<span class="tw-tag kh"><span aria-hidden="true">🤲</span> ${esc(u("twKh"))}</span>` : BL_TAG[e.src] ? `<span class="tw-tag ${e.src}">${esc(u(BL_TAG[e.src]))}</span>` : "";
      h = `<h1 class="h ye-h">${esc(u("yeGoodT"))}</h1><p class="ye-count" dir="ltr">${b.i + 1} / ${b.list.length}</p>
        <div class="tw-paper good ye-one" role="status"><div class="tw-e-top"><span class="tw-d">${esc(fmtDate(e.t))}</span>${tag}</div><p class="ye-tx" dir="auto">${esc(e.tx || u("twKhOld"))}</p></div>`; }
    else if (b.ph === 2) h = `<div class="ye-end"><span class="tw-pen big" aria-hidden="true">${PEN}</span><h1 class="h ye-hamd">${esc(u("yeHamd"))}</h1><p class="sub">${esc(u(b.list.length ? "yeHamdSub" : "yeNone"))}</p></div>`;
    else h = `<h1 class="h ye-h">${esc(u("yeNbT"))}</h1><p class="sub">${esc(u("yeNbSub"))}</p>
      <ul class="tw-list ye-nb">${yn.slice().reverse().map(e => { const on = b.pick.includes(e.id); return `<li><button class="tw-e ye-pick${on ? " on" : ""}" data-act="nbpick" data-id="${esc(e.id)}" aria-pressed="${on}"><span class="tw-d">${esc(fmtDate(e.t))}</span><span class="nb-tx" dir="auto">${esc(e.tx)}</span></button></li>`; }).join("")}</ul>
      <button class="btn block" data-act="nbburn"${b.pick.length ? "" : " disabled"}>${esc(fmt(u("yeNbBurn"), { c: b.pick.length }))}</button>`;
    const btns = b.ph === 3 ? `<button class="btn block ghost" data-act="burnend">${esc(u("yeNbKeep"))}</button>`
      : b.ph === 2 ? `<button class="btn block" data-act="burnend">${esc(u("yeEnd"))}</button>${yn.length ? `<button class="btn block ghost" data-act="burnnb">${esc(u("yeNbGo"))}</button>` : ""}`
      : `<button class="btn block ghost" data-act="burnnext">${esc(u("yeNext"))}</button>`;
    return `<div class="wrap tw burn ph${b.ph}"><p class="eve-k">${esc(u("yeT"))} · <bdi>${esc(fmt(u("yeYear"), { y: b.y }))}</bdi></p>${h}${btns}</div>`;
  }

  /* ---------- evening reckoning (FIVE-IDEAS 2): #/evening, one minute, one step per screen ---------- */
  let EVE = null; // {d, i, f, g}
  const eveDone = () => !!(S.eve && S.eve[today()]);
  function eveCard() {
    if (new Date().getHours() < 17 || eveDone()) return "";
    return `<a class="card next evecard" href="#/evening" data-act="evego"><span class="tx"><b>${esc(u("eveT"))}</b><span class="m">${esc(u("eveCardSub"))}</span></span><span class="arrow">→</span></a>`;
  }
  // ages 4-8, in the evening: one short path to do with a parent; the existing reminder offers bedtime (owner's decision, 1 Dec 2026)
  function bedCard() {
    const f = curFinger() || ORDER[ORDER.length - 1], r = nextReading(f) || (C.stages[f].readings || [])[0];
    return `<section class="sec card bedcard"><h2 class="h">${esc(u("bedT"))}</h2><p class="sub">${esc(u("bedSub"))}</p>
      <ol class="bed-s">${r ? `<li><a href="#/read/${f}/${encodeURIComponent(r.id)}">${esc(fmt(u("bed1"), { s: t(r.title) }))}</a></li>` : ""}
        <li><a href="#/evening">${esc(u("bed2"))}</a></li><li>${esc(u("bed3"))}</li></ol>
      <button class="linkbtn" data-act="everemind">${esc(u("bedRem"))}</button></section>`;
  }
  const eveLink = () => `<a class="card next evelink" href="#/evening"><span class="tx"><b>${esc(u("eveT"))}</b><span class="m">${esc(u(eveDone() ? "eveDoneT" : "eveLinkSub"))}</span></span><span class="arrow">→</span></a>`;
  const DUA_AR = "اللَّهُمَّ آتِ نَفْسِي تَقْوَاهَا، وَزَكِّهَا أَنْتَ خَيْرُ مَنْ زَكَّاهَا، أَنْتَ وَلِيُّهَا وَمَوْلَاهَا";
  function vEvening() {
    const d0 = today();
    /* steps (owner's decision, 1 Dec 2026): a moment liked (and the morning's plan, if any), a moment to do differently
       tomorrow with its finger (optional), a thanks, «أستغفر الله», the closing prayer */
    if (!EVE || EVE.d !== d0) EVE = { d: d0, i: eveDone() ? 5 : 0, f: null, g: "", m: "", w: "", p: "", told: false };
    if (eveDone()) EVE.i = 5;
    const i = EVE.i, ar = L() === "ar", young = !ADU() && S.age === "4-8", plan = planToday();
    const dots = `<div class="eve-dots" role="img" aria-label="${esc(u("eveSteps"))}: ${Math.min(i + 1, 5)} / 5">${[0, 1, 2, 3, 4].map(k => `<i class="${k < i ? "done" : k === i ? "on" : ""}"></i>`).join("")}</div>`;
    const top = `<div class="st-back"><a class="back" href="#/">${BK()} ${esc(u("back"))}</a></div><p class="eve-k">${esc(u("eveT"))}</p>${i < 5 ? dots : ""}`;
    let b = "";
    if (i === 0) {
      b = `${plan ? `<div class="eve-plan"><p>${esc((plan.w ? fmt(u("evePlanQ"), { w: u("tkW_" + plan.w) }) : u("evePlanQ0")))}</p><div class="seg3" role="group">${["y", "n"].map(v =>
          `<button class="tog ${EVE.p === v ? "on" : ""}" data-act="eveplan" data-v="${v}" aria-pressed="${EVE.p === v}">${esc(u(v === "y" ? "evePlanY" : "evePlanN"))}</button>`).join("")}</div></div>` : ""}
        <h1 class="h eve-q">${esc(u("eveM"))}</h1><p class="sub eve-s">${esc(u(young ? "eveMyoung" : "eveMs"))}</p>
        ${young ? `<button class="btn block ghost${EVE.told ? " on" : ""}" data-act="evetold" aria-pressed="${!!EVE.told}">${EVE.told ? "✓ " : ""}${esc(u("eveMtold"))}</button>` : ""}
        <input id="eveM" class="eve-in" type="text" maxlength="120" autocomplete="off" dir="auto" value="${esc(EVE.m)}" placeholder="${esc(u("eveMph"))}" aria-label="${esc(u("eveM"))}">
        <button class="btn block" data-act="evenext">${esc(u("eveNext"))}</button>
        <button class="linkbtn eve-rem" data-act="everemind">${esc(u("eveRemind"))}</button>`;
    } else if (i === 1) {
      const tg = EVE.f ? MAPS.one.L[EVE.f] : null;
      b = `<h1 class="h eve-q">${esc(u("eveW"))}</h1><p class="sub eve-s">${esc(u("eveWs"))}</p>
        <input id="eveW" class="eve-in" type="text" maxlength="120" autocomplete="off" dir="auto" value="${esc(EVE.w)}" placeholder="${esc(u("eveWph"))}" aria-label="${esc(u("eveW"))}">
        <div class="eve-hand">${handX({ side: "L", map: MAPS.one.L, chips: false, light: false, degs: false, selF: EVE.f })}</div>
        ${tg ? `<p class="eve-pick"><i class="dotc" style="background:${G[tg].color}"></i><b>${esc(fing(tg))}</b> · ${esc(nm(tg))}</p>` : ""}
        <div class="row eve-row"><button class="btn ghost" data-act="eveskip">${esc(u("eveSkip"))}</button><button class="btn" data-act="evenext">${esc(u("eveNext"))}</button></div>`;
    } else if (i === 2) {
      b = `<h1 class="h eve-q">${esc(u("eveQ2"))}</h1><p class="sub eve-s">${esc(u("eveQ2s"))}</p>
        <input id="eveG" class="eve-in" type="text" maxlength="120" autocomplete="off" dir="auto" value="${esc(EVE.g)}" placeholder="${esc(u("eveQ2ph"))}" aria-label="${esc(u("eveQ2ph"))}">
        <div class="row eve-row"><button class="btn ghost" data-act="eveskip">${esc(u("eveSkip"))}</button><button class="btn" data-act="evenext">${esc(u("eveNext"))}</button></div>`;
    } else if (i === 3) {
      b = `<h1 class="vh">${esc(u("eveQ3"))}</h1><p class="sub eve-s" style="margin-top:22px">${esc(u("eveQ3s"))}</p>
        <button class="eve-say" data-act="evesay"><span lang="ar">${esc(U.eveQ3b[0])}</span>${ar ? "" : `<small>${esc(u("eveQ3en"))}</small>`}</button>`;
    } else if (i === 4) {
      b = `<h1 class="h eve-q">${esc(u("eveQ4"))}</h1>
        <figure class="quote eve-dua"><p class="qar" lang="ar">«${esc(DUA_AR)}»</p>${ar ? "" : `<p class="qen" lang="en">${esc(u("eveDuaEn"))}</p>`}
          <figcaption class="ref"><bdi>${esc(u("eveDuaRef"))}</bdi></figcaption></figure>
        <button class="btn block" data-act="evefinish">${esc(u("eveAmen"))}</button>`;
    } else {
      const e = (S.eve || {})[d0] || {};
      b = `<div class="eve-end"><p class="eve-ok" aria-hidden="true">✓</p><h1 class="h eve-q">${esc(u("eveDone"))}</h1>
        ${e.m ? `<p class="eve-thanks"><span class="m">${esc(u("eveYourM"))}:</span> <bdi>${esc(e.m)}</bdi></p>` : ""}
        ${e.w || e.f ? `<p class="eve-pick"><span class="m">${esc(u("eveYourW"))}:</span> ${e.w ? `<bdi>${esc(e.w)}</bdi>` : ""}${e.f ? ` <i class="dotc" style="background:${G[e.f].color}"></i><b>${esc(fing(e.f))}</b>` : ""}</p>` : ""}
        ${e.g ? `<p class="eve-thanks"><span class="m">${esc(u("eveThanks"))}:</span> <bdi>${esc(e.g)}</bdi></p>` : ""}
        <button class="btn block ghost" data-act="everemind">${esc(u("eveRemind"))}</button>
        <a class="btn block" style="margin-top:10px" href="#/">${esc(u("eveHome"))}</a></div>`;
    }
    return `<div class="wrap evening">${top}${b}</div>`;
  }
  function eveRemindSheet() {
    openSheet(`<h2 class="h">${esc(u("eveRemind"))}</h2><p class="short">${esc(u("eveRemSub"))}</p>
      <label class="eve-at"><span>${esc(u("eveAt"))}</span><input id="eveTime" type="time" value="20:00" step="300" dir="ltr"></label>
      ${ANDROID ? `<button class="btn block" data-act="evegcal">${esc(u("eveGcal"))}</button>` : ""}
      <button class="btn block${ANDROID ? " ghost" : ""}" ${ANDROID ? 'style="margin-top:8px"' : ""} data-act="eveics">${esc(u(ANDROID ? "eveIcsOther" : "eveIcsGo"))}</button>`, { kind: "everemind" });
  }
  // a daily repeating calendar event at a local ("floating") time, as an .ics file saved on the device: no server
  function eveIcs(hhmm) {
    const m = /^(\d{1,2}):(\d{2})/.exec(hhmm || "") || [0, "20", "00"], hh = Math.min(23, +m[1]), mm = Math.min(59, +m[2]);
    const p2 = n => String(n).padStart(2, "0"), now = new Date(), d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0);
    if (d <= now) d.setDate(d.getDate() + 1);
    const loc = x => x.getFullYear() + p2(x.getMonth() + 1) + p2(x.getDate()) + "T" + p2(x.getHours()) + p2(x.getMinutes()) + "00";
    const utc = x => x.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const ie = x => String(x).replace(/[\\;,]/g, c => "\\" + c).replace(/\r?\n/g, "\\n");
    const url = CANON + "#/evening", title = u("eveIcsT");
    const enc = new TextEncoder();
    const fold = line => { let out = "", cur = "", n = 0, lim = 75; for (const ch of line) { const b = enc.encode(ch).length; if (n + b > lim) { out += cur + "\r\n "; cur = ""; n = 0; lim = 74; } cur += ch; n += b; } return out + cur; };
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Tazkiya//Evening reckoning//" + (L() === "ar" ? "AR" : "EN"), "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      "BEGIN:VEVENT", "UID:tazkiya-evening-" + Date.now().toString(36) + "@tazkiya.family", "DTSTAMP:" + utc(now), "DTSTART:" + loc(d), "DURATION:PT5M", "RRULE:FREQ=DAILY",
      "SUMMARY:" + ie(title), "DESCRIPTION:" + ie(u("eveIcsD") + " " + url), "URL:" + url,
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + ie(title), "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
  }
  function eveSaveIcs() {
    const el = document.getElementById("eveTime");
    saveFile(new Blob([eveIcs(el && el.value)], { type: "text/calendar;charset=utf-8" }), "tazkiya-evening.ics", u("eveIcsT")).then(ok => {
      if (!ok) return; FX("ok"); closeSheet(); toast(u("eveIcsOk"), 4000);
    });
  }
  // B3: Android's Google Calendar does not import .ics files from the phone; a daily event template opens it directly.
  // Only the event's own text goes into the link, nothing from the app's data
  function eveGcalUrl(hhmm) {
    const m = /^(\d{1,2}):(\d{2})/.exec(hhmm || "") || [0, "20", "00"], hh = Math.min(23, +m[1]), mm = Math.min(59, +m[2]);
    const p2 = n => String(n).padStart(2, "0"), now = new Date(), d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0);
    if (d <= now) d.setDate(d.getDate() + 1);
    const e = new Date(d.getTime() + 5 * 6e4), loc = x => x.getFullYear() + p2(x.getMonth() + 1) + p2(x.getDate()) + "T" + p2(x.getHours()) + p2(x.getMinutes()) + "00";
    return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(u("eveIcsT")) + "&details=" + encodeURIComponent(u("eveIcsD") + " " + CANON + "#/evening")
      + "&recur=" + encodeURIComponent("RRULE:FREQ=DAILY") + "&dates=" + loc(d) + "/" + loc(e);
  }
  function eveRecord() {
    const E = S.eve || {}, days = Object.keys(E), d0 = Date.parse(today());
    const last = [...Array(14)].map((_, i) => new Date(d0 - i * 864e5).toISOString().slice(0, 10)).filter(d => E[d]);
    const n = {}; last.forEach(d => { const f = E[d].f; if (f) n[f] = (n[f] || 0) + 1; });
    return `<section class="sec"><h2 class="h">${esc(u("recEveT"))}</h2>
      ${days.length ? `<div class="rec-grid eve-grid"><div><b dir="ltr">${days.length}</b><span>${esc(u("recEveN"))}</span></div></div>
        ${last.some(d => E[d].f) ? `<h3 class="h tr-h">${esc(u("recEve14"))}</h3><div class="mix eve-mix" aria-hidden="true">${ORDER.filter(k => n[k]).map(k => `<i style="flex-basis:${n[k] / last.length * 100}%;background:${MC(k)}"></i>`).join("")}</div>
        <ul class="rec-list">${ORDER.filter(k => n[k]).map(k => `<li><span><i class="dotc" style="background:${MC(k)}"></i> ${esc(fing(k))} · ${esc(nm(k))}</span><span class="ok" dir="ltr">${n[k]}</span></li>`).join("")}</ul>` : ""}`
        : `<p class="sub">${esc(u("recEveNone"))}</p>`}
      ${eveLink()}</section>`;
  }

  /* ---------- install, share, the edition link, new profiles ---------- */
  const SHARE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M6 11H5v9h14v-9h-1"/></svg>';
  const IOS_SHARE = '<svg class="ios-share" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#1a73e8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="share"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M8 10H6v10h12V10h-2"/></svg>';
  const canInstall = () => !STANDALONE() && (IOS || !!installEv);
  // Installing and backing up live in the settings (owner's decision, 25 Dec 2026). When one of them is due, a dot shows on the
  // settings button and a line inside says why; opening the settings puts the reminder off for two weeks (one in Safari).
  const SAFARI_TAB = () => (IOS || MAC_SAFARI) && !STANDALONE(); // Safari clears a site's data after 7 days without a visit, unless installed
  function keepDue() {
    if (!S.intro || !hasProgress(S)) return "";
    let at = 0, later = 0; try { at = +localStorage.getItem(BKKEY) || 0; later = +localStorage.getItem(BKLATER) || 0; } catch (e) {}
    const now = Date.now(), days = SAFARI_TAB() ? 7 : 14;
    if (later && now - later < days * 864e5) return "";
    if (SAFARI_TAB()) return now - at < days * 864e5 ? "" : MAC_SAFARI ? "itpSubMac" : "itpSub";
    const first = (S.ev || []).reduce((m, e) => (e && e.t && e.t < m ? e.t : m), now);
    return now - (at || first) < days * 864e5 ? "" : at ? "bkRemSub" : "bkRemNever";
  }
  let keepWhy = ""; // the reason shown while this settings sheet stays open
  function keepSeen() { keepWhy = keepDue(); if (keepWhy) try { localStorage.setItem(BKLATER, String(Date.now())); } catch (e) {} setBtnFace(); }
  function iosSteps() {
    return `<ol class="ios-steps"><li>${esc(u("ios1")).replace("{i}", IOS_SHARE)}</li><li>${esc(u("ios2"))}</li><li>${esc(u("ios3"))}</li></ol>
      <p class="sub">${esc(u("iosNote"))}</p><p class="sub">${esc(u("iosOther"))}</p>`;
  }
  function iosSheet() {
    openSheet(`<h2 class="h">${esc(u("iosT"))}</h2>${iosSteps()}<button class="btn block ghost" data-act="close">${esc(u("close"))}</button>`, { kind: "ios" });
  }
  function installBlock() {
    if (STANDALONE()) return `<p class="sub" style="margin:0">${esc(u("instDone"))}</p>`;
    if (installEv) return `<button class="btn block" data-act="install">${esc(u("pwaInstall"))}</button>`;
    if (IOS) return `<button class="btn block ghost" data-act="ioshow">${esc(u("iosT"))}</button>`;
    return `<p class="sub" style="margin:0">${esc(u("deskHow"))}</p><p class="sub" style="margin:6px 0 0"><button class="linkbtn" data-act="ioshow">${esc(u("iosT"))}</button></p>`;
  }
  // the app's public base: on the public site (tazkiya.family, its www, or the former tazkiya.pages.dev and its per-deploy hosts)
  // the public address; elsewhere (a local copy) where it is served from
  const appBase = () => /(^|\.)tazkiya\.(family|pages\.dev)$/.test(location.hostname) ? CANON : location.origin + location.pathname.replace(/[^/]*$/, "").replace(/adult\/$/, "");
  const shareUrl = ed => appBase() + (ed === "adult" ? "adult/" : "");
  async function shareApp(ed) {
    const data = { title: u("brand"), text: u(ed === "adult" ? "shareTextA" : "shareText"), url: shareUrl(ed) };
    try { if (navigator.share && (!navigator.canShare || navigator.canShare(data))) { await navigator.share(data); return; } }
    catch (e) { if (e && e.name === "AbortError") return; }
    shareSheet();
  }
  async function copyText(s) {
    try { await navigator.clipboard.writeText(s); return true; } catch (e) {}
    try { const ta = document.createElement("textarea"); ta.value = s; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); const ok = document.execCommand("copy"); ta.remove(); return ok; } catch (e) { return false; }
  }
  function shareSheet() {
    const row = (ed, k) => `<div class="sharerow"><p class="sharek">${esc(u(k))}</p><input class="shareurl" type="text" readonly value="${esc(shareUrl(ed))}" aria-label="${esc(u(k))}" dir="ltr">
      <div class="row">${navigator.share ? `<button class="btn" data-act="sharego" data-e="${ed}">${esc(u("shareSend"))}</button>` : ""}<button class="btn ghost" data-act="sharecopy" data-e="${ed}">${esc(u("shareCopy"))}</button></div>
      <figure class="qr"><img src="assets/qr-${ed}.svg" width="132" height="132" alt="${esc(fmt(U.shareQrAlt, { v: shareUrl(ed) }))}"><figcaption>${esc(u("shareQr"))}</figcaption></figure></div>`;
    const mine = ADU() ? "adult" : "kids";
    openSheet(`<h2 class="h">${esc(u("shareT"))}</h2><p class="sub">${esc(u("shareSub"))}</p>
      ${row(mine, mine === "adult" ? "shareAdult" : "shareKids")}${row(mine === "adult" ? "kids" : "adult", mine === "adult" ? "shareKids" : "shareAdult")}
      ${parentsLink()}`, { kind: "share" });
  }
  // the short page for parents (what it is, privacy, install, backup): a static page beside the app
  const parentsLink = () => `<a class="card next parents-link" href="parents/${L() === "en" ? "#en" : ""}" target="_blank" rel="noopener"><span class="tx"><b>${esc(u("parT"))}</b><span class="m">${esc(u("parSub"))}</span></span><span class="arrow">→</span></a>`;
  // B2: a file goes through the share sheet where files can be shared (iPhone, iPad: "Save to Files", or send it to a parent),
  // else as a download. true when it was handed over; false when the person closed the share sheet
  async function saveFile(blob, name, title) {
    const file = (() => { try { return new File([blob], name, { type: blob.type }); } catch (e) { return null; } })();
    try { if (file && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title }); return true; } }
    catch (e) { if (e && e.name === "AbortError") return false; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); return true;
  }
  // a link to the other edition on a profile already in use: ask, never convert silently
  function edLinkSheet(ep) {
    const p = profPhrase(P.active, S), A = ep === "adult", full = P.list.length >= PMAX, conv = !hasProgress(S);
    openSheet(`<h2 class="h">${esc(u(A ? "linkAdultT" : "linkKidsT"))}</h2><p class="short">${esc(fmt(U[A ? "linkAdultB" : "linkKidsB"], { p }))}</p>
      ${full ? `<p class="sub">${esc(u("linkFull"))}</p><button class="btn block" data-act="settings">${esc(u("linkOpenSet"))}</button>`
        : `<button class="btn block" data-act="edlinknew" data-e="${ep}">${esc(u(A ? "linkNewA" : "linkNewK"))}</button>`}
      ${conv ? `<button class="btn block ghost" style="margin-top:8px" data-act="edlinkconv" data-e="${ep}">${esc(fmt(U[A ? "linkConvA" : "linkConvK"], { p }))}</button>` : ""}
      <button class="btn block ghost" style="margin-top:8px" data-act="close">${esc(fmt(U.linkStay, { p }))}</button>`, { kind: "edlink", ep });
  }
  function ageSheet() {
    const g0 = GRP(S);
    openSheet(`<h2 class="h">${esc(u("agT"))}</h2><p class="short">${esc(u("agNote"))}</p>
      ${grpSeg("setgrp", g0)}
      ${P.list.length > 1 ? `<p class="sub" style="margin:14px 0 0">${esc(profPhrase(P.active, S))} · <button class="linkbtn" data-act="settings">${esc(u("famOpen"))}</button></p>` : ""}`, { kind: "age" });
  }
  function fxBlock() {
    const X = window.TZFX; if (!X || (!X.hasAudio() && !X.canHaptic())) return "";
    const p = X.prefs(), K = t => `<p class="fxk">${esc(u(t))}</p>`;
    const onoff = k => `<div class="seg3" role="group">${[[true, "fxOn"], [false, "fxOffL"]].map(([v, l]) => `<button class="tog ${p[k] === v ? "on" : ""}" data-act="fxset" data-k="${k}" data-v="${v ? 1 : 0}" aria-pressed="${p[k] === v}">${esc(u(l))}</button>`).join("")}</div>`;
    return `<p style="margin:14px 0 6px;font-weight:600;font-size:14px">${esc(u("fxT"))}</p><div class="fxbox">
      ${X.hasAudio() ? `${K("fxSnd")}${onoff("snd")}${K("fxAmb")}
      <div class="seg3 seg4" role="group">${[["off", "fxOff"], ["wind", "fxWind"], ["stream", "fxStream"], ["rain", "fxRain"]].map(([v, l]) => `<button class="tog ${p.amb === v ? "on" : ""}" data-act="fxset" data-k="amb" data-v="${v}" aria-pressed="${p.amb === v}">${esc(u(l))}</button>`).join("")}</div>
      <label class="fxk fxvol">${esc(u("fxVol"))} <input id="fxVol" type="range" min="0" max="100" step="5" value="${p.vol}"></label>` : ""}
      ${X.canHaptic() ? `${K("fxHap")}${onoff("hap")}` : ""}
      <p class="sub" style="margin:8px 0 0">${esc(u("fxNote"))}</p>${IOS && X.hasAudio() ? `<p class="sub fxios" style="margin:6px 0 0">${esc(u("fxIos"))}</p>` : ""}</div>`;
  }
  // re-open the settings sheet in place (keeps its scroll position)
  function settingsAgain() { const y = sheet.scrollTop; settingsSheet(); sheet.scrollTop = y; }
  function profAddSheet() {
    openSheet(`<h2 class="h">${esc(u("addT"))}</h2>
      ${grpSeg("profadded", "", u("addB"))}`, { kind: "profadd" });
  }
  // a new profile of the given edition; it starts with that edition's short onboarding
  function newProfile(ed, age) {
    if (P.list.length >= PMAX) return;
    let n = 2; while (P.list.includes("p" + n)) n++;
    const id = "p" + n, st = Object.assign(fresh(), { lang: S.lang, map: S.map, edition: ed, age: age || "" });
    P.list.push(id); saveProfiles();
    try { localStorage.setItem(keyOf(id), profileRaw(id,st)); } catch (e) { storeFail(e); } MEM[id] = st;
    introIx = 0; sheetState = null; closeSheet();
    switchProfile(id, () => introSheet());
  }
  function homeFoot() {
    const en = L() === "en" ? "#en" : "", ext = h => `href="${h}${en}" target="_blank" rel="noopener"`;
    return `<footer class="homefoot"><p>${esc(u("platLine"))}</p><nav><a href="#/library">${esc(u("libT"))}</a><a href="#/about">${esc(u("abT"))}</a>
      ${ADU() ? `<a ${ext("training/")}>${esc(u("trainingL"))}</a>` : `<a ${ext("parents/")}>${esc(u("parentsL"))}</a><a ${ext("training/")}>${esc(u("trainingK"))}</a>`}</nav></footer>`; // the privacy link is the static #sitefoot under it
  }
  /* ---------- one clear step (redesign direction 1, approved 26 Nov 2026; children's and teens' edition) ----------
     A finger's path: its stories for the profile's age band in content order, each followed by its question and by one of
     the stage's general tasks (the i-th task after the i-th story; tasks left over close the path), grouped under the
     finger's degrees in equal shares. The defaults chosen here are listed in the project's decision notes. */
  function pathReadings(id) {
    return C.stages[id]?.readings || [];
  }
  function stations(id) {
    const st = C.stages[id]; if (!st) return [];
    const rs = pathReadings(id), nd = Math.max(1, st.degrees.length), out = [];
    const tasks = st.tasks.slice();
    if (id === "human" && !ADU()) {
      const a = rs.findIndex(r => promiseIds.includes(r.id)), b = tasks.findIndex(x => x.id === "human-t2");
      if (tasks[a] && b >= 0) [tasks[a], tasks[b]] = [tasks[b], tasks[a]];
    }
    const degOf = i => Math.min(nd - 1, Math.floor(i * nd / Math.max(1, rs.length)));
    rs.forEach((r, i) => {
      const qs = st.quiz.filter(q => q.readingId === r.id), tk = tasks[i], deg = degOf(i);
      out.push({ kind: "read", r, deg, done: !!S.read[r.id] });
      if (qs.length) out.push({ kind: "ask", r, qs, deg, done: qs.every(q => S.answered[q.id] !== undefined) });
      if (tk) out.push({ kind: "task", r, tk, deg, done: S.tasks[tk.id] === "ok" });
    });
    tasks.slice(rs.length).forEach(tk => out.push({ kind: "task", tk, deg: nd - 1, done: S.tasks[tk.id] === "ok" }));
    // Reuse the reviewed openings, moving a whole group only inside the first degree.
    const band = storyBand(S);
    const pick = ({
      "9-14": { zombie: "zombie-r3", pig: "pig-r4", monkey: "monkey-r3", human: "human-r3", sabiq: "sabiq-r3" },
      "15+": { pig: "pig-r5", human: "human-r5", sabiq: "sabiq-r5" }
    })[band]?.[id];
    if (!pick) return out;
    const group = out.filter(x => x.r?.id === pick);
    if (!group.length || group.some(x => x.deg !== 0 || x.r.ages !== band || x.r.summit || x.r.companions)) return out;
    const rest = out.filter(x => x.r?.id !== pick);
    if (rest.some(x => x.done || (x.tk && S.tasks[x.tk.id]) || x.qs?.some(q => S.answered[q.id] !== undefined))) return out;
    return group.concat(rest);
  }
  function storyOrder(id) {
    return stations(id).filter(x => x.kind === "read").map(x => x.r);
  }
  // the home task that follows a story in the loop: its stop on the path, or, for a story outside the profile's age band,
  // the same rule applied to the story's own band (the i-th task after the i-th story)
  function loopTask(id, r) {
    const st = C.stages[id]; if (!st || !r) return null;
    if (!ADU() && promiseIds.includes(r.id)) return st.tasks.find(x => x.id === "human-t2") || null;
    const s = stations(id).find(x => x.kind === "task" && x.r && x.r.id === r.id); if (s) return s.tk;
    const rs = st.readings.filter(x => x.ages === r.ages), i = rs.indexOf(r);
    return i >= 0 && st.tasks[i] || null;
  }
  const stHref = (id, s) => s.kind === "read" ? `#/read/${id}/${encodeURIComponent(s.r.id)}` : s.kind === "ask" ? `#/quiz/${id}/${encodeURIComponent(s.r.id)}` : `#/task/${id}/${encodeURIComponent(s.tk.id)}`;
  // the finger the child last worked on (a story read, a question answered, a task or a challenge day), while its path is open;
  // otherwise the first finger from the little finger up whose path is not yet walked
  function curFinger() {
    let best = null, bt = 0;
    const see = (v, id) => { if (typeof v === "number" && v > bt) { bt = v; best = id; } };
    ORDER.forEach(id => C.stages[id].readings.forEach(r => see(S.read[r.id], id)));
    (S.ev || []).forEach(e => { if (e && isStage(e.s)) see(e.t, e.s); });
    const open = id => fingerOf(id) && stations(id).some(s => !s.done);
    return best && open(best) ? best : (ORDER.find(open) || null);
  }
  // the next step on the tasks page: one quiet link row like the app's others (owner's decision, 30 Nov 2026), the whole row is the link
  function nextCard(id) {
    if (!id) return `<a class="card next nextstep alldone" href="#/library"><span class="tx"><span class="nx-k">${esc(u("nxT"))}</span><b>${esc(u("nxAllDone"))}</b><span class="m">${esc(u("nxAllDoneSub"))}</span></span><span class="arrow">→</span></a>`;
    const s = stations(id).find(x => !x.done), r = s.r;
    const title = s.kind === "task" ? u("nxHomeTask") : t(r.title);
    const meta = s.kind === "read" ? u("lpRead") + (r.minutes ? ` · ${r.minutes} ${u("minutes")}` : "") : s.kind === "ask" ? u("nxAskOn") : t(s.tk);
    const art = storyArt(id, r);
    return `<a class="card next nextstep" href="${stHref(id, s)}" style="--c:${G[id].color}">${art ? `<img class="nx-art" src="${art}" alt="" loading="lazy" decoding="async">` : `<i class="dotc" style="background:${G[id].color}"></i>`}
      <span class="tx"><span class="nx-k">${esc(u("nxT"))}</span><b>${esc(title)}</b><span class="m">${esc(meta)}</span></span><span class="arrow">→</span></a>`;
  }
  // what the hand means, finger by finger, thumb on top as in the picture (owner's decision, 30 Nov 2026): the hand page explains
  // the whole hand, each row opens its finger's page; the next step moved to the tasks page
  // the three questions of the philosophy guide (docs/TAZKIYA-PHILOSOPHY.md, section 4; owner's decision, 25 Dec 2026):
  // a drive that took over is held, one that lost its way is turned, one that went quiet is woken
  const THREE = {
    young: { lead: ["في داخلك أشياء تحرّكك: الجوع، وحب اللعب، والغضب. خلقها الله لتنفعك. حين يتعبك شيء منها، اسأل:", "Some things inside you get you moving: hunger, love of play, anger. Allah made them to help you. When one of them gives you trouble, ask:", "في داخلكِ أشياء تحرّككِ: الجوع، وحب اللعب، والغضب. خلقها الله لتنفعكِ. حين يتعبكِ شيء منها، اسألي:"],
      q: [["هل غلبني؟", "Has it taken over?", "", "تريد حلوى أكثر وأكثر؟ ضع قطعتك في صحن وأغلق العلبة.", "Do you keep wanting more sweets? Put yours on a plate and close the box.", "تريدين حلوى أكثر وأكثر؟ ضعي قطعتكِ في صحن وأغلقي العلبة."],
        ["هل ضلّ طريقه؟", "Has it lost its way?", "", "تحب أن تفوز؟ سابق إخوتك إلى مساعدة جدتك.", "Do you love to win? Race your brothers and sisters to help Grandma.", "تحبين أن تفوزي؟ سابقي إخوتكِ إلى مساعدة جدتكِ."],
        ["هل نام؟", "Has it gone to sleep?", "", "لا تريد أن تفعل شيئًا؟ اسقِ نبتة صغيرة وانظر كيف تكبر.", "Don’t feel like doing anything? Water a little plant and watch it grow.", "لا تريدين أن تفعلي شيئًا؟ اسقي نبتة صغيرة وانظري كيف تكبر."]] },
    grown: { lead: ["وراء كل سلوك دافع فيه خير: الجوع، والراحة، والغضب، وحب الناس. حين ترى من نفسك ما لا يعجبك، اسأل:", "Behind every behaviour is a drive with some good in it: hunger, rest, anger, love of people. When you see something in yourself you don’t like, ask:", "وراء كل سلوك دافع فيه خير: الجوع، والراحة، والغضب، وحب الناس. حين ترين من نفسكِ ما لا يعجبكِ، اسألي:"],
      q: [["هل غلب الدافع؟", "Has the drive taken over?", "", "الأكل خير، فإذا غلب صار شرهًا. ضع له حدًّا: صحن واحد، وعشر دقائق قبل الثاني.", "Eating is good until it turns into greed. Set it a limit: one plate, and ten minutes before a second.", "الأكل خير، فإذا غلب صار شرهًا. ضعي له حدًّا: صحن واحد، وعشر دقائق قبل الثاني."],
        ["هل ضلّ طريقه؟", "Has it lost its way?", "", "تحب أن تسبق غيرك؟ نافسهم على عمل ينفع الناس.", "Do you like to come first? Compete at something that helps people.", "تحبين أن تسبقي غيركِ؟ نافسيهم على عمل ينفع الناس."],
        ["هل خمد؟", "Has it gone quiet?", "", "رأيت ظلمًا ولم يتحرك فيك شيء؟ ابدأ بكلمة واحدة تنصر بها صاحب الحق.", "Did you see someone wronged and feel nothing? Start with one word in their defence.", "رأيتِ ظلمًا ولم يتحرك فيكِ شيء؟ ابدئي بكلمة واحدة تنصرين بها صاحب الحق."]] } };
  function threeQ() {
    const x = GRP(S) === "child" ? THREE.young : THREE.grown, say = (a, e, f) => esc(L() !== "ar" ? e : GEN() === "f" && f ? f : a);
    return `<div class="threeq"><p>${say(...x.lead)}</p><ol>${x.q.map(q => `<li><b>${say(q[0], q[1])}</b><span>${say(q[3], q[4], q[5])}</span></li>`).join("")}</ol></div>`;
  }
  // why the index finger is called «the Muslim» (owner's decision, 25 Dec 2026)
  function muslimHadith() {
    return `<figure class="sthadith"><figcaption>${esc(u("mhLead"))}</figcaption><blockquote lang="ar" dir="rtl">«الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ»</blockquote>
      ${L() === "en" ? `<p>${esc(u("mhEn"))}</p>` : ""}<small>${esc(u("mhRef"))}</small><p>${esc(u("mhWhy"))}</p></figure>`;
  }
  function handGuide(k) {
    return `<section class="card hguide"><h2 class="h">${esc(u("hgT"))}</h2><p class="hg-p">${esc(u("principle"))}</p>${threeQ()}<h3 class="h hg-h">${esc(u("hgFive"))}</h3>
      <ol class="hg-list">${ORDER.slice().reverse().map(id => `<li><a class="hg-row${id === k ? " now" : ""}" href="#/stage/${id}" style="--c:${G[id].color}">${symImg(id, "hg-sym")}
        <span class="hg-tx"><span class="hg-f">${esc(fing(id))}${id === k ? ` <em class="hg-now"${id === "zombie" ? ' style="background:#c1c1bf"' : ""}>${esc(u("hgNow"))}</em>` : ""}</span><b style="color:${darker(id)}">${esc(nm(id))}</b><span class="hg-s">${esc(t(C.stages[id].short))}</span></span>
        ${jointDots(id)}</a></li>`).join("")}</ol></section>`;
  }
  function familyTrail() {
    const r = promiseStory();
    if (!r || (S.tasks["human-t2"] === "ok" && !isToday(S.taskT?.["human-t2"]))) return "";
    const read = S.read[r.id], done = S.tasks["human-t2"] === "ok";
    const quiz = C.stages.human.quiz.some(q => q.readingId === r.id && S.answered[q.id] === undefined);
    const url = done ? "#/tasks" : !read ? "#/read/human/" + r.id : quiz ? "#/quiz/human/" + r.id : "#/task/human/human-t2";
    const labels = L() === "ar" ? ["قصة الأسرة","ماذا ستفعل؟","جرّب في البيت","✓ وفيت بوعدي"] : ["Family story","What would you do?","Try at home","✓ Promise kept"];
    return `<a class="family-trail" href="${url}"><img src="${esc(storyArt("human", r))}" alt=""><span><small>${labels[done ? 3 : !read ? 0 : quiz ? 1 : 2]}</small><strong>${esc(t(r.title))}</strong><span>${L() === "ar" ? "قصة وموقف ووعد صغير" : "A story, a choice and a small promise"}</span></span><b aria-hidden="true">${L() === "ar" ? "←" : "→"}</b></a>`;
  }
  function vHomeKids() {
    const k = curFinger();
    return `<div class="home1"><div class="h1-hero">${familyTrail()}<section class="hello">${helpBtn("hand")}<h1 class="h">${esc(u((S.name || "").trim() ? (WELCOME_BACK ? "welcomeBack" : "hello") : (WELCOME_BACK ? "welcomeBackA" : "helloA")))}</h1><p class="h1-sub">${esc(u("helloSub"))}</p></section>
        ${hmOn() ? hmBlock() : homeHands()}</div>
      <div class="h1-side">${handGuide(k)}
        <button class="morelink linkbtn" type="button" data-act="toprog">${esc(u("moreLink"))}</button>
        </div></div>
      <div class="wrap">
        <section class="sec h1-prog" id="h1-prog"><h2 class="h">${esc(u("meAllT"))}</h2>${meBody()}</section>
        ${USING_FALLBACK ? `<p class="center meta" style="margin-top:14px"><span class="ph">${esc(u("fallbackNote"))}</span></p>` : ""}
        ${homeFoot()}
        ${P.list.length > 1 ? `<p class="center profline">${esc(profPhrase(P.active, S))} · <button class="linkbtn" type="button" data-act="settings">${esc(u("famOpen"))}</button></p>` : ""}
      </div>`;
  }
  // all my progress, under the hand on the same page (owner's decision, 30 Nov 2026: never a page of its own); the evening
  // reckoning appears once
  function meBody() {
    const eve = new Date().getHours() >= 17 && !eveDone();
    return `${!ACC.me && !SYNC && ACC.google && !signLater() ? accCard("home") : ""}
        ${eve ? (S.age === "4-8" && !ADU() ? bedCard() : eveCard()) : ""}
        ${presenceBlock()}
        ${recallCard()}
        ${pactCard()}
        ${dashBlock()}
        ${badgeBlock()}
        ${perFingerBlock()}
        ${eve ? "" : eveLink()}
        <a class="card next" href="#/record" style="margin-top:14px"><span class="tx"><b>${esc(u("recOpen"))}</b><span class="m">${esc(u("recSubShort"))}</span></span><span class="arrow">→</span></a>`;
  }
  function perFingerBlock() {
    return `<section class="sec"><h2 class="h">${esc(u("perFinger"))}</h2><div class="pf">${ORDER.slice().reverse().map(id => { const st = C.stages[id];
          const r = st.readings.filter(x => S.read[x.id]).length, q = st.quiz.filter(x => S.answered[x.id] !== undefined).length, tk = st.tasks.filter(x => S.tasks[x.id] === "ok").length;
          const tot = st.readings.length + st.quiz.length + st.tasks.length, done = r + q + tk;
          return `<a class="pfrow" href="${workUrl(id)}"><span class="pfn"><b style="color:${darker(id)}">${esc(nm(id))}</b></span>
            <span class="pfbar"><i style="width:${tot ? done / tot * 100 : 0}%;background:${MC(id)}"></i></span>
            <span class="m pfc"><bdi>${r}/${st.readings.length}</bdi> ${esc(u("rShort"))} · <bdi>${q}/${st.quiz.length}</bdi> ${esc(u("qShort"))} · <bdi>${tk}/${st.tasks.length}</bdi> ${esc(u("tShort"))}</span><span class="pfgo" aria-hidden="true">${L() === "ar" ? "←" : "→"}</span></a>`; }).join("")}</div></section>`;
  }
  /* the morning's intention (al-Ghazali's musharata; if-then plans, Duckworth et al. 2013), owner's decision, 1 Dec 2026:
     one tap for when, and for teens and adults a line «if..., then I...»; the evening asks whether it was done */
  const PLAN_W = ["school", "meal", "bed"];
  const planToday = () => (S.plan && S.plan.d === today() ? S.plan : null);
  function planRow(tid) {
    const p = planToday(), mine = p && p.t === tid ? p : null;
    return `<div class="tk-when"><span class="m">${esc(u("tkWhen"))}</span><div class="seg3" role="group" aria-label="${esc(u("tkWhen"))}">${PLAN_W.map(w =>
      `<button class="tog ${mine && mine.w === w ? "on" : ""}" data-act="tkwhen" data-t="${esc(tid)}" data-w="${w}" aria-pressed="${!!(mine && mine.w === w)}">${esc(u("tkW_" + w))}</button>`).join("")}</div>
      ${GRP(S) !== "child" ? `<input id="tkIf" class="eve-in tk-if" type="text" maxlength="120" autocomplete="off" dir="auto" data-t="${esc(tid)}" value="${esc(mine && mine.i || "")}" placeholder="${esc(u("tkIfPh"))}" aria-label="${esc(u("tkIf"))}">` : ""}</div>`;
  }
  // a home task on its own card: the third stop of the loop (story, question, task)
  function taskCard(id, tk) {
    const ok = S.tasks[tk.id] === "ok", week = weekTask(tk.id), logged = week && weekDays(tk.id).has(today()) && weekDays(tk.id).size < 7;
    return `<section class="card taskcard" style="--c:${G[id].color}"><h2 class="h">${esc(u("tkT"))}</h2><p class="tk-tx">${esc(t(tk))}</p>
      ${week && !ok ? `<div class="week-progress"><progress aria-label="${weekStatus(tk.id)}" max="7" value="${weekDays(tk.id).size}"></progress><b>${weekStatus(tk.id)}</b><p>${L() === "ar" ? "خطوة واحدة كل يوم. إن فاتك يوم، أكمل حين تستطيع." : "One step a day. Miss a day? Carry on when you can."}</p></div>` : ""}
      ${ok ? `<p class="status ok">✓ ${esc(u("confirmed"))}</p>` : `${week ? "" : `<p class="tk-note">${esc(u("tkNote"))}</p>`}${planRow(tk.id)}
        <div class="row tk-act"><button class="btn" data-act="tdid" data-s="${id}" data-t="${esc(tk.id)}" ${logged ? "disabled" : ""}>${logged ? (L() === "ar" ? "✓ تمّ تسجيل اليوم" : "✓ Logged today") : week ? (L() === "ar" ? "سجّل اليوم" : "Log today") : esc(u("did"))}</button><button class="btn ghost" data-act="tklater" data-t="${esc(tk.id)}">${esc(u("tkLater"))}</button></div>`}</section>`;
  }
  function vTask(id, tid) {
    const st = C.stages[id], tk = st && st.tasks.find(x => String(x.id) === tid); if (!tk) return vMissing();
    return `<div class="wrap taskview"><a class="back" href="#/stage/${id}">${BK()} ${esc(nm(id))}</a>${taskCard(id, tk)}
      ${S.tasks[tk.id] === "ok" ? `<a class="btn block" style="margin-top:16px" href="#/">${esc(u("toNext"))}</a>` : ""}</div>`;
  }
  function vHome() {
    if (!ADU()) return vHomeKids();
    return vTasks();
  }
  // the adult edition's hand page (#/me): everything the adult home held before direction 4, except the family pact,
  // which moved to «مع أولادي»
  function vHandA() {
    const anon = ADU() && !(S.name || "").trim();
    // the hand with what it means beside it, as in the children's edition (owner's decision, 30 Nov 2026)
    return `${adSeg("me")}<div class="home1"><div class="h1-hero"><section class="hello">${helpBtn("hand")}<h1 class="h">${esc(u(anon ? (WELCOME_BACK ? "welcomeBackA" : "helloA") : (WELCOME_BACK ? "welcomeBack" : "hello")))}</h1><p class="h1-sub">${esc(u("helloSub"))}</p></section>
        ${homeHands()}</div>
      <div class="h1-side">${handGuide(curFinger())}</div></div>
      <div class="wrap">
        ${!ACC.me && !SYNC && ACC.google && !signLater() ? accCard("home") : ""}
        ${eveCard()}
        ${presenceBlock()}
        ${recallCard()}
        ${dashBlock()}
        ${badgeBlock()}
        <section class="sec"><h2 class="h">${esc(u("perFinger"))}</h2><div class="pf">${ORDER.slice().reverse().map(id => { const st = C.stages[id];
          const r = st.readings.filter(x => S.read[x.id]).length, q = st.quiz.filter(x => S.answered[x.id] !== undefined).length, tk = st.tasks.filter(x => S.tasks[x.id] === "ok").length;
          const tot = st.readings.length + st.quiz.length + st.tasks.length, done = r + q + tk;
          return `<a class="pfrow" href="${workUrl(id)}"><span class="pfn"><b style="color:${darker(id)}">${esc(nm(id))}</b></span>
            <span class="pfbar"><i style="width:${tot ? done / tot * 100 : 0}%;background:${MC(id)}"></i></span>
            <span class="m pfc"><bdi>${r}/${st.readings.length}</bdi> ${esc(u("rShort"))} · <bdi>${q}/${st.quiz.length}</bdi> ${esc(u("qShort"))} · <bdi>${tk}/${st.tasks.length}</bdi> ${esc(u("tShort"))}</span><span class="pfgo" aria-hidden="true">${L() === "ar" ? "←" : "→"}</span></a>`; }).join("")}</div></section>
        ${eveLink()}
        <a class="card next" href="#/record" style="margin-top:14px"><span class="tx"><b>${esc(u("recOpen"))}</b><span class="m">${esc(u("recSubShort"))}</span></span><span class="arrow">→</span></a>
        ${USING_FALLBACK ? `<p class="center meta" style="margin-top:14px"><span class="ph">${esc(u("fallbackNote"))}</span></p>` : ""}
        ${homeFoot()}
        ${P.list.length > 1 ? `<p class="center profline">${esc(profPhrase(P.active, S))} · <button class="linkbtn" type="button" data-act="settings">${esc(u("famOpen"))}</button></p>` : ""}
      </div>`;
  }
  /* ---------- the adult edition and the parents' companion (redesign direction 4, approved 26 Nov 2026) ----------
     Since 27 Nov 2026 (owner's decision) the adult home (#/) is the tasks page: «مهام اليوم» opens with today's reading, whose
     row opens it (#/today) in a comfortable column with its comprehension question, and ends with the finger's evening question
     and a writing space kept in «دفتري» (the journal's notes). The hand has its own tab (#/me).
     «مع أولادي» (#/kids, the second half of the switch at the top of «يدي»): for each children's profile on this device, a small
     hand, what was read this week, the tasks a parent can witness, and a talk for dinner from the finger's parent guidance and
     self-check. The rules chosen here are listed in the project's decision notes. */
  Object.assign(UA, {
    wirdK: ["قراءة اليوم", "Today's reading"], wirdFing: ["أصابع اليد", "The fingers"], wirdChoose: ["اختيار الإصبع", "Choose finger"], wirdRevH: ["محاسبة المساء", "Tonight's review"],
    segNav: ["يدي ومع أولادي", "My hand and my children"], segMe: ["يدي", "My hand"], segKids: ["مع أولادي", "With my children"],
    wirdAll: ["قرأت كل ما في هذا الإصبع.", "You have read everything on this finger."], wirdTo: ["إلى {f}", "On to the {f}"],
    wirdQ: ["هل وصلتك الفكرة؟", "Did it land?"], wirdRev: ["لمحاسبة المساء", "For tonight's review"],
    wirdPh: ["اكتب لنفسك", "Write to yourself"], wirdSave: ["احفظها في دفتري", "Save to my notebook"],
    wirdSaved: ["حُفظت في دفتري", "Saved in my notebook"], wirdEdit: ["حدّثها في دفتري", "Update it in my notebook"],
    wirdNote: ["تُحفظ في «دفتري» في التدوين، على هذا الجهاز.", "It is kept in “My notebook” in the Journal, on this device."],
    wirdNb: ["افتح دفتري", "Open my notebook"], wirdEve: ["محاسبة المساء كاملة", "The full evening reckoning"],
    wirdNext: ["بعده", "Next"], wirdOr: ["أو اقرأ قصة أخرى", "Or read another story"], wirdBackT: ["إلى مهام اليوم: الخطوة التالية", "To today's tasks: your next step"], wirdStage: ["كل ما في هذه المرحلة", "Everything on this stage"],
    kidProgress: ["تضيء المفاصل بما قرأه طفلك وأنجزه. تكفي كلمة طيّبة عن فعل رأيته.", "Joints light up with what your child reads and does. Try naming one kind thing you noticed."],
    kidsT: ["مع أولادي", "With my children"],
    kidsSub: ["من ملفات أبنائك على هذا الجهاز: ما قرأه كل واحد منهم هذا الأسبوع، وما تشهد عليه، وحديث لمائدة العشاء.", "From your children's profiles on this device: what each read this week, what you can witness, and a talk for dinner."],
    kFinN: ["إصبع الأسبوع", "Finger this week"], kReadN: ["قراءات الأسبوع", "This week’s reading"],
    kReadNoneN: ["لا قراءات مسجّلة هذا الأسبوع بعد.", "No readings recorded this week yet."],
    kNowN: ["المهمة التالية في البيت", "Next task at home"], kSawN: ["شهدتُ هذا الفعل", "I saw this happen"],
    kOpenN: ["فتح الملف", "Open profile"], kAskN: ["سؤال للحوار", "Try asking"],
    kFinM: ["إصبعه هذا الأسبوع:", "Finger this week:"], kFinF: ["إصبعها هذا الأسبوع:", "Finger this week:"],
    kAllM: ["قطع طرق يده كلها", "Has walked every path on the hand"], kAllF: ["قطعت طرق يدها كلها", "Has walked every path on the hand"],
    kReadM: ["ما قرأه هذا الأسبوع", "What he read this week"], kReadF: ["ما قرأته هذا الأسبوع", "What she read this week"],
    kReadNoneM: ["لم يقرأ شيئًا هذا الأسبوع بعد.", "Nothing read this week yet."], kReadNoneF: ["لم تقرأ شيئًا هذا الأسبوع بعد.", "Nothing read this week yet."],
    kAnsM: ["أجاب عن سؤالها", "answered its question"], kAnsF: ["أجابت عن سؤالها", "answered its question"],
    kNoAnsM: ["لم يُجب عن سؤالها بعد", "question not answered yet"], kNoAnsF: ["لم تُجب عن سؤالها بعد", "question not answered yet"],
    kWait: ["تنتظر أن تشهد عليها", "Waiting for you to witness"],
    kDidM: ["أنجزها", "Done"], kDidF: ["أنجزتها", "Done"],
    kNowM: ["مهمته التالية في البيت", "His next task at home"], kNowF: ["مهمتها التالية في البيت", "Her next task at home"],
    kSawM: ["رأيته يفعلها", "I saw him do it"], kSawF: ["رأيتها تفعلها", "I saw her do it"], kSeen: ["شهدتَ عليها", "Witnessed"],
    kNothing: ["لا شيء ينتظر الآن.", "Nothing is waiting now."],
    kTalk: ["حديث العشاء", "Dinner-table talk"], kAbout: ["عن قصة «{s}»", "About “{s}”"], kAboutF: ["عن {f}", "About the {f}"],
    kAskM: ["واسأله:", "And ask him:"], kAskF: ["واسألها:", "And ask her:"],
    kOpenM: ["افتح ملفه", "Open his profile"], kOpenF: ["افتح ملفها", "Open her profile"],
    kNone: ["لا يوجد على هذا الجهاز ملف لابن أو ابنة بعد.", "There is no child's profile on this device yet."],
    kNoneSub: ["أضف ملفًا لكل واحد من أبنائك، فتجد هنا يده، وما قرأه في أسبوعه، والمهام التي تشهد عليها، وحديثًا لمائدة العشاء.", "Add a profile for each of your children. Here you will then find their hand, what they read in the week, the tasks you can witness, and a talk for dinner."],
    kAdd: ["أضف ملف ابن أو ابنة", "Add a child's profile"], kFull: ["على هذا الجهاز أربعة ملفات، وهي الحد.", "This device holds four profiles, which is the limit."],
    kSawOkM: ["سُجّلت شهادتك، ويراها حين يفتح ملفه", "Noted. He will see it when he opens his profile"],
    kSawOkF: ["سُجّلت شهادتك، وتراها حين تفتح ملفها", "Noted. She will see it when she opens her profile"],
    kPactH: ["للأسرة كلها", "For the whole family"]
  });
  Object.assign(UAF, {
    wirdAll: "قرأتِ كل ما في هذا الإصبع.", wirdQ: "هل وصلتكِ الفكرة؟", wirdPh: "اكتبي لنفسك", wirdSave: "احفظيها في دفتري", wirdEdit: "حدّثيها في دفتري", wirdNb: "افتحي دفتري",
    kidsSub: "من ملفات أبنائكِ على هذا الجهاز: ما قرأه كل واحد منهم هذا الأسبوع، وما تشهدين عليه، وحديث لمائدة العشاء.",
    kWait: "تنتظر أن تشهدي عليها", kSeen: "شهدتِ عليها", kAskM: "واسأليه:", kAskF: "واسأليها:", kOpenM: "افتحي ملفه", kOpenF: "افتحي ملفها",
    kNoneSub: "أضيفي ملفًا لكل واحد من أبنائكِ، فتجدين هنا يده، وما قرأه في أسبوعه، والمهام التي تشهدين عليها، وحديثًا لمائدة العشاء.",
    kAdd: "أضيفي ملف ابن أو ابنة", kSawOkM: "سُجّلت شهادتكِ، ويراها حين يفتح ملفه", kSawOkF: "سُجّلت شهادتكِ، وتراها حين تفتح ملفها"
  });
  const HANDH = () => (ADU() ? "#/me" : "#/"); // where the hand lives: the adult home is the tasks page
  const handRoute = () => route().name === (ADU() ? "me" : "home");
  const isToday = v => typeof v === "number" && ymd(new Date(v)) === today();
  const dayN = () => Math.floor(Date.parse(today()) / 864e5);
  const hash32 = x => { let h = 0x811c9dc5; for (const c of String(x)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; }; // FNV-1a, then a full mix
  let ADF = null; // the finger chosen today with the chips: {d, f}
  // today's finger: the one chosen with the chips; else the finger of a reading read today; else the finger last worked on
  // while it still has an unread reading; else the first finger from the little finger up with one
  function wirdFinger() {
    if (ADF && ADF.d === today() && isStage(ADF.f)) return ADF.f;
    let best = null, bt = 0;
    const see = (v, id) => { if (typeof v === "number" && v > bt) { bt = v; best = id; } };
    ORDER.forEach(id => C.stages[id].readings.forEach(r => see(S.read[r.id], id)));
    if (best && isToday(bt)) return best;
    (S.ev || []).forEach(e => { if (e && isStage(e.s)) see(e.t, e.s); });
    const open = id => C.stages[id].readings.some(r => !S.read[r.id]);
    return best && open(best) ? best : (ORDER.find(open) || best || ORDER[0]);
  }
  // today's reading on a finger: the one read today (it stays today's), else the first unread in content order
  function wirdOf(f) {
    const rs = C.stages[f].readings;
    const done = rs.filter(r => isToday(S.read[r.id])).sort((a, b) => S.read[b.id] - S.read[a.id]);
    return done[0] || rs.find(r => !S.read[r.id]) || null;
  }
  // the finger's evening question, a different one each day
  function wirdRevQ(f, d) {
    if(!journalDoor())return null;
    const m = Array.isArray(C.muhasaba) ? C.muhasaba.filter(x => x && x.stage === f && x.q) : [];
    return m.length ? m[Math.floor(Date.parse(d || today()) / 864e5) % m.length] : null;
  }
  const wirdNoteId = (f, d) => "wd-" + (d || today()).replace(/-/g, "") + "-" + f;
  let WDRAFT = null; // {id, v}: what is typed in the evening box and not saved yet, kept across a re-render
  // a question's options in a fixed order of their own (not the content's, where the right answer often comes first)
  const optOrder = q => q.options.map((o, i) => i).sort((a, b) => hash32(q.id + ":" + a) - hash32(q.id + ":" + b));
  const WQ = {}; // the option picked on the home question, by question id, for this session
  function wirdQBox(f, q) {
    const ans = S.answered[q.id] !== undefined, pk = WQ[q.id];
    return `<section class="wbox wq"><h2 class="h">${esc(u("wirdQ"))}</h2><p class="qtext">${esc(t(q.q))}</p>
      <div class="opts">${optOrder(q).map((i, k) => { const c = !ans ? "" : i === q.correct ? "right" : i === pk ? "wrong" : "dim";
        return `<button class="opt ${c}" data-act="wq" data-s="${f}" data-q="${esc(q.id)}" data-i="${i}" ${ans ? "disabled" : ""}><span class="l">${(L() === "ar" ? "أبجده" : "ABCDE")[k]}</span><span>${esc(t(q.options[i]))}</span></button>`; }).join("")}</div>
      ${ans ? `<div class="fb ${S.answered[q.id] ? "ok" : "no"}" role="status"><b>${esc(u(S.answered[q.id] ? "right" : "wrong"))}</b>${q.why ? `<p>${esc(t(q.why))}</p>` : ""}</div>` : ""}</section>`;
  }
  const wirdEveDone = () => S.reviewDay===today();
  function wirdRevBox(f) {
    const m=wirdRevQ(f);
    if(!m || !journalDoor())return "";
    return '<section class="wbox wrev"><p class="qtext">'+esc(t(m.q))+'</p><a class="btn" href="#/tadwin">'+esc(u("twTab"))+'</a> '+(wirdEveDone()?"✓":'<button class="linkbtn" data-act="reviewed">'+(L()==="ar"?"تأمّلت السؤال":"I reflected on this")+'</button>')+'</section>';
  }
  let WIRD_RID = null; // the reading shown on #/today, so the reading timer credits it like the reader does
  function vWird() {
    const f = wirdFinger(), st = C.stages[f], r = wirdOf(f);
    WIRD_RID = r ? r.id : null;
    const chips = `<div class="wfing" role="group" aria-label="${esc(u("wirdFing"))}">${ORDER.filter(id => fingerOf(id)).map(id => `<button class="${id === f ? "on" : ""}" data-act="wfing" data-s="${id}" aria-pressed="${id === f}"><i style="background:${G[id].color}"></i>${esc(fing(id))}</button>`).join("")}</div>`;
    let main;
    if (!r) {
      const nx = ORDER.find(id => C.stages[id].readings.some(x => !S.read[x.id]));
      main = `<p class="wk">${esc(u("wirdK"))} · ${esc(fing(f))} · ${esc(nm(f))}</p><h1 class="h" tabindex="-1">${esc(u("wirdAll"))}</h1>
        ${nx ? `<button class="btn block" data-act="wfing" data-s="${nx}">${esc(fmt(u("wirdTo"), { f: fing(nx) }))}</button>` : ""}
        <a class="linkbtn more" href="#/stage/${f}">${esc(u("wirdStage"))} ${BK() === "→" ? "←" : "→"}</a>`;
    } else {
      const body = (r.body && t(r.body)) || [], q = r.quote, rs = readSess("r:" + r.id, body); if (S.read[r.id]) rs.done = true;
      const wq = st.quiz.find(x => x.readingId === r.id), rsl = st.readings, k = rsl.indexOf(r);
      const nr = rsl.slice(k + 1).concat(rsl.slice(0, k)).find(x => !S.read[x.id]);
      main = `<h1 class="h" tabindex="-1">${esc(t(r.title))}</h1>
        <div class="wtop"><p class="wk">${esc(u("wirdK"))} · ${esc(fing(f))} · ${esc(nm(f))}</p>
          <div class="fsz" role="group" aria-label="${esc(u("textSize"))}">${ttsBtn(r.id, 1, body.length)}<button data-act="fs" data-d="-2" aria-label="${esc(u("fsDown"))}">A−</button><button data-act="fs" data-d="2" aria-label="${esc(u("fsUp"))}">A+</button></div></div>
        <p class="wmeta">${r.minutes ? `${esc(String(r.minutes))} ${esc(u("minutes"))}` : ""}</p>
        <div class="body">${bodyHtml(r.id, body)}</div>
        ${q ? `<figure class="quote" style="margin-inline:0">${q.ar ? `<p class="qar" lang="ar">${esc(q.ar)}</p>` : ""}${L() === "en" && q.en ? `<p class="qen" lang="en">${esc(q.en)}</p>` : ""}
          <figcaption class="ref">${q.ref ? `<bdi>${esc(refFmt(q.ref))}</bdi>` : ""}<a class="src-mini" href="#/sources">${esc(u("srcLink"))}</a></figcaption></figure>` : ""}
        ${r.source ? `<p class="source">${esc(t(r.source))}</p>` : ""}
        <div class="read-end"></div>${readStat(rs)}
        ${wq ? wirdQBox(f, wq) : ""}
        ${wq && S.answered[wq.id] !== undefined ? `<a class="btn block wback" href="#/">${esc(u("wirdBackT"))}</a>` : ""}
        ${nr ? `<a class="card next wnext" href="#/read/${f}/${encodeURIComponent(nr.id)}"><span class="tx"><span class="m">${esc(u(wq && S.answered[wq.id] !== undefined ? "wirdOr" : "wirdNext"))}</span><b>${esc(t(nr.title))}</b></span><span class="arrow">→</span></a>` : ""}
        <a class="linkbtn more" href="#/stage/${f}">${esc(u("wirdStage"))} ${BK() === "→" ? "←" : "→"}</a>`;
    }
    return `<div class="adhome wirdpage"><div class="adcols"><article class="wird article" style="--fs:${S.fs}px;--c:${G[f].color}">
        <div class="wbar"><a class="back" href="#/">${BK()} ${esc(u("tasksTab"))}</a>
          <details class="wpicker"${r ? "" : " open"}><summary>${esc(u("wirdChoose"))}</summary>${chips}</details></div>${main}</article></div></div>`;
  }
  // «يدي» and «مع أولادي» are two views of the hand tab, switched at the top
  const adSeg = on => `<nav class="adseg" aria-label="${esc(u("segNav"))}"><a href="#/me" class="${on === "me" ? "on" : ""}"${on === "me" ? ' aria-current="page"' : ""}>${esc(u("segMe"))}</a><a href="#/kids" class="${on === "kids" ? "on" : ""}"${on === "kids" ? ' aria-current="page"' : ""}>${esc(u("segKids"))}</a></nav>`;
  function vKids() {
    return `<div class="adhome kidspage">${adSeg("kids")}<div class="wrap kwrap"><h1 class="h kids-h">${esc(u("kidsT"))}</h1>${kidsBody()}</div></div>`;
  }
  // a children's profile read with the children's content, as its own home builds it (direction 1), then put back
  function asKid(st, fn) {
    const keepS = S, keepED = ED;
    try { S = st; buildC("kids"); return fn(); } finally { S = keepS; buildC(keepED); }
  }
  const kidList = () => P.list.filter(id => id !== P.active).map(id => ({ id, st: loadOf(id) })).filter(x => x.st.edition !== "adult");
  const kidG = (st, k) => u(k + (!st.gender && UA[k + "N"] ? "N" : st.gender === "f" ? "F" : "M"));
  const kidT = (st, o) => (o && L() === "ar" && st.gender === "f" && o.ar_f != null ? o.ar_f : t(o)); // a child's own words, in the child's gender
  const witnessed = (pid, tid) => F.seen.some(m => m.to === pid && m.tk === tid && P.list.includes(m.from));
  const wday = v => { try { return new Date(v).toLocaleDateString(L() === "ar" ? "ar-u-nu-latn" : "en-GB", { weekday: "long" }); } catch (e) { return fmtShort(v); } };
  function kidData(st) {
    return asKid(st, () => {
      const wk = Date.now() - 7 * 864e5, cf = curFinger(), f = cf || ORDER[ORDER.length - 1];
      const read = [];
      ORDER.forEach(id => C.stages[id].readings.forEach(r => { const v = S.read[r.id]; if (typeof v === "number" && v >= wk) {
        const qs = C.stages[id].quiz.filter(q => q.readingId === r.id);
        read.push({ id, r, t: v, ans: qs.length ? qs.every(q => S.answered[q.id] !== undefined) : null, art: storyArt(id, r) }); } }));
      read.sort((a, b) => b.t - a.t);
      const done = [];
      ORDER.forEach(id => C.stages[id].tasks.forEach(tk => { const v = (S.taskT || {})[tk.id]; if (S.tasks[tk.id] === "ok" && typeof v === "number" && v >= wk) done.push({ id, tk, t: v }); }));
      done.sort((a, b) => b.t - a.t);
      const nxt = cf ? stations(cf).find(s => s.kind === "task" && !s.done) : null;
      const sc = C.stages[f].selfcheck || [];
      return { f, all: !cf, read, done, next: nxt ? { id: cf, tk: nxt.tk } : null, parent: C.stages[f].parent, ask: sc.length ? sc[dayN() % sc.length] : null };
    });
  }
  function kidCard(id, st) {
    const d = kidData(st), f = d.f, fo = FINGERS.find(x => MAPS.one.L[x] === f);
    const mini = handX({ side: "L", map: MAPS.one.L, chips: false, interactive: false, light: false, degs: false, focusF: fo });
    const item = (pic, b, sub, right) => `<div class="kitem">${pic ? `<img src="${pic}" alt="" loading="lazy" decoding="async">` : ""}<span class="tx"><b>${esc(b)}</b><span>${esc(sub)}</span></span>${right || ""}</div>`;
    const sawBtn = (sid, tk) => weekTask(tk.id, st) && st.tasks[tk.id] !== "ok" && weekDays(tk.id, st).size < 7 ? esc(weekStatus(tk.id, st)) : witnessed(id, tk.id) ? `<span class="kseen">✓ ${esc(u("kSeen"))}</span>`
      : `<button class="small-btn dark ksaw" data-act="kidsaw" data-p="${id}" data-s="${sid}" data-t="${esc(tk.id)}">${esc(kidG(st, "kSaw"))}</button>`;
    const promise = d.read[0] && promiseIds.includes(d.read[0].r.id) ? d.read[0] : null;
    const taskName = tk => tk.id === "human-t2" ? promiseText(st) : t(st.age === "4-8" && tk.a48 || st.age === "9-14" && tk.a914 || tk);
    if (promise && !st.tasks["human-t2"]) d.next = { id: "human", tk: { id: "human-t2" } };
    const waits = [];
    if (d.next && !d.done.some(x => x.tk.id === d.next.tk.id)) waits.push(item("", taskName(d.next.tk), kidG(st, "kNow"), sawBtn(d.next.id, d.next.tk)));
    d.done.slice(0, 4).forEach(x => waits.push(item("", taskName(x.tk), kidG(st, "kDid") + " · " + wday(x.t), sawBtn(x.id, x.tk))));
    const par = d.parent ? t(d.parent) : null, pp = Array.isArray(par) ? par : par ? [par] : [];
    const story = d.read.find(x => x.id === f);
    const talk = promise ? `<h4 class="ksec">${esc(u("kTalk"))}</h4><div class="ktalk family-talk"><b>${esc(t(promise.r.title))}</b><p class="ask">${promiseText(st, true)}</p><small>${L() === "ar" ? "استمع إن أحبّ أن يحكي. يكفي أن تشاركه المحاولة." : "Listen if they want to talk. Trying together is enough."}</small></div>` : pp.length || d.ask ? `<h4 class="ksec">${esc(u("kTalk"))}</h4><div class="ktalk"><p class="kt-h h">${esc(story ? fmt(u("kAbout"), { s: t(story.r.title) }) : fmt(u("kAboutF"), { f: fing(f) }))}</p>
        ${pp[1] || pp[0] ? `<p>${esc(pp[1] || pp[0])}</p>` : ""}${pp[2] ? `<p class="say">${esc(pp[2])}</p>` : ""}
        ${d.ask ? `<p class="ask"><b>${esc(kidG(st, "kAsk"))}</b> ${esc(kidT(st, d.ask.q))}</p>` : ""}</div>` : "";
    return `<section class="kid" style="--c:${G[f].color}">
      <div class="kid-h"><div class="kid-tx"><h3 class="h">${esc(nameOf(id, st))}</h3>
          <p>${d.all ? esc(kidG(st, "kAll")) : `${esc(kidG(st, "kFin"))} <b>${esc(fing(f))}</b>`}</p>
          <button class="linkbtn" type="button" data-act="prof" data-p="${id}">${esc(kidG(st, "kOpen"))}</button></div>
        <div class="kid-hand" aria-hidden="true"><div class="famhand">${mini}</div></div></div>
      <p class="kpct">${asKid(st, () => ORDER.map(k => `<span>${esc(fing(k))} ${jointDots(k)}</span>`).join(""))}</p><p class="kempty">${esc(u("kidProgress"))}</p>
      ${promise ? talk : ""}
      <h4 class="ksec">${esc(kidG(st, "kRead"))}</h4>
      ${d.read.length ? d.read.slice(0, 4).map(x => item(x.art, t(x.r.title), wday(x.t) + (x.ans === null ? "" : " · " + kidG(st, x.ans ? "kAns" : "kNoAns")))).join("") : `<p class="kempty">${esc(kidG(st, "kReadNone"))}</p>`}
      <h4 class="ksec">${esc(u("kWait"))}</h4>
      ${waits.length ? waits.join("") : `<p class="kempty">${esc(u("kNothing"))}</p>`}
      ${promise ? "" : talk}${kObs(id, st, f)}</section>`;
  }
  /* has the behaviour changed? once a month the parent marks three traits of the child's finger «more, the same, less»
     (owner's decision, 1 Dec 2026); kept in the parent's own profile, never shown to the child as a mark */
  const monthKey = () => today().slice(0, 7);
  function kObs(pid, st, f) {
    const degs = asKid(st, () => (C.stages[f] && C.stages[f].degrees || []).slice(0, 3).map((d, i) => ({ i, n: t(d.name) })));
    if (!degs.length) return "";
    const mk = monthKey(), rec = ((S.obs || {})[pid] || {})[mk] || {}, fin = rec.f === f ? rec : { f };
    const done = degs.every(d => fin["d" + d.i]);
    return `<h4 class="ksec">${esc(u("kObsT"))}</h4><div class="kobs"><p class="sub">${esc(kidG(st, "kObsSub"))}</p>
      ${degs.map(d => `<div class="kob"><span>${esc(d.n)}</span><div class="seg3" role="group" aria-label="${esc(d.n)}">${["more", "same", "less"].map(v =>
        `<button class="tog ${fin["d" + d.i] === v ? "on" : ""}" data-act="kobs" data-p="${pid}" data-s="${f}" data-i="${d.i}" data-v="${v}" aria-pressed="${fin["d" + d.i] === v}">${esc(u("kObs_" + v))}</button>`).join("")}</div></div>`).join("")}
      ${done ? `<p class="circle-ok">✓ ${esc(u("kObsDone"))}</p>` : ""}</div>`;
  }
  function kidsBody() {
    const ks = kidList();
    const none = `<section class="kid knone"><h3 class="h">${esc(u("kNone"))}</h3><p>${esc(u("kNoneSub"))}</p>
      ${P.list.length < PMAX ? `<button class="btn block" data-act="profadd">${esc(u("kAdd"))}</button>` : `<p class="kempty">${esc(u("kFull"))}</p>`}</section>`;
    return `<p class="ksub">${esc(u("kidsSub"))}</p>${ks.length ? ks.map(k => kidCard(k.id, k.st)).join("") : none}
      ${ks.length ? kCircleCard() : ""}
      <h3 class="ksec kpact-h">${esc(u("kPactH"))}</h3>${pactCard()}`;
  }
  /* the eight-week family circle, from the children's content, on «مع أولادي» (owner's decision, 1 Dec 2026); the week counts
     from this profile's start, and «we did it» is kept on this device */
  function kCircleCard() {
    const raw = window.AKHLAQ_CONTENT, list = raw && Array.isArray(raw.circle) ? raw.circle.slice().sort((a, b) => (a.week || 0) - (b.week || 0)) : [];
    if (!list.length) return "";
    const days = Math.max(0, Math.floor((Date.parse(today()) - Date.parse(S.start || today())) / 864e5));
    const n = list.length, i = ((Math.floor(days / 7) + circleOff) % n + n) % n, c = list[i], w = c.week || i + 1, steps = t(c.steps) || [];
    return `<section class="sec card circle kcircle"><div class="circle-h"><h2 class="h">${esc(u("circleT"))}</h2></div>
      <p class="sub" style="margin:2px 0 6px">${esc(fmt(U.circleWeek, { w, n }))}</p>
      <h3 class="circle-t">${esc(t(c.title))}</h3>
      <ol class="circle-s">${steps.map(sx => `<li>${esc(sx)}</li>`).join("")}</ol>
      ${S.circles && S.circles["w" + w] ? `<p class="circle-ok">✓ ${esc(u("circleDid"))}</p>` : `<button class="small-btn dark" style="margin-top:10px" data-act="circledone" data-w="${w}">${esc(u("circleDone"))}</button>`}
      <div class="sign-nav" style="margin-top:8px"><button class="small-btn" data-act="circleprev" aria-label="${esc(u("prevW"))}">${L() === "ar" ? "\u2192" : "\u2190"}</button><span dir="ltr">${i + 1} / ${n}</span><button class="small-btn" data-act="circlenext" aria-label="${esc(u("nextW"))}">${L() === "ar" ? "\u2190" : "\u2192"}</button></div></section>`;
  }
  // «رأيته يفعلها»: the parent-mode confirmation (tconfirm) applied to the child's own profile: a task not yet marked is
  // marked and lifts the child's mix as a confirmed task does; one the child marked already only gains the witness.
  // The witness reaches the child as a line of «رأيت خيرًا» (the family's saw-good messages), in the child's language.
  function kidSaw(pid, sid, tid) {
    if (!P.list.includes(pid) || pid === P.active || !isStage(sid) || !ID_RE.test(tid || "")) return;
    const kst = loadOf(pid); if (kst.edition === "adult") return;
    let line = "", ok = false;
    asKid(kst, () => {
      const tk = C.stages[sid].tasks.find(x => String(x.id) === tid); if (!tk) return;
      if (weekTask(tid) && weekDays(tid).size < 7 && S.tasks[tid] !== "ok") return;
      ok = true; line = txt(t(tk), 120);
      if (S.tasks[tk.id] !== "ok") {
        S.tasks[tk.id] = "ok"; (S.taskT = S.taskT || {})[tk.id] = Date.now(); ev({ k: "task", s: sid });
        scoreTask(sid, tk.id).forEach(m => log(Object.assign({ why: u("taskWord") }, m)));
      }
    });
    if (!ok) return;
    MEM[pid] = kst; try { localStorage.setItem(keyOf(pid), profileRaw(pid,kst)); } catch (e) { storeFail(e); }
    if (!witnessed(pid, tid)) { F.seen.push({ id: Date.now().toString(36), from: P.active, to: pid, t: Date.now(), tk: tid, tx: line }); F.seen = F.seen.slice(-300); saveFamily(); }
    syncSoon(); FX("done"); render(true); toast(kidG(kst, "kSawOk"));
  }
  function wirdSave(f, d) {
    d = DAY_RE.test(d || "") ? d : today();
    const el = document.getElementById("wirdTx"), m = isStage(f) && wirdRevQ(f, d); if (!el || !m) return;
    const ans = noteTx(el.value); if (!ans) { el.focus(); return; }
    const tx = noteTx(t(m.q) + "\n\n" + ans), id = wirdNoteId(f, d), now = Date.now(), e = twList("notes").find(x => x.id === id);
    WDRAFT = null; el.removeAttribute("data-draft"); el.defaultValue = el.value; // saved: no longer a draft
    if (e) { if (e.tx !== tx) { e.tx = tx; e.u = now; } } else S.notes = twList("notes").concat([{ id, t: now, d: today(), tx }]).slice(-NOTE_MAX);
    save(); FX("ok"); render(true); toast(u("wirdSaved"));
  }
  function wirdAnswer(f, qid, i) {
    const q = isStage(f) && C.stages[f].quiz.find(x => String(x.id) === qid); if (!q || S.answered[q.id] !== undefined) return;
    const ok = i === q.correct; WQ[q.id] = i; FX(ok ? "ok" : "no");
    S.answered[q.id] = ok; (S.ansT = S.ansT || {})[q.id] = Date.now(); ev({ k: "q", s: f, ok });
    const mv = scoreQuiz(f, ok, q.id); mv.forEach(m => log(Object.assign({ why: u("quizWord") }, m))); save(); render(true); if (ok) climb(mv);
  }
  function agesHtml(a) { const l = agesLabel(a); return /\d/.test(l) ? `<bdi dir="ltr">${esc(l)}</bdi>` : `<bdi>${esc(l)}</bdi>`; }
  function agesLabel(a) { return a === "all" || !a ? u("agesAll") : a; }
  function vStage(id) {
    const st = C.stages[id]; if (!st) return vMissing();
    // children's and teens' edition (direction 1): the page opens on the finger's path; everything it held before follows it
    const kp = !ADU() && fingerOf(id);
    let h = `<div class="stage-top${kp ? " kpath" : ""}"><div class="st-back"><a class="back" href="${HANDH()}">${BK()} ${esc(u("meTab"))}</a></div>
      <div class="stage-hero">${hand({ chips: false, focus: id, interactive: false })}</div>
      <div class="stage-title">${helpBtn("route")}${stageHead(id)}${doors(id, "learn")}
        ${kp ? "" : stepStrip(id)}</div></div>
      <div class="wrap">
      ${id === "human" ? muslimHadith() : ""}
      ${kp ? stepStrip(id) : ""}
      <section class="sec" id="sec-learn"><h2 class="h">${esc(u("secLearn"))}</h2><p class="sub">${esc(u("degNote"))}</p>${degList(id, -1)}
        ${st.climb.length ? `<h3 class="h tr-h">${esc(u("climb"))}</h3><ul class="list">${st.climb.map(c => `<li><span class="bullet" style="background:var(--viridian)"></span><span class="grow">${esc(t(c))}</span></li>`).join("")}</ul>` : ""}</section>`;
    if (st.parent && (S.parent || !ADU())) h = h.replace(/<\/section>$/, parentBlock(id, S.parent) + "</section>"); // a closed fold for parents at the end of «learn» (owner's decision, 1 Dec 2026)
    // the reading kinds as cards (owner notes, 23 Nov 2026): each kind named, explained in one line and drawn differently,
    // the role models right after the traits, and every quiz tied to the story it asks about
    const href = r => `#/read/${id}/${encodeURIComponent(r.id)}`;
    const mins = r => r.minutes ? `<span class="rc-min">${IC.clock}<bdi>${r.minutes}</bdi> ${esc(u("minutes"))}</span>` : "";
    const doneB = on => on ? `<span class="rc-done" aria-label="${esc(u("read"))}">✓</span>` : "";
    const card = r => `<a class="rcard" lang="${L()}" dir="${L() === "ar" ? "rtl" : "ltr"}" href="${href(r)}"><span class="rc-art" aria-hidden="true">${STORY_ART.has(r.id) ? `<img class="scene-thumb" src="${esc(storyArt(id,r))}" alt="" loading="lazy" decoding="async">` : symImg(id, "rc-sym")}</span>
        <b class="rc-t">${esc(t(r.title))}</b>${shelfNote(r)}<span class="rc-m">${r.world ? `<span class="rtag w">${esc(u(r.world === "wisdom" ? "tagWisdom" : "tagWorld"))}</span>` : ""}${mins(r)}${ADU() ? "" : `<span>${agesHtml(storyLabel(r.ages))}</span>`}</span>${doneB(S.read[r.id])}</a>`;
    const groupCard = (r, i, list) => {
      const shared = r.ages === "all";
      if (i && (list[i - 1].ages === "all") === shared) return card(r);
      const label = shared ? (L() === "ar" ? "قراءات مشتركة بين الصغار والمراهقين" : "Shared by children and teens")
        : ADU() ? (L() === "ar" ? "قراءات البالغين" : "Adult reads")
        : (L() === "ar" ? "قراءات الفئة" : "Reads for ages") + " " + agesHtml(storyLabel(r.ages));
      return `<h4 class="reading-band" data-shelf="${shared ? 'shared' : 'own'}">${label}</h4>${card(r)}`;
    };
    const roleCard = (r, k) => `<a class="rolecard" href="${href(r)}"><span class="rtag ${k}">${esc(u(k === "s" ? "tagSummit" : "tagComp"))}</span>
        <b>${esc(t(r.title))}</b><span class="rc-m">${mins(r)}${ADU() ? "" : `<span>${agesHtml(storyLabel(r.ages))}</span>`}</span><span class="rc-go" aria-hidden="true">${IC.chev}</span>${doneB(S.read[r.id])}</a>`;
    const kind = (k, ic, title, sub) => `<div class="kind ${k}"><span class="kic" aria-hidden="true">${ic}</span><div><h3 class="h">${esc(u(title))}</h3><p>${esc(u(sub))}</p></div></div>`;
    const summ = st.readings.filter(r => r.summit === true), comp = st.readings.filter(r => r.companions === true && r.summit !== true);
    const norm = st.readings.filter(r => r.summit !== true && r.companions !== true);
    if (summ.length || comp.length) h += `<section class="sec summit-sec" id="sec-roles"><h2 class="h">${esc(u("rolesH"))}</h2><p class="sub">${esc(u("summitSecSub"))}</p>
      <div class="roles">${summ.map(r => roleCard(r, "s")).join("")}${byAge(comp).map(r => roleCard(r, "c")).join("")}</div></section>`;
    const bks = shelfFor(id), chs = choicesFor(id);
    h += `<section class="sec" id="sec-read"><h2 class="h">${esc(u("secRead"))}</h2><p class="sub">${esc(u("readKinds"))}</p>
      ${bks.length ? `${kind("k-book", IC.book, "kBooks", "kBooksD")}<div class="shelf row">${bks.map(b => bookCover(b)).join("")}</div><a class="linkbtn more" href="#/library">${esc(fmt(U.allBooks, { n: BOOKS().length }))} ${BK() === "→" ? "←" : "→"}</a>` : ""}
      ${norm.length ? `${kind("k-short", IC.story, "kShort", "kShortD")}<div class="rgrid" style="--c:${G[id].color}">${byAge(norm).map(groupCard).join("")}</div>` : ""}
      ${chs.length ? `<div id="sec-choices">${kind("k-choice", IC.fork, "kChoice", "kChoiceD")}<div class="chgrid">${chs.map(chRow).join("")}</div></div>` : ""}</section>`;
    const qby = st.readings.map(r => ({ r, qs: st.quiz.filter(q => q.readingId === r.id) })).filter(x => x.qs.length);
    h += `
      <section class="sec" id="sec-quiz"><h2 class="h">${esc(u("stepQuiz"))}</h2>
        ${st.quiz.length ? `<p class="sub">${esc(u("quizWhy"))}</p><div class="qlist">${qby.map(({ r, qs }) => { const n = qs.filter(q => S.answered[q.id] !== undefined).length;
          return `<a class="qcard${n === qs.length ? " done" : ""}" href="#/quiz/${id}/${encodeURIComponent(r.id)}"><span class="qic" aria-hidden="true">${n === qs.length ? "✓" : "?"}</span>
            <span class="tx"><b><span class="vh">${esc(u("quizOn"))} </span>${esc(t(r.title))}</b><span class="m">${esc(qN(qs.length))}${n && n < qs.length ? ` · ${esc(fmt(u("qDone"), { a: n, b: qs.length }))}` : ""}</span></span><span class="rc-go" aria-hidden="true">${IC.chev}</span></a>`; }).join("")}</div>
          <a class="btn block ghost qall" href="#/quiz/${id}">${esc(u("quizAll"))} · ${esc(qN(teenQuiz(id, st.quiz).length))}</a>` : `<p class="sub">${esc(u("noQuiz"))}</p>`}</section>
      <div class="doors end">${door(id, "work", "learn", true)}</div>`;
    if (id === "sabiq") h += vVirtues();
    const ix = ORDER.indexOf(id), pv = ORDER[ix - 1], nx = ORDER[ix + 1];
    h += `<nav class="snav">${pv ? `<a href="#/stage/${pv}"><span class="m">${esc(u("lower"))}</span><b>${esc(nm(pv))}</b></a>` : "<span></span>"}
      ${nx ? `<a href="#/stage/${nx}" class="up"><span class="m">${esc(u("higher"))}</span><b>${esc(nm(nx))}</b></a>` : `<a href="#/" class="up" data-act="summitgo"><span class="m">${esc(u("higher"))}</span><b>${esc(u("summitT"))}</b></a>`}</nav>`;
    return h + `</div>`;
  }
  function stageHead(id) {
    return `${symImg(id, "st-sym")}<div class="finger">${esc(fing(id))}</div>
        <h1 class="h" style="color:${darker(id)}">${esc(nm(id))}</h1>
        <p style="margin:4px 0 0">${esc(t(C.stages[id].short))}</p>
        <div class="meta jline">${jointDots(id)} ${esc(jointText(id))}</div>`;
  }
  // the work door: the same head and the same two doors, then the stage's tasks in order
  function vWork(id) {
    if (!C.stages[id]) return vMissing();
    return `<div class="stage-top work-top"><div class="st-back"><a class="back" href="#/tasks">${BK()} ${esc(u("tasksTab"))}</a></div>
      <div class="stage-title">${stageHead(id)}${doors(id, "work")}</div></div>
      <div class="wrap">${stageWork(id)}</div>`;
  }
  function darker(id) { return { zombie: "#5f5f5a", pig: "#a34a22", monkey: "#82590a", human: "#17687a", sabiq: "#82590a" }[id]; }
  function vVirtues() {
    const fingers = ["little", "ring", "middle", "index", "thumb"];
    return `<section class="sec"><h2 class="h">${esc(u("rightHand"))}</h2><p class="sub">${esc(u("rightHandSub"))}</p>
      <div class="vhand"><img src="assets/right-hand-virtues.webp" alt="" loading="lazy" decoding="async"><ul class="list">${C.virtues.map((v, i) => `<li><span class="grow">
        ${C.virtues.length <= 5 ? `<span class="meta" style="color:var(--muted);font-size:12.5px">${esc(t(FINGER[fingers[i]]))}</span>` : ""}
        <a href="#/virtue/${encodeURIComponent(v.id)}" style="display:block;font-weight:600">${esc(t(v.name))}${v.reading ? " ←".replace("←", L() === "ar" ? "←" : "→") : ""}</a><span style="font-size:13.5px">${esc(t(v.desc))}</span>
        ${v.ref ? `<span class="meta" style="display:flex;gap:6px;flex-wrap:wrap;font-size:12px;color:var(--muted);margin-top:2px"><bdi>${esc(refFmt(v.ref))}</bdi></span>` : ""}
      </span></li>`).join("")}</ul></div></section>`;
  }
  function taskRow(id, tk) {
    const st = S.tasks[tk.id];
    let right;
    if (st === "ok") right = "";
    else if (st === "done") right = S.parent ? `<button class="small-btn dark" data-act="tconfirm" data-s="${id}" data-t="${esc(tk.id)}">${esc(u("confirm"))}</button>
        <button class="small-btn" data-act="treject" data-t="${esc(tk.id)}">${esc(u("notYet"))}</button>` : "";
    else if (weekTask(tk.id)) right = `<a class="small-btn" href="#/task/${id}/${tk.id}">${weekStatus(tk.id)}</a>`;
    else right = `<button class="small-btn" data-act="tdid" data-s="${id}" data-t="${esc(tk.id)}">${esc(u("did"))}</button>`;
    const label = st === "ok" ? `<span class="status ok">✓ ${esc(u("confirmed"))}</span>` : st === "done" ? `<span class="status wait">${esc(u("waiting"))}</span>` : "";
    return `<div class="task"><span class="bullet" style="background:${G[id].color};margin-top:0"></span><span class="grow">${esc(t(tk))}${label}</span>${right}</div>`;
  }
  function nextReading(id, after) {
    const rs = storyOrder(id).filter(r => r.summit !== true && r.companions !== true);
    const from = after ? rs.findIndex(r => String(r.id) === String(after)) + 1 : 0;
    return rs.slice(from).find(r => !S.read[r.id]) || rs.find(r => !S.read[r.id]) || null;
  }
  function findReading(id, rid) { const st = C.stages[id]; return st && st.readings.find(r => String(r.id) === rid); }
  function isHadith(q) { return /hadith|حديث/i.test(String(q.checked || "") + " " + String(q.ref || "")) && !/tanzil/i.test(String(q.checked || "")); }
  /* a reference as the reader sees it, «(العلق: 4)»: a Quran reference written «سورة س:آ» shows the surah and the verse;
     every other reference shows as written. The checking record stays internal (content/REVIEW.md). */
  function refFmt(r) {
    const m = String(r || "").trim().match(/^([؀-ۿ][؀-ۿ ]*?)\s+\d{1,3}:(\d{1,3}(?:\s*[–-]\s*\d{1,3})?)$/);
    if (L() === "en") { const e = refEn(r); if (e) return e; }
    return m ? `(${m[1]}: ${m[2].replace(/\s+/g, "")})` : String(r || "");
  }
  // English form of a source line (24 Nov 2026 mobile review): the English edition showed «صحيح البخاري 6407» and «(فاطر: 32)».
  // Returns "" when any Arabic would remain, so the caller keeps the original.
  const REF_EN = [
    [/[؀-ۿ][؀-ۿ ]*?\s+(\d{1,3}:\d{1,3}(?:\s*[–-]\s*\d{1,3})?)/g, (_, v) => "Quran " + v.replace(/\s+/g, "")],
    [/\(ترقيم sunnah\.com: الكتاب (\d+)، الحديث (\d+)\)/g, "(sunnah.com: book $1, hadith $2)"], [/\(الكتاب (\d+)، الحديث (\d+)\)/g, "(book $1, hadith $2)"],
    ["وحديث «أحب الأعمال إلى الله تعالى أدومها وإن قل»: ", "the hadith «the deeds most loved by Allah are the most constant, even if small»: "],
    ["وحديث الجلوس عند الغضب: ", "the hadith on sitting down when angry: "], ["وسؤال الصحابة في البخاري ", "the Companions' question in al-Bukhari "],
    ["والقصة في ", "the story in "], ["ونحوه في البخاري ", "similar in al-Bukhari "], ["كتاب الأشربة ", "Book of Drinks "],
    ["إحياء علوم الدين، كتاب كسر الشهوتين", "al-Ghazali, Ihya' 'Ulum al-Din, Book of Breaking the Two Desires"],
    ["وصحيح البخاري", "and Sahih al-Bukhari"], ["وصحيح مسلم", "and Sahih Muslim"], ["صحيح البخاري", "Sahih al-Bukhari"], ["صحيح مسلم", "Sahih Muslim"], ["سنن الترمذي", "Jami' al-Tirmidhi"], ["جامع الترمذي", "Jami' al-Tirmidhi"], ["سنن أبي داود", "Sunan Abi Dawud"],
    ["عائشة رضي الله عنها", "Aisha, may Allah be pleased with her"], ["أبي هريرة رضي الله عنه", "Abu Hurayra, may Allah be pleased with him"], ["علي عليه السلام", "Ali, peace be upon him"],
    ["أنس بن مالك", "Anas ibn Malik"], ["حنظلة الأسيدي", "Hanzala al-Usaydi"], ["سهل بن سعد", "Sahl ibn Sa'd"], ["النعمان بن بشير", "al-Nu'man ibn Bashir"], ["جابر بن عبد الله", "Jabir ibn Abd Allah"],
    ["عقبة بن الحارث", "Uqba ibn al-Harith"], ["عمر بن الخطاب", "Umar ibn al-Khattab"], ["عمار بن ياسر", "Ammar ibn Yasir"], ["كعب بن مالك", "Ka'b ibn Malik"], ["عثمان بن عفان", "Uthman ibn Affan"],
    ["أبي جحيفة", "Abu Juhayfa"], ["ابن عباس", "Ibn Abbas"], ["ابن عمر", "Ibn Umar"], ["أبي هريرة", "Abu Hurayra"], ["عائشة", "Aisha"], ["أنس", "Anas"],
    [/ و(\d)/g, " and $1"], ["، عن ", ", from "], [" عن ", " from "], ["؛ ", "; "], ["، ", ", "]
  ];
  function refEn(r) {
    let s = String(r || "").trim(); if (!s) return "";
    for (const [a, b] of REF_EN) s = typeof a === "string" ? s.split(a).join(b) : s.replace(a, b);
    if (/^Quran \d/.test(s) && !/[;,]/.test(s)) s = "(" + s + ")";
    return /[؀-ۿ]/.test(s.replace(/«[^»]*»/g, "")) ? "" : s;
  }
  function vSources() {
    let nQ = 0, nH = 0;
    const item = (q, title, href, src) => {
      const had = isHadith(q); had ? nH++ : nQ++;
      return `<li class="src"><div class="src-q ${had ? "had" : "quran"}" lang="ar" dir="rtl">${esc(q.ar || "")}</div>
        ${L() === "en" && q.en ? `<p class="src-en">${esc(q.en)}</p>` : ""}
        <div class="src-meta"><bdi class="src-ref">${esc(refFmt(q.ref))}</bdi></div>
        ${src ? `<p class="src-note">${esc(src)}</p>` : ""}
        <a class="src-link" href="${href}">${esc(title)} ${L() === "ar" ? "←" : "→"}</a></li>`;
    };
    let body = ORDER.map(id => {
      const rs = C.stages[id].readings.filter(r => r.quote && (r.quote.ar || r.quote.ref));
      if (!rs.length) return "";
      return `<section class="sec"><h2 class="h" style="color:${darker(id)}">${esc(fing(id))} · ${esc(nm(id))}</h2><ul class="srcs">${rs.map(r => item(r.quote, t(r.title), `#/read/${id}/${encodeURIComponent(r.id)}`, r.source ? t(r.source) : "")).join("")}</ul></section>`;
    }).join("");
    const vs = C.virtues.filter(v => v.ref);
    if (vs.length) body += `<section class="sec"><h2 class="h" style="color:#a8770f">${esc(u("rightT"))}</h2><ul class="srcs">${vs.map(v => {
      nQ++;
      return `<li class="src"><div class="src-meta"><b>${esc(t(v.name))}</b> · <bdi class="src-ref">${esc(refFmt(v.ref))}</bdi></div>
        ${v.reading ? `<a class="src-link" href="#/virtue/${encodeURIComponent(v.id)}">${esc(u("readVirtue"))} ${L() === "ar" ? "←" : "→"}</a>` : ""}</li>`; }).join("")}</ul></section>`;
    return `<div class="wrap"><h1 class="h" style="font-size:30px;margin:6px 0 2px">${esc(u("srcT"))}</h1>
      <p class="sub">${esc(u("srcSub"))}</p>
      <div class="src-sum"><span><b>${nQ}</b> ${esc(u("srcQuran"))}</span><span><b>${nH}</b> ${esc(u("srcHadith"))}</span></div>
      ${body}</div>`;
  }
  function askQ(id, r) { const q = C.stages[id].quiz.find(x => x.readingId === r.id); return q ? q.q : null; }
  let aloudOn = false, aloudIx = 0, speaking = false, aloudAuto = null;
  let bkPlay = false, bkSeq = 0, bkTimer = null; // the storybook's read-aloud (bookSpeak)
  /* Recorded narration (owner's feedback, 27 Nov 2026: the browser's synthetic voice is not acceptable; it is not used anywhere).
     One set of recordings serves the storybook and the other readers: assets/audio/<lang>/<id>/<n>.mp3 for page or paragraph n
     (from 1), and beside it <n>.json, the word timings [{"t": seconds from the start, "w": the word's index on the page}].
     STORY_AUDIO lists "<lang>/<id>" for every narration that is ready; a listen button shows only for those. NARRATED holds the
     recorded ones (27 Nov 2026: the 21 storybook stories, every page in both languages, Gemini TTS, voices Vindemiatrix for
     Arabic and Achernar for English; then 27 readings of the children's edition, one take each, cut at the paragraphs).
     A test may set window.TZ_STORY_AUDIO before load to replace the list.
     The .mp3 files stay out of the service worker's install list. */
  const NARRATED = ["zombie-r1", "zombie-r6", "zombie-r10", "zombie-r13", "pig-r1", "pig-r3", "pig-r6", "pig-r10", "pig-r13", "monkey-r1", "monkey-r6", "monkey-r10", "monkey-r13", "human-r1", "human-r6", "human-r10", "human-r13", "sabiq-r1", "sabiq-r6", "sabiq-r10", "sabiq-r13",
    "zombie-r8", "zombie-r9", "zombie-r11", "zombie-r12", "zombie-r14", "zombie-r15", "zombie-r16", "zombie-r17", "pig-r8", "pig-r9", "pig-r11", "pig-r12", "pig-r14", "pig-r15", "pig-r16", "pig-r17", "monkey-r7", "monkey-r9", "monkey-r11", "monkey-r12", "monkey-r14", "monkey-r15", "monkey-r16", "human-r8", "human-r9", "human-r11", "human-r12",
    "human-r14", "human-r15", "human-r16", "human-r17", "human-r18", "sabiq-r9", "sabiq-r11", "sabiq-r12", "sabiq-r14", "sabiq-r15", "sabiq-r16"].flatMap(id => ["ar/" + id, "en/" + id]);
  // the adult edition's readings (28 Nov 2026, a mature narrator), recorded in both languages; NARRATED_F those of them whose
  // Arabic has a woman's wording, recorded again in it as ar/<id>.f
  const NARRATED_ADULT = ["az-r1", "az-r2", "az-r3", "az-r4", "az-r5", "az-r6", "az-r7", "az-r8", "az-r9", "az-r10", "az-r11", "ap-r1", "ap-r2", "ap-r3", "ap-r4", "ap-r5", "ap-r6", "ap-r7", "ap-r8", "ap-r9", "ap-r10", "ap-r11", "ap-r12", "am-r1", "am-r2", "am-r3", "am-r4", "am-r5", "am-r6", "am-r7", "am-r8", "am-r9", "am-r10", "am-r11", "ah-r1", "ah-r2", "ah-r3", "ah-r4", "ah-r5", "ah-r6", "ah-r7", "ah-r8", "ah-r9", "ah-r10", "ah-r12", "as-r1", "as-r2", "as-r3", "as-r4", "as-r5", "as-r6", "as-r7", "as-r8", "as-r9", "as-r10", "as-r11"];
  const NARRATED_F = ["az-r3", "az-r5", "az-r9", "az-r10", "az-r11", "ap-r2", "ap-r4", "ap-r5", "ap-r7", "ap-r8", "ap-r9", "ap-r10", "ap-r11", "ap-r12", "am-r1", "am-r2", "am-r3", "am-r4", "am-r5", "am-r6", "am-r7", "am-r9", "am-r10", "am-r11", "ah-r1", "ah-r3", "ah-r4", "ah-r5", "ah-r6", "ah-r7", "ah-r9", "ah-r10", "ah-r12", "as-r1", "as-r2", "as-r3", "as-r5", "as-r6", "as-r7", "as-r8", "as-r9", "as-r10", "as-r11"];
  // 1 Dec 2026: the rest of the children's readings and the library chapters "<book id>-c<n>", in the children's voices, listed
  // per language as each is ready ("ar/<id>", "en/<id>"), with "ar/<id>.f" for a girl's or woman's Arabic wording
  const NARRATED_MORE = ["ar/zombie-r2", "ar/zombie-r4", "ar/zombie-r4.f", "ar/zombie-r5", "ar/zombie-r5.f", "ar/zombie-r7", "ar/zombie-r7.f", "en/zombie-r7", "ar/pig-r2", "ar/pig-r2.f", "en/pig-r2", "ar/pig-r4", "ar/pig-r4.f", "en/pig-r4", "ar/pig-r5", "ar/pig-r5.f", "en/pig-r5", "ar/pig-r7", "ar/pig-r7.f", "en/pig-r7", "ar/monkey-r2", "ar/monkey-r2.f", "en/monkey-r2", "ar/monkey-r3", "ar/monkey-r3.f", "en/monkey-r3", "ar/monkey-r4", "ar/monkey-r4.f", "en/monkey-r4", "ar/monkey-r5", "ar/monkey-r5.f", "en/monkey-r5", "ar/monkey-r8", "ar/monkey-r8.f", "en/monkey-r8", "ar/human-r2", "en/human-r2", "ar/human-r3", "ar/human-r3.f", "en/human-r3", "ar/human-r4", "ar/human-r4.f", "en/human-r4", "ar/human-r5", "ar/human-r5.f", "en/human-r5", "en/human-r7", "ar/sabiq-r2", "ar/sabiq-r2.f", "en/sabiq-r2", "ar/sabiq-r3", "ar/sabiq-r3.f", "en/sabiq-r3", "ar/sabiq-r4", "ar/sabiq-r4.f", "en/sabiq-r4", "ar/sabiq-r5", "ar/sabiq-r5.f", "en/sabiq-r5", "ar/sabiq-r7", "ar/sabiq-r7.f", "en/sabiq-r7", "ar/sabiq-r8", "en/sabiq-r8", "ar/book-zombie-c1", "en/book-zombie-c1", "ar/book-zombie-c2", "en/book-zombie-c2", "ar/book-zombie-c3", "en/book-zombie-c3", "ar/book-zombie-c4", "en/book-zombie-c4", "ar/book-zombie-c5", "en/book-zombie-c5", "ar/book-pig-c1", "en/book-pig-c1", "ar/book-pig-c2", "en/book-pig-c2", "ar/book-pig-c3", "en/book-pig-c3", "ar/book-pig-c4", "en/book-pig-c4", "ar/book-pig-c5", "en/book-pig-c5", "ar/book-monkey-c1", "en/book-monkey-c1", "ar/book-monkey-c2", "en/book-monkey-c2", "ar/book-monkey-c3", "en/book-monkey-c3", "ar/book-monkey-c4", "en/book-monkey-c4", "ar/book-monkey-c5", "en/book-monkey-c5", "ar/book-human-c1", "en/book-human-c1", "ar/book-human-c2", "en/book-human-c2", "ar/book-human-c3", "en/book-human-c3", "ar/book-human-c4", "en/book-human-c4", "ar/book-human-c5", "en/book-human-c5", "ar/book-sabiq-c1", "en/book-sabiq-c1", "ar/book-sabiq-c2", "en/book-sabiq-c2", "ar/book-sabiq-c3", "en/book-sabiq-c3", "ar/book-sabiq-c4", "en/book-sabiq-c4", "ar/book-sabiq-c5", "en/book-sabiq-c5", "ar/book-zombie-kids-c1", "en/book-zombie-kids-c1", "en/book-zombie-kids-c2", "en/book-zombie-kids-c3", "en/book-zombie-kids-c4", "ar/book-zombie-kids-c5", "en/book-zombie-kids-c5", "ar/book-pig-kids-c1", "en/book-pig-kids-c1", "ar/book-pig-kids-c2", "ar/book-pig-kids-c3", "en/book-pig-kids-c3", "ar/book-pig-kids-c4", "en/book-pig-kids-c4", "ar/book-pig-kids-c5", "en/book-pig-kids-c5", "ar/book-monkey-kids-c1", "en/book-monkey-kids-c1", "ar/book-monkey-kids-c2", "en/book-monkey-kids-c2", "ar/book-monkey-kids-c3", "en/book-monkey-kids-c3", "en/book-monkey-kids-c4", "ar/book-monkey-kids-c5", "en/book-monkey-kids-c5", "en/book-human-kids-c4", "en/book-human-kids-c5", "en/book-sabiq-kids-c1", "ar/book-sabiq-kids-c2", "en/book-sabiq-kids-c2", "ar/book-sabiq-kids-c3", "en/book-sabiq-kids-c3", "ar/book-sabiq-kids-c4", "en/book-sabiq-kids-c4", "ar/book-sabiq-kids-c5", "en/book-sabiq-kids-c5", "ar/book-zombie-adult-c1", "en/book-zombie-adult-c1", "ar/book-zombie-adult-c2", "en/book-zombie-adult-c2", "ar/book-zombie-adult-c3", "en/book-zombie-adult-c3", "ar/book-zombie-adult-c4", "en/book-zombie-adult-c4", "ar/book-zombie-adult-c5", "en/book-zombie-adult-c5", "ar/book-pig-adult-c1", "en/book-pig-adult-c1", "ar/book-pig-adult-c2", "en/book-pig-adult-c2", "ar/book-pig-adult-c3", "en/book-pig-adult-c3", "ar/book-pig-adult-c4", "en/book-pig-adult-c4", "ar/book-pig-adult-c5", "en/book-pig-adult-c5", "ar/book-monkey-adult-c1", "en/book-monkey-adult-c1", "ar/book-monkey-adult-c2", "en/book-monkey-adult-c2", "ar/book-monkey-adult-c3", "ar/book-monkey-adult-c4", "ar/book-monkey-adult-c5", "ar/book-human-adult-c1", "en/book-human-adult-c1", "ar/book-human-adult-c2", "en/book-human-adult-c2", "ar/book-human-adult-c3", "en/book-human-adult-c3", "ar/book-human-adult-c4", "en/book-human-adult-c4", "ar/book-human-adult-c5", "en/book-human-adult-c5", "ar/book-sabiq-adult-c1", "ar/book-sabiq-adult-c2", "en/book-sabiq-adult-c2", "ar/book-sabiq-adult-c3", "en/book-sabiq-adult-c3", "ar/book-sabiq-adult-c4", "en/book-sabiq-adult-c4", "ar/book-sabiq-adult-c5", "ar/book-zombie-2-c1", "ar/book-zombie-2-c2", "en/book-zombie-2-c2", "ar/book-zombie-2-c3", "en/book-zombie-2-c3", "ar/book-zombie-2-c4", "en/book-zombie-2-c4", "ar/book-zombie-2-c5", "en/book-zombie-2-c5", "ar/book-pig-2-c1", "ar/book-pig-2-c2", "ar/book-pig-2-c3", "ar/book-pig-2-c4", "ar/book-pig-2-c5", "ar/book-monkey-2-c1", "ar/book-monkey-2-c2", "ar/book-monkey-2-c3", "ar/book-monkey-2-c4", "ar/book-monkey-2-c5", "ar/book-human-2-c1", "ar/book-human-2-c2", "ar/book-human-2-c3", "ar/book-human-2-c4", "ar/book-human-2-c5", "ar/book-sabiq-2-c1", "en/book-sabiq-2-c1", "ar/book-sabiq-2-c2", "en/book-sabiq-2-c2", "ar/book-sabiq-2-c3", "en/book-sabiq-2-c3", "ar/book-sabiq-2-c4", "en/book-sabiq-2-c4", "ar/book-sabiq-2-c5", "en/book-sabiq-2-c5", "en/book-monkey-adult-c3", "en/book-monkey-adult-c4", "en/book-monkey-adult-c5", "en/book-pig-2-c1", "en/book-pig-2-c2", "en/book-pig-2-c3", "en/book-pig-2-c4", "en/book-pig-2-c5", "en/book-monkey-2-c1", "en/book-monkey-2-c2", "en/book-monkey-2-c3", "en/book-monkey-2-c4", "en/book-monkey-2-c5", "en/book-human-2-c1", "en/book-human-2-c2", "en/book-human-2-c3", "en/book-human-2-c4", "en/book-human-2-c5", "en/book-human-kids-c1", "en/book-human-kids-c2", "en/book-human-kids-c3", "en/book-pig-kids-c2", "en/book-sabiq-adult-c1", "en/book-sabiq-adult-c5", "en/book-zombie-2-c1", "en/zombie-r2", "en/zombie-r3", "en/zombie-r4", "en/zombie-r5", "ar/book-human-kids-c1", "ar/book-human-kids-c3", "ar/book-zombie-kids-c2", "ar/zombie-r3", "ar/zombie-r3.f", "ar/book-human-kids-c2", "ar/book-human-kids-c4", "ar/book-human-kids-c5", "ar/book-monkey-kids-c4", "ar/book-sabiq-kids-c1", "ar/book-zombie-kids-c3", "ar/book-zombie-kids-c4", "ar/human-r7", "ar/human-r7.f"];
  const RECORDED = NARRATED.concat(NARRATED_ADULT.flatMap(id => ["ar/" + id, "en/" + id]), NARRATED_F.map(id => "ar/" + id + ".f"), NARRATED_MORE);
  const STORY_AUDIO = new Set((Array.isArray(window.TZ_STORY_AUDIO) ? window.TZ_STORY_AUDIO : RECORDED).filter(x => typeof x === "string" && /^(ar|en)\/[\w.:-]{1,90}$/.test(x)));
  // a reading whose Arabic has its own wording for a woman (body.ar_f) has a second recording, "ar/<id>.f", for her;
  // without it she gets no button, since the timings are for the other wording's words
  const femDiff = id => Object.values(C.stages).some(st => (st.readings || []).some(r => r.id === id && r.body && Array.isArray(r.body.ar_f) && Array.isArray(r.body.ar) && r.body.ar_f.some((p, i) => p !== r.body.ar[i])));
  const audioKey = id => L() + "/" + id + (L() === "ar" && GEN() === "f" && femDiff(id) ? ".f" : "");
  // Keep original tracks on disk until the revised narration and timing have been checked.
  const pendingNarration = new Set([
    "ar/ah-r10",
    "ar/ah-r10.f",
    "ar/ah-r12",
    "ar/ah-r12.f",
    "ar/ah-r2",
    "ar/am-r10",
    "ar/am-r10.f",
    "ar/am-r11",
    "ar/am-r2",
    "ar/am-r2.f",
    "ar/am-r3",
    "ar/am-r3.f",
    "ar/am-r5",
    "ar/am-r5.f",
    "ar/ap-r10",
    "ar/ap-r10.f",
    "ar/ap-r11",
    "ar/ap-r11.f",
    "ar/ap-r12",
    "ar/ap-r12.f",
    "ar/ap-r2",
    "ar/ap-r2.f",
    "ar/as-r11",
    "ar/as-r11.f",
    "ar/as-r5",
    "ar/as-r6",
    "ar/as-r6.f",
    "ar/as-r9",
    "ar/as-r9.f",
    "ar/az-r9",
    "ar/az-r9.f",
    "ar/book-human-2-c2",
    "ar/book-human-2-c3",
    "ar/book-human-2-c4",
    "ar/book-human-c3",
    "ar/book-human-c4",
    "ar/book-monkey-2-c2",
    "ar/book-monkey-2-c3",
    "ar/book-monkey-2-c5",
    "ar/book-monkey-c3",
    "ar/book-pig-2-c5",
    "ar/book-sabiq-2-c1",
    "ar/book-sabiq-2-c3",
    "ar/book-sabiq-2-c4",
    "ar/book-sabiq-c2",
    "ar/book-zombie-2-c3",
    "ar/book-zombie-2-c4",
    "ar/book-zombie-c4",
    "ar/human-r11",
    "ar/human-r16",
    "ar/human-r17",
    "ar/monkey-r11",
    "ar/pig-r11",
    "ar/pig-r16",
    "ar/sabiq-r1",
    "ar/sabiq-r13",
    "ar/sabiq-r14",
    "ar/sabiq-r4",
    "ar/sabiq-r4.f",
    "ar/zombie-r4",
    "ar/zombie-r4.f",
    "en/ah-r10",
    "en/ah-r12",
    "en/ah-r5",
    "en/am-r10",
    "en/am-r2",
    "en/am-r3",
    "en/am-r5",
    "en/ap-r10",
    "en/ap-r11",
    "en/ap-r12",
    "en/ap-r2",
    "en/as-r10",
    "en/as-r11",
    "en/as-r7",
    "en/az-r1",
    "en/az-r11",
    "en/az-r4",
    "en/az-r9",
    "en/book-human-2-c2",
    "en/book-human-2-c3",
    "en/book-human-2-c4",
    "en/book-human-c3",
    "en/book-human-c4",
    "en/book-human-c5",
    "en/book-monkey-2-c2",
    "en/book-monkey-2-c3",
    "en/book-monkey-2-c5",
    "en/book-monkey-c3",
    "en/book-pig-2-c1",
    "en/book-pig-2-c5",
    "en/book-pig-c5",
    "en/book-sabiq-2-c1",
    "en/book-sabiq-2-c3",
    "en/book-sabiq-2-c4",
    "en/book-sabiq-c2",
    "en/book-zombie-2-c4",
    "en/book-zombie-c4",
    "en/book-zombie-c5",
    "en/human-r11",
    "en/human-r16",
    "en/human-r17",
    "en/monkey-r11",
    "en/pig-r11",
    "en/sabiq-r1",
    "en/sabiq-r11",
    "en/sabiq-r13",
    "en/sabiq-r14",
    "en/sabiq-r4",
    "en/zombie-r4"
  ]);
  const audioOf = id => !!id && !pendingNarration.has(audioKey(id)) && !(supersededAudio.has(id) && (sceneBand(builtStories) || sceneBand(storyBand(S)))) && !["monkey-r12", "monkey-r16", "sabiq-r9", "book-human-adult-c5", "book-monkey-adult-c1", "book-sabiq-adult-c2"].includes(id) && STORY_AUDIO.has(audioKey(id));
  // Invalidate only the edited narration and its matching word timings.
  const retimedAudio = new Set(["ar/ap-r7", "ar/book-human-c2", "ar/book-monkey-c4", "en/book-human-c2"]);
  function audioFile(id, n, ext) {
    const key = audioKey(id), i = key.indexOf("/");
    return "assets/audio/" + key.slice(0, i) + "/" + encodeURIComponent(key.slice(i + 1)) + "/" + n + ext + (retimedAudio.has(key) ? "?v=2" : "");
  }
  let NAR = null; // the recording now playing
  const setPlaying = on => { speaking = on; try { window.TZ_AUDIO_PLAYING = on; } catch (e) {} // fx.js lowers the background sound by it
    // iPhone: "playback" while the narrator reads, so the silent switch does not mute it; "ambient" again after (owner's decision, 1 Dec 2026)
    try { if (navigator.audioSession) navigator.audioSession.type = on ? "playback" : "ambient"; } catch (e) {} };
  /* A Quranic verse is never read by the machine voice. In the adult edition the narrator reads up to a verse and stops there
     (owner decision, 28 Nov 2026: «يقرأ الراوي ويتوقف عند الآية»): such a paragraph's <n>.json is {"parts": [{"say": "<n>.1"},
     {"verse": [first word, last word]}, {"say": "<n>.2"}, ...]}, each "say" a clip <n>.k.mp3 with its own timings. At a verse the
     paragraph shows it marked, with a button that goes on to the next clip (VSTOP). */
  let VSTOP = null;
  /* 1 Dec 2026: the same stop in the children's readings and the library chapters (a chapter's recording is "<book id>-c<n>").
     VQUOTE: paragraphs that quote the Qur'an's own words without the ﴿﴾ marks, stopped at too. */
  const VQUOTE = new Set(["zombie-r2:3", "human-r2:1", "human-r2:2", "human-r2:3", "human-r2:4", "pig-r2:1", "sabiq-r2:1"]);
  const chAid = (b, k) => b.id + "-c" + k;
  function arOf(id) {
    for (const st of Object.values(C.stages)) for (const r of st.readings || []) if (r.id === id) return r.body && r.body.ar;
    const m = /^(.+)-c(\d+)$/.exec(id || ""), b = m && bookOf(m[1]), c = b && b.chapters[+m[2] - 1];
    return c && c.body && c.body.ar;
  }
  const verseAt = (id, n) => { const a = arOf(id); return Array.isArray(a) && (/﴿/.test(a[n - 1] || "") || VQUOTE.has(id + ":" + n)); };
  // a reading's paragraphs, the one stopped at a verse with the verse marked and the button to go on
  function bodyHtml(id, body) {
    return body.map((p, i) => {
      if (!VSTOP || VSTOP.id !== id || VSTOP.n !== i + 1) return `<p data-nar-page="${i + 1}">${esc(p)}</p>`;
      let w = -1, open = false;
      const h = p.split(/(\s+)/).map(x => { if (!x || /^\s+$/.test(x)) return x; w++; let o = "";
        if (w === VSTOP.a) { o += '<mark class="vstop">'; open = true; } o += esc(x); if (w === VSTOP.b && open) { o += "</mark>"; open = false; } return o; }).join("") + (open ? "</mark>" : "");
      return `<p>${h}</p><div class="vgo"><button class="btn ghost" data-act="ttsgo" title="${esc(u("ttsVerse"))}">▶ ${esc(u("ttsGo"))}</button></div>`;
    }).join("");
  }
  // plays page n of a narration; ws (the page's word spans) light up from its timings; done(true) when it ends
  function narrate(id, n, ws, onEnd) {
    bookStop(); const seq = bkSeq;
    const done = ok => {
      if (!ok) toast(u(navigator.onLine === false ? "audioOffline" : "audioRetry"), 5200);
      onEnd(ok);
    };
    if (!verseAt(id, n)) return clip(id, n, String(n), ws, done, seq);
    setPlaying(true);
    const fail = () => { if (seq !== bkSeq) return; setPlaying(false); if (done) done(false); };
    fetch(audioFile(id, n, ".json")).then(r => (r.ok ? r.json() : null)).then(j => {
      if (seq !== bkSeq) return;
      const ps = j && Array.isArray(j.parts) ? j.parts.filter(p => p && ((typeof p.say === "string" && /^\d+\.\d+$/.test(p.say)) || (Array.isArray(p.verse) && p.verse.every(Number.isInteger)))) : [];
      if (!ps.length && Array.isArray(j)) return clip(id, n, String(n), ws, done, seq); // this language reads the paragraph whole
      if (!ps.length) return fail();
      const step = k => {
        if (seq !== bkSeq) return;
        if (k >= ps.length) { if (done) done(true); return; }
        const p = ps[k];
        if (p.say) return clip(id, n, p.say, ws, ok => (ok ? step(k + 1) : done && done(false)), seq);
        VSTOP = { id, n, a: p.verse[0], b: p.verse[1], go: () => { VSTOP = null; step(k + 1); } };
        setPlaying(true); render(true); // still "playing": the listen button stays the stop button
        const m = view.querySelector("mark.vstop"); if (m && m.scrollIntoView) m.scrollIntoView({ block: "center", behavior: RMO() ? "auto" : "smooth" });
      };
      step(0);
    }).catch(fail);
  }
  // one recording: file <name> of the narration (the whole page n, or a clip of it before or after a verse)
  function clip(id, n, name, ws, done, seq) {
    const a = new Audio(audioFile(id, name, ".mp3")); NAR = a; let tm = [];
    fetch(audioFile(id, name, ".json")).then(r => (r.ok ? r.json() : [])).then(j => { if (seq === bkSeq && Array.isArray(j)) tm = j.filter(x => x && typeof x.t === "number" && Number.isInteger(x.w)).sort((p, q) => p.t - q.t); }).catch(() => {});
    let lit = null;
    const mark = i => {
      if (i >= 0 && !ws?.[0]?.isConnected) {
        // The reader may redraw while a clip plays (text size or continuing after a verse).
        const p = view.querySelector(`[data-nar-page="${n}"]`);
        if (p && !p.firstElementChild) p.innerHTML = wordsHtml(p.textContent);
        ws = (p || view.querySelector(".sbook .bk-txt"))?.querySelectorAll(".w");
      }
      const next = ws?.[i];
      if (next === lit) return;
      lit?.classList.remove("hl");
      next?.classList.add("hl");
      lit = next;
    };
    const end = ok => { if (seq !== bkSeq || NAR !== a) return; mark(-1); NAR = null; setPlaying(false); if (done) done(ok); };
    a.addEventListener("timeupdate", () => { if (seq !== bkSeq || NAR !== a) return; let k = -1; for (const x of tm) { if (x.t <= a.currentTime) k = x.w; else break; } mark(k); });
    a.addEventListener("ended", () => end(true));
    a.addEventListener("error", () => end(false));
    setPlaying(true);
    try { const pr = a.play(); if (pr && pr.catch) pr.catch(() => end(false)); } catch (e) { end(false); }
  }
  // the readers' listen button: paragraphs (or the page) from..from+n-1 of a narration, only where it is recorded
  function ttsBtn(id, from, n) {
    if (!audioOf(id)) return "";
    return `<button data-act="tts" data-id="${esc(id)}" data-f="${from || 1}" data-n="${n || 1}" class="${speaking ? "on" : ""}" aria-label="${esc(u(speaking ? "ttsStop" : "ttsPlay"))}" title="${esc(u(speaking ? "ttsStop" : "ttsPlay"))}">${speaking ? "■" : "🔊"}</button>`;
  }
  function ttsStop() { bookStop(); setPlaying(false); }
  function ttsGo() { const v = VSTOP; if (!v || !speaking) { VSTOP = null; render(true); return; } v.go(); render(true); }
  function ttsToggle(el) {
    if (speaking) { ttsStop(); render(true); return; }
    const id = el.dataset.id, from = Math.max(1, +el.dataset.f || 1), last = from + Math.max(1, +el.dataset.n || 1) - 1;
    if (!audioOf(id)) return;
    const go = k => narrate(id, k, null, ok => { if (ok && k < last) go(k + 1); else render(true); });
    go(from); render(true);
  }
  /* reading sessions: visible seconds are counted; a reading is recorded once its end has been reached
     and the time spent is at least words / 4 seconds (faster than 240 words a minute is skimming) */
  let RS = null;
  const wordsOf = arr => [].concat(arr || []).join(" ").split(/\s+/).filter(Boolean).length;
  const minRead = w => Math.max(6, Math.round(w / 4));
  function readSess(key, body) { if (!RS || RS.key !== key) RS = { key, words: wordsOf(body), secs: 0, end: false, done: false }; return RS; }
  const readStat = rs => `<p class="readstat ${rs.done ? "ok" : ""}" id="readStat">${esc(u(rs.done ? "readOk" : "readWait"))}</p>`;
  function readKey() { const r = route(); if (r.name === "today" && ADU() && WIRD_RID) return "r:" + WIRD_RID; return r.name === "read" ? "r:" + r.rid : r.name === "chapter" ? (() => { const b = bookOf(r.id); return b ? "c:" + chKey(b, Math.max(1, Math.min(+r.n || 1, b.chapters.length))) : null; })() : null; }
  function creditRead() {
    if (!RS || RS.done || readKey() !== RS.key) return;
    if (RS.key.startsWith("c:") && (!checkStoryDisk() || activeStories !== storyOwner() || view.dataset.storyOwner !== storyVisit)) return;
    if (RS.key.startsWith("r:") && (!checkStoryDisk() || activeStories !== storyOwner() ||
        view.dataset.storyOwner !== storyVisit || !ORDER.some(id => findReading(id, RS.key.slice(2))))) return;
    if (RS.key.startsWith("r:")) {
      const current = findReading(route().id, RS.key.slice(2));
      if (current?.sceneId && !currentScene(current)) return;
    }
    const key = RS.key, id = key.slice(2), field = key.startsWith("r:") ? "read" : "bookRead";
    const pid = P.active, slot = keyOf(pid), at = Date.now();
    const el = document.getElementById("readStat");
    if (!S[field]?.[id]) {
      const next = { ...S, [field]: { ...S[field], [id]: at },
        readSecs: { ...S.readSecs, [field === "read" ? id : key]: RS.secs },
        ev: [...(S.ev || []), { t: at, k: "read" }].slice(-500) };
      try {
        const raw = profileRaw(pid,next);
        localStorage.setItem(slot, raw);
        if (localStorage.getItem(slot) !== raw || P.active !== pid || !checkStoryDisk()) throw Error("progress changed");
        Object.assign(S, next); MEM[pid] = publicProfile(JSON.parse(raw));
      } catch (e) {
        if (el && el.isConnected) {
          el.setAttribute("role", "status");
          el.textContent = L() === "ar" ? "لم يتأكد حفظ القراءة. سنحاول مجددًا." : "Reading progress unconfirmed. Retrying shortly.";
        }
        RS && (RS.retryAt = Date.now() + 5000);
        return;
      }
      askPersist(); syncSoon();
    }
    RS.done = true;
    if (el) { el.textContent = u("readOk"); el.classList.add("ok"); }
    const nx = document.getElementById("nextCh"); if (nx) { nx.removeAttribute("aria-disabled"); nx.removeAttribute("tabindex"); } FX("read"); toast(u("readSaved"));
  }
  setInterval(() => {
    if (storyFrozen || storyLeaving || !RS || RS.done || document.visibilityState !== "visible" || readKey() !== RS.key) return;
    if (RS.retryAt && RS.retryAt > Date.now()) return;
    RS.secs++;
    if (!RS.end) { const e = view.querySelector(".read-end"); if (e && e.getBoundingClientRect().top < window.innerHeight) RS.end = true; }
    if (RS.end && RS.secs >= minRead(RS.words)) creditRead();
  }, 1000);
  function dataBlock(noRec) {
    let at = 0; try { at = +localStorage.getItem(BKKEY) || 0; } catch (e) {}
    return `<p style="margin:16px 0 6px;font-weight:600;font-size:14px">${esc(u("bkT"))}</p>
      <p class="sub" style="margin:0 0 6px">${esc(u(PERSIST || STANDALONE() ? "bkPersistOk" : "bkPersistNo"))}</p>
      <p class="sub" style="margin:0 0 8px">${esc(at ? fmt(U.bkLast, { d: fmtDate(at) }) : u("bkNever"))}</p>
      <div class="bkrow"><button class="btn ghost" data-act="bkexport">${esc(u("bkExport"))}</button><button class="btn ghost" data-act="bkimport">${esc(u("bkImport"))}</button></div>
      <input type="file" id="bkFile" accept=".json,application/json" hidden>
      ${noRec ? "" : `<a class="card next" href="#/record" data-act="go" style="margin-top:10px"><span class="tx"><b>${esc(u("recT"))}</b><span class="m">${esc(u("recSubShort"))}</span></span><span class="arrow">→</span></a>`}`;
  }
  // the backup payload: every profile, the family record and the sound preferences (also what the move to the new address carries)
  function backupData() {
    save(); const states = {}; P.list.forEach(id => { states[id] = publicProfile(id === P.active ? S : loadOf(id)); });
    const fx = window.TZFX && window.TZFX.prefs ? window.TZFX.prefs() : null;
    const old = {}; P.list.forEach(id => { const w = oldOf(id); if (w) old[id] = w; }); // the first journal's writing, beside the states
    return Object.assign({ app: "tazkiya", v: 1, at: new Date().toISOString(), profiles: P, states, family: F }, Object.keys(old).length ? { old } : {}, fx ? { fx } : {});
  }
  const FXKEY = "tazkiya-fx";
  function cleanFx(o) {
    if (!isObj(o)) return null; const r = {};
    if (typeof o.snd === "boolean") r.snd = o.snd; if (typeof o.hap === "boolean") r.hap = o.hap;
    if (["off", "wind", "stream", "rain"].includes(o.amb)) r.amb = o.amb; if (num(o.vol, 0, 100) !== undefined) r.vol = Math.round(num(o.vol, 0, 100));
    return Object.keys(r).length ? r : null;
  }
  function exportData() {
    const data = backupData();
    return saveFile(new Blob([JSON.stringify(data)], { type: "application/json" }), "tazkiya-backup-" + today() + ".json", u("bkFileT")).then(ok => {
      if (!ok) return false;
      try { localStorage.setItem(BKKEY, String(Date.now())); } catch (e) {} toast(u("bkSaved"));
      if (sheetState && sheetState.kind === "settings") settingsAgain(); else if (["home", "me"].includes(route().name) && sheet.hidden) render(true);
      return true;
    });
  }
  let pendingImport = null;
  // a backup is read as data only: size and type are checked first, then every profile and state is rebuilt
  // through cleanProfiles/cleanState, so only known fields with sane values can ever be restored
  const BK_MAX = 20 * 1024 * 1024; // a long journal's own backup must fit (a profile may hold up to 1000 notes)
  function parseBackup(text) {
    let d = null; try { d = JSON.parse(text); } catch (e) { return null; }
    if (!isObj(d) || d.app !== "tazkiya" || !isObj(d.states)) return null;
    const prof = cleanProfiles(d.profiles); if (!prof) return null;
    const states = {}, old = {};
    // copies saved before 24 Dec 2026 hold the first journal inside the states; later ones hold it beside them
    for (const id of prof.list) { const st = cleanState(d.states[id]); if (!st) return null; states[id] = st; const w = cleanOld(isObj(d.old) && d.old[id]) || cleanOld(d.states[id]); if (w) old[id] = w; }
    const at = typeof d.at === "string" && !isNaN(Date.parse(d.at)) ? Date.parse(d.at) : 0;
    return { profiles: prof, states, old, at, family: d.family !== undefined ? cleanFamily(d.family) : null, fx: cleanFx(d.fx) };
  }
  function importFile(f) {
    if (!f) return;
    if (f.size > BK_MAX) { toast(u("bkBig")); return; }
    if (f.type && !/json|text\/plain|octet-stream/i.test(f.type)) { toast(u("bkBad")); return; }
    const rd = new FileReader();
    rd.onload = () => {
      const d = parseBackup(String(rd.result || ""));
      if (!d) { toast(u("bkBad")); return; }
      bkAskSheet(d); };
    rd.onerror = () => toast(u("bkBad"));
    rd.readAsText(f);
  }
  // all or nothing: if the device refuses part of the write, the previous data is put back
  function bkAskSheet(d, moved) {
    pendingImport = d;
    const names = d.profiles.list.map(id => nameOf(id, d.states[id])).join("، ");
    const here = P.list.some(id => hasProgress(id === P.active ? S : loadOf(id)));
    openSheet(`<h2 class="h">${esc(u(moved ? "moveInT" : "bkImport"))}</h2><p class="short">${esc(u(moved ? (here ? "moveInOver" : "moveInAsk") : "bkAsk"))}</p><p class="sub bk-who">${esc(d.at ? fmtDate(d.at) : "")}${d.at ? " · " : ""}${esc(fmt(U.bkProf, { n: d.profiles.list.length }))}: <bdi>${esc(names)}</bdi></p>
      <button class="btn block" data-act="bkyes">${esc(u(moved ? "moveInYes" : "bkYes"))}</button><button class="btn block ghost" style="margin-top:8px" data-act="close">${esc(u("close"))}</button>`, { kind: "bk" });
  }

  /* ---------- the move from tazkiya.pages.dev to tazkiya.family (23 Nov 2026) ----------
     Each address keeps its own storage. On the former address (boot.js found progress) a sheet carries everything over
     inside the URL fragment, which browsers never send to a server: the backup payload as JSON, gzip-compressed where
     CompressionStream exists, base64url, "#move=z.…" or "#move=j.…". The new address decodes it under the same limits
     and checks as a backup file (size, parseBackup, cleanState, cleanProfiles), shows the names and date, and asks. */
  const MOVE_MAX = 1500000, NEW_SITE = "https://tazkiya.family/";
  const b64u = bytes => { let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const unb64u = s => { const b = atob(s.replace(/-/g, "+").replace(/_/g, "/")); const o = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o; };
  async function readLimited(stream, max) {
    const r = stream.getReader(), parts = []; let n = 0;
    for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > max) { try { r.cancel(); } catch (e) {} throw new Error("too big"); } parts.push(value); }
    const out = new Uint8Array(n); let o = 0; parts.forEach(p => { out.set(p, o); o += p.length; }); return out;
  }
  async function moveEncode(json) {
    const raw = new TextEncoder().encode(json);
    if (window.CompressionStream) { try { return "z." + b64u(await readLimited(new Blob([raw]).stream().pipeThrough(new CompressionStream("gzip")), MOVE_MAX)); } catch (e) {} }
    return "j." + b64u(raw);
  }
  async function moveDecode(s) {
    if (typeof s !== "string" || s.length > MOVE_MAX || !/^[jz]\.[A-Za-z0-9_-]+$/.test(s)) return null;
    let bytes; try { bytes = unb64u(s.slice(2)); } catch (e) { return null; }
    try {
      if (s[0] === "z") { if (!window.DecompressionStream) return null; bytes = await readLimited(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")), BK_MAX); }
      else if (bytes.length > BK_MAX) return null;
      return parseBackup(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    } catch (e) { return null; }
  }
  async function moveIn(s) {
    // security review و1 (24 Nov 2026): anyone can send a #move= link, so it is taken only on a device with nothing to lose
    if (SYNC || syncLoad() || P.list.some(id => oldOf(id) || hasProgress(id === P.active ? S : loadOf(id)))) { toast(u("moveHere"), 9000); return; }
    const d = await moveDecode(s);
    if (!d) { toast(u("moveBad"), 7000); return; }
    bkAskSheet(d, true);
  }
  function moveSheet(big) {
    const other = k => (U[k] || [])[L() === "ar" ? 1 : 0] || "";
    openSheet(`<div class="move"><img src="assets/icon-192.png" alt="" width="64" height="64">
      <h2 class="h">${esc(u("moveT"))}</h2><p class="sub move-alt" lang="${L() === "ar" ? "en" : "ar"}" dir="${L() === "ar" ? "ltr" : "rtl"}">${esc(other("moveT"))}</p>
      ${big ? `<p class="short">${esc(u("moveBig"))}</p><button class="btn block" data-act="bkexport">${esc(u("bkExport"))}</button>
        <a class="btn block ghost" style="margin-top:8px" href="${NEW_SITE}?restore=1#/">${esc(u("moveOpen"))}</a>`
        : `<p class="short">${esc(u("moveB"))}</p><button class="btn block" data-act="movego">${esc(u("moveGo"))}</button>`}</div>`, { kind: "move", big: !!big });
    sheet.classList.add("tall", "movefull");
  }
  async function moveGo() {
    const enc = await moveEncode(JSON.stringify(backupData()));
    if (enc.length > MOVE_MAX) { moveSheet(true); return; }
    FX("ok"); location.href = NEW_SITE + "#move=" + enc;
  }

  function restoreBackup(d) {
    const keys = [PKEY, FKEY, FXKEY].concat([...new Set(P.list.concat(d.profiles.list))].map(keyOf)), prev = {};
    try { keys.forEach(k => { prev[k] = localStorage.getItem(k); }); } catch (e) { return false; }
    try {
      P.list.filter(id => !d.profiles.list.includes(id)).forEach(id => localStorage.removeItem(keyOf(id)));
      d.profiles.list.forEach(id => localStorage.setItem(keyOf(id), joinOld(profileRaw(id,Object.assign(fresh(), d.states[id])), d.old[id])));
      localStorage.setItem(PKEY, JSON.stringify(d.profiles));
      if (d.family) localStorage.setItem(FKEY, JSON.stringify(d.family));
      if (d.fx) localStorage.setItem(FXKEY, JSON.stringify(Object.assign(window.TZFX && window.TZFX.prefs ? window.TZFX.prefs() : {}, d.fx)));
      return true;
    } catch (e) {
      try { keys.forEach(k => { if (prev[k] == null) localStorage.removeItem(k); else localStorage.setItem(k, prev[k]); }); } catch (x) {}
      return false;
    }
  }
  document.addEventListener("change", e => { if (e.target && e.target.id === "bkFile") { importFile(e.target.files && e.target.files[0]); e.target.value = ""; } });
  // the «if..., then I...» line is kept with the day's plan as it is typed
  document.addEventListener("change", e => { const el = e.target; if (!el || el.id !== "tkIf") return; const p = planToday(), i = twClean(el.value).slice(0, 120);
    if (p && p.t === el.dataset.t) { if (i) p.i = i; else delete p.i; save(); } else if (i && ID_RE.test(el.dataset.t || "")) { S.plan = { d: today(), t: el.dataset.t, w: "school", i }; save(); render(true); } });
  function vReader(id, rid) {
    const r = findReading(id, rid); if (!r) return vMissing();
    const sample = currentScene(r); if (r.sceneId && !sample) { RS = null; return vMissing(); }
    const body = (r.body && t(r.body)) || [];
    const rs = readSess("r:" + r.id, body); if (S.read[r.id]) rs.done = true;
    const q = r.quote, hasQ = C.stages[id].quiz.some(x => x.readingId === r.id && (!sample || !finishedQ(x)));
    const young = r.ages === "4-8" || r.picture === true;
    if (young && aloudAuto !== r.id) { aloudAuto = r.id; aloudOn = true; aloudIx = 0; }
    if (young && aloudOn && body.length) return vStoryBook(id, r, body, rs, hasQ);
    return `<div class="wrap article${r.summit === true ? " summit-read" : ""}" style="--fs:${S.fs}px">
      <div class="reader-bar"><a class="back" href="#/stage/${id}">${BK()} ${esc(nm(id))}</a>
        <div class="fsz" role="group" aria-label="${esc(u("textSize"))}">${ttsBtn(r.id, 1, body.length)}<button data-act="fs" data-d="-2" aria-label="${esc(u("fsDown"))}">A−</button><button data-act="fs" data-d="2" aria-label="${esc(u("fsUp"))}">A+</button></div></div>
      ${(() => { const src = sample ? null : storyArt(id, r); return src ? `<figure class="rd-art" aria-hidden="true"><img src="${src}" alt="" decoding="async"></figure>` : ""; })()}
      <h1 class="h">${esc(t(r.title))}</h1>${r.origin ? `<p class="origin">${esc(t(r.origin))}</p>` : ""}
      <div class="meta"><span>${r.minutes ? r.minutes + " " + esc(u("minutes")) : ""}</span>${ADU() ? "" : `<span>${esc(u("ages"))}: ${agesHtml(storyLabel(sample ? r.sceneBand : r.ages))}</span>`}${young ? `<button class="small-btn" data-act="aloud">${esc(u("aloud"))}</button>` : ""}</div>
      <div class="body">${bodyHtml(sample ? "sample-" + r.id : r.id, body)}</div>
      ${q ? `<figure class="quote" style="margin-inline:0">${q.ar ? `<p class="qar" lang="ar">${esc(q.ar)}</p>` : ""}${L() === "en" && q.en ? `<p class="qen" lang="en">${esc(q.en)}</p>` : ""}
        <figcaption class="ref">${q.ref ? `<bdi>${esc(refFmt(q.ref))}</bdi>` : ""}<a class="src-mini" href="#/sources">${esc(u("srcLink"))}</a></figcaption></figure>` : ""}
      ${r.source ? `<p class="source">${esc(t(r.source))}</p>` : ""}
      <div class="read-end"></div>${readStat(rs)}
      ${sample ? sceneQuestion(sample) : ""}
      ${hasQ ? `<a class="btn block" style="margin-top:12px" href="#/quiz/${id}/${encodeURIComponent(r.id)}">${esc(sample ? (L() === "ar" ? "متابعة أسئلة المرحلة مع نصّها" : "Continue stage questions with their passage") : u(ADU() ? "toQuiz" : "toAsk"))}</a>` : ""}
      ${(() => { const rs = storyOrder(id), k = rs.indexOf(r), n = rs[k + 1]; return n ? `<a class="card next" href="#/read/${id}/${encodeURIComponent(n.id)}"><span class="tx"><span class="m">${esc(u("nextReading"))}</span><b>${esc(t(n.title))}</b></span><span class="arrow">→</span></a>` : ""; })()}
    </div>`;
  }
  /* ---------- the storybook (direction 2): a picture-book story as a book ----------
     A sentence a page under a large picture that pans slowly; the word being spoken lights up; pages turn with a swipe,
     the arrows or the keyboard. For the children's edition the story's questions follow inside the book (page n, the same
     quiz state and scoring as #/quiz), then a stamp with the story's title and the date, then the home task of the loop. */
  const PAN = [["30%", "40%"], ["70%", "55%"], ["50%", "30%"], ["40%", "70%"], ["60%", "45%"]];
  let bkDir = 0;
  const wordsHtml = s => String(s).split(/(\s+)/).map(w => /^\s*$/.test(w) ? w : `<span class="w">${esc(w)}</span>`).join("");
  const finishedQ = q => S.answered[q.id] !== undefined;
  function quizState(id, rid) {
    const key = activeStories + "/" + id + "/" + (rid || "");
    if (!QZ || QZ.key !== key) {
      const list = teenQuiz(id, C.stages[id].quiz.filter(q =>
        rid ? q.readingId === rid : !(findReading(id,q.readingId)?.sceneId && finishedQ(q))
      ), rid).map(shuffleQ);
      QZ = { key, list, i: 0, picked: null, right: 0, moves: null, again: false };
      // Resume a partial story from this profile's existing answers. Completed quizzes may be replayed.
      if (rid) {
        const seen = list.filter(q => S.answered[q.id] !== undefined);
        if (seen.length && seen.length < list.length) {
          QZ.list = seen.concat(list.filter(q => S.answered[q.id] === undefined));
          QZ.i = seen.length;
          QZ.right = seen.filter(q => S.answered[q.id] === true).length;
        }
      }
    }
    return QZ;
  }
  function bookEnd(id, r) {
    const Q = QZ, lt = loopTask(id, r);
    const okQ = C.stages[id].quiz.filter(q => q.readingId === r.id && S.answered[q.id] === true).map(q => (S.ansT || {})[q.id]).filter(Boolean);
    const when = okQ.length ? Math.min(...okQ) : Date.now();
    const won = Q.right > 0 || okQ.length > 0;
    const f = fing(id), fl = L() === "en" ? f.toLowerCase() : f;
    return `${won ? `<div class="bk-seal" role="status"><h2 class="h">${esc(fmt(u("bkSealH"), { f: fl }))}</h2>
        <ul class="stamps bk-stamp">${stamp({ id: "story", g: "book", c: G[id].color, ok: true, n: [t(r.title), t(r.title)] }, 0, `<span class="bw">${esc(fmtShort(when))}</span>`)}</ul></div>`
      : `<p class="bk-retry">${esc(u("bkRetry"))}</p><div class="row"><button class="btn" data-act="qagain">${esc(u("again"))}</button></div>`}
      ${lt ? taskCard(id, lt) : ""}
      ${lt && S.tasks[lt.id] === "ok" ? `<a class="btn block" style="margin-top:16px" href="#/">${esc(u("toNext"))}</a>` : ""}
      <div class="row bk-again"><button class="btn ghost" data-act="bkstart">${esc(u("bkFromStart"))}</button></div>`;
  }
  function vStoryBook(id, r, body, rs, hasQ) {
    const n = body.length, inBook = hasQ && !ADU(), maxIx = inBook ? n : n - 1;
    aloudIx = Math.max(0, Math.min(aloudIx, maxIx)); if (aloudIx >= n - 1) rs.end = true;
    const ask = aloudIx === n, last = aloudIx === n - 1, o = PAN[aloudIx % PAN.length], src = storyArt(id, r);
    const voice = !ask && audioOf(r.id), nxA = L() === "ar" ? "←" : "→", pvA = L() === "ar" ? "→" : "←";
    const dots = `<div class="bk-dots" aria-hidden="true">${Array.from({ length: maxIx + 1 }, (_, j) => `<i class="${j === aloudIx ? "on" : j === n ? "q" : ""}"></i>`).join("")}</div>`;
    let page;
    if (!ask) {
      page = `<div class="bk-ttl"><h1 class="h">${esc(t(r.title))}</h1>${voice ? `<span dir="ltr">${aloudIx + 1} / ${n}</span>` : ""}</div>
        ${r.origin && !aloudIx ? `<p class="origin">${esc(t(r.origin))}</p>` : ""}
        <div class="aloud-page bk-txt"><p class="bk-say">${wordsHtml(body[aloudIx])}</p></div>${dots}
        ${last ? readStat(rs) : ""}
        ${last && r.ask ? `<div class="card ask"><b>${esc(u("askChild"))}</b><p>${esc(t(r.ask))}</p></div>` : ""}
        ${last && !inBook && !r.ask && askQ(id, r) ? `<div class="card ask"><b>${esc(u("askChild"))}</b><p>${esc(t(askQ(id, r)))}</p></div>` : ""}
        ${last && hasQ && ADU() ? `<a class="btn block" style="margin-top:18px" href="#/quiz/${id}/${encodeURIComponent(r.id)}">${esc(u("toQuiz"))}</a>` : ""}`;
    } else {
      const Q = quizState(id, r.id);
      if (Q.i >= Q.list.length) page = bookEnd(id, r);
      else {
        const q = Q.list[Q.i], ans = Q.picked != null, ok = ans && Q.picked === q.correct;
        page = `<div class="bk-ttl"><span class="bk-k">${esc(u("bkAskT"))}</span><span dir="ltr">${Q.i + 1} / ${Q.list.length}</span></div>
          <p class="qtext bk-q bk-say">${wordsHtml(t(q.q))}</p>
          <div class="opts">${q.options.map((op, i) => { let c = ""; if (ans) c = i === q.correct ? "right" : i === Q.picked ? "wrong" : "dim";
            return `<button class="opt ${c}" data-act="pick" data-i="${i}" ${ans ? "disabled" : ""}><span class="l">${(L() === "ar" ? "أبجده" : "ABCDE")[i]}</span><span class="bk-say">${wordsHtml(t(op))}</span></button>`; }).join("")}</div>
          ${ans ? `<div class="fb ${ok ? "ok" : "no"}" role="status"><b>${esc(u(ok ? "right" : "wrong"))}</b><p>${esc(t(q.why))}</p></div>
            <button class="btn block" style="margin-top:14px" data-act="qnext">${esc(u(Q.i + 1 < Q.list.length ? "next" : "finish"))}</button>` : ""}${dots}`;
      }
    }
    const turn = bkDir ? ` turn-in" style="--dirx:${bkDir * (L() === "ar" ? -1 : 1)}` : ""; bkDir = 0;
    const done = ask && QZ && QZ.i >= QZ.list.length;
    const ctrl = done ? "" : `<div class="bk-ctrl"><button class="bk-round" data-act="aloudprev" ${aloudIx ? "" : "disabled"} aria-label="${esc(u("prev2"))}"><span aria-hidden="true">${pvA}</span></button>
        ${voice ? `<button class="bk-listen${speaking ? " on" : ""}" data-act="bksay" aria-pressed="${speaking}">${bkListenFace(ask)}</button>` : `<span class="bk-pg" dir="ltr">${ask ? "" : aloudIx + 1 + " / " + n}</span>`}
        ${ask || (last && inBook) ? `<span class="bk-round bk-sp" aria-hidden="true"></span>` : `<button class="bk-round" data-act="aloudnext" ${last ? "disabled" : ""} aria-label="${esc(u("next2"))}"><span aria-hidden="true">${nxA}</span></button>`}</div>
      ${last && inBook ? `<button class="btn block bk-toask" data-act="aloudnext">${esc(u("toAsk"))} ${nxA}</button>` : ""}`;
    return `<div class="wrap article aloud sbook${last ? " last" : ""}${ask ? " ask" : ""}" style="--fs:${Math.max(S.fs, 24)}px;--c:${G[id].color}">
      <div class="reader-bar"><a class="back" href="#/stage/${id}">${BK()} ${esc(nm(id))}</a><span class="fsz"><button class="small-btn" data-act="aloud" style="width:auto;border-radius:99px;padding:6px 12px">${esc(u("aloudExit"))}</button></span></div>
      <div class="bk" id="bk">
        <figure class="bk-art">${src ? `<img src="${src}" alt="" decoding="async" style="--ox:${o[0]};--oy:${o[1]}">` : ""}<figcaption class="bk-f"><i></i>${esc(fing(id))} · ${esc(nm(id))}</figcaption></figure>
        <div class="bk-page${turn}">${page}</div>
      </div>
      ${ctrl}</div>`;
  }
  // the long label, and a short one for narrow screens (CSS shows one of them)
  const bkListenFace = ask => speaking ? `<span aria-hidden="true">❚❚</span> ${esc(u("bkPause"))}`
    : `<span aria-hidden="true">▶</span> <span class="lg">${esc(u(ask ? "bkListenQ" : "bkListen"))}</span><span class="sh">${esc(u("ttsPlay"))}</span>`;
  function bookTurn(d) {
    const r = route(); if (r.name !== "read" || !view.querySelector(".sbook")) return;
    const st = C.stages[r.id], rd = findReading(r.id, r.rid); if (!rd) return;
    const n = (t(rd.body) || []).length, maxIx = st.quiz.some(x => x.readingId === rd.id) && !ADU() ? n : n - 1;
    const to = aloudIx + d; if (to < 0 || to > maxIx) return;
    const keep = bkPlay && to < n; ttsStop(); aloudIx = to; bkDir = d; FX("tick"); render(true);
    if (keep) bookSpeak(true);
  }
  /* read aloud inside the book, from its recording: each word lights up from the page's timings, and while "listen" is on the
     book turns its own pages to the end of the story */
  function bookSpeak(play) {
    const r = route(), rd = r.name === "read" && findReading(r.id, r.rid);
    if (!rd || !audioOf(rd.id) || view.querySelector(".sbook.ask")) return;
    const n = (t(rd.body) || []).length, face = () => { const b = view.querySelector(".bk-listen"); if (b) { b.classList.toggle("on", speaking); b.setAttribute("aria-pressed", String(speaking)); b.innerHTML = bkListenFace(false); } };
    narrate(rd.id, aloudIx + 1, [...view.querySelectorAll(".sbook .bk-txt .w")], ok => {
      face();
      if (ok && bkPlay && aloudIx < n - 1) { const seq = bkSeq; setTimeout(() => { if (seq === bkSeq && bkPlay && route().name === "read") { aloudIx++; bkDir = 1; render(true); bookSpeak(true); } }, 650); }
      else bkPlay = false;
    });
    bkPlay = !!play; face();
  }
  function bookStop() { bkSeq++; bkPlay = false; VSTOP = null; clearInterval(bkTimer); if (NAR) { const a = NAR; NAR = null; try { a.pause(); a.removeAttribute("src"); a.load(); } catch (e) {} } }
  /* ---------- library: one bound book per finger, read chapter by chapter ---------- */
  const VG = "assets/vignettes/";
  const ART = { sym: {}, book: {} };
  ["zombie", "pig", "monkey", "human", "sabiq"].forEach(k => { ART.sym[k] = VG + "sym-" + k + ".webp?v=" + (k === "pig" ? 6 : 5); ART.book["book-" + k] = VG + "book-" + k + ".webp?v=5"; ART.book["book-" + k + "-2"] = VG + "book-" + k + "-2.webp?v=5"; });
  ["monkey", "human"].forEach(k => { ART.book["book-" + k + "-adult"] = VG + "book-" + k + "-adult.webp?v=1"; });
  /* direction 2 (the storybook): each picture-book story (ages 4-8) has its own gouache picture in assets/stories/<readingId>.webp.
     They are not in the service worker's install list; the worker keeps each one the first time it is shown. Other readings
     show their finger's picture (the adult edition its own variant where there is one), alternating between the two of each finger. */
  // the readings with a picture of their own (an age-split reading keeps it under the same id)
  const STORY_ART = new Set(["zombie-r1", "zombie-r6", "zombie-r10", "zombie-r13", "pig-r1", "pig-r3", "pig-r6", "pig-r10", "pig-r13",
    "monkey-r1", "monkey-r6", "monkey-r10", "monkey-r13", "human-r1", "human-r6", "human-r10", "human-r13", "sabiq-r1", "sabiq-r6", "sabiq-r10", "sabiq-r13",
    "zombie-r16", "human-r16", "sabiq-r16"]);
  function storyArt(id, r) {
    if (r && r.ages === "4-8") return "assets/stories/" + r.id + ".webp?v=1";
    if (ADU() && ART.book["book-" + id + "-adult"]) return ART.book["book-" + id + "-adult"];
    const rs = C.stages[id] ? C.stages[id].readings : [], k = r ? rs.indexOf(r) : 0;
    return (k % 2 && ART.book["book-" + id + "-2"]) || ART.book["book-" + id] || ART.sym[id] || "";
  }
  const symImg = (id, cls) => ART.sym[id] ? `<img class="${cls}" src="${ART.sym[id]}" alt="" aria-hidden="true" decoding="async" loading="lazy">` : "";
  const bookOf = id => C.books.find(b => b.id === id);
  const chKey = (b, n) => b.id + "#" + n;
  const chRead = (b, n) => !!(S.bookRead && S.bookRead[chKey(b, n)]);
  const chOpen = (b, n) => n <= 1 || chRead(b, n) || chRead(b, n - 1);
  function bookProgress(b) { const done = b.chapters.filter((c, i) => S.bookRead && S.bookRead[chKey(b, i + 1)]).length; return { done, all: b.chapters.length }; }
  function bookArt(b, cls) { const src = ART.book[b.id] || (b.picture ? ART.sym[b.stage] : ART.book["book-" + b.stage]) || ART.sym[b.stage]; return src ? `<img class="${cls}" src="${src}" alt="" loading="lazy" decoding="async">` : ""; }
  // Labels describe the existing catalogue. They never grant access or change its order.
  const sharedBookIds = new Set(["book-human", "book-human-2", "book-human-adult", "book-human-kids", "book-monkey", "book-monkey-2", "book-monkey-adult", "book-monkey-kids", "book-pig", "book-pig-2", "book-pig-adult", "book-pig-kids", "book-sabiq", "book-sabiq-2", "book-sabiq-adult", "book-sabiq-kids", "book-zombie", "book-zombie-2", "book-zombie-adult", "book-zombie-kids"]);
  const shelfHints = {
    "pig-r4": ["علبة حلوى", "A box of sweets"],
    "monkey-r3": ["كلمة سيئة في الملعب", "Something nasty in the playground"],
    "human-r3": ["لقب يضحك له الصف", "A nickname the class laughs at"],
    "zombie-r5": ["مئتا رسالة لم تُقرأ", "Two hundred unread messages"],
    "pig-r5": ["العرض ينتهي بعد ساعتين", "The offer ends in two hours"],
    "sabiq-r5": ["ثم يأتي اليوم الرابع", "Then comes day four"],
    "az-r1": ["متى قرأت آخر كتاب يا أبي؟", "When did you last read a book, Dad?"],
    "as-r1": ["السطر الأخير في التقرير", "The last line of the report"],
    "book-monkey-adult": ["تبدأ حصة الرياضيات", "Maths begins"],
    "book-pig-adult": ["حذاء رياضي بإصدار محدود", "A limited-edition trainer"]
  };
  function shelfNote(item, book = false) {
    const ar = L() === "ar";
    if (!book && !storyAllowed(item, item.ages, storyBand(S))) return "";
    const tag = book ? (sharedBookIds.has(item.id) ? (ar ? "كتاب مشترك" : "Shared book") : "")
      : item.ages === "all" ? (ar ? "قراءة مشتركة" : "Shared read")
      : item.ages === storyBand(S) ? (ar ? "قراءة لفئتك" : "For your age group") : "";
    if (!tag) return "";
    const hint = shelfHints[item.id]?.[ar ? 0 : 1];
    return `<span class="shelf-note" lang="${L()}" dir="${ar ? "rtl" : "ltr"}"><span class="shelf-kind">${tag}</span>${hint ? `<span class="shelf-hint">${esc(hint)}</span>` : ""}</span>`;
  }
  function bookCover(b, big) {
    const st = C.stages[b.stage], col = st ? G[b.stage].color : "#e6af3f", pr = bookProgress(b);
    return `<a class="book ${big ? "big" : ""}" href="#/book/${encodeURIComponent(b.id)}" style="--c:${col}">
      <span class="spine" aria-hidden="true"></span>
      <span class="cover"><span class="b-top">${st ? esc(fing(b.stage)) + " · " + esc(nm(b.stage)) : ""}</span>
        <b class="b-title" lang="${L()}" dir="${L() === "ar" ? "rtl" : "ltr"}">${esc(t(b.title))}</b>${shelfNote(b, true)}
        ${bookArt(b, "b-art") || `<span class="b-orn" aria-hidden="true"><i></i><i></i><i></i></span>`}
        <span class="b-meta">${esc(fmt(b.picture ? U.bookPg : U.bookCh, { c: pr.all }))}${b.ages && !ADU() ? ` · ${agesHtml(b.ages)}` : ""}</span>
        <span class="b-prog" aria-label="${esc(fmt(u(b.picture ? "bookProgP" : "bookProg"), { a: pr.done, b: pr.all }))}">${b.chapters.map((c, i) => `<i class="${S.bookRead && S.bookRead[chKey(b, i + 1)] ? "on" : ""}"></i>`).join("")}</span></span></a>`;
  }
  const BANDS = ["4-8", "9-14", "15+", "all"];
  const BOOKS = () => (ADU() ? C.books.filter(b => b.ages === "15+") : C.books);
  function bandOrder() { const extra = [...new Set(BOOKS().map(b => b.ages || "all"))].filter(a => !BANDS.includes(a)); const all = BANDS.concat(extra); return S.age && all.includes(S.age) ? [S.age].concat(all.filter(a => a !== S.age)) : all; }
  function sortBooks(bs) { const ix = b => { const i = ORDER.indexOf(b.stage); return i < 0 ? 99 : i; }; return bs.slice().sort((a, b) => ix(a) - ix(b)); }
  function booksFor(id) { const bs = BOOKS().filter(b => b.stage === id), ord = bandOrder(); return bs.sort((a, b) => ord.indexOf(a.ages || "all") - ord.indexOf(b.ages || "all")); }
  // the stage page's shelf: this stage's books first, then the other stages' books of the reader's band, in finger order
  function shelfFor(id) {
    const own = booksFor(id), band = ADU() ? "15+" : (S.age || "9-14");
    return own.concat(sortBooks(BOOKS().filter(b => b.stage !== id && (b.ages || "all") === band)));
  }
  function vRecord() {
    const sts = ORDER.map(id => C.stages[id]);
    const rTot = sts.reduce((a, st) => a + st.readings.length, 0), rDone = sts.reduce((a, st) => a + st.readings.filter(r => S.read[r.id]).length, 0);
    const ans = S.answered || {}, qAll = Object.keys(ans).length, qOk = Object.values(ans).filter(v => v === true).length;
    const chDone = Object.keys(S.bookRead || {}).length, tkDone = Object.values(S.tasks || {}).filter(v => v === "ok").length;
    const d0 = Date.parse(today()), last = [...Array(14)].map((_, i) => new Date(d0 - (13 - i) * 864e5).toISOString().slice(0, 10)), cnt = last.map(dayCount), mx = Math.max(1, ...cnt);
    const cell = (n, k) => `<div><b dir="ltr">${esc(String(n))}</b><span>${esc(u(k))}</span></div>`;
    const mins = x => x >= 60 ? fmt(U.recMin, { n: Math.round(x / 60) }) : u("recSec");
    const RS2 = S.readSecs || {}, TT = S.taskT || {};
    const stageRec = id => {
      const st = C.stages[id], rd = st.readings.filter(r => S.read[r.id]).length, qa = st.quiz.filter(q => ans[q.id] !== undefined).length, qr = st.quiz.filter(q => ans[q.id] === true).length;
      const tks = st.tasks.map(x => ({ id: x.id, tx: t(x) })).concat([].concat(...st.degrees.filter(d => d.step).map(d => tiersOf(id, d).map(x => ({ id: x.id, tx: u(x.k) + " · " + t(d.name) })))));
      const done = tks.filter(x => S.tasks[x.id] === "ok"), bks = booksFor(id);
      return `<details class="rec"><summary><b style="color:${darker(id)}">${esc(nm(id))}</b><span class="m"><bdi>${rd}/${st.readings.length}</bdi> ${esc(u("rShort"))} · <bdi>${qa}/${st.quiz.length}</bdi> ${esc(u("qShort"))} · <bdi>${done.length}/${tks.length}</bdi> ${esc(u("tShort"))}</span></summary>
        <h3 class="h tr-h">${esc(u("storiesH"))}</h3><ul class="rec-list">${st.readings.map(r => `<li><span>${esc(t(r.title))}</span>${S.read[r.id] ? `<span class="ok">✓ ${esc(fmtShort(S.read[r.id]))}${RS2[r.id] ? " · " + esc(mins(RS2[r.id])) : ""}</span>` : `<span class="no">${esc(u("recNotRead"))}</span>`}</li>`).join("")}</ul>
        ${choicesFor(id).length ? `<h3 class="h tr-h">${esc(u("chT"))}</h3><ul class="rec-list">${choicesFor(id).map(x => `<li><span>${esc(t(x.title))}</span>${chIsDone(x) ? `<span class="ok">✓ ${esc(fmtShort(S.chs[x.id].t))}</span>` : `<span class="no">${esc(u("recNotRead"))}</span>`}</li>`).join("")}</ul>` : ""}
        <p class="sub">${esc(fmt(U.recQuiz, { a: qa, b: st.quiz.length, c: qr }))}</p>
        ${bks.length ? `<h3 class="h tr-h">${esc(u("booksH"))}</h3><ul class="rec-list">${bks.map(b => { const pr = bookProgress(b); return `<li><span>${esc(t(b.title))}</span><span class="${pr.done ? "ok" : "no"}" dir="ltr">${pr.done}/${pr.all}</span></li>`; }).join("")}</ul>` : ""}
        <h3 class="h tr-h">${esc(u("recTasks"))}</h3><ul class="rec-list">${done.length ? done.map(x => `<li><span>${esc(x.tx)}</span><span class="ok">✓${TT[x.id] ? " " + esc(fmtShort(TT[x.id])) : ""}</span></li>`).join("") : `<li><span class="no">${esc(u("recNone"))}</span></li>`}</ul></details>`;
    };
    return `<div class="wrap"><div class="st-back"><a class="back" href="#/" data-act="histback">${BK()} ${esc(u("back"))}</a></div>
      <h1 class="h" style="font-size:30px;margin:6px 0 2px">${esc(u("recT"))}</h1><p class="sub">${esc(u("recSub"))}</p>
      <section class="sec"><div class="rec-grid">${cell(actDays().size, "recDays")}${cell(monthDays(), "recStreak")}${cell(rDone + "/" + rTot, "recReads")}${cell(chDone, "recChaps")}${cell(qAll, "recAns")}${cell(qOk + (qAll ? " · " + Math.round(qOk / qAll * 100) + "%" : ""), "recRight")}${cell(tkDone, "recTasks")}${cell(fmtShort(Date.parse(S.start) || Date.now()), "recSince")}</div></section>
      <section class="sec"><h2 class="h">${esc(u("recLast14"))}</h2><div class="rec14" dir="ltr">${cnt.map((n, i) => `<i class="${n ? "" : "z"}" style="height:${Math.max(6, Math.round(n / mx * 100))}%" title="${last[i]}: ${n}"></i>`).join("")}</div></section>
      ${eveRecord()}
      <section class="sec">${ORDER.map(stageRec).join("")}</section>
      <section class="sec card">${dataBlock(true)}</section></div>`;
  }
  // Only published text in this edition. Keep the query out of storage, URLs and sync.
  const foldLibrary = s => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f\u0640\u064b-\u065f\u0670]/g, "").trim();
  function resumeBook() {
    let latest = 0, pick = "";
    for (const b of BOOKS()) {
      const next = b.chapters.findIndex((_, i) => !chRead(b, i + 1)) + 1;
      if (!next || !S.bookRead) continue;
      const last = Math.max(...b.chapters.map((_, i) => Number(S.bookRead[chKey(b, i + 1)]) || 0));
      if (last <= latest) continue;
      latest = last;
      const number = fmt(b.picture ? U.pgOf : U.chOf, { a: next, b: b.chapters.length });
      pick = `<a class="card next lib-resume" href="#/book/${encodeURIComponent(b.id)}/${next}">${IC.book}<span class="tx"><span class="m">${esc(u("libContinue"))} · ${esc(number)}</span><b>${esc(t(b.title))}</b></span><span class="arrow">→</span></a>`;
    }
    return pick;
  }
  let libraryDraft;
  function librarySearch() {
    const field = view.querySelector("#libQuery");
    if (!field) return;
    const results = view.querySelector("#libMatches"), status = view.querySelector("#libCount");
    const shelves = view.querySelector("#libShelves"), toggle = view.querySelector("#libStories");
    const age = view.querySelector("#libAge");
    let index;
    function entries() {
      const items = [];
      function add(item, href, book) {
        const title = t(item.title);
        const text = book ? item.chapters.flatMap(c => [t(c.title), t(c.body)]) : t(item.body);
        items.push({ title, href, book, ages: item.ages, heading: foldLibrary(title), text: foldLibrary([title].concat(text).flat().join(" ")) });
      }
      for (const id of ORDER) for (const r of C.stages[id].readings)
        add(r, "#/read/" + id + "/" + encodeURIComponent(r.id), false);
      for (const b of BOOKS()) add(b, "#/book/" + encodeURIComponent(b.id), true);
      return items;
    }
    function update() {
      const words = foldLibrary(field.value).split(/\s+/).filter(Boolean);
      const stories = toggle.getAttribute("aria-pressed") === "true";
      const band = age && age.value;
      libraryDraft = { profile: P.active, lang: L(), edition: ED, query: field.value, stories, band };
      shelves.hidden = stories || !!words.length || !!band;
      if (!shelves.hidden) { results.textContent = status.textContent = ""; return; }
      if (!index) index = entries();
      const matches = index.filter(x => (!stories || !x.book) &&
        (!band || !x.ages || x.ages === "all" || x.ages === band) && words.every(w => x.text.includes(w)));
      const rank = x => (words.every(w => x.heading.includes(w)) ? 0 : 3) + ageRank(x);
      matches.sort((a, b) => rank(a) - rank(b));
      status.textContent = matches.length ? u("libResults") + " (" + matches.length + ")" : u("libNone");
      results.innerHTML = matches.map(x => `<a class="next" href="${x.href}">${x.book ? IC.book : IC.story}<span class="tx"><b>${esc(x.title)}</b><span class="m">${esc(u(x.book ? "libBook" : "libStory"))}${ADU() ? "" : " · " + agesHtml(x.ages)}</span></span><span class="arrow">→</span></a>`).join("");
    }
    if (libraryDraft) {
      field.value = libraryDraft.query;
      toggle.setAttribute("aria-pressed", String(libraryDraft.stories));
      if (age) age.value = libraryDraft.band || "";
      update();
    }
    if (age) age.onchange = update;
    field.addEventListener("input", update);
    toggle.onclick = () => {
      toggle.setAttribute("aria-pressed", String(toggle.getAttribute("aria-pressed") !== "true"));
      update();
    };
  }
  // One editorial invitation per reading band. Select only from this reader's built shelf.
  function libraryPick() {
    const band = storyBand(S);
    const pick = {
      "4-8": ["zombie", "zombie-r1", "", "نادته أمّه للفطور. ما الذي جعل سامي يرفع رأسه أخيرًا؟", "Mum called Sami for breakfast. What finally made him look up?"],
      "9-14": ["monkey", "monkey-r14", "book-monkey-2", "ماذا فات هند حين ألقت نظرة واحدة على هاتفها في الحصّة؟", "What did Hind miss when she glanced at her phone in class?"],
      "15+": ["zombie", "zombie-r9", "book-zombie-2", "ظلّ زياد يتابع مجموعة الصف حتى الواحدة. أيّ رسالة فاتته؟", "Ziyad followed the class chat until one in the morning. Which message did he miss?"],
      "18+": ["monkey", "am-r1", "book-monkey-adult", "يتنقّل أيمن بين عشرين تبويبًا. ما الذي أنجزه في آخر اليوم؟", "Ayman switches between twenty tabs. What has he finished by the end of the day?"]
    }[band];
    if (!pick || builtStories !== band || ED !== edOf(S)) return "";
    const [stage, rid, art, ar, en] = pick, r = findReading(stage, rid);
    if (!r || r.ages !== band || !storyAllowed(r, r.ages, band)) return "";
    const src = art ? ART.book[art] : storyArt(stage, r);
    const rtl = L() === "ar", read = !!S.read[r.id];
    const label = rtl ? "قراءة قصيرة لفئتك" : "Short read for your age group";
    const link = read ? (rtl ? "إعادة القراءة" : "Read again") : (rtl ? "فتح القصة" : "Open story");
    return `<a class="shelf-pick" data-band="${band}" href="#/read/${stage}/${encodeURIComponent(r.id)}">
      <span class="pick-line" lang="${L()}" dir="${rtl ? "rtl" : "ltr"}">${label} · <bdi dir="ltr">${esc(storyLabel(band))}</bdi></span>
      <b class="pick-title">${esc(t(r.title))}</b>
      <span class="pick-hook">${esc(rtl ? ar : en)}</span>
      <span class="pick-link">${link} <span aria-hidden="true">${rtl ? "←" : "→"}</span></span>
      <img src="${esc(src)}" alt="" decoding="async">
    </a>`;
  }

  function vLibrary() {
    if (!C.books.length && booksState !== "ready") return booksWait();
    return `<div class="wrap"><div class="st-back"><a class="back" href="#/" data-act="histback">${BK()} ${esc(u("back"))}</a></div><h1 class="h" style="font-size:30px;margin:6px 0 2px">${esc(u("libT"))}</h1><div class="lib-tools">
        <label>${svgI('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>')}<input id="libQuery" type="search" autocomplete="off" maxlength="96" spellcheck="false" aria-label="${esc(u("libQuery"))}" placeholder="${esc(u("libQuery"))}"></label>
        ${ADU() ? "" : `<select id="libAge" aria-label="${esc(u("ages"))}"><option value="">${esc(u("agesAll"))}</option>${BANDS.filter(a => a !== "all").map(a => `<option dir="ltr" value="${a}">${storyLabel(a)}</option>`).join("")}</select>`}
        <button id="libStories" type="button" aria-pressed="false">${esc(u("libStories"))}</button></div>
      <p id="libCount" role="status"></p><div id="libMatches"></div>
      <div id="libShelves">${resumeBook()}${libraryPick()}
      <h2 class="h books-heading">${L() === "ar" ? "كتب بفصول" : "Chapter books"}</h2>
      <p class="sub">${L() === "ar" ? "قد يظهر الكتاب نفسه في أكثر من فئة عمرية. العلامات على الغلاف تُظهر الفصول التي قرأتها أنت." : "A shared book appears in more than one age group. The marks on its cover show your own progress."}</p>
      ${BOOKS().length ? bandOrder().map(band => { const bs = sortBooks(BOOKS().filter(b => (b.ages || "all") === band)); return bs.length ? `<section class="sec shelf-band"><h2 class="h">${ADU() ? esc(u("edAdult")) : band === "all" ? esc(u("agesAll")) : `${L() === "ar" ? "وسم الكتب" : "Book age label"} · ${agesHtml(band)}`}</h2><div class="shelf">${bs.map(b => bookCover(b)).join("")}</div></section>` : ""; }).join("") : `<p class="sub">${esc(u("libEmpty"))}</p>`}</div></div>`;
  }
  const booksWait = () => `<div class="wrap"><p class="sub center" style="margin-top:40px">${esc(u("loading"))}</p></div>`;
  function vBook(bid) {
    const b = bookOf(bid); if (!b) return booksState === "ready" ? vMissing() : booksWait();
    const pr = bookProgress(b), next = b.chapters.findIndex((c, i) => !(S.bookRead && S.bookRead[chKey(b, i + 1)]));
    return `<div class="wrap"><a class="back" href="${C.stages[b.stage] ? "#/stage/" + b.stage : "#/library"}">${BK()} ${esc(C.stages[b.stage] ? nm(b.stage) : u("libT"))}</a>
      <h1 class="vh">${esc(t(b.title))}</h1>
      <div class="book-hero">${bookCover(b, true)}</div>
      <p class="sub center">${esc(fmt(u(b.picture ? "bookProgP" : "bookProg"), { a: pr.done, b: pr.all }))}</p>
      <a class="btn block" href="#/book/${encodeURIComponent(b.id)}/${next < 0 ? 1 : next + 1}">${esc(u(next < 0 ? "bookAgain" : pr.done ? "bookCont" : "bookStart"))}</a>
      <ol class="chapters">${b.chapters.map((c, i) => { const done = S.bookRead && S.bookRead[chKey(b, i + 1)], qs = c.quiz || [], ok = qs.filter(q => S.answered[q.id] === true).length;
        if (!chOpen(b, i + 1)) return `<li class="locked"><span class="chrow" aria-disabled="true"><span class="cn">${i + 1}</span><span class="tx"><b>${esc(t(c.title))}</b><span class="m">${esc(u(b.picture ? "pgLocked" : "chLocked"))}</span></span></span></li>`;
        return `<li class="${!done && i === next ? "cur" : ""}"><a href="#/book/${encodeURIComponent(b.id)}/${i + 1}"><span class="cn">${done ? "✓" : i + 1}</span><span class="tx"><b>${esc(t(c.title))}</b>
          <span class="m">${done ? esc(u("read")) : ""}${qs.length ? `${done ? " · " : ""}${esc(fmt(U.bookQ, { a: ok, b: qs.length }))}` : ""}</span></span><span class="arrow">→</span></a></li>`; }).join("")}</ol>
      ${familyBlock(b)}
      <a class="card next" href="#/library" style="margin-top:14px"><span class="tx"><b>${esc(u("libT"))}</b><span class="m">${BOOKS().length}</span></span><span class="arrow">→</span></a></div>`;
  }
  function familyBlock(b) {
    const f = b.family; if (!f || !(Array.isArray(f.q) && f.q.length || f.act)) return "";
    return `<details class="family"><summary>${esc(u("famTalk"))}</summary>
      ${Array.isArray(f.q) && f.q.length ? `<ol>${f.q.map(q => `<li>${esc(t(q))}</li>`).join("")}</ol>` : ""}
      ${f.act ? `<p class="fam-act"><b>${esc(u("famAct"))}:</b> ${esc(t(f.act))}</p>` : ""}</details>`;
  }
  let BQ = {}; // book question state by id: {sq, picked}
  function vChapter(bid, n) {
    const b = bookOf(bid); if (!b) return booksState === "ready" ? vMissing() : booksWait();
    const k = Math.max(1, Math.min(+n || 1, b.chapters.length)), c = b.chapters[k - 1];
    if (!chOpen(b, k)) { const f = b.chapters.findIndex((x, i) => !chRead(b, i + 1)) + 1 || 1;
      return `<div class="wrap article chapter"><div class="reader-bar"><a class="back" href="#/book/${encodeURIComponent(b.id)}">${BK()} ${esc(t(b.title))}</a></div>
        <div class="card gate"><p>${esc(fmt(U[b.picture ? "pgGate" : "chGate"], { n: f }))}</p><a class="btn block" href="#/book/${encodeURIComponent(b.id)}/${f}">${esc(fmt(U[b.picture ? "pgGo" : "chGo"], { n: f }))}</a></div></div>`; }
    const body = (c.body && t(c.body)) || [], qs = c.quiz || [];
    const rs = readSess("c:" + chKey(b, k), body); if (S.bookRead && S.bookRead[chKey(b, k)]) rs.done = true;
    const qHtml = qs.map(q0 => {
      const st = BQ[q0.id] || (BQ[q0.id] = { sq: shuffleQ(q0), picked: null }), q = st.sq, ans = st.picked != null, ok = ans && st.picked === q.correct;
      return `<div class="dg q"><p class="qtext" style="font-size:calc(18px * var(--k))">${esc(t(q.q))}</p><div class="opts">${q.options.map((op, i) => {
        let cl = ""; if (ans) cl = i === q.correct ? "right" : i === st.picked ? "wrong" : "dim";
        return `<button class="opt ${cl}" data-act="bpick" data-q="${esc(q0.id)}" data-s="${esc(b.stage)}" data-i="${i}" ${ans ? "disabled" : ""}><span class="l">${(L() === "ar" ? "أبجده" : "ABCDE")[i]}</span><span>${esc(t(op))}</span></button>`; }).join("")}</div>
        ${ans ? `<div class="fb ${ok ? "ok" : "no"}" role="status"><b>${esc(u(ok ? "right" : "wrong"))}</b>${q.why ? `<p>${esc(t(q.why))}</p>` : ""}${S.answered[q0.id] !== undefined && st.again ? `<p class="m">${esc(u("already"))}</p>` : ""}</div>` : ""}</div>`; }).join("");
    const nextHref = k < b.chapters.length ? `#/book/${encodeURIComponent(b.id)}/${k + 1}` : `#/book/${encodeURIComponent(b.id)}`;
    if (b.picture) return `<div class="wrap article chapter picbook" style="--fs:${S.fs}px">
      <div class="reader-bar"><a class="back" href="#/book/${encodeURIComponent(b.id)}">${BK()} ${esc(t(b.title))}</a>
        <div class="fsz" role="group" aria-label="${esc(u("textSize"))}">${ttsBtn(chAid(b, k), 1, body.length)}<button data-act="fs" data-d="-2" aria-label="${esc(u("fsDown"))}">A−</button><button data-act="fs" data-d="2" aria-label="${esc(u("fsUp"))}">A+</button></div></div>
      <div class="pb-page"><p class="pb-n">${esc(fmt(U.pgOf, { a: k, b: b.chapters.length }))}</p>
        ${symImg(b.stage, "pb-art")}
        <h1 class="h">${esc(t(c.title))}</h1>
        <div class="body">${bodyHtml(chAid(b, k), body)}</div><div class="read-end"></div>${readStat(rs)}</div>
      ${qs.length ? `<section class="sec ch-q"><h2 class="h" style="font-size:21px">${esc(u(qs.length === 1 ? "pgQ" : "chQ"))}</h2>${qHtml}</section>` : ""}
      <div class="pb-dots" aria-hidden="true">${b.chapters.map((x, i) => `<i class="${i + 1 === k ? "on" : S.bookRead && S.bookRead[chKey(b, i + 1)] ? "done" : ""}"></i>`).join("")}</div>
      <a class="btn block" id="nextCh" style="margin-top:12px" href="${nextHref}" ${rs.done || k >= b.chapters.length ? "" : 'aria-disabled="true" tabindex="-1"'}>${esc(u(k < b.chapters.length ? "pgNext" : "chDone"))}</a></div>`;
    return `<div class="wrap article chapter" style="--fs:${S.fs}px">
      <div class="reader-bar"><a class="back" href="#/book/${encodeURIComponent(b.id)}">${BK()} ${esc(t(b.title))}</a>
        <div class="fsz" role="group" aria-label="${esc(u("textSize"))}">${ttsBtn(chAid(b, k), 1, body.length)}<button data-act="fs" data-d="-2" aria-label="${esc(u("fsDown"))}">A−</button><button data-act="fs" data-d="2" aria-label="${esc(u("fsUp"))}">A+</button></div></div>
      <p class="meta" style="margin:0"><span>${esc(fmt(U.chOf, { a: k, b: b.chapters.length }))}</span></p>
      <h1 class="h">${esc(t(c.title))}</h1>
      <div class="body">${bodyHtml(chAid(b, k), body)}</div><div class="read-end"></div>${readStat(rs)}
      ${qs.length ? `<section class="sec ch-q"><h2 class="h" style="font-size:21px">${esc(u(qs.length === 1 ? "chQ1" : "chQ"))}</h2>${qHtml}</section>` : ""}
      <a class="btn block" id="nextCh" style="margin-top:16px" href="${nextHref}" ${rs.done || k >= b.chapters.length ? "" : 'aria-disabled="true" tabindex="-1"'}>${esc(u(k < b.chapters.length ? "chNext" : "chDone"))}</a></div>`;
  }
  function shuffleQ(q) {
    const order = q.options.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    return Object.assign({}, q, { options: order.map(i => q.options[i]), correct: order.indexOf(q.correct) });
  }
  let QZ = null; // {key, list, i, picked, right, moves}
  // Within the eligible questions, put teen-specific readings ahead of shared ones.
  function teenQuiz(id, list, rid) {
    if (rid || GRP(S) !== "teen") return list;
    const rank = q => findReading(id, q.readingId)?.ages === "15+" ? 0 : 1;
    return list.slice().sort((a, b) => rank(a) - rank(b));
  }
  function vQuiz(id, rid) {
    const st = C.stages[id]; if (!st) return vMissing();
    const item = rid && findReading(id,rid);
    if (item?.sceneId) {
      if (!currentScene(item)) return vMissing();
      const live = QZ?.key === activeStories + "/" + id + "/" + rid;
      if (!live && !st.quiz.some(q => q.readingId === rid && !finishedQ(q))) {
        if (S.read[rid]) return vReader(id,rid);
        return `<div class="wrap"><a class="back" href="#/stage/${id}">${BK()} ${esc(nm(id))}</a>
          <p>${L() === "ar" ? "أجبت عن الأسئلة. بقيت قراءة القصة." : "Questions answered. The story is still unread."}</p>
          <a class="btn block" href="#/read/${id}/${encodeURIComponent(rid)}">${esc(t(item.title))}</a></div>`;
      }
    }
    if (rid && !findReading(id, rid)) return vMissing();
    quizState(id, rid);
    const list = QZ.list;
    if (!list.length) return `<div class="wrap"><a class="back" href="#/stage/${id}">${BK()} ${esc(nm(id))}</a><p>${esc(u("noQuiz"))}</p></div>`;
    if (QZ.i >= list.length) {
      const lt = rid && !ADU() ? loopTask(id, findReading(id, rid)) : null;
      if (lt) return `<div class="wrap loopend"><a class="back" href="#/stage/${id}">${BK()} ${esc(nm(id))}</a>
        <p class="lp-res"><b>${esc(u("result"))}</b> <bdi dir="ltr">${QZ.right} / ${list.length}</bdi></p>
        ${taskCard(id, lt)}
        ${S.tasks[lt.id] === "ok" ? `<a class="btn block" style="margin-top:16px" href="#/">${esc(u("toNext"))}</a>` : ""}
        <div class="row" style="margin-top:10px">${item?.sceneId ? `<a class="btn ghost" href="#/read/${id}/${encodeURIComponent(rid)}">${L() === "ar" ? "العودة إلى القصة" : "Back to story"}</a>` : `<button class="btn ghost" data-act="qagain">${esc(u("again"))}</button>`}</div></div>`;
      return `<div class="wrap"><a class="back" href="#/stage/${id}">${BK()} ${esc(nm(id))}</a>
        <h1 class="h" style="font-size:30px;margin:10px 0 4px">${esc(u("result"))}</h1>
        <p style="font-size:20px;margin:0" dir="ltr" class="${L() === "ar" ? "" : ""}">${QZ.right} / ${list.length}</p>
        <p class="jline"><b>${esc(fing(id))}</b> ${jointDots(id)} ${esc(jointText(id))}</p>
        <p class="sub">${esc(u("jHow"))}</p>
        ${(() => { const nr = nextReading(id, rid); return nr ? `<a class="btn block" style="margin-top:18px" href="#/read/${id}/${encodeURIComponent(nr.id)}">${esc(u("nextRead"))}: ${esc(t(nr.title))}</a>` : `<a class="btn block" style="margin-top:18px" href="#/tasks">${esc(u("toMission"))}</a>`; })()}
        <div class="row" style="margin-top:10px"><button class="btn ghost" data-act="qagain">${esc(u("again"))}</button><a class="btn ghost" href="${HANDH()}">${esc(u("meTab"))}</a></div></div>`;
    }
    const q = list[QZ.i], ans = QZ.picked != null, ok = ans && QZ.picked === q.correct;
    const reading = findReading(id,q.readingId);
    let passage = "";
    if (reading?.sceneId) {
      const source = reading.stageText, lines = source?.body?.[L()];
      if (!currentScene(reading) || !Array.isArray(lines) || !lines.length || !source?.title?.[L()]) return vMissing();
      passage = '<details class="card stage-text"><summary>' + (L() === "ar" ? "اقرأ نصّ السؤال كاملًا" : "Read the full passage") +
        '</summary><h2>' + esc(source.title[L()]) + '</h2>' + lines.map(line => '<p>' + esc(line) + '</p>').join("") + '</details>';
    }
    const sitType = q.type === "situation";
    return `<div class="wrap"><a class="back" href="#/stage/${id}">${BK()} ${esc(nm(id))}</a>
      <h1 class="vh">${esc(u("quiz"))}: ${esc(nm(id))}</h1>
      <div class="qhead"><span class="qtype ${sitType ? "sit" : ""}">${esc(u(sitType ? "sit" : "comp"))}</span><span dir="ltr">${QZ.i + 1} / ${list.length}</span></div>
      <div class="progress"><i style="width:${(QZ.i + (ans ? 1 : 0)) / list.length * 100}%"></i></div>
      ${passage || (() => { const r = findReading(id, q.readingId); return r ? `<a class="qsrc" href="#/read/${id}/${encodeURIComponent(r.id)}">${IC.story}<span>${esc(u("qSrc"))}:</span> <b>${esc(t(r.title))}</b></a>` : ""; })()}
      <p class="qtext"${passage ? ' style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:none;height:auto;display:block;overflow:visible"' : ""}>${esc(t(q.q))}</p>
      <div class="opts">${q.options.map((op, i) => {
        let c = ""; if (ans) c = i === q.correct ? "right" : i === QZ.picked ? "wrong" : "dim";
        return `<button class="opt ${c}" data-act="pick" data-i="${i}" ${ans ? "disabled" : ""}><span class="l">${(L() === "ar" ? "أبجده" : "ABCDE")[i]}</span><span>${esc(t(op))}</span></button>`;
      }).join("")}</div>
      ${ans ? `<div class="fb ${ok ? "ok" : "no"}" role="status"><b>${esc(u(ok ? "right" : "wrong"))}</b><p>${esc(t(q.why))}</p>
        <div class="delta">${QZ.again ? esc(u("already")) : ""}</div></div>
        <button class="btn block" style="margin-top:14px" data-act="qnext">${esc(u(QZ.i + 1 < list.length ? "next" : "finish"))}</button>` : ""}
    </div>`;
  }
  /* ---------- personal daily tasks (placeholder set) ---------- */
  const MYSUG = [
    { s: "human", ar: "أرتّب سريري", en: "Make my bed" }, { s: "sabiq", ar: "أصلي الصلاة في وقتها", en: "Pray on time" },
    { s: "zombie", ar: "أقول «بسم الله» قبل الأكل", en: "Say Bismillah before eating" }, { s: "sabiq", ar: "أساعد في البيت قبل أن يُطلب مني", en: "Help at home before being asked" },
    { s: "zombie", ar: "أطفئ الشاشة في وقتها", en: "Turn off the screen on time" }, { s: "pig", ar: "أشارك شيئًا أحبه", en: "Share something I like" },
    { s: "monkey", ar: "أتكلم بصوت هادئ", en: "Speak in a calm voice" }, { s: "human", ar: "أقرأ قراءة اليوم", en: "Do today's reading" }
  ];
  const MYSUG_A = [
    { s: "zombie", ar: "أضع الهاتف بعيدًا عن السرير قبل النوم", en: "Put the phone away from the bed before sleep" }, { s: "sabiq", ar: "أصلي الصلاة في أول وقتها", en: "Pray at the start of its time" },
    { s: "zombie", ar: "أذكر الله في الطريق إلى العمل", en: "Remember Allah on the way to work" }, { s: "human", ar: "أتصل بوالديّ أو بأحد أرحامي", en: "Call my parents or a relative" },
    { s: "monkey", ar: "أنهي مهمة واحدة قبل أن أبدأ غيرها", en: "Finish one task before starting another" }, { s: "pig", ar: "أتصدق بشيء ولو قليل", en: "Give something in charity, however little" },
    { s: "human", ar: "أؤدي عملي اليوم بإتقان", en: "Do today's work with care" }
  ];
  const SUGS = () => (ADU() ? MYSUG_A : MYSUG);
  let myStage = "";
  const dayKey = ts => ymd(new Date(ts));
  const myList = () => (Array.isArray(S.my) ? S.my : []);
  const myDoneOn = d => (S.myDone && S.myDone[d]) || {};
  function myCounts(d) { const l = myList(), dn = myDoneOn(d); return { a: l.filter(x => dn[x.id]).length, b: l.length }; }
  function myAdd(tx, st) {
    tx = String(tx || "").replace(/[<>{}\u0000-\u001f]/g, "").trim().slice(0, 60); if (!tx) return false;
    S.my = myList().concat([{ id: "m" + Date.now().toString(36), tx, s: C.stages[st] ? st : "" }]).slice(0, 20); return true;
  }
  const SHORT = { zombie: ["الزومبي", "Zombie"], pig: ["الخنزير", "Pig"], monkey: ["القرد", "Monkey"], human: ["الآدمية", "Humanity"], sabiq: ["السابق", "Racing ahead"] };
  const sNm = k => SHORT[k][L() === "ar" ? 0 : 1];
  function chkRow(o) {
    return `<li class="${o.on ? "on" : ""}${o.cls ? " " + o.cls : ""}"><button class="mychk" data-act="${o.act}" ${o.data} aria-pressed="${!!o.on}" ${o.lock ? "disabled" : ""}><span class="box">${o.on ? "✓" : ""}</span><span class="grow">${o.tag ? `<span class="ttag">${esc(o.tag)}</span>` : ""}${esc(o.tx)}</span>${o.s ? `<span class="bullet" style="background:${G[o.s].color};margin:0" title="${esc(sNm(o.s))}"></span>` : ""}</button>${o.del ? `<button class="mydel" data-act="mydel" data-i="${esc(o.del)}" aria-label="${esc(u("myDel"))}">×</button>` : ""}</li>`;
  }
  function todayList() {
    const l = myList(), dn = myDoneOn(today()), m = todaysMission(), used = new Set(l.map(x => x.tx));
    const sugs = SUGS().filter(x => !used.has(t(x))).slice(0, 6);
    const rows = [], here = u("startHere"); let nextSet = false;
    const nx = pending => { if (!pending || nextSet) return false; nextSet = true; return true; }; // the first thing not done yet is marked «ابدأ هنا»
    // adult edition (owner's decision, 27 Nov 2026): today's reading, the stage's task, one's own items (with the field to add
    // them), the running challenges, and the evening question last. Today's reading counts once the reading is recorded
    const wf = ADU() ? wirdFinger() : null, wr = wf ? wirdOf(wf) : null, wrOk = !!(wr && isToday(S.read[wr.id]));
    if (wr) { const n1 = nx(!wrOk);
      rows.push(`<li class="${wrOk ? "on" : ""} wread${n1 ? " next" : ""}"><a class="mychk" href="#/today"><span class="box">${wrOk ? "✓" : ""}</span><span class="grow"><span class="ttag">${esc((n1 ? here + " · " : "") + u("wirdK") + " · " + fing(wf))}</span>${esc(t(wr.title))}</span><span class="bullet" style="background:${G[wf].color};margin:0" title="${esc(sNm(wf))}"></span></a></li>`); }
    else if (wf) rows.push(`<li class="wread"><a class="mychk" href="#/today"><span class="box"></span><span class="grow"><span class="ttag">${esc(u("wirdK"))}</span>${esc(u("wirdAll"))}</span></a></li>`);
    // children and teens: the story of the day and the story's home task, as on the card above (first-visit audit, 3 Dec 2026)
    const trail = m?.id === "human-t2", kf = trail ? "human" : ADU() ? null : curFinger(), kr = trail ? promiseStory() : kf ? kidStory(kf) : null, krOk = !!(kr && isToday(S.read[kr.id])), pt = planTask(m), ptOk = !!(pt && S.tasks[pt.tk.id] === "ok");
    if (kr) { const n1 = nx(!krOk); rows.push(`<li class="${krOk ? "on" : ""} kread${n1 ? " next" : ""}"><a class="mychk" href="#/read/${kf}/${encodeURIComponent(kr.id)}"><span class="box">${krOk ? "✓" : ""}</span><span class="grow"><span class="ttag">${esc((n1 ? here + " · " : "") + u("kidStoryK") + " · " + fing(kf))}</span>${esc(t(kr.title))}</span><span class="bullet" style="background:${G[kf].color};margin:0" title="${esc(sNm(kf))}"></span></a></li>`); }
    if (pt) { const n1 = nx(!ptOk); rows.push(chkRow({ act: "tdid", data: `data-s="${pt.s}" data-t="${esc(pt.tk.id)}"`, on: ptOk, lock: ptOk, tx: t(pt.tk) + (weekTask(pt.tk.id) && !ptOk ? " · " + weekStatus(pt.tk.id) : ""), tag: (n1 ? here + " · " : "") + u("tkT"), s: pt.s, cls: n1 ? "next" : "" })); }
    if (m && C.stages[m.stage]) { const nm1 = nx(!S.tasks[m.id]); rows.push(chkRow({ act: "dailydid", data: `data-s="${m.stage}" data-t="${esc(m.id)}"`, on: S.tasks[m.id] === "ok", lock: S.tasks[m.id] === "ok", tx: t(m), tag: (nm1 ? here + " · " : "") + u("tMission"), s: m.stage, cls: "mis" + (nm1 ? " next" : "") })); }
    l.forEach(x => { const n1 = nx(!dn[x.id]); rows.push(chkRow({ act: "mytog", data: `data-i="${esc(x.id)}"`, on: dn[x.id], tx: x.tx, s: x.s || "", del: x.id, tag: n1 ? here : "", cls: n1 ? "next" : "" })); });
    const eve = wf && wirdRevQ(wf) ? 1 : 0, eOk = eve && wirdEveDone() ? 1 : 0;
    const act = activeTiers(), c = myCounts(today()), mOk = m && S.tasks[m.id] === "ok" ? 1 : 0;
    const tot = c.b + (m ? 1 : 0) + act.length + (wr ? 1 : 0) + eve + (kr ? 1 : 0) + (pt ? 1 : 0), done = c.a + mOk + act.filter(a => trHas(a.x.id)).length + (wrOk ? 1 : 0) + eOk + (krOk ? 1 : 0) + (ptOk ? 1 : 0);
    const actNext = nextSet ? null : (act.find(a => !trHas(a.x.id)) || null);
    const allDone = tot && done >= tot ? `<p class="alldone">${esc(u("todayAll"))}</p>` : "";
    return `<section class="sec card my"><div class="dash-h">${wnH(1, "tTodayT")}<b class="m" dir="ltr">${done}/${tot}</b></div>
      <ul class="mylist">${rows.join("")}</ul>
      ${ADU() ? "" : activeBlock(act, actNext) + allDone}
      <div class="myadd"><input id="myNew" type="text" maxlength="60" autocomplete="off" placeholder="${esc(u("myPh"))}" aria-label="${esc(u("myPh"))}"><button class="small-btn dark" data-act="myadd">${esc(u("myAdd"))}</button></div>
      <details class="myopts"><summary>${esc(u("tMore"))}</summary>
        <div class="fpick mylink"><span class="m">${esc(u("myLink"))}</span><button class="tog ${!myStage ? "on" : ""}" data-act="mystage" data-s="" aria-pressed="${!myStage}">${esc(u("myNone"))}</button>${ORDER.map(k => `<button class="tog ${myStage === k ? "on" : ""}" data-act="mystage" data-s="${k}" aria-pressed="${myStage === k}"><i class="dotc" style="background:${G[k].color}"></i>${esc(sNm(k))}</button>`).join("")}</div>
        ${sugs.length ? `<div class="mysug">${sugs.map(x => `<button class="tog" data-act="mysug" data-i="${SUGS().indexOf(x)}">+ ${esc(t(x))}</button>`).join("")}</div>` : ""}
      </details>
      ${ADU() ? activeBlock(act, actNext) + (eve ? `<h3 class="h tr-h weve-h">${eOk ? "✓ " : ""}${esc(u("wirdRevH"))}</h3>${TF_EVE ? `<p class="sub">${esc(t(wirdRevQ(wf).q))}</p>` : wirdRevBox(wf, true)}` : "") + allDone : ""}</section>`;
  }
  const tiersOf = (id, d) => { const b = (C.stages[id].adult ? "a-" : "") + id + "-d" + (C.stages[id].degrees.indexOf(d) + 1); return [["s", d.step, "tierStep"], ["w", d.week, "tierWeek"], ["h", d.habit, "tierHabit"]].filter(x => x[1]).map(x => ({ id: b + x[0], tx: x[1], k: x[2] })); };
  const trDays = id => (S.tr && S.tr[id]) || [];
  const trHas = id => trDays(id).includes(today());
  function trStreak(id) {
    const set = new Set(trDays(id)); let n = 0, d = Date.parse(today());
    if (!set.has(today())) d -= 864e5;
    while (set.has(new Date(d).toISOString().slice(0, 10))) { n++; d -= 864e5; }
    return n;
  }
  function tierRow(id, x, open, tag, next) {
    const on = S.tasks[x.id] === "ok";
    if (x.k === "tierStep" || !open || (on && x.k === "tierWeek"))
      return chkRow({ act: "tdid", data: `data-s="${id}" data-t="${esc(x.id)}"`, on, lock: on || !open, tx: t(x.tx), tag, cls: !on && !open ? "locked" : next ? "next" : "" });
    const td = trHas(x.id), btn = `<button class="trbtn ${td ? "on" : ""}" data-act="trday" data-s="${id}" data-t="${esc(x.id)}" data-k="${x.k === "tierWeek" ? "w" : "h"}" aria-pressed="${td}">${esc(u(td ? "trDoneToday" : "trToday"))}</button>`;
    let meta;
    if (x.k === "tierWeek") { const n = Math.min(7, trDays(x.id).length); meta = `<span class="dots7" aria-label="${esc(fmt(U.trOf, { n }))}">${[...Array(7)].map((_, i) => `<i class="${i < n ? "f" : ""}"></i>`).join("")}<em>${esc(fmt(U.trOf, { n }))}</em></span>`; }
    else meta = `<span class="trmeta">${esc(fmt(U.trHabitMeta, { s: trStreak(x.id), a: trDays(x.id).length }))}</span>`;
    return `<li class="tr ${td ? "on" : ""}${next ? " next" : ""}"><div class="grow"><span class="ttag">${esc(tag)}</span><span class="trtx">${esc(t(x.tx))}</span>${meta}</div>${btn}</li>`;
  }
  function activeTiers() {
    const out = [];
    ORDER.forEach(s => C.stages[s].degrees.forEach(d => {
      if (!d.step) return; const ts = tiersOf(s, d), st = ts[0], w = ts.find(x => x.k === "tierWeek"), h = ts.find(x => x.k === "tierHabit");
      if (w && S.tasks[st.id] === "ok" && S.tasks[w.id] !== "ok") out.push({ s, d, x: w });
      else if (h && w && S.tasks[w.id] === "ok") out.push({ s, d, x: h });
    }));
    return out;
  }
  function activeBlock(act, nx) {
    return `<h3 class="h tr-h">${esc(u("trActive"))}</h3>${act.length ? `<p class="sub tiers-sub">${esc(u("trActiveSub"))}</p><ul class="mylist">${act.map(a => tierRow(a.s, a.x, true, (a === nx ? u("startHere") + " · " : "") + u(a.x.k) + " · " + t(a.d.name), a === nx)).join("")}</ul>` : `<p class="sub tiers-sub">${esc(u("trNone"))}</p>`}`;
  }
  function stepStrip(id) {
    const st = C.stages[id], ar = L() === "ar", num = n => ar ? "٠١٢٣٤٥٦٧٨٩"[n] : String(n);
    const nd = st.degrees.length, rd = st.readings.filter(r => S.read[r.id]).length, qa = st.quiz.filter(q => S.answered[q.id] !== undefined).length, nb = booksFor(id).length;
    const it = [[`#/stage/${id}/learn`, "stepLearn", nd === 2 ? u("nTraits2") : fmt(U.nTraits, { n: nd }), ""],
      [`#/stage/${id}/read`, "stepRead", (nb ? (nb === 1 ? u("oneBook") : fmt(U.nBooks, { n: nb })) + " · " : "") + `${rd}/${st.readings.length}`, ""],
      [`#/stage/${id}/quiz`, "stepQuiz", `${qa}/${st.quiz.length}`, ""]];
    return `<nav class="steps4 three" aria-label="${esc(u("navSteps"))}">${it.map(([h, k, m, c], i) => `<a class="${c}" href="${h}"><i>${num(i + 1)}</i><b>${esc(u(k))}</b><span dir="auto">${esc(m)}</span></a>`).join("")}</nav>`;
  }
  const numL = n => (L() === "ar" ? String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]) : String(n));
  const wnH = (n, key, tag) => `<${tag || "h2"} class="h wn"><i aria-hidden="true">${numL(n)}</i>${esc(u(key))}</${tag || "h2"}>`;
  function stageCount(id) {
    const st = C.stages[id], ids = st.tasks.map(x => x.id).concat(...st.degrees.filter(d => d.step).map(d => tiersOf(id, d).map(x => x.id)));
    return { ok: ids.filter(x => S.tasks[x] === "ok").length, all: ids.length };
  }
  // what to do now in a stage: the first general task not done, then each trait's first open level
  function nextTask(id) {
    const st = C.stages[id], g = st.tasks.find(x => S.tasks[x.id] !== "ok"); if (g) return g.id;
    for (const d of st.degrees.filter(d => d.step)) { const ts = tiersOf(id, d); for (let j = 0; j < ts.length; j++) if ((j === 0 || S.tasks[ts[j - 1].id] === "ok") && S.tasks[ts[j].id] !== "ok") return ts[j].id; }
    return null;
  }
  function stageWork(id) {
    const st = C.stages[id], tk = st.tasks, ok = tk.filter(x => S.tasks[x.id] === "ok").length;
    const ix = ORDER.indexOf(id), pv = ORDER[ix - 1], nx = ORDER[ix + 1], nt = nextTask(id), here = u("startHere");
    const steps = st.degrees.filter(d => d.step);
    const tierAll = [].concat(...steps.map(d => tiersOf(id, d).map(x => x.id)));
    const review = selfcheckBlock(id, false) + signsBlock(id);
    let n = 0;
    return `<section class="sec card"><div class="dash-h">${wnH(++n, "tStageTasks")}<b class="m" dir="ltr">${ok}/${tk.length}</b></div>
        <ul class="mylist">${tk.map(x => chkRow({ act: "tdid", data: `data-s="${id}" data-t="${esc(x.id)}"`, on: S.tasks[x.id] === "ok", lock: S.tasks[x.id] === "ok", tx: t(x), tag: x.id === nt ? here : "", cls: x.id === nt ? "next" : "" })).join("")}</ul></section>
      ${steps.length ? `<section class="sec card tiers"><div class="dash-h">${wnH(++n, "tSteps")}<b class="m" dir="ltr">${tierAll.filter(x => S.tasks[x] === "ok").length}/${tierAll.length}</b></div>
        <p class="sub tiers-sub">${esc(u("tiersSub"))}</p>
        ${steps.map(d => `<div class="trait-t" id="tr-t${st.degrees.indexOf(d)}"><b>${esc(t(d.name))}</b>${d.turnName ? `<span class="turn">${esc(fmt(U.turnTo, { x: t(d.turnName) }))}</span>` : ""}</div>
        <ul class="mylist">${tiersOf(id, d).map((x, j, a) => tierRow(id, x, j === 0 || S.tasks[a[j - 1].id] === "ok", (x.id === nt ? here + " · " : "") + u(x.k), x.id === nt)).join("")}</ul>`).join("")}</section>` : ""}
      ${review ? `<section class="sec card">${wnH(++n, "wReview")}${review}</section>` : ""}
      <nav class="snav">${pv ? `<a href="${workUrl(pv)}"><span class="m">${esc(u("lower"))}</span><b>${esc(nm(pv))}</b></a>` : "<span></span>"}${nx ? `<a href="${workUrl(nx)}" class="up"><span class="m">${esc(u("higher"))}</span><b>${esc(nm(nx))}</b></a>` : "<span></span>"}</nav>`;
  }
  function stageList() {
    const sg = (ADU() ? wirdFinger() : curFinger()) || suggest().id; // the same finger as the hand's «نعمل عليه الآن»
    return `<section class="sec"><h2 class="h">${esc(u("tStagesT"))}</h2><p class="sub">${esc(u("tStagesSub"))}</p>
      <div class="stcards">${ORDER.map(k => { const c = stageCount(k);
        return `<div class="stcard${k === sg ? " sug" : ""}" style="--c:${G[k].color}"><div class="stc-h">${symImg(k, "stc-sym")}<div class="grow"><b style="color:${darker(k)}">${esc(nm(k))}</b>${k === sg ? `<span class="ttag">${esc(u("tSuggest"))}</span>` : ""}
          <span class="pfbar"><i style="width:${c.all ? c.ok / c.all * 100 : 0}%;background:${MC(k)}"></i></span></div><span class="m pfc" dir="ltr">${c.ok}/${c.all}</span></div>
          ${doors(k)}</div>`; }).join("")}</div></section>`;
  }
  /* «مهام اليوم», one thing at a time (owner's feedback, 2 Dec 2026: «غير مفهومة نهائيًا»): the first thing not done yet,
     large, with one button; when it is done the next one takes its place. The same items and the same records as the list
     (today's reading in the adult edition, the stage's task, one's own items, the running challenges, the evening question),
     whose full list and tools stay one tap away. «لاحقًا» puts an item at the end for this visit. */
  Object.assign(U, {
    tfOf: ["{a} من {b}", "{a} of {b}"], tfLater: ["لاحقًا", "Later"], tfAll: ["كل مهام اليوم", "All of today's tasks"],
    tfReadGo: ["اقرأها الآن", "Read it now"], tfReadL: ["قصة قصيرة تقرؤها في دقائق، وبعدها سؤال واحد.", "A short piece that takes a few minutes, then one question."],
    tfMisL: ["افعلها اليوم، ثم ارجع واضغط «فعلتها».", "Do it today, then come back and tap “I did it”."],
    tfMyK: ["من قائمتك", "From your list"], tfMyL: ["شيء كتبته لنفسك. اضغط حين تفعله.", "Something you wrote for yourself. Tap when it is done."],
    tfTierL: ["تمرين تكرره كل يوم حتى يصير عادة. اضغط حين تفعله اليوم.", "A practice you repeat each day until it becomes a habit. Tap when you have done it today."],
    tfDone: ["أتممت مهام اليوم", "Today's tasks are done"], tfDoneL: ["أحسنت. تابع طريقك من هنا:", "Well done. Carry on from here:"],
    tfNone: ["خطوتك الآن", "Your step now"], tfHand: ["إلى يدي", "To my hand"],
    tasksSub2: ["شيء واحد في كل مرة. أنجزه، ويظهر لك ما بعده.", "One thing at a time. Do it, and the next one appears."],
    evePlanQ0: ["قلت إنك ستفعل مهمتك اليوم. هل فعلتها؟", "You said you would do your task today. Did you do it?"],
    whoT: ["عرّفنا بصاحب الملف", "Tell us who is using it"], whoTA: ["كيف نخاطبك؟", "How should we address you?"],
    whoNote: ["يساعدنا العمر على اختيار قصص تناسبك. يمكنك المتابعة دون إجابة وتغييرها لاحقًا.", "Your age helps us choose stories for you. You can skip these questions and answer later."],
    whoNoteA: ["حتى يخاطبك التطبيق بصيغتك. يمكن تغييره من الإعدادات.", "So the app speaks to you rightly. You can change it in the settings."],
    whoGo: ["تابع", "Continue"],
    kidStoryK: ["قصة اليوم", "Today's story"], tfReadLK: ["قصة قصيرة، وبعدها أسئلة عنها، ثم مهمة صغيرة في البيت.", "A short story, then a few questions on it, then a small task at home."]
  });
  Object.assign(UF, { tfReadL: "قصة قصيرة تقرئينها في دقائق، وبعدها سؤال واحد.", tfMisL: "افعليها اليوم، ثم ارجعي واضغطي «فعلتها».", tfMyK: "من قائمتك",
    tfMyL: "شيء كتبتِه لنفسك. اضغطي حين تفعلينه.", tfTierL: "تمرين تكررينه كل يوم حتى يصير عادة. اضغطي حين تفعلينه اليوم.", tfDone: "أتممتِ مهام اليوم",
    tfDoneL: "أحسنتِ. تابعي طريقك من هنا:", tasksSub2: "شيء واحد في كل مرة. أنجزيه، ويظهر لك ما بعده.", evePlanQ0: "قلتِ إنك ستفعلين مهمتك اليوم. هل فعلتِها؟", tfReadGo: "اقرئيها الآن", whoGo: "تابعي", whoTA: "كيف نخاطبكِ؟", whoNoteA: "حتى يخاطبكِ التطبيق بصيغتكِ. يمكن تغييره من الإعدادات.", wirdOr: "أو اقرئي قصة أخرى" });
  ["tfOf", "tfLater", "tfAll", "tfReadGo", "tfReadL", "tfMisL", "tfMyK", "tfMyL", "tfTierL", "tfDone", "tfDoneL", "tfNone", "tfHand", "tasksSub2", "evePlanQ0"].forEach(k => { UA[k] = U[k]; if (UF[k]) UAF[k] = UF[k]; });
  let TF_LATER = [], TF_LAST = "", TF_EVE = false; // TF_EVE: the card shows the evening question, so the list below only names it
  const TFOK = "tazkiya-tf-open", tfOpen = () => { try { return sessionStorage.getItem(TFOK) === "1"; } catch (e) { return false; } };
  function focusItems() {
    const out = [], wf = ADU() ? wirdFinger() : null, wr = wf ? wirdOf(wf) : null, m = todaysMission(), dn = myDoneOn(today());
    if (wr) out.push({ id: "r:" + wr.id, k: "read", done: isToday(S.read[wr.id]), s: wf, r: wr });
    // children and teens (first-visit audit, 3 Dec 2026): the story of the day on their finger's path, then its home task
    const trail = m?.id === "human-t2", kf = trail ? "human" : ADU() ? null : curFinger(), kr = trail ? promiseStory() : kf ? kidStory(kf) : null;
    if (kr) out.push({ id: "r:" + kr.id, k: "read", done: isToday(S.read[kr.id]), s: kf, r: kr, href: `#/read/${kf}/${encodeURIComponent(kr.id)}` });
    const pt = planTask(m); if (pt) out.push({ id: "p:" + pt.tk.id, k: "plan", done: S.tasks[pt.tk.id] === "ok", s: pt.s, tk: pt.tk });
    if (m && C.stages[m.stage]) out.push({ id: "m:" + m.id, k: "mis", done: !!S.tasks[m.id], s: m.stage, m });
    myList().forEach(x => out.push({ id: "y:" + x.id, k: "my", done: !!dn[x.id], s: C.stages[x.s] ? x.s : "", x }));
    activeTiers().forEach(a => out.push({ id: "t:" + a.x.id, k: "tier", done: trHas(a.x.id), s: a.s, a }));
    if (wf && wirdRevQ(wf)) out.push({ id: "e:" + wf, k: "eve", done: wirdEveDone(), s: wf });
    return out;
  }
  const kidStory = f => { const rs = storyOrder(f); return rs.find(r => isToday(S.read[r.id])) || rs.find(r => !S.read[r.id]) || null; };
  function planTask(m) {
    const p = planToday(); if (!p || p.t === m?.id) return null;
    for (const s of ORDER) { const tk = C.stages[s].tasks.find(x => x.id === p.t); if (tk) return { s, tk }; }
    return null;
  }
  function focusCard() {
    const it = focusItems(), n = it.length, dn = it.filter(x => x.done).length;
    TF_LATER = TF_LATER.filter(id => it.some(x => x.id === id && !x.done));
    const open = it.filter(x => !x.done).sort((a, b) => TF_LATER.indexOf(a.id) - TF_LATER.indexOf(b.id)), x = open[0];
    const fresh = (x ? x.id : "done") !== TF_LAST; TF_LAST = x ? x.id : "done"; TF_EVE = !!(x && x.k === "eve");
    const dots = n > 1 ? `<div class="tf-dots" aria-hidden="true">${it.map(y => `<i class="${y.done ? "done" : y === x ? "on" : ""}"></i>`).join("")}</div>` : "";
    const head = (k, s) => `<div class="tf-h">${s ? `<i class="dotc" style="background:${G[s].color}"></i>` : ""}<span class="tf-k">${esc(k)}</span>${n ? `<span class="tf-n" dir="auto">${esc(fmt(u("tfOf"), { a: numL(Math.max(1, it.indexOf(x) + 1)), b: numL(n) }))}</span>` : ""}</div>${dots}`;
    const later = open.length > 1 ? `<button class="linkbtn tf-later" type="button" data-act="tflater" data-i="${esc(x.id)}">${esc(u("tfLater"))}</button>` : "";
    const wrap = (cls, inner) => `<section class="card tfocus ${cls}${fresh ? " tf-new" : ""}" aria-live="polite">${inner}</section>`;
    if (!x) {
      const k = ADU() ? null : curFinger();
      return wrap("tf-alldone", `${n ? `<p class="tf-ok" aria-hidden="true">✓</p><h2 class="tf-t">${esc(u("tfDone"))}</h2><p class="tf-l">${esc(u("tfDoneL"))}</p>` : `<div class="tf-h"><span class="tf-k">${esc(u("tfNone"))}</span></div>`}
        ${ADU() ? `<a class="btn block" href="#/me">${esc(u("tfHand"))}</a>` : nextCard(k)}`);
    }
    if (x.k === "read") return wrap("tf-read", `${head(u(x.href ? "kidStoryK" : "wirdK") + " · " + fing(x.s), x.s)}<h2 class="tf-t">${esc(t(x.r.title))}</h2><p class="tf-l">${esc(u(x.href ? "tfReadLK" : "tfReadL"))}</p>
      <a class="btn block tf-go" href="${x.href || "#/today"}">${esc(u("tfReadGo"))}</a>${later}`);
    if (x.k === "plan" && weekTask(x.tk.id)) return wrap("tf-plan", `${head(u("tkT"), x.s)}<h2 class="tf-t">${esc(t(x.tk))}</h2><a class="btn block" href="#/task/${x.s}/${x.tk.id}">${weekStatus(x.tk.id)}</a>${later}`);
    if (x.k === "plan") return wrap("tf-plan", `${head(u("tkT") + " · " + fing(x.s), x.s)}<h2 class="tf-t">${esc(t(x.tk))}</h2><p class="tf-l">${esc(u("tfMisL"))}</p>
      <button class="btn block tf-go" data-act="tdid" data-s="${x.s}" data-t="${esc(x.tk.id)}">${esc(u("did"))}</button>${later}`);
    if (x.k === "mis") return wrap("tf-mis", `${head(u("tMission") + " · " + fing(x.s), x.s)}<h2 class="tf-t">${esc(t(x.m))}</h2><p class="tf-l">${esc(u("tfMisL"))}</p>
      <button class="btn block tf-go" data-act="dailydid" data-s="${x.s}" data-t="${esc(x.m.id)}">${esc(u("did"))}</button>${later}`);
    if (x.k === "my") return wrap("tf-my", `${head(u("tfMyK"), x.s)}<h2 class="tf-t">${esc(x.x.tx)}</h2><p class="tf-l">${esc(u("tfMyL"))}</p>
      <button class="btn block tf-go" data-act="mytog" data-i="${esc(x.x.id)}">${esc(u("did"))}</button>${later}`);
    if (x.k === "tier") return wrap("tf-tier", `${head(u(x.a.x.k) + " · " + t(x.a.d.name), x.s)}<h2 class="tf-t">${esc(t(x.a.x.tx))}</h2><p class="tf-l">${esc(u("tfTierL"))}</p>
      <button class="btn block tf-go" data-act="trday" data-s="${x.s}" data-t="${esc(x.a.x.id)}" data-k="${x.a.x.k === "tierWeek" ? "w" : "h"}">${esc(u("did"))}</button>${later}`);
    return wrap("tf-eve", `${head(u("wirdRevH"), x.s)}${wirdRevBox(x.s, true)}${later}`);
  }
  function vTasks() {
    const it = focusItems(), dn = it.filter(x => x.done).length;
    return `<div class="wrap"><h1 class="h" style="font-size:30px;margin:6px 0 2px">${esc(u("tTodayT"))}</h1><p class="sub" style="margin-top:0">${esc(u("tasksSub2"))}</p>
      ${focusCard()}
      <details class="tf-all"${tfOpen() ? " open" : ""}><summary><span>${esc(u("tfAll"))}</span><b class="m" dir="ltr">${dn}/${it.length}</b></summary>${todayList()}</details>
      ${stageList()}
      ${ADU() ? `${!ACC.me && !SYNC && ACC.google && !signLater() ? accCard("home") : ""}
        ${USING_FALLBACK ? `<p class="center meta" style="margin-top:14px"><span class="ph">${esc(u("fallbackNote"))}</span></p>` : ""}
        ${homeFoot()}
        ${P.list.length > 1 ? `<p class="center profline">${esc(profPhrase(P.active, S))} · <button class="linkbtn" type="button" data-act="settings">${esc(u("famOpen"))}</button></p>` : ""}` : ""}</div>`;
  }
  function awaitBlock() {
    if (!S.parent) return "";
    const rows = [];
    ORDER.forEach(id => C.stages[id].tasks.forEach(tk => { if (S.tasks[tk.id] === "done") rows.push(taskRow(id, tk)); }));
    const m = todaysMission(), md = m && S.tasks[m.id] === "done";
    if (!rows.length && !md) return "";
    return `<section class="sec card await"><h2 class="h" style="font-size:21px;margin:0 0 6px">${esc(u("awaitT"))}</h2>${md ? missionCard(m) : ""}${rows.join("")}</section>`;
  }
  function famGlance() {
    if (!S.parent || P.list.length < 2) return "";
    return `<section class="sec card"><h2 class="h" style="font-size:21px;margin:0 0 8px">${esc(u("famGlance"))}</h2>
      <div class="famgrid">${P.list.map(id => { const st = id === P.active ? S : loadOf(id);
        return `<button class="famcell ${id === P.active ? "on" : ""}" data-act="prof" data-p="${id}">
          <span class="famhand">${handX({ side: "L", chips: false, interactive: false })}</span>
          <b>${esc(nameOf(id, st))}</b></button>`; }).join("")}</div></section>`;
  }
  let circleOff = 0;
  function circleNow() {
    if (!C.circle.length) return null;
    const days = Math.max(0, Math.floor((Date.parse(today()) - Date.parse(S.start || today())) / 864e5));
    const n = C.circle.length, i = ((Math.floor(days / 7) + circleOff) % n + n) % n;
    return { c: C.circle[i], i, n };
  }
  function readingLink(rid) {
    for (const id of ORDER) { const r = C.stages[id].readings.find(x => String(x.id) === String(rid)); if (r) return `<a class="chipl" href="#/read/${id}/${encodeURIComponent(r.id)}">${esc(t(r.title))}</a>`; }
    return "";
  }
  function circleCard() {
    const x = circleNow(); if (!x || !S.parent) return "";
    const c = x.c, steps = t(c.steps) || [];
    return `<section class="sec card circle"><div class="circle-h"><h2 class="h">${esc(u("circleT"))}</h2></div>
      <p class="sub" style="margin:2px 0 6px">${esc(fmt(U.circleWeek, { w: c.week || x.i + 1, n: x.n }))}</p>
      <h3 class="circle-t">${esc(t(c.title))}</h3>
      <ol class="circle-s">${steps.map(sx => `<li>${esc(sx)}</li>`).join("")}</ol>
      ${S.circles && S.circles["w" + (c.week || x.i + 1)] ? `<p class="circle-ok">✓ ${esc(u("circleDid"))}</p>` : `<button class="small-btn dark" style="margin-top:10px" data-act="circledone" data-w="${c.week || x.i + 1}">${esc(u("circleDone"))}</button>`}
      ${(c.uses || []).length ? `<p class="circle-u"><b>${esc(u("circleUses"))}:</b> ${(c.uses || []).map(readingLink).join(" ")}</p>` : ""}
      <div class="sign-nav" style="margin-top:8px"><button class="small-btn" data-act="circleprev" aria-label="prev">${L() === "ar" ? "\u2192" : "\u2190"}</button><span dir="ltr">${x.i + 1} / ${x.n}</span><button class="small-btn" data-act="circlenext" aria-label="next">${L() === "ar" ? "\u2190" : "\u2192"}</button></div></section>`;
  }
  function vSelf() {
    const hasSc = ORDER.some(id => (C.stages[id].selfcheck || []).length);
    if (!hasSc) return "";
    const id = scStage || LOWER.slice().sort((a, b) => S.mix[b] - S.mix[a])[0];
    return `<section class="sec card"><h2 class="h" style="font-size:21px;margin:0">${esc(u("scT"))}</h2>
      <p class="sub" style="margin:4px 0 8px">${esc(u("pickFinger"))}</p>
      <div class="fpick" style="justify-content:flex-start;margin:0 0 10px">${ORDER.map(k => `<button class="tog ${k === id ? "on" : ""}" data-act="scstage" data-s="${k}" aria-pressed="${k === id}">${esc(fing(k))}</button>`).join("")}</div>
      ${selfcheckBlock(id, false)}</section>`;
  }
  /* ---------- badges and ranks (quiet ink stamps; placeholder set) ---------- */
  const GLYPH = {
    book: '<path d="M4 6c3-1.2 5.4-1 8 .8V19c-2.6-1.8-5-2-8-.8zM20 6c-3-1.2-5.4-1-8 .8V19c2.6-1.8 5-2 8-.8z"/>',
    books: '<path d="M5 4h3v16H5zM10 4h3v16h-3zM15.2 4.6l2.9-.8 3.6 15.4-2.9.8z"/>',
    check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    hand: '<path d="M7 20c-2-2-3-4-3-7V9M8 12V5.5M11 11V4M14 11V4.8M17 12V7"/><path d="M4 9c1 0 2 1 2 2.5M17 12c0 4-2 8-6 8H7"/>',
    seal: '<circle cx="12" cy="12" r="6.5"/><path d="M9 12.2l2 2 4-4.2"/>',
    eye: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/>',
    hands5: '<circle cx="5" cy="15" r="1.6"/><circle cx="8.5" cy="10" r="1.6"/><circle cx="12" cy="7.5" r="1.6"/><circle cx="15.5" cy="10" r="1.6"/><circle cx="19" cy="15" r="1.6"/>',
    circle: '<circle cx="12" cy="7" r="2.4"/><circle cx="6.5" cy="15" r="2.4"/><circle cx="17.5" cy="15" r="2.4"/><path d="M8.5 9.5 7.6 12.6M15.5 9.5l.9 3.1M9.2 16h5.6"/>',
    moon: '<path d="M15.5 4.5a7.8 7.8 0 1 0 4 12.8 6.6 6.6 0 0 1-4-12.8z"/>',
    sun: '<circle cx="12" cy="12" r="3.6"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>'
  };
  // "I saw good" notes the family left for this profile, and the challenges the child marked done (stamps, 1 Dec 2026)
  const seenMe = () => ((F && F.seen) || []).filter(m => m && m.to === P.active && typeof m.t === "number").sort((a, b) => a.t - b.t);
  const chalDone = () => (S.chal || []).filter(e => e && e.done).sort((a, b) => (a.dt || 0) - (b.dt || 0));
  function badges() {
    const reads = Object.keys(S.read).length, right = Object.values(S.answered).filter(Boolean).length;
    const tasks = Object.values(S.tasks).filter(x => x === "ok").length, circles = Object.keys(S.circles || {}).length, revs = Object.keys(S.rev || {}).length;
    const everyFinger = ORDER.every(id => C.stages[id].readings.some(r => S.read[r.id]));
    return [
      { id: "read1", g: "book", c: "#39afc6", ok: reads >= 1, n: ["أول قراءة", "First reading"] },
      { id: "read10", g: "books", c: "#4daf89", ok: reads >= 10, n: ["عشر قراءات", "Ten readings"], p: [reads, 10] },
      { id: "q1", g: "check", c: "#e6af3f", ok: right >= 1, n: ["أول إجابة صحيحة", "First right answer"] },
      { id: "fingers", g: "hands5", c: "#987bc1", ok: everyFinger, n: ["قراءة في كل إصبع", "A reading on every finger"], p: [ORDER.filter(id => C.stages[id].readings.some(r => S.read[r.id])).length, 5] },
      { id: "t1", g: "hand", c: "#ee865b", ok: tasks >= 1, n: ["أول مهمة منجزة", "First task done"] },
      { id: "t5", g: "sun", c: "#e6af3f", ok: tasks >= 5, n: ["خمس مهام منجزة", "Five tasks done"], p: [tasks, 5] },
      { id: "my10", g: "circle", c: "#39afc6", ok: myTotal() >= 10, n: ["عشر مهام يومية", "Ten daily tasks"], p: [myTotal(), 10] },
      { id: "seen1", g: "eye", c: "#d9a21b", ok: !!seenMe().length, n: ["أول مرة رآك أحد أهلك تفعل خيرًا", "The first time someone in your family saw you do good", "أول مرة رآكِ أحد أهلكِ تفعلين خيرًا"] },
      { id: "chal1", g: "seal", c: "#987bc1", ok: !!chalDone().length, n: ["أول تحدٍّ أتممته", "The first challenge you completed", "أول تحدٍّ أتممتِه"] }
    ];
  }
  function stamp(b, i, what) {
    const rot = [-7, 4, -3, 6, -5, 3, -6, 5, -2][i % 9];
    return `<li class="stamp ${b.ok ? "on" : ""}" style="--c:${b.c};--r:${rot}deg">
      <svg viewBox="0 0 100 100" aria-hidden="true"><defs><filter id="ink${b.id}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="${i + 2}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4"/></filter></defs>
        <g filter="url(#ink${b.id})"><circle class="wash" cx="50" cy="50" r="40"/><circle class="r1" cx="50" cy="50" r="44"/><circle class="r2" cx="50" cy="50" r="37"/>
        <g class="gl" transform="translate(26 26) scale(2)">${GLYPH[b.g]}</g></g></svg>
      <span class="bn">${esc(b.n[L() === "ar" ? (GEN() === "f" && b.n[2] ? 2 : 0) : 1])}</span>${b.ok ? (typeof what === "string" ? what : badgeWhat(b.id)) : ""}</li>`;
  }
  /* decision of 26 Nov 2026: an earned stamp carries what the child actually did; no count toward the next one is shown */
  function badgeWhat(id) {
    const nth = (o, n) => { const e = Object.entries(o || {}).filter(x => typeof x[1] === "number").sort((a, b) => a[1] - b[1]); return e[Math.min(n, e.length) - 1]; };
    const find = (k, f) => { for (const s of ORDER) { const x = (C.stages[s][f] || []).find(y => y.id === k); if (x) return x; } return null; };
    const okT = Object.fromEntries(Object.entries(S.ansT || {}).filter(x => S.answered[x[0]]));
    const tkT = Object.fromEntries(Object.entries(S.taskT || {}).filter(x => S.tasks[x[0]] === "ok"));
    let txt = "", ts = 0;
    const rd = n => { const e = nth(S.read, n); if (e) { const r = find(e[0], "readings"); txt = r ? "«" + t(r.title) + "»" : ""; ts = e[1]; } };
    const tk = n => { const e = nth(tkT, n); if (e) { const x = find(e[0], "tasks"); txt = x ? t(x) : ""; ts = e[1]; } };
    const day = n => { const d = [...(new Set(Object.keys(S.myDone || {}).filter(k => Object.values(S.myDone[k]).some(Boolean))))].sort(); let k = d[Math.min(n, d.length) - 1];
      if (id === "my10") { let c = 0; k = d.find(x => (c += Object.values(S.myDone[x]).filter(Boolean).length) >= n) || d[d.length - 1]; }
      if (k) ts = new Date(k + "T12:00:00").getTime(); };
    ({ read1: () => rd(1), read10: () => rd(10), t1: () => tk(1), t5: () => tk(5), q1: () => { const e = nth(okT, 1); if (e) ts = e[1]; }, seen1: () => { const m = seenMe()[0]; if (m) { txt = m.tx || ""; ts = m.t; } },
       chal1: () => { const e = chalDone()[0]; if (e) { txt = e.tx || ""; ts = e.dt || 0; } },
       fingers: () => { const f = ORDER.map(s => Math.min(...C.stages[s].readings.map(r => typeof S.read[r.id] === "number" ? S.read[r.id] : Infinity))); const m = Math.max(...f); if (isFinite(m)) ts = m; },
       my10: () => day(10) }[id] || (() => {}))();
    const line = [txt, ts && isFinite(ts) ? fmtShort(ts) : ""].filter(Boolean).join(" · ");
    return line ? `<span class="bw">${esc(line)}</span>` : "";
  }
  /* one question a day from a story read two to seven days ago; no points, so the mix does not move (owner's decision, 1 Dec 2026) */
  function recallPick() {
    const d0 = Date.parse(today()), pool = [];
    ORDER.forEach(id => (C.stages[id].quiz || []).forEach(q => { const v = S.read[q.readingId];
      if (typeof v === "number" && Array.isArray(q.options) && q.options.length > 1) { const age = Math.round((d0 - Date.parse(dayKey(v))) / 864e5); if (age >= 2 && age <= 7) pool.push({ id, q }); } }));
    return pool.length ? pool[Math.floor(d0 / 864e5) % pool.length] : null;
  }
  function recallCard() {
    const rc = S.recall && S.recall.d === today() ? S.recall : null;
    let x = null;
    if (rc) ORDER.some(id => { const q = (C.stages[id].quiz || []).find(y => y.id === rc.q); if (q) x = { id, q }; return !!q; });
    else x = recallPick();
    if (!x) return "";
    const q = x.q, r = findReading(x.id, String(q.readingId)), pk = rc ? rc.p : null, ans = pk != null, ok = ans && pk === q.correct;
    return `<section class="sec card recall"><h2 class="h">${esc(u("rcT"))}</h2>${r ? `<p class="sub">${esc(fmt(u("rcSub"), { s: t(r.title) }))}</p>` : ""}
      <p class="rc-q">${esc(t(q.q))}</p><div class="opts">${q.options.map((op, k) => `<button class="opt ${ans ? (k === q.correct ? "right" : k === pk ? "wrong" : "") : ""}" data-act="recall" data-q="${esc(q.id)}" data-i="${k}" ${ans ? "disabled" : ""}><span class="l">${(L() === "ar" ? "أبجده" : "ABCDE")[k]}</span><span>${esc(t(op))}</span></button>`).join("")}</div>
      ${ans ? `<div class="fb ${ok ? "ok" : "no"}" role="status"><b>${esc(u(ok ? "right" : "wrong"))}</b>${q.why ? `<p>${esc(t(q.why))}</p>` : ""}</div>` : ""}</section>`;
  }
  function badgeBlock() {
    const bs = badges(), got = bs.filter(b => b.ok).length;
    return `<section class="sec"><h2 class="h">${esc(u("badgesT"))}</h2>
      <p class="sub" style="margin-top:0">${esc(u("badgesSub"))}</p>
      <ul class="stamps">${bs.map((b, i) => b.ok ? stamp(b, i) : "").join("")}</ul></section>`;
  }
  const WEEK = 7 * 864e5;
  function weekOf(st) {
    const since = Date.now() - WEEK, inW = t => typeof t === "number" ? t >= since : (typeof t === "string" && Date.parse(t) >= since - 864e5);
    const evs = (st.ev || []).filter(e => e.t >= since);
    const readStage = {}; ORDER.forEach(id => C.stages[id].readings.forEach(r => { if (inW(st.read && st.read[r.id])) readStage[id] = (readStage[id] || 0) + 1; }));
    let chapters = 0; const chStage = {};
    Object.entries(st.bookRead || {}).forEach(([k, t]) => { if (!inW(t)) return; chapters++; const b = bookOf(k.split("#")[0]); if (b) chStage[b.stage] = (chStage[b.stage] || 0) + 1; });
    const reads = Object.values(readStage).reduce((a, b) => a + b, 0) + chapters;
    const qs = evs.filter(e => e.k === "q"), tasks = evs.filter(e => e.k === "task").length;
    const circle = Object.values(st.circles || {}).some(inW);
    const net = {}; evs.filter(e => (e.k === "q" || e.k === "task") && isStage(e.s)).forEach(e => { net[e.s] = (net[e.s] || 0) + 1; });
    const most = Object.keys(net).filter(k => net[k]).sort((a, b) => Math.abs(net[b]) - Math.abs(net[a]))[0] || null;
    const active = new Set(qs.map(e => e.s).concat(evs.filter(e => e.k === "task").map(e => e.s), Object.keys(readStage), Object.keys(chStage)));
    const low = ORDER.find(id => active.has(id)) || ORDER.find(id => (st.mix[id] || 0) > 0) || ORDER[0];
    const ms = C.daily.filter(d => d.stage === low), wk = Math.floor(Date.now() / WEEK);
    const doneBooks = C.books.filter(b => { const ts = b.chapters.map((c, i) => st.bookRead && st.bookRead[chKey(b, i + 1)]); return ts.every(Boolean) && inW(Math.max(...ts)); });
    return { doneBooks, reads, qn: qs.length, right: qs.filter(e => e.ok).length, tasks, circle, most, mostN: most ? net[most] : 0, low, focus: ms.length ? ms[wk % ms.length] : null, any: !!(reads || qs.length || tasks || circle) };
  }
  function weekBlock() {
    if (!S.parent) return "";
    const cell = (n, k) => `<span><b dir="ltr">${n}</b> ${esc(u(k))}</span>`;
    return `<section class="sec card week"><h2 class="h" style="font-size:22px;margin:0 0 2px">${esc(u("wkT"))}</h2><p class="sub" style="margin:0 0 10px">${esc(u("wkSub"))}</p>
      ${P.list.map(id => { const st = id === P.active ? S : loadOf(id), w = weekOf(st);
        const moved = w.most ? `<p class="wk-line"><span class="dotc" style="background:${G[w.most].color}"></span>${esc(fmt(U.wkMoved, { f: fing(w.most), s: nm(w.most) }))}</p>` : "";
        return `<details class="wk" ${id === P.active ? "open" : ""}><summary><b>${esc(nameOf(id, st))}</b></summary>
          ${w.any ? `<div class="wk-nums">${cell(w.reads, "wkReads")}${cell(w.qn, "wkAns")}${cell(w.right, "wkRight")}${cell(w.tasks, "wkTasks")}<span>${w.circle ? "✓" : "–"} ${esc(u("wkCircle"))}</span></div>${moved}` : `<p class="sub">${esc(u("wkQuiet"))}</p>`}
          ${w.doneBooks.map(b => `<p class="wk-line wk-book">📖 ${esc(fmt(st.gender === "f" && L() === "ar" ? UF.wkBook : U.wkBook, { b: t(b.title) }))}${b.family && b.family.q && b.family.q[0] ? ` <a href="#/book/${encodeURIComponent(b.id)}">${esc(u("famTalk"))}</a>` : ""}</p>`).join("")}
          ${w.focus ? `<div class="wk-focus"><p class="m">${esc(u("wkFocus"))} · ${esc(fmt(U.wkFocusWhy, { s: fing(w.low) + " · " + nm(w.low) }))}</p><p class="wk-m">${esc(t(w.focus))}</p></div>` : ""}</details>`; }).join("")}</section>`;
  }
  function actDays() {
    const set = new Set();
    (S.ev || []).forEach(e => e.t && set.add(dayKey(e.t)));
    Object.values(S.read || {}).forEach(v => typeof v === "number" && set.add(dayKey(v)));
    Object.keys(S.myDone || {}).forEach(d => { if (Object.values(S.myDone[d]).some(Boolean)) set.add(d); });
    Object.keys(S.eve || {}).forEach(d => set.add(d));
    return set;
  }
  function dayCount(d) {
    let n = (S.ev || []).filter(e => e.t && e.k !== "mv" && dayKey(e.t) === d).length;
    n += Object.values(S.read || {}).filter(v => typeof v === "number" && dayKey(v) === d).length;
    return n + Object.values(myDoneOn(d)).filter(Boolean).length + (S.eve && S.eve[d] ? 1 : 0);
  }
  // days with any activity in the current month (owner's decision, 1 Dec 2026: a missed day takes nothing away, so no run of days)
  function monthDays() { const m = today().slice(0, 7); return [...actDays()].filter(d => d.slice(0, 7) === m).length; }
  const myTotal = () => Object.values(S.myDone || {}).reduce((a, o) => a + Object.values(o).filter(Boolean).length, 0);
  function dashBlock() {
    const d0 = today(), c = myCounts(d0), m = todaysMission(), ms = m ? S.tasks[m.id] : null;
    const readsT = Object.values(S.read || {}).filter(v => typeof v === "number" && dayKey(v) === d0).length;
    const ansT = (S.ev || []).filter(e => e.k === "q" && e.t && dayKey(e.t) === d0).length;
    const days = [...Array(7)].map((_, i) => new Date(Date.parse(d0) - (6 - i) * 864e5).toISOString().slice(0, 10));
    const cnt = days.map(dayCount), mx = Math.max(1, ...cnt);
    return `<section class="sec card dash compact"><div class="dash-h"><h2 class="h" style="font-size:20px;margin:0">${esc(u("dashToday"))}</h2><span class="m">${esc(fmt(U.dashStreak, { n: monthDays() }))}</span></div>
      <div class="dash-row"><a href="#/tasks"><b dir="ltr">${c.a + (ms === "ok" ? 1 : 0)}/${c.b + (m ? 1 : 0)}</b><span>${esc(u("myT"))}</span></a><span><b>${readsT}</b><span>${esc(u("dashReads"))}</span></span><span><b>${ansT}</b><span>${esc(u("dashAns"))}</span></span>
        <span class="dash-mini" role="img" aria-label="${esc(u("dashWeek"))}">${days.map((d, i) => `<i class="${d === d0 ? "now" : ""}" style="height:${Math.max(12, Math.round(cnt[i] / mx * 100))}%"></i>`).join("")}</span></div></section>`;
  }
  const MC = k => ({ monkey: "#c47f17", sabiq: "#f2d06a" }[k] || G[k].color);
  let scStage = null;
  function selfcheckBlock(id, withTitle) {
    const st = C.stages[id], qs = st.selfcheck || []; if (!qs.length) return "";
    const ans = (S.sc && S.sc[today()]) || {}, often = qs.filter(q => ans[q.id] === "often").length;
    return `${withTitle ? `<h2 class="h">${esc(u("scT"))}</h2>` : ""}<p class="sub">${esc(u("scSub"))}</p>
      <ul class="list sc">${qs.map(q => `<li><div class="grow"><div>${esc(t(q.q))}</div>
        <div class="seg3" role="group">${["often", "sometimes", "rarely"].map(v => `<button class="tog ${ans[q.id] === v ? "on" : ""}" data-act="sc" data-q="${esc(q.id)}" data-v="${v}" aria-pressed="${ans[q.id] === v}">${esc(u(v))}</button>`).join("")}</div></div></li>`).join("")}</ul>
      <p class="sub" style="margin-top:6px">${esc(fmt(U.scTally, { a: often, b: qs.length }))}</p>`;
  }
  function signsBlock(id) {
    const st = C.stages[id], seenToday = S.seen[today()] || {}; if (!st.signs || !st.signs.length) return "";
    return `<h3 class="h tr-h">${esc(fmt(U.signsOfNm, { s: nm(id) }))}</h3><p class="sub">${esc(fmt(U.signsSub, { f: theF(fing(id)) }))}</p>
      <ul class="list">${st.signs.map((sg, i) => { const k = id + ":" + i, on = !!seenToday[k];
        return `<li><span class="bullet" style="background:${G[id].color}"></span><span class="grow">${esc(t(sg))}</span>
        <button class="tog ${on ? "on" : ""}" data-act="seen" data-k="${k}" aria-pressed="${on}">${esc(u("noticed"))}</button></li>`; }).join("")}</ul>`;
  }
  function parentBlock(id, open) {
    const p = C.stages[id].parent; if (!p) return "";
    const paras = t(p) || []; if (!paras.length) return "";
    return `<details class="parent" ${open ? "open" : ""}><summary>${esc(u("forParents"))}</summary>${paras.map(x => `<p>${esc(x)}</p>`).join("")}</details>`;
  }
  function theF(f) { return L() === "en" && !/^the /i.test(f) ? "the " + f : f; }
  function cardTitle(id) { const f = fing(id); return fmt(U.cardOf, { f, F: f.charAt(0).toUpperCase() + f.slice(1) }); }
  function vCard(id) {
    const st = C.stages[id]; if (!st) return vMissing();
    return `<div class="wrap"><div class="noprint cardbar"><a class="back" href="#/stage/${id}">${BK()} ${esc(nm(id))}</a>
      <span class="cardbtns"><button class="small-btn" data-act="share" data-s="${id}">${esc(u("share"))}</button><button class="small-btn dark" data-act="print">${esc(u("print"))}</button></span></div>
      <article class="pcard"><header><div class="pc-brand">${esc(u("brand"))}</div><h1 class="h" style="color:${darker(id)}">${esc(cardTitle(id))}</h1>
        <div class="pc-sub">${esc(nm(id))}</div></header>
        <div class="pc-art">${hand({ chips: false, focus: id, interactive: false, sel: id })}</div>
        <ul class="list">${st.signs.map(sg => `<li><span class="bullet" style="background:${G[id].color}"></span><span class="grow">${esc(t(sg))}</span></li>`).join("")}</ul>
        ${st.climb.length ? `<h2 class="h pc-h">${esc(u("climb"))}</h2><ul class="list">${st.climb.map(c => `<li><span class="bullet" style="background:var(--viridian)"></span><span class="grow">${esc(t(c))}</span></li>`).join("")}</ul>` : ""}
        ${parentBlock(id, true)}<footer>${esc(u("cardFoot"))}</footer></article></div>`;
  }
  function vPoster() {
    const ids = ORDER.filter(id => fingerOf(id)); // little finger first: the way up
    return `<div class="wrap poster-wrap"><div class="noprint cardbar"><a class="back" href="#/tasks">${BK()} ${esc(u("tasksTab"))}</a>
      <span class="cardbtns"><button class="small-btn dark" data-act="print">${esc(u("print"))}</button></span></div>
      <article class="poster"><header><div class="pc-brand">${esc(u("brand"))}</div><h1 class="h">${esc(u("posterT"))}</h1>
        <p class="pc-sub">${esc(u("posterSub"))}</p></header>
        <div class="poster-art">${handX({ side: "L", chips: false, interactive: false })}</div>
        <div class="poster-grid">${ids.map(id => { const st = C.stages[id];
          return `<section class="pf" style="--c:${G[id].color}">${symImg(id, "pf-sym").replace(' loading="lazy"', "")}<h2><span class="dot"></span>${esc(fing(id))}<span class="pn">${esc(nm(id))}</span></h2>
            <ul>${st.signs.slice(0, 2).map(sg => `<li>${esc(t(sg))}</li>`).join("")}</ul>
            ${st.climb[0] ? `<p class="up"><b>${esc(u("climb"))}:</b> ${esc(t(st.climb[0]))}</p>` : ""}</section>`; }).join("")}</div>
        <p class="poster-phrase">${esc(u("posterPhrase"))}</p>
        <footer>${esc(u("cardFoot"))}</footer></article></div>`;
  }
  async function shareCard(id) {
    const st = C.stages[id], text = cardTitle(id) + " \u00b7 " + nm(id) + "\n" + st.signs.map(x => "\u2022 " + t(x)).join("\n");
    try { if (navigator.share) { await navigator.share({ title: cardTitle(id), text }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(text); toast(u("copied")); } catch (e) { toast(text.slice(0, 80)); }
  }
  let signIx = 0;
  function vSign(id) {
    const st = C.stages[id]; if (!st) return vMissing();
    const f = fing(id), n = st.signs.length; signIx = ((signIx % n) + n) % n;
    return `<div class="sign-view"><div class="wrap" style="padding-bottom:0"><a class="back" href="#/stage/${id}">${BK()} ${esc(nm(id))}</a></div>
      <div class="stage-hero">${hand({ chips: false, focus: id, interactive: false, sel: id })}</div>
      <div class="wrap center">
        <p class="meta" style="justify-content:center">${esc(u(GRP(S) === "teen" ? "signLeadTeen" : "signLead"))}</p>
        <h1 class="h sign-h" style="color:${darker(id)}">${esc(fmt(U.signTitle, { f: theF(f) }))}</h1>
        <div class="sign-card" aria-live="polite">${symImg(id, "sg-sym")}<p>${esc(t(st.signs[signIx]))}</p>
          <div class="sign-nav noprint"><button class="small-btn" data-act="signprev" aria-label="prev">${L() === "ar" ? "→" : "←"}</button>
          <span dir="ltr">${signIx + 1} / ${n}</span><button class="small-btn" data-act="signnext" aria-label="next">${L() === "ar" ? "←" : "→"}</button></div></div>
        ${st.climb.length ? `<p class="climb-hint"><b>${esc(u("climbHint"))}</b> ${esc(t(st.climb[signIx % st.climb.length]))}</p>` : ""}
        ${parentBlock(id, false)}
        <div class="signbtns noprint"><button class="btn ghost" data-act="share" data-s="${id}">${esc(u("share"))}</button><button class="btn ghost" data-act="print">${esc(u("print"))}</button><a class="btn ghost" href="#/card/${id}">${esc(u("card"))}</a></div>
        <ul class="list sign-all">${st.signs.map(sg => `<li><span class="bullet" style="background:${G[id].color}"></span><span class="grow">${esc(t(sg))}</span></li>`).join("")}</ul>
        <div class="fpick noprint">${ORDER.map(k => `<a href="#/sign/${k}" class="${k === id ? "on" : ""}" style="--c:${G[k].color}">${esc(fing(k))}</a>`).join("")}</div>
      </div></div>`;
  }
  function vVirtue(vid) {
    const v = findVirtue(vid); if (!v) return vMissing();
    const rd = v.reading || {}, body = (rd.body && t(rd.body)) || [];
    return `<div class="wrap article" style="--fs:${S.fs}px">
      <div class="reader-bar"><a class="back" href="#/stage/sabiq">${BK()} ${esc(u("rightT"))}</a>
        <div class="fsz" role="group" aria-label="${esc(u("textSize"))}">${ttsBtn("v-" + vid, 1, body.length)}<button data-act="fs" data-d="-2" aria-label="${esc(u("fsDown"))}">A−</button><button data-act="fs" data-d="2" aria-label="${esc(u("fsUp"))}">A+</button></div></div>
      
      <h1 class="h">${esc(t(v.name))}</h1>
      ${rd.title ? `<p class="meta" style="font-size:15px">${esc(t(rd.title))}</p>` : ""}
      <p style="color:var(--muted)">${esc(t(v.desc))}</p>
      <div class="body">${body.map(x => `<p>${esc(x)}</p>`).join("")}</div>
      ${v.practice ? `<div class="card"><b>${esc(u("practice"))}</b><p style="margin:4px 0 0">${esc(t(v.practice))}</p></div>` : ""}
      ${v.ref ? `<p class="source"><bdi>${esc(refFmt(v.ref))}</bdi></p>` : ""}
    </div>`;
  }
  function fatirQuote() {
    let q = null;
    JSON.stringify(RAW || {}, (k, v) => { if (!q && v && typeof v === "object" && v.ar && typeof v.ref === "string" && /35:32/.test(v.ref)) q = v; return v; });
    return q;
  }
  function vAbout() {
    const q = fatirQuote();
    const sec = (h, p) => `<section class="sec about-s"><h2 class="h">${esc(u(h))}</h2>${[].concat(p).map(k => `<p>${esc(u(k))}</p>`).join("")}</section>`;
    return `<div class="wrap article about"><h1 class="h" style="font-size:30px;margin:6px 0 4px">${esc(u("abT"))}</h1>
      <p class="sub">${esc(u("abSub"))}</p>
      ${q ? `<figure class="quote"><p class="qar" lang="ar" dir="rtl">${esc(q.ar)}</p>${L() === "en" && q.en ? `<p class="qen">${esc(q.en)}</p>` : ""}<figcaption class="ref"><bdi>${esc(refFmt(q.ref))}</bdi><a class="src-mini" href="#/sources">${esc(u("srcLink"))}</a></figcaption></figure>` : ""}
      <section class="sec about-s"><h2 class="h">${esc(u("abPlatT"))}</h2><p>${esc(u("abPlat1"))}</p><p>${esc(u(ADU() ? "abPlat2A" : "abPlat2"))}</p>
        ${ADU() ? `<p class="training-link"><a class="btn ghost block" href="training/${L() === "en" ? "#en" : ""}" target="_blank" rel="noopener">${esc(u("trLink"))}</a></p>` : `${parentsLink()}<p class="training-link"><a class="btn ghost block" href="training/${L() === "en" ? "#en" : ""}" target="_blank" rel="noopener">${esc(u("trLinkK"))}</a></p>`}</section>
      ${sec("abFrameT", ["abFrame1", "abFrame2"])}
      ${sec("abSummitT", "abSummit")}
      <section class="sec about-s"><h2 class="h">${esc(u("abRuleT"))}</h2><p class="about-rule">${esc(u("abRule"))}</p><p>${esc(u("abRule2"))}</p></section>
      ${sec("abMixT", "abMix")}
      <p style="margin:14px 0 0"><button class="btn ghost block" data-act="filmplay">${esc(u("filmAgain"))}</button></p>
      ${ADU() ? `<div style="margin-top:14px">${parentsLink()}</div>` : ""}
      <p class="sub center" style="margin:12px 0 0"><a href="privacy/${L() === "en" ? "#en" : ""}" target="_blank" rel="noopener">${esc(u("privacyL"))}</a></p>
      <a class="card next" href="#/sources"><span class="tx"><b>${esc(u("srcT"))}</b></span><span class="arrow">→</span></a>
      <p class="center" style="margin:22px 0 0"><a href="https://temessek.com/" target="_blank" rel="noopener" style="display:inline-block"><img src="assets/temessek-foundation.svg?v=1" width="160" height="95" style="display:block;width:160px;height:auto" alt="${L() === "en" ? "Temessek Foundation" : "مؤسسة تمسك للبحوث والنشر والتدريب"}"></a></p></div>`;
  }
  function vFaq() {
    return `<div class="wrap"><h1 class="h" style="font-size:30px;margin:6px 0 10px">${esc(u("faqT"))}</h1>
      ${C.faq.length ? C.faq.map((x, i) => `<details class="faq" ${i === 0 ? "open" : ""}><summary>${esc(t(x.q))}</summary><p>${esc(t(x.a))}</p></details>`).join("") : `<p class="sub">${esc(u("notFound"))}</p>`}
      <a class="card next" href="#/about" style="margin-top:14px"><span class="tx"><b>${esc(u("abT"))}</b><span class="m">${esc(u("abShort"))}</span></span><span class="arrow">→</span></a>
      <a class="card next" href="#/sources"><span class="tx"><b>${esc(u("srcT"))}</b><span class="m">${esc(u("srcQuran"))} · ${esc(u("srcHadith"))}</span></span><span class="arrow">→</span></a></div>`;
  }
  const REV_ADULT = ["mh-sabiq-2"];
  function revItems() {
    const m = C.muhasaba; if (!Array.isArray(m)) return null;
    const young = S.age === "4-8" || S.age === "9-14";
    return m.filter(x => !(young && REV_ADULT.includes(x.id))).map(x => ({ stage: x.stage, q: t(x.q || x.question || x) })).filter(x => x.q);
  }
  function revQs() {
    const m = C.muhasaba; if (!m) return [];
    if (Array.isArray(m)) return revItems().map(x => x.q);
    const qs = m.questions || m.items || m;
    if (Array.isArray(qs)) return qs.map(x => t(x.q || x.question || x)).filter(Boolean);
    const arr = t(qs); return Array.isArray(arr) ? arr : [];
  }
  function vReview() {
    const qs = revQs(), m = C.muhasaba || {}, done = S.rev && S.rev[today()];
    const intro = m && !Array.isArray(m) && m.intro ? t(m.intro) : u("revSub");
    return `<div class="review"><div class="wrap">
      <a class="back" href="${HANDH()}">${BK()} ${esc(u("meTab"))}</a>
      <h1 class="h">${esc(m && !Array.isArray(m) && m.title ? t(m.title) : u("revT"))} </h1>
      <p class="rev-sub">${esc(intro)}</p>
      ${(() => { const it = revItems(); if (!it || !it.some(x => x.stage && C.stages[x.stage])) return `<ol class="rev-q">${qs.map(q => `<li>${esc(q)}</li>`).join("")}</ol>`;
        return ORDER.map(id => { const g = it.filter(x => x.stage === id); return g.length ? `<h2 class="rev-st"><i style="background:${G[id].color}"></i>${esc(fing(id))} · ${esc(nm(id))}</h2><ol class="rev-q">${g.map(x => `<li>${esc(x.q)}</li>`).join("")}</ol>` : ""; }).join(""); })()}
      ${done ? `<p class="rev-thanks">${esc(u("revThanks"))}</p>` : `<button class="btn block" data-act="revdone">${esc(u("revDone"))}</button>`}
    </div></div>`;
  }
  function vMissing() { return `<div class="wrap missing"><p>${esc(u("notFound"))}</p><a class="btn" href="#/">${esc(u("home"))}</a></div>`; }

  /* ---------- router ---------- */
  function route() {
    // a malformed %-escape is a missing page, not a crash (security review و3, 24 Nov 2026)
    const p = (location.hash.replace(/^#\/?/, "") || "").split("/").map(x => { try { return decodeURIComponent(x); } catch (e) { return null; } });
    if (p.includes(null)) return { name: "missing" };
    if ((p[0] === "read" && (p.length !== 3 || !p[2])) ||
        (p[0] === "quiz" && (p.length > 3 || (p.length === 3 && !p[2]))) ||
        (p[0] === "choice" && (p.length !== 2 || !p[1]))) return { name: "missing" };
    if (!p[0]) return { name: "home" };
    // only the five stage keys reach a stage view: names such as "constructor" or "__proto__" are not stages (و2)
    if (["stage", "read", "quiz", "sign", "card", "deg", "task"].includes(p[0]) && !isStage(p[1])) return { name: "missing" };
    if (p[0] === "task") return { name: "task", id: p[1], tid: p[2] };
    if (p[0] === "stage") return p[2] === "work" ? { name: "stage", id: p[1], door: "work", sec: p[3] ? "tr-" + p[3] : null } : { name: "stage", id: p[1], door: "learn", sec: p[2] ? "sec-" + p[2] : null };
    if (p[0] === "read") return { name: "read", id: p[1], rid: p[2] };
    if (p[0] === "quiz") return { name: "quiz", id: p[1], rid: p[2] || null };
    if (p[0] === "tasks" && isStage(p[1])) { // the former stage-tasks page (until 23 Nov 2026) is now the stage's work door
      try { history.replaceState(history.state, "", workUrl(p[1]) + (p[2] ? "/" + p[2] : "")); } catch (e) {}
      return { name: "stage", id: p[1], door: "work", sec: p[2] ? "tr-" + p[2] : null };
    }
    if (p[0] === "tasks") return { name: "tasks" };
    if (p[0] === "sign") return { name: "sign", id: p[1] };
    if (p[0] === "card") return { name: "card", id: p[1] };
    if (p[0] === "virtue") return { name: "virtue", id: p[1] };
    if (p[0] === "faq") return { name: "faq" };
    if (p[0] === "review") return { name: "review" };
    if (p[0] === "poster") return { name: "poster" };
    if (p[0] === "library") return { name: "library" };
    if (p[0] === "record") return { name: "record" };
    if (p[0] === "evening") return { name: "evening" };
    if ((p[0]==="seen" || p[0]==="tadwin") && !journalDoor()) return {name:"home"};
    if (p[0] === "seen") return { name: "tadwin", sc: "", sec: "tw-seen" }; // the former page of what the family saw: now among the blessings
    if (p[0] === "tadwin") return p[1] === "bad" ? { name: "tadwin", sc: "", sec: "tw-chal" } : { name: "tadwin", sc: p[1] === "why" ? "why" : p[1] === "nb" ? "nb" : "" }; // /bad: the first journal's second scroll, now the challenges
    if (p[0] === "old") return { name: oldMine() ? "old" : "home" };
    if (p[0] === "choice") return { name: "choice", id: p[1] };
    if (p[0] === "book") return p[2] ? { name: "chapter", id: p[1], n: p[2] } : { name: "book", id: p[1] };
    if (p[0] === "sources") return { name: "sources" };
    if (p[0] === "about") return { name: "about" };
    if (p[0] === "deg") return { name: "deg", id: p[1], i: p[2] };
    if (p[0] === "kids") return { name: "kids" }; // the adult edition's «مع أولادي» (direction 4)
    if (p[0] === "today" || p[0] === "wird") return { name: "today" }; // the adult edition's reading of the day, from «مهام اليوم»
    if (p[0] === "me") return { name: "me" }; // the children's home before direction 1, on a page of its own
    if (p[0] === "signed-in" || p[0] === "signin") return { name: "home" }; // back from Google sign-in (accInit)
    return { name: "missing" };
  }
  const view = document.getElementById("view");
  const ICON = {
    hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14H9.5M20 11H8M19 8h-9M17 17H10M10 8 8.5 5.5C8 4.6 6.8 4.6 6.4 5.5L5 9c-.8 2-.8 4 0 6l.5 1.2C6.3 18 8 19 10 19h4"/></svg>',
    tasks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/></svg>',
    tadwin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1.1-4.6L15.6 4.9a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.6 18.9z"/><path d="M13.6 6.9l3.5 3.5"/><path d="M13 20h7"/></svg>',
    wird: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z"/><path d="M12 6.5V19"/></svg>',
    me: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v8.5l6 6"/></svg>'
  };
  // the address of each file loaded on demand: build_public.py writes the file's content hash here, so a changed file gets a
  // new address (the content version alone stayed the same across text fixes); unbuilt, the content version serves
  const FILEV = { books: "", adult: "" };
  const lazySrc = (f, k) => f + "?v=" + encodeURIComponent(FILEV[k] || (RAW && RAW.version) || "1");
  // a load that failed (no signal for a moment) is tried again: after 4 s, 16 s, 64 s, and whenever the device is back online
  const retryIn = n => 4000 * Math.pow(4, Math.min(n, 3));
  let booksTries = 0, booksTimer = 0;
  const BOOK_ROUTES = ["library", "book", "chapter", "stage", "me", "record", "home"];
  function ensureBooks() {
    if (booksState !== "idle") return;
    booksState = "loading"; clearTimeout(booksTimer);
    const el = document.createElement("script");
    el.src = lazySrc("content/books.js", "books");
    // redraw only a page that shows books, so a slow file never resets a page someone is typing on
    el.onload = () => { if (Array.isArray(window.AKHLAQ_BOOKS)) C.books = okBooks(window.AKHLAQ_BOOKS); booksState = "ready"; if (BOOK_ROUTES.includes(route().name)) render(true); };
    el.onerror = () => {
      el.remove(); booksState = "failed";
      booksTimer = setTimeout(() => { if (booksState === "failed") { booksState = "idle"; if (BOOK_ROUTES.includes(route().name)) render(true); } }, retryIn(booksTries++));
    };
    document.head.appendChild(el);
  }
  let booksSoonSet = false;
  function booksSoon() {
    if (booksState !== "idle" || booksSoonSet) return;
    booksSoonSet = true;
    const go = () => { booksSoonSet = false; ensureBooks(); };
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 1200);
  }
  window.addEventListener("online", () => {
    if (booksState === "failed") { booksState = "idle"; if (BOOK_ROUTES.includes(route().name)) render(true); }
    if (adultState === "failed") { adultState = "idle"; applyEdition(() => render(true)); }
  });
  // adult content is a separate file, fetched the first time an adult profile needs it
  let adultState = ADULT() ? "ready" : "idle", adultWait = [], adultTries = 0, adultTimer = 0;
  let BOOTED = false;
  function applyEdition(cb) {
    storyHandoff();
    const want = S.edition === "adult" ? "adult" : "kids";
    if (want === "adult" && adultState !== "ready") {
      syncStoryShelf();
      adultWait.push(cb || null);
      if (adultState === "idle" || adultState === "failed") {
        adultState = "loading"; clearTimeout(adultTimer);
        const el = document.createElement("script");
        el.src = lazySrc("content/content-adult.js", "adult");
        const done = () => { adultState = "ready"; const w = adultWait; adultWait = []; if (S.edition === "adult" && ADULT() && ED !== "adult") { buildC("adult"); QZ = null; DQ = null; BQ = {}; edRemap(); } w.forEach(f => f && f()); };
        el.onload = done;
        // Leave the adult story shelf empty while waiting to retry.
        el.onerror = () => {
          el.remove(); adultState = "failed"; const w = adultWait; adultWait = []; w.forEach(f => f && f());
          adultTimer = setTimeout(() => { if (adultState === "failed" && S.edition === "adult") { adultState = "idle"; applyEdition(() => render(true)); } }, retryIn(adultTries++));
        };
        document.head.appendChild(el);
      }
      return;
    }
    const target = want;
    if (ED !== target || builtStories !== storyBand(S)) {
      buildC(target); QZ = null; DQ = null; BQ = {}; edRemap();
    }
    if (cb) cb();
  }
  // switching editions from the hand (or from either home) lands on the other edition's hand (owner's decision, 30 Nov 2026)
  function edRemap() { if (BOOTED && ["home", "me"].includes(route().name)) { try { history.replaceState(history.state, "", location.pathname + location.search + HANDH()); } catch (e) {} } }
  let progPending = false;
  const toProg = () => { const e = document.getElementById("h1-prog"); if (e) e.scrollIntoView({ block: "start" }); };
  const storyAccount = () => syncLoad()?.email || "";
  const sessionAccount = storyAccount();
  // The reader namespace is fixed at boot. Only an opaque tab token enters history.
  let storyVisit = "", storyLeaving = false, storyFrozen = false;
  const storyOwner = () => KEY + "/" + P.active + "/" + storyBand(S);
  const storySurface = () => !!view.dataset.storyOwner || storyLink();
  function resetStoryUI() {
    RS = QZ = CHQ = DQ = null; BQ = {}; libraryDraft = null;
    WIRD_RID = aloudAuto = null; aloudIx = 0; aloudOn = false;
    for (const key of Object.keys(WQ)) delete WQ[key];
    ttsStop();
  }
  function blankStory() {
    if (!storySurface()) return;
    view.replaceChildren();
    delete view.dataset.storyOwner;
    document.title = u("brand");
  }
  function retireStoryPage() {
    hideDiary();
    storyLeaving = true;
    blankStory();
    resetStoryUI();
  }
  function checkStoryDisk() {
    if (storyLeaving || storyFrozen) return false;
    let changed = storyAccount() !== sessionAccount;
    if (!changed) {
      // Look only at the active profile and band. Never apply another profile's state here.
      try {
        const profiles = cleanProfiles(JSON.parse(localStorage.getItem(PKEY) || "null"));
        const current = JSON.parse(localStorage.getItem(keyOf(P.active)) || "null");
        changed = (profiles ? profiles.active !== P.active : P.active !== "p1") ||
          (current && storyBand(current) !== storyBand(S));
      } catch { /* existing in-memory mode when storage is unavailable */ }
    }
    if (!changed) return true;
    retireStoryPage();
    location.reload();
    return false;
  }
  function visitToken(rotate) {
    const key = keyOf(P.active) + ":story-tab:" + storyBand(S);
    try { if (!rotate) { const v = sessionStorage.getItem(key); if (v) return v; } } catch {}
    const token = Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
    try { sessionStorage.setItem(key, token); } catch {}
    return token;
  }
  function storyHistory() {
    if (!storyLink()) return true;
    const state = history.state || {};
    try {
      if (state.tzStory && state.tzStory !== storyVisit) {
        blankStory();
        const next = { ...state }; delete next.tzStory;
        history.replaceState(next, "", location.pathname + location.search + HANDH());
      } else if (!state.tzStory) history.replaceState({ ...state, tzStory: storyVisit }, "");
      return true;
    } catch { blankStory(); return false; }
  }
  function storyHandoff() {
    if(diary && (!journalDoor() || diary.owner!==storyAccount()))hideDiary();
    if (!activeStories || activeStories === storyOwner()) return;
    const changedEdition = ED !== edOf(S);
    blankStory();
    syncStoryShelf();
    DQ = null; BQ = {};
    if (changedEdition) edRemap();
    storyHistory();
  }
  window.addEventListener("pagehide", () => {
    if (!storySurface()) return;
    storyFrozen = true; blankStory(); ttsStop();
  });
  window.addEventListener("pageshow", e => {
    if (!e.persisted || !storyFrozen) return;
    storyFrozen = false;
    if (checkStoryDisk()) render(true);
  });
  window.addEventListener("popstate", () => {
    if (!storySurface() || !checkStoryDisk()) return;
    if (storyLink() && history.state?.tzStory && history.state.tzStory !== storyVisit) {
      resetStoryUI(); if (storyHistory()) render();
    }
  });
  function syncStoryShelf() {
    const band = storyBand(S), shelf = storyOwner();
    if (builtStories !== band || (band === "18+" && ED !== "adult" && ADULT())) buildC(edOf(S), band);
    if (activeStories === shelf) return;
    if (activeStories) { blankStory(); resetStoryUI(); }
    storyVisit = visitToken(!!activeStories);
    activeStories = shelf;
  }
  function render(keepScroll) {
    if(diary){
      if(!document.hidden && journalDoor() && diary.owner===storyAccount() && diary.lang===L() && route().name==="tadwin" && document.getElementById("journal-root"))return;
      hideDiary();
    }
    if (storyLeaving || storyFrozen) return;
    if (storyLink() && storyAccount() !== sessionAccount) { retireStoryPage(); location.reload(); return; }
    syncStoryShelf();
    if (!storyHistory()) return;
    const r = route();
    { // an unsaved evening answer on the adult home survives the re-render (direction 4)
      const w = document.getElementById("wirdTx"), b = w && view.querySelector('[data-act="wsave"]'); if (b) WDRAFT = w.value !== w.defaultValue || w.dataset.draft ? { id: wirdNoteId(b.dataset.s, b.dataset.d), v: w.value } : null; }
    // a book page needs the books now; the hand and the home only show book progress, so they fetch the file once the page is idle
    if (["library", "book", "chapter", "stage", "record"].includes(r.name)) ensureBooks();
    else if (S.intro && (r.name === "me" || (r.name === "home" && (!ADU() || Object.keys(S.bookRead || {}).length)))) booksSoon();
    document.documentElement.lang = L(); document.documentElement.dir = L() === "ar" ? "rtl" : "ltr";
    document.title = r.name === "home" ? u("brand") + ": " + u("docTag") : u("brand"); document.body.dataset.route = r.name;
    document.body.dataset.ed = ADU() ? "adult" : "kids"; // feedback.js shows its entry in the adult edition only
    document.documentElement.style.setProperty("--k", String(Math.max(.8, Math.min(1.7, S.fs / 19))));
    document.getElementById("brand").textContent = u("brand");
    { const sf = document.querySelector("#sitefoot a"); if (sf) { sf.textContent = u("privacyL"); sf.setAttribute("href", "/privacy/" + (L() === "en" ? "#en" : "")); } }
    langLabel();
    setBtnFace();
    instBtn();
    const shb = document.getElementById("shareBtn"); if (shb) { shb.setAttribute("aria-label", u("shareT")); shb.title = u("shareT"); }
    document.getElementById("langBtn").setAttribute("lang", L() === "ar" ? "en" : "ar");
    { const ab = document.getElementById("ageBtn"); if (ab) { const w = u(GRPK[GRP(S)]); ab.innerHTML = `<span>${esc(w)}</span><svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`; ab.setAttribute("aria-label", u("agT") + ": " + w); ab.title = u("agT"); } }
    const tab = r.name === "tasks" || (r.name === "stage" && r.door === "work") || (ADU() && (r.name === "home" || r.name === "today")) ? "tasks" : r.name === "tadwin" || (r.name === "old" && journalDoor()) ? "tadwin" : "hand";
    document.getElementById("tabs").setAttribute("aria-label", u("navMain"));
    document.getElementById("tabs").innerHTML = (ADU() ? [["hand", "#/me", "meTab"], ["tasks", "#/", "tasksTab"]] : [["hand", "#/", "meTab"], ["tasks", "#/tasks", "tasksTab"]]).concat(journalDoor()?[["tadwin", "#/tadwin", "twTab"]]:[])
      .map(([k, h, l]) => `<a href="${h}" class="${tab === k ? "on" : ""}" ${tab === k ? 'aria-current="page"' : ""}>${ICON[k]}<span>${esc(u(l))}</span></a>`).join("");
    let h;
    switch (r.name) {
      case "home": h = vHome(); break;
      // children's edition: #/me is the progress under the hand, on the hand page itself (owner's decision, 30 Nov 2026)
      case "me": if (!ADU()) { try { history.replaceState(history.state, "", location.pathname + location.search + "#/"); } catch (e) {} progPending = true; }
        h = !ADU() ? vHome() : vHandA(); break;
      case "kids": h = ADU() ? vKids() : vHome(); break;
      case "today": h = ADU() ? vWird() : vHome(); break;
      case "task": h = vTask(r.id, r.tid); break;
      case "stage": h = r.door === "work" ? vWork(r.id) : vStage(r.id); break;
      case "read": h = vReader(r.id, r.rid); break;
      case "quiz": h = vQuiz(r.id, r.rid); break;
      case "tasks": h = vTasks(); break;
      case "sign": h = vSign(r.id); break;
      case "card": h = vCard(r.id); break;
      case "virtue": h = vVirtue(r.id); break;
      case "faq": h = vFaq(); break;
      case "review": h = vReview(); break;
      case "poster": h = vPoster(); break;
      case "library": h = vLibrary(); break;
      case "record": h = vRecord(); break;
      case "evening": h = vEvening(); break;
      case "tadwin": h = '<section class="wrap private-book"><h1 class="h">'+esc(u("twTab"))+'</h1><div id="journal-root"></div>'+(S.parent?"":'<a class="mirror-link" href="/mirror/?lang='+L()+'">'+(L()==="ar"?"مرآتي: موقف أراجعه":"My mirror: a moment to revisit")+'</a>')+(oldMine()?'<a class="mirror-link" href="#/old">'+esc(u("oldT"))+'</a>':'')+'</section>'; break;
      case "old": h = vOld(); break;
      case "choice": h = vChoice(r.id); break;
      case "book": h = vBook(r.id); break;
      case "chapter": h = vChapter(r.id, r.n); break;
      case "sources": h = vSources(); break;
      case "about": h = vAbout(); break;
      case "deg": h = vDegStory(r.id, r.i); break;
      default: h = vMissing();
    }
    const y = window.scrollY;
    const fk = focusKey(view);
    if (["read", "quiz", "choice", "stage", "deg", "today", "home", "me", "library", "book", "chapter", "record", "tasks"].includes(r.name)) view.dataset.storyOwner = storyVisit;
    else delete view.dataset.storyOwner;
    view.innerHTML = h;
    if (r.name==="tadwin") mountDiary(document.getElementById("journal-root"));
    if (libraryDraft && (libraryDraft.profile !== P.active || libraryDraft.lang !== L() || libraryDraft.edition !== ED ||
      !["library", "book", "chapter", "read"].includes(r.name))) libraryDraft = null;
    if (r.name === "library") librarySearch();
    a11yAfter(view, fk);
    { const h1 = view.querySelector("h1"); if (r.name !== "home" && h1 && h1.textContent.trim()) document.title = h1.textContent.trim().replace(/\s+/g, " ") + " · " + u("brand"); }
    hmAfter();
    if (progPending) { progPending = false; setTimeout(toProg, 0); }
    if (!keepScroll) { view.classList.remove("fade"); void view.offsetWidth; view.classList.add("fade"); }
    if (keepScroll) window.scrollTo(0, y);
    if (COACH) setTimeout(coachPlace, 30); else setTimeout(coachAuto, 350);
  }

  /* ---------- events ---------- */
  function act(el) {
    const a = el.dataset.act;
    if (["pick", "qnext", "qagain", "bpick", "wq", "recall", "chpick", "chagain", "chend", "chrestart"].includes(a)) {
      if (!view.contains(el) || view.dataset.storyOwner !== storyVisit ||
          activeStories !== storyOwner() || !checkStoryDisk()) return;
      const here = route();
      if (["pick", "qnext", "qagain"].includes(a) &&
          (!["read", "quiz"].includes(here.name) || !QZ || QZ.key !== activeStories + "/" + here.id + "/" + (here.rid || ""))) return;
      if (a === "bpick" && here.name !== "chapter") return;
      if (a.startsWith("ch") && (here.name !== "choice" || CHQ?.id !== here.id)) return;
    }
    if (!sheet.contains(el) && el.matches && el.matches(":focus-visible, [role=button]:focus")) rememberFocus(el);
    switch (a) {
      case "finger": if (route().name === "evening" && EVE && EVE.i === 1) {
        { const wi = document.getElementById("eveW"); if (wi) EVE.w = twClean(wi.value).slice(0, 120); }
        if (!MAPS.one.L[el.dataset.f]) break;
        EVE.f = el.dataset.f; FX("step", ORDER.indexOf(MAPS.one.L[EVE.f])); render(true); break;
      } else {
        const side = el.dataset.side || "L", f = el.dataset.f, tg = ((MAPS[MODE()][side]) || MAPS.one.L)[f];
        if (route().name === "me" && !ADU() && G[tg]) { location.hash = workUrl(tg); return; }
        homeSel = side + ":" + f; homeDeg = -1; FX("step", G[tg] ? ORDER.indexOf(tg) : 4);
        if (handRoute()) render(true); // the adult edition's hand is on #/me (direction 4)
        if (G[tg]) stageSheet(tg, -1); else if (tg === "slot") slotSheet(); else if (tg === "prophets") prophetsSheet(); else virtueSheet(String(tg).slice(2), f);
        break;
      }
      case "tflater": TF_LATER = TF_LATER.filter(x => x !== el.dataset.i).concat([el.dataset.i]); FX("tick"); render(true); break;
      case "coach": coachStart(el.dataset.set === "route" ? "route" : "hand"); break;
      case "tourstart": closeSheet(); startTour(); break;
      case "filmplay": closeSheet(); playFilm(false); break;
      case "deg": {
        const side = el.dataset.side || "L", id = el.dataset.s, f = (function () { const m = (MAPS[MODE()][side]) || MAPS.one.L; return FINGERS.find(k => m[k] === id); })();
        homeSel = side + ":" + f; homeDeg = +el.dataset.i; FX("step", Math.max(0, ORDER.indexOf(id))); if (handRoute()) render(true); stageSheet(id, homeDeg); break;
      }
      case "settings": keepSeen(); settingsSheet(); break;
      case "hmf": if (G[el.dataset.s] && HM.f !== el.dataset.s) hmGo(el.dataset.s); break;
      case "hmj": { const id = el.dataset.s, i = +el.dataset.i; if (!G[id] || !C.stages[id].degrees[i]) break;
        if (HM.f !== id) { hmGo(id); break; }
        HM.d = i; HM.story = false; FX("tick"); render(true); jointSheet(id, i); break; }
      case "hmout": hmOut(); break;
      case "hmstory": if (sheetState && sheetState.kind === "joint") { HM.story = true; const y = sheet.scrollTop; jointSheet(sheetState.s, sheetState.i); sheet.scrollTop = y; } break;
      case "hmset": { const on = !hmPref(); try { localStorage.setItem(HMKEY, on ? "1" : "0"); } catch (e) {} HM.f = null; HM.d = -1; FX("tick"); settingsAgain(); render(true); break; }
      case "mapsheet": mapSheet(); break;
      case "pwahow": pwaHowSheet(); break;
      case "signlater": try { localStorage.setItem("tazkiya-signin-later", String(Date.now())); } catch (e) {} FX("tick"); render(true); break;
      case "tts": ttsToggle(el); break;
      case "ttsgo": ttsGo(); break;
      case "seted": {
        const e = el.dataset.e === "adult" ? "adult" : "kids", was = S.edition === "adult" ? "adult" : "kids";
        S.edition = e; save(); if (e === was) { settingsSheet(); break; }
        homeSel = null; homeDeg = -1;
        applyEdition(() => { render(true); settingsSheet(); toast(fmt(UA.edSwitched, { e: u(e === "adult" ? "edAdult" : "edKids") })); });
        break;
      }
      case "agesheet": FX("tick"); ageSheet(); break;
      case "setgrp": {
        const g = GRPS.includes(el.dataset.g) ? el.dataset.g : "child", was = GRP(S), fromSet = !!(sheetState && sheetState.kind === "settings");
        FX("tick");
        if (g === was) { if (!fromSet) { grpMark(el); setTimeout(closeSheet, 450); } break; }
        if (grpBusy > Date.now()) break;
        S.edition = g === "adult" ? "adult" : "kids"; if (g === "teen") S.age = "15+"; else if (S.age === "15+") S.age = "";
        storyHandoff(); save(); homeSel = null; homeDeg = -1;
        const go = () => applyEdition(() => { render(true); if (fromSet) settingsAgain(); else closeSheet(); toast(fmt(U.agSwitched, { e: u(GRPK[g]) })); });
        if (fromSet) go(); else { grpMark(el); grpBusy = Date.now() + 600; setTimeout(go, 450); }
        break;
      }
      case "fxset": { const X = window.TZFX; if (!X) break; const k = el.dataset.k, v = el.dataset.v; X.set(k, k === "amb" ? v : v === "1"); if (k === "amb") FX("tick"); settingsAgain(); break; }
      case "introed": {
        const g = GRPS.includes(el.dataset.g) ? el.dataset.g : (el.dataset.e === "adult" ? "adult" : "child");
        if (grpBusy > Date.now()) break;
        S.edition = g === "adult" ? "adult" : "kids"; S.age = g === "teen" ? "15+" : (S.age === "15+" ? "" : S.age); storyHandoff(); save(); introIx = 0; FX("tick");
        grpMark(el); grpBusy = Date.now() + 600;
        setTimeout(() => applyEdition(() => { render(true); whoSheet(); }), 450);
        break;
      }
      case "setage": S.age = S.age === el.dataset.a ? "" : el.dataset.a; save(); FX("tick"); render(true); if (sheetState && sheetState.kind === "who") whoSheet(); else settingsAgain(); break;
      case "setparentg": S.parentG = S.parentG === el.dataset.g ? "" : el.dataset.g; save(); render(true); settingsSheet(); break;
      case "setgender": S.gender = S.gender === el.dataset.g ? "" : el.dataset.g; save(); FX("tick"); render(true); if (sheetState && sheetState.kind === "who") whoSheet(); else settingsAgain(); break;
      case "recall": {
        const q = ORDER.map(id => (C.stages[id].quiz || []).find(y => y.id === el.dataset.q)).find(Boolean), k = +el.dataset.i;
        if (!q || (S.recall && S.recall.d === today()) || !Number.isInteger(k) || k < 0 || k >= q.options.length) break;
        S.recall = { d: today(), q: q.id, p: k }; save(); FX(k === q.correct ? "ok" : "tick"); render(true); break; // no points: the mix stays as it is
      }
      case "whogo": FX("tick"); sheetState = null; introSheet(); break;
      case "tklater": { // the story's home task stays on «مهام اليوم» for today (first-visit audit, 3 Dec 2026)
        const tid = el.dataset.t; if (!ID_RE.test(tid || "")) break;
        const p = planToday(); if (!p || p.t !== tid) { S.plan = { d: today(), t: tid, w: "" }; save(); }
        FX("tick"); location.hash = ADU() ? "#/" : "#/tasks"; break;
      }
      case "tkwhen": {
        const tid = el.dataset.t, w = el.dataset.w; if (!ID_RE.test(tid || "") || !PLAN_W.includes(w)) break;
        const p = planToday(), same = p && p.t === tid && p.w === w, inp = document.getElementById("tkIf");
        const i = inp ? twClean(inp.value).slice(0, 120) : (p && p.t === tid ? p.i || "" : "");
        S.plan = same ? undefined : Object.assign({ d: today(), t: tid, w }, i ? { i } : {}); save(); FX("tick"); render(true); break;
      }
      case "kobs": {
        const pid = el.dataset.p, f = el.dataset.s, i = +el.dataset.i, v = el.dataset.v;
        if (!P.list.includes(pid) || !isStage(f) || ![0, 1, 2].includes(i) || !["more", "same", "less"].includes(v)) break;
        S.obs = S.obs || {}; const byKid = S.obs[pid] = S.obs[pid] || {}, mk = monthKey();
        const rec = byKid[mk] && byKid[mk].f === f ? byKid[mk] : { f }; rec["d" + i] = rec["d" + i] === v ? undefined : v; byKid[mk] = rec;
        save(); FX("tick"); render(true); break;
      }
      case "circledone": S.circles = S.circles || {}; S.circles["w" + el.dataset.w] = today(); save(); render(true); toast(u("circleDid")); break;
      case "circlenext": circleOff++; render(true); break;
      case "circleprev": circleOff--; render(true); break;
      case "revdone": S.rev = S.rev || {}; S.rev[today()] = true; save(); render(true); break;
      case "setav": { const v = el.dataset.v; if (v === "g" ? !(P.active === "p1" && gpic()) : !AV_ALL.includes(v)) break;
        S.av = v; save(); FX("tick"); setBtnFace(); settingsAgain(); break; }
      case "wfing": if (isStage(el.dataset.s)) { ADF = { d: today(), f: el.dataset.s }; FX("tick"); render(); window.scrollTo(0, 0); view.querySelector(".wird h1")?.focus({ preventScroll: true }); } break;
      case "wq": wirdAnswer(el.dataset.s, el.dataset.q, +el.dataset.i); break;
      case "wsave": wirdSave(el.dataset.s, el.dataset.d); break;
      case "kidsaw": kidSaw(el.dataset.p, el.dataset.s, el.dataset.t); break;
      case "prof": switchProfile(el.dataset.p); if (sheetState && sheetState.kind === "settings") settingsSheet(); break;
      case "profadd": if (P.list.length < PMAX) profAddSheet(); break;
      case "profadded": { const g = GRPS.includes(el.dataset.g) ? el.dataset.g : (el.dataset.e === "adult" ? "adult" : "child"); if (grpBusy > Date.now()) break;
        FX("tick"); grpMark(el); grpBusy = Date.now() + 600; setTimeout(() => newProfile(g === "adult" ? "adult" : "kids", g === "teen" ? "15+" : ""), 450); break; }
      case "edlinknew": newProfile(el.dataset.e === "adult" ? "adult" : "kids"); break;
      case "edlinkconv": { if (hasProgress(S)) break; const e = el.dataset.e === "adult" ? "adult" : "kids"; S.edition = e; save(); sheetState = null; closeSheet(); homeSel = null; homeDeg = -1;
        applyEdition(() => { render(true); toast(fmt(UA.edSwitched, { e: u(e === "adult" ? "edAdult" : "edKids") })); }); break; }
      case "shareapp": shareApp(ADU() ? "adult" : "kids"); break;
      case "sharesheet": shareSheet(); break;
      case "sharego": shareApp(el.dataset.e === "adult" ? "adult" : "kids"); break;
      case "sharecopy": copyText(shareUrl(el.dataset.e === "adult" ? "adult" : "kids")).then(ok => toast(ok ? u("shareCopied") : shareUrl(el.dataset.e === "adult" ? "adult" : "kids"))); break;
      case "ioshow": iosSheet(); break;
      case "swupdate": if (swWaiting) { swReload = true; try { swWaiting.postMessage({ type: "SKIP_WAITING" }); } catch (e) { location.reload(); } const b = document.getElementById("updBar"); if (b) b.remove(); } break;
      case "profdel": {
        if (P.active === "p1" || P.list.length < 2) break;
        let ok = true; try { ok = window.confirm(fmt(U.famDelQ, { n: NAME() })); } catch (e) {}
        if (!ok) break;
        const id = P.active; try { localStorage.removeItem(keyOf(id)); localStorage.removeItem(keyOf(id) + ":unreadable"); } catch (e) {} delete MEM[id];
        P.list = P.list.filter(x => x !== id); P.active = "p1"; saveProfiles();
        F.seen = F.seen.filter(m => m.to !== id && m.from !== id); saveFamily();
        if (SYNC) { if (!SYNC.gone.includes(id)) SYNC.gone.push(id); delete SYNC.base[id]; syncStore(); syncSoon(0); }
        const par = S.parent, lang = S.lang; S = loadOf("p1"); S.parent = par; S.lang = lang; render(true); settingsSheet(); break;
      }
      case "bpick": {
        const id = el.dataset.q, st = BQ[id]; if (!st || st.picked != null) return;
        const k = +el.dataset.i, ok = k === st.sq.correct; st.picked = k; let mv = null;
        if (S.answered[id] === undefined) { S.answered[id] = ok; (S.ansT = S.ansT || {})[id] = Date.now(); ev({ k: "q", s: el.dataset.s, ok }); mv = scoreQuiz(el.dataset.s, ok, id); mv.forEach(m => log(Object.assign({ why: u("quizWord") }, m))); save(); } else st.again = true;
        render(true); if (ok && mv) climb(mv); break;
      }
      case "sheetmore": if (sheet.querySelector(".sheet-more")) setExpanded(!sheet.classList.contains("expanded")); break;
      case "dpick": {
        if (!DQ || DQ.picked != null || !sheet.contains(el) || DQ.owner !== activeStories ||
            activeStories !== storyOwner() || !checkStoryDisk()) return;
        const current = C.stages[el.dataset.s]?.degrees?.[+el.dataset.d]?.q;
        if (!current || current.id !== DQ.id || !Number.isInteger(+el.dataset.i) || !DQ.sq.options[+el.dataset.i]) return;
        const id = el.dataset.s, di = +el.dataset.d, k = +el.dataset.i, q = DQ.sq, ok = k === q.correct;
        DQ.picked = k; let mv = null;
        if (S.answered[q.id] === undefined) { S.answered[q.id] = ok; (S.ansT = S.ansT || {})[q.id] = Date.now(); ev({ k: "q", s: id, ok }); mv = scoreQuiz(id, ok, q.id); mv.forEach(m => log(Object.assign({ why: u("quizWord") }, m))); save(); }
        const top = sheet.scrollTop; sheetExpandNext = true; render(true); stageSheet(id, di); sheet.scrollTop = top;
        { const fb = sheet.querySelector(".fb"); if (fb) setTimeout(() => fb.scrollIntoView({ block: "nearest", behavior: RMO() ? "auto" : "smooth" }), 80); }
        if (ok && mv) climb(mv); break;
      }
      case "setmap": S.map = el.dataset.m; save(); homeSel = null; homeDeg = -1; render(true); settingsSheet(); break;
      case "summit": summitSheet(); break;
      case "signnext": signIx++; render(true); break;
      case "signprev": signIx--; render(true); break;
      case "introok": S.intro = true; save(); sheetState = null; closeSheet(); coachAuto(); break;
      case "sc": { const d = today(); S.sc = S.sc || {}; S.sc[d] = S.sc[d] || {}; S.sc[d][el.dataset.q] = el.dataset.v; save(); render(true); break; }
      case "scstage": scStage = el.dataset.s; render(true); break;
      case "print": window.print(); break;
      case "toprog": toProg(); break;
      case "share": shareCard(el.dataset.s); break;
      case "aloud": aloudIx = 0; aloudOn = !aloudOn; render(); window.scrollTo(0, 0); break;
      case "aloudnext": if (view.querySelector(".sbook")) { bookTurn(1); break; } ttsStop(); aloudIx++; render(true); break;
      case "aloudprev": if (view.querySelector(".sbook")) { bookTurn(-1); break; } ttsStop(); aloudIx--; render(true); break;
      case "bksay": if (speaking) { ttsStop(); render(true); } else bookSpeak(true); break;
      case "bkstart": ttsStop(); QZ = null; aloudIx = 0; bkDir = -1; render(); window.scrollTo(0, 0); break;
      case "deggo": pendingDeg = { id: el.dataset.s, i: +el.dataset.i }; if (handRoute()) { const pd = pendingDeg; pendingDeg = null; openDegOnHand(pd.id, pd.i); } else location.hash = HANDH(); break;
      case "resetask": openSheet(`<h2 class="h">${esc(u("reset"))}</h2><p class="short">${esc(u("resetAsk"))}</p>
        <div class="row"><button class="btn ghost" data-act="close">${esc(u("resetNo"))}</button><button class="btn" data-act="resetyes">${esc(u("resetYes"))}</button></div>`, { kind: "reset" }); break;
      case "resetyes": {
        S = Object.assign(fresh(), { resetAt: Date.now(), lang: S.lang, edition: S.edition || "" }); save(); QZ = null; BQ = {}; DQ = null; coachEnd(true); homeSel = null; homeDeg = -1; introIx = 0;
        try { revealPending = !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}
        sheetState = null; closeSheet();
        if (route().name !== "home") { pendingIntro = true; location.hash = "#/"; } else { render(); window.scrollTo(0, 0); introSheet(); }
        toast(u("resetDone")); break;
      }
      case "summitgo": pendingSummit = true; if (location.hash === "#/" || !location.hash) { pendingSummit = false; summitSheet(); } else location.hash = "#/"; break;
      case "close": closeSheet(); break;
      case "evego": FX("tick"); break;
      case "evenext": case "eveskip": {
        if (!EVE) break;
        const line = id => { const inp = document.getElementById(id); return String((inp && inp.value) || "").replace(/[<>{}\u0000-\u001f]/g, "").trim().slice(0, 120); };
        if (EVE.i === 0) EVE.m = line("eveM");
        if (EVE.i === 1) { if (a === "eveskip") { EVE.w = ""; EVE.f = null; } else EVE.w = line("eveW"); }
        if (EVE.i === 2) EVE.g = a === "eveskip" ? "" : line("eveG");
        EVE.i = Math.min(4, EVE.i + 1); FX("tick"); render(); window.scrollTo(0, 0); break;
      }
      case "evetold": if (EVE && EVE.i === 0) { const inp = document.getElementById("eveM"); if (inp) EVE.m = twClean(inp.value).slice(0, 120); EVE.told = !EVE.told; FX("tick"); render(true); } break;
      case "eveplan": if (EVE && EVE.i === 0 && ["y", "n"].includes(el.dataset.v)) { const inp = document.getElementById("eveM"); if (inp) EVE.m = twClean(inp.value).slice(0, 120); EVE.p = EVE.p === el.dataset.v ? "" : el.dataset.v; FX("tick"); render(true); } break;
      case "evesay": if (EVE && EVE.i === 3) { EVE.i = 4; FX("ok"); render(); window.scrollTo(0, 0); } break;
      case "evefinish": {
        if (!EVE || EVE.i !== 4) break;
        const wf = EVE.f && MAPS.one.L[EVE.f], pl = planToday();
        S.eve = S.eve || {}; S.eve[today()] = Object.assign({ t: Date.now() }, wf ? { f: wf } : {}, EVE.g ? { g: EVE.g } : {}, EVE.m ? { m: EVE.m } : {}, EVE.w ? { w: EVE.w } : {},
          EVE.told ? { told: true } : {}, pl && EVE.p ? { p: EVE.p } : {});
        const ks = Object.keys(S.eve).sort(); ks.slice(0, Math.max(0, ks.length - 800)).forEach(k => delete S.eve[k]);
        if (EVE.g) { const id = "n" + today().replace(/-/g, ""); if (!twList("bless").some(e => e.id === id)) S.bless = twList("bless").concat([{ id, t: Date.now(), tx: twClean(EVE.g), src: "eve" }]).slice(-TW_MAX); }
        save(); EVE.i = 5; FX("done"); render(); window.scrollTo(0, 0); break;
      }
      case "everemind": FX("tick"); eveRemindSheet(); break;
      case "khab": FX("tick"); khSheet(); break;
      case "chpick": {
        const x = CHQ && chOf(CHQ.id), i = +el.dataset.i; if (!x || CHQ.pick != null || !x.opts[i]) break;
        CHQ.pick = i; S.chs = S.chs || {};
        if (!S.chs[x.id]) { S.chs[x.id] = { c: i }; save(); }
        FX(x.opts[i].weak ? "no" : "ok"); render(true);
        { const fb = view.querySelector(".ch-fb"); if (fb) setTimeout(() => fb.scrollIntoView({ block: "nearest", behavior: RMO() ? "auto" : "smooth" }), 60); }
        break;
      }
      case "chagain": if (CHQ) { CHQ.pick = null; FX("tick"); render(true); { const q = view.querySelector(".ch-q"); if (q) q.scrollIntoView({ block: "start", behavior: RMO() ? "auto" : "smooth" }); } } break;
      case "chend": {
        const x = CHQ && chOf(CHQ.id); if (!x || CHQ.pick == null) break;
        CHQ.end = true; S.chs = S.chs || {}; const rec = S.chs[x.id] || { c: CHQ.pick };
        if (!rec.t) { rec.t = Date.now(); S.chs[x.id] = rec; ev({ k: "read", s: x.stage }); save(); FX("read"); toast(u("readSaved")); } else FX("tick");
        render(); window.scrollTo(0, 0); break;
      }
      case "chrestart": if (CHQ) { CHQ.pick = null; CHQ.end = false; FX("tick"); render(); window.scrollTo(0, 0); } break;
      case "pactpick": FX("tick"); pactSheet(); break;
      case "pactset": { const tr = traitOf(el.dataset.v); if (!tr || !VKEY_RE.test(el.dataset.v)) break;
        if (F.pact && dayDiff(today(), F.pact.to) <= 0) F.past = F.past.concat([F.pact]).slice(-104);
        F.pact = { v: el.dataset.v, from: today(), to: nextFriday(today()) }; saveFamily(); FX("ok"); closeSheet(); render(true); toast(fmt(u("pactSaved"), { v: tr.label })); break; }
      case "pacthow": { if (!F.pact || !PACT_HOW.includes(el.dataset.h)) break;
        F.past = F.past.concat([Object.assign({}, F.pact, { how: el.dataset.h })]).slice(-104); delete F.pact; saveFamily(); FX("ok"); render(true); pactSheet(); break; }
      case "sawopen": FX("tick"); SAW = null; sawSheet(); break;
      case "seenopen": FX("tick"); seenSheet(); break;
      case "sawto": if (P.list.includes(el.dataset.p) && el.dataset.p !== P.active) { SAW = { to: el.dataset.p, v: "" }; FX("tick"); sawSheet(); } break;
      case "sawv": if (SAW && VKEY_RE.test(el.dataset.v)) { SAW.v = SAW.v === el.dataset.v ? "" : el.dataset.v; FX("tick"); const y = sheet.scrollTop; sawSheet(); sheet.scrollTop = y; } break;
      case "sawsend": {
        if (!SAW || !P.list.includes(SAW.to)) break;
        const inp = document.getElementById("sawTx"), tx = String((inp && inp.value) || "").replace(/[<>{}\u0000-\u001f]/g, "").trim().slice(0, 120);
        if (!SAW.v && !tx) { if (inp) inp.focus(); break; }
        const now = Date.now(), m = { id: now.toString(36), from: P.active, to: SAW.to, t: now };
        if (SAW.v) m.v = SAW.v; if (tx) m.tx = tx;
        F.seen = F.seen.concat([m]).slice(-300); saveFamily(); SAW = null; FX("ok"); closeSheet(); render(true); toast(u("sawSent"), 3500); break;
      }
      case "khsave": case "twsave": twSave(); break;
      case "reviewed": if(journalDoor()){S.reviewDay=today();save();render(true);} break;
      case "twstart": S.twIntro = true; save(); FX("ok"); if (route().sc) location.hash = "#/tadwin"; else { render(); window.scrollTo(0, 0); } break;
      case "twadd": if (TW_SH[el.dataset.k] && el.dataset.k !== "kh") { FX("tick"); TWD = { k: el.dataset.k, f: "" }; twSheet(true); } break;
      case "twedit": { const k = el.dataset.k, e = ["bless", "chal", "khabia"].includes(k) && twList(k).find(x => x.id === el.dataset.id); if (!e) break;
        FX("tick"); TWD = { k: k === "khabia" ? "kh" : k === "chal" ? "chal" : e.src === "deed" ? "deed" : "bless", f: e.f || "", id: e.id, tx: e.tx || "" }; twSheet(true); break; }
      case "twf": if (TWD && STAGE_IDS.includes(el.dataset.s)) { TWD.f = TWD.f === el.dataset.s ? "" : el.dataset.s; FX("tick"); const y = sheet.scrollTop; twSheet(); sheet.scrollTop = y; } break;
      case "nbmore": NB_N += 60; FX("tick"); render(true); break;
      case "twall": if (el.dataset.k === "bless") BL_ALL = true; else if (el.dataset.k === "chal") CH_ALL = true; FX("tick"); render(true); break;
      case "chover": twOver(el.dataset.id); break;
      case "twdel": if (["notes", "bless", "chal", "khabia"].includes(el.dataset.k) && TWID_RE.test(el.dataset.id || "")) { FX("tick"); twDelSheet(el.dataset.k, el.dataset.id); } break;
      case "twdelyes": { const st = sheetState; if (!st || st.kind !== "twdel") break;
        S[st.k] = twList(st.k).filter(e => e.id !== st.id); if (st.k === "notes") { if (TWE === st.id) { TWE = null; TWX = null; } if (TW_LAST === st.id) TW_LAST = ""; }
        save(); closeSheet(); render(true); toast(u("twDeleted")); break; }
      case "nbsave": nbSave(); break;
      case "accsync": ACC.err = false; syncSoon(0); { const y = sheet.scrollTop; settingsSheet(); sheet.scrollTop = y; } break;
      case "accout": accOut(); break;
      case "accdel": accDelSheet(); break;
      case "accdelyes": if (sheetState && sheetState.kind === "accdel") accDelete(); break;
      case "adultyes": if (sheetState && sheetState.kind === "adult" && ACC.me) adultYes(el.dataset.id || ""); break;
      case "nbcancel": TWE = null; TWX = null; FX("tick"); render(true); break;
      case "nbopen": { const e = twList("notes").find(x => x.id === el.dataset.id); if (!e) break;
        TWE = e.id; TWX = null; TW_LAST = ""; FX("tick"); if (route().sc === "nb") { location.hash = "#/tadwin"; render(); } else render(true);
        { const w = document.getElementById("tw-write"), ta = document.getElementById("twNote"); if (w) w.scrollIntoView({ block: "start", behavior: RMO() ? "auto" : "smooth" }); if (ta) ta.focus({ preventScroll: true }); } break; }
      case "exgo": FX("tick"); aiRun(el.dataset.id); break;
      case "aiopt": FX("tick"); if (ACC.me) aiOptSheet(""); else extSignSheet(); break;
      case "aioff": delete S.aiOn; delete S.aiConsent; aiStopRequests(); save(); FX("tick"); render(true); toast(u("aiOffDone"), 4000); break;
      case "burnask": FX("tick"); burnAskSheet(); break;
      case "burnyes": burnStart(true); break;
      case "burnreview": burnStart(false); break;
      case "burnnext": burnNext(); break;
      case "burnnb": if (BURN) { clearTimeout(BURN_T); BURN.ph = 3; BURN.pick = []; FX("tick"); render(); window.scrollTo(0, 0); } break;
      case "nbpick": if (BURN && BURN.ph === 3 && TWID_RE.test(el.dataset.id || "")) { const id = el.dataset.id; BURN.pick = BURN.pick.includes(id) ? BURN.pick.filter(x => x !== id) : BURN.pick.concat([id]); FX("tick"); render(true); } break;
      case "nbburn": if (BURN && BURN.ph === 3 && BURN.pick.length) { const p = new Set(BURN.pick); S.notes = twList("notes").filter(e => !p.has(e.id)); if (p.has(TWE)) { TWE = null; TWX = null; } save(); FX("done"); burnEnd(); toast(u("yeNbDone")); } break;
      case "burnend": FX("tick"); burnEnd(); break;
      case "eveics": eveSaveIcs(); break;
      case "go": sheetState = null; closeSheet(); homeSel = null; break;
      case "seen": { FX("tick"); const d = today(); S.seen[d] = S.seen[d] || {}; S.seen[d][el.dataset.k] = !S.seen[d][el.dataset.k]; save(); render(true); break; }
      case "fs": S.fs = Math.max(15, Math.min(32, S.fs + +el.dataset.d)); save(); render(true); break;
      case "pick": {
        if (!QZ || !QZ.list[QZ.i] || QZ.picked != null) return;
        const q = QZ.list[QZ.i], i = +el.dataset.i, ok = i === q.correct;
        const reading = findReading(route().id,q.readingId);
        if (reading?.sceneId && (!currentScene(reading) || !reading.stageText?.body?.[L()]?.length)) return;
        if (!Number.isInteger(i) || !q.options[i] || !C.stages[route().id]?.quiz.some(x => x.id === q.id)) return;
        QZ.picked = i; if (ok) QZ.right++; FX(ok ? "ok" : "no");
        const r = route();
        if (S.answered[q.id] === undefined) {
          S.answered[q.id] = ok; (S.ansT = S.ansT || {})[q.id] = Date.now(); ev({ k: "q", s: r.id, ok }); QZ.moves = scoreQuiz(r.id, ok, q.id); QZ.again = false;
          QZ.moves.forEach(m => log(Object.assign({ why: u("quizWord") }, m))); save();
        } else { QZ.moves = null; QZ.again = true; }
        render(true); if (ok && QZ.moves) climb(QZ.moves);
        view.querySelector(".fb")?.scrollIntoView({block:"nearest"}); break;
      }
      case "qnext": if (QZ.picked == null) return; FX("tick"); QZ.i++; QZ.picked = null; QZ.moves = null; render(); window.scrollTo(0, 0); break;
      case "qagain": QZ = null; render(); break;
      case "mytog": { const d = today(); S.myDone = S.myDone || {}; const o = S.myDone[d] = S.myDone[d] || {}; o[el.dataset.i] = !o[el.dataset.i];
        const ks = Object.keys(S.myDone).sort(); ks.slice(0, Math.max(0, ks.length - 90)).forEach(k => delete S.myDone[k]); save(); render(true); break; }
      case "mydel": S.my = myList().filter(x => x.id !== el.dataset.i); save(); render(true); break;
      case "myadd": { const inp = document.getElementById("myNew"); if (inp && myAdd(inp.value, myStage)) { save(); render(true); const n = document.getElementById("myNew"); if (n) n.focus(); } break; }
      case "mysug": { const x = SUGS()[+el.dataset.i]; if (x && myAdd(t(x), x.s)) { save(); render(true); } break; }
      case "mystage": myStage = el.dataset.s || ""; render(true); break;
      case "treject": delete S.tasks[el.dataset.t]; save(); render(true); break;
      case "tdid": case "dailydid": case "tconfirm": {
        if (S.tasks[el.dataset.t] === "ok") break;
        const tid = el.dataset.t;
        if (weekTask(tid)) {
          const days = weekDays(tid);
          if (el.dataset.act === "tconfirm" && days.size < 7) break;
          days.add(today());
          (S.tr ||= {})["week:" + tid] = [...days].sort();
          if (days.size < 7) { save(); render(true); toast(weekStatus(tid)); break; }
        }
        S.tasks[el.dataset.t] = "ok"; (S.taskT = S.taskT || {})[el.dataset.t] = Date.now(); ev({ k: "task", s: el.dataset.s }); const mv = scoreTask(el.dataset.s, el.dataset.t); FX("done");
        mv.forEach(m => log(Object.assign({ why: u("taskWord") }, m))); save(); render(true);
        if (mv[0] && !climb(mv)) toast(moveText(mv[0])); break;
      }
      case "trday": {
        const tid = el.dataset.t, sg = el.dataset.s, k = el.dataset.k, d = today();
        S.tr = S.tr || {}; S.trPts = S.trPts || {}; const arr = S.tr[tid] = (S.tr[tid] || []).slice(), ix = arr.indexOf(d);
        if (ix >= 0) { arr.splice(ix, 1); save(); FX("tick"); render(true); break; }
        arr.push(d); if (arr.length > 400) arr.splice(0, arr.length - 400); ev({ k: "tier", s: sg }); FX("done");
        let mv = [], msg = "";
        if (k === "w") { if (arr.length >= 7 && S.tasks[tid] !== "ok") { S.tasks[tid] = "ok"; (S.taskT = S.taskT || {})[tid] = Date.now(); mv = scoreTask(sg, tid); msg = u("trWeekDone"); } else msg = fmt(U.trDayN, { n: Math.min(7, arr.length) }); }
        else { const due = Math.floor(arr.length / 7); if (due > (S.trPts[tid] || 0)) { S.trPts[tid] = due; mv = scoreTask(sg, tid); } msg = fmt(U.trHabitDay, { s: trStreak(tid) }); }
        mv.forEach(m => log(Object.assign({ why: u("taskWord") }, m))); save(); render(true);
        if (!(mv[0] && climb(mv))) toast(msg); break;
      }
      case "bkexport": exportData(); break;
      case "oldall": OLD_ALL = true; FX("tick"); render(true); break;
      case "oldsave": { const w = oldMine(); if (w) saveFile(new Blob([oldText(w)], { type: "text/plain;charset=utf-8" }), "tazkiya-writing-" + today() + ".txt", u("oldT")).then(ok => { if (ok) toast(u("oldSaved")); }); break; }
      case "movego": el.disabled = true; moveGo().finally(() => { el.disabled = false; }); break;
      case "evegcal": { const el2 = document.getElementById("eveTime"); window.open(eveGcalUrl(el2 && el2.value), "_blank", "noopener"); FX("ok"); closeSheet(); break; }
      case "bkimport": { const f = document.getElementById("bkFile"); if (f) f.click(); break; }
      case "bkyes": { const d = pendingImport; if (!d) break; pendingImport = null;
        if (!restoreBackup(d)) { closeSheet(); toast(u("bkFail"), 5000); break; }
        // signed in: the restored copy must not delete what the account holds, so the next sync pulls the account first (و1)
        { const sy = SYNC || syncLoad(); if (sy) { SYNC = Object.assign(sy, { cursor: "0", base: {}, gone: [], fresh: [], prof: {}, linked: false, at: 0 }); syncStore(); } }
        location.replace(location.pathname + "#/"); location.reload(); break; }
      case "histback": if (history.length > 1) history.back(); else location.hash = "#/"; break;
      case "install": if (installEv) { const ie = installEv; installEv = null; try { ie.prompt(); } catch (e) {} closeSheet(); render(true); } break;
      case "pinopen": pinBuf = ""; pinErr = false; pinSheet(); break;
      case "pin": {
        const k = el.dataset.k; pinErr = false;
        if (k === "⌫") pinBuf = pinBuf.slice(0, -1); else if (pinBuf.length < 4) pinBuf += k;
        if (pinBuf.length === 4) { if (pinBuf === "1234") { S.parent = true; pinBuf = ""; sheetState = null; closeSheet(); render(true); return; } pinErr = true; pinBuf = ""; }
        pinSheet(); break;
      }
      case "parentoff": S.parent = false; render(true); break;
      case "self": { FX("tick"); const d = today(); const id = el.dataset.s; S.self[d] = id; log({ self: id }); save(); render(true); toast(u("selfSaved")); break; }
      case "reset": S = Object.assign(fresh(), { resetAt: Date.now(), lang: S.lang }); save(); QZ = null; render(); toast(u("resetDone")); break;
    }
  }
  document.addEventListener("change", e => {
    if (e.target && e.target.id === "fxVol" && window.TZFX) { window.TZFX.set("vol", e.target.value); FX("ok"); return; }
    if (e.target && e.target.id === "profName") {
      S.name = String(e.target.value || "").replace(/[<>{}\u0000-\u001f]/g, "").trim().slice(0, 20); save(); render(true);
    }
  });
  document.addEventListener("toggle", e => { if (e.target && e.target.classList && e.target.classList.contains("tf-all")) { try { sessionStorage.setItem(TFOK, e.target.open ? "1" : "0"); } catch (er) {} } }, true);
  document.addEventListener("click", e => {
    if (e.target && e.target.closest && e.target.closest(".tz-hap")) return;
    const el = e.target.closest("[data-act]");
    if (!el) { if (!sheet.hidden && !sheet.contains(e.target) && !e.target.closest(".top")) closeSheet(); return; }
    if (el.tagName !== "A") e.preventDefault();
    act(el);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { closeSheet(); return; }
    if (e.key === "Enter" && e.target && e.target.id === "eveG") { e.preventDefault(); const b = document.querySelector('[data-act="evenext"]'); if (b) act(b); return; }
    if (e.key === "Enter" && e.target && e.target.id === "myNew") { e.preventDefault(); const b = document.querySelector('[data-act="myadd"]'); if (b) act(b); return; }
    if (e.key === "Tab" && !sheet.hidden && sheet.contains(document.activeElement)) {
      const fs = focusables(); if (!fs.length) return;
      const first = fs[0], last = fs[fs.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement.id === "sheetT")) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-act][role=button]")) { e.preventDefault(); act(e.target); }
  });
  scrim.addEventListener("click", closeSheet);
  // the storybook turns with the arrow keys and with a sideways swipe (in Arabic the next page lies to the left)
  document.addEventListener("keydown", e => {
    if (!sheet.hidden || !view.querySelector(".sbook") || (e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target && e.target.closest && e.target.closest("input, textarea, select")) return;
    e.preventDefault(); bookTurn((e.key === "ArrowLeft") === (L() === "ar") ? 1 : -1);
  });
  let bkX = null;
  document.addEventListener("pointerdown", e => { bkX = e.isPrimary && e.target.closest && e.target.closest(".sbook .bk") && !e.target.closest("button, a") ? [e.clientX, e.clientY] : null; }, true);
  document.addEventListener("pointerup", e => {
    if (!bkX) return; const dx = e.clientX - bkX[0], dy = e.clientY - bkX[1]; bkX = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) bookTurn((dx < 0) === (L() === "ar") ? -1 : 1);
  }, true);
  document.addEventListener("pointercancel", () => { bkX = null; }, true);
  // the free writing is kept as a draft while it is typed, so a redraw or a reload never loses it
  document.addEventListener("input", e => { const el = e.target; if (!el || el.id !== "twNote") return;
    if (TWE) { TWX = el.value; return; }
    S.twDraft = el.value.slice(0, NOTE_LEN); if (!S.twDraft.trim()) delete S.twDraft; clearTimeout(DR_T); DR_T = setTimeout(save, 400); });
  document.addEventListener("error", e => { const t = e.target; if (t && t.tagName === "IMG" && t.classList.contains("gpic")) { GPIC_BAD = true; t.remove(); } }, true);
  addEventListener("resize", () => { const svg = view.querySelector(".hmsvg"); if (svg && HM.f && !svg.classList.contains("moving")) { const st = svg.parentNode; svg.setAttribute("viewBox", hmView(HM.f, st.clientWidth / Math.max(1, st.clientHeight)).join(" ")); } });
  if (window.visualViewport) { const vv = window.visualViewport, kb = () => document.documentElement.style.setProperty("--kb", Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) + "px"); vv.addEventListener("resize", kb); vv.addEventListener("scroll", kb); }
  document.addEventListener("focusin", e => { if (e.target && e.target.matches && e.target.matches(".sheet input:not([type=range]):not([type=file])")) setTimeout(() => { try { e.target.scrollIntoView({ block: "center" }); } catch (x) {} }, 300); });
  let swY = null;
  sheet.addEventListener("touchstart", e => { const r = sheet.getBoundingClientRect(); swY = (e.touches[0].clientY - r.top < 44 || sheet.scrollTop <= 0) ? e.touches[0].clientY : null; }, { passive: true });
  sheet.addEventListener("touchend", e => {
    if (swY == null) return; const dy = e.changedTouches[0].clientY - swY; swY = null;
    if (!sheet.querySelector(".sheet-more")) { if (dy > 70 && sheet.scrollTop <= 0) closeSheet(); return; }
    if (dy < -50 && !sheet.classList.contains("expanded")) setExpanded(true);
    else if (dy > 60 && sheet.scrollTop <= 0) { if (sheet.classList.contains("expanded")) setExpanded(false); else closeSheet(); }
  }, { passive: true });
  const NARROW = window.matchMedia ? matchMedia("(max-width: 340px)") : null;
  function setBtnFace() {
    const sb = document.getElementById("setBtn"); if (!sb) return;
    const due = !!keepDue(), dot = due || (!ACC.me && !SYNC && ACC.google), k = canon([P.active, S.edition, S.gender, S.av || "", avUsesG(S, P.active) ? gpic() : "", dot]);
    if (sb.dataset.k !== k) { sb.dataset.k = k; sb.innerHTML = `<span class="av">${avatarHtml(S, P.active)}</span>${dot ? '<i class="sdot" aria-hidden="true"></i>' : ""}`; }
    sb.setAttribute("aria-label", u("setT") + (due ? (L() === "ar" ? "، " : ", ") + u("bkRemT") : "")); sb.title = u("setT");
  }
  function langLabel() {
    const b = document.getElementById("langBtn"); if (!b) return;
    const full = L() === "ar" ? "English" : "العربية";
    b.textContent = L() === "ar" ? "EN" : "عربي"; b.setAttribute("aria-label", b.textContent + (L() === "ar" ? ", " : "، ") + full); b.lang = L() === "ar" ? "en" : "ar";
  }
  if (NARROW && NARROW.addEventListener) NARROW.addEventListener("change", langLabel);
  document.getElementById("langBtn").addEventListener("click", () => {
    S.lang = L() === "ar" ? "en" : "ar"; save(); FX("tick"); render(true);
    if (sheetState && sheetState.kind === "stage") stageSheet(sheetState.s, sheetState.i);
    else if (sheetState && sheetState.kind === "summit") summitSheet();
    else if (sheetState && sheetState.kind === "pin") pinSheet();
    else if (sheetState && sheetState.kind === "intro") introSheet();
    else if (sheetState && sheetState.kind === "settings") settingsSheet();
    else if (sheetState && sheetState.kind === "virtue") virtueSheet(sheetState.v, sheetState.f);
    else if (sheetState && sheetState.kind === "slot") slotSheet();
    else if (sheetState && sheetState.kind === "prophets") prophetsSheet();
    else if (sheetState && sheetState.kind === "share") shareSheet();
    else if (sheetState && sheetState.kind === "ios") iosSheet();
    else if (sheetState && sheetState.kind === "profadd") profAddSheet();
    else if (sheetState && sheetState.kind === "age") ageSheet();
    else if (sheetState && sheetState.kind === "edlink") edLinkSheet(sheetState.ep);
    else if (sheetState && sheetState.kind === "everemind") eveRemindSheet();
    else if (sheetState && sheetState.kind === "tw") twSheet();
    else if (sheetState && sheetState.kind === "twdel") twDelSheet(sheetState.k, sheetState.id);
    else if (sheetState && sheetState.kind === "burnask") burnAskSheet();
    else if (sheetState && sheetState.kind === "move") moveSheet(sheetState.big);
    else if (sheetState && sheetState.kind === "pact") pactSheet();
    else if (sheetState && sheetState.kind === "saw") sawSheet();
    else if (sheetState && sheetState.kind === "seen") seenSheet();
    else if (sheetState && sheetState.kind === "sawgot") sawGotSheet(sheetState.ids);
    const ub = document.getElementById("updBar"); if (ub) { ub.remove(); updateBar(); }
  });
  window.addEventListener("hashchange", () => {
    document.querySelector(".climb")?.remove();
    if (COACH) coachEnd(true);
    if (!sheet.hidden) { sheetState = null; sheet.hidden = true; scrim.hidden = true; setInert(false); document.body.classList.remove("sheet-open", "intro-open"); }
    if (route().name !== "tadwin" && BURN) { clearTimeout(BURN_T); BURN = null; }
    ttsStop(); homeSel = null; homeDeg = -1; signIx = 0; aloudOn = false; aloudIx = 0; aloudAuto = null; render(); window.scrollTo(0, 0); view.focus({ preventScroll: true });
    { const rs = route().sec, el = rs && document.getElementById(rs); if (el) el.scrollIntoView({ block: "start" }); if (el && rs === "tw-seen") seenSheet(); }
    if (pendingSummit) { pendingSummit = false; summitSheet(); }
    if (pendingDeg) { const pd = pendingDeg; pendingDeg = null; openDegOnHand(pd.id, pd.i); }
    if (pendingIntro) { pendingIntro = false; introSheet(); }
  });

  if (params.get("map") && MAPS[params.get("map")]) { S.map = params.get("map"); save(); }
  const TOUR_Q = params.get("tour") === "1"; // the hand's guide at once (tests and a shared link)
  if (TOUR_Q) { S.intro = true; S.guide = false; }
  applyEdition(boot);
  function boot() {
    BOOTED = true;
    const header = document.querySelector(".top");
    if (header) { header.inert = false; header.style.removeProperty("visibility"); }
    // both editions open on the hand (owner's decision, 27 Nov 2026): the adult hand lives on #/me, so a plain open goes there
    if (ADU() && S.intro && !MOVE_IN && !window.TZ_MOVE && (location.hash === "" || location.hash === "#/")) { try { history.replaceState(null, "", location.pathname + location.search + "#/me"); } catch (e) {} }
    render(); accInit();
    const sel = params.get("sel");
    if (sel && isStage(sel) && ADU() && route().name === "home") { try { history.replaceState(null, "", location.pathname + location.search + "#/me"); } catch (e) {} render(); } // direction 4: the adult hand is on #/me
    if (MOVE_IN) { S.intro = true; save(); moveIn(MOVE_IN); }
    else if (window.TZ_MOVE) moveSheet();
    else if (params.get("restore") === "1") { S.intro = true; save(); settingsSheet(); }
    else if (sel && isStage(sel) && handRoute() && hmOn() && params.get("deg") != null && C.stages[sel].degrees[+params.get("deg")]) openDegOnHand(sel, +params.get("deg"));
    else if (sel && isStage(sel) && handRoute() && fingerOf(sel)) { homeSel = "L:" + fingerOf(sel); homeDeg = params.get("deg") ? +params.get("deg") : -1; render(); stageSheet(sel, homeDeg); }
    else if (sel === "summit") summitSheet();
    else if (params.get("intro") === "0") { S.intro = true; if (!TOUR_Q) { S.tour = true; S.guide = true; S.routeTour = true; } save(); try { sessionStorage.setItem(FILMV, "1"); } catch (e) {} }
    // every first open gets the introduction, whatever page it lands on (owner's decision, 30 Nov 2026); only the printable poster is left alone
    else if (!S.intro && route().name !== "poster") {
      introSheet();
      const g = window.tzFirstGroup;
      delete window.tzFirstGroup;
      if (!S.edition && GRPS.includes(g)) sheet.querySelector(`[data-act="introed"][data-g="${g}"]`)?.click();
    }
    // the story of the hand opens every visit, with Skip from the first second, so no one is left on a page they do not
    // understand (owner's decision, 30 Nov 2026); once per visit, not on every reload, and never over another sheet
    else if (!TOUR_Q && !edLink && sheet.hidden && route().name !== "poster" && !filmVisit()) playFilm(false);
    setTimeout(sawCheck, 700);
    if (edLink) edLinkSheet(edLink);
    else if (edLinkNote) toast(fmt(U.linkSwitched, { p: profPhrase(P.active, S) + ((S.name || "").trim() || !ADU() ? " (" + u(ADU() ? "edAdult" : "edKids") + ")" : "") }), 4000);
  }
})();
