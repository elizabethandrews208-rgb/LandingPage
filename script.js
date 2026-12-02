 (function () {
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Sticky header gets a background after scrolling
  var nav = $("nav");
  function onScroll() { nav.classList.toggle("solid", window.scrollY > 24); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var burger = $("burger"), links = $("links");
  function setMenu(open) {
    links.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
  }
  burger.addEventListener("click", function () { setMenu(!links.classList.contains("open")); });
  links.addEventListener("click", function (e) { if (e.target.tagName === "A") setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  // Reveal sections as they scroll into view
  var items = all(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // Count-up numbers in the stats row
  function fmt(n) { return n.toLocaleString(); }
  function countUp(el) {
    var target = +el.getAttribute("data-count"), suf = el.getAttribute("data-suffix") || "";
    if (reduce) { el.textContent = fmt(target) + suf; return; }
    var start = null, dur = 1400;
    function step(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(target * eased)) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = all("[data-count]");
  if ("IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { countUp(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(countUp);
  }

  // Pricing: monthly / yearly toggle
  var mo = $("mo"), yr = $("yr");
  function setBilling(yearly) {
    mo.setAttribute("aria-pressed", !yearly);
    yr.setAttribute("aria-pressed", yearly);
    all("[data-m]").forEach(function (el) {
      el.textContent = el.getAttribute(yearly ? "data-y" : "data-m");
    });
  }
  mo.addEventListener("click", function () { setBilling(false); });
  yr.addEventListener("click", function () { setBilling(true); });

  // Email sign-up (demo: connect this to your email service or backend)
  var form = $("signup"), msg = $("msg"), email = $("email");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
      msg.className = "msg err";
      msg.textContent = "Please enter a valid email address.";
      email.focus();
      return;
    }
    msg.className = "msg";
    msg.textContent = "Thank you! Check " + v + " for your trial link.";
    form.reset();
  });
})();