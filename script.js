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

  // Lead form → FormSubmit
  var form = document.getElementById("leadForm");
  if (!form) return;

  var submitBtn = document.getElementById("submitBtn");
  var formError = document.getElementById("formError");
  var formSuccess = document.getElementById("formSuccess");
  var EMAIL = "pixela.site@gmail.com";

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
      var res = await fetch("https://formsubmit.co/ajax/" + EMAIL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: name,
          phone: phone,
          business: (form.business.value || "").trim() || "לא צוין",
          message: (form.message.value || "").trim() || "אין הודעה נוספת",
          source_page: location.pathname,
          _subject: "הזמנה חדשה מאתר pixela – " + name,
          _template: "table",
          _captcha: "false",
          _honey: "",
          _autoresponse:
            "תודה שפניתם ל-pixela! קיבלנו את הפרטים ונחזור אליכם בהקדם לתיאום ההזמנה.",
        }),
      });

      var data = null;
      try {
        data = await res.json();
      } catch (_) {}

      if (!res.ok || (data && (data.success === false || data.success === "false"))) {
        throw new Error((data && data.message) || "send failed");
      }

      form.reset();
      form.style.display = "none";
      if (formSuccess) formSuccess.style.display = "flex";
    } catch (err) {
      if (formError) {
        formError.textContent =
          "לא הצלחנו לשלוח את הפנייה כרגע. נסו שוב בעוד כמה שניות, או שלחו ישירות למייל pixela.site@gmail.com";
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
