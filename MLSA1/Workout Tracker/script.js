// Create an array to store workout data

// Load saved workouts from localStorage when page loads

// Add event listener to form submit

// Prevent default form submission behavior

// Get values from input fields (exercise, sets, reps)

// Create a workout object with date

// Push workout object into array

// Save updated array to localStorage

// Clear input fields after submission

// Create function to display workouts on screen

// Loop through workout array and create list items

// Append list items to workout list

// Create function to calculate weekly summary

// Count total workouts and display result

// Create function to find personal best (max reps)

// Loop through workouts and track highest reps

// Display best exercise and reps

// Add rest day reminder using setInterval

// Check last workout date and compare with today

// Show alert if no workout for 2+ days

// Initialize workout array
let workouts = [];
let goals = { workouts: 0, reps: 0 };
let chartInstance = null;

// Load saved data
window.onload = function () {
    const savedWorkouts = localStorage.getItem("workouts");
    const savedGoals = localStorage.getItem("goals");

    if (savedWorkouts) {
        workouts = JSON.parse(savedWorkouts);
    }
    if (savedGoals) {
        goals = JSON.parse(savedGoals);
    }

    displayWorkouts();
    updateSummary();
    updateBest();
    updateChart();
    populateFilter();
    updateGoalsDisplay();

    // Dark mode toggle
    document.getElementById("darkModeToggle").addEventListener("click", toggleDarkMode);
    document.getElementById("exerciseFilter").addEventListener("change", displayWorkouts);
    document.getElementById("setGoals").addEventListener("click", setGoals);
};

// Add event listener to form submit
document.getElementById("workoutForm").addEventListener("submit", function (e) {

    // Prevent default form submission behavior
    e.preventDefault();

    // Get values from input fields (exercise, sets, reps, weight)
    const exercise = document.getElementById("exercise").value;
    const sets = parseInt(document.getElementById("sets").value);
    const reps = parseInt(document.getElementById("reps").value);
    const weight = parseFloat(document.getElementById("weight").value) || 0;

    // Create a workout object with date
    const workout = {
        exercise: exercise,
        sets: sets,
        reps: reps,
        weight: weight,
        date: new Date().toISOString().split('T')[0] // YYYY-MM-DD format
    };

    // Push workout object into array
    workouts.push(workout);

    // Save updated array to localStorage
    localStorage.setItem("workouts", JSON.stringify(workouts));

    // Clear input fields after submission
    document.getElementById("workoutForm").reset();

    // Update UI
    displayWorkouts();
    updateSummary();
    updateBest();
    updateChart();
    populateFilter();
});

// Create function to display workouts on screen
function displayWorkouts() {
    const list = document.getElementById("workoutList");
    list.innerHTML = "";

    const filter = document.getElementById("exerciseFilter").value;
    const filteredWorkouts = filter ? workouts.filter(w => w.exercise === filter) : workouts;

    // Loop through workout array and create list items
    filteredWorkouts.forEach((w, index) => {
        const li = document.createElement("li");
        li.innerHTML = `
            <span>${w.exercise} - ${w.sets} sets x ${w.reps} reps${w.weight ? ` @ ${w.weight}kg` : ''} (${w.date})</span>
            <button class="delete-btn" data-index="${workouts.indexOf(w)}"><i class="fas fa-trash"></i></button>
        `;
        list.appendChild(li);
    });

    // Add event listeners to delete buttons
    document.querySelectorAll(".delete-btn").forEach(btn => {
        btn.addEventListener("click", deleteWorkout);
    });
}

function deleteWorkout(e) {
    const index = e.target.closest("button").dataset.index;
    workouts.splice(index, 1);
    localStorage.setItem("workouts", JSON.stringify(workouts));
    displayWorkouts();
    updateSummary();
    updateBest();
    updateChart();
    populateFilter();
}

// Create function to calculate weekly summary
function updateSummary() {
    const totalWorkoutsEl = document.getElementById("totalWorkouts");
    const weeklyProgressEl = document.getElementById("weeklyProgress");

    // Count total workouts
    totalWorkoutsEl.textContent = `Total Workouts: ${workouts.length}`;

    // Calculate weekly workouts (last 7 days)
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const weeklyWorkouts = workouts.filter(w => new Date(w.date) >= weekAgo).length;
    weeklyProgressEl.textContent = `Weekly Progress: ${weeklyWorkouts} / ${goals.workouts}`;
}

// Create function to find personal best (max reps and weight per exercise)
function updateBest() {
    const bestEl = document.getElementById("personalBests");
    bestEl.innerHTML = "";

    const bests = {};
    workouts.forEach(w => {
        if (!bests[w.exercise]) {
            bests[w.exercise] = { reps: 0, weight: 0 };
        }
        if (w.reps > bests[w.exercise].reps) {
            bests[w.exercise].reps = w.reps;
        }
        if (w.weight > bests[w.exercise].weight) {
            bests[w.exercise].weight = w.weight;
        }
    });

    for (const exercise in bests) {
        const div = document.createElement("div");
        div.innerHTML = `<strong>${exercise}:</strong> ${bests[exercise].reps} reps${bests[exercise].weight ? `, ${bests[exercise].weight}kg` : ''}`;
        bestEl.appendChild(div);
    }

    if (Object.keys(bests).length === 0) {
        bestEl.textContent = "No data yet";
    }
}

function populateFilter() {
    const filterEl = document.getElementById("exerciseFilter");
    const exercises = [...new Set(workouts.map(w => w.exercise))];
    filterEl.innerHTML = '<option value="">All</option>';
    exercises.forEach(ex => {
        const option = document.createElement("option");
        option.value = ex;
        option.textContent = ex;
        filterEl.appendChild(option);
    });
}

function setGoals() {
    const goalWorkouts = parseInt(document.getElementById("goalWorkouts").value) || 0;
    const goalReps = parseInt(document.getElementById("goalReps").value) || 0;
    goals = { workouts: goalWorkouts, reps: goalReps };
    localStorage.setItem("goals", JSON.stringify(goals));
    updateSummary();
    updateGoalsDisplay();
}

function updateGoalsDisplay() {
    document.getElementById("goalWorkouts").value = goals.workouts;
    document.getElementById("goalReps").value = goals.reps;
}

function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");
    const icon = document.querySelector("#darkModeToggle i");
    if (document.body.classList.contains("dark-mode")) {
        icon.className = "fas fa-sun";
    } else {
        icon.className = "fas fa-moon";
    }
}

function updateChart() {
    const ctx = document.getElementById("progressChart").getContext("2d");
    
    // Destroy previous chart if it exists
    if (chartInstance) {
        chartInstance.destroy();
    }
    
    const dates = [...new Set(workouts.map(w => w.date))].sort();
    const data = dates.map(date => workouts.filter(w => w.date === date).length);

    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [{
                label: 'Workouts per Day',
                data: data,
                borderColor: '#28a745',
                backgroundColor: 'rgba(40, 167, 69, 0.2)',
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// Add rest day reminder using setInterval
setInterval(() => {

    if (workouts.length > 0) {
        // Check last workout date and compare with today
        const lastDate = new Date(workouts[workouts.length - 1].date);
        const today = new Date();

        const diffDays = (today - lastDate) / (1000 * 60 * 60 * 24);

        // Show alert if no workout for 2+ days
        if (diffDays >= 2) {
            alert("Reminder: You haven’t worked out for 2 days!");
        }
    }

}, 10000); // runs every 10 seconds (for demo)