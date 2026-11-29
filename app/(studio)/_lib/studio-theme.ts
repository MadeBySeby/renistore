export const studioThemeKey = "byseby-theme";

// Run before the page paints so a saved dark theme never flashes light.
export const studioThemeScript = `(() => {
  let saved;
  try { saved = localStorage.getItem("${studioThemeKey}"); } catch {}
  const theme = saved === "light" || saved === "dark"
    ? saved
    : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.studioTheme = theme;
  document.documentElement.style.colorScheme = theme;
})();`;
