/* ==========================================
   VELQOR — COMPLETE JAVASCRIPT ENGINE
========================================== */

const SUPABASE_URL = "https://tgmfbkzgwmmxelsifwls.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_ci8WFq8gwBvr0n4XzP-gVA_tJE_XNnU";

const velqorSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const DEPOSIT_ADDRESSES = {
  USDT_TRC20: { badge: "USDT · TRC20", label: "USDT (TRC20)", address: "TRLtHjALGTaUS8UPn9cgxFg2mNaGgdLhvZ" },
  BNB_BEP20: { badge: "BNB · BEP20", label: "BNB (BEP20)", address: "0x1c0bb3f9169ae256df7ef98124d62a14dbd86473" },
  USDC_BEP20: { badge: "USDC · BEP20", label: "USDC (BEP20)", address: "0x1c0bb3f9169ae256df7ef98124d62a14dbd86473" },
  BTC: { badge: "BTC · Bitcoin", label: "BTC (Bitcoin)", address: "1GiUUMN2ayTsSGVvbt5ztR88xpsbxC6LpH" }
};

const DEPOSIT_COUNTRY_META = {
  crypto: { flag: "🌍", name: "Global" },
  de: { flag: "🇩🇪", name: "Germany" },
  eg: { flag: "🇪🇬", name: "Egypt" },
  lb: { flag: "🇱🇧", name: "Lebanon" },
  ly: { flag: "🇱🇾", name: "Libya" },
  ps: { flag: "🇵🇸", name: "Palestine" }
};

const TAP_LOADER_MS = 650; // Fast tap-loader duration (<= 1s)
const TX_ADDR_STORAGE_KEY = "velqor_tx_addresses";

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

const pages = { welcome: $("#welcomePage"), signup: $("#signupPage"), login: $("#loginPage"), dashboard: $("#dashboardPage") };
const views = {
  home: $("#homeView"), wallet: $("#walletView"), invest: $("#investView"), markets: $("#marketsView"),
  referrals: $("#referralsView"), transfer: $("#transferView"), profile: $("#profileView")
};

const investCanvas = $("#investChart");
const investContext = investCanvas ? investCanvas.getContext("2d") : null;
const marketCanvas = $("#marketChart");
const marketContext = marketCanvas ? marketCanvas.getContext("2d") : null;

let currentUser = null;
let currentBalance = 0;
let currentHoldings = { BTC: 0, BNB: 0, ETH: 0 };
let allTransactions = [];
let activeTxFilter = "all";
let activeReceiptTx = null;
let currentLanguage = localStorage.getItem("velqorLanguage") || localStorage.getItem("velqor_locale") || "en";
let investSeries = [];
let marketPrices = [];
let selectedDepositCoin = "USDT_TRC20";
let selectedDepositCountry = localStorage.getItem("velqorDepositCountry") || "crypto";

const urlRef = new URLSearchParams(window.location.search).get("ref");
if (urlRef) localStorage.setItem("velqorRef", urlRef.trim());
if ($("#referralCodeInput")) $("#referralCodeInput").value = localStorage.getItem("velqorRef") || "";

