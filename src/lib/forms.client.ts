// Validazione + submit AJAX Formspree con stato accessibile. Riusato da ContactForm/CourseForm.
export function attachFormspree(form: HTMLFormElement) {
  if (form.dataset.bound === "1") return;
  form.dataset.bound = "1";
  const status = form.querySelector<HTMLElement>('[role="status"]');
  const setStatus = (msg: string, tone: "info" | "error" | "ok" = "info") => {
    if (!status) return;
    status.textContent = msg;
    status.classList.remove("text-muted", "text-red-600", "text-ink", "font-medium");
    if (tone === "error") status.classList.add("text-red-600");
    else if (tone === "ok") status.classList.add("text-ink", "font-medium");
    else status.classList.add("text-muted");
  };

  form.addEventListener("submit", async (e) => {
    // validazione nativa
    if (!form.checkValidity()) {
      e.preventDefault();
      const firstInvalid = form.querySelector<HTMLElement>(":invalid");
      firstInvalid?.focus();
      setStatus("Controlla i campi obbligatori.", "error");
      return;
    }
    const action = form.getAttribute("action") || "";
    // endpoint non configurato → lascia il submit classico del browser
    if (action.includes("REPLACE_")) return;

    e.preventDefault();
    const btn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    const label = btn?.textContent;
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Invio…";
    }
    setStatus("Invio in corso…");
    try {
      const res = await fetch(action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        form.reset();
        setStatus("Grazie! Abbiamo ricevuto il tuo messaggio, ti ricontattiamo presto. 💌", "ok");
      } else {
        setStatus("Invio non riuscito. Riprova o scrivici su WhatsApp.", "error");
      }
    } catch {
      setStatus("Problema di rete. Riprova o scrivici su WhatsApp.", "error");
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = label || "Invia";
      }
    }
  });
}
