/* =========================================================
   SMART CAMPUS GUARDIAN
   COMPLETE SCRIPT.JS
========================================================= */


/* =========================================================
   STORAGE
========================================================= */

const USERS_KEY = "scg_users";
const CURRENT_USER_KEY = "scg_current_user";
const COMPLAINTS_KEY = "complaints";
const LOST_FOUND_KEY = "scg_lost_found";


/* =========================================================
   40 CAMPUS SERVICES
   EACH SERVICE HAS 10 PROBLEMS
========================================================= */

const campusFeatures = [

    {
        name: "Attendance",
        icon: "📋",
        problems: [
            "Attendance not updated",
            "Wrong attendance marked",
            "Attendance shortage",
            "Marked absent incorrectly",
            "Attendance percentage incorrect",
            "Medical attendance not updated",
            "Leave attendance not updated",
            "Attendance record missing",
            "Attendance portal not working",
            "Other attendance problem"
        ]
    },

    {
        name: "Hostel",
        icon: "🏠",
        problems: [
            "Room not cleaned",
            "Fan not working",
            "Light not working",
            "AC/Cooler problem",
            "Water problem",
            "Washroom problem",
            "Bed or furniture damaged",
            "Wi-Fi problem",
            "Hostel security problem",
            "Other hostel problem"
        ]
    },

    {
        name: "Mess",
        icon: "🍽️",
        problems: [
            "Food quality poor",
            "Food served late",
            "Food quantity insufficient",
            "Food is cold",
            "Menu not followed",
            "Water problem",
            "Cleanliness problem",
            "Mess staff problem",
            "Hygiene problem",
            "Other mess problem"
        ]
    },

    {
        name: "Classroom",
        icon: "🏫",
        problems: [
            "Classroom dirty",
            "Fan not working",
            "Light not working",
            "Projector not working",
            "Smart board problem",
            "Desk or chair damaged",
            "AC problem",
            "Door or window damaged",
            "Classroom too crowded",
            "Other classroom problem"
        ]
    },

    {
        name: "Library",
        icon: "📚",
        problems: [
            "Book unavailable",
            "Book misplaced",
            "Library computer problem",
            "Wi-Fi problem",
            "AC problem",
            "Light problem",
            "Seating problem",
            "Noise problem",
            "Library card problem",
            "Other library problem"
        ]
    },

    {
        name: "Wi-Fi",
        icon: "📶",
        problems: [
            "Wi-Fi not connecting",
            "Slow internet",
            "No internet in room",
            "No internet in classroom",
            "Login problem",
            "Frequent disconnection",
            "Weak signal",
            "Password problem",
            "Wi-Fi authentication error",
            "Other Wi-Fi problem"
        ]
    },

    {
        name: "Computer Lab",
        icon: "💻",
        problems: [
            "Computer not starting",
            "Keyboard problem",
            "Mouse problem",
            "Monitor problem",
            "Internet problem",
            "Software missing",
            "Printer problem",
            "AC problem",
            "Power problem",
            "Other computer lab problem"
        ]
    },

    {
        name: "Laboratory",
        icon: "🧪",
        problems: [
            "Equipment damaged",
            "Equipment missing",
            "Equipment not working",
            "Safety issue",
            "Chemical storage issue",
            "Cleanliness problem",
            "Power problem",
            "Water supply problem",
            "Lab assistant issue",
            "Other laboratory problem"
        ]
    },

    {
        name: "Electricity",
        icon: "⚡",
        problems: [
            "Power cut",
            "Voltage problem",
            "Socket not working",
            "Switch damaged",
            "Light problem",
            "Fan problem",
            "Electrical spark",
            "Generator problem",
            "Electrical safety issue",
            "Other electricity problem"
        ]
    },

    {
        name: "Water Supply",
        icon: "🚰",
        problems: [
            "No water",
            "Low water pressure",
            "Dirty water",
            "Water leakage",
            "Tap damaged",
            "Water cooler problem",
            "RO problem",
            "Hot water problem",
            "Pipeline problem",
            "Other water problem"
        ]
    },

    {
        name: "Washroom",
        icon: "🚻",
        problems: [
            "Washroom dirty",
            "Water unavailable",
            "Tap damaged",
            "Flush not working",
            "Light not working",
            "Door damaged",
            "Bad smell",
            "Drainage blocked",
            "Cleaning required",
            "Other washroom problem"
        ]
    },

    {
        name: "Transport",
        icon: "🚌",
        problems: [
            "Bus late",
            "Bus cancelled",
            "Route problem",
            "Driver problem",
            "Conductor problem",
            "Bus overcrowded",
            "Bus cleanliness problem",
            "Bus AC problem",
            "Transport pass problem",
            "Other transport problem"
        ]
    },

    {
        name: "Parking",
        icon: "🅿️",
        problems: [
            "Parking full",
            "Parking light problem",
            "Security problem",
            "Vehicle blocking",
            "Parking space issue",
            "Waterlogging",
            "Parking cleanliness",
            "Entry problem",
            "Exit problem",
            "Other parking problem"
        ]
    },

    {
        name: "Security",
        icon: "🛡️",
        problems: [
            "Security guard unavailable",
            "Unauthorized entry",
            "ID checking problem",
            "Gate problem",
            "CCTV problem",
            "Security light problem",
            "Suspicious activity",
            "Visitor management problem",
            "Security response delay",
            "Other security problem"
        ]
    },

    {
        name: "Canteen",
        icon: "🥤",
        problems: [
            "Food quality",
            "Food price problem",
            "Food unavailable",
            "Cleanliness problem",
            "Water problem",
            "Seating problem",
            "Staff behavior",
            "Payment problem",
            "Hygiene problem",
            "Other canteen problem"
        ]
    },

    {
        name: "Sports",
        icon: "⚽",
        problems: [
            "Sports equipment damaged",
            "Equipment unavailable",
            "Ground problem",
            "Court problem",
            "Lighting problem",
            "Water facility problem",
            "Changing room problem",
            "Coach issue",
            "Safety problem",
            "Other sports problem"
        ]
    },

    {
        name: "Gym",
        icon: "🏋️",
        problems: [
            "Machine not working",
            "Equipment damaged",
            "Gym too crowded",
            "Cleanliness problem",
            "AC problem",
            "Fan problem",
            "Water problem",
            "Trainer issue",
            "Safety problem",
            "Other gym problem"
        ]
    },

    {
        name: "Medical Center",
        icon: "🏥",
        problems: [
            "Doctor unavailable",
            "Medicine unavailable",
            "Nurse unavailable",
            "Long waiting time",
            "Medical equipment problem",
            "Cleanliness problem",
            "Emergency response problem",
            "First aid problem",
            "Medical record problem",
            "Other medical problem"
        ]
    },

    {
        name: "Counselling",
        icon: "🧠",
        problems: [
            "Counsellor unavailable",
            "Appointment problem",
            "Room unavailable",
            "Privacy concern",
            "Schedule problem",
            "Waiting time problem",
            "Counselling portal issue",
            "Communication problem",
            "Follow-up problem",
            "Other counselling problem"
        ]
    },

    {
        name: "Examination",
        icon: "📝",
        problems: [
            "Exam schedule issue",
            "Exam room issue",
            "Admit card problem",
            "Question paper problem",
            "Seating arrangement problem",
            "Exam portal problem",
            "Invigilator issue",
            "Result issue",
            "Revaluation issue",
            "Other examination problem"
        ]
    },

    {
        name: "Fees",
        icon: "💳",
        problems: [
            "Payment failed",
            "Payment not updated",
            "Receipt missing",
            "Wrong fee amount",
            "Refund problem",
            "Scholarship fee issue",
            "Late fee issue",
            "Payment gateway problem",
            "Fee portal problem",
            "Other fee problem"
        ]
    },

    {
        name: "Scholarship",
        icon: "🎓",
        problems: [
            "Scholarship not received",
            "Application pending",
            "Document verification issue",
            "Scholarship portal problem",
            "Wrong scholarship status",
            "Bank details issue",
            "Eligibility issue",
            "Renewal problem",
            "Communication problem",
            "Other scholarship problem"
        ]
    },

    {
        name: "Student ID Card",
        icon: "🪪",
        problems: [
            "ID card lost",
            "ID card damaged",
            "Wrong name",
            "Wrong roll number",
            "Wrong photo",
            "ID not issued",
            "ID card renewal problem",
            "Barcode problem",
            "Card printing problem",
            "Other ID card problem"
        ]
    },

    {
        name: "Internet Portal",
        icon: "🌐",
        problems: [
            "Login problem",
            "Password problem",
            "Portal not loading",
            "Data not updated",
            "Form submission problem",
            "Document upload problem",
            "Error message",
            "Slow portal",
            "Account problem",
            "Other portal problem"
        ]
    },

    {
        name: "ERP",
        icon: "🖥️",
        problems: [
            "ERP login problem",
            "Attendance not visible",
            "Marks not visible",
            "Fee information wrong",
            "Profile information wrong",
            "Course registration problem",
            "Exam information problem",
            "Password problem",
            "Portal error",
            "Other ERP problem"
        ]
    },

    {
        name: "Placement",
        icon: "💼",
        problems: [
            "Placement registration issue",
            "Company information missing",
            "Application problem",
            "Resume upload problem",
            "Interview schedule issue",
            "Eligibility issue",
            "Placement portal problem",
            "Offer letter issue",
            "Training issue",
            "Other placement problem"
        ]
    },

    {
        name: "Admin Office",
        icon: "🏢",
        problems: [
            "Document issue",
            "Certificate issue",
            "Application pending",
            "Staff unavailable",
            "Office timing problem",
            "Form problem",
            "Verification problem",
            "Record problem",
            "Communication problem",
            "Other admin problem"
        ]
    },

    {
        name: "Hostel Warden",
        icon: "👮",
        problems: [
            "Warden unavailable",
            "Complaint not handled",
            "Room allocation issue",
            "Hostel timing issue",
            "Leave permission issue",
            "Visitor permission issue",
            "Room change issue",
            "Hostel rule issue",
            "Communication problem",
            "Other warden problem"
        ]
    },

    {
        name: "Laundry",
        icon: "🧺",
        problems: [
            "Clothes not returned",
            "Clothes damaged",
            "Laundry delayed",
            "Wrong clothes returned",
            "Laundry lost",
            "Poor cleaning",
            "Laundry timing problem",
            "Payment problem",
            "Staff issue",
            "Other laundry problem"
        ]
    },

    {
        name: "Maintenance",
        icon: "🔧",
        problems: [
            "Furniture repair",
            "Door repair",
            "Window repair",
            "Fan repair",
            "AC repair",
            "Plumbing repair",
            "Electrical repair",
            "Wall repair",
            "Floor repair",
            "Other maintenance problem"
        ]
    },

    {
        name: "Cleanliness",
        icon: "🧹",
        problems: [
            "Room not cleaned",
            "Corridor dirty",
            "Dustbin overflowing",
            "Garbage not collected",
            "Ground dirty",
            "Washroom dirty",
            "Mess dirty",
            "Classroom dirty",
            "Bad smell",
            "Other cleanliness problem"
        ]
    },

    {
        name: "Garden",
        icon: "🌳",
        problems: [
            "Plants damaged",
            "Grass not maintained",
            "Garbage in garden",
            "Watering problem",
            "Lighting problem",
            "Bench damaged",
            "Pathway damaged",
            "Garden cleanliness",
            "Pest problem",
            "Other garden problem"
        ]
    },

    {
        name: "Parking Security",
        icon: "🚗",
        problems: [
            "Vehicle theft concern",
            "CCTV not working",
            "Guard unavailable",
            "Parking gate problem",
            "Unauthorized parking",
            "Vehicle damage",
            "Parking pass problem",
            "Lighting problem",
            "Entry issue",
            "Other parking security problem"
        ]
    },

    {
        name: "Electric Vehicle",
        icon: "🔋",
        problems: [
            "Charging station not working",
            "Charging slow",
            "Power problem",
            "Charging cable problem",
            "Payment problem",
            "Slot unavailable",
            "Station damaged",
            "App problem",
            "Safety issue",
            "Other EV problem"
        ]
    },

    {
        name: "CCTV",
        icon: "📹",
        problems: [
            "Camera not working",
            "Camera damaged",
            "Recording missing",
            "Blind spot",
            "Monitor problem",
            "Storage problem",
            "Night vision problem",
            "Camera angle problem",
            "Security footage request",
            "Other CCTV problem"
        ]
    },

    {
        name: "Fire Safety",
        icon: "🧯",
        problems: [
            "Fire extinguisher missing",
            "Fire extinguisher expired",
            "Fire alarm not working",
            "Emergency exit blocked",
            "Fire exit sign missing",
            "Smoke detector problem",
            "Fire drill issue",
            "Emergency light problem",
            "Safety equipment damaged",
            "Other fire safety problem"
        ]
    },

    {
        name: "Events",
        icon: "🎉",
        problems: [
            "Event registration problem",
            "Event timing issue",
            "Venue problem",
            "Sound system problem",
            "Seating problem",
            "Event pass problem",
            "Event cancellation",
            "Food arrangement problem",
            "Event communication problem",
            "Other event problem"
        ]
    },

    {
        name: "Student Clubs",
        icon: "👥",
        problems: [
            "Club registration problem",
            "Membership problem",
            "Club room issue",
            "Equipment problem",
            "Event permission issue",
            "Communication issue",
            "Budget problem",
            "Schedule problem",
            "Club portal problem",
            "Other club problem"
        ]
    },

    {
        name: "Communication",
        icon: "📢",
        problems: [
            "Notice not received",
            "Wrong information",
            "Email problem",
            "SMS problem",
            "Notification problem",
            "Notice board issue",
            "Announcement delay",
            "Emergency message issue",
            "Contact information wrong",
            "Other communication problem"
        ]
    },

    {
        name: "Campus Road",
        icon: "🛣️",
        problems: [
            "Road damaged",
            "Pothole",
            "Street light problem",
            "Waterlogging",
            "Drainage problem",
            "Traffic problem",
            "Road blockage",
            "Signboard missing",
            "Safety issue",
            "Other road problem"
        ]
    },

    {
        name: "Campus Facilities",
        icon: "🏛️",
        problems: [
            "Facility unavailable",
            "Facility damaged",
            "Facility timing issue",
            "Cleanliness problem",
            "Lighting problem",
            "Water problem",
            "Seating problem",
            "Accessibility problem",
            "Maintenance problem",
            "Other facility problem"
        ]
    }

];