const translations = {
  en: {
    eyebrow: "YOUR FINANCIAL FUTURE STARTS HERE", heroTitle: 'Finance Without <span>Boundaries.</span>',
    heroCopy: "Welcome to VELQOR. Experience a smarter, simpler way to manage and track your financial world.",
    createAccount: "Create Account", login: "Login", signupCopy: "Create your VELQOR account to get started.",
    fullName: "Full name", username: "Username", alreadyHave: "Already have an account?",
    noAccount: "Don't have an account?", loginCopy: "Enter your email and password.", back: "← Back",
    overview: "ACCOUNT OVERVIEW", hello: "Hello", welcomeBack: "Welcome back to your dashboard.",
    totalBalance: "Total balance", deposit: "＋ Deposit", withdraw: "↗ Withdraw", quickAccess: "Quick Access",
    wallet: "Wallet", walletDesc: "View activity", investments: "Investments", investDesc: "Track & analyze",
    markets: "Markets", marketsDesc: "Market overview", profile: "Profile", profileDesc: "Your details",
    investmentOverview: "Investment overview", portfolioValue: "Portfolio value", monthlyChange: "Monthly change",
    activePlans: "Active plans", recentActivity: "Recent activity", viewAll: "View all",
    yourWallet: "YOUR WALLET", availableBalance: "Available balance", transactionHistory: "Transaction history",
    explore: "PORTFOLIO ANALYTICS", marketSnapshot: "MARKET SNAPSHOT", account: "ACCOUNT", logout: "Log out",
    home: "Home", depositTitle: "Deposit Address",
    depositArrivalNote: "Funds usually arrive within 5–10 minutes after network confirmation.",
    copyAddress: "Copy Address", copiedAddress: "Copied!", withdrawTitle: "Withdraw Funds",
    networkLabel: "Network", addressLabel: "Wallet Address", amountLabel: "Amount (USD)",
    confirmWithdraw: "Confirm Withdrawal", processingBtn: "Processing...",
    withdrawFailedTitle: "Withdrawal Failed", withdrawProcessingTitle: "Withdrawal Processing",
    txProcessingMsg: "Your withdrawal is currently processing. Please allow some time for network confirmation.",
    txErrorMsg: "Withdrawal could not be processed. Please try again later.",
    insufficientZero: "Insufficient funds. Your available balance is $0.00. Please deposit funds to withdraw.",
    insufficientPartial: "Insufficient funds. Your available balance is", invalidWithdraw: "Please enter a valid wallet address and withdrawal amount.",
    goToHome: "Go to Home", closeBtn: "Close", menuDashboard: "Dashboard", menuInvest: "Invest",
    menuDeposit: "Deposit", menuWithdraw: "Withdraw", menuTransfer: "Transfer Money",
    menuTransferHistory: "Transfer History", menuInterestLog: "Interest Log", menuTransactions: "Transactions",
    menuReferrals: "Referral Log", loadingAction: "Loading...", loadingInvestment: "Loading investments...",
    transactionReceipt: "Transaction Receipt", copyId: "Copy ID", downloadReceipt: "Download Receipt",
    done: "Done", buy: "Buy", sell: "Sell",
    depositCountryLabel: "Country / Payment Method",
    depositAmountLabel: "Amount (USD for Crypto)",
    depositAmountPlaceholder: "e.g. 50",
    depositTxidLabel: "Transaction Hash / TXID (Optional)",
    depositTxidPlaceholder: "Paste TXID or note",
    confirmDepositBtn: "I've Sent Payment",
    countryOptCrypto: "🌍 Global (USDT / Crypto)",
    countryOptDe: "🇩🇪 Germany (EUR → USDT / SEPA)",
    countryOptEg: "🇪🇬 Egypt (EGP → USDT / InstaPay)",
    countryOptLb: "🇱🇧 Lebanon (USD / Whish → USDT)",
    countryOptLy: "🇱🇾 Libya (LYD → USDT / Local Transfer)",
    countryOptPs: "🇵🇸 Palestine (ILS/USD → USDT)",
    depositNoteCrypto: "Send <strong>{coin}</strong> directly to the address above, paste your TXID, and tap <strong>I've Sent Payment</strong>.",
    depositNoteDe: "<strong>Germany (EUR):</strong> Use <strong>SEPA transfer, card, or P2P</strong> on an exchange (e.g., Kraken, Coinbase, Binance, or Bybit) to buy <strong>{coin}</strong> and send it to the address above. Paste your TXID and tap <strong>I've Sent Payment</strong>.",
    depositNoteEg: "<strong>Egypt (EGP):</strong> Use <strong>InstaPay, Vodafone Cash, or local bank transfer</strong> on P2P to buy <strong>{coin}</strong> and send it to the address above. Paste your TXID and tap <strong>I've Sent Payment</strong>.",
    depositNoteLb: "<strong>Lebanon (USD/LBP):</strong> Use <strong>Whish Money, OMT</strong>, or a local exchanger to buy <strong>{coin}</strong> and send it to the address above. Paste your TXID and tap <strong>I've Sent Payment</strong>.",
    depositNoteLy: "<strong>Libya (LYD):</strong> Use <strong>local bank transfer, Sadad, or MobiCash</strong> via P2P/exchanger to buy <strong>{coin}</strong> and send it to the address above. Paste your TXID and tap <strong>I've Sent Payment</strong>.",
    depositNotePs: "<strong>Palestine (ILS/USD):</strong> Use a local exchange office or P2P to buy <strong>{coin}</strong> and send it to the address above. Paste your TXID and tap <strong>I've Sent Payment</strong>."
  },
  ar: {
    eyebrow: "مستقبلك المالي يبدأ هنا", heroTitle: 'التمويل بلا <span>حدود.</span>',
    heroCopy: "مرحباً بك في VELQOR. أدر وتابع عالمك المالي بطريقة أسهل.",
    createAccount: "إنشاء حساب", login: "تسجيل الدخول", signupCopy: "أنشئ حسابك في VELQOR للبدء.",
    fullName: "الاسم الكامل", username: "اسم المستخدم", alreadyHave: "لديك حساب بالفعل؟",
    noAccount: "ليس لديك حساب؟", loginCopy: "أدخل بريدك الإلكتروني وكلمة المرور.", back: "← رجوع",
    overview: "نظرة عامة على الحساب", hello: "مرحباً", welcomeBack: "مرحباً بك في لوحة التحكم.",
    totalBalance: "الرصيد الإجمالي", deposit: "＋ إيداع", withdraw: "↗ سحب", quickAccess: "الوصول السريع",
    wallet: "المحفظة", walletDesc: "عرض النشاط", investments: "الاستثمارات", investDesc: "متابعة وتحليل",
    markets: "الأسواق", marketsDesc: "نظرة عامة على السوق", profile: "الملف الشخصي", profileDesc: "بياناتك",
    investmentOverview: "نظرة عامة على الاستثمارات", portfolioValue: "قيمة المحفظة", monthlyChange: "التغيير الشهري",
    activePlans: "الخطط النشطة", recentActivity: "النشاط الأخير", viewAll: "عرض الكل",
    yourWallet: "محفظتك", availableBalance: "الرصيد المتاح", transactionHistory: "سجل المعاملات",
    explore: "تحليلات المحفظة", marketSnapshot: "ملخص السوق", account: "الحساب", logout: "تسجيل الخروج",
    home: "الرئيسية", depositTitle: "عنوان الإيداع",
    depositArrivalNote: "تصل الأموال عادةً خلال 5 إلى 10 دقائق بعد تأكيد الشبكة.",
    copyAddress: "نسخ العنوان", copiedAddress: "تم النسخ!", withdrawTitle: "سحب الأموال",
    networkLabel: "الشبكة", addressLabel: "عنوان المحفظة", amountLabel: "المبلغ (USD)",
    confirmWithdraw: "تأكيد السحب", processingBtn: "جاري المعالجة...",
    withdrawFailedTitle: "فشل السحب", withdrawProcessingTitle: "السحب قيد المعالجة",
    txProcessingMsg: "جاري معالجة السحب الخاص بك. يرجى الانتظار لتأكيد الشبكة.",
    txErrorMsg: "تعذر معالجة السحب. يرجى المحاولة لاحقاً.",
    insufficientZero: "رصيد غير كافٍ. رصيدك المتاح هو 0.00 دولار. يرجى إيداع أموال للسحب.",
    insufficientPartial: "رصيد غير كافٍ. رصيدك المتاح هو", invalidWithdraw: "يرجى إدخال عنوان محفظة ومبلغ صحيحين.",
    goToHome: "العودة للرئيسية", closeBtn: "إغلاق", menuDashboard: "لوحة التحكم", menuInvest: "استثمار",
    menuDeposit: "إيداع", menuWithdraw: "سحب", menuTransfer: "تحويل الأموال",
    menuTransferHistory: "سجل التحويلات", menuInterestLog: "سجل العوائد", menuTransactions: "سجل المعاملات",
    menuReferrals: "سجل الإحالات", loadingAction: "جاري التحميل...", loadingInvestment: "جاري تحميل الاستثمارات...",
    transactionReceipt: "إيصال المعاملة", copyId: "نسخ المعرف", downloadReceipt: "تحميل الإيصال",
    done: "تم", buy: "شراء", sell: "بيع",
    depositCountryLabel: "الدولة / وسيلة الدفع",
    depositAmountLabel: "المبلغ (USD للعملات الرقمية)",
    depositAmountPlaceholder: "مثال: 50",
    depositTxidLabel: "معرّف المعاملة / TXID (اختياري)",
    depositTxidPlaceholder: "الصق TXID أو ملاحظة",
    confirmDepositBtn: "لقد أرسلت الدفعة",
    countryOptCrypto: "🌍 عالمي (USDT / عملات رقمية)",
    countryOptDe: "🇩🇪 ألمانيا (EUR ← USDT / SEPA)",
    countryOptEg: "🇪🇬 مصر (EGP ← USDT / InstaPay)",
    countryOptLb: "🇱🇧 لبنان (USD / Whish ← USDT)",
    countryOptLy: "🇱🇾 ليبيا (LYD ← USDT / تحويل محلي)",
    countryOptPs: "🇵🇸 فلسطين (ILS/USD ← USDT)",
    depositNoteCrypto: "أرسل <strong>{coin}</strong> مباشرة إلى العنوان أعلاه، ثم الصق TXID واضغط <strong>لقد أرسلت الدفعة</strong>.",
    depositNoteDe: "<strong>ألمانيا (EUR):</strong> استخدم <strong>تحويل SEPA أو بطاقة أو P2P</strong> عبر منصة (مثل Kraken أو Coinbase أو Binance أو Bybit) لشراء <strong>{coin}</strong> وإرسالها إلى العنوان أعلاه، ثم اضغط <strong>لقد أرسلت الدفعة</strong>.",
    depositNoteEg: "<strong>مصر (EGP):</strong> استخدم <strong>InstaPay أو فودافون كاش أو تحويل بنكي</strong> عبر P2P لشراء <strong>{coin}</strong> وإرسالها إلى العنوان أعلاه، ثم اضغط <strong>لقد أرسلت الدفعة</strong>.",
    depositNoteLb: "<strong>لبنان (USD/LBP):</strong> استخدم <strong>Whish Money أو OMT</strong> أو صرافاً محلياً لشراء <strong>{coin}</strong> وإرسالها إلى العنوان أعلاه، ثم اضغط <strong>لقد أرسلت الدفعة</strong>.",
    depositNoteLy: "<strong>ليبيا (LYD):</strong> استخدم <strong>تحويلاً بنكياً محلياً أو سداد أو موبي كاش</strong> عبر P2P/صراف لشراء <strong>{coin}</strong> وإرسالها إلى العنوان أعلاه، ثم اضغط <strong>لقد أرسلت الدفعة</strong>.",
    depositNotePs: "<strong>فلسطين (ILS/USD):</strong> استخدم مكتب صرافة محلياً أو P2P لشراء <strong>{coin}</strong> وإرسالها إلى العنوان أعلاه، ثم اضغط <strong>لقد أرسلت الدفعة</strong>."
  },
  de: {
    eyebrow: "DEINE FINANZIELLE ZUKUNFT BEGINNT HIER", heroTitle: 'Finanzen ohne <span>Grenzen.</span>',
    heroCopy: "Willkommen bei VELQOR. Verwalte und verfolge deine Finanzwelt intelligenter und einfacher.",
    createAccount: "Konto erstellen", login: "Anmelden", signupCopy: "Erstelle dein VELQOR-Konto, um zu starten.",
    fullName: "Vollständiger Name", username: "Benutzername", alreadyHave: "Hast du bereits ein Konto?",
    noAccount: "Noch kein Konto?", loginCopy: "Gib deine E-Mail-Adresse und dein Passwort ein.", back: "← Zurück",
    overview: "KONTOÜBERSICHT", hello: "Hallo", welcomeBack: "Willkommen zurück in deinem Dashboard.",
    totalBalance: "Gesamtsaldo", deposit: "＋ Einzahlen", withdraw: "↗ Auszahlen", quickAccess: "Schnellzugriff",
    wallet: "Wallet", walletDesc: "Aktivität ansehen", investments: "Investments", investDesc: "Verfolgen & analysieren",
    markets: "Märkte", marketsDesc: "Marktübersicht", profile: "Profil", profileDesc: "Deine Daten",
    investmentOverview: "Investment-Übersicht", portfolioValue: "Portfoliowert", monthlyChange: "Monatliche Änderung",
    activePlans: "Aktive Pläne", recentActivity: "Letzte Aktivitäten", viewAll: "Alle anzeigen",
    yourWallet: "DEIN WALLET", availableBalance: "Verfügbares Guthaben", transactionHistory: "Transaktionsverlauf",
    explore: "PORTFOLIO-ANALYSE", marketSnapshot: "MARKTÜBERSICHT", account: "KONTO", logout: "Abmelden",
    home: "Start", depositTitle: "Einzahlungsadresse",
    depositArrivalNote: "Guthaben trifft meist innerhalb von 5–10 Minuten nach Netzwerkbestätigung ein.",
    copyAddress: "Adresse kopieren", copiedAddress: "Kopiert!", withdrawTitle: "Guthaben auszahlen",
    networkLabel: "Netzwerk", addressLabel: "Wallet-Adresse", amountLabel: "Betrag (USD)",
    confirmWithdraw: "Auszahlung bestätigen", processingBtn: "Wird verarbeitet...",
    withdrawFailedTitle: "Auszahlung fehlgeschlagen", withdrawProcessingTitle: "Auszahlung in Bearbeitung",
    txProcessingMsg: "Deine Auszahlung wird verarbeitet. Bitte warte auf die Netzwerkbestätigung.",
    txErrorMsg: "Auszahlung konnte nicht verarbeitet werden. Bitte versuche es später erneut.",
    insufficientZero: "Unzureichendes Guthaben. Dein verfügbares Guthaben beträgt $0.00.",
    insufficientPartial: "Unzureichendes Guthaben. Dein verfügbares Guthaben beträgt", invalidWithdraw: "Bitte gib eine gültige Wallet-Adresse und einen Betrag ein.",
    goToHome: "Zur Startseite", closeBtn: "Schließen", menuDashboard: "Dashboard", menuInvest: "Investieren",
    menuDeposit: "Einzahlen", menuWithdraw: "Auszahlen", menuTransfer: "Geld überweisen",
    menuTransferHistory: "Überweisungsverlauf", menuInterestLog: "Zinsprotokoll", menuTransactions: "Transaktionen",
    menuReferrals: "Empfehlungsprotokoll", loadingAction: "Wird geladen...", loadingInvestment: "Investments werden geladen...",
    transactionReceipt: "Transaktionsbeleg", copyId: "ID kopieren", downloadReceipt: "Beleg herunterladen",
    done: "Fertig", buy: "Kaufen", sell: "Verkaufen",
    depositCountryLabel: "Land / Zahlungsmethode",
    depositAmountLabel: "Betrag (USD für Krypto)",
    depositAmountPlaceholder: "z. B. 50",
    depositTxidLabel: "Transaktions-Hash / TXID (Optional)",
    depositTxidPlaceholder: "TXID oder Notiz einfügen",
    confirmDepositBtn: "Ich habe bezahlt",
    countryOptCrypto: "🌍 Global (USDT / Krypto)",
    countryOptDe: "🇩🇪 Deutschland (EUR → USDT / SEPA)",
    countryOptEg: "🇪🇬 Ägypten (EGP → USDT / InstaPay)",
    countryOptLb: "🇱🇧 Libanon (USD / Whish → USDT)",
    countryOptLy: "🇱🇾 Libyen (LYD → USDT / Lokaler Transfer)",
    countryOptPs: "🇵🇸 Palästina (ILS/USD → USDT)",
    depositNoteCrypto: "Sende <strong>{coin}</strong> direkt an die Adresse oben, füge die TXID ein und tippe auf <strong>Ich habe bezahlt</strong>.",
    depositNoteDe: "<strong>Deutschland (EUR):</strong> Nutze <strong>SEPA-Überweisung, Karte oder P2P</strong> auf einer Börse (z. B. Kraken, Coinbase, Binance oder Bybit), um <strong>{coin}</strong> zu kaufen und an die Adresse oben zu senden.",
    depositNoteEg: "<strong>Ägypten (EGP):</strong> Nutze <strong>InstaPay, Vodafone Cash oder Banküberweisung</strong> per P2P, um <strong>{coin}</strong> zu kaufen und an die Adresse oben zu senden.",
    depositNoteLb: "<strong>Libanon (USD/LBP):</strong> Nutze <strong>Whish Money, OMT</strong> oder eine Wechselstube, um <strong>{coin}</strong> zu kaufen und an die Adresse oben zu senden.",
    depositNoteLy: "<strong>Libyen (LYD):</strong> Nutze <strong>lokale Überweisung, Sadad oder MobiCash</strong> per P2P/Wechselstube, um <strong>{coin}</strong> zu kaufen und an die Adresse oben zu senden.",
    depositNotePs: "<strong>Palästina (ILS/USD):</strong> Nutze eine lokale Wechselstube oder P2P, um <strong>{coin}</strong> zu kaufen und an die Adresse oben zu senden."
  },
  hu: {
    eyebrow: "A PÉNZÜGYI JÖVŐD ITT KEZDŐDIK", heroTitle: 'Pénzügyek <span>határok nélkül.</span>',
    heroCopy: "Üdvözlünk a VELQOR felületén. Kezeld és kövesd pénzügyeidet egyszerűbben.",
    createAccount: "Fiók létrehozása", login: "Bejelentkezés", signupCopy: "Hozd létre VELQOR-fiókodat a kezdéshez.",
    fullName: "Teljes név", username: "Felhasználónév", alreadyHave: "Már van fiókod?",
    noAccount: "Nincs még fiókod?", loginCopy: "Add meg az e-mail-címedet és a jelszavadat.", back: "← Vissza",
    overview: "FIÓK ÁTTEKINTÉS", hello: "Szia", welcomeBack: "Üdv újra a vezérlőpulton.",
    totalBalance: "Teljes egyenleg", deposit: "＋ Befizetés", withdraw: "↗ Kiutalás", quickAccess: "Gyorselérés",
    wallet: "Tárca", walletDesc: "Tevékenységek", investments: "Befektetések", investDesc: "Követés és elemzés",
    markets: "Piacok", marketsDesc: "Piaci áttekintés", profile: "Profil", profileDesc: "Adataid",
    investmentOverview: "Befektetési áttekintés", portfolioValue: "Portfólió értéke", monthlyChange: "Havi változás",
    activePlans: "Aktív csomagok", recentActivity: "Legutóbbi tevékenység", viewAll: "Összes",
    yourWallet: "SAJÁT TÁRCA", availableBalance: "Elérhető egyenleg", transactionHistory: "Tranzakciós előzmények",
    explore: "PORTFÓLIÓ ELEMZÉS", marketSnapshot: "PIACI PILLANATKÉP", account: "FIÓK", logout: "Kijelentkezés",
    home: "Főoldal", depositTitle: "Befizetési cím",
    depositArrivalNote: "Az összeg általában 5–10 percen belül megérkezik a hálózati megerősítés után.",
    copyAddress: "Cím másolása", copiedAddress: "Másolva!", withdrawTitle: "Pénz kiutalása",
    networkLabel: "Hálózat", addressLabel: "Tárcacím", amountLabel: "Összeg (USD)",
    confirmWithdraw: "Kiutalás megerősítése", processingBtn: "Feldolgozás...",
    withdrawFailedTitle: "Kiutalás sikertelen", withdrawProcessingTitle: "Kiutalás folyamatban",
    txProcessingMsg: "A kiutalásod feldolgozás alatt áll. Kérjük, várj a hálózati megerősítésre.",
    txErrorMsg: "A kiutalást nem sikerült feldolgozni. Próbáld újra később.",
    insufficientZero: "Nincs elég fedezet. Az elérhető egyenleged $0.00.",
    insufficientPartial: "Nincs elég fedezet. Az elérhető egyenleged", invalidWithdraw: "Adj meg érvényes tárcacímet és összeget.",
    goToHome: "Vissza a főoldalra", closeBtn: "Bezárás", menuDashboard: "Vezérlőpult", menuInvest: "Befektetés",
    menuDeposit: "Befizetés", menuWithdraw: "Kiutalás", menuTransfer: "Pénzküldés",
    menuTransferHistory: "Átutalási előzmények", menuInterestLog: "Kamatnapló", menuTransactions: "Tranzakciók",
    menuReferrals: "Ajánlási napló", loadingAction: "Betöltés...", loadingInvestment: "Befektetések betöltése...",
    transactionReceipt: "Tranzakciós nyugta", copyId: "Azonosító másolása", downloadReceipt: "Nyugta letöltése",
    done: "Kész", buy: "Vétel", sell: "Eladás",
    depositCountryLabel: "Ország / Fizetési mód",
    depositAmountLabel: "Összeg (USD kriptóhoz)",
    depositAmountPlaceholder: "pl. 50",
    depositTxidLabel: "Tranzakcióazonosító / TXID (Opcionális)",
    depositTxidPlaceholder: "TXID vagy megjegyzés",
    confirmDepositBtn: "Elküldtem a fizetést",
    countryOptCrypto: "🌍 Globális (USDT / Kriptó)",
    countryOptDe: "🇩🇪 Németország (EUR → USDT / SEPA)",
    countryOptEg: "🇪🇬 Egyiptom (EGP → USDT / InstaPay)",
    countryOptLb: "🇱🇧 Libanon (USD / Whish → USDT)",
    countryOptLy: "🇱🇾 Líbia (LYD → USDT / Helyi átutalás)",
    countryOptPs: "🇵🇸 Palesztina (ILS/USD → USDT)",
    depositNoteCrypto: "Küldj <strong>{coin}</strong> összeget közvetlenül a fenti címre, másold be a TXID-t, majd kattints az <strong>Elküldtem a fizetést</strong> gombra.",
    depositNoteDe: "<strong>Németország (EUR):</strong> Használj <strong>SEPA-átutalást, kártyát vagy P2P-t</strong> egy tőzsdén <strong>{coin}</strong> vásárlásához, majd küldd a fenti címre.",
    depositNoteEg: "<strong>Egyiptom (EGP):</strong> Használj <strong>InstaPay, Vodafone Cash vagy banki átutalást</strong> P2P-n <strong>{coin}</strong> vásárlásához, majd küldd a fenti címre.",
    depositNoteLb: "<strong>Libanon (USD/LBP):</strong> Használj <strong>Whish Money, OMT</strong> vagy helyi váltót <strong>{coin}</strong> vásárlásához, majd küldd a fenti címre.",
    depositNoteLy: "<strong>Líbia (LYD):</strong> Használj <strong>helyi banki átutalást, Sadad vagy MobiCash</strong> megoldást P2P-n <strong>{coin}</strong> vásárlásához, majd küldd a fenti címre.",
    depositNotePs: "<strong>Palesztina (ILS/USD):</strong> Használj helyi váltót vagy P2P-t <strong>{coin}</strong> vásárlásához, majd küldd a fenti címre."
  },
  fr: {
    eyebrow: "VOTRE AVENIR FINANCIER COMMENCE ICI", heroTitle: 'La finance sans <span>frontières.</span>',
    heroCopy: "Bienvenue sur VELQOR. Une façon plus simple et plus intelligente de gérer votre univers financier.",
    createAccount: "Créer un compte", login: "Connexion", signupCopy: "Créez votre compte VELQOR pour commencer.",
    fullName: "Nom complet", username: "Nom d'utilisateur", alreadyHave: "Vous avez déjà un compte ?",
    noAccount: "Pas encore de compte ?", loginCopy: "Entrez votre e-mail et votre mot de passe.", back: "← Retour",
    overview: "APERÇU DU COMPTE", hello: "Bonjour", welcomeBack: "Bon retour sur votre tableau de bord.",
    totalBalance: "Solde total", deposit: "＋ Dépôt", withdraw: "↗ Retrait", quickAccess: "Accès rapide",
    wallet: "Portefeuille", walletDesc: "Voir l'activité", investments: "Investissements", investDesc: "Suivre et analyser",
    markets: "Marchés", marketsDesc: "Aperçu du marché", profile: "Profil", profileDesc: "Vos informations",
    investmentOverview: "Aperçu des investissements", portfolioValue: "Valeur du portefeuille", monthlyChange: "Variation mensuelle",
    activePlans: "Plans actifs", recentActivity: "Activité récente", viewAll: "Tout voir",
    yourWallet: "VOTRE PORTEFEUILLE", availableBalance: "Solde disponible", transactionHistory: "Historique des transactions",
    explore: "ANALYSE DU PORTEFEUILLE", marketSnapshot: "APERÇU DU MARCHÉ", account: "COMPTE", logout: "Déconnexion",
    home: "Accueil", depositTitle: "Adresse de dépôt",
    depositArrivalNote: "Les fonds arrivent généralement en 5 à 10 minutes après confirmation réseau.",
    copyAddress: "Copier l'adresse", copiedAddress: "Copié !", withdrawTitle: "Retirer des fonds",
    networkLabel: "Réseau", addressLabel: "Adresse du portefeuille", amountLabel: "Montant (USD)",
    confirmWithdraw: "Confirmer le retrait", processingBtn: "Traitement...",
    withdrawFailedTitle: "Échec du retrait", withdrawProcessingTitle: "Retrait en cours",
    txProcessingMsg: "Votre retrait est en cours de traitement. Veuillez patienter pour la confirmation réseau.",
    txErrorMsg: "Le retrait n'a pas pu être traité. Réessayez plus tard.",
    insufficientZero: "Solde insuffisant. Votre solde disponible est de $0.00.",
    insufficientPartial: "Solde insuffisant. Votre solde disponible est de", invalidWithdraw: "Veuillez saisir une adresse de portefeuille et un montant valides.",
    goToHome: "Aller à l'accueil", closeBtn: "Fermer", menuDashboard: "Tableau de bord", menuInvest: "Investir",
    menuDeposit: "Dépôt", menuWithdraw: "Retrait", menuTransfer: "Transférer",
    menuTransferHistory: "Historique des transferts", menuInterestLog: "Journal des intérêts", menuTransactions: "Transactions",
    menuReferrals: "Parrainages", loadingAction: "Chargement...", loadingInvestment: "Chargement des investissements...",
    transactionReceipt: "Reçu de transaction", copyId: "Copier l'ID", downloadReceipt: "Télécharger le reçu",
    done: "Terminé", buy: "Acheter", sell: "Vendre",
    depositCountryLabel: "Pays / Méthode de paiement",
    depositAmountLabel: "Montant (USD pour Crypto)",
    depositAmountPlaceholder: "ex. 50",
    depositTxidLabel: "Hash de transaction / TXID (Optionnel)",
    depositTxidPlaceholder: "Coller le TXID ou une note",
    confirmDepositBtn: "J'ai envoyé le paiement",
    countryOptCrypto: "🌍 Mondial (USDT / Crypto)",
    countryOptDe: "🇩🇪 Allemagne (EUR → USDT / SEPA)",
    countryOptEg: "🇪🇬 Égypte (EGP → USDT / InstaPay)",
    countryOptLb: "🇱🇧 Liban (USD / Whish → USDT)",
    countryOptLy: "🇱🇾 Libye (LYD → USDT / Virement local)",
    countryOptPs: "🇵🇸 Palestine (ILS/USD → USDT)",
    depositNoteCrypto: "Envoyez <strong>{coin}</strong> directement à l'adresse ci-dessus, collez le TXID et appuyez sur <strong>J'ai envoyé le paiement</strong>.",
    depositNoteDe: "<strong>Allemagne (EUR) :</strong> Utilisez un <strong>virement SEPA, carte ou P2P</strong> sur un échange pour acheter <strong>{coin}</strong> et l'envoyer à l'adresse ci-dessus.",
    depositNoteEg: "<strong>Égypte (EGP) :</strong> Utilisez <strong>InstaPay, Vodafone Cash ou virement bancaire</strong> en P2P pour acheter <strong>{coin}</strong> et l'envoyer à l'adresse ci-dessus.",
    depositNoteLb: "<strong>Liban (USD/LBP) :</strong> Utilisez <strong>Whish Money, OMT</strong> ou un bureau de change pour acheter <strong>{coin}</strong> et l'envoyer à l'adresse ci-dessus.",
    depositNoteLy: "<strong>Libye (LYD) :</strong> Utilisez un <strong>virement local, Sadad ou MobiCash</strong> via P2P/change pour acheter <strong>{coin}</strong> et l'envoyer à l'adresse ci-dessus.",
    depositNotePs: "<strong>Palestine (ILS/USD) :</strong> Utilisez un bureau de change local ou P2P pour acheter <strong>{coin}</strong> et l'envoyer à l'adresse ci-dessus."
  },
  es: {
    eyebrow: "TU FUTURO FINANCIERO COMIENZA AQUÍ", heroTitle: 'Finanzas sin <span>fronteras.</span>',
    heroCopy: "Bienvenido a VELQOR. Una forma más simple e inteligente de gestionar tu mundo financiero.",
    createAccount: "Crear cuenta", login: "Iniciar sesión", signupCopy: "Crea tu cuenta de VELQOR para empezar.",
    fullName: "Nombre completo", username: "Usuario", alreadyHave: "¿Ya tienes una cuenta?",
    noAccount: "¿No tienes una cuenta?", loginCopy: "Ingresa tu correo y contraseña.", back: "← Volver",
    overview: "RESUMEN DE CUENTA", hello: "Hola", welcomeBack: "Bienvenido de nuevo a tu panel.",
    totalBalance: "Saldo total", deposit: "＋ Depositar", withdraw: "↗ Retirar", quickAccess: "Acceso rápido",
    wallet: "Billetera", walletDesc: "Ver actividad", investments: "Inversiones", investDesc: "Seguir y analizar",
    markets: "Mercados", marketsDesc: "Resumen del mercado", profile: "Perfil", profileDesc: "Tus datos",
    investmentOverview: "Resumen de inversiones", portfolioValue: "Valor del portafolio", monthlyChange: "Cambio mensual",
    activePlans: "Planes activos", recentActivity: "Actividad reciente", viewAll: "Ver todo",
    yourWallet: "TU BILLETERA", availableBalance: "Saldo disponible", transactionHistory: "Historial de transacciones",
    explore: "ANÁLISIS DE PORTAFOLIO", marketSnapshot: "VISTA DEL MERCADO", account: "CUENTA", logout: "Cerrar sesión",
    home: "Inicio", depositTitle: "Dirección de depósito",
    depositArrivalNote: "Los fondos suelen llegar en 5–10 minutos tras la confirmación de red.",
    copyAddress: "Copiar dirección", copiedAddress: "¡Copiado!", withdrawTitle: "Retirar fondos",
    networkLabel: "Red", addressLabel: "Dirección de billetera", amountLabel: "Monto (USD)",
    confirmWithdraw: "Confirmar retiro", processingBtn: "Procesando...",
    withdrawFailedTitle: "Error en el retiro", withdrawProcessingTitle: "Retiro en proceso",
    txProcessingMsg: "Tu retiro está en proceso. Espera la confirmación de la red.",
    txErrorMsg: "No se pudo procesar el retiro. Inténtalo más tarde.",
    insufficientZero: "Fondos insuficientes. Tu saldo disponible es $0.00.",
    insufficientPartial: "Fondos insuficientes. Tu saldo disponible es", invalidWithdraw: "Ingresa una dirección de billetera y un monto válidos.",
    goToHome: "Ir al inicio", closeBtn: "Cerrar", menuDashboard: "Panel", menuInvest: "Invertir",
    menuDeposit: "Depósito", menuWithdraw: "Retiro", menuTransfer: "Transferir dinero",
    menuTransferHistory: "Historial de transferencias", menuInterestLog: "Registro de intereses", menuTransactions: "Transacciones",
    menuReferrals: "Referidos", loadingAction: "Cargando...", loadingInvestment: "Cargando inversiones...",
    transactionReceipt: "Comprobante de transacción", copyId: "Copiar ID", downloadReceipt: "Descargar comprobante",
    done: "Listo", buy: "Comprar", sell: "Vender",
    depositCountryLabel: "País / Método de pago",
    depositAmountLabel: "Monto (USD para Cripto)",
    depositAmountPlaceholder: "ej. 50",
    depositTxidLabel: "Hash de transacción / TXID (Opcional)",
    depositTxidPlaceholder: "Pega el TXID o nota",
    confirmDepositBtn: "Ya envié el pago",
    countryOptCrypto: "🌍 Global (USDT / Cripto)",
    countryOptDe: "🇩🇪 Alemania (EUR → USDT / SEPA)",
    countryOptEg: "🇪🇬 Egipto (EGP → USDT / InstaPay)",
    countryOptLb: "🇱🇧 Líbano (USD / Whish → USDT)",
    countryOptLy: "🇱🇾 Libia (LYD → USDT / Transferencia local)",
    countryOptPs: "🇵🇸 Palestina (ILS/USD → USDT)",
    depositNoteCrypto: "Envía <strong>{coin}</strong> directamente a la dirección de arriba, pega el TXID y toca <strong>Ya envié el pago</strong>.",
    depositNoteDe: "<strong>Alemania (EUR):</strong> Usa <strong>transferencia SEPA, tarjeta o P2P</strong> en un exchange para comprar <strong>{coin}</strong> y enviarlo a la dirección de arriba.",
    depositNoteEg: "<strong>Egipto (EGP):</strong> Usa <strong>InstaPay, Vodafone Cash o transferencia bancaria</strong> en P2P para comprar <strong>{coin}</strong> y enviarlo a la dirección de arriba.",
    depositNoteLb: "<strong>Líbano (USD/LBP):</strong> Usa <strong>Whish Money, OMT</strong> o una casa de cambio para comprar <strong>{coin}</strong> y enviarlo a la dirección de arriba.",
    depositNoteLy: "<strong>Libia (LYD):</strong> Usa <strong>transferencia local, Sadad o MobiCash</strong> por P2P/cambio para comprar <strong>{coin}</strong> y enviarlo a la dirección de arriba.",
    depositNotePs: "<strong>Palestina (ILS/USD):</strong> Usa una casa de cambio local o P2P para comprar <strong>{coin}</strong> y enviarlo a la dirección de arriba."
  },
  pt: {
    eyebrow: "O SEU FUTURO FINANCEIRO COMEÇA AQUI", heroTitle: 'Finanças sem <span>fronteiras.</span>',
    heroCopy: "Bem-vindo ao VELQOR. Uma forma mais simples e inteligente de acompanhar suas finanças.",
    createAccount: "Criar conta", login: "Entrar", signupCopy: "Crie sua conta VELQOR para começar.",
    fullName: "Nome completo", username: "Nome de usuário", alreadyHave: "Já tem uma conta?",
    noAccount: "Ainda não tem conta?", loginCopy: "Digite seu e-mail e senha.", back: "← Voltar",
    overview: "VISÃO GERAL DA CONTA", hello: "Olá", welcomeBack: "Bem-vindo de volta ao seu painel.",
    totalBalance: "Saldo total", deposit: "＋ Depositar", withdraw: "↗ Sacar", quickAccess: "Acesso rápido",
    wallet: "Carteira", walletDesc: "Ver atividade", investments: "Investimentos", investDesc: "Acompanhar e analisar",
    markets: "Mercados", marketsDesc: "Visão do mercado", profile: "Perfil", profileDesc: "Seus dados",
    investmentOverview: "Resumo de investimentos", portfolioValue: "Valor do portfólio", monthlyChange: "Variação mensal",
    activePlans: "Planos ativos", recentActivity: "Atividade recente", viewAll: "Ver tudo",
    yourWallet: "SUA CARTEIRA", availableBalance: "Saldo disponível", transactionHistory: "Histórico de transações",
    explore: "ANÁLISE DE PORTFÓLIO", marketSnapshot: "PANORAMA DO MERCADO", account: "CONTA", logout: "Sair",
    home: "Início", depositTitle: "Endereço de depósito",
    depositArrivalNote: "Os fundos costumam chegar em 5–10 minutos após confirmação na rede.",
    copyAddress: "Copiar endereço", copiedAddress: "Copiado!", withdrawTitle: "Sacar fundos",
    networkLabel: "Rede", addressLabel: "Endereço da carteira", amountLabel: "Valor (USD)",
    confirmWithdraw: "Confirmar saque", processingBtn: "Processando...",
    withdrawFailedTitle: "Falha no saque", withdrawProcessingTitle: "Saque em processamento",
    txProcessingMsg: "Seu saque está em processamento. Aguarde a confirmação da rede.",
    txErrorMsg: "Não foi possível processar o saque. Tente novamente mais tarde.",
    insufficientZero: "Saldo insuficiente. Seu saldo disponível é $0.00.",
    insufficientPartial: "Saldo insuficiente. Seu saldo disponível é", invalidWithdraw: "Insira um endereço de carteira e um valor válidos.",
    goToHome: "Ir para o início", closeBtn: "Fechar", menuDashboard: "Painel", menuInvest: "Investir",
    menuDeposit: "Depósito", menuWithdraw: "Saque", menuTransfer: "Transferir",
    menuTransferHistory: "Histórico de transferências", menuInterestLog: "Registro de juros", menuTransactions: "Transações",
    menuReferrals: "Indicações", loadingAction: "Carregando...", loadingInvestment: "Carregando investimentos...",
    transactionReceipt: "Comprovante de transação", copyId: "Copiar ID", downloadReceipt: "Baixar comprovante",
    done: "Concluir", buy: "Comprar", sell: "Vender",
    depositCountryLabel: "País / Método de pagamento",
    depositAmountLabel: "Valor (USD para Cripto)",
    depositAmountPlaceholder: "ex. 50",
    depositTxidLabel: "Hash da transação / TXID (Opcional)",
    depositTxidPlaceholder: "Cole o TXID ou nota",
    confirmDepositBtn: "Enviei o pagamento",
    countryOptCrypto: "🌍 Global (USDT / Cripto)",
    countryOptDe: "🇩🇪 Alemanha (EUR → USDT / SEPA)",
    countryOptEg: "🇪🇬 Egito (EGP → USDT / InstaPay)",
    countryOptLb: "🇱🇧 Líbano (USD / Whish → USDT)",
    countryOptLy: "🇱🇾 Líbia (LYD → USDT / Transferência local)",
    countryOptPs: "🇵🇸 Palestina (ILS/USD → USDT)",
    depositNoteCrypto: "Envie <strong>{coin}</strong> diretamente para o endereço acima, cole o TXID e toque em <strong>Enviei o pagamento</strong>.",
    depositNoteDe: "<strong>Alemanha (EUR):</strong> Use <strong>transferência SEPA, cartão ou P2P</strong> em uma corretora para comprar <strong>{coin}</strong> e enviar para o endereço acima.",
    depositNoteEg: "<strong>Egito (EGP):</strong> Use <strong>InstaPay, Vodafone Cash ou transferência bancária</strong> no P2P para comprar <strong>{coin}</strong> e enviar para o endereço acima.",
    depositNoteLb: "<strong>Líbano (USD/LBP):</strong> Use <strong>Whish Money, OMT</strong> ou câmbio local para comprar <strong>{coin}</strong> e enviar para o endereço acima.",
    depositNoteLy: "<strong>Líbia (LYD):</strong> Use <strong>transferência local, Sadad ou MobiCash</strong> via P2P/câmbio para comprar <strong>{coin}</strong> e enviar para o endereço acima.",
    depositNotePs: "<strong>Palestina (ILS/USD):</strong> Use câmbio local ou P2P para comprar <strong>{coin}</strong> e enviar para o endereço acima."
  }
};

