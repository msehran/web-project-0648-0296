import { heroSection } from "../components/hero-section.js";

const hero = document.querySelector(".hero");

hero.innerHTML = heroSection(
  "Home / Register",
  "Create Your Account",
  "Join VELORA and get access to exclusive offers, faster checkout, and a personalized shopping experience.",
  false,
  "",
  "hero-m.png",
  "",
);

const form = document.querySelector(".register-form");
const birthDay = form.querySelector('[name="birthDay"]');
const birthMonth = form.querySelector('[name="birthMonth"]');
const birthYear = form.querySelector('[name="birthYear"]');
const password = form.querySelector('[name="password"]');
const confirmPassword = form.querySelector('[name="confirmPassword"]');

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

months.forEach((month, index) => {
  birthMonth.add(new Option(month, String(index + 1)));
});

const currentYear = new Date().getFullYear();
for (let year = currentYear; year >= currentYear - 120; year -= 1) {
  birthYear.add(new Option(String(year), String(year)));
}

function updateBirthDays() {
  const selectedDay = birthDay.value;
  const month = Number(birthMonth.value) || 1;
  const year = Number(birthYear.value) || currentYear;
  const dayCount = new Date(year, month, 0).getDate();

  birthDay.replaceChildren(new Option("DD", ""));
  for (let day = 1; day <= dayCount; day += 1) {
    const value = String(day);
    birthDay.add(new Option(value.padStart(2, "0"), value));
  }

  if (Number(selectedDay) <= dayCount) {
    birthDay.value = selectedDay;
  }
}

birthMonth.addEventListener("change", updateBirthDays);
birthYear.addEventListener("change", updateBirthDays);

form.querySelectorAll(".password-icon").forEach((icon) => {
  const input = icon.parentElement.querySelector('input[type="password"]');
  icon.setAttribute("role", "button");
  icon.setAttribute("tabindex", "0");
  icon.setAttribute("aria-label", "Show password");
  icon.setAttribute("aria-pressed", "false");
  icon.style.cursor = "pointer";

  const toggleVisibility = () => {
    const isVisible = input.type === "text";
    input.type = isVisible ? "password" : "text";
    icon.classList.toggle("bi-eye", isVisible);
    icon.classList.toggle("bi-eye-slash", !isVisible);
    icon.setAttribute(
      "aria-label",
      isVisible ? "Show password" : "Hide password",
    );
    icon.setAttribute("aria-pressed", String(!isVisible));
  };

  icon.addEventListener("click", toggleVisibility);
  icon.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleVisibility();
    }
  });
});

function validatePasswordMatch() {
  confirmPassword.setCustomValidity(
    confirmPassword.value && password.value !== confirmPassword.value
      ? "Passwords do not match."
      : "",
  );
}

password.addEventListener("input", validatePasswordMatch);
confirmPassword.addEventListener("input", validatePasswordMatch);

function validateBirthDate() {
  const dateValues = [birthDay.value, birthMonth.value, birthYear.value];
  const hasPartialDate = dateValues.some(Boolean) && !dateValues.every(Boolean);
  const invalidMessage = hasPartialDate
    ? "Choose a complete date of birth or leave it blank."
    : "";
  birthDay.setCustomValidity(invalidMessage);
  birthMonth.setCustomValidity(invalidMessage);
  birthYear.setCustomValidity(invalidMessage);
}

[birthDay, birthMonth, birthYear].forEach((select) => {
  select.addEventListener("change", validateBirthDate);
});

const registrationNotice = document.createElement("p");
registrationNotice.className = "register-footer";
registrationNotice.setAttribute("role", "status");
registrationNotice.setAttribute("aria-live", "polite");
form.querySelector(".register-submit-btn").after(registrationNotice);

form.addEventListener("submit", (event) => {
  validatePasswordMatch();
  validateBirthDate();

  if (!form.reportValidity()) {
    event.preventDefault();
    return;
  }

  event.preventDefault();
  registrationNotice.textContent =
    "Registration is not connected yet. Your account has not been created.";
});
