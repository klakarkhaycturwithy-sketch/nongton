import { copyTextSafely } from "./command-builder.js";

export function bindStatesDemo(rootElement, getText) {
  const tokenFeedback = rootElement.querySelector("#token-copy-feedback");
  const loadingBtn = rootElement.querySelector("#demo-loading-btn");
  const loadingFeedback = rootElement.querySelector("#demo-loading-feedback");
  const errorToggleBtn = rootElement.querySelector("#demo-error-btn");
  const errorBox = rootElement.querySelector("#demo-error-box");

  for (const swatchBtn of rootElement.querySelectorAll("[data-token-var]")) {
    swatchBtn.addEventListener("click", async () => {
      const tokenVar = swatchBtn.getAttribute("data-token-var");
      const copyOutcome = await copyTextSafely(`var(${tokenVar})`);
      if (!tokenFeedback) {
        return;
      }
      tokenFeedback.classList.remove("hidden");
      if (copyOutcome.copied) {
        tokenFeedback.className = "alert-box alert-success";
        tokenFeedback.textContent = `${getText("tokens.copiedTokenPrefix")}var(${tokenVar})`;
      } else {
        tokenFeedback.className = "alert-box alert-error";
        tokenFeedback.textContent = `var(${tokenVar})`;
      }
    });
  }

  if (loadingBtn && loadingFeedback) {
    loadingBtn.addEventListener("click", () => {
      loadingBtn.disabled = true;
      loadingBtn.setAttribute("aria-busy", "true");
      loadingBtn.textContent = getText("tokens.stateLoadingBusy");
      loadingFeedback.classList.add("hidden");

      window.setTimeout(() => {
        loadingBtn.disabled = false;
        loadingBtn.removeAttribute("aria-busy");
        loadingBtn.textContent = getText("tokens.stateLoadingIdle");
        loadingFeedback.className = "alert-box alert-success";
        loadingFeedback.textContent = getText("tokens.stateLoadingDone");
      }, 900);
    });
  }

  if (errorToggleBtn && errorBox) {
    errorToggleBtn.addEventListener("click", () => {
      const isCurrentlyHidden = errorBox.classList.contains("hidden");
      errorBox.classList.toggle("hidden", !isCurrentlyHidden);
      errorToggleBtn.textContent = isCurrentlyHidden
        ? getText("tokens.stateErrorDismiss")
        : getText("tokens.stateErrorTrigger");
    });
  }
}
