// --- ÉTAT GLOBAL DE L'APPLICATION ---
const PAYMENT_NUMBER = "77856677";

// Données initiales d'exemple (Signaux réels capturés)
const MOCK_SIGNALS = [
  {
    id: 1,
    title: "Appel d'offres : Fourniture d'équipements solaires et réseaux",
    summary: "La BCEAO lance un appel d'offres pour l'équipement de ses centres régionaux.",
    category: "TENDERS",
    country: "SN",
    isPremium: false,
    details: "Détails réservés aux abonnés : Cahier des charges et contact direct du responsable de marché."
  },
  {
    id: 2,
    title: "Financement : 15 Millions USD pour l'Agribusiness et le Développement Rural",
    summary: "Ligne de crédit ouverte par la BDEAC pour les PME de transformation agricole.",
    category: "FUNDING",
    country: "CI",
    isPremium: true,
    details: "Éligibilité : PME constituées depuis 2 ans. Submission des dossiers avant le 30 du mois."
  },
  {
    id: 3,
    title: "Attribution de marché : Réhabilitation des axes routiers nationaux",
    summary: "Publication des résultats hebdomadaires de la DGMP du Mali.",
    category: "BUSINESS",
    country: "ML",
    isPremium: true,
    details: "Montant du marché attribué : 450 millions FCFA. Prestataire sélectionné et critères d'attribution."
  }
];

// --- INITIALISATION AU CHARGEMENT ---
document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initAuth();
  initSubmissions();
  initAdmin();
  initShareAndNotifications();
  renderSignals();
});

// --- NAVIGATION ENTRE ONGLETS ---
function initNavigation() {
  const navItems = document.querySelectorAll(".nav-item");
  navItems.forEach(item => {
    item.addEventListener("click", () => {
      const targetTab = item.getAttribute("data-tab");
      switchTab(targetTab);
    });
  });
}

function switchTab(tabId) {
  document.querySelectorAll(".nav-item").forEach(btn => btn.classList.remove("active"));
  document.querySelectorAll(".tab-content").forEach(page => page.classList.remove("active"));

  const activeBtn = document.querySelector(`[data-tab="${tabId}"]`);
  const activePage = document.getElementById(tabId);

  if (activeBtn) activeBtn.classList.add("active");
  if (activePage) activePage.classList.add("active");
}

// --- AFFICHAGE DES SIGNAUX (GRATUIT vs PREMIUM) ---
function renderSignals() {
  const freeList = document.getElementById("free-signals-list");
  const premiumList = document.getElementById("premium-signals-list");

  const user = getCurrentUser();
  const isPremiumUser = user && user.isSubscribed;

  // Mise à jour de la vue Premium
  const lockedView = document.getElementById("premium-locked-view");
  const unlockedView = document.getElementById("premium-unlocked-view");

  if (isPremiumUser) {
    lockedView.classList.add("hidden");
    unlockedView.classList.remove("hidden");
    document.getElementById("user-status-tag").innerText = "PREMIUM ⭐";
    document.getElementById("user-status-tag").className = "badge badge-active";
  } else {
    lockedView.classList.remove("hidden");
    unlockedView.classList.add("hidden");
    document.getElementById("user-status-tag").innerText = "GRATUIT";
    document.getElementById("user-status-tag").className = "badge badge-free";
  }

  // Injecter les signaux gratuits
  freeList.innerHTML = MOCK_SIGNALS.map(s => `
    <div class="feed-item">
      <span class="badge ${s.isPremium ? 'badge-pending' : 'badge-active'}">${s.category} — ${s.country}</span>
      <h4>${s.title}</h4>
      <p>${s.summary}</p>
    </div>
  `).join('');

  // Injecter les signaux Premium
  if (isPremiumUser) {
    premiumList.innerHTML = MOCK_SIGNALS.map(s => `
      <div class="feed-item card-premium-welcome">
        <span class="badge badge-active">${s.category} — ${s.country} (VÉRIFIÉ)</span>
        <h4>${s.title}</h4>
        <p><strong>Résumé :</strong> ${s.summary}</p>
        <p style="margin-top:6px; color:#F8FAFC;"><strong>🔑 Accès Privilégié :</strong> ${s.details}</p>
      </div>
    `).join('');
  }
}

// --- PARTAGE WHATSAPP & NOTIFICATIONS ---
function initShareAndNotifications() {
  const btnShare = document.getElementById("btn-share-wa");
  if (btnShare) {
    btnShare.addEventListener("click", () => {
      const url = window.location.href;
      const text = `Découvre MD SIGNAL, la plateforme d'intelligence économique et des opportunités d'affaires en Afrique : ${url}`;
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
    });
  }

  const btnNotify = document.getElementById("btn-enable-notify");
  if (btnNotify) {
    btnNotify.addEventListener("click", () => {
      if ("Notification" in window) {
        Notification.requestPermission().then(permission => {
          if (permission === "granted") {
            alert("🔔 Notifications activées avec succès ! Vous recevrez les alertes des nouveaux marchés.");
          } else {
            alert("Les notifications ont été refusées dans votre navigateur.");
          }
        });
      } else {
        alert("Votre navigateur ne supporte pas les notifications push.");
      }
    });
  }
}

// --- GESTION DU COMPTE UTILISATEUR ---
function getCurrentUser() {
  return JSON.parse(localStorage.getItem("md_user")) || null;
}

function initAuth() {
  const formAuth = document.getElementById("form-auth");
  const authBox = document.getElementById("auth-box");
  const profileBox = document.getElementById("profile-box");

  updateProfileUI();

  formAuth.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = {
      name: document.getElementById("user-name").value,
      email: document.getElementById("user-email").value,
      phone: document.getElementById("user-tel").value,
      pass: document.getElementById("user-pass").value,
      isSubscribed: false
    };

    // Sauvegarder dans la base locale et l'annuaire d'admin
    localStorage.setItem("md_user", JSON.stringify(user));
    addUserToAdminList(user);

    alert("Compte créé avec succès !");
    updateProfileUI();
    renderSignals();
  });

  document.getElementById("btn-logout").addEventListener("click", () => {
    localStorage.removeItem("md_user");
    updateProfileUI();
    renderSignals();
  });
}

function updateProfileUI() {
  const user = getCurrentUser();
  const authBox = document.getElementById("auth-box");
  const profileBox = document.getElementById("profile-box");

  if (user) {
    authBox.classList.add("hidden");
    profileBox.classList.remove("hidden");

    document.getElementById("prof-name").innerText = user.name;
    document.getElementById("prof-email").innerText = user.email;
    document.getElementById("prof-phone").innerText = user.phone;
    
    const subStatus = document.getElementById("prof-sub-status");
    if (user.isSubscribed) {
      subStatus.innerText = "ABONNÉ PREMIUM ⭐";
      subStatus.className = "badge badge-active";
    } else {
      subStatus.innerText = "COMPTE GRATUIT";
      subStatus.className = "badge badge-free";
    }
  } else {
    authBox.classList.remove("hidden");
    profileBox.classList.add("hidden");
  }
}

// --- SOUMISSION DE PAIEMENT ABONNEMENT (NUMÉRO 77856677) ---
function selectPlan(plan, price) {
  document.getElementById("sub-plan-selected").value = `${plan.toUpperCase()} — ${price.toLocaleString()} FCFA`;
}

function initSubmissions() {
  const formSub = document.getElementById("form-sub");
  formSub.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = getCurrentUser();

    if (!user) {
      alert("Veuillez d'abord créer un compte dans l'onglet Profil.");
      switchTab("tab-profile");
      return;
    }

    const submission = {
      id: Date.now(),
      userEmail: user.email,
      userName: user.name,
      phone: document.getElementById("sub-phone").value,
      ref: document.getElementById("sub-ref").value,
      plan: document.getElementById("sub-plan-selected").value,
      date: new Date().toLocaleDateString(),
      status: "PENDING"
    };

    let pendingSubs = JSON.parse(localStorage.getItem("md_pending_subs")) || [];
    pendingSubs.push(submission);
    localStorage.setItem("md_pending_subs", JSON.stringify(pendingSubs));

    alert(`Votre paiement a été envoyé pour vérification sur le numéro ${PAYMENT_NUMBER}. L'administrateur activera votre accès sous peu.`);
    formSub.reset();
  });
}

// --- ESPACE ADMINISTRATEUR SÉCURISÉ ---
function getAdminPassword() {
  return localStorage.getItem("md_admin_password") || "ADMIN1234";
}

function initAdmin() {
  const formAdminLogin = document.getElementById("form-admin-login");
  const loginBox = document.getElementById("admin-login-box");
  const dashBox = document.getElementById("admin-dashboard");

  formAdminLogin.addEventListener("submit", (e) => {
    e.preventDefault();
    const passInput = document.getElementById("admin-pass-input").value;

    if (passInput === getAdminPassword()) {
      loginBox.classList.add("hidden");
      dashBox.classList.remove("hidden");
      loadAdminData();
    } else {
      alert("Mot de passe Administrateur incorrect !");
    }
  });

  document.getElementById("btn-change-admin-pass").addEventListener("click", () => {
    const newPass = prompt("Entrez votre NOUVEAU mot de passe administrateur :");
    if (newPass && newPass.trim() !== "") {
      localStorage.setItem("md_admin_password", newPass.trim());
      alert("Mot de passe Administrateur mis à jour avec succès ! Gardez-le en lieu sûr.");
    }
  });
}

function loadAdminData() {
  renderPendingSubs();
  renderUsersList();
}

function renderPendingSubs() {
  const container = document.getElementById("admin-pending-subs");
  let pendingSubs = JSON.parse(localStorage.getItem("md_pending_subs")) || [];

  if (pendingSubs.length === 0) {
    container.innerHTML = `<p class="muted">Aucun paiement en attente de validation.</p>`;
    return;
  }

  container.innerHTML = pendingSubs.map(sub => `
    <div class="feed-item">
      <h4>${sub.userName} (${sub.phone})</h4>
      <p><strong>Plan :</strong> ${sub.plan} | <strong>Réf :</strong> ${sub.ref}</p>
      <p><strong>Email :</strong> ${sub.userEmail} | <strong>Date :</strong> ${sub.date}</p>
      <div style="margin-top:8px; display:flex; gap:8px;">
        <button class="btn-primary" style="padding:6px 10px; font-size:11px;" onclick="approveSub(${sub.id})">✅ Valider Paiement sur 77856677</button>
        <button class="btn-danger" style="padding:6px 10px; font-size:11px; width:auto; margin:0;" onclick="rejectSub(${sub.id})">❌ Rejeter</button>
      </div>
    </div>
  `).join('');
}

function approveSub(subId) {
  let pendingSubs = JSON.parse(localStorage.getItem("md_pending_subs")) || [];
  const sub = pendingSubs.find(s => s.id === subId);

  if (sub) {
    // Activer l'abonnement de l'utilisateur si c'est l'utilisateur actuel
    let user = getCurrentUser();
    if (user && user.email === sub.userEmail) {
      user.isSubscribed = true;
      localStorage.setItem("md_user", JSON.stringify(user));
    }

    // Retirer de la file d'attente
    pendingSubs = pendingSubs.filter(s => s.id !== subId);
    localStorage.setItem("md_pending_subs", JSON.stringify(pendingSubs));

    alert("Abonnement activé avec succès !");
    loadAdminData();
    renderSignals();
  }
}

function rejectSub(subId) {
  let pendingSubs = JSON.parse(localStorage.getItem("md_pending_subs")) || [];
  pendingSubs = pendingSubs.filter(s => s.id !== subId);
  localStorage.setItem("md_pending_subs", JSON.stringify(pendingSubs));
  alert("Demande rejetée.");
  loadAdminData();
}

function addUserToAdminList(user) {
  let users = JSON.parse(localStorage.getItem("md_all_users")) || [];
  if (!users.some(u => u.email === user.email)) {
    users.push({ name: user.name, email: user.email, phone: user.phone });
    localStorage.setItem("md_all_users", JSON.stringify(users));
  }
}

function renderUsersList() {
  const container = document.getElementById("admin-users-list");
  let users = JSON.parse(localStorage.getItem("md_all_users")) || [];

  if (users.length === 0) {
    container.innerHTML = `<p class="muted">Aucun utilisateur inscrit pour le moment.</p>`;
    return;
  }

  container.innerHTML = users.map(u => `
    <div style="padding:6px 0; border-bottom:1px solid var(--border); font-size:11px;">
      <strong>${u.name}</strong> — ${u.email} (${u.phone})
    </div>
  `).join('');
}