/* =========================================================
   HELPERS
========================================================= */

function getUsers() {

    try {
        return JSON.parse(
            localStorage.getItem(USERS_KEY)
        ) || [];
    }

    catch (error) {
        return [];
    }
}


function saveUsers(users) {

    localStorage.setItem(
        USERS_KEY,
        JSON.stringify(users)
    );
}


function getCurrentUser() {

    return localStorage.getItem(
        CURRENT_USER_KEY
    );
}


function getComplaints() {

    try {

        return JSON.parse(
            localStorage.getItem(COMPLAINTS_KEY)
        ) || [];

    }

    catch (error) {

        return [];

    }
}


function saveComplaints(data) {

    localStorage.setItem(
        COMPLAINTS_KEY,
        JSON.stringify(data)
    );
}


function getLostFound() {

    try {

        return JSON.parse(
            localStorage.getItem(LOST_FOUND_KEY)
        ) || [];

    }

    catch (error) {

        return [];

    }
}


function saveLostFound(data) {

    localStorage.setItem(
        LOST_FOUND_KEY,
        JSON.stringify(data)
    );
}


function escapeHTML(value) {

    if (value === undefined || value === null) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


/* =========================================================
   LOGIN
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        initializeApplication();

    }
);


function initializeApplication() {

    setupLogin();

    setupCreateAccount();

    setupComplaintForm();

    setupLostFound();

    setupSearch();

    setupNotificationToggle();

    createDefaultAdmin();

    const currentUser =
        getCurrentUser();

    if (currentUser) {

        showApplication(
            currentUser
        );

    }

    else {

        showLogin();

    }

    renderFeatures();

    updateDashboard();

    renderComplaints();

    setInterval(
        processComplaintWorkflow,
        1000
    );

}


/* =========================================================
   LOGIN SETUP
========================================================= */

function setupLogin() {

    const form =
        document.getElementById(
            "loginForm"
        );

    if (!form) return;

    form.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            const roll =
                document.getElementById(
                    "loginRoll"
                ).value.trim();

            const password =
                document.getElementById(
                    "loginPassword"
                ).value;

            const message =
                document.getElementById(
                    "loginMessage"
                );

            const users =
                getUsers();

            const user =
                users.find(
                    function (item) {

                        return (
                            item.roll === roll &&
                            item.password === password
                        );

                    }
                );

            if (!user) {

                message.textContent =
                    "Invalid Roll Number or Password.";

                message.style.color =
                    "#dc2626";

                return;

            }

            localStorage.setItem(
                CURRENT_USER_KEY,
                user.roll
            );

            message.textContent =
                "Login successful.";

            message.style.color =
                "#16a34a";

            showApplication(
                user.roll
            );

        }
    );

}


