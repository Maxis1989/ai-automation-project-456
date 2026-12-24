// Код сайта клуба. Здесь появятся заполнение скрытых полей формы, отправка заявки в n8n
// и события для Тег Менеджера. Пока форма никуда не отправляется.

const form = document.getElementById("lead-form");

window.dataLayer = window.dataLayer || [];

form.addEventListener("submit", (event) => {
  event.preventDefault();

  window.dataLayer.push({ event: "form_submit" });
});