const getDict = () => translations[currentLanguage] || translations.en;
const formatUsd = a => "$" + (Number(a) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function escapeHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatTxDateTime(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return String(isoString);
  const localeMap = { ar: "ar-EG", de: "de-DE", hu: "hu-HU", fr: "fr-FR", es: "es-ES", pt: "pt-BR", en: "en-US" };
  const locale = localeMap[currentLanguage] || "en-US";
  const datePart = d.toLocaleDateString(locale, { month: "short", day: "numeric", year: "numeric" });
  const timePart = d.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  return `${datePart} · ${timePart}`;
}

function saveTxAddressMap(txId, fullAddress) {
  if (!txId || !fullAddress) return;
  try {
    const map = JSON.parse(localStorage.getItem(TX_ADDR_STORAGE_KEY) || "{}");
    map[String(txId)] = String(fullAddress);
    localStorage.setItem(TX_ADDR_STORAGE_KEY, JSON.stringify(map));
  } catch {}
}

function lookupTxAddressMap(txId) {
  if (!txId) return "";
  try {
    const map = JSON.parse(localStorage.getItem(TX_ADDR_STORAGE_KEY) || "{}");
    return map[String(txId)] ? String(map[String(txId)]) : "";
  } catch {
    return "";
  }
}

/* INSTANT / SHORT TAP LOADER (<= 1s) */
let tapLoaderTimer = null;
let tapLoaderRaf = null;
function triggerTapLoader(customLabel) {
  const loader = $("#velqorTapLoader");
  const labelEl = $("#velqorTapLoaderText");
  if (!loader) return;
  const t = getDict();
  if (labelEl) labelEl.textContent = customLabel || t.loadingAction || "Loading...";
  clearTimeout(tapLoaderTimer);
  if (tapLoaderRaf) cancelAnimationFrame(tapLoaderRaf);

  loader.classList.remove("hidden");
  loader.setAttribute("aria-hidden", "false");
  tapLoaderRaf = requestAnimationFrame(() => {
    tapLoaderTimer = setTimeout(() => {
      loader.classList.add("hidden");
      loader.setAttribute("aria-hidden", "true");
    }, TAP_LOADER_MS);
  });
}

document.addEventListener("click", e => {
  const target = e.target.closest("button, .sidebar-link, .nav-item, .quick-card");
  if (!target) return;
  if (target.hasAttribute("data-no-loader") || target.closest("select")) return;
  const isInvest = target.dataset.page === "invest" || target.id === "investSubmenu";
  triggerTapLoader(isInvest ? getDict().loadingInvestment : getDict().loadingAction);
}, true);

function renderLineChart(canvas, context, series) {
  if (!canvas || !context || !series || series.length < 2) return;
  const width = canvas.clientWidth, height = canvas.clientHeight;
  if (!width || !height) return;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = width * dpr; canvas.height = height * dpr;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.clearRect(0, 0, width, height);

  const styles = getComputedStyle(document.body);
  const accent = styles.getPropertyValue("--green").trim() || "#20d69b";
  const muted = styles.getPropertyValue("--muted").trim() || "#91a1b5";
  const pad = 12, minVal = Math.min(...series), maxVal = Math.max(...series), diff = maxVal - minVal || 1;

  context.strokeStyle = muted; context.globalAlpha = 0.15; context.lineWidth = 1;
  for (let i = 1; i <= 4; i++) {
    const y = (height / 5) * i;
    context.beginPath(); context.moveTo(0, y); context.lineTo(width, y); context.stroke();
  }
  context.globalAlpha = 1;

  const grad = context.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, "rgba(32, 214, 155, 0.25)"); grad.addColorStop(1, "rgba(32, 214, 155, 0)");

  context.beginPath();
  series.forEach((v, i) => {
    const x = pad + (i / (series.length - 1)) * (width - pad * 2);
    const y = height - pad - ((v - minVal) / diff) * (height - pad * 2);
    if (i === 0) context.moveTo(x, y); else context.lineTo(x, y);
  });
  context.strokeStyle = accent; context.lineWidth = 2.5; context.stroke();
  context.lineTo(width - pad, height - pad); context.lineTo(pad, height - pad); context.closePath();
  context.fillStyle = grad; context.fill();
}

