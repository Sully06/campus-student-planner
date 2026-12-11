// show today's date
function showDate() {
    const currentDate = document.getElementById("current-date");

    if (currentDate) {
        currentDate.textContent = new Date().toLocaleDateString();
    }
}

// assignment tracker
function setupAssignments() {
    const assignmentForm = document.getElementById("assignment-form");
    const assignmentList = document.getElementById("assignment-list");
    const search = document.getElementById("search");

    if (!assignmentForm || !assignmentList || !search) {
        return;
    }

    // example homework for new users
    const defaultAssignments = [
        {
            id: 1,
            name: "Final Project MVP",
            course: "Web Development",
            due: "TBD",
            completed: false
        },
        {
            id: 2,
            name: "Research Paper",
            course: "Composition",
            due: "TBD",
            completed: false
        },
        {
            id: 3,
            name: "Final Project",
            course: "Operating Systems and Architecture",
            due: "TBD",
            completed: false
        }
    ];

    const storageKey = "campus-planner-assignments";
    let assignments = defaultAssignments;

    // load saved homework
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey));

        if (Array.isArray(saved)) {
            assignments = saved;
        }
    } catch (error) {
        console.log("Could not load saved assignments.");
    }

    // save homework in the browser
    function saveAssignments() {
        try {
            localStorage.setItem(storageKey, JSON.stringify(assignments));
        } catch (error) {
            alert("Your browser could not save the assignments.");
        }
    }

    // create a new homework card
    function createAssignment(assignment) {
        const item = document.createElement("div");
        item.className = "card p-3 mb-3 assignment-item";
        item.dataset.id = assignment.id;

        const name = document.createElement("h4");
        name.textContent = assignment.name;

        const course = document.createElement("p");
        course.textContent = "Course: " + assignment.course;

        const due = document.createElement("p");
        due.textContent = "Due: " + assignment.due;

        const label = document.createElement("label");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "complete-checkbox";
        checkbox.checked = assignment.completed;

        label.append(checkbox, " Mark as completed");
        item.append(name, course, due, label);

        item.classList.toggle("completed", assignment.completed);

        return item;
    }

    // display and search homework
    function renderAssignments() {
        assignmentList.innerHTML = "";

        const text = search.value.trim().toLowerCase();

        const filtered = assignments.filter(function (assignment) {
            return assignment.name.toLowerCase().includes(text)
                || assignment.course.toLowerCase().includes(text);
        });

        filtered.forEach(function (assignment) {
            assignmentList.appendChild(createAssignment(assignment));
        });

        if (filtered.length === 0) {
            assignmentList.textContent = "No assignments found.";
        }
    }

    // search for homework
    search.addEventListener("input", renderAssignments);

    // add new homework
    assignmentForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("assignment-name").value.trim();
        const course = document.getElementById("course-name").value.trim();
        const due = document.getElementById("due-date").value;

        if (!name || !course || !due) {
            return;
        }

        const assignment = {
            id: Date.now(),
            name: name,
            course: course,
            due: due,
            completed: false
        };

        assignments.push(assignment);

        saveAssignments();

        assignmentForm.reset();
        search.value = "";

        renderAssignments();
    });

    // mark homework as completed
    assignmentList.addEventListener("change", function (event) {
        if (event.target.classList.contains("complete-checkbox")) {
            const item = event.target.closest(".assignment-item");
            const id = Number(item.dataset.id);

            const assignment = assignments.find(function (assignment) {
                return assignment.id === id;
            });

            if (assignment) {
                assignment.completed = event.target.checked;

                item.classList.toggle("completed", assignment.completed);

                saveAssignments();
            }
        }
    });

    renderAssignments();
}

// weekly class schedule
function setupSchedule() {
    const currentWeek = document.getElementById("current-week");

    if (!currentWeek) {
        return;
    }

    let week = new Date();

    week.setDate(week.getDate() - (week.getDay() + 6) % 7);

    // display the current week
    function showWeek() {
        const friday = new Date(week);

        friday.setDate(friday.getDate() + 4);

        currentWeek.textContent = week.toLocaleDateString()
            + " - " + friday.toLocaleDateString();
    }

    // go back one week
    document.getElementById("previous-week").addEventListener("click", function () {
        week.setDate(week.getDate() - 7);
        showWeek();
    });

    // go forward one week
    document.getElementById("next-week").addEventListener("click", function () {
        week.setDate(week.getDate() + 7);
        showWeek();
    });

    showWeek();
}

// get weather for Des Moines
async function loadWeather() {
    const weatherInfo = document.getElementById("weather-info");

    if (!weatherInfo) {
        return;
    }

    weatherInfo.textContent = "Loading weather...";

    try {
        const response = await fetch("https://api.open-meteo.com/v1/forecast?latitude=41.59&longitude=-93.62&current=temperature_2m&temperature_unit=fahrenheit");

        if (!response.ok) {
            throw new Error("Weather request failed");
        }

        const data = await response.json();
        const temperature = data.current.temperature_2m;

        if (!Number.isFinite(temperature)) {
            throw new Error("Temperature unavailable");
        }

        weatherInfo.textContent = "Des Moines: " + temperature + "°F";

    } catch (error) {
        weatherInfo.textContent = "Weather unavailable. Please try again later.";
    }
}

// get upcoming holidays
async function loadHolidays() {
    const holidayInfo = document.getElementById("holiday-info");

    if (!holidayInfo) {
        return;
    }

    holidayInfo.textContent = "Loading holidays...";

    const year = new Date().getFullYear();

    try {
        const response = await fetch("https://nagerholidays.com/api/v4/Holidays/US/" + year);

        if (!response.ok) {
            throw new Error("Holiday request failed");
        }

        const data = await response.json();

        const upcoming = data.filter(function (holiday) {
            return new Date(holiday.date + "T23:59:59") >= new Date()
                && holiday.nationalHoliday
                && holiday.holidayTypes.includes("Public");
        });

        upcoming.sort(function (a, b) {
            return a.date.localeCompare(b.date);
        });

        holidayInfo.textContent = upcoming.slice(0, 3)
            .map(function (holiday) {
                return holiday.name + " - " + holiday.date;
            })
            .join(" | ") || "No more public holidays this year.";

    } catch (error) {
        holidayInfo.textContent = "Holiday information unavailable. Please try again later.";
    }
}

// start everything when the page loads
document.addEventListener("DOMContentLoaded", function () {
    showDate();
    setupAssignments();
    setupSchedule();
    loadWeather();
    loadHolidays();
});

