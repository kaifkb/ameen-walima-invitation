"use strict";

// The printed invitation supplies the English copy. Each row supplies its
// Urdu, Hindi and Kannada equivalents, preserving the original markup.
const languages = ["en", "ur", "hi", "kn"];
const phrases = {
  "From the Yargatti Family": ["یرگٹّی فیملی کی جانب سے", "यरगट्टी परिवार की ओर से", "ಯರಗಟ್ಟಿ ಕುಟುಂಬದ ವತಿಯಿಂದ"],
  "Yargatti Family": ["یرگٹّی فیملی", "यरगट्टी परिवार", "ಯರಗಟ್ಟಿ ಕುಟುಂಬ"],
  "You’re": ["آپ", "आप", "ತಮಗೆ"],
  "invited.": ["مدعو ہیں۔", "सादर आमंत्रित हैं।", "ಆತ್ಮೀಯ ಆಹ್ವಾನ."],
  "Dawat-e-Walima": ["دعوتِ ولیمہ", "दावत-ए-वलीमा", "ದಾವತ್-ಎ-ವಲೀಮಾ"],
  "Dawat-e-": ["دعوتِ ", "दावत-ए-", "ದಾವತ್-ಎ-"],
  "Walima": ["ولیمہ", "वलीमा", "ವಲೀಮಾ"],
  "Touch the seal to open": ["دعوت نامہ کھولنے کے لیے موہر پر ٹیپ کریں", "निमंत्रण खोलने के लिए मोहर पर टैप करें", "ಆಹ್ವಾನಪತ್ರ ತೆರೆಯಲು ಮುದ್ರೆಯನ್ನು ಸ್ಪರ್ಶಿಸಿ"],
  "Choose language": ["زبان منتخب کریں", "भाषा चुनें", "ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ"],
  "Open invitation": ["دعوت نامہ کھولیں", "निमंत्रण खोलें", "ಆಹ್ವಾನಪತ್ರ ತೆರೆಯಿರಿ"],
  "Skip to invitation": ["دعوت نامے پر جائیں", "निमंत्रण पर जाएँ", "ಆಹ್ವಾನಪತ್ರಕ್ಕೆ ಹೋಗಿ"],
  "The Walima": ["ولیمہ", "वलीमा", "ವಲೀಮಾ"],
  "Party map": ["تقریب کا نقشہ", "पार्टी का नक्शा", "ಔತಣದ ನಕ್ಷೆ"],
  "Play music": ["موسیقی چلائیں", "संगीत चलाएँ", "ಸಂಗೀತ ಕೇಳಿ"],
  "Mute": ["آواز بند کریں", "आवाज़ बंद करें", "ಧ್ವನಿ ನಿಲ್ಲಿಸಿ"],
  "Unmute": ["آواز کھولیں", "आवाज़ चालू करें", "ಧ್ವನಿ ಆನ್ ಮಾಡಿ"],
  "Background music": ["پس منظر کی موسیقی", "पृष्ठभूमि संगीत", "ಹಿನ್ನೆಲೆ ಸಂಗೀತ"],
  "Play background music": ["پس منظر کی موسیقی چلائیں", "संगीत चलाएँ", "ಹಿನ್ನೆಲೆ ಸಂಗೀತ ಕೇಳಿ"],
  "Mute background music": ["موسیقی کی آواز بند کریں", "संगीत की आवाज़ बंद करें", "ಸಂಗೀತದ ಧ್ವನಿ ನಿಲ್ಲಿಸಿ"],
  "Music couldn’t load. Tap the music button to try again.": ["موسیقی لوڈ نہیں ہوئی۔ دوبارہ کوشش کے لیے موسیقی کا بٹن دبائیں۔", "संगीत लोड नहीं हुआ। फिर से कोशिश करने के लिए संगीत का बटन दबाएँ।", "ಸಂಗೀತ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಲು ಸಂಗೀತದ ಗುಂಡಿ ಒತ್ತಿ."],
  "Share": ["شیئر کریں", "साझा करें", "ಹಂಚಿಕೊಳ್ಳಿ"],
  "invitation": ["", "", ""],
  "Share invitation on WhatsApp": ["واٹس ایپ پر دعوت نامہ شیئر کریں", "WhatsApp पर निमंत्रण साझा करें", "WhatsApp ಮೂಲಕ ಆಹ್ವಾನ ಹಂಚಿಕೊಳ್ಳಿ"],
  "With joyful hearts": ["بڑی خوشی کے ساتھ", "बड़ी खुशी के साथ", "ಸಂತಸದಿಂದ"],
  "Please join us for the Reception of our Son.": ["ہمارے بیٹے کی دعوتِ ولیمہ میں اہلِ خانہ سمیت تشریف لائیے۔", "हमारे बेटे के रिसेप्शन में सपरिवार पधारें।", "ನಮ್ಮ ಮಗನ ಆರತಕ್ಷತೆಗೆ ತಾವು ಕುಟುಂಬ ಸಮೇತರಾಗಿ ಬಂದು ಹರಸಬೇಕಾಗಿ ಕೋರುತ್ತೇವೆ."],
  "Ameen": ["امین", "अमीन", "ಅಮೀನ್"],
  "Safeera": ["سَفِیرہ", "सफ़ीरा", "ಸಫೀರಾ"],
  "&": ["اور", "और", "ಮತ್ತು"],
  "Sunday 27th December": ["اتوار، ۲۷ دسمبر", "रविवार, 27 दिसंबर", "ಭಾನುವಾರ, 27 ಡಿಸೆಂಬರ್"],
  "Sunday 27th December 2026": ["اتوار، ۲۷ دسمبر ۲۰۲۶", "रविवार, 27 दिसंबर 2026", "ಭಾನುವಾರ, 27 ಡಿಸೆಂಬರ್ 2026"],
  "Hubli": ["ہبلی", "हुबली", "ಹುಬ್ಬಳ್ಳಿ"],
  "View the Ceremony": ["ولیمہ کی تفصیلات", "वलीमा का विवरण", "ವಲೀಮಾ ವಿವರಗಳು"],
  "Save the date": ["کیلنڈر میں محفوظ کریں", "कैलेंडर में जोड़ें", "ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಿ"],
  "Masha Allah": ["ما شاء اللہ", "माशा अल्लाह", "ಮಾಶಾ ಅಲ್ಲಾಹ್"],
  "The Walima Ceremony": ["تقریبِ ولیمہ", "वलीमा समारोह", "ವಲೀಮಾ ಸಮಾರಂಭ"],
  "Late Mr. Janab Altaf Hussain Yargatti": ["مرحوم جناب الطاف حسین یرگٹّی", "स्वर्गीय जनाब अल्ताफ़ हुसैन यरगट्टी", "ದಿವಂಗತ ಜನಾಬ್ ಅಲ್ತಾಫ್ ಹುಸೇನ್ ಯರಗಟ್ಟಿ"],
  "Late Mr. Yusuf Yargatti.": ["مرحوم یوسف یرگٹّی۔", "स्वर्गीय यूसुफ़ यरगट्टी।", "ದಿವಂಗತ ಯೂಸುಫ್ ಯರಗಟ್ಟಿ."],
  "Of Gokul Road, Hubli, invite you to the Reception of their Son.": ["ساکن گوکل روڈ، ہبلی، اپنے بیٹے کی دعوتِ ولیمہ میں شرکت کی دعوت دیتے ہیں۔", "निवासी गोकुल रोड, हुबली, अपने बेटे के रिसेप्शन में शामिल होने का सादर निमंत्रण देते हैं।", "ಗೋಕುಲ್ ರಸ್ತೆ, ಹುಬ್ಬಳ್ಳಿಯ ನಿವಾಸಿಗಳು, ತಮ್ಮ ಮಗನ ಆರತಕ್ಷತೆಗೆ ನಿಮ್ಮನ್ನು ಆಹ್ವಾನಿಸುತ್ತಾರೆ."],
  "12:45 PM": ["دوپہر ۱۲:۴۵ بجے", "दोपहर 12:45 बजे", "ಮಧ್ಯಾಹ್ನ 12:45 ಗಂಟೆಗೆ"],
  "Son of the late Altaf Hussain Yargatti of Hubli.": ["ہبلی کے مرحوم الطاف حسین یرگٹّی کے صاحبزادے۔", "हुबली के स्वर्गीय अल्ताफ़ हुसैन यरगट्टी के पुत्र।", "ಹುಬ್ಬಳ್ಳಿಯ ದಿವಂಗತ ಅಲ್ತಾಫ್ ಹುಸೇನ್ ಯರಗಟ್ಟಿ ಅವರ ಪುತ್ರ."],
  "Kusugal Garden": ["کسوگل گارڈن", "कुसुगल गार्डन", "ಕುಸುಗಲ್ ಗಾರ್ಡನ್"],
  "Vani Plots, Gudihal Road, Hubli": ["وانی پلاٹس، گڈی ہال روڈ، ہبلی", "वाणी प्लॉट्स, गुडिहाल रोड, हुबली", "ವಾಣಿ ಪ್ಲಾಟ್ಸ್, ಗುಡಿಹಾಳ ರಸ್ತೆ, ಹುಬ್ಬಳ್ಳಿ"],
  "View map": ["نقشہ دیکھیں", "नक्शा देखें", "ನಕ್ಷೆ ನೋಡಿ"],
  "For both couples": ["دونوں جوڑوں کے لیے", "दोनों जोड़ों के लिए", "ಎರಡೂ ಜೋಡಿಗಳಿಗಾಗಿ"],
  "The Reception": ["استقبالیہ کی", "रिसेप्शन का", "ಆರತಕ್ಷತೆಯ"],
  "celebration": ["مشترکہ تقریب", "साझा जश्न", "ಔತಣಕೂಟ"],
  "Please join both couples and their families for one shared wedding party at Kusugal Garden.": ["کسوگل گارڈن میں دونوں جوڑوں اور ان کے اہلِ خانہ کے ساتھ شادی کی مشترکہ تقریب میں شریک ہوں۔", "कुसुगल गार्डन में दोनों जोड़ों और उनके परिवारों के साथ शादी के साझा जश्न में शामिल हों।", "ಕುಸುಗಲ್ ಗಾರ್ಡನ್‌ನಲ್ಲಿ ಎರಡೂ ಜೋಡಿಗಳು ಮತ್ತು ಅವರ ಕುಟುಂಬಗಳೊಂದಿಗೆ ಮದುವೆಯ ಔತಣಕೂಟದಲ್ಲಿ ಪಾಲ್ಗೊಳ್ಳಿ."],
  "Get directions": ["راستہ دیکھیں", "रास्ता देखें", "ದಾರಿ ನೋಡಿ"],
  "With best compliments from": ["نیک تمناؤں کے ساتھ", "हार्दिक शुभकामनाओं सहित", "ಶುಭ ಹಾರೈಕೆಗಳೊಂದಿಗೆ"],
  "The Yargatti Family": ["یرگٹّی فیملی", "यरगट्टी परिवार", "ಯರಗಟ್ಟಿ ಕುಟುಂಬ"],
  "Relatives & friends": ["رشتہ دار اور دوست احباب", "रिश्तेदार और मित्र", "ಬಂಧುಗಳು ಮತ್ತು ಮಿತ್ರರು"],
  "View the printed invitation": ["اصل دعوت نامہ دیکھیں", "मूल निमंत्रण पत्र देखें", "ಮುದ್ರಿತ ಆಹ್ವಾನಪತ್ರ ನೋಡಿ"],
  "Main navigation": ["مرکزی فہرست", "मुख्य मेन्यू", "ಮುಖ್ಯ ಮೆನು"],
  "Guest controls": ["مہمانوں کے اختیارات", "अतिथि विकल्प", "ಅತಿಥಿಗಳ ಆಯ್ಕೆಗಳು"],
  "Find Kusugal Garden on Google Maps": ["گوگل میپس پر کسوگل گارڈن دیکھیں", "Google Maps पर कुसुगल गार्डन देखें", "Google Maps ನಲ್ಲಿ ಕುಸುಗಲ್ ಗಾರ್ಡನ್ ನೋಡಿ"],
  "Google Map of Kusugal Garden, the shared wedding party venue": ["مشترکہ تقریب کے مقام کسوگل گارڈن کا نقشہ", "साझा समारोह स्थल कुसुगल गार्डन का नक्शा", "ಔತಣಕೂಟದ ಸ್ಥಳವಾದ ಕುಸುಗಲ್ ಗಾರ್ಡನ್‌ನ ನಕ್ಷೆ"],
  "A painted Mughal garden seen through a rose-lined arch, with cypress trees and a fountain.": ["گلابوں کی محراب سے نظر آتا ہوا مغلیہ باغ، سرو کے درخت اور فوارہ۔", "गुलाबों की मेहराब से दिखता मुग़ल बाग़, सरू के पेड़ और एक फ़व्वारा।", "ಗುಲಾಬಿಗಳ ಕಮಾನಿನ ಮೂಲಕ ಕಾಣುವ ಮೊಘಲ್ ಉದ್ಯಾನ, ಸೈಪ್ರಸ್ ಮರಗಳು ಮತ್ತು ಕಾರಂಜಿ."]
};

