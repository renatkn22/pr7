
const { MongoClient } = require("mongodb");

const uri = "mongodb://localhost:27017/student_db";

async function runMongoDBSetup() {
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log("1. Успешное подключение к MongoDB.");

        const db = client.db("student_db");
        console.log("2. База данных student_db выбрана.");

        await createAndInsertData(db);

        // Задание 1: Чтение
        await findAllStudents(db);
        await findFrontendStudents(db);

        // Задание 2: Обновление
        await updateSingleGroup(db);
        await updateStudentsAge(db);

        // Задание 3: Удаление
        await deleteOneStudent(db);
        await dropCoursesCollection(db);

    } catch (error) {
        console.error("Ошибка:", error.message);
    } finally {
        await client.close();
        console.log("Соединение с MongoDB закрыто.");
    }
}

// Создание коллекции и добавление данных
async function createAndInsertData(db) {
    try {
        await db.createCollection("groups");
        console.log("Коллекция groups создана.");
    } catch (error) {
        if (error.code === 48) {
            console.log("Коллекция groups уже существует.");
        } else {
            throw error;
        }
    }

    const groupsCollection = db.collection("groups");

    // Добавляем группу только при отсутствии
    await groupsCollection.updateOne(
        { name: "WEB-21" },
        {
            $setOnInsert: {
                name: "WEB-21",
                curator: "Mr. Smith",
                students_count: 28
            }
        },
        { upsert: true }
    );

    const studentsCollection = db.collection("students");

    // Добавляем студентов только один раз
    const count = await studentsCollection.countDocuments();

    if (count === 0) {
        await studentsCollection.insertMany([
            { name: "Олена", specialty: "Frontend", group: "WEB-21" },
            { name: "Микола", specialty: "Backend", group: "WEB-21" },
            { name: "Ірина", specialty: "QA", group: "QA-22" }
        ]);

        console.log("Студенты добавлены.");
    } else {
        console.log("Студенты уже существуют.");
    }
}

// Задание 1.1: Вывод всех студентов
async function findAllStudents(db) {
    const students = await db.collection("students")
        .find({})
        .toArray();

    console.log("\nВсе студенты:");
    console.log(students);
}

// Задание 1.2: Поиск Frontend студентов
async function findFrontendStudents(db) {
    const students = await db.collection("students")
        .find({ specialty: "Frontend" })
        .toArray();

    console.log("\nFrontend студенты:");
    console.log(students);
}

// Задание 2.1: Обновление группы
async function updateSingleGroup(db) {
    const result = await db.collection("groups").updateOne(
        { name: "WEB-21" },
        { $set: { curator: "Dr. Black" } }
    );

    console.log(
        "\nИзменено групп:",
        result.modifiedCount
    );
}

// Задание 2.2: Обновление возраста студентов
async function updateStudentsAge(db) {
    const result = await db.collection("students").updateMany(
        {},
        { $set: { age: 20 } }
    );

    console.log(
        "Обновлено студентов:",
        result.modifiedCount
    );
}

// Задание 3.1: Удаление Ирины
async function deleteOneStudent(db) {
    const result = await db.collection("students").deleteOne(
        { name: "Ірина" }
    );

    console.log(
        "\nУдалено студентов:",
        result.deletedCount
    );
}

// Задание 3.2: Удаление коллекции courses
async function dropCoursesCollection(db) {
    const result = await db.collection("courses").drop()
        .catch(error => {
            if (error.code === 26) {
                return false;
            }
            throw error;
        });

    console.log(
        "Коллекция courses удалена:",
        result
    );
}

// Запуск программы
runMongoDBSetup();