const drawInvestChart = () => renderLineChart(investCanvas, investContext, investSeries);
const drawMarketChart = () => renderLineChart(marketCanvas, marketContext, marketPrices);

/* TRADINGVIEW LIGHTWEIGHT CHARTS (LIVE) */
let tvChart = null, tvCandleSeries = null, liveSymbol = "BTCUSDT", liveInterval = "15m", liveTickTimer = null, liveResizeObserver = null, liveResizeBound = false;

function destroyLiveChart() {
  clearInterval(liveTickTimer); liveTickTimer = null;
  if (liveResizeObserver) { liveResizeObserver.disconnect(); liveResizeObserver = null; }
  if (tvChart && typeof tvChart.remove === "function") tvChart.remove();
  tvChart = null; tvCandleSeries = null;
}

function sanitizeBars(bars) {
  const clean = []; let lastTime = 0;
  for (const b of bars || []) {
    const time = Number(b.time), open = Number(b.open), high = Number(b.high), low = Number(b.low), close = Number(b.close);
    if (!Number.isFinite(time) || !Number.isFinite(open) || !Number.isFinite(high) || !Number.isFinite(low) || !Number.isFinite(close) || open <= 0 || close <= 0) continue;
    if (time <= lastTime) continue; lastTime = time;
    clean.push({ time, open, high: Math.max(high, open, close), low: Math.min(low, open, close), close });
  }
  return clean;
}

