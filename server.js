
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const dbConfig = {
    host: "localhost",
    user: "root",
    password: "12345678",
    database: "autoservice",
    allowPublicKeyRetrieval: true,
};

async function startServer() {
    try {
        const db = await mysql.createConnection(dbConfig);

        console.log("Подключение к MySQL успешно!");

        // Проверка работы сервера
        app.get("/test", (req, res) => {
            res.send("Сервер работает правильно!");
        });

        // Получение заявок
        app.get("/api/appointments", async (req, res) => {
            try {
                const [appointments] = await db.execute(`
                    SELECT
                        appointments.id,
                        appointments.client_name,
                        appointments.phone,
                        appointments.car,
                        services.name AS service_name,
                        appointments.appointment_date,
                        appointments.appointment_time,
                        appointments.comment
                    FROM appointments
                    JOIN services
                        ON appointments.service_id = services.id
                    ORDER BY appointments.created_at DESC
                `);

                res.json(appointments);
            } catch (error) {
                console.error(error);
                res.status(500).json({
                    message: "Ошибка получения заявок"
                });
            }
        });

        // Удаление заявки
        app.delete("/api/appointments/:id", async (req, res) => {
            try {
                const id = req.params.id;

                const [result] = await db.execute(
                    "DELETE FROM appointments WHERE id = ?",
                    [id]
                );

                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        message: "Заявка не найдена"
                    });
                }

                res.json({
                    message: "Заявка успешно удалена!"
                });
            } catch (error) {
                console.error(error);
                res.status(500).json({
                    message: "Ошибка удаления заявки"
                });
            }
        });

        // Сохранение новой заявки
        app.post("/api/appointments", async (req, res) => {
            try {
                const {
                    name, phone, car,
                    service, date, time, comment
                } = req.body;

                const [services] = await db.execute(
                    "SELECT id FROM services WHERE name = ?",
                    [service]
                );

                if (!services.length) {
                    return res.status(400).json({
                        message: "Услуга не найдена"
                    });
                }
// Проверка свободного времени
const [existingAppointments] = await db.execute(
    `SELECT id FROM appointments
     WHERE appointment_date = ?
     AND appointment_time = ?`,
    [date, time]
);

if (existingAppointments.length > 0) {
    return res.status(409).json({
        message: "Это время уже занято! Выберите другое время."
    });
}
                await db.execute(
                    `INSERT INTO appointments
                    (client_name, phone, car, service_id,
                    appointment_date, appointment_time, comment)
                    VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [
                        name, phone, car,
                        services[0].id,
                        date, time, comment || null
                    ]
                );

                res.json({
                    message: "Заявка успешно записана!"
                });
            } catch (error) {
                console.error(error);
                res.status(500).json({
                    message: "Ошибка сохранения заявки"
                });
            }
        });

        app.listen(3001, () => {
            console.log("Сервер запущен: http://localhost:3001");
        });

    } catch (error) {
        console.error("Ошибка подключения к MySQL:", error.message);
    }
}

startServer();
