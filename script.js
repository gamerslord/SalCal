"use strict";

const MONTHS_PER_YEAR = 12;
const PERSONAL_ALLOWANCE_MONTHLY = 15_500_000;
const DEPENDENT_ALLOWANCE_MONTHLY = 6_200_000;
const EXPENSE_DEDUCTION_CAP_ANNUAL = 47_000_000;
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
}) {
  const socialInsuranceMonthly = Math.round(
    insuranceBaseMonthly * INSURANCE_RATES.social,
  );
  const healthInsuranceMonthly = Math.round(
    insuranceBaseMonthly * INSURANCE_RATES.health,
  );
  const unemploymentInsuranceMonthly = Math.round(
    insuranceBaseMonthly * INSURANCE_RATES.unemployment,
  );
  const totalInsuranceMonthly =
    socialInsuranceMonthly +
    healthInsuranceMonthly +
    unemploymentInsuranceMonthly;

  const annualInsurance = totalInsuranceMonthly * MONTHS_PER_YEAR;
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
  const taxableIncomeAnnual = Math.max(
    0,
    annualGross -
      annualInsurance -
      annualPersonalAllowance -
      annualDependentAllowance -
      eligibleExpensesAnnual,
  );
  const incomeTaxAnnual = progressiveIncomeTax(taxableIncomeAnnual);

  return {
    annual: {
      gross: annualGross,
      socialInsurance: socialInsuranceMonthly * MONTHS_PER_YEAR,
      healthInsurance: healthInsuranceMonthly * MONTHS_PER_YEAR,
      unemploymentInsurance: unemploymentInsuranceMonthly * MONTHS_PER_YEAR,
      incomeTax: incomeTaxAnnual,
      deductions: annualInsurance + incomeTaxAnnual,
      net: annualGross - annualInsurance - incomeTaxAnnual,
      familyAllowance: annualFamilyAllowance,
      eligibleExpenses: eligibleExpensesAnnual,
      taxableIncome: taxableIncomeAnnual,
    },
    monthly: {
      gross: grossMonthly,
      socialInsurance: socialInsuranceMonthly,
      healthInsurance: healthInsuranceMonthly,
      unemploymentInsurance: unemploymentInsuranceMonthly,
      incomeTax: Math.round(incomeTaxAnnual / MONTHS_PER_YEAR),
      deductions: Math.round((annualInsurance + incomeTaxAnnual) / MONTHS_PER_YEAR),
      net: Math.round(
        (annualGross - annualInsurance - incomeTaxAnnual) / MONTHS_PER_YEAR,
      ),
      familyAllowance: Math.round(annualFamilyAllowance / MONTHS_PER_YEAR),
      eligibleExpenses: Math.round(eligibleExpensesAnnual / MONTHS_PER_YEAR),
      taxableIncome: Math.round(taxableIncomeAnnual / MONTHS_PER_YEAR),
    },
    eligibleExpensesAnnual,
  };
}

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 0,
});

function formatCurrency(amount) {
  return `${currencyFormatter.format(amount)} ₫`;
}

function readNonNegativeNumber(id) {
  const value = Number(document.getElementById(id).value);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

const inputIds = [
  "gross",
  "insurance-base",
  "dependents",
  "education",
  "medical",
];
let activePeriod = "monthly";

function renderResults() {
  const dependents = Math.floor(readNonNegativeNumber("dependents"));
  const results = calculateSalary({
    grossMonthly: readNonNegativeNumber("gross"),
    insuranceBaseMonthly: readNonNegativeNumber("insurance-base"),
    dependents,
    educationExpensesAnnual: readNonNegativeNumber("education"),
    medicalExpensesAnnual: readNonNegativeNumber("medical"),
  });
  const periodResults = results[activePeriod];
  const isAnnual = activePeriod === "annual";

  document.getElementById("net-label").textContent = isAnnual
    ? "Thực nhận mỗi năm"
    : "Thực nhận mỗi tháng";
  document.getElementById("net-total").textContent = formatCurrency(
    periodResults.net,
  );
  document.getElementById("net-caption").textContent = isAnnual
    ? `Bình quân ${formatCurrency(results.monthly.net)} mỗi tháng`
    : `Tương đương ${formatCurrency(results.annual.net)} mỗi năm`;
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
    ? `Chi phí giáo dục, y tế được tính tối đa ${formatCurrency(results.eligibleExpensesAnnual)} trong năm; bảo hiểm nhân viên được tính theo 12 tháng.`
    : "Thuế tháng được ước tính bằng cách phân bổ thuế cả năm đều cho 12 tháng.";
}

for (const id of inputIds) {
  document.getElementById(id).addEventListener("input", renderResults);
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