function buildFallbackBars(symbol) {
  const baseMap = { BTCUSDT: 87500, BNBUSDT: 680, ETHUSDT: 3150 };
  let price = baseMap[symbol] || 87500;
  const now = Math.floor(Date.now() / 1000), bars = [];
  for (let i = 60; i >= 0; i--) {
    const open = price, close = Math.max(0.01, open * (1 + (Math.random() - 0.49) * 0.008));
    bars.push({ time: now - i * 900, open, high: Math.max(open, close) * (1 + Math.random() * 0.004), low: Math.min(open, close) * (1 - Math.random() * 0.004), close });
    price = close;
  }
  return bars;
}

function initLiveChart() {
  const container = $("#liveTradingChart");
  if (!container || !window.LightweightCharts) return;
  destroyLiveChart();

  const width = container.getBoundingClientRect().width || container.clientWidth || 320;
  const height = container.getBoundingClientRect().height || container.clientHeight || 290;

  tvChart = LightweightCharts.createChart(container, {
    width, height,
    layout: { background: { color: "#0d1524" }, textColor: "#91a1b5" },
    grid: { vertLines: { color: "rgba(255,255,255,0.05)" }, horzLines: { color: "rgba(255,255,255,0.05)" } },
    rightPriceScale: { borderColor: "rgba(255,255,255,0.12)", autoScale: true },
    timeScale: { borderColor: "rgba(255,255,255,0.12)", timeVisible: true }
  });

  const opts = { upColor: "#20d69b", downColor: "#e85b69", borderVisible: false, wickUpColor: "#20d69b", wickDownColor: "#e85b69" };
  tvCandleSeries = (typeof tvChart.addSeries === "function" && LightweightCharts.CandlestickSeries)
    ? tvChart.addSeries(LightweightCharts.CandlestickSeries, opts)
    : tvChart.addCandlestickSeries(opts);

  if (window.ResizeObserver) {
    liveResizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const w = Math.floor(entry.contentRect.width), h = Math.floor(entry.contentRect.height);
        if (tvChart && w > 0 && h > 0) tvChart.applyOptions({ width: w, height: h });
      }
    });
    liveResizeObserver.observe(container);
  }
  if (!liveResizeBound) {
    liveResizeBound = true;
    window.addEventListener("resize", () => {
      const el = $("#liveTradingChart");
      if (tvChart && el && el.clientWidth > 0) tvChart.applyOptions({ width: el.clientWidth });
    });
  }
  loadLiveMarketBars();
}

