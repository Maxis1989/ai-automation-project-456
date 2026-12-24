
// Настройки интеграций
const WEBHOOK_URL = "https://89-169-157-9.sslip.io/webhook/lead";
const METRIKA_ID = 115447749;

const form = document.getElementById("lead-form");
const message = document.getElementById("form-message");
const submitButton = form.querySelector('button[type="submit"]');

window.dataLayer = window.dataLayer || [];

// Получение и сохранение UTM-меток
const params = new URLSearchParams(window.location.search);
const utmFields = ["utm_source", "utm_medium", "utm_campaign"];

utmFields.forEach((field) => {
  if (params.has(field)) {
    sessionStorage.setItem(field, params.get(field));
  }

  document.getElementById(field).value =
    sessionStorage.getItem(field) || "";
});

// Получение ClientID из Яндекс Метрики
if (typeof ym === "function") {
  ym(METRIKA_ID, "getClientID", (clientID) => {
    document.getElementById("client_id").value = clientID;
  });
}

// Обработка отправки формы
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  // Событие попытки отправки формы
  window.dataLayer.push({ event: "form_submit" });

  // Сброс предыдущих ошибок
  message.textContent = "";

  form.querySelectorAll("[aria-invalid]").forEach((field) => {
    field.removeAttribute("aria-invalid");
    field.style.borderColor = "";
  });

  // Собираем данные формы
  const data = Object.fromEntries(new FormData(form));

  submitButton.disabled = true;
  message.textContent = "Отправляем заявку...";
  message.style.color = "";

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    // Заявка успешно принята
    if (response.status === 200 && result.ok === true) {
      window.dataLayer.push({ event: "lead_sent" });

      message.textContent =
        "Заявка принята! Менеджер скоро свяжется с вами.";
      message.style.color = "green";

      form.elements.name.value = "";
      form.elements.phone.value = "";
      form.elements.comment.value = "";

    // Ошибка проверки данных
    } else if (response.status === 400 &&
               Array.isArray(result.errors)) {

      const fieldNames = {
        name: "Имя",
        phone: "Телефон"
      };

      result.errors.forEach((fieldName) => {
        const field = form.elements.namedItem(fieldName);

        if (field) {
          field.setAttribute("aria-invalid", "true");
          field.style.borderColor = "red";
        }
      });

      message.textContent =
        "Проверьте поля: " +
        result.errors.map((field) =>
          fieldNames[field] || field
        ).join(", ");

      message.style.color = "red";

    } else {
      throw new Error("Неожиданный ответ сервера");
    }

  } catch (error) {
    console.error("Ошибка отправки заявки:", error);

    message.textContent =
      "Не удалось отправить заявку. Попробуйте ещё раз.";
    message.style.color = "red";

  } finally {
    submitButton.disabled = false;
  }
});