let guestLanguage = "en";
function localize(english) {
  const row = phrases[english];
  return guestLanguage === "en" || !row ? english : row[languages.indexOf(guestLanguage) - 1];
}
const languageShell = document.querySelector(".language-tools");
const languageChoices = languageShell.querySelector(".language-island");
const globe = languageShell.querySelector(".language-globe");
const languageButtons = [...languageChoices.querySelectorAll("[data-language]")];
let morph;
let islandOpen = true;

function shapeIsland(expanded, docked, animate = true) {
  const start = languageShell.getBoundingClientRect();
  if (morph) morph.cancel();
  islandOpen = expanded;
  languageShell.classList.toggle("docked", docked);
  languageShell.classList.toggle("compact", !expanded);
  languageChoices.inert = !expanded;
  languageChoices.setAttribute("aria-hidden", String(!expanded));
  globe.setAttribute("aria-expanded", String(expanded));
  const end = languageShell.getBoundingClientRect();
  if (animate && !reducedMotion.matches && languageShell.animate && start.width && docked) {
    const frame = rect => ({left:rect.left+"px", top:rect.top+"px", width:rect.width+"px", height:rect.height+"px", right:"auto",bottom:"auto"});
    morph = languageShell.animate([frame(start), frame(end)], {
      duration:570, easing:"cubic-bezier(.22,.8,.22,1)"
    });
  }
}