/* =========================================================
   DEFAULT DEMO ADMIN / STUDENT
========================================================= */

function createDefaultAdmin() {

    const users =
        getUsers();

    const adminExists =
        users.some(
            user =>
                user.roll === "admin"
        );

    if (!adminExists) {

        users.push({

            roll: "admin",

            password: "admin123",

            name: "Administrator",

            role: "admin"

        });

        saveUsers(users);

    }

}


/* =========================================================
   CREATE ACCOUNT
========================================================= */

function setupCreateAccount() {

    const form =
        document.getElementById(
            "createAccountForm"
        );

    if (!form) return;

    form.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            const roll =
                document.getElementById(
                    "createRoll"
                ).value.trim();

            const password =
                document.getElementById(
                    "createPassword"
                ).value;

            const confirm =
                document.getElementById(
                    "confirmPassword"
                ).value;

            const message =
                document.getElementById(
                    "createMessage"
                );

            if (password !== confirm) {

                message.textContent =
                    "Passwords do not match.";

                message.style.color =
                    "#dc2626";

                return;

            }

            const users =
                getUsers();

            const exists =
                users.some(
                    user =>
                        user.roll.toLowerCase() ===
                        roll.toLowerCase()
                );

            if (exists) {

                message.textContent =
                    "This Roll Number already exists.";

                message.style.color =
                    "#dc2626";

                return;

            }

            users.push({

                roll: roll,

                password: password,

                name: "Student",

                role: "student"

            });

            saveUsers(users);

            message.textContent =
                "Account created successfully.";

            message.style.color =
                "#16a34a";

            setTimeout(
                function () {

                    closePopup(
                        "createAccountPopup"
                    );

                    document.getElementById(
                        "loginRoll"
                    ).value = roll;

                },
                800
            );

        }
    );

}


/* =========================================================
   SHOW LOGIN / APP
========================================================= */

function showLogin() {

    const login =
        document.getElementById(
            "loginPage"
        );

    const app =
        document.getElementById(
            "app"
        );

    if (login) {
        login.classList.remove("hidden");
    }

    if (app) {
        app.classList.add("hidden");
    }

}


function showApplication(roll) {

    const login =
        document.getElementById(
            "loginPage"
        );

    const app =
        document.getElementById(
            "app"
        );

    if (login) {
        login.classList.add("hidden");
    }

    if (app) {
        app.classList.remove("hidden");
    }

    updateUserInformation(
        roll
    );

    renderFeatures();

    updateDashboard();

    renderComplaints();

}


