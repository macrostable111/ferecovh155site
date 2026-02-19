const STORAGE_KEY = "ferecovh_lang";
let lang = localStorage.getItem(STORAGE_KEY) || "az";

function applyLanguage() {
  // text
  document.querySelectorAll("[data-az][data-en][data-ru]").forEach(el => {
    const t = (lang === "az") ? el.getAttribute("data-az")
            : (lang === "en") ? el.getAttribute("data-en")
            : el.getAttribute("data-ru");
    if (t != null) el.textContent = t;
  });

  // placeholders
  document.querySelectorAll("[data-az-placeholder][data-en-placeholder][data-ru-placeholder]").forEach(el => {
    const ph = (lang === "az") ? el.getAttribute("data-az-placeholder")
             : (lang === "en") ? el.getAttribute("data-en-placeholder")
             : el.getAttribute("data-ru-placeholder");
    el.placeholder = ph;
  });

  // active lang button
  document.querySelectorAll(".lang-btn[data-lang]").forEach(btn => {
    btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
  });
}

// language switch
document.querySelectorAll(".lang-btn[data-lang]").forEach(btn => {
  btn.addEventListener("click", () => {
    lang = btn.getAttribute("data-lang");
    localStorage.setItem(STORAGE_KEY, lang);
    applyLanguage();
    if (document.getElementById("promoResult")) checkPromo();
  });
});

// page fade in
window.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("page-loaded");
  applyLanguage();
});

// page fade out (only internal links with data-transition)
document.querySelectorAll("a[data-transition]").forEach(a => {
  a.addEventListener("click", (e) => {
    const href = a.getAttribute("href");
    if (!href) return;
    if (href.startsWith("http") || href.startsWith("https") || href.startsWith("mailto:") || href.startsWith("tel:")) return;

    e.preventDefault();
    document.body.classList.remove("page-loaded");
    document.body.classList.add("fade-out");
    setTimeout(() => { window.location.href = href; }, 260);
  });
});

// promo
const SECRET_PROMO = "FERECOVH20";
function checkPromo(){
  const promoInput = document.getElementById("promoInput");
  const promoResult = document.getElementById("promoResult");
  if(!promoInput || !promoResult) return;

  const val = (promoInput.value || "").trim().toUpperCase();
  promoResult.classList.remove("ok","bad");

  if(!val){
    promoResult.textContent = "";
    return;
  }

  if(val === SECRET_PROMO){
    promoResult.classList.add("ok");
    promoResult.textContent =
      (lang === "az") ? "🎉 Təbriklər! 20% endirim qazandınız"
    : (lang === "en") ? "🎉 Congratulations! You got 20% discount"
    : "🎉 Поздравляем! Вы получили скидку 20%";
  } else {
    promoResult.classList.add("bad");
    promoResult.textContent =
      (lang === "az") ? "❌ Kod yanlışdır"
    : (lang === "en") ? "❌ Code is incorrect"
    : "❌ Неверный код";
  }
}
const promoBtn = document.getElementById("promoBtn");
const promoInput = document.getElementById("promoInput");
if(promoBtn) promoBtn.addEventListener("click", checkPromo);
if(promoInput) promoInput.addEventListener("keydown", (e)=>{ if(e.key==="Enter") checkPromo(); });

// package animation
const cards = document.querySelectorAll(".package");
if(cards.length){
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add("show");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  cards.forEach(card => io.observe(card));
}

// order form
const orderForm = document.getElementById("orderForm");
if(orderForm){
  const WHATSAPP_NUMBER = "994998155105";
  const msgEl = document.getElementById("o_msg");

  function setMsg(text, ok){
    if(!msgEl) return;
    msgEl.textContent = text || "";
    msgEl.className = "form-msg " + (ok ? "ok" : "bad");
    if(!text) msgEl.className = "form-msg";
  }

  function cleanPhone(v){ return (v || "").replace(/\D/g, ""); }

  orderForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = (document.getElementById("o_name")?.value || "").trim();
    const phone = cleanPhone(document.getElementById("o_phone")?.value || "");
    const pack = document.getElementById("o_pack")?.value || "";
    const date = document.getElementById("o_date")?.value || "";
    const note = (document.getElementById("o_note")?.value || "").trim();

    if(!name || !phone || !pack || !date){
      setMsg(
        (lang==="az") ? "❌ Zəhmət olmasa * işarəli sahələri doldurun."
      : (lang==="en") ? "❌ Please fill in required (*) fields."
      : "❌ Пожалуйста, заполните обязательные поля (*).",
        false
      );
      return;
    }

    const prefix =
      (lang==="az") ? "Salam! Sifariş vermək istəyirəm:"
    : (lang==="en") ? "Hello! I want to place an order:"
    : "Здравствуйте! Хочу оформить заказ:";

    const text =
      prefix + "%0A" +
      "Ad/Name: " + encodeURIComponent(name) + "%0A" +
      "Telefon/Phone: " + encodeURIComponent(phone) + "%0A" +
      "Paket/Package: " + encodeURIComponent(pack) + "%0A" +
      "Tarix/Date: " + encodeURIComponent(date) + "%0A" +
      (note ? ("Qeyd/Note: " + encodeURIComponent(note) + "%0A") : "");

    window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + text, "_blank");

    orderForm.reset();
    setMsg(
      (lang==="az") ? "✅ WhatsApp açıldı. Form təmizləndi."
    : (lang==="en") ? "✅ WhatsApp opened. Form cleared."
    : "✅ WhatsApp открыт. Форма очищена.",
      true
    );
  });
}
