(function () {
  // Sticky header style on scroll
  var headerInner = document.getElementById("headerInner");
  if (headerInner) {
    function onScroll() {
      if (window.scrollY > 16) headerInner.classList.add("scrolled");
      else headerInner.classList.remove("scrolled");
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Mobile menu
  var menuBtn = document.getElementById("menuBtn");
  var mobileNav = document.getElementById("mobileNav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.textContent = open ? "✕" : "☰";
    });
  }

  // Lead form → Web3Forms
  var WEB3FORMS_ACCESS_KEY = "793758af-90b7-43d8-9dc2-95cc9a4e8789";

  var form = document.getElementById("leadForm");
  if (!form) return;

  var submitBtn = document.getElementById("submitBtn");
  var formError = document.getElementById("formError");
  var formSuccess = document.getElementById("formSuccess");

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (formError) {
      formError.style.display = "none";
      formError.textContent = "";
    }

    var name = (form.name.value || "").trim();
    var phone = (form.phone.value || "").trim();
    if (name.length < 2 || phone.length < 6) {
      if (formError) {
        formError.textContent = "כדי שנוכל לחזור אליכם, נשמח לשם מלא ולמספר טלפון תקין.";
        formError.style.display = "block";
      }
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "שולחים...";
    }

    try {
      var formData = new FormData();
      formData.append("access_key", WEB3FORMS_ACCESS_KEY);
      formData.append("subject", "הזמנה חדשה מאתר pixela – " + name);
      formData.append("from_name", "אתר pixela");
      formData.append("name", name);
      formData.append("phone", phone);
      formData.append("business", (form.business.value || "").trim() || "לא צוין");
      formData.append("message", (form.message.value || "").trim() || "אין הודעה נוספת");
      formData.append("page", location.pathname);

      var res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });

      var data = await res.json().catch(function () {
        return null;
      });

      if (!res.ok || !data || data.success === false) {
        throw new Error((data && data.message) || "send failed");
      }

      form.reset();
      form.style.display = "none";
      if (formSuccess) formSuccess.style.display = "flex";
    } catch (err) {
      if (formError) {
        formError.textContent =
          "לא הצלחנו לשלוח את הפנייה כרגע. נסו שוב, או שלחו ישירות למייל pixela.site@gmail.com";
        formError.style.display = "block";
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "להזמנה · ₪300 ←";
      }
    }
  });
})();