/* =========================================================
   USER INFORMATION
========================================================= */

function updateUserInformation(roll) {

    const users =
        getUsers();

    const user =
        users.find(
            item =>
                item.roll === roll
        );

    const name =
        user?.name || "Student";

    const welcomeUser =
        document.getElementById(
            "welcomeUser"
        );

    const welcomeRoll =
        document.getElementById(
            "welcomeRoll"
        );

    const profileName =
        document.getElementById(
            "profileName"
        );

    const profileRoll =
        document.getElementById(
            "profileRoll"
        );

    const settingsRoll =
        document.getElementById(
            "settingsRoll"
        );

    if (welcomeUser) {
        welcomeUser.textContent =
            "Welcome, " + name;
    }

    if (welcomeRoll) {
        welcomeRoll.textContent =
            roll;
    }

    if (profileName) {
        profileName.textContent =
            name;
    }

    if (profileRoll) {
        profileRoll.textContent =
            "Roll Number: " + roll;
    }

    if (settingsRoll) {
        settingsRoll.textContent =
            roll;
    }

}


/* =========================================================
   LOGOUT
========================================================= */

function logoutStudent() {

    localStorage.removeItem(
        CURRENT_USER_KEY
    );

    closeAllPopups();

    showLogin();

}


/* =========================================================
   SIDEBAR
========================================================= */

function toggleSidebar() {

    const sidebar =
        document.querySelector(
            ".sidebar"
        );

    if (!sidebar) return;

    sidebar.classList.toggle(
        "open"
    );

    let overlay =
        document.querySelector(
            ".sidebar-overlay"
        );

    if (!overlay) {

        overlay =
            document.createElement(
                "div"
            );

        overlay.className =
            "sidebar-overlay";

        document.body.appendChild(
            overlay
        );

        overlay.addEventListener(
            "click",
            function () {

                sidebar.classList.remove(
                    "open"
                );

                overlay.classList.remove(
                    "show"
                );

            }
        );

    }

    overlay.classList.toggle(
        "show",
        sidebar.classList.contains(
            "open"
        )
    );

}


/* =========================================================
   NAVIGATION
========================================================= */

function showSection(
    sectionId,
    button
) {

    document.querySelectorAll(
        ".page-section"
    ).forEach(
        function (section) {

            section.classList.add(
                "hidden"
            );

        }
    );

    const section =
        document.getElementById(
            sectionId
        );

    if (section) {

        section.classList.remove(
            "hidden"
        );

    }

    document.querySelectorAll(
        ".nav-item"
    ).forEach(
        function (item) {

            item.classList.remove(
                "active"
            );

        }
    );

    if (button) {

        button.classList.add(
            "active"
        );

    }

    closeMobileSidebar();

}


function showSectionById(
    sectionId
) {

    const section =
        document.getElementById(
            sectionId
        );

    if (!section) return;

    document.querySelectorAll(
        ".page-section"
    ).forEach(
        function (item) {

            item.classList.add(
                "hidden"
            );

        }
    );

    section.classList.remove(
        "hidden"
    );

    closeMobileSidebar();

}


function closeMobileSidebar() {

    const sidebar =
        document.querySelector(
            ".sidebar"
        );

    const overlay =
        document.querySelector(
            ".sidebar-overlay"
        );

    if (sidebar) {

        sidebar.classList.remove(
            "open"
        );

    }

    if (overlay) {

        overlay.classList.remove(
            "show"
        );

    }

}


/* =========================================================
   POPUPS
========================================================= */

function openPopup(id) {

    const popup =
        document.getElementById(
            id
        );

    if (!popup) {

        console.log(
            "Popup not found:",
            id
        );

        return;

    }

    popup.classList.add(
        "show"
    );

    popup.style.display =
        "flex";

    document.body.style.overflow =
        "hidden";

}


function closePopup(id) {

    const popup =
        document.getElementById(
            id
        );

    if (!popup) return;

    popup.classList.remove(
        "show"
    );

    popup.style.display =
        "none";

    document.body.style.overflow =
        "";

}


function closeAllPopups() {

    document.querySelectorAll(
        ".modal"
    ).forEach(
        function (modal) {

            modal.classList.remove(
                "show"
            );

            modal.style.display =
                "none";

        }
    );

    document.body.style.overflow =
        "";

}


document.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Escape") {

            closeAllPopups();

        }

    }
);


/* =========================================================
   RENDER FEATURES
========================================================= */

function renderFeatures() {

    const quick =
        document.getElementById(
            "quickFeatures"
        );

    const all =
        document.getElementById(
            "allFeatures"
        );

    if (quick) {

        quick.innerHTML =
            campusFeatures
                .slice(0, 8)
                .map(
                    createFeatureCard
                )
                .join("");

    }

    if (all) {

        all.innerHTML =
            campusFeatures
                .map(
                    createFeatureCard
                )
                .join("");

    }

}


function createFeatureCard(
    feature
) {

    return `
        <div
            class="feature-card"
            onclick="openComplaintForFeature('${escapeHTML(feature.name)}')"
        >

            <div class="feature-icon">
                ${feature.icon}
            </div>

            <strong>
                ${escapeHTML(feature.name)}
            </strong>

            <small>
                ${feature.problems.length}
                complaint types available
            </small>

        </div>
    `;

}


/* =========================================================
   OPEN COMPLAINT
========================================================= */

function openComplaintForFeature(
    featureName
) {

    const feature =
        campusFeatures.find(
            item =>
                item.name ===
                featureName
        );

    if (!feature) return;

    const title =
        document.getElementById(
            "complaintTitle"
        );

    const icon =
        document.getElementById(
            "complaintIcon"
        );

    const selected =
        document.getElementById(
            "selectedFeature"
        );

    const problem =
        document.getElementById(
            "problem"
        );

    const other =
        document.getElementById(
            "otherProblem"
        );

    if (title) {

        title.textContent =
            feature.name +
            " Complaint";

    }

    if (icon) {

        icon.textContent =
            feature.icon;

    }

    if (selected) {

        selected.value =
            feature.name;

    }

    if (problem) {

        problem.innerHTML =
            `
            <option value="">
                Select Problem
            </option>
            ` +

            feature.problems
                .map(
                    item =>
                        `<option value="${escapeHTML(item)}">
                            ${escapeHTML(item)}
                        </option>`
                )
                .join("") +

            `
            <option value="Other">
                Other
            </option>
            `;

    }

    if (other) {

        other.classList.add(
            "hidden"
        );

        other.required = false;

    }

    const currentUser =
        getCurrentUser();

    const studentName =
        document.getElementById(
            "studentName"
        );

    if (studentName) {

        const users =
            getUsers();

        const user =
            users.find(
                item =>
                    item.roll ===
                    currentUser
            );

        studentName.value =
            user?.name ||
            "Student";

    }

    openPopup(
        "complaintPopup"
    );

}