function dockLanguageIsland() {
  shapeIsland(false, true);
}

function updateGuestLinks() {
  const namePair = (a,b) => [localize(a),localize("&"),localize(b)].join(" ");
  const message = [
    localize("Dawat-e-Walima")+" · "+localize("Yargatti Family"),
    localize("Sunday 27th December 2026")+" · "+localize("Hubli"), "",
    localize("12:45 PM")+" · "+namePair("Ameen","Safeera"),
    localize("Kusugal Garden")+", "+localize("Vani Plots, Gudihal Road, Hubli"), "",
    localize("Please join us for the Reception of our Son.")
  ];
  const calendar = document.querySelector("[data-calendar]");
  const event = new URL(calendar.href);
  event.searchParams.set("text", message[0]);
  event.searchParams.set("location", localize("Hubli"));
  event.searchParams.set("details", [localize("Hubli") + " (IST, UTC+05:30)", "", ...message.slice(3)].join("\n"));
  calendar.href = event.href;
  const address = new URL(location.href);
  if (/^https?:$/.test(address.protocol) && !/^(localhost|127(?:\.\d+){3}|\[::1\])$/.test(address.hostname)) {
    address.search = "";
    address.hash = "";
    if (guestLanguage !== "en") address.searchParams.set("lang",guestLanguage);
    message.push("",address.href);
  }
  const share = new URL("https://wa.me/");
  share.searchParams.set("text",message.join("\n"));
  document.querySelector("[data-share]").href = share.href;
}

