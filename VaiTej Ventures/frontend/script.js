// =========================================================
// VaiTej Innovators · Frontend Script
// =========================================================

// --- API CONFIG ---
// Frontend: 127.0.0.1:9001
// Backend:  127.0.0.1:5000
// Detect if we're already on 5000 (served via Flask), otherwise default to 5000.
const API_BASE = window.location.origin;

// =========================================================
// GENERIC HELPERS
// =========================================================

function scrollToWaitlist() {
  const waitlistSection = document.getElementById("waitlist");
  if (waitlistSection) {
    waitlistSection.scrollIntoView({ behavior: "smooth" });
  } else {
    window.location.href = "index.html#waitlist";
  }
}

function initializeFooterYear() {
  const yearSpan = document.getElementById("year");
  if (yearSpan && window.VT_DATA && window.VT_DATA.site.year) {
    yearSpan.textContent = window.VT_DATA.site.year;
  }
}

function generateFeatureList() {
  const featureList = document.getElementById("feature-list");
  if (!featureList || !window.VT_DATA || !window.VT_DATA.productFeatures) return;

  const features = window.VT_DATA.productFeatures;
  featureList.innerHTML = features
    .map(
      (feature, index) => `
      <li class="card glass-panel reveal" style="transition-delay: ${index * 100}ms;">
        <div class="card-icon">✨</div>
        <h3 class="card-title">${feature.title}</h3>
        <p>${feature.text}</p>
      </li>
    `
    )
    .join("");
}

function setupNavbarToggle() {
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
      navToggle.classList.toggle("open");
    });
  }
}

function setupScrollReveal() {
  const revealElements = document.querySelectorAll(".reveal");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -100px 0px",
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}

function setupHeroParallax() {
  const hero = document.querySelector(".hero");
  const copy = document.querySelector(".hero-copy");
  const orbit1 = document.querySelector(".bg-orbit");
  const orbit2 = document.querySelector(".bg-orbit-2");
  if (!hero || !copy) return;

  hero.addEventListener("mousemove", (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;

    copy.style.transform = `translate(${x * 5}px, ${y * 5}px)`;
    if (orbit1) {
      orbit1.style.transform = `translate(-50%, -50%) translate3d(${
        x * 15
      }px, ${y * 15}px, 0)`;
    }
    if (orbit2) {
      orbit2.style.transform = `translate(-50%, -50%) translate3d(${
        x * 25
      }px, ${y * 25}px, 0)`;
    }
  });
}

// =========================================================
// PARTICLE BACKGROUND
// =========================================================

const canvas = document.createElement("canvas");
canvas.id = "particle-bg";
const ctx = canvas.getContext("2d");
let animationFrameId;
let particles = [];

function setupParticles() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  particles = Array.from({ length: 80 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 3 + 1,
    dx: Math.random() * 0.5 - 0.25,
    dy: Math.random() * 0.5 - 0.25,
  }));
}

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(100,110,255,0.65)";
  particles.forEach((p) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    p.x += p.dx;
    p.y += p.dy;
    if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
  });

  animationFrameId = requestAnimationFrame(drawParticles);
}

function handleResize() {
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  setupParticles();
  drawParticles();
}

// =========================================================
/* STATUS MESSAGES + BUTTON LOADING */
// =========================================================

function showStatus(statusEl, type, message) {
  if (!statusEl) return;

  statusEl.textContent = message || "";
  statusEl.classList.remove("success", "error", "visible");

  if (type === "success") {
    statusEl.classList.add("success");
  } else if (type === "error") {
    statusEl.classList.add("error");
  }

  if (message) {
    statusEl.classList.add("visible");
  }
}

function setButtonLoading(button, isLoading, labelWhenIdle) {
  if (!button) return;
  if (isLoading) {
    button.classList.add("loading");
    button.disabled = true;
  } else {
    button.classList.remove("loading");
    button.disabled = false;
  }
  if (labelWhenIdle && !isLoading) {
    button.textContent = labelWhenIdle;
  }
}

// =========================================================
// BACKEND INTEGRATION – WAITLIST
// =========================================================

function setupWaitlistForm() {
  const form = document.querySelector(".waitlist-form");
  const emailInput = document.getElementById("waitlist-email");
  const roleSelect = document.getElementById("waitlist-role");
  const statusEl = document.getElementById("waitlist-status");

  if (!form || !emailInput || !roleSelect || !statusEl) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const defaultLabel = submitBtn ? submitBtn.textContent : "";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = emailInput.value.trim();
    const role = roleSelect.value;

    if (!email) {
      showStatus(statusEl, "error", "Please enter your email.");
      return;
    }

    showStatus(statusEl, null, "Submitting...");
    setButtonLoading(submitBtn, true, defaultLabel);

    try {
      const res = await fetch(`${API_BASE}/api/waitlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      showStatus(
        statusEl,
        "success",
        data.message || "You’re on the list! We’ll reach out soon."
      );
      form.reset();
    } catch (err) {
      console.error("Waitlist form error:", err);
      showStatus(
        statusEl,
        "error",
        err.message || "Failed to submit. Please try again."
      );
    } finally {
      setButtonLoading(submitBtn, false, defaultLabel);
    }
  });
}

// =========================================================
// BACKEND INTEGRATION – CONTACT
// =========================================================

function setupContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const typeSelect = document.getElementById("contact-type");
  const messageInput = document.getElementById("contact-message");
  const statusEl = document.getElementById("contact-status");

  if (!nameInput || !emailInput || !typeSelect || !messageInput || !statusEl)
    return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const defaultLabel = submitBtn ? submitBtn.textContent : "";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const user_type = typeSelect.value;
    const message = messageInput.value.trim();

    if (!name || !email || !message) {
      showStatus(
        statusEl,
        "error",
        "Name, email and message are required."
      );
      return;
    }

    showStatus(statusEl, null, "Sending...");
    setButtonLoading(submitBtn, true, defaultLabel);

    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, user_type, message }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      showStatus(
        statusEl,
        "success",
        data.message || "Message sent! We’ll get back to you."
      );
      form.reset();
    } catch (err) {
      console.error("Contact form error:", err);
      showStatus(
        statusEl,
        "error",
        err.message || "Failed to send message. Please try again."
      );
    } finally {
      setButtonLoading(submitBtn, false, defaultLabel);
    }
  });
}

// =========================================================
// INIT
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
  initializeFooterYear();
  setupNavbarToggle();
  setupScrollReveal();

  if (document.body.dataset.page === "home") {
    generateFeatureList();
    setupHeroParallax();

    // Particle background only on home if you want it:
    document.body.prepend(canvas);
    setupParticles();
    drawParticles();
    window.addEventListener("resize", handleResize);
  }

  setupWaitlistForm();
  setupContactForm();
});