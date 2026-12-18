/* ==========================================
   VELQOR — COMPLETE JAVASCRIPT ENGINE
========================================== */

/* ==========================================
   1. SUPABASE CONNECTION
========================================== */

const SUPABASE_URL = "https://tgmfbkzgwmmxelsifwls.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_ci8WFq8gwBvr0n4XzP-gVA_tJE_XNnU";

const velqorSupabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

const DEPOSIT_ADDRESSES = {
  USDT_TRC20: {
    badge: "USDT · TRC20",
    label: "USDT TRC20",
    address: "TRLtHjALGTaUS8UPn9cgxFg2mNaGgdLhvZ"
  },
  BNB_BEP20: {
    badge: "BNB · BEP20",
    label: "BNB BEP20",
    address: "0x1c0bb3f9169ae256df7ef98124d62a14dbd86473"
  }
};

/* ==========================================
   2. SELECTORS & STATE
========================================== */

const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

const pages = {
  welcome: $("#welcomePage"),
  signup: $("#signupPage"),
  login: $("#loginPage"),
  dashboard: $("#dashboardPage")
};

const views = {
  home: $("#homeView"),
  wallet: $("#walletView"),
  invest: $("#investView"),
  markets: $("#marketsView"),
  profile: $("#profileView")
};

const investCanvas = $("#investChart");
const investContext = investCanvas ? investCanvas.getContext("2d") : null;

const marketCanvas = $("#marketChart");
const marketContext = marketCanvas ? marketCanvas.getContext("2d") : null;

let currentUser = null;
let currentLanguage = localStorage.getItem("velqorLanguage") || "en";
let investSeries = [];
let marketPrices = [];
let selectedDepositCoin = "USDT_TRC20";

/* ==========================================
   3. TRANSLATIONS
========================================== */

