/* Site script: kept small and readable.
   1. Footer year: fills in the current year wherever data-year is used. */
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});
