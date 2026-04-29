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

const leadForms = document.querySelectorAll("[data-lead-form]");
for (const form of leadForms) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = form.querySelector("[type='submit']");
    const status = form.querySelector("[data-form-status]");
    const originalLabel = submitButton?.textContent || "";

    if (!form.reportValidity()) return;

    const payload = Object.fromEntries(new FormData(form).entries());
    payload.page_url = window.location.href;
    payload.page_title = document.title;
    payload.submitted_at = new Date().toISOString();

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
    }
    if (status) {
      status.textContent = "Sending your request...";
    }

    try {
      const response = await fetch("https://n8n.clawhlp.com/webhook/aigroom-lead-inbound-v1", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      if (status) {
        status.textContent = "Request sent. We will follow up shortly.";
      }

      sessionStorage.setItem("aigroom-demo-name", payload.name || payload.owner_name || "friend");
      sessionStorage.setItem("aigroom-demo-salon", payload.salon_name || payload.company || "your salon");

      const successHref = form.getAttribute("data-success-href");
      if (successHref) {
        window.location.href = successHref;
        return;
      }

      form.reset();
    } catch (error) {
      if (status) {
        status.textContent = "Sending failed. Please email ctmakc@gmail.com directly for now.";
      }
      console.error(error);
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
      }
    }
  });
}

const navigateToRoute = (element, event) => {
  const href = element.getAttribute("data-route");
  if (!href) return;
  event.preventDefault();
  window.location.href = href;
};

for (const element of document.querySelectorAll("[data-route]")) {
  element.addEventListener("click", (event) => {
    navigateToRoute(element, event);
  });

  element.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      navigateToRoute(element, event);
    }
  });
}

for (const group of document.querySelectorAll("[data-choice-group]")) {
  const input = group.querySelector("[data-choice-input]");
  const buttons = [...group.querySelectorAll("[data-choice-value]")];

  const render = (value) => {
    for (const button of buttons) {
      const active = button.getAttribute("data-choice-value") === value;
      button.classList.toggle("bg-primary-container", active);
      button.classList.toggle("text-on-primary-container", active);
      button.classList.toggle("border-primary", active);
      button.classList.toggle("bg-surface-container-high", !active);
      button.classList.toggle("text-on-surface-variant", !active);
      button.classList.toggle("border-transparent", !active);
    }
    if (input) input.value = value;
  };

  for (const button of buttons) {
    button.addEventListener("click", () => {
      render(button.getAttribute("data-choice-value") || "");
    });
  }

  const initial =
    input?.value ||
    buttons.find((button) => button.classList.contains("border-primary"))?.getAttribute("data-choice-value") ||
    buttons[0]?.getAttribute("data-choice-value") ||
    "";

  render(initial);
}

for (const group of document.querySelectorAll("[data-filter-group]")) {
  const buttons = [...group.querySelectorAll("[data-filter-value]")];
  const items = [...document.querySelectorAll("[data-filter-item]")];

  const render = (value) => {
    for (const button of buttons) {
      const active = button.getAttribute("data-filter-value") === value;
      button.classList.toggle("bg-primary", active);
      button.classList.toggle("text-white", active);
      button.classList.toggle("shadow-lg", active);
      button.classList.toggle("shadow-primary/30", active);
      button.classList.toggle("bg-surface-container-highest", !active);
      button.classList.toggle("text-on-surface-variant", !active);
    }

    for (const item of items) {
      const categories = (item.getAttribute("data-filter-item") || "").split(/\s+/).filter(Boolean);
      const show = value === "all" || categories.includes(value);
      item.style.display = show ? "" : "none";
    }
  };

  for (const button of buttons) {
    button.addEventListener("click", () => {
      render(button.getAttribute("data-filter-value") || "all");
    });
  }

  render("all");
}