const translations = {
  en: {
    eyebrow: "YOUR FINANCIAL FUTURE STARTS HERE",
    heroTitle: 'Finance Without <span>Boundaries.</span>',
    heroCopy: "Welcome to VELQOR. Experience a smarter, simpler way to manage and track your financial world.",
    createAccount: "Create Account",
    login: "Login",
    signupCopy: "Create your VELQOR account to get started.",
    fullName: "Full name",
    username: "Username",
    alreadyHave: "Already have an account?",
    noAccount: "Don't have an account?",
    loginCopy: "Enter your email and password.",
    back: "← Back",
    overview: "ACCOUNT OVERVIEW",
    hello: "Hello",
    welcomeBack: "Welcome back to your dashboard.",
    totalBalance: "Total balance",
    deposit: "＋ Deposit",
    withdraw: "↗ Withdraw",
    quickAccess: "Quick Access",
    wallet: "Wallet",
    walletDesc: "View activity",
    investments: "Investments",
    investDesc: "Track & analyze",
    markets: "Markets",
    marketsDesc: "Market overview",
    profile: "Profile",
    profileDesc: "Your details",
    investmentOverview: "Investment overview",
    portfolioValue: "Portfolio value",
    monthlyChange: "Monthly change",
    activePlans: "Active plans",
    recentActivity: "Recent activity",
    viewAll: "View all",
    depositTx: "Deposit",
    transferTx: "Transfer",
    rewardTx: "Yield reward",
    yourWallet: "YOUR WALLET",
    availableBalance: "Available balance",
    transactionHistory: "Transaction history",
    explore: "PORTFOLIO ANALYTICS",
    marketSnapshot: "MARKET SNAPSHOT",
    account: "ACCOUNT",
    logout: "Log out",
    home: "Home"
  },

  fr: {
    eyebrow: "VOTRE AVENIR FINANCIER COMMENCE ICI",
    heroTitle: 'La finance sans <span>frontières.</span>',
    heroCopy: "Bienvenue chez VELQOR. Découvrez une manière plus simple de gérer vos finances.",
    createAccount: "Créer un compte",
    login: "Connexion",
    signupCopy: "Créez votre compte VELQOR pour commencer.",
    fullName: "Nom complet",
    username: "Nom d'utilisateur",
    alreadyHave: "Vous avez déjà un compte ?",
    noAccount: "Pas encore de compte ?",
    loginCopy: "Entrez votre adresse e-mail et votre mot de passe.",
    back: "← Retour",
    overview: "APERÇU DU COMPTE",
    hello: "Bonjour",
    welcomeBack: "Bienvenue sur votre tableau de bord.",
    totalBalance: "Solde total",
    deposit: "＋ Dépôt",
    withdraw: "↗ Retrait",
    quickAccess: "Accès rapide",
    wallet: "Portefeuille",
    walletDesc: "Voir les activités",
    investments: "Investissements",
    investDesc: "Suivre et analyser",
    markets: "Marchés",
    marketsDesc: "Aperçu du marché",
    profile: "Profil",
    profileDesc: "Vos informations",
    investmentOverview: "Aperçu des investissements",
    portfolioValue: "Valeur du portefeuille",
    monthlyChange: "Variation mensuelle",
    activePlans: "Plans actifs",
    recentActivity: "Activité récente",
    viewAll: "Tout voir",
    depositTx: "Dépôt",
    transferTx: "Transfert",
    rewardTx: "Rendement",
    yourWallet: "VOTRE PORTEFEUILLE",
    availableBalance: "Solde disponible",
    transactionHistory: "Historique des transactions",
    explore: "ANALYSE DU PORTEFEUILLE",
    marketSnapshot: "APERÇU DU MARCHÉ",
    account: "COMPTE",
    logout: "Déconnexion",
    home: "Accueil"
  },

  es: {
    eyebrow: "TU FUTURO FINANCIERO COMIENZA AQUÍ",
    heroTitle: 'Finanzas sin <span>fronteras.</span>',
    heroCopy: "Bienvenido a VELQOR. Gestiona y sigue tu mundo financiero de forma más simple.",
    createAccount: "Crear cuenta",
    login: "Iniciar sesión",
    signupCopy: "Crea tu cuenta de VELQOR para comenzar.",
    fullName: "Nombre completo",
    username: "Nombre de usuario",
    alreadyHave: "¿Ya tienes una cuenta?",
    noAccount: "¿No tienes una cuenta?",
    loginCopy: "Introduce tu correo electrónico y contraseña.",
    back: "← Volver",
    overview: "RESUMEN DE CUENTA",
    hello: "Hola",
    welcomeBack: "Bienvenido a tu panel.",
    totalBalance: "Saldo total",
    deposit: "＋ Depositar",
    withdraw: "↗ Retirar",
    quickAccess: "Acceso rápido",
    wallet: "Billetera",
    walletDesc: "Ver actividad",
    investments: "Inversiones",
    investDesc: "Seguir y analizar",
    markets: "Mercados",
    marketsDesc: "Resumen del mercado",
    profile: "Perfil",
    profileDesc: "Tus datos",
    investmentOverview: "Resumen de inversiones",
    portfolioValue: "Valor de cartera",
    monthlyChange: "Cambio mensual",
    activePlans: "Planes activos",
    recentActivity: "Actividad reciente",
    viewAll: "Ver todo",
    depositTx: "Depósito",
    transferTx: "Transferencia",
    rewardTx: "Rendimiento",
    yourWallet: "TU BILLETERA",
    availableBalance: "Saldo disponible",
    transactionHistory: "Historial de transacciones",
    explore: "ANÁLISIS DE CARTERA",
    marketSnapshot: "RESUMEN DEL MERCADO",
    account: "CUENTA",
    logout: "Cerrar sesión",
    home: "Inicio"
  },

  pt: {
    eyebrow: "SEU FUTURO FINANCEIRO COMEÇA AQUI",
    heroTitle: 'Finanças sem <span>fronteiras.</span>',
    heroCopy: "Bem-vindo à VELQOR. Gerencie e acompanhe seu mundo financeiro com simplicidade.",
    createAccount: "Criar conta",
    login: "Entrar",
    signupCopy: "Crie sua conta VELQOR para começar.",
    fullName: "Nome completo",
    username: "Nome de usuário",
    alreadyHave: "Já tem uma conta?",
    noAccount: "Não tem uma conta?",
    loginCopy: "Digite seu e-mail e senha.",
    back: "← Voltar",
    overview: "VISÃO GERAL DA CONTA",
    hello: "Olá",
    welcomeBack: "Bem-vindo ao seu painel.",
    totalBalance: "Saldo total",
    deposit: "＋ Depositar",
    withdraw: "↗ Retirar",
    quickAccess: "Acesso rápido",
    wallet: "Carteira",
    walletDesc: "Ver atividades",
    investments: "Investimentos",
    investDesc: "Acompanhar e analisar",
    markets: "Mercados",
    marketsDesc: "Visão geral do mercado",
    profile: "Perfil",
    profileDesc: "Seus dados",
    investmentOverview: "Visão geral dos investimentos",
    portfolioValue: "Valor da carteira",
    monthlyChange: "Variação mensal",
    activePlans: "Planos ativos",
    recentActivity: "Atividade recente",
    viewAll: "Ver tudo",
    depositTx: "Depósito",
    transferTx: "Transferência",
    rewardTx: "Rendimento",
    yourWallet: "SUA CARTEIRA",
    availableBalance: "Saldo disponível",
    transactionHistory: "Histórico de transações",
    explore: "ANÁLISE DE PORTFÓLIO",
    marketSnapshot: "RESUMO DO MERCADO",
    account: "CONTA",
    logout: "Sair",
    home: "Início"
  },

  ar: {
    eyebrow: "مستقبلك المالي يبدأ هنا",
    heroTitle: 'التمويل بلا <span>حدود.</span>',
    heroCopy: "مرحباً بك في VELQOR. أدر وتابع عالمك المالي بطريقة أسهل.",
    createAccount: "إنشاء حساب",
    login: "تسجيل الدخول",
    signupCopy: "أنشئ حسابك في VELQOR للبدء.",
    fullName: "الاسم الكامل",
    username: "اسم المستخدم",
    alreadyHave: "لديك حساب بالفعل؟",
    noAccount: "ليس لديك حساب؟",
    loginCopy: "أدخل بريدك الإلكتروني وكلمة المرور.",
    back: "← رجوع",
    overview: "نظرة عامة على الحساب",
    hello: "مرحباً",
    welcomeBack: "مرحباً بك في لوحة التحكم.",
    totalBalance: "الرصيد الإجمالي",
    deposit: "＋ إيداع",
    withdraw: "↗ سحب",
    quickAccess: "الوصول السريع",
    wallet: "المحفظة",
    walletDesc: "عرض النشاط",
    investments: "الاستثمارات",
    investDesc: "متابعة وتحليل",
    markets: "الأسواق",
    marketsDesc: "نظرة عامة على السوق",
    profile: "الملف الشخصي",
    profileDesc: "بياناتك",
    investmentOverview: "نظرة عامة على الاستثمارات",
    portfolioValue: "قيمة المحفظة",
    monthlyChange: "التغيير الشهري",
    activePlans: "الخطط النشطة",
    recentActivity: "النشاط الأخير",
    viewAll: "عرض الكل",
    depositTx: "إيداع",
    transferTx: "تحويل",
    rewardTx: "عائد",
    yourWallet: "محفظتك",
    availableBalance: "الرصيد المتاح",
    transactionHistory: "سجل المعاملات",
    explore: "تحليلات المحفظة",
    marketSnapshot: "ملخص السوق",
    account: "الحساب",
    logout: "تسجيل الخروج",
    home: "الرئيسية"
  }
};

/* ==========================================
   4. SHARED LINE CHART RENDERER
========================================== */

function renderLineChart(canvas, context, series) {
  if (!canvas || !context || !series || series.length < 2) return;

  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;

  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;

  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, width, height);

  const styles = getComputedStyle(document.body);
  const accent = styles.getPropertyValue("--green").trim() || "#20d69b";
  const muted = styles.getPropertyValue("--muted").trim() || "#91a1b5";

  const padding = 12;
  const minVal = Math.min(...series);
  const maxVal = Math.max(...series);
  const diff = maxVal - minVal || 1;

  // Grid lines
  context.strokeStyle = muted;
  context.globalAlpha = 0.15;
  context.lineWidth = 1;

  for (let i = 1; i <= 4; i++) {
    const y = (height / 5) * i;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  context.globalAlpha = 1;

  // Area fill
  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "rgba(32, 214, 155, 0.25)");
  gradient.addColorStop(1, "rgba(32, 214, 155, 0)");

  context.beginPath();
  series.forEach((value, index) => {
    const x = padding + (index / (series.length - 1)) * (width - padding * 2);
    const y = height - padding - ((value - minVal) / diff) * (height - padding * 2);

    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });

  context.strokeStyle = accent;
  context.lineWidth = 2.5;
  context.lineJoin = "round";
  context.lineCap = "round";
  context.stroke();

  context.lineTo(width - padding, height - padding);
  context.lineTo(padding, height - padding);
  context.closePath();
  context.fillStyle = gradient;
  context.fill();

  // Latest point dot
  const lastX = width - padding;
  const lastY =
    height -
    padding -
    ((series[series.length - 1] - minVal) / diff) * (height - padding * 2);

  context.beginPath();
  context.arc(lastX, lastY, 4, 0, Math.PI * 2);
  context.fillStyle = accent;
  context.fill();
}