/* =========================================================
   COMPLAINT FORM
========================================================= */

function setupComplaintForm() {

    const form =
        document.getElementById(
            "complaintForm"
        );

    if (!form) return;

    ensureRoomNumberField();

    const problem =
        document.getElementById(
            "problem"
        );

    if (problem) {

        problem.addEventListener(
            "change",
            function () {

                const other =
                    document.getElementById(
                        "otherProblem"
                    );

                if (!other) return;

                if (
                    this.value ===
                    "Other"
                ) {

                    other.classList.remove(
                        "hidden"
                    );

                    other.required =
                        true;

                }

                else {

                    other.classList.add(
                        "hidden"
                    );

                    other.required =
                        false;

                }

            }
        );

    }


    form.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            submitComplaint();

        }
    );

}


/* =========================================================
   ROOM NUMBER FIELD
========================================================= */

function ensureRoomNumberField() {

    const form =
        document.getElementById(
            "complaintForm"
        );

    if (!form) return;

    if (
        document.getElementById(
            "complaintRoomNumber"
        )
    ) {
        return;
    }

    const location =
        document.getElementById(
            "complaintLocation"
        );

    if (!location) return;

    const label =
        document.createElement(
            "label"
        );

    label.textContent =
        "Room Number";

    const input =
        document.createElement(
            "input"
        );

    input.type =
        "text";

    input.id =
        "complaintRoomNumber";

    input.placeholder =
        "Example: A-203 / Hostel Room 105";

    input.required =
        true;

    location.parentNode.insertBefore(
        label,
        location
    );

    location.parentNode.insertBefore(
        input,
        location
    );

}


/* =========================================================
   SUBMIT COMPLAINT
========================================================= */

function submitComplaint() {

    const feature =
        document.getElementById(
            "selectedFeature"
        ).value;

    const studentName =
        document.getElementById(
            "studentName"
        ).value.trim();

    const problemSelect =
        document.getElementById(
            "problem"
        );

    let problem =
        problemSelect.value;

    const other =
        document.getElementById(
            "otherProblem"
        );

    if (
        problem ===
        "Other"
    ) {

        problem =
            other.value.trim();

    }

    const priority =
        document.getElementById(
            "priority"
        ).value;

    const roomNumber =
        document.getElementById(
            "complaintRoomNumber"
        )?.value.trim() || "";

    const location =
        document.getElementById(
            "complaintLocation"
        ).value.trim();

    const description =
        document.getElementById(
            "description"
        ).value.trim();

    if (
        !feature ||
        !studentName ||
        !problem ||
        !priority ||
        !roomNumber ||
        !location ||
        !description
    ) {

        alert(
            "Please fill all complaint details."
        );

        return;

    }

    const complaints =
        getComplaints();

    const complaint = {

        id:
            "CMP-" +
            Date.now(),

        feature:
            feature,

        problem:
            problem,

        student:
            studentName,

        rollNumber:
            getCurrentUser(),

        roomNumber:
            roomNumber,

        location:
            location,

        description:
            description,

        priority:
            priority,

        status:
            "Processing",

        processingStartedAt:
            Date.now(),

        date:
            new Date().toLocaleString()

    };

    complaints.unshift(
        complaint
    );

    saveComplaints(
        complaints
    );

    alert(
        "Complaint submitted successfully.\n\n" +
        "Complaint ID: " +
        complaint.id +
        "\nStatus: Processing"
    );

    document.getElementById(
        "complaintForm"
    ).reset();

    closePopup(
        "complaintPopup"
    );

    renderComplaints();

    updateDashboard();

}


/* =========================================================
   COMPLAINT WORKFLOW
   Processing → Pending → Resolved
========================================================= */

const PROCESSING_TIME =
    5 * 60 * 1000;


/*
   Demo ke liye 5 minute.
   Agar testing me 10 seconds chahiye:
   const PROCESSING_TIME = 10 * 1000;
*/

function processComplaintWorkflow() {

    const complaints =
        getComplaints();

    let changed =
        false;

    complaints.forEach(
        function (complaint) {

            if (!complaint.status) {

                complaint.status =
                    "Processing";

                complaint.processingStartedAt =
                    Date.now();

                changed =
                    true;

            }

            if (
                complaint.status ===
                    "Processing" &&
                !complaint.processingStartedAt
            ) {

                complaint.processingStartedAt =
                    Date.now();

                changed =
                    true;

            }

            if (
                complaint.status ===
                    "Processing"
            ) {

                const elapsed =
                    Date.now() -
                    complaint.processingStartedAt;

                if (
                    elapsed >=
                    PROCESSING_TIME
                ) {

                    complaint.status =
                        "Pending";

                    complaint.pendingAt =
                        Date.now();

                    changed =
                        true;

                }

            }

        }
    );

    if (changed) {

        saveComplaints(
            complaints
        );

        renderComplaints();

        updateDashboard();

    }

}


/* =========================================================
   RESOLVE COMPLAINT
========================================================= */

function resolveComplaint(
    id
) {

    const complaints =
        getComplaints();

    const complaint =
        complaints.find(
            item =>
                String(item.id) ===
                String(id)
        );

    if (!complaint) return;

    if (
        complaint.status !==
        "Pending"
    ) {

        return;

    }

    complaint.status =
        "Resolved";

    complaint.resolvedAt =
        Date.now();

    saveComplaints(
        complaints
    );

    renderComplaints();

    updateDashboard();

}


/* =========================================================
   RENDER COMPLAINTS
========================================================= */

