/** Open the floating Jharkhand Tourism assistant. */
export function openTourismAi(prompt?: string, autoSend = false) {
  window.dispatchEvent(
    new CustomEvent("jharkhand-ai-open", { detail: { prompt, autoSend } })
  );
}