function drawInvestChart() {
  renderLineChart(investCanvas, investContext, investSeries);
}

function drawMarketChart() {
  renderLineChart(marketCanvas, marketContext, marketPrices);
}

/* ==========================================
   5. PAGE NAVIGATION
========================================== */

function showScreen(name) {
  Object.values(pages).forEach(page => {
    if (page) page.classList.add("hidden");
  });

  if (pages[name]) {
    pages[name].classList.remove("hidden");
  }
}

function showDashboardPage(name) {
  Object.values(views).forEach(view => {
    if (view) view.classList.add("hidden");
  });

  if (views[name]) {
    views[name].classList.remove("hidden");
  }

  $$(".nav-item").forEach(button => {
    button.classList.toggle("active", button.dataset.page === name);
  });

  if (name === "markets") {
    requestAnimationFrame(drawMarketChart);
  }

  if (name === "invest") {
    requestAnimationFrame(drawInvestChart);
  }
}

/* ==========================================
   6. TOAST MESSAGES
========================================== */

let toastTimer;

function showToast(message) {
  const toast = $("#toast");

  if (!toast) {
    console.log(message);
    return;
  }

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

/* ==========================================
   7. USER PROFILE & SUPABASE WALLET/TX LOADER
========================================== */

function formatUsd(amount) {
  const num = Number(amount) || 0;
  return (
    "$" +
    num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  );
}

function renderTransactions(listEl, transactions) {
  if (!listEl) return;

  if (!transactions || transactions.length === 0) {
    listEl.innerHTML = `<div class="activity-row"><small class="subtle">No transactions yet.</small></div>`;
    return;
  }

  listEl.innerHTML = transactions
    .map(tx => {
      const isCredit = tx.type === "deposit" || tx.type === "reward";
      const sign = isCredit ? "+" : "-";
      const label =
        tx.description ||
        (tx.type === "reward"
          ? "Signup Bonus"
          : tx.type === "deposit"
          ? "Deposit"
          : "Transfer");
      const dateText = tx.created_at
        ? new Date(tx.created_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
          })
        : "";

      return `
        <div class="activity-row">
          <div>
            <strong>${label}</strong>
            <small class="subtle" style="display:block;">${dateText}</small>
          </div>
          <span class="${isCredit ? "positive" : ""}"><b>${sign}${formatUsd(tx.amount)}</b></span>
        </div>
      `;
    })
    .join("");
}

async function loadUserWalletAndTransactions(userId) {
  if (!userId) return;

  try {
    const { data: wallet } = await velqorSupabase
      .from("wallets")
      .select("balance, portfolio_value")
      .eq("user_id", userId)
      .maybeSingle();

    const balance = Number(wallet?.balance ?? 0);
    const portfolio = Number(wallet?.portfolio_value ?? 0);

    $$(".balance-amount").forEach(el => {
      el.textContent = formatUsd(balance);
    });

    if ($("#homePortfolioValue")) {
      $("#homePortfolioValue").textContent = formatUsd(portfolio);
    }

    const { data: txs } = await velqorSupabase
      .from("transactions")
      .select("id, type, amount, description, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    renderTransactions($("#homeActivityList"), (txs || []).slice(0, 4));
    renderTransactions($("#walletActivityList"), txs || []);
  } catch (error) {
    console.error("Failed to load wallet/transactions:", error);
  }
}

function resetDashboardDisplays() {
  $$(".balance-amount").forEach(el => {
    el.textContent = "$0.00";
  });
  if ($("#homePortfolioValue")) $("#homePortfolioValue").textContent = "$0.00";
  renderTransactions($("#homeActivityList"), []);
  renderTransactions($("#walletActivityList"), []);
}

function updateProfile() {
  if (!currentUser) return;

  const name = currentUser.name || "VELQOR User";
  const username = currentUser.username || "user";

  if ($("#greetingName")) {
    $("#greetingName").textContent = name.split(" ")[0];
  }

  if ($("#profileName")) {
    $("#profileName").textContent = name;
  }

  if ($("#profileUsername")) {
    $("#profileUsername").textContent = "@" + username;
  }

  if ($("#profileInitial")) {
    $("#profileInitial").textContent = name.charAt(0).toUpperCase();
  }
}

async function enterDashboard(userId) {
  updateProfile();
  showScreen("dashboard");
  showDashboardPage("home");
  if (userId) {
    await loadUserWalletAndTransactions(userId);
  }
}

/* ==========================================
   8. AUTH NAVIGATION
========================================== */

$("#goSignup")?.addEventListener("click", () => showScreen("signup"));
$("#goLogin")?.addEventListener("click", () => showScreen("login"));
$("#signupToLogin")?.addEventListener("click", () => showScreen("login"));
$("#loginToSignup")?.addEventListener("click", () => showScreen("signup"));

$$("[data-go-welcome]").forEach(button => {
  button.addEventListener("click", event => {
    event.preventDefault();
    showScreen("welcome");
  });
});

/* ==========================================
   9. SIGNUP — SUPABASE
========================================== */

$("#signupForm")?.addEventListener("submit", async event => {
  event.preventDefault();

  const name = $("#fullName").value.trim();
  const email = $("#signupEmail").value.trim();
  const username = $("#newUsername").value.trim().toLowerCase();
  const password = $("#newPassword").value;
  const confirmPassword = $("#confirmPassword").value;

  if (name.length < 2 || username.length < 3) {
    showToast("Please enter valid details.");
    return;
  }

  if (password.length < 6) {
    showToast("Password must be at least 6 characters.");
    return;
  }

  if (password !== confirmPassword) {
    showToast("Passwords do not match.");
    return;
  }

  try {
    const { data, error } = await velqorSupabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: name,
          username: username
        }
      }
    });

    if (error) throw error;

    $("#signupForm").reset();

    if (data.session && data.user) {
      currentUser = {
        id: data.user.id,
        name: data.user.user_metadata.full_name || name,
        username: data.user.user_metadata.username || username,
        email: data.user.email
      };

      await enterDashboard(data.user.id);
      showToast("Welcome to VELQOR! $100.00 bonus credited.");
    } else {
      showScreen("login");
      showToast("Account created! Verify your email, then log in.");
    }
  } catch (error) {
    console.error("Signup error:", error);
    showToast(error.message || "Account creation failed.");
  }
});

/* ==========================================
   10. LOGIN — SUPABASE
========================================== */

$("#loginForm")?.addEventListener("submit", async event => {
  event.preventDefault();

  const email = $("#loginEmail").value.trim();
  const password = $("#loginPassword").value;

  if (!email || !password) {
    showToast("Enter your email and password.");
    return;
  }

  const loginButton = $("#loginForm button[type='submit']");

  if (loginButton) {
    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";
  }

  try {
    const { data, error } = await velqorSupabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    const user = data.user;

    currentUser = {
      id: user.id,
      name: user.user_metadata.full_name || "VELQOR User",
      username: user.user_metadata.username || "user",
      email: user.email
    };

    $("#loginForm").reset();
    await enterDashboard(user.id);
    showToast("Welcome back!");
  } catch (error) {
    console.error("Login error:", error);
    showToast(error.message || "Login failed. Please try again.");
  } finally {
    if (loginButton) {
      loginButton.disabled = false;
      loginButton.textContent = translations[currentLanguage].login || "Login";
    }
  }
});

/* ==========================================
   11. DASHBOARD NAVIGATION & LOGOUT
========================================== */

$$("[data-page]").forEach(button => {
  button.addEventListener("click", event => {
    if (button.tagName === "A") event.preventDefault();

    const page = button.dataset.page;
    if (!pages.dashboard.classList.contains("hidden")) {
      showDashboardPage(page);
    }
  });
});

$("#logoutButton")?.addEventListener("click", async () => {
  try {
    const { error } = await velqorSupabase.auth.signOut();
    if (error) throw error;

    currentUser = null;
    resetDashboardDisplays();
    showScreen("welcome");
    showToast("You have logged out.");
  } catch (error) {
    console.error("Logout error:", error);
    showToast(error.message || "Logout failed.");
  }
});

/* ==========================================
   12. THEME & LANGUAGE
========================================== */

function applyTheme(theme) {
  document.body.classList.toggle("light-theme", theme === "light");

  $$("[data-theme-toggle]").forEach(button => {
    button.textContent = theme === "light" ? "🌙 Dark" : "☀️ Light";
  });

  localStorage.setItem("velqorTheme", theme);
  drawMarketChart();
  drawInvestChart();
}

$$("[data-theme-toggle]").forEach(button => {
  button.addEventListener("click", () => {
    const newTheme = document.body.classList.contains("light-theme")
      ? "dark"
      : "light";
    applyTheme(newTheme);
  });
});

applyTheme(localStorage.getItem("velqorTheme") || "dark");

function applyLanguage(language) {
  const dictionary = translations[language] || translations.en;

  currentLanguage = language;
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

  $$("[data-i18n]").forEach(element => {
    const key = element.dataset.i18n;
    if (dictionary[key] !== undefined) {
      element.innerHTML = dictionary[key];
    }
  });

  $$("[data-language]").forEach(select => {
    select.value = language;
  });

  localStorage.setItem("velqorLanguage", language);
}

$$("[data-language]").forEach(select => {
  select.addEventListener("change", () => {
    applyLanguage(select.value);
  });
});

applyLanguage(currentLanguage);

/* ==========================================
   13. DEPOSIT POPUP (USDT TRC20 & BNB BEP20)
========================================== */

const depositModal = $("#depositModal");
const closeDepositModal = $("#closeDepositModal");
const copyAddressBtn = $("#copyAddressBtn");
const depositAddressInput = $("#usdtAddress");
const depositNetworkBadge = $("#depositNetworkBadge");

function setDepositNetwork(coinKey) {
  const info = DEPOSIT_ADDRESSES[coinKey] || DEPOSIT_ADDRESSES.USDT_TRC20;
  selectedDepositCoin = DEPOSIT_ADDRESSES[coinKey] ? coinKey : "USDT_TRC20";

  if (depositNetworkBadge) {
    depositNetworkBadge.textContent = info.badge;
  }

  if (depositAddressInput) {
    depositAddressInput.value = info.address;
  }

  $$("[data-deposit-coin]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.depositCoin === selectedDepositCoin);
  });
}

$$("[data-deposit-coin]").forEach(btn => {
  btn.addEventListener("click", () => {
    setDepositNetwork(btn.dataset.depositCoin);
  });
});

const withdrawModal = $("#withdrawModal");
const closeWithdrawModal = $("#closeWithdrawModal");
const withdrawForm = $("#withdrawForm");
const withdrawErrorPopup = $("#withdrawErrorPopup");
const withdrawErrorText = $("#withdrawErrorText");
const closeErrorPopup = $("#closeErrorPopup");

function openVqModal(el) {
  if (!el) return;
  el.classList.remove("hidden");
  el.classList.add("active");
  el.setAttribute("aria-hidden", "false");
}

function closeVqModal(el) {
  if (!el) return;
  el.classList.remove("active");
  el.classList.add("hidden");
  el.setAttribute("aria-hidden", "true");
}

closeVqModal(withdrawModal);
closeVqModal(withdrawErrorPopup);

$$("[data-action]").forEach(button => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;

    if (action === "deposit" && depositModal) {
      setDepositNetwork(selectedDepositCoin);
      depositModal.classList.remove("hidden");
    }

    if (action === "withdraw") {
      openVqModal(withdrawModal);
    }
  });
});

closeWithdrawModal?.addEventListener("click", () => closeVqModal(withdrawModal));
withdrawModal?.addEventListener("click", event => {
  if (event.target === withdrawModal) {
    closeVqModal(withdrawModal);
  }
});

withdrawForm?.addEventListener("submit", event => {
  event.preventDefault();

  const network = $("#withdrawNetwork")?.value || "USDT-TRC20";
  const address = $("#withdrawAddress")?.value.trim() || "";
  const amount = parseFloat($("#withdrawAmount")?.value);

  if (withdrawErrorText) {
    if (!address || isNaN(amount) || amount <= 0) {
      withdrawErrorText.textContent =
        "Please enter a valid wallet address and withdrawal amount.";
    } else {
      withdrawErrorText.textContent = `Withdrawal of $${amount.toFixed(2)} via ${network} could not be processed. Please contact support or try again later.`;
    }
  }

  closeVqModal(withdrawModal);
  openVqModal(withdrawErrorPopup);
});

closeErrorPopup?.addEventListener("click", () => closeVqModal(withdrawErrorPopup));
withdrawErrorPopup?.addEventListener("click", event => {
  if (event.target === withdrawErrorPopup) {
    closeVqModal(withdrawErrorPopup);
  }
});

closeDepositModal?.addEventListener("click", () => {
  depositModal.classList.add("hidden");
});

depositModal?.addEventListener("click", event => {
  if (event.target === depositModal) {
    depositModal.classList.add("hidden");
  }
});

copyAddressBtn?.addEventListener("click", async () => {
  if (!depositAddressInput) return;

  const info = DEPOSIT_ADDRESSES[selectedDepositCoin] || DEPOSIT_ADDRESSES.USDT_TRC20;

  try {
    await navigator.clipboard.writeText(depositAddressInput.value);
  } catch {
    depositAddressInput.select();
    document.execCommand("copy");
  }

  copyAddressBtn.textContent = "Copied!";
  showToast(`${info.label} address copied!`);

  setTimeout(() => {
    copyAddressBtn.textContent = "Copy Address";
  }, 1500);
});

/* ==========================================
   14. INVESTMENTS CHARTS
========================================== */

const investPlans = {
  growth: {
    name: "Growth Pool",
    apy: "+14.2% APY",
    value: 4500,
    volatility: 0.004,
    drift: 0.0012
  },
  index: {
    name: "Index Basket",
    apy: "+9.8% APY",
    value: 2460,
    volatility: 0.0025,
    drift: 0.0008
  },
  treasury: {
    name: "USDT Treasury",
    apy: "+6.5% APY",
    value: 1240,
    volatility: 0.0008,
    drift: 0.0004
  }
};

let selectedInvestPlan = "growth";
let selectedInvestRange = "1W";

function generateInvestSeries() {
  const plan = investPlans[selectedInvestPlan];
  const points =
    selectedInvestRange === "1W"
      ? 24
      : selectedInvestRange === "1M"
      ? 35
      : selectedInvestRange === "3M"
      ? 45
      : 60;

  let val = plan.value * 0.94;
  investSeries = [];

  for (let i = 0; i < points; i++) {
    const step = (Math.random() - 0.46 + plan.drift * 10) * plan.volatility;
    val = Math.max(10, val * (1 + step));
    investSeries.push(val);
  }

  plan.value = investSeries[investSeries.length - 1];
  updateInvestDisplay();
  drawInvestChart();
}

function updateInvestDisplay() {
  if (!investSeries.length) return;

  const plan = investPlans[selectedInvestPlan];
  const titleEl = $("#investPlanTitle");
  const apyEl = $("#investApyBadge");
  const valueEl = $("#investValue");
  const changeEl = $("#investChange");

  if (!titleEl || !apyEl || !valueEl || !changeEl) return;

  const startVal = investSeries[0];
  const endVal = investSeries[investSeries.length - 1];
  const pct = ((endVal - startVal) / startVal) * 100;

  titleEl.textContent = plan.name;
  apyEl.textContent = plan.apy;
  valueEl.textContent =
    "$" +
    endVal.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  changeEl.textContent =
    (pct >= 0 ? "+" : "") + pct.toFixed(2) + "% (" + selectedInvestRange + ")";
  changeEl.classList.toggle("positive", pct >= 0);
  changeEl.classList.toggle("negative", pct < 0);
}

$$(".invest-plan-btn").forEach(button => {
  button.addEventListener("click", () => {
    selectedInvestPlan = button.dataset.plan;
    $$(".invest-plan-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.plan === selectedInvestPlan);
    });
    generateInvestSeries();
  });
});

$$(".invest-range-btn").forEach(button => {
  button.addEventListener("click", () => {
    selectedInvestRange = button.dataset.irange;
    $$(".invest-range-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.irange === selectedInvestRange);
    });
    generateInvestSeries();
  });
});

if (investCanvas) {
  generateInvestSeries();
  window.addEventListener("resize", drawInvestChart);
}

/* ==========================================
   15. 60 FPS MARKETS ENGINE
========================================== */

const marketAssets = {
  BTC: { name: "BTC / USD", price: 67420, volatility: 0.0015 },
  ETH: { name: "ETH / USD", price: 3520, volatility: 0.002 },
  EUR: { name: "EUR / USD", price: 1.08, volatility: 0.0005 }
};

let selectedAsset = "BTC";
let selectedRange = "1H";
let lastMarketTickTime = 0;

function generateMarketHistory() {
  const asset = marketAssets[selectedAsset];
  let price = asset.price;
  marketPrices = [];

  for (let i = 0; i < 50; i++) {
    const movement = (Math.random() - 0.48) * asset.volatility;
    price *= 1 + movement;
    marketPrices.push(price);
  }

  asset.price = price;
  updateMarketDisplay();
}

function updateMarketDisplay() {
  if (!marketPrices.length) return;

  const asset = marketAssets[selectedAsset];
  const priceElement = $("#chartPrice");
  const pairElement = $("#chartPair");
  const changeElement = $("#chartChange");

  if (!priceElement || !pairElement || !changeElement) return;

  const firstPrice = marketPrices[0];
  const lastPrice = marketPrices[marketPrices.length - 1];
  const change = ((lastPrice - firstPrice) / firstPrice) * 100;

  pairElement.textContent = asset.name;
  priceElement.textContent =
    "$" +
    lastPrice.toLocaleString("en-US", {
      minimumFractionDigits: selectedAsset === "EUR" ? 4 : 2,
      maximumFractionDigits: selectedAsset === "EUR" ? 4 : 2
    });

  changeElement.textContent = (change >= 0 ? "+" : "") + change.toFixed(2) + "%";
  changeElement.classList.toggle("positive", change >= 0);
  changeElement.classList.toggle("negative", change < 0);
}

function selectMarket(asset) {
  if (!marketAssets[asset]) return;
  selectedAsset = asset;

  $$("#marketsView .pair-button").forEach(button => {
    button.classList.toggle("active", button.dataset.pair === asset);
  });

  generateMarketHistory();
}

function selectMarketRange(range) {
  const validRanges = ["1H", "24H", "7D", "1M"];
  if (!validRanges.includes(range)) return;
  selectedRange = range;

  $$(".time-button").forEach(button => {
    button.classList.toggle("active", button.dataset.range === range);
  });

  generateMarketHistory();
}

$$("#marketsView .pair-button").forEach(button => {
  button.addEventListener("click", () => selectMarket(button.dataset.pair));
});

$$(".time-button").forEach(button => {
  button.addEventListener("click", () => selectMarketRange(button.dataset.range));
});

function stepMarketPrice() {
  const asset = marketAssets[selectedAsset];
  if (!marketPrices.length) return;

  const previousPrice = marketPrices[marketPrices.length - 1];
  const movement = (Math.random() - 0.49) * asset.volatility * 0.6;
  const newPrice = previousPrice * (1 + movement);

  marketPrices.push(newPrice);
  if (marketPrices.length > 50) {
    marketPrices.shift();
  }

  asset.price = newPrice;
  updateMarketDisplay();
}

function runMarketLoop(timestamp) {
  if (marketCanvas && views.markets && !views.markets.classList.contains("hidden")) {
    if (!lastMarketTickTime) lastMarketTickTime = timestamp;
    if (timestamp - lastMarketTickTime >= 350) {
      stepMarketPrice();
      lastMarketTickTime = timestamp;
    }
    drawMarketChart();
  }
  requestAnimationFrame(runMarketLoop);
}

if (marketCanvas) {
  generateMarketHistory();
  requestAnimationFrame(runMarketLoop);
  window.addEventListener("resize", drawMarketChart);
}

/* ==========================================
   16. RESTORE SUPABASE SESSION
========================================== */

async function restoreSession() {
  try {
    const { data, error } = await velqorSupabase.auth.getSession();
    if (error) throw error;

    if (data.session && data.session.user) {
      const user = data.session.user;
      currentUser = {
        id: user.id,
        name: user.user_metadata.full_name || "VELQOR User",
        username: user.user_metadata.username || "user",
        email: user.email
      };

      await enterDashboard(user.id);
    } else {
      showScreen("welcome");
    }
  } catch (error) {
    console.error("Session restoration error:", error);
    showScreen("welcome");
  }
}

/* ==========================================
   17. START APPLICATION
========================================== */

showScreen("welcome");
restoreSession();