function renderComplaints() {

    const tbody =
        document.getElementById(
            "complaintTableBody"
        );

    if (!tbody) return;

    const search =
        document.getElementById(
            "complaintSearch"
        )?.value
            .toLowerCase() || "";

    const filter =
        document.getElementById(
            "statusFilter"
        )?.value || "All";

    const currentUser =
        getCurrentUser();

    let complaints =
        getComplaints();

    /*
       Student sirf apni complaints dekhe.
       Admin future me sab complaints dekh sakta hai.
    */

    const users =
        getUsers();

    const user =
        users.find(
            item =>
                item.roll ===
                currentUser
        );

    if (
        user?.role !==
        "admin"
    ) {

        complaints =
            complaints.filter(
                item =>
                    item.rollNumber ===
                    currentUser
            );

    }

    if (search) {

        complaints =
            complaints.filter(
                item => {

                    return (

                        String(item.id)
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(item.feature)
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(item.problem)
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(item.rollNumber)
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(item.roomNumber)
                            .toLowerCase()
                            .includes(search)

                    );

                }
            );

    }

    if (
        filter !==
        "All"
    ) {

        complaints =
            complaints.filter(
                item =>
                    item.status ===
                    filter
            );

    }

    if (!complaints.length) {

        tbody.innerHTML = `
            <tr>
                <td
                    colspan="8"
                    style="
                        text-align:center;
                        padding:35px;
                        color:#64748b;
                    "
                >
                    No complaints found.
                </td>
            </tr>
        `;

        return;

    }

    tbody.innerHTML =
        complaints.map(
            function (item) {

                let action =
                    `
                    <button
                        onclick="viewComplaintDetails('${item.id}')"
                    >
                        View
                    </button>
                    `;

                if (
                    item.status ===
                    "Pending"
                ) {

                    action += `
                        <button
                            onclick="resolveComplaint('${item.id}')"
                            style="
                                background:#16a34a;
                                color:white;
                                margin-left:5px;
                            "
                        >
                            ✓ Resolve
                        </button>
                    `;

                }

                return `

                    <tr>

                        <td>
                            <strong>
                                ${escapeHTML(item.id)}
                            </strong>
                        </td>

                        <td>
                            ${escapeHTML(item.feature)}
                        </td>

                        <td>
                            ${escapeHTML(item.problem)}
                        </td>

                        <td>
                            ${escapeHTML(item.student)}
                            <br>
                            <small>
                                Roll:
                                ${escapeHTML(item.rollNumber)}
                            </small>
                        </td>

                        <td>
                            ${priorityBadge(item.priority)}
                        </td>

                        <td>
                            ${statusBadge(item.status)}
                        </td>

                        <td>
                            ${escapeHTML(item.date)}
                        </td>

                        <td>
                            ${action}
                        </td>

                    </tr>

                `;

            }
        ).join("");

}


/* =========================================================
   BADGES
========================================================= */

function statusBadge(status) {

    let color =
        "#64748b";

    let background =
        "#f1f5f9";

    if (
        status ===
        "Processing"
    ) {

        color =
            "#2563eb";

        background =
            "#dbeafe";

    }

    else if (
        status ===
        "Pending"
    ) {

        color =
            "#dc2626";

        background =
            "#fee2e2";

    }

    else if (
        status ===
        "In Progress"
    ) {

        color =
            "#ea580c";

        background =
            "#ffedd5";

    }

    else if (
        status ===
        "Resolved"
    ) {

        color =
            "#16a34a";

        background =
            "#dcfce7";

    }

    return `
        <span
            style="
                display:inline-block;
                padding:5px 9px;
                border-radius:20px;
                color:${color};
                background:${background};
                font-size:11px;
                font-weight:700;
            "
        >
            ${escapeHTML(status)}
        </span>
    `;

}


function priorityBadge(priority) {

    let color =
        "#64748b";

    if (
        priority ===
        "High"
    ) {

        color =
            "#dc2626";

    }

    if (
        priority ===
        "Medium"
    ) {

        color =
            "#ea580c";

    }

    if (
        priority ===
        "Low"
    ) {

        color =
            "#16a34a";

    }

    return `
        <span
            style="
                color:${color};
                font-weight:700;
            "
        >
            ${escapeHTML(priority)}
        </span>
    `;

}


/* =========================================================
   COMPLAINT DETAILS
========================================================= */

function viewComplaintDetails(
    id
) {

    const complaint =
        getComplaints().find(
            item =>
                String(item.id) ===
                String(id)
        );

    if (!complaint) return;

    const box =
        document.getElementById(
            "complaintDetails"
        );

    if (!box) return;

    box.innerHTML = `

        <div>
            <strong>Complaint ID:</strong>
            ${escapeHTML(complaint.id)}
        </div>

        <div>
            <strong>Feature:</strong>
            ${escapeHTML(complaint.feature)}
        </div>

        <div>
            <strong>Problem:</strong>
            ${escapeHTML(complaint.problem)}
        </div>

        <div>
            <strong>Student:</strong>
            ${escapeHTML(complaint.student)}
        </div>

        <div>
            <strong>Roll Number:</strong>
            ${escapeHTML(complaint.rollNumber)}
        </div>

        <div>
            <strong>Room Number:</strong>
            ${escapeHTML(complaint.roomNumber)}
        </div>

        <div>
            <strong>Location:</strong>
            ${escapeHTML(complaint.location)}
        </div>

        <div>
            <strong>Priority:</strong>
            ${escapeHTML(complaint.priority)}
        </div>

        <div>
            <strong>Status:</strong>
            ${escapeHTML(complaint.status)}
        </div>

        <div>
            <strong>Date:</strong>
            ${escapeHTML(complaint.date)}
        </div>

        <hr style="margin:15px 0;">

        <div>
            <strong>Description:</strong>
            <br>
            ${escapeHTML(complaint.description)}
        </div>

    `;

    openPopup(
        "detailsPopup"
    );

}


/* =========================================================
   SEARCH
========================================================= */

function setupSearch() {

    const featureSearch =
        document.getElementById(
            "featureSearch"
        );

    if (featureSearch) {

        featureSearch.addEventListener(
            "input",
            function () {

                const value =
                    this.value
                        .toLowerCase()
                        .trim();

                const all =
                    document.getElementById(
                        "allFeatures"
                    );

                if (!all) return;

                const filtered =
                    campusFeatures.filter(
                        feature =>
                            feature.name
                                .toLowerCase()
                                .includes(value)
                    );

                all.innerHTML =
                    filtered
                        .map(
                            createFeatureCard
                        )
                        .join("");

            }
        );

    }


    const complaintSearch =
        document.getElementById(
            "complaintSearch"
        );

    if (complaintSearch) {

        complaintSearch.addEventListener(
            "input",
            renderComplaints
        );

    }


    const statusFilter =
        document.getElementById(
            "statusFilter"
        );

    if (statusFilter) {

        if (
            !Array.from(
                statusFilter.options
            ).some(
                option =>
                    option.value ===
                    "Processing"
            )
        ) {

            const option =
                document.createElement(
                    "option"
                );

            option.value =
                "Processing";

            option.textContent =
                "Processing";

            statusFilter.insertBefore(
                option,
                statusFilter.options[1]
            );

        }

        statusFilter.addEventListener(
            "change",
            renderComplaints
        );

    }

}


/* =========================================================
   DASHBOARD
========================================================= */