async function loadLiveMarketBars() {
  if (!tvCandleSeries) return;
  let bars = [];
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${liveSymbol}&interval=${liveInterval}&limit=70`, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error("Feed status " + res.status);
    const rows = await res.json();
    bars = sanitizeBars(rows.map(r => ({ time: Math.floor(Number(r[0]) / 1000), open: Number(r[1]), high: Number(r[2]), low: Number(r[3]), close: Number(r[4]) })));
  } catch { bars = sanitizeBars(buildFallbackBars(liveSymbol)); }

  if (!bars.length) bars = sanitizeBars(buildFallbackBars(liveSymbol));
  tvCandleSeries.setData(bars);
  tvChart?.timeScale?.().fitContent();
  updateLivePriceBanner(bars);
  startLiveTick(bars);
}

function updateLivePriceBanner(bars) {
  if (!bars || !bars.length) return;
  const first = bars[0], last = bars[bars.length - 1], pct = ((last.close - first.open) / first.open) * 100;
  const pairMap = { BTCUSDT: "BTC / USD", BNBUSDT: "BNB / USD", ETHUSDT: "ETH / USD" };
  if ($("#investLivePair")) $("#investLivePair").textContent = pairMap[liveSymbol] || liveSymbol;
  if ($("#investLivePrice")) $("#investLivePrice").textContent = formatUsd(last.close);
  const deltaEl = $("#investLiveDelta");
  if (deltaEl) {
    deltaEl.textContent = `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`;
    deltaEl.classList.toggle("positive", pct >= 0); deltaEl.classList.toggle("negative", pct < 0);
  }
}

function startLiveTick(bars) {
  clearInterval(liveTickTimer);
  let working = sanitizeBars(bars);
  liveTickTimer = setInterval(() => {
    if (!tvCandleSeries || !working.length || views.invest?.classList.contains("hidden")) return;
    const last = { ...working[working.length - 1] };
    const nextClose = Math.max(0.01, last.close * (1 + (Math.random() - 0.49) * 0.0018));
    last.close = nextClose; last.high = Math.max(last.high, nextClose); last.low = Math.min(last.low, nextClose);
    working[working.length - 1] = last;
    try { tvCandleSeries.update(last); updateLivePriceBanner(working); } catch { initLiveChart(); }
  }, 2000);
}

$$(".live-symbol-btn").forEach(btn => btn.addEventListener("click", () => {
  liveSymbol = btn.dataset.symbol;
  $$(".live-symbol-btn").forEach(b => b.classList.toggle("active", b === btn));
  syncTradePanel();
  loadLiveMarketBars();
}));
$$(".live-interval-btn").forEach(btn => btn.addEventListener("click", () => {
  liveInterval = btn.dataset.interval;
  $$(".live-interval-btn").forEach(b => b.classList.toggle("active", b === btn));
  loadLiveMarketBars();
}));

/* PRESET LOT SIZE SELECTOR */
$("#lotSizePresets")?.addEventListener("click", e => {
  const btn = e.target.closest(".lot-preset-btn");
  if (!btn) return;
  $$("#lotSizePresets .lot-preset-btn").forEach(b => b.classList.toggle("active", b === btn));
  if ($("#tradeLotInput")) $("#tradeLotInput").value = btn.dataset.lot || "0.01";
});

/* SIDEBAR & NAVIGATION */
const sidebarDrawer = $("#sidebarDrawer"), sidebarBackdrop = $("#sidebarBackdrop"), openSidebarBtn = $("#openSidebarBtn");
const openSidebar = () => { sidebarDrawer?.classList.add("open"); sidebarDrawer?.setAttribute("aria-hidden", "false"); sidebarBackdrop?.classList.remove("hidden"); openSidebarBtn?.setAttribute("aria-expanded", "true"); };
const closeSidebar = () => { sidebarDrawer?.classList.remove("open"); sidebarDrawer?.setAttribute("aria-hidden", "true"); sidebarBackdrop?.classList.add("hidden"); openSidebarBtn?.setAttribute("aria-expanded", "false"); };
openSidebarBtn?.addEventListener("click", openSidebar); $("#closeSidebarBtn")?.addEventListener("click", closeSidebar); sidebarBackdrop?.addEventListener("click", closeSidebar);

$$(".sidebar-toggle").forEach(btn => btn.addEventListener("click", () => {
  const target = document.getElementById(btn.dataset.collapse);
  if (!target) return;
  const isOpen = !target.classList.contains("hidden");
  target.classList.toggle("hidden", isOpen); btn.setAttribute("aria-expanded", String(!isOpen));
}));

const showScreen = name => { Object.values(pages).forEach(p => p && p.classList.add("hidden")); if (pages[name]) pages[name].classList.remove("hidden"); };

function showDashboardPage(name) {
  Object.values(views).forEach(v => v && v.classList.add("hidden"));
  if (views[name]) views[name].classList.remove("hidden");
  $$(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.page === name));
  $$(".sidebar-link[data-page]").forEach(b => b.classList.toggle("active", b.dataset.page === name));
  if (name === "markets") requestAnimationFrame(drawMarketChart);
  if (name === "invest") requestAnimationFrame(() => { drawInvestChart(); initLiveChart(); syncTradePanel(); });
  if (name === "referrals" && currentUser) loadReferralData(currentUser.id);
}

let toastTimer;
function showToast(msg) {
  const toast = $("#toast"); if (!toast) return;
  toast.textContent = msg; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

/* RECEIPT SLIP MODAL + WALLET ADDRESS + DOWNLOAD */
const txReceiptModal = $("#txReceiptModal");
const closeReceiptModalBtn = $("#closeReceiptModal");
const doneReceiptBtn = $("#doneReceiptBtn");
const copyReceiptIdBtn = $("#copyReceiptIdBtn");
const downloadReceiptBtn = $("#downloadReceiptBtn");

function extractWalletAddressFromTx(tx) {
  if (tx?.wallet_address) return String(tx.wallet_address);
  const mapped = lookupTxAddressMap(tx?.id);
  if (mapped) return mapped;
  const desc = String(tx?.description || "");
  const match = desc.match(/\(([^)·]+)\s*·\s*([^)]+)\)/);
  return match ? match[2].trim() : "";
}

function closeReceiptModal() {
  if (!txReceiptModal) return;
  txReceiptModal.classList.add("hidden");
  txReceiptModal.setAttribute("aria-hidden", "true");
  activeReceiptTx = null;
}

function openReceiptModal(tx) {
  if (!txReceiptModal || !tx) return;
  activeReceiptTx = tx;
  const isCredit = tx.type === "deposit" || tx.type === "reward" || tx.type === "referral_bonus" || tx.type === "interest" || tx.type === "trade_sell";
  const walletAddr = extractWalletAddressFromTx(tx);
  const body = $("#receiptBody");
  if (body) {
    body.innerHTML = `
      <div class="receipt-row"><span>Type</span><strong>${escapeHtml(tx.type || "transaction")}</strong></div>
      <div class="receipt-row"><span>Status</span><strong>${escapeHtml(tx.status || "completed")}</strong></div>
      <div class="receipt-row"><span>Amount</span><strong class="${isCredit ? "positive" : ""}">${isCredit ? "+" : "-"}${escapeHtml(formatUsd(tx.amount))}</strong></div>
      <div class="receipt-row"><span>Date &amp; Time</span><strong>${escapeHtml(formatTxDateTime(tx.created_at) || "-")}</strong></div>
      <div class="receipt-row"><span>Description</span><strong>${escapeHtml(tx.description || "-")}</strong></div>
      ${walletAddr ? `<div class="receipt-row"><span>Wallet Address</span><code>${escapeHtml(walletAddr)}</code></div>` : ""}
      <div class="receipt-row"><span>Reference ID</span><code>${escapeHtml(tx.id || "-")}</code></div>
    `;
  }
  txReceiptModal.classList.remove("hidden");
  txReceiptModal.setAttribute("aria-hidden", "false");
}

closeReceiptModalBtn?.addEventListener("click", closeReceiptModal);
doneReceiptBtn?.addEventListener("click", closeReceiptModal);
txReceiptModal?.addEventListener("click", e => { if (e.target === txReceiptModal) closeReceiptModal(); });

copyReceiptIdBtn?.addEventListener("click", async () => {
  const id = activeReceiptTx?.id;
  if (!id) return;
  try { await navigator.clipboard.writeText(String(id)); }
  catch {
    const temp = document.createElement("textarea");
    temp.value = String(id);
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
  }
  showToast("Reference ID copied!");
});

downloadReceiptBtn?.addEventListener("click", () => {
  const body = $("#receiptBody");
  const content = body ? body.innerHTML : "";
  const dir = document.documentElement.dir || "ltr";
  const lang = document.documentElement.lang || "en";
  const html = `<!DOCTYPE html><html lang="${escapeHtml(lang)}" dir="${escapeHtml(dir)}"><head><meta charset="utf-8"><title>VELQOR Receipt</title><style>body{font-family:system-ui,sans-serif;background:#0b1424;color:#f3f7fa;padding:24px}.card{max-width:480px;margin:0 auto;background:#111e30;padding:22px;border-radius:14px;border:1px solid rgba(255,255,255,0.1)}.receipt-row{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.09);font-size:13px}.receipt-row span{color:#91a1b5}code{font-family:monospace;word-break:break-all}</style></head><body><div class="card"><h2>VELQOR Transaction Receipt</h2>${content}</div></body></html>`;
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `velqor-receipt-${activeReceiptTx?.id || Date.now()}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast("Receipt downloaded!");
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    closeSidebar();
    closeReceiptModal();
  }
});

/* BUY / SELL TRADE ENGINE */
const getActiveAssetCode = () => liveSymbol.replace("USDT", "");
function syncTradePanel() {
  const asset = getActiveAssetCode();
  if ($("#tradeAvailableBalance")) $("#tradeAvailableBalance").textContent = formatUsd(currentBalance);
  if ($("#tradeAssetLabel")) $("#tradeAssetLabel").textContent = asset;
  if ($("#tradeHeldAmount")) $("#tradeHeldAmount").textContent = formatUsd(currentHoldings[asset] || 0);
}

async function executeTrade(side) {
  const msgEl = $("#tradeStatusMsg"), amount = parseFloat($("#tradeAmountInput")?.value), asset = getActiveAssetCode();
  const lotSize = ($("#tradeLotInput")?.value || "0.01").trim();
  if (!currentUser) { if (msgEl) msgEl.textContent = "Please log in first."; return; }
  if (!amount || amount <= 0) { if (msgEl) msgEl.textContent = "Enter a valid USD amount."; return; }

  const held = Number(currentHoldings[asset] || 0);
  let nextBalance = currentBalance;
  const nextHoldings = { ...currentHoldings };

  if (side === "buy") {
    if (amount > currentBalance) { if (msgEl) msgEl.textContent = "Insufficient balance. Add funds first."; return; }
    nextBalance = Number((currentBalance - amount).toFixed(2));
    nextHoldings[asset] = Number((held + amount).toFixed(2));
  } else {
    if (amount > held) { if (msgEl) msgEl.textContent = `Not enough ${asset} position to sell.`; return; }
    nextBalance = Number((currentBalance + amount).toFixed(2));
    nextHoldings[asset] = Number((held - amount).toFixed(2));
  }

  const nextPortfolio = Number((nextHoldings.BTC + nextHoldings.BNB + nextHoldings.ETH).toFixed(2));
  const { error: walletErr } = await velqorSupabase.from("wallets").update({ balance: nextBalance, portfolio_value: nextPortfolio, holdings: nextHoldings }).eq("user_id", currentUser.id);
  if (walletErr) { console.error(walletErr); if (msgEl) msgEl.textContent = "Could not update wallet."; return; }

  await velqorSupabase.from("transactions").insert({
    user_id: currentUser.id, type: side === "buy" ? "trade_buy" : "trade_sell",
    amount, status: "completed", description: `${side === "buy" ? "Bought" : "Sold"} ${asset} (${lotSize} Lot · ${formatUsd(amount)})`
  });

  currentBalance = nextBalance; currentHoldings = nextHoldings;
  $("#tradeAmountInput").value = "";
  if (msgEl) msgEl.textContent = `${side === "buy" ? "Bought" : "Sold"} ${lotSize} Lot (${formatUsd(amount)}) of ${asset}.`;
  showToast(`${side === "buy" ? "Buy" : "Sell"} completed.`);
  await loadUserWalletAndTransactions(currentUser.id);
}

$("#buyAssetBtn")?.addEventListener("click", () => executeTrade("buy"));
$("#sellAssetBtn")?.addEventListener("click", () => executeTrade("sell"));

/* WALLET, TX & REFERRALS */
function renderTransactions(listEl, txs) {
  if (!listEl) return;
  if (!txs || !txs.length) {
    listEl.innerHTML = `<div class="activity-row"><small class="subtle">No transactions yet.</small></div>`;
    return;
  }
  listEl.innerHTML = "";
  txs.forEach(tx => {
    const isCredit = tx.type === "deposit" || tx.type === "reward" || tx.type === "referral_bonus" || tx.type === "interest" || tx.type === "trade_sell";
    const label = tx.description || (tx.type === "reward" ? "Signup Bonus" : tx.type || "Transaction");
    const dateText = formatTxDateTime(tx.created_at);

    const row = document.createElement("div");
    row.className = "activity-row";
    row.setAttribute("role", "button");
    row.tabIndex = 0;

    const info = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = `${label}${tx.status ? ` · ${tx.status}` : ""}`;
    const meta = document.createElement("small");
    meta.className = "subtle";
    meta.textContent = dateText;
    info.append(title, meta);

    const amtWrap = document.createElement("span");
    if (isCredit) amtWrap.className = "positive";
    const amtBold = document.createElement("b");
    amtBold.textContent = `${isCredit ? "+" : "-"}${formatUsd(tx.amount)}`;
    amtWrap.appendChild(amtBold);

    row.append(info, amtWrap);
    row.addEventListener("click", () => openReceiptModal(tx));
    row.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openReceiptModal(tx);
      }
    });
    listEl.appendChild(row);
  });
}

function matchesTxFilter(tx, filterKey) {
  const key = (filterKey || "all").toLowerCase();
  if (key === "all") return true;
  const t = (tx?.type || "").toLowerCase();
  if (key === "withdrawal" || key === "withdrawals" || key === "withdraw") {
    return t === "withdrawal" || t === "withdraw";
  }
  if (key === "deposit" || key === "deposits") return t === "deposit";
  if (key === "transfer" || key === "transfers") return t === "transfer";
  if (key === "interest") return t === "interest";
  return t.includes(key);
}

function applyTransactionFilter(filterKey) {
  const key = (filterKey || "all").toLowerCase();
  activeTxFilter = key === "withdrawals" ? "withdrawal" : key;
  $$("[data-tx-filter]").forEach(btn => btn.classList.toggle("active", btn.dataset.txFilter === activeTxFilter));
  const filtered = allTransactions.filter(tx => matchesTxFilter(tx, activeTxFilter));
  renderTransactions($("#walletActivityList"), filtered);
}
$$("[data-tx-filter]").forEach(btn => btn.addEventListener("click", () => applyTransactionFilter(btn.dataset.txFilter)));

async function loadUserWalletAndTransactions(userId) {
  if (!userId) return;
  try {
    const { data: wallet } = await velqorSupabase.from("wallets").select("balance, portfolio_value, holdings").eq("user_id", userId).maybeSingle();
    currentBalance = Number(wallet?.balance ?? 0);
    const portfolio = Number(wallet?.portfolio_value ?? 0);
    const rawHoldings = wallet?.holdings || {};
    currentHoldings = { BTC: Number(rawHoldings.BTC || 0), BNB: Number(rawHoldings.BNB || 0), ETH: Number(rawHoldings.ETH || 0) };

    $$(".balance-amount").forEach(el => { el.textContent = formatUsd(currentBalance); });
    if ($("#homePortfolioValue")) $("#homePortfolioValue").textContent = formatUsd(portfolio);
    syncTradePanel();

    const { data: txs } = await velqorSupabase.from("transactions").select("*").eq("user_id", userId).order("created_at", { ascending: false });
    allTransactions = txs || [];
    renderTransactions($("#homeActivityList"), allTransactions.slice(0, 4));
    applyTransactionFilter(activeTxFilter);
  } catch (err) { console.error("Failed to load wallet/transactions:", err); }
}

async function loadReferralData(userId) {
  const linkInput = $("#referralLinkInput");
  if (linkInput && userId) linkInput.value = `${window.location.origin}/?ref=${encodeURIComponent(userId)}`;
  try {
    const { data, error } = await velqorSupabase.from("referrals").select("*").eq("referrer_id", userId).order("created_at", { ascending: false });
    if (error) throw error;
    const rows = data || [];
    const earned = rows.reduce((s, r) => s + Number(r.bonus_amount || 0), 0);
    if ($("#referralCount")) $("#referralCount").textContent = String(rows.length);
    if ($("#referralEarned")) $("#referralEarned").textContent = formatUsd(earned);
    const listEl = $("#referralList");
    if (!listEl) return;
    listEl.innerHTML = rows.length
      ? rows.map(r => `<div class="activity-row"><div><strong>${escapeHtml(r.referred_email || r.referred_user_id || "Invited User")}</strong><small class="subtle">Status: ${escapeHtml(r.status || "pending")}</small></div><span class="positive"><b>+${escapeHtml(formatUsd(r.bonus_amount || 0))}</b></span></div>`).join("")
      : `<div class="activity-row"><small class="subtle">No referrals recorded yet.</small></div>`;
  } catch {
    if ($("#referralCount")) $("#referralCount").textContent = "0";
    if ($("#referralEarned")) $("#referralEarned").textContent = "$0.00";
  }
}

$("#copyReferralBtn")?.addEventListener("click", async () => {
  const input = $("#referralLinkInput"); if (!input?.value) return;
  try { await navigator.clipboard.writeText(input.value); } catch { input.select(); document.execCommand("copy"); }
  showToast("Referral link copied!");
});

function resetDashboardDisplays() {
  currentBalance = 0; currentHoldings = { BTC: 0, BNB: 0, ETH: 0 }; allTransactions = [];
  $$(".balance-amount").forEach(el => { el.textContent = "$0.00"; });
  if ($("#homePortfolioValue")) $("#homePortfolioValue").textContent = "$0.00";
  syncTradePanel();
  renderTransactions($("#homeActivityList"), []); renderTransactions($("#walletActivityList"), []);
}

function updateProfile() {
  if (!currentUser) return;
  const name = currentUser.name || "VELQOR User", username = currentUser.username || "user";
  if ($("#greetingName")) $("#greetingName").textContent = name.split(" ")[0];
  if ($("#profileName")) $("#profileName").textContent = name;
  if ($("#profileUsername")) $("#profileUsername").textContent = "@" + username;
  if ($("#profileInitial")) $("#profileInitial").textContent = name.charAt(0).toUpperCase();
  if ($("#sidebarName")) $("#sidebarName").textContent = name;
  if ($("#sidebarEmail")) $("#sidebarEmail").textContent = currentUser.email || "";
  if ($("#sidebarInitial")) $("#sidebarInitial").textContent = name.charAt(0).toUpperCase();
}

async function enterDashboard(userId) {
  updateProfile(); showScreen("dashboard"); showDashboardPage("home");
  if (userId) { await loadUserWalletAndTransactions(userId); await loadReferralData(userId); }
}

/* AUTH */
$("#goSignup")?.addEventListener("click", () => showScreen("signup"));
$("#goLogin")?.addEventListener("click", () => showScreen("login"));
$("#signupToLogin")?.addEventListener("click", () => showScreen("login"));
$("#loginToSignup")?.addEventListener("click", () => showScreen("signup"));
$$("[data-go-welcome]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); showScreen("welcome"); }));

$("#signupForm")?.addEventListener("submit", async e => {
  e.preventDefault();
  const name = $("#fullName").value.trim(), email = $("#signupEmail").value.trim(), username = $("#newUsername").value.trim().toLowerCase();
  const referralCode = ($("#referralCodeInput")?.value || localStorage.getItem("velqorRef") || "").trim();
  const password = $("#newPassword").value, confirmPassword = $("#confirmPassword").value;
  if (name.length < 2 || username.length < 3) return showToast("Please enter valid details.");
  if (password.length < 6) return showToast("Password must be at least 6 characters.");
  if (password !== confirmPassword) return showToast("Passwords do not match.");

  try {
    const { data, error } = await velqorSupabase.auth.signUp({
      email, password,
      options: { emailRedirectTo: window.location.origin, data: { full_name: name, username, referred_by: referralCode || null } }
    });
    if (error) throw error;
    $("#signupForm").reset(); localStorage.removeItem("velqorRef");
    if (data.session && data.user) {
      currentUser = { id: data.user.id, name: data.user.user_metadata.full_name || name, username: data.user.user_metadata.username || username, email: data.user.email };
      await enterDashboard(data.user.id); showToast("Welcome to VELQOR!");
    } else { showScreen("login"); showToast("Account created! Verify your email, then log in."); }
  } catch (err) { showToast(err.message || "Account creation failed."); }
});

$("#loginForm")?.addEventListener("submit", async e => {
  e.preventDefault();
  const email = $("#loginEmail").value.trim(), password = $("#loginPassword").value, btn = $("#loginForm button[type='submit']");
  if (btn) { btn.disabled = true; btn.textContent = "Logging in..."; }
  try {
    const { data, error } = await velqorSupabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const u = data.user;
    currentUser = { id: u.id, name: u.user_metadata.full_name || "VELQOR User", username: u.user_metadata.username || "user", email: u.email };
    $("#loginForm").reset(); await enterDashboard(u.id); showToast("Welcome back!");
  } catch (err) { showToast(err.message || "Login failed."); }
  finally { if (btn) { btn.disabled = false; btn.textContent = getDict().login || "Login"; } }
});

async function handleLogout() {
  try {
    destroyLiveChart();
    const { error } = await velqorSupabase.auth.signOut();
    if (error) throw error;
    currentUser = null; closeSidebar(); resetDashboardDisplays(); showScreen("welcome"); showToast("You have logged out.");
  } catch (err) { showToast(err.message || "Logout failed."); }
}
$("#logoutButton")?.addEventListener("click", handleLogout);
$("#sidebarLogoutBtn")?.addEventListener("click", handleLogout);

$$("[data-page]").forEach(btn => btn.addEventListener("click", e => {
  if (btn.tagName === "A") e.preventDefault();
  const { page, filter } = btn.dataset;
  if (!pages.dashboard.classList.contains("hidden")) {
    depositModal?.classList.add("hidden");
    showDashboardPage(page);
    if (filter) applyTransactionFilter(filter);
    closeSidebar();
  }
}));

/* THEME & LANGUAGE */
function applyTheme(theme) {
  document.body.classList.toggle("light-theme", theme === "light");
  $$("[data-theme-toggle]").forEach(b => { b.textContent = theme === "light" ? "🌙 Dark" : "☀️ Light"; });
  localStorage.setItem("velqorTheme", theme); drawMarketChart(); drawInvestChart();
}
$$("[data-theme-toggle]").forEach(b => b.addEventListener("click", () => applyTheme(document.body.classList.contains("light-theme") ? "dark" : "light")));
applyTheme(localStorage.getItem("velqorTheme") || "dark");

function applyDepositLocalization() {
  const dict = getDict();
  const countrySelect = $("#depositCountrySelect");
  if (countrySelect) {
    const optionMap = {
      crypto: dict.countryOptCrypto,
      de: dict.countryOptDe,
      eg: dict.countryOptEg,
      lb: dict.countryOptLb,
      ly: dict.countryOptLy,
      ps: dict.countryOptPs
    };
    Object.entries(optionMap).forEach(([val, text]) => {
      const opt = countrySelect.querySelector(`option[value="${val}"]`);
      if (opt && text) opt.textContent = text;
    });
    countrySelect.value = selectedDepositCountry;
  }

  const countryLabel = $('label[for="depositCountrySelect"]');
  if (countryLabel && dict.depositCountryLabel) countryLabel.textContent = dict.depositCountryLabel;

  const amountLabel = $('label[for="depositAmountInput"]');
  if (amountLabel && dict.depositAmountLabel) amountLabel.textContent = dict.depositAmountLabel;

  const amountInput = $("#depositAmountInput");
  if (amountInput && dict.depositAmountPlaceholder) amountInput.placeholder = dict.depositAmountPlaceholder;

  const txidLabel = $('label[for="depositTxidInput"]');
  if (txidLabel && dict.depositTxidLabel) txidLabel.textContent = dict.depositTxidLabel;

  const txidInput = $("#depositTxidInput");
  if (txidInput && dict.depositTxidPlaceholder) txidInput.placeholder = dict.depositTxidPlaceholder;

  const confirmBtn = $("#confirmDepositBtn");
  if (confirmBtn && dict.confirmDepositBtn) confirmBtn.textContent = dict.confirmDepositBtn;

  syncDepositCountryInstructions();
}

function syncDepositCountryInstructions() {
  const instructionsEl = $("#depositCountryInstructions");
  if (!instructionsEl) return;
  const dict = getDict();
  const coinInfo = DEPOSIT_ADDRESSES[selectedDepositCoin] || DEPOSIT_ADDRESSES.USDT_TRC20;
  const coinText = escapeHtml(coinInfo.label);

  const noteKeys = {
    crypto: "depositNoteCrypto",
    de: "depositNoteDe",
    eg: "depositNoteEg",
    lb: "depositNoteLb",
    ly: "depositNoteLy",
    ps: "depositNotePs"
  };
  const key = noteKeys[selectedDepositCountry] || "depositNoteCrypto";
  const template = dict[key] || translations.en[key];
  instructionsEl.innerHTML = template.replace(/\{coin\}/g, coinText);
}

function applyLanguage(lang) {
  const dict = translations[lang] || translations.en;
  currentLanguage = lang; document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  $$("[data-i18n]").forEach(el => { if (dict[el.dataset.i18n] !== undefined) el.innerHTML = dict[el.dataset.i18n]; });
  $$("[data-language]").forEach(s => { s.value = lang; });
  localStorage.setItem("velqorLanguage", lang);
  localStorage.setItem("velqor_locale", lang);
  applyDepositLocalization();
  renderTransactions($("#homeActivityList"), allTransactions.slice(0, 4));
  applyTransactionFilter(activeTxFilter);
}
$$("[data-language]").forEach(s => s.addEventListener("change", () => applyLanguage(s.value)));
applyLanguage(currentLanguage);

/* DEPOSIT, CONFIRM & WITHDRAW */
const depositModal = $("#depositModal"), closeDepositModal = $("#closeDepositModal"), copyAddressBtn = $("#copyAddressBtn"), depositAddressInput = $("#usdtAddress"), depositNetworkBadge = $("#depositNetworkBadge"), depositCountrySelect = $("#depositCountrySelect");
function setDepositNetwork(coinKey) {
  const info = DEPOSIT_ADDRESSES[coinKey] || DEPOSIT_ADDRESSES.USDT_TRC20;
  selectedDepositCoin = DEPOSIT_ADDRESSES[coinKey] ? coinKey : "USDT_TRC20";
  if (depositNetworkBadge) depositNetworkBadge.textContent = info.badge;
  if (depositAddressInput) depositAddressInput.value = info.address;
  $$("[data-deposit-coin]").forEach(b => b.classList.toggle("active", b.dataset.depositCoin === selectedDepositCoin));
  syncDepositCountryInstructions();
}
$$("[data-deposit-coin]").forEach(b => b.addEventListener("click", () => setDepositNetwork(b.dataset.depositCoin)));

depositCountrySelect?.addEventListener("change", () => {
  selectedDepositCountry = DEPOSIT_COUNTRY_META[depositCountrySelect.value] ? depositCountrySelect.value : "crypto";
  localStorage.setItem("velqorDepositCountry", selectedDepositCountry);
  syncDepositCountryInstructions();
});

$("#confirmDepositBtn")?.addEventListener("click", async () => {
  const amount = parseFloat($("#depositAmountInput")?.value), txid = ($("#depositTxidInput")?.value || "").trim(), statusMsg = $("#depositStatusMsg");
  const info = DEPOSIT_ADDRESSES[selectedDepositCoin] || DEPOSIT_ADDRESSES.USDT_TRC20;
  const countryMeta = DEPOSIT_COUNTRY_META[selectedDepositCountry] || DEPOSIT_COUNTRY_META.crypto;
  if (!amount || amount <= 0) { if (statusMsg) statusMsg.textContent = "Enter a valid deposit amount."; return; }
  const { data: { user } } = await velqorSupabase.auth.getUser();
  if (!user) { if (statusMsg) statusMsg.textContent = "Please log in first."; return; }
  const countryTag = selectedDepositCountry === "crypto" ? "Global" : `${countryMeta.flag} ${countryMeta.name}`;
  const { error } = await velqorSupabase.from("transactions").insert({
    user_id: user.id,
    type: "deposit",
    amount,
    status: "pending",
    description: `${info.label} deposit (${countryTag})${txid ? " · TXID: " + txid : ""}`
  });
  if (error) { if (statusMsg) statusMsg.textContent = "Could not save proof. Try again."; }
  else { if (statusMsg) statusMsg.textContent = "Saved! Pending verification."; $("#depositAmountInput").value = ""; $("#depositTxidInput").value = ""; showToast("Deposit proof submitted for review."); await loadUserWalletAndTransactions(user.id); }
});

const withdrawModal = $("#withdrawModal"), closeWithdrawModal = $("#closeWithdrawModal"), withdrawForm = $("#withdrawForm"), withdrawErrorPopup = $("#withdrawErrorPopup"), withdrawStatusCard = $("#withdrawStatusCard"), withdrawStatusIcon = $("#withdrawStatusIcon"), withdrawStatusTitle = $("#withdrawStatusTitle"), withdrawErrorText = $("#withdrawErrorText"), closeErrorPopup = $("#closeErrorPopup"), withdrawGoHomeBtn = $("#withdrawGoHomeBtn");
const openVqModal = el => { if (!el) return; el.classList.remove("hidden"); el.classList.add("active"); el.setAttribute("aria-hidden", "false"); };
const closeVqModal = el => { if (!el) return; el.classList.remove("active"); el.classList.add("hidden"); el.setAttribute("aria-hidden", "true"); };
function setWithdrawPopupState(mode, msg) {
  const t = getDict(), isProc = mode === "processing";
  withdrawStatusCard?.classList.toggle("is-processing", isProc);
  if (withdrawStatusIcon) withdrawStatusIcon.textContent = isProc ? "⏳" : "!";
  if (withdrawStatusTitle) withdrawStatusTitle.textContent = isProc ? t.withdrawProcessingTitle : t.withdrawFailedTitle;
  if (withdrawErrorText) withdrawErrorText.textContent = msg;
}
closeVqModal(withdrawModal); closeVqModal(withdrawErrorPopup);

$$("[data-action]").forEach(btn => btn.addEventListener("click", () => {
  const action = btn.dataset.action; closeSidebar();
  if (action === "deposit" && depositModal) { setDepositNetwork(btn.dataset.depositCoin || selectedDepositCoin); depositModal.classList.remove("hidden"); }
  if (action === "withdraw") openVqModal(withdrawModal);
}));
closeWithdrawModal?.addEventListener("click", () => closeVqModal(withdrawModal));
withdrawModal?.addEventListener("click", e => { if (e.target === withdrawModal) closeVqModal(withdrawModal); });
withdrawGoHomeBtn?.addEventListener("click", () => { closeVqModal(withdrawErrorPopup); showDashboardPage("home"); });

withdrawForm?.addEventListener("submit", async e => {
  e.preventDefault();
  const t = getDict();
  const network = $("#withdrawNetwork")?.value || "USDT-TRC20";
  const address = $("#withdrawAddress")?.value.trim() || "";
  const amount = parseFloat($("#withdrawAmount")?.value);
  const btn = withdrawForm.querySelector("button[type='submit']");

  if (!address || isNaN(amount) || amount <= 0) {
    setWithdrawPopupState("error", t.invalidWithdraw);
    closeVqModal(withdrawModal);
    return openVqModal(withdrawErrorPopup);
  }
  if (currentBalance <= 0 || amount > currentBalance) {
    setWithdrawPopupState("error", currentBalance <= 0 ? t.insufficientZero : `${t.insufficientPartial} ${formatUsd(currentBalance)}.`);
    closeVqModal(withdrawModal);
    return openVqModal(withdrawErrorPopup);
  }

  const orig = btn ? btn.textContent : t.confirmWithdraw;
  if (btn) { btn.disabled = true; btn.textContent = t.processingBtn; }
  const showError = Math.random() < 0.15;

  setTimeout(async () => {
    if (btn) { btn.disabled = false; btn.textContent = orig; }

    const shortAddr = address.length > 10 ? `${address.slice(0, 6)}...${address.slice(-4)}` : address;
    const statusLabel = showError ? "failed" : "processing";

    if (currentUser?.id) {
      const { data: insertedTx, error: txErr } = await velqorSupabase.from("transactions").insert({
        user_id: currentUser.id,
        type: "withdrawal",
        amount,
        status: statusLabel,
        description: `Withdrawal (${network} · ${shortAddr})`
      }).select("id").maybeSingle();

      if (!txErr && insertedTx?.id) {
        saveTxAddressMap(insertedTx.id, address);
      }

      if (!txErr && !showError) {
        const nextBalance = Number((currentBalance - amount).toFixed(2));
        await velqorSupabase.from("wallets").update({ balance: nextBalance }).eq("user_id", currentUser.id);
        currentBalance = nextBalance;
      }

      await loadUserWalletAndTransactions(currentUser.id);
    }

    closeVqModal(withdrawModal);
    withdrawForm.reset();
    setWithdrawPopupState(showError ? "error" : "processing", `${showError ? t.txErrorMsg : t.txProcessingMsg} (${formatUsd(amount)} · ${network})`);
    openVqModal(withdrawErrorPopup);
  }, 650);
});
closeErrorPopup?.addEventListener("click", () => closeVqModal(withdrawErrorPopup));
withdrawErrorPopup?.addEventListener("click", e => { if (e.target === withdrawErrorPopup) closeVqModal(withdrawErrorPopup); });
closeDepositModal?.addEventListener("click", () => depositModal.classList.add("hidden"));
depositModal?.addEventListener("click", e => { if (e.target === depositModal) depositModal.classList.add("hidden"); });

copyAddressBtn?.addEventListener("click", async () => {
  if (!depositAddressInput) return;
  const t = getDict(), info = DEPOSIT_ADDRESSES[selectedDepositCoin] || DEPOSIT_ADDRESSES.USDT_TRC20;
  try { await navigator.clipboard.writeText(depositAddressInput.value); } catch { depositAddressInput.select(); document.execCommand("copy"); }
  copyAddressBtn.textContent = t.copiedAddress; showToast(`${info.label} address copied!`);
  setTimeout(() => { copyAddressBtn.textContent = t.copyAddress; }, 1000);
});

/* TRANSFER */
$("#transferForm")?.addEventListener("submit", async e => {
  e.preventDefault();
  const recipient = $("#transferRecipient")?.value.trim(), amount = parseFloat($("#transferAmount")?.value), note = ($("#transferNote")?.value || "").trim(), statusEl = $("#transferStatusText");
  if (!recipient || !amount || amount <= 0) return;
  if (amount > currentBalance) { if (statusEl) statusEl.textContent = "Insufficient available balance."; return; }
  const { data: { user } } = await velqorSupabase.auth.getUser(); if (!user) return;
  const { error } = await velqorSupabase.from("transactions").insert({ user_id: user.id, type: "transfer", amount, status: "pending", description: `Transfer to ${recipient}${note ? " · " + note : ""}` });
  if (error) { if (statusEl) statusEl.textContent = "Could not record transfer."; }
  else { $("#transferForm").reset(); if (statusEl) statusEl.textContent = "Transfer request logged as pending."; showToast("Transfer request submitted."); await loadUserWalletAndTransactions(user.id); }
});

/* ALLOCATION CHARTS & MARKETS */
const investPlans = {
  growth: { name: "Growth Pool", apy: "+14.2% APY", value: 4500, volatility: 0.004, drift: 0.0012 },
  index: { name: "Index Basket", apy: "+9.8% APY", value: 2460, volatility: 0.0025, drift: 0.0008 },
  treasury: { name: "USDT Treasury", apy: "+6.5% APY", value: 1240, volatility: 0.0008, drift: 0.0004 }
};
let selectedInvestPlan = "growth", selectedInvestRange = "1W";

function generateInvestSeries() {
  const plan = investPlans[selectedInvestPlan], points = selectedInvestRange === "1W" ? 24 : selectedInvestRange === "1M" ? 35 : selectedInvestRange === "3M" ? 45 : 60;
  let val = plan.value * 0.94; investSeries = [];
  for (let i = 0; i < points; i++) { val = Math.max(10, val * (1 + (Math.random() - 0.46 + plan.drift * 10) * plan.volatility)); investSeries.push(val); }
  plan.value = investSeries[investSeries.length - 1]; updateInvestDisplay(); drawInvestChart();
}

function updateInvestDisplay() {
  if (!investSeries.length) return;
  const plan = investPlans[selectedInvestPlan], pct = ((investSeries[investSeries.length - 1] - investSeries[0]) / investSeries[0]) * 100;
  if ($("#investPlanTitle")) $("#investPlanTitle").textContent = plan.name;
  if ($("#investApyBadge")) $("#investApyBadge").textContent = plan.apy;
  if ($("#investValue")) $("#investValue").textContent = formatUsd(investSeries[investSeries.length - 1]);
  if ($("#investChange")) { $("#investChange").textContent = `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}% (${selectedInvestRange})`; $("#investChange").classList.toggle("positive", pct >= 0); $("#investChange").classList.toggle("negative", pct < 0); }
}

$$(".invest-plan-btn").forEach(b => b.addEventListener("click", () => { selectedInvestPlan = b.dataset.plan; $$(".invest-plan-btn").forEach(x => x.classList.toggle("active", x === b)); generateInvestSeries(); }));
$$(".invest-range-btn").forEach(b => b.addEventListener("click", () => { selectedInvestRange = b.dataset.irange; $$(".invest-range-btn").forEach(x => x.classList.toggle("active", x === b)); generateInvestSeries(); }));
if (investCanvas) { generateInvestSeries(); window.addEventListener("resize", drawInvestChart); }

const marketAssets = { BTC: { name: "BTC / USD", price: 87500, volatility: 0.0015 }, ETH: { name: "ETH / USD", price: 3150, volatility: 0.002 }, EUR: { name: "EUR / USD", price: 1.08, volatility: 0.0005 } };
let selectedAsset = "BTC", selectedRange = "1H", lastMarketTickTime = 0;

function generateMarketHistory() {
  const asset = marketAssets[selectedAsset]; let price = asset.price; marketPrices = [];
  for (let i = 0; i < 50; i++) { price *= 1 + (Math.random() - 0.48) * asset.volatility; marketPrices.push(price); }
  asset.price = price; updateMarketDisplay();
}

function updateMarketDisplay() {
  if (!marketPrices.length) return;
  const asset = marketAssets[selectedAsset], pct = ((marketPrices[marketPrices.length - 1] - marketPrices[0]) / marketPrices[0]) * 100;
  if ($("#chartPair")) $("#chartPair").textContent = asset.name;
  if ($("#chartPrice")) { const d = selectedAsset === "EUR" ? 4 : 2; $("#chartPrice").textContent = "$" + marketPrices[marketPrices.length - 1].toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }); }
  if ($("#chartChange")) { $("#chartChange").textContent = `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`; $("#chartChange").classList.toggle("positive", pct >= 0); $("#chartChange").classList.toggle("negative", pct < 0); }
  if ($("#marketRowBtc")) $("#marketRowBtc").textContent = formatUsd(marketAssets.BTC.price);
  if ($("#marketRowEth")) $("#marketRowEth").textContent = formatUsd(marketAssets.ETH.price);
}

$$("#marketsView .pair-button").forEach(b => b.addEventListener("click", () => { selectedAsset = b.dataset.pair; $$("#marketsView .pair-button").forEach(x => x.classList.toggle("active", x === b)); generateMarketHistory(); }));
$$(".time-button").forEach(b => b.addEventListener("click", () => { selectedRange = b.dataset.range; $$(".time-button").forEach(x => x.classList.toggle("active", x === b)); generateMarketHistory(); }));

function runMarketLoop(ts) {
  if (marketCanvas && views.markets && !views.markets.classList.contains("hidden")) {
    if (!lastMarketTickTime) lastMarketTickTime = ts;
    if (ts - lastMarketTickTime >= 350) {
      const asset = marketAssets[selectedAsset], next = marketPrices[marketPrices.length - 1] * (1 + (Math.random() - 0.49) * asset.volatility * 0.6);
      marketPrices.push(next); if (marketPrices.length > 50) marketPrices.shift(); asset.price = next; updateMarketDisplay(); lastMarketTickTime = ts;
    }
    drawMarketChart();
  }
  requestAnimationFrame(runMarketLoop);
}
if (marketCanvas) { generateMarketHistory(); requestAnimationFrame(runMarketLoop); window.addEventListener("resize", drawMarketChart); }

async function restoreSession() {
  try {
    const { data, error } = await velqorSupabase.auth.getSession();
    if (error) throw error;
    if (data.session?.user) {
      const u = data.session.user;
      currentUser = { id: u.id, name: u.user_metadata.full_name || "VELQOR User", username: u.user_metadata.username || "user", email: u.email };
      await enterDashboard(u.id);
    } else showScreen("welcome");
  } catch (err) { console.error("Session restoration error:", err); showScreen("welcome"); }
}

showScreen("welcome");
restoreSession();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

