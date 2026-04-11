const menuButton = document.querySelector("[data-menu-toggle]");
const navLinks = document.querySelector("[data-nav-links]");
const currentPage = document.body.dataset.page;

if (menuButton && navLinks) {
  menuButton.addEventListener("click", () => {
    const open = navLinks.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(open));
  });
}

for (const link of document.querySelectorAll("[data-nav-links] a")) {
  if (currentPage && link.dataset.pageLink === currentPage) {
    link.classList.add("is-active");
  }
  link.addEventListener("click", () => {
    navLinks?.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded", "false");
  });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    }
  },
  { threshold: 0.16 }
);

for (const element of document.querySelectorAll("[data-reveal]")) {
  revealObserver.observe(element);
}

const calculators = document.querySelectorAll("[data-roi-calculator]");
for (const calculator of calculators) {
  const inputs = calculator.querySelectorAll("input, select");
  const missedCalls = calculator.querySelector("[data-roi='missed']");
  const recoveredBookings = calculator.querySelector("[data-roi='recovered']");
  const revenue = calculator.querySelector("[data-roi='revenue']");
  const hours = calculator.querySelector("[data-roi='hours']");
  const reviewBar = calculator.querySelector("[data-bar='reviews']");
  const recoveryBar = calculator.querySelector("[data-bar='recovery']");
  const retentionBar = calculator.querySelector("[data-bar='retention']");

  const update = () => {
    const calls = Number(calculator.querySelector("[name='calls']").value || 0);
    const ticket = Number(calculator.querySelector("[name='ticket']").value || 0);
    const answerRate = Number(calculator.querySelector("[name='answerRate']").value || 0);
    const rebookRate = Number(calculator.querySelector("[name='rebookRate']").value || 0);

    const missed = Math.round(calls * (1 - answerRate / 100));
    const recovered = Math.round(missed * 0.58 + calls * (rebookRate / 100) * 0.18);
    const addedRevenue = recovered * ticket;
    const savedHours = Math.round((calls * 1.8 + missed * 2.2) / 60);

    if (missedCalls) missedCalls.textContent = String(missed);
    if (recoveredBookings) recoveredBookings.textContent = String(recovered);
    if (revenue) revenue.textContent = `$${addedRevenue.toLocaleString("en-US")}`;
    if (hours) hours.textContent = `${savedHours} hrs`;

    if (reviewBar) reviewBar.style.width = `${Math.min(92, 26 + rebookRate)}%`;
    if (recoveryBar) recoveryBar.style.width = `${Math.min(95, 18 + Math.round(answerRate * 0.72))}%`;
    if (retentionBar) retentionBar.style.width = `${Math.min(90, 24 + Math.round((rebookRate + answerRate) / 2))}%`;
  };

  for (const input of inputs) {
    input.addEventListener("input", update);
    input.addEventListener("change", update);
  }

  update();
}

const demoForm = document.querySelector("[data-demo-form]");
if (demoForm) {
  const steps = [...demoForm.querySelectorAll("[data-step]")];
  const bars = [...document.querySelectorAll("[data-step-bar] span")];
  const nextButton = demoForm.querySelector("[data-next-step]");
  const prevButton = demoForm.querySelector("[data-prev-step]");
  const submitButton = demoForm.querySelector("[data-submit-step]");
  const statusNode = demoForm.querySelector("[data-form-status]");
  let current = 0;

  const validateStep = (index) => {
    const visibleFields = steps[index].querySelectorAll("input, select, textarea");
    for (const field of visibleFields) {
      if (!field.checkValidity()) {
        field.reportValidity();
        return false;
      }
    }
    return true;
  };

  const renderSteps = () => {
    steps.forEach((step, index) => {
      step.classList.toggle("is-visible", index === current);
    });
    bars.forEach((bar, index) => {
      bar.classList.toggle("is-current", index <= current);
    });
    prevButton.hidden = current === 0;
    nextButton.hidden = current === steps.length - 1;
    submitButton.hidden = current !== steps.length - 1;
  };

  nextButton?.addEventListener("click", () => {
    if (!validateStep(current)) return;
    current = Math.min(current + 1, steps.length - 1);
    renderSteps();
  });

  prevButton?.addEventListener("click", () => {
    current = Math.max(current - 1, 0);
    renderSteps();
  });

  demoForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateStep(current)) return;

    const formData = new FormData(demoForm);
    const name = formData.get("ownerName")?.toString().trim() || "there";
    const salon = formData.get("salonName")?.toString().trim() || "your salon";
    sessionStorage.setItem("aigroom-demo-name", name);
    sessionStorage.setItem("aigroom-demo-salon", salon);
    if (statusNode) {
      statusNode.textContent = "Demo request captured. Redirecting to your confirmation page...";
    }
    window.location.href = "/thank-you/";
  });

  renderSteps();
}

const successName = document.querySelector("[data-success-name]");
const successSalon = document.querySelector("[data-success-salon]");
if (successName) {
  successName.textContent = sessionStorage.getItem("aigroom-demo-name") || "friend";
}
if (successSalon) {
  successSalon.textContent = sessionStorage.getItem("aigroom-demo-salon") || "your salon";
}
