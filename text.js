/** Every word on the site, in both languages. */
export const TEXT = {
  en: {
    skip: "Skip to main content", get: "Get the app",
    legal: "Kurogane is an unofficial app. Covers, videos and music in the pictures belong to their owners and come from the providers the app reads.",
    code: "Source code", changes: "What's new", releases: "All releases", issues: "Report a problem",
    groupSite: "Kurogane", groupDiscover: "Discover", groupLibrary: "Library",
    overview: "Overview", icon: "New icon", pages: "App pages", toLight: "Use the light theme", toDark: "Use the dark theme",
    version: "Version",
    tagline: "Anime, movies, series and music in one app. Search six providers at once, go on where you stopped, and keep episodes and songs for when you're offline.",
    downloadFor: "Download for", download: "Download", allFiles: "Choose a file", seeAll: "See all",
    pagesLead: "Every picture was taken in the app itself, with its real content.",
    look: "On the computer and the phone", previous: "Previous", next: "Next", enlarge: "Open the full-size picture:", close: "Close",
    computer: "Computer", phone: "Phone", kind: "View", inside: "On this page", free: "Free",
    iconLead: "The new mark draws itself when the app opens. This is the app's own animation.", iconNow: "The new icon", iconDraw: "Opening animation", replay: "Play again",
    getLead: "Choose your device. Files come straight from the project's GitHub releases.", getMain: "Recommended", yours: "Your device", mb: "MB",
    windows: "Windows", windowsText: "64-bit Windows. The app updates itself.",
    android: "Android", androidText: "One file for nearly every recent phone. Your phone asks for permission to install apps from the browser.",
    linux: "Linux", linuxText: "The AppImage runs on most 64-bit distributions, with nothing to install.",
    setup: "Installer", msi: "MSI package, for managed computers",
    arm64: "Most phones (arm64)", armv7: "Older 32-bit phones", x64: "Emulators and Chromebooks (x86_64)", x86: "Older emulators (x86)",
    appimage: "AppImage, for most distributions", deb: "Debian and Ubuntu", rpm: "Fedora and openSUSE",
    apple: "Mac, iPhone and iPad", appleText: "New versions are paused. Version 0.8.1 was the last one with files for them.", appleGo: "Open 0.8.1",
    appleNote: "There is no new version for this device. These are the files for the others.",
  },
  ar: {
    skip: "انتقل إلى المحتوى", get: "حمّل التطبيق",
    legal: "Kurogane تطبيق غير رسمي. الأغلفة والفيديوهات والموسيقى الظاهرة في الصور ملك لأصحابها، وتأتي من المصادر التي يقرأ منها التطبيق.",
    code: "الكود المصدري", changes: "ما الجديد", releases: "كل الإصدارات", issues: "أبلغ عن مشكلة",
    groupSite: "Kurogane", groupDiscover: "اكتشف", groupLibrary: "المكتبة",
    overview: "نظرة عامة", icon: "الأيقونة الجديدة", pages: "صفحات التطبيق", toLight: "استخدم المظهر الفاتح", toDark: "استخدم المظهر الداكن",
    version: "الإصدار",
    tagline: "أنمي وأفلام ومسلسلات وموسيقى في تطبيق واحد. ابحث في ستة مصادر دفعة واحدة، وأكمل من حيث توقفت، واحفظ الحلقات والأغاني لتشغيلها بلا إنترنت.",
    downloadFor: "حمّل لنظام", download: "تحميل", allFiles: "اختر الملف", seeAll: "عرض الكل",
    pagesLead: "كل الصور مأخوذة من التطبيق نفسه بمحتواه الحقيقي.",
    look: "على الكمبيوتر والهاتف", previous: "السابق", next: "التالي", enlarge: "افتح الصورة بحجمها الكامل:", close: "إغلاق",
    computer: "الكمبيوتر", phone: "الهاتف", kind: "العرض", inside: "في هذه الصفحة", free: "مجاني",
    iconLead: "ترسم العلامة الجديدة نفسها عند فتح التطبيق. هذه حركة التطبيق ذاتها.", iconNow: "الأيقونة الجديدة", iconDraw: "حركة الافتتاح", replay: "أعد التشغيل",
    getLead: "اختر جهازك. الملفات تأتي مباشرة من إصدارات المشروع على GitHub.", getMain: "الأنسب", yours: "جهازك", mb: "م.ب",
    windows: "ويندوز", windowsText: "ويندوز 64 بت. يحدّث التطبيق نفسه.",
    android: "أندرويد", androidText: "ملف واحد يناسب معظم الهواتف الحديثة. سيطلب هاتفك الإذن بتثبيت التطبيقات من المتصفح.",
    linux: "لينكس", linuxText: "يعمل ملف AppImage على معظم توزيعات 64 بت دون تثبيت.",
    setup: "ملف التثبيت", msi: "حزمة MSI لأجهزة المؤسسات",
    arm64: "معظم الهواتف (arm64)", armv7: "الهواتف القديمة 32 بت", x64: "المحاكيات وأجهزة Chromebook", x86: "المحاكيات القديمة (x86)",
    appimage: "AppImage لمعظم التوزيعات", deb: "ديبيان وأوبونتو", rpm: "فيدورا وopenSUSE",
    apple: "ماك وآيفون وآيباد", appleText: "الإصدارات الجديدة متوقفة لها حاليًا، وآخر إصدار شملها هو 0.8.1.", appleGo: "افتح 0.8.1",
    appleNote: "لا يوجد إصدار جديد لهذا الجهاز. هذه ملفات الأجهزة الأخرى.",
  },
};

/** The app's pages, as [name, summary, details]. `phone` says whether a phone picture exists. */
export const PAGES = [
  {
    id: "home", icon: "home", group: "Discover", phone: true,
    en: ["Home", "A title picked for the day, the episodes you were watching, and shelves of what's new.", [
      ["play", "Continue watching", "One card per title. It opens at the minute you left."],
      ["calendar", "Latest episodes", "New episodes as they are added, then films and shelves by genre."],
      ["refresh", "Pull to refresh", "Pull the page down to load it again, with a finger, the mouse or the wheel."]]],
    ar: ["الرئيسية", "عمل مختار لليوم، والحلقات التي كنت تشاهدها، ورفوف لكل جديد.", [
      ["play", "أكمل المشاهدة", "بطاقة واحدة لكل عمل، تفتح عند الدقيقة التي توقفت فيها."],
      ["calendar", "أحدث الحلقات", "الحلقات الجديدة فور إضافتها، ثم الأفلام ورفوف التصنيفات."],
      ["refresh", "اسحب للتحديث", "اسحب الصفحة إلى الأسفل لتحديثها، بالإصبع أو الفأرة أو العجلة."]]],
  },
  {
    id: "browse", icon: "compass", group: "Discover", phone: true,
    en: ["Browse", "The whole catalogue of the provider you choose.", [
      ["compass", "Genre and type", "Narrow the list down to what you feel like watching."],
      ["plus", "Card menu", "Right-click or hold a card to add it to a list."]]],
    ar: ["التصفح", "كتالوج المصدر الذي تختاره كاملًا.", [
      ["compass", "التصنيف والنوع", "ضيّق القائمة إلى ما يناسب مزاجك."],
      ["plus", "قائمة البطاقة", "انقر بالزر الأيمن أو اضغط مطولًا لإضافة العمل إلى قائمة."]]],
  },
  {
    id: "search", icon: "search", group: "Discover", phone: false,
    en: ["Search", "One search looks in all six providers.", [
      ["search", "One result per title", "The same title from several providers is one card, with a button for each."],
      ["check", "Arabic search", "Diacritics and different spellings of hamza don't get in the way."]]],
    ar: ["البحث", "بحث واحد في المصادر الستة كلها.", [
      ["search", "نتيجة واحدة لكل عمل", "العمل الموجود في عدة مصادر يظهر في بطاقة واحدة، وفيها زر لكل مصدر."],
      ["check", "بحث بالعربية", "لا يتأثر بالتشكيل ولا باختلاف كتابة الهمزة."]]],
  },
  {
    id: "anime", icon: "more", group: "Discover", phone: true,
    en: ["Title page", "The story, the score and every episode.", [
      ["play", "Episodes", "Listed in order, with a mark on the ones you've watched."],
      ["heart", "Your lists", "Add to the Watchlist or Favorites with one button."]]],
    ar: ["صفحة العمل", "القصة والتقييم وكل الحلقات.", [
      ["play", "الحلقات", "مرتبة بالتسلسل، مع علامة على ما شاهدته."],
      ["heart", "قوائمك", "أضف إلى قائمة المشاهدة أو المفضلة بزر واحد."]]],
  },
  {
    id: "watch", icon: "play", group: "Discover", phone: true,
    en: ["Player", "The episode, with the rest of the season beside it.", [
      ["moon", "Cinematic light", "The window takes on the colours of the scene."],
      ["arrow-right", "Skip and go on", "Openings and endings that are known can be skipped, and the next episode can start by itself."],
      ["download", "Keep the episode", "Choose a quality and watch it later without a connection."]]],
    ar: ["المشغل", "الحلقة، وبجانبها بقية الموسم.", [
      ["moon", "الضوء السينمائي", "تأخذ النافذة ألوان المشهد."],
      ["arrow-right", "تخطَّ وأكمل", "يمكن تخطي المقدمات والنهايات المعروفة، وبدء الحلقة التالية تلقائيًا."],
      ["download", "احفظ الحلقة", "اختر الجودة وشاهدها لاحقًا بلا إنترنت."]]],
  },
  {
    id: "music", icon: "music", group: "Discover", phone: true,
    en: ["Music", "Full songs, anime themes and live radio.", [
      ["music", "Anime themes", "Openings and endings from new anime, ready to play in a row."],
      ["volume", "Plays as you browse", "The small player stays with you as you move between pages."]]],
    ar: ["الموسيقى", "أغانٍ كاملة وأغاني أنمي وراديو مباشر.", [
      ["music", "أغاني الأنمي", "مقدمات ونهايات الأنمي الجديد، جاهزة للتشغيل تباعًا."],
      ["volume", "تستمر وأنت تتصفح", "يبقى المشغل الصغير معك وأنت تتنقل بين الصفحات."]]],
  },
  {
    id: "nowplaying", icon: "queue", group: "Discover", phone: true,
    en: ["Now Playing", "The song's cover fills the window with its colours.", [
      ["lyrics", "Synced lyrics", "Words follow the song, for songs that have them."],
      ["queue", "Up next", "See what's coming, and take a song out."]]],
    ar: ["يُشغَّل الآن", "يملأ غلاف الأغنية النافذة بألوانه.", [
      ["lyrics", "كلمات متزامنة", "تتابع الكلمات الأغنية عند توفرها."],
      ["queue", "التالي", "شاهد ما سيأتي، وأزل ما لا تريده."]]],
  },
  {
    id: "schedule", icon: "calendar", group: "Discover", phone: true,
    en: ["Schedule", "When the next episodes of your Watchlist come out.", [
      ["calendar", "Dates and names", "Open a title to see the episodes to come, where their dates are known."]]],
    ar: ["المواعيد", "متى تصدر الحلقات القادمة لقائمة مشاهدتك.", [
      ["calendar", "التواريخ والأسماء", "افتح العمل لترى حلقاته القادمة متى كانت مواعيدها معروفة."]]],
  },
  {
    id: "history", icon: "history", group: "Library", phone: true,
    en: ["History", "What you watched, by day.", [
      ["play", "Pick it up again", "Each episode shows how far you got, and goes on from there."]]],
    ar: ["السجل", "ما شاهدته، مرتبًا بالأيام.", [
      ["play", "عُد إليها", "تُظهر كل حلقة أين وصلت، وتكمل من هناك."]]],
  },
  {
    id: "favorites", icon: "heart", group: "Library", phone: true,
    en: ["Favorites", "The titles you love, in one place.", [
      ["people", "Kept on your device", "Profiles, lists and history are stored with you. There is no account to make online."]]],
    ar: ["المفضلة", "الأعمال التي تحبها في مكان واحد.", [
      ["people", "محفوظة على جهازك", "الملفات الشخصية والقوائم والسجل تبقى عندك، ولا حاجة إلى حساب على الإنترنت."]]],
  },
  {
    id: "watchlist", icon: "bookmark", group: "Library", phone: true,
    en: ["Watchlist", "What you want to see next.", [
      ["calendar", "Feeds the Schedule", "Titles you add here show their coming episodes there."]]],
    ar: ["قائمة المشاهدة", "ما تريد مشاهدته لاحقًا.", [
      ["calendar", "تغذي المواعيد", "الأعمال التي تضيفها هنا تظهر حلقاتها القادمة هناك."]]],
  },
  {
    id: "downloads", icon: "download", group: "Library", phone: false,
    en: ["Downloads", "Episodes and songs to play without a connection.", [
      ["download", "Your choice of quality", "The size of each is shown before you start, where the source gives it."]]],
    ar: ["التنزيلات", "حلقات وأغانٍ لتشغيلها بلا إنترنت.", [
      ["download", "الجودة باختيارك", "يظهر حجم كل جودة قبل البدء متى أتاحه المصدر."]]],
  },
  {
    id: "settings", icon: "settings", group: "Settings", phone: false,
    en: ["Settings", "Providers, playback, themes and backups.", [
      ["check", "Six providers", "See which are working, and turn off the ones you don't want in search."],
      ["download", "Backup", "Save a profile's lists, history and settings to a file, and bring them back."]]],
    ar: ["الإعدادات", "المصادر والتشغيل والمظهر والنسخ الاحتياطي.", [
      ["check", "ستة مصادر", "اعرف أيها يعمل، وأوقف ما لا تريده في البحث."],
      ["download", "نسخة احتياطية", "احفظ قوائم ملفك وسجله وإعداداته في ملف، واستعدها متى شئت."]]],
  },
];