function updateDashboard() {

    const all =
        getComplaints();

    const currentUser =
        getCurrentUser();

    const users =
        getUsers();

    const user =
        users.find(
            item =>
                item.roll ===
                currentUser
        );

    let complaints =
        all;

    if (
        user?.role !==
        "admin"
    ) {

        complaints =
            all.filter(
                item =>
                    item.rollNumber ===
                    currentUser
            );

    }

    const total =
        complaints.length;

    const resolved =
        complaints.filter(
            item =>
                item.status ===
                "Resolved"
        ).length;

    const processing =
        complaints.filter(
            item =>
                item.status ===
                "Processing"
        ).length;

    const inProgress =
        complaints.filter(
            item =>
                item.status ===
                "In Progress"
        ).length;

    const pending =
        complaints.filter(
            item =>
                item.status ===
                "Pending"
        ).length;

    const progress =
        processing +
        inProgress;


    setText(
        "totalComplaints",
        total
    );

    setText(
        "resolvedComplaints",
        resolved
    );

    setText(
        "progressComplaints",
        progress
    );

    setText(
        "pendingComplaints",
        pending
    );

    setText(
        "donutTotal",
        total
    );

    setText(
        "legendResolved",
        resolved
    );

    setText(
        "legendProgress",
        progress
    );

    setText(
        "legendPending",
        pending
    );

    setText(
        "reportTotal",
        total
    );

    setText(
        "reportResolved",
        resolved
    );

    setText(
        "reportProgress",
        progress
    );

    setText(
        "reportPending",
        pending
    );


    renderRecentComplaints(
        complaints
    );

    updateDonut(
        total,
        resolved,
        progress,
        pending
    );

    updateNotificationBadge(
        complaints
    );

}


/* =========================================================
   RECENT COMPLAINTS
========================================================= */

function renderRecentComplaints(
    complaints
) {

    const box =
        document.getElementById(
            "recentComplaints"
        );

    if (!box) return;

    const recent =
        complaints.slice(
            0,
            5
        );

    if (!recent.length) {

        box.innerHTML = `
            <div
                style="
                    padding:25px;
                    text-align:center;
                    color:#64748b;
                "
            >
                No complaints submitted yet.
            </div>
        `;

        return;

    }

    box.innerHTML =
        recent.map(
            function (item) {

                return `

                    <div class="recent-item">

                        <div>

                            <strong>
                                ${escapeHTML(item.feature)}
                            </strong>

                            <p
                                style="
                                    color:#64748b;
                                    margin-top:5px;
                                    font-size:12px;
                                "
                            >
                                ${escapeHTML(item.problem)}
                            </p>

                            <small
                                style="
                                    color:#94a3b8;
                                "
                            >
                                Room:
                                ${escapeHTML(item.roomNumber)}
                            </small>

                        </div>

                        <div>
                            ${statusBadge(item.status)}
                        </div>

                    </div>

                `;

            }
        ).join("");

}


/* =========================================================
   DONUT
========================================================= */

function updateDonut(
    total,
    resolved,
    progress,
    pending
) {

    const chart =
        document.getElementById(
            "donutChart"
        );

    if (!chart) return;

    if (total === 0) {

        chart.style.background =
            "#e5e7eb";

        return;

    }

    const resolvedDeg =
        (resolved / total) *
        360;

    const progressDeg =
        (progress / total) *
        360;

    const pendingDeg =
        (pending / total) *
        360;

    chart.style.background = `
        conic-gradient(
            #16a34a 0deg
            ${resolvedDeg}deg,

            #f97316
            ${resolvedDeg}deg
            ${resolvedDeg + progressDeg}deg,

            #ef4444
            ${resolvedDeg + progressDeg}deg
            ${resolvedDeg + progressDeg + pendingDeg}deg,

            #e5e7eb
            ${resolvedDeg + progressDeg + pendingDeg}deg
            360deg
        )
    `;

}


/* =========================================================
   NOTIFICATIONS
========================================================= */

function updateNotificationBadge(
    complaints
) {

    const badge =
        document.getElementById(
            "notificationBadge"
        );

    if (!badge) return;

    const count =
        complaints.filter(
            item =>
                item.status ===
                "Pending"
        ).length;

    badge.textContent =
        count;

}


function showNotifications() {

    const complaints =
        getComplaints();

    const currentUser =
        getCurrentUser();

    const mine =
        complaints.filter(
            item =>
                item.rollNumber ===
                currentUser
        );

    const pending =
        mine.filter(
            item =>
                item.status ===
                "Pending"
        );

    if (!pending.length) {

        alert(
            "No new complaint notifications."
        );

        return;

    }

    alert(
        pending.length +
        " complaint(s) are waiting for resolution."
    );

}


/* =========================================================
   LOST & FOUND
========================================================= */

function setupLostFound() {

    const form =
        document.getElementById(
            "lostFoundForm"
        );

    if (!form) return;

    form.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            const itemName =
                document.getElementById(
                    "itemName"
                ).value.trim();

            const itemLocation =
                document.getElementById(
                    "itemLocation"
                ).value.trim();

            const itemStatus =
                document.getElementById(
                    "itemStatus"
                ).value;

            const itemDescription =
                document.getElementById(
                    "itemDescription"
                ).value.trim();

            const reports =
                getLostFound();

            reports.unshift({

                id:
                    "LF-" +
                    Date.now(),

                itemName:
                    itemName,

                location:
                    itemLocation,

                status:
                    itemStatus,

                description:
                    itemDescription,

                rollNumber:
                    getCurrentUser(),

                date:
                    new Date().toLocaleString()

            });

            saveLostFound(
                reports
            );

            alert(
                "Lost & Found report submitted successfully."
            );

            form.reset();

            closePopup(
                "lostFoundPopup"
            );

        }
    );

}


/* =========================================================
   SOS
========================================================= */

function sendSOS() {

    const roll =
        getCurrentUser() ||
        "Unknown";

    const confirmed =
        confirm(
            "Are you sure you want to send an Emergency SOS?"
        );

    if (!confirmed) return;

    alert(
        "🚨 EMERGENCY ALERT SENT\n\n" +
        "Student Roll Number: " +
        roll +
        "\n\n" +
        "Campus security has been notified."
    );

    closePopup(
        "sosPopup"
    );

}


/* =========================================================
   SETTINGS
========================================================= */

function setupNotificationToggle() {

    const toggle =
        document.getElementById(
            "notificationToggle"
        );

    if (!toggle) return;

    const saved =
        localStorage.getItem(
            "scg_notifications"
        );

    if (saved !== null) {

        toggle.checked =
            saved === "true";

    }

    toggle.addEventListener(
        "change",
        function () {

            localStorage.setItem(
                "scg_notifications",
                String(this.checked)
            );

        }
    );

}


/* =========================================================
   CLEAR COMPLAINTS
========================================================= */

