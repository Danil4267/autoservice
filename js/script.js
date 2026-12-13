
const form = document.querySelector("#bookingForm");
const notification = document.querySelector("#notification");

// Отправка заявки
if (form) {
    form.addEventListener("submit", async function(event) {
        event.preventDefault();

        const appointment = {
            name: document.querySelector("#name").value,
            phone: document.querySelector("#phone").value,
            car: document.querySelector("#car").value,
            service: document.querySelector("#service").value,
            date: document.querySelector("#date").value,
            time: document.querySelector("#time").value,
            comment: document.querySelector("#comment").value
        };

        try {
            const response = await fetch("/api/appointments", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(appointment)
            });

            const result = await response.json();

            if (notification) {
                notification.textContent = result.message || "Заявка обработана.";
                notification.className = response.ok
                    ? "notification success"
                    : "notification error";
            }

            if (response.ok) {
                form.reset();
            }

        } catch (error) {
            console.error("Ошибка:", error);

            if (notification) {
                notification.textContent = "Не удалось отправить заявку. Проверьте соединение с сервером.";
                notification.className = "notification error";
            }
        }
    });
}

// Автоматический выбор услуги из ссылки
const urlParams = new URLSearchParams(window.location.search);
const selectedService = urlParams.get("service");
const serviceSelect = document.querySelector("#service");

if (selectedService && serviceSelect) {
    serviceSelect.value = selectedService;
}

// Запрет выбора прошедших дат
const dateInput = document.querySelector("#date");

if (dateInput) {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    dateInput.min = `${year}-${month}-${day}`;
}