function setupLanguageIsland() {
  const textBindings = [];
  const walker = document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (Object.hasOwn(phrases,node.data.trim()) && !node.parentElement.closest("#music-toggle,.music-notice,.envelope-family")) {
      textBindings.push([node,node.data]);
    }
  }
  const attributes = [];
  for (const el of document.querySelectorAll("[aria-label],[title],[alt]")) {
    for (const name of ["aria-label","title","alt"]) {
      const value = el.getAttribute(name);
      if (value && Object.hasOwn(phrases,value)) attributes.push([el,name,value]);
    }
  }
  function selectLanguage(code, remember) {
    guestLanguage = languages.includes(code) ? code : "en";
    document.documentElement.lang = guestLanguage+"-IN";
    document.documentElement.dir = guestLanguage === "ur" ? "rtl" : "ltr";
    const sender = document.querySelector(".envelope-family");
    sender.querySelector("span").hidden = guestLanguage !== "en";
    sender.querySelector("strong").textContent = guestLanguage === "en"
      ? "Yargatti Family" : localize("From the Yargatti Family");
    for (const [node,original] of textBindings) {
      node.data = original.replace(original.trim(), () => localize(original.trim()));
    }
    for (const [el,name,original] of attributes) el.setAttribute(name,localize(original));
    document.title = localize("Dawat-e-Walima")+" · "+localize("The Yargatti Family");
    languageButtons.forEach((btn,index) => {
      const chosen = btn.dataset.language === guestLanguage;
      btn.setAttribute("aria-pressed",String(chosen));
      if (chosen) languageChoices.style.setProperty("--choice",index);
    });
    if (notice.textContent) notice.textContent = localize("Music couldn’t load. Tap the music button to try again.");
    updateMusicControl();
    updateGuestLinks();
    if (remember) {
      try { localStorage.setItem("yargatti-language",guestLanguage); } catch {}
    }
  }
  let preferred;
  try { preferred = localStorage.getItem("yargatti-language"); } catch {}
  selectLanguage(new URL(location.href).searchParams.get("lang") || preferred || "en",false);
  languageShell.hidden = false;
  function moveToPage() {
    document.body.append(languageShell);
    shapeIsland(false,true,false);
  }
  if (envelope.open) envelope.addEventListener("close",moveToPage,{once:true});
  else moveToPage();
  languageButtons.forEach(btn => btn.addEventListener("click",() => {
    selectLanguage(btn.dataset.language,true);
    if (languageShell.classList.contains("docked")) {
      dockLanguageIsland();
      globe.focus({preventScroll:true});
    }
  }));
  globe.addEventListener("click",() => {
    shapeIsland(!islandOpen,true);
    if (islandOpen) languageChoices.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  });
  document.addEventListener("keydown",event => {
    if (event.key==="Escape" && islandOpen && languageShell.classList.contains("docked")) {
      event.preventDefault();
      dockLanguageIsland();
      globe.focus({preventScroll:true});
    }
  });
  document.addEventListener("pointerdown",event => {
    if (islandOpen && languageShell.classList.contains("docked") && !languageShell.contains(event.target)) dockLanguageIsland();
  });
}