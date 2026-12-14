// ===== גלילה חלקה לאורך הבניין =====
(function () {
  document.body.insertAdjacentHTML("afterbegin",
    '<div class="scene" aria-hidden="true"><img class="back" src="tower.jpg" alt=""><img class="front" src="tower.jpg" alt=""></div>');
  var scene = document.querySelector(".scene");
  var back = scene.querySelector(".back"), front = scene.querySelector(".front");
  var RATIO = 3119 / 756;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var goal = 0, now = 0, running = false, travel = 0, backTravel = 0;
  function draw() {
    front.style.transform = "translate3d(0," + -now * travel + "px,0)";
    back.style.transform = "translate3d(0," + -now * backTravel + "px,0)";
  }
  function tick() {
    now += (goal - now) * 0.085;
    if (Math.abs(goal - now) < 0.0002) { now = goal; running = false; }
    draw();
    if (running) requestAnimationFrame(tick);
  }
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    goal = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
    if (still) { now = goal; draw(); return; }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  function size() {
    var vw = scene.clientWidth, vh = scene.clientHeight, wide = vw >= 900;
    // רוחב הבניין: מספיק גדול כדי שתמיד יהיה לאורך מה לגלול
    var w = wide ? Math.max(vw * 0.54, vh * 0.6) : Math.max(vw, vh * 0.5);
    front.style.width = w + "px";
    front.style.setProperty("--x", (wide ? vw * 0.27 : vw / 2) - w / 2 + "px");
    travel = Math.max(0, w * RATIO - vh);
    backTravel = Math.max(0, vw * 1.1 * RATIO - vh);
    onScroll();
    draw();
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", size);
  window.addEventListener("load", size);
  // תוכן שמשתנה (טופס, תפריט) משנה את אורך העמוד
  if ("ResizeObserver" in window) new ResizeObserver(onScroll).observe(document.body);
  size();
})();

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
        submitBtn.textContent = "לשיחת ייעוץ ←";
      }
    }
  });
})();