function clearComplaints() {

    const confirmed =
        confirm(
            "Are you sure you want to clear your complaint history?"
        );

    if (!confirmed) return;

    const currentUser =
        getCurrentUser();

    const users =
        getUsers();

    const user =
        users.find(
            item =>
                item.roll ===
                currentUser
        );

    if (
        user?.role ===
        "admin"
    ) {

        localStorage.removeItem(
            COMPLAINTS_KEY
        );

    }

    else {

        const remaining =
            getComplaints().filter(
                item =>
                    item.rollNumber !==
                    currentUser
            );

        saveComplaints(
            remaining
        );

    }

    renderComplaints();

    updateDashboard();

    alert(
        "Complaint history cleared."
    );

}


/* =========================================================
   HELPER
========================================================= */

function setText(
    id,
    value
) {

    const element =
        document.getElementById(
            id
        );

    if (element) {

        element.textContent =
            value;

    }

}


/* =========================================================
   MOBILE NAV AUTO CLOSE
========================================================= */

document.addEventListener(
    "click",
    function (event) {

        const nav =
            event.target.closest(
                ".nav-item"
            );

        if (!nav) return;

        if (
            window.innerWidth <=
            700
        ) {

            closeMobileSidebar();

        }

    }
);


/* =========================================================
   MAKE FUNCTIONS AVAILABLE TO HTML
========================================================= */

window.openPopup =
    openPopup;

window.closePopup =
    closePopup;

window.toggleSidebar =
    toggleSidebar;

window.showSection =
    showSection;

window.showSectionById =
    showSectionById;

window.logoutStudent =
    logoutStudent;

window.sendSOS =
    sendSOS;

window.openComplaintForFeature =
    openComplaintForFeature;

window.resolveComplaint =
    resolveComplaint;

window.viewComplaintDetails =
    viewComplaintDetails;

window.clearComplaints =
    clearComplaints;

window.showNotifications =
    showNotifications;

    const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

let users = [
    {
        rollNumber: "ADMIN",
        password: "admin123",
        name: "Campus Admin",
        role: "admin"
    }
];

let complaints = [];
let lostFound = [];


// HOME
app.get("/", (req, res) => {
    res.send("Smart Campus Guardian Backend Running ✅");
});


// LOGIN
app.post("/login", (req, res) => {

    const { rollNumber, password } = req.body;

    const user = users.find(
        u =>
            u.rollNumber === rollNumber &&
            u.password === password
    );

    if (!user) {
        return res.json({
            success: false,
            message: "Invalid Roll Number or Password"
        });
    }

    res.json({
        success: true,
        user: {
            rollNumber: user.rollNumber,
            name: user.name,
            role: user.role
        }
    });
});


// REGISTER
app.post("/register", (req, res) => {

    const {
        rollNumber,
        password,
        name
    } = req.body;

    if (!rollNumber || !password) {
        return res.json({
            success: false,
            message: "Roll Number and Password required"
        });
    }

    const exists = users.find(
        u => u.rollNumber === rollNumber
    );

    if (exists) {
        return res.json({
            success: false,
            message: "Account already exists"
        });
    }

    users.push({
        rollNumber,
        password,
        name: name || "Student",
        role: "student"
    });

    res.json({
        success: true,
        message: "Account created successfully"
    });
});


// ADD COMPLAINT
app.post("/complaints", (req, res) => {

    const complaint = {

        id: "CMP-" + Date.now(),

        studentName: req.body.studentName,

        rollNumber: req.body.rollNumber,

        feature: req.body.feature,

        problem: req.body.problem,

        priority: req.body.priority,

        location: req.body.location,

        roomNumber: req.body.roomNumber || "",

        hostel: req.body.hostel || "",

        description: req.body.description,

        status: "Processing",

        date: new Date().toLocaleString()

    };

    complaints.push(complaint);

    res.json({
        success: true,
        message: "Complaint submitted successfully",
        complaint
    });
});


// GET ALL COMPLAINTS
app.get("/complaints", (req, res) => {

    res.json({
        success: true,
        complaints: complaints
    });

});


// GET STUDENT COMPLAINTS
app.get("/complaints/:rollNumber", (req, res) => {

    const result = complaints.filter(
        c =>
            c.rollNumber ===
            req.params.rollNumber
    );

    res.json({
        success: true,
        complaints: result
    });

});


// UPDATE COMPLAINT STATUS
app.put("/complaints/:id", (req, res) => {

    const complaint = complaints.find(
        c => c.id === req.params.id
    );

    if (!complaint) {
        return res.json({
            success: false,
            message: "Complaint not found"
        });
    }

    complaint.status =
        req.body.status || complaint.status;

    res.json({
        success: true,
        complaint: complaint
    });
});


// ADMIN DASHBOARD
app.get("/admin", (req, res) => {

    const total = complaints.length;

    const processing =
        complaints.filter(
            c => c.status === "Processing"
        ).length;

    const pending =
        complaints.filter(
            c => c.status === "Pending"
        ).length;

    const progress =
        complaints.filter(
            c => c.status === "In Progress"
        ).length;

    const resolved =
        complaints.filter(
            c => c.status === "Resolved"
        ).length;

    res.json({

        total: total,

        processing: processing,

        pending: pending,

        progress: progress,

        resolved: resolved,

        students: users.filter(
            u => u.role === "student"
        ).length

    });
});


// LOST & FOUND
app.post("/lost-found", (req, res) => {

    const item = {

        id: "LF-" + Date.now(),

        studentName:
            req.body.studentName,

        rollNumber:
            req.body.rollNumber,

        itemName:
            req.body.itemName,

        location:
            req.body.location,

        status:
            req.body.status,

        description:
            req.body.description,

        date:
            new Date().toLocaleString()

    };

    lostFound.push(item);

    res.json({
        success: true,
        message: "Lost & Found report submitted",
        item: item
    });
});


// GET LOST & FOUND
app.get("/lost-found", (req, res) => {

    res.json({
        success: true,
        items: lostFound
    });

});


// SOS
app.post("/sos", (req, res) => {

    console.log("🚨 EMERGENCY SOS");
    console.log(req.body);

    res.json({
        success: true,
        message: "SOS alert sent successfully"
    });

});


// START SERVER
app.listen(5000, () => {

    console.log("");
    console.log("====================================");
    console.log(" SMART CAMPUS GUARDIAN");
    console.log("====================================");
    console.log("");
    console.log("Backend running:");
    console.log("http://localhost:5000");
    console.log("");
    console.log("ADMIN LOGIN");
    console.log("Roll Number: ADMIN");
    console.log("Password: admin123");
    console.log("");
});