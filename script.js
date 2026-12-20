"use strict";

const MONTHS_PER_YEAR = 12;
const PERSONAL_ALLOWANCE_MONTHLY = 15_500_000;
const DEPENDENT_ALLOWANCE_MONTHLY = 6_200_000;
const EXPENSE_DEDUCTION_CAP_ANNUAL = 47_000_000;
const SOCIAL_INSURANCE_BASE_CAP_BEFORE_JULY_2026 = 46_800_000;
const SOCIAL_INSURANCE_BASE_CAP_MONTHLY = 50_600_000;
const MONTHS_BEFORE_JULY_2026 = 6;
const INSURANCE_RATES = {
  social: 0.08,
  health: 0.015,
  unemployment: 0.01,
};

const ANNUAL_TAX_BRACKETS = [
  { ceiling: 120_000_000, rate: 0.05 },
  { ceiling: 360_000_000, rate: 0.10 },
  { ceiling: 720_000_000, rate: 0.20 },
  { ceiling: 1_200_000_000, rate: 0.30 },
  { ceiling: Number.POSITIVE_INFINITY, rate: 0.35 },
];

function progressiveIncomeTax(taxableIncome) {
  let tax = 0;
  let previousCeiling = 0;

  for (const bracket of ANNUAL_TAX_BRACKETS) {
    const taxableInBracket = Math.max(
      0,
      Math.min(taxableIncome, bracket.ceiling) - previousCeiling,
    );
    tax += taxableInBracket * bracket.rate;
    previousCeiling = bracket.ceiling;

    if (taxableIncome <= bracket.ceiling) {
      break;
    }
  }

  return Math.round(tax);
}

function calculateSalary({
  grossMonthly,
  insuranceBaseMonthly,
  dependents,
  educationExpensesAnnual,
  medicalExpensesAnnual,
  otherIncomeAnnual,
}) {
  const cappedSocialInsuranceBaseMonthly = Math.min(
    insuranceBaseMonthly,
    SOCIAL_INSURANCE_BASE_CAP_MONTHLY,
  );
  const socialInsuranceMonthly = Math.round(
    cappedSocialInsuranceBaseMonthly * INSURANCE_RATES.social,
  );
  const socialInsuranceBeforeChangeMonthly = Math.round(
    Math.min(
      insuranceBaseMonthly,
      SOCIAL_INSURANCE_BASE_CAP_BEFORE_JULY_2026,
    ) * INSURANCE_RATES.social,
  );
  const healthInsuranceMonthly = Math.round(
    insuranceBaseMonthly * INSURANCE_RATES.health,
  );
  const unemploymentInsuranceMonthly = Math.round(
    insuranceBaseMonthly * INSURANCE_RATES.unemployment,
  );
  const annualSocialInsurance =
    socialInsuranceBeforeChangeMonthly * MONTHS_BEFORE_JULY_2026 +
    socialInsuranceMonthly * (MONTHS_PER_YEAR - MONTHS_BEFORE_JULY_2026);
  const annualInsurance =
    annualSocialInsurance +
    (healthInsuranceMonthly + unemploymentInsuranceMonthly) *
      MONTHS_PER_YEAR;
  const annualInsuranceAtCurrentRates =
    (socialInsuranceMonthly +
      healthInsuranceMonthly +
      unemploymentInsuranceMonthly) *
    MONTHS_PER_YEAR;
  const annualGross = grossMonthly * MONTHS_PER_YEAR;
  const annualPersonalAllowance =
    PERSONAL_ALLOWANCE_MONTHLY * MONTHS_PER_YEAR;
  const annualDependentAllowance =
    dependents * DEPENDENT_ALLOWANCE_MONTHLY * MONTHS_PER_YEAR;
  const annualFamilyAllowance =
    annualPersonalAllowance + annualDependentAllowance;
  const eligibleExpensesAnnual = Math.min(
    educationExpensesAnnual + medicalExpensesAnnual,
    EXPENSE_DEDUCTION_CAP_ANNUAL,
  );
  const monthlyTaxableIncomeAnnual = Math.max(
    0,
    annualGross +
      otherIncomeAnnual -
      annualInsuranceAtCurrentRates -
      annualPersonalAllowance -
      annualDependentAllowance -
      eligibleExpensesAnnual,
  );
  const taxableIncomeAnnual = Math.max(
    0,
    annualGross +
      otherIncomeAnnual -
      annualInsurance -
      annualPersonalAllowance -
      annualDependentAllowance -
      eligibleExpensesAnnual,
  );
  const monthlyIncomeTaxAnnual = progressiveIncomeTax(
    monthlyTaxableIncomeAnnual,
  );
  const incomeTaxAnnual = progressiveIncomeTax(taxableIncomeAnnual);

  return {
    annual: {
      gross: annualGross,
      otherIncome: otherIncomeAnnual,
      socialInsurance: annualSocialInsurance,
      healthInsurance: healthInsuranceMonthly * MONTHS_PER_YEAR,
      unemploymentInsurance: unemploymentInsuranceMonthly * MONTHS_PER_YEAR,
      incomeTax: incomeTaxAnnual,
      deductions: annualInsurance + incomeTaxAnnual,
      net:
        annualGross +
        otherIncomeAnnual -
        annualInsurance -
        incomeTaxAnnual,
      familyAllowance: annualFamilyAllowance,
      eligibleExpenses: eligibleExpensesAnnual,
      taxableIncome: taxableIncomeAnnual,
      averageMonthlyNet:
        (annualGross + otherIncomeAnnual - annualInsurance - incomeTaxAnnual) /
        MONTHS_PER_YEAR,
    },
    monthly: {
      gross: grossMonthly,
      otherIncome: Math.round(otherIncomeAnnual / MONTHS_PER_YEAR),
      socialInsurance: socialInsuranceMonthly,
      healthInsurance: healthInsuranceMonthly,
      unemploymentInsurance: unemploymentInsuranceMonthly,
      incomeTax: Math.round(monthlyIncomeTaxAnnual / MONTHS_PER_YEAR),
      deductions:
        socialInsuranceMonthly +
        healthInsuranceMonthly +
        unemploymentInsuranceMonthly +
        Math.round(monthlyIncomeTaxAnnual / MONTHS_PER_YEAR),
      net:
        grossMonthly +
        Math.round(otherIncomeAnnual / MONTHS_PER_YEAR) -
        socialInsuranceMonthly -
        healthInsuranceMonthly -
        unemploymentInsuranceMonthly -
        Math.round(monthlyIncomeTaxAnnual / MONTHS_PER_YEAR),
      familyAllowance: Math.round(annualFamilyAllowance / MONTHS_PER_YEAR),
      eligibleExpenses: Math.round(eligibleExpensesAnnual / MONTHS_PER_YEAR),
      taxableIncome: Math.round(monthlyTaxableIncomeAnnual / MONTHS_PER_YEAR),
    },
    cappedSocialInsuranceBaseMonthly,
    eligibleExpensesAnnual,
  };
}

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 0,
});

function formatCurrency(amount) {
  return `${currencyFormatter.format(amount)} đ`;
}

function readNonNegativeNumber(id) {
  const value = Number(document.getElementById(id).value);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

function readAmount(id) {
  const digits = document.getElementById(id).value.replace(/\D/g, "");
  const amount = Number(digits);
  return Number.isFinite(amount) ? amount : 0;
}

function formatThousandsInput(input) {
  const cursor = input.selectionStart ?? input.value.length;
  const digitsBeforeCursor = input.value.slice(0, cursor).replace(/\D/g, "").length;
  const digits = input.value.replace(/\D/g, "");
  input.value = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  let newCursor = 0;
  let digitsPassed = 0;
  while (newCursor < input.value.length && digitsPassed < digitsBeforeCursor) {
    if (/\d/.test(input.value[newCursor])) {
      digitsPassed += 1;
    }
    newCursor += 1;
  }
  input.setSelectionRange(newCursor, newCursor);
}

const inputIds = ["dependents"];
const amountInputIds = [
  "gross",
  "insurance-base",
  "education",
  "medical",
  "other-income",
];
let activePeriod = "monthly";

function renderResults() {
  const dependents = Math.floor(readNonNegativeNumber("dependents"));
  const results = calculateSalary({
    grossMonthly: readAmount("gross"),
    insuranceBaseMonthly: readAmount("insurance-base"),
    dependents,
    educationExpensesAnnual: readAmount("education"),
    medicalExpensesAnnual: readAmount("medical"),
    otherIncomeAnnual: readAmount("other-income"),
  });
  const periodResults = results[activePeriod];
  const isAnnual = activePeriod === "annual";
  document.getElementById("other-income-result-label").textContent = isAnnual
    ? "Thu nhập khác"
    : "Thu nhập khác (bình quân)";

  document.getElementById("net-label").textContent = isAnnual
    ? "Thực nhận cả năm"
    : "Thực nhận mỗi tháng";
  document.getElementById("net-total").textContent = formatCurrency(
    periodResults.net,
  );
  document.getElementById("net-caption").textContent = isAnnual
    ? `Bình quân ${formatCurrency(results.annual.averageMonthlyNet)} mỗi tháng`
    : readAmount("other-income") > 0
      ? "Đã tính thu nhập khác bình quân trong năm"
      : "Ước tính theo trần BHXH hiện hành";
  document.getElementById("period-label").textContent = isAnnual
    ? "Mỗi năm"
    : "Mỗi tháng";
  document.getElementById("family-allowance-result").textContent =
    formatCurrency(periodResults.familyAllowance);
  document.getElementById("eligible-expenses-result").textContent =
    formatCurrency(periodResults.eligibleExpenses);
  document.getElementById("taxable-income-result").textContent =
    formatCurrency(periodResults.taxableIncome);

  const resultRows = {
    "gross-result": periodResults.gross,
    "other-income-result": periodResults.otherIncome,
    "social-insurance-result": periodResults.socialInsurance,
    "health-insurance-result": periodResults.healthInsurance,
    "unemployment-insurance-result": periodResults.unemploymentInsurance,
    "income-tax-result": periodResults.incomeTax,
    "deductions-result": periodResults.deductions,
  };

  for (const [id, amount] of Object.entries(resultRows)) {
    document.getElementById(id).textContent = formatCurrency(amount);
  }

  document.getElementById("calculation-note").textContent = isAnnual
    ? `Thu nhập khác được cộng vào thu nhập chịu thuế; không tính vào căn cứ đóng bảo hiểm. Chi phí giáo dục, y tế được tính tối đa ${formatCurrency(results.eligibleExpensesAnnual)} trong năm.`
    : "Thuế được ước tính trên thu nhập cả năm và phân bổ theo tháng; thu nhập khác được tính bình quân. BHXH dùng trần hiện hành.";
}

for (const id of inputIds) {
  document.getElementById(id).addEventListener("input", renderResults);
}

for (const id of amountInputIds) {
  const input = document.getElementById(id);
  formatThousandsInput(input);
  input.addEventListener("input", () => {
    formatThousandsInput(input);
    renderResults();
  });
}

for (const button of document.querySelectorAll(".period-button")) {
  button.addEventListener("click", () => {
    activePeriod = button.dataset.period;

    for (const periodButton of document.querySelectorAll(".period-button")) {
      const isActive = periodButton === button;
      periodButton.classList.toggle("is-active", isActive);
      periodButton.setAttribute("aria-pressed", String(isActive));
    }

    renderResults();
  });
}

renderResults();
