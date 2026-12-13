const table = document.querySelector("#appointmentsTable");

async function loadAppointments() {
    try {
        const response = await fetch("/api/appointments");
        const appointments = await response.json();

        table.innerHTML = "";

        if (appointments.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="8">Заявок пока нет</td>
                </tr>
            `;
            return;
        }

        appointments.forEach(appointment => {
            const row = document.createElement("tr");

            row.innerHTML = `
    <td>${appointment.id}</td>
    <td>${appointment.client_name}</td>
    <td>${appointment.phone}</td>
    <td>${appointment.car}</td>
    <td>${appointment.service_name}</td>
    <td>${new Date(appointment.appointment_date).toLocaleDateString("ru-RU")}</td>
    <td>${appointment.appointment_time}</td>
    <td>${appointment.comment || "—"}</td>
    <td>
        <button class="delete-btn" data-id="${appointment.id}">
            Удалить
        </button>
    </td>
`;

            table.appendChild(row);
        });

    } catch (error) {
        console.error("Ошибка загрузки заявок:", error);
        table.innerHTML = `
            <tr>
                <td colspan="8">Не удалось загрузить заявки</td>
            </tr>
        `;
    }
}

table.addEventListener("click", async function(event) {
    if (event.target.classList.contains("delete-btn")) {
        const id = event.target.dataset.id;

        const confirmDelete = confirm("Вы действительно хотите удалить эту заявку?");

        if (!confirmDelete) {
            return;
        }

        try {
            const response = await fetch(`/api/appointments/${id}`, {
                method: "DELETE"
            });

            const result = await response.json();

            alert(result.message);

            if (response.ok) {
                loadAppointments();
            }

        } catch (error) {
            console.error("Ошибка удаления:", error);
            alert("Не удалось удалить заявку!");
        }
    }
});

loadAppointments();
