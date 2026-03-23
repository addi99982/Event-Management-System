// Event Management System - JavaScript Code with Faculty & Student Roles

// Data Storage (using localStorage)
class EventManager {
    constructor() {
        this.facultyUsers = this.loadFacultyUsers();
        this.studentUsers = this.loadStudentUsers();
        this.events = this.loadEvents();
        this.registrations = this.loadRegistrations();
        this.attendance = this.loadAttendance();
        this.currentUser = this.loadCurrentUser();
        this.currentRole = this.loadCurrentRole();
    }

    // Faculty User Management
    loadFacultyUsers() {
        return JSON.parse(localStorage.getItem('facultyUsers')) || [];
    }

    saveFacultyUsers() {
        localStorage.setItem('facultyUsers', JSON.stringify(this.facultyUsers));
    }

    registerFacultyUser(username, email, department, password) {
        if (this.facultyUsers.find(u => u.username === username)) {
            return { success: false, message: 'Username already exists' };
        }

        this.facultyUsers.push({
            id: Date.now(),
            username,
            email,
            department,
            password,
            role: 'faculty'
        });

        this.saveFacultyUsers();
        return { success: true, message: 'Registration successful' };
    }

    loginFacultyUser(username, password) {
        const user = this.facultyUsers.find(u => u.username === username && u.password === password);
        if (user) {
            this.currentUser = user;
            this.currentRole = 'faculty';
            this.saveCurrentUser();
            this.saveCurrentRole();
            return { success: true, user };
        }
        return { success: false, message: 'Invalid credentials' };
    }

    resetFacultyPassword(usernameOrEmail) {
        const user = this.facultyUsers.find(
            u => u.username === usernameOrEmail || u.email === usernameOrEmail
        );

        if (user) {
            const tempPassword = generateTemporaryPassword();
            user.password = tempPassword;
            this.saveFacultyUsers();
            return { success: true, user, tempPassword };
        }
        return { success: false, message: 'User not found' };
    }

    // Student User Management
    loadStudentUsers() {
        return JSON.parse(localStorage.getItem('studentUsers')) || [];
    }

    saveStudentUsers() {
        localStorage.setItem('studentUsers', JSON.stringify(this.studentUsers));
    }

    registerStudentUser(username, email, fullName, department, password) {
        if (this.studentUsers.find(u => u.username === username)) {
            return { success: false, message: 'Username already exists' };
        }

        this.studentUsers.push({
            id: Date.now(),
            username,
            email,
            fullName,
            department,
            password,
            role: 'student'
        });

        this.saveStudentUsers();
        return { success: true, message: 'Registration successful' };
    }

    loginStudentUser(username, password) {
        const user = this.studentUsers.find(u => u.username === username && u.password === password);
        if (user) {
            this.currentUser = user;
            this.currentRole = 'student';
            this.saveCurrentUser();
            this.saveCurrentRole();
            return { success: true, user };
        }
        return { success: false, message: 'Invalid credentials' };
    }

    resetStudentPassword(usernameOrEmail) {
        const user = this.studentUsers.find(
            u => u.username === usernameOrEmail || u.email === usernameOrEmail
        );

        if (user) {
            const tempPassword = generateTemporaryPassword();
            user.password = tempPassword;
            this.saveStudentUsers();
            return { success: true, user, tempPassword };
        }
        return { success: false, message: 'User not found' };
    }

    loadCurrentUser() {
        return JSON.parse(localStorage.getItem('currentUser')) || null;
    }

    saveCurrentUser() {
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
    }

    loadCurrentRole() {
        return localStorage.getItem('currentRole') || null;
    }

    saveCurrentRole() {
        localStorage.setItem('currentRole', this.currentRole);
    }

    logoutUser() {
        this.currentUser = null;
        this.currentRole = null;
        localStorage.removeItem('currentUser');
        localStorage.removeItem('currentRole');
    }

    // Event Management
    loadEvents() {
        return JSON.parse(localStorage.getItem('events')) || [];
    }

    saveEvents() {
        localStorage.setItem('events', JSON.stringify(this.events));
    }

    addEvent(eventData) {
        const event = {
            id: Date.now(),
            createdBy: this.currentUser.id,
            createdByName: this.currentUser.username,
            createdByDept: this.currentUser.department,
            ...eventData,
            createdAt: new Date().toISOString()
        };

        this.events.push(event);
        this.saveEvents();
        return event;
    }

    getUpcomingEvents() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return this.events
            .filter(event => new Date(`${event.date}T${event.time}`) >= today)
            .sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`));
    }

    getPastEvents() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return this.events
            .filter(event => new Date(`${event.date}T${event.time}`) < today)
            .sort((a, b) => new Date(`${b.date}T${b.time}`) - new Date(`${a.date}T${a.time}`));
    }

    getFacultyEvents(facultyId) {
        return this.events.filter(e => e.createdBy === facultyId);
    }

    deleteEvent(eventId) {
        this.events = this.events.filter(e => e.id !== eventId);
        this.saveEvents();
    }

    // Registration Management
    loadRegistrations() {
        return JSON.parse(localStorage.getItem('registrations')) || [];
    }

    saveRegistrations() {
        localStorage.setItem('registrations', JSON.stringify(this.registrations));
    }

    registerStudentForEvent(eventId) {
        const existingReg = this.registrations.find(
            r => r.eventId === eventId && r.studentId === this.currentUser.id
        );

        if (existingReg) {
            return { success: false, message: 'Already registered for this event' };
        }

        this.registrations.push({
            id: Date.now(),
            eventId,
            studentId: this.currentUser.id,
            studentName: this.currentUser.fullName,
            studentRoll: this.currentUser.username,
            registeredAt: new Date().toISOString()
        });

        this.saveRegistrations();
        return { success: true, message: 'Registered successfully!' };
    }

    unregisterStudentFromEvent(eventId) {
        this.registrations = this.registrations.filter(
            r => !(r.eventId === eventId && r.studentId === this.currentUser.id)
        );
        this.saveRegistrations();
    }

    getStudentRegistrations(studentId) {
        return this.registrations.filter(r => r.studentId === studentId);
    }

    getEventRegistrations(eventId) {
        return this.registrations.filter(r => r.eventId === eventId);
    }

    isStudentRegistered(eventId) {
        return this.registrations.some(
            r => r.eventId === eventId && r.studentId === this.currentUser.id
        );
    }

    // Attendance Management
    loadAttendance() {
        return JSON.parse(localStorage.getItem('attendance')) || [];
    }

    saveAttendance() {
        localStorage.setItem('attendance', JSON.stringify(this.attendance));
    }

    markAttendance(eventId, studentId, attended) {
        const existingRecord = this.attendance.find(
            a => a.eventId === eventId && a.studentId === studentId
        );

        if (existingRecord) {
            existingRecord.attended = attended;
            existingRecord.markedAt = new Date().toISOString();
        } else {
            this.attendance.push({
                id: Date.now(),
                eventId,
                studentId,
                attended,
                markedAt: new Date().toISOString()
            });
        }

        this.saveAttendance();
    }

    getStudentAttendance(studentId) {
        return this.attendance.filter(a => a.studentId === studentId);
    }

    getEventAttendance(eventId) {
        return this.attendance.filter(a => a.eventId === eventId);
    }
}

// Initialize Event Manager
const eventManager = new EventManager();

// Utility Functions
function generateTemporaryPassword() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$';
    let password = '';
    for (let i = 0; i < 10; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
}

// DOM Elements - Role Selection
const roleSelectionPage = document.getElementById('roleSelectionPage');
const facultyRoleBtn = document.getElementById('facultyRoleBtn');
const studentRoleBtn = document.getElementById('studentRoleBtn');

// Faculty Login/Signup Pages
const facultyLoginPage = document.getElementById('facultyLoginPage');
const facultyForgotPasswordPage = document.getElementById('facultyForgotPasswordPage');
const facultySignupPage = document.getElementById('facultySignupPage');
const facultyLoginForm = document.getElementById('facultyLoginForm');
const facultyForgotForm = document.getElementById('facultyForgotForm');
const facultySignupForm = document.getElementById('facultySignupForm');
const facultyForgotLink = document.getElementById('facultyForgotLink');
const facultySignupLink = document.getElementById('facultySignupLink');
const facultyLoginLink = document.getElementById('facultyLoginLink');
const backFromFacultyLogin = document.getElementById('backFromFacultyLogin');
const backFromFacultyForgot = document.getElementById('backFromFacultyForgot');
const backFromFacultySignup = document.getElementById('backFromFacultySignup');

// Student Login/Signup Pages
const studentLoginPage = document.getElementById('studentLoginPage');
const studentForgotPasswordPage = document.getElementById('studentForgotPasswordPage');
const studentSignupPage = document.getElementById('studentSignupPage');
const studentLoginForm = document.getElementById('studentLoginForm');
const studentForgotForm = document.getElementById('studentForgotForm');
const studentSignupForm = document.getElementById('studentSignupForm');
const studentForgotLink = document.getElementById('studentForgotLink');
const studentSignupLink = document.getElementById('studentSignupLink');
const studentLoginLink = document.getElementById('studentLoginLink');
const backFromStudentLogin = document.getElementById('backFromStudentLogin');
const backFromStudentForgot = document.getElementById('backFromStudentForgot');
const backFromStudentSignup = document.getElementById('backFromStudentSignup');

// Faculty Dashboard
const facultyDashboardPage = document.getElementById('facultyDashboardPage');
const facultyCreateBtn = document.getElementById('facultyCreateBtn');
const facultyManageBtn = document.getElementById('facultyManageBtn');
const facultyAttendanceBtn = document.getElementById('facultyAttendanceBtn');
const facultyLogoutBtn = document.getElementById('facultyLogoutBtn');
const facultyCreateSection = document.getElementById('facultyCreateSection');
const facultyManageSection = document.getElementById('facultyManageSection');
const facultyAttendanceSection = document.getElementById('facultyAttendanceSection');
const facultyCreateEventForm = document.getElementById('facultyCreateEventForm');
const facultyEventsList = document.getElementById('facultyEventsList');
const facultyAttendanceList = document.getElementById('facultyAttendanceList');
const facultyName = document.getElementById('facultyName');
const facultyDept = document.getElementById('facultyDept');

// Student Dashboard
const studentDashboardPage = document.getElementById('studentDashboardPage');
const studentExploreBtn = document.getElementById('studentExploreBtn');
const studentRegisteredBtn = document.getElementById('studentRegisteredBtn');
const studentAttendanceRecordBtn = document.getElementById('studentAttendanceRecordBtn');
const studentLogoutBtn = document.getElementById('studentLogoutBtn');
const studentExploreSection = document.getElementById('studentExploreSection');
const studentRegisteredSection = document.getElementById('studentRegisteredSection');
const studentAttendanceRecordSection = document.getElementById('studentAttendanceRecordSection');
const studentExploreList = document.getElementById('studentExploreList');
const studentRegisteredList = document.getElementById('studentRegisteredList');
const studentAttendanceRecordList = document.getElementById('studentAttendanceRecordList');
const studentName = document.getElementById('studentName');
const studentRoll = document.getElementById('studentRoll');
const eventSearchInput = document.getElementById('eventSearchInput');

// Modals
const markAttendanceModal = document.getElementById('markAttendanceModal');
const resetSuccessModal = document.getElementById('resetSuccessModal');
const studentListForAttendance = document.getElementById('studentListForAttendance');
const submitAttendanceBtn = document.getElementById('submitAttendanceBtn');
const resetSuccessBtn = document.getElementById('resetSuccessBtn');

// Event Listeners - Role Selection
facultyRoleBtn.addEventListener('click', () => showPage('facultyLogin'));
studentRoleBtn.addEventListener('click', () => showPage('studentLogin'));

// Faculty Event Listeners
facultyLoginForm.addEventListener('submit', handleFacultyLogin);
facultyForgotForm.addEventListener('submit', handleFacultyForgotPassword);
facultySignupForm.addEventListener('submit', handleFacultySignup);
facultyForgotLink.addEventListener('click', (e) => {
    e.preventDefault();
    showPage('facultyForgotPassword');
});
facultySignupLink.addEventListener('click', (e) => {
    e.preventDefault();
    showPage('facultySignup');
});
facultyLoginLink.addEventListener('click', (e) => {
    e.preventDefault();
    showPage('facultyLogin');
});
backFromFacultyLogin.addEventListener('click', () => showPage('roleSelection'));
backFromFacultyForgot.addEventListener('click', () => showPage('facultyLogin'));
backFromFacultySignup.addEventListener('click', () => showPage('roleSelection'));

facultyCreateBtn.addEventListener('click', () => showFacultySection('create'));
facultyManageBtn.addEventListener('click', () => showFacultySection('manage'));
facultyAttendanceBtn.addEventListener('click', () => showFacultySection('attendance'));
facultyLogoutBtn.addEventListener('click', handleLogout);

facultyCreateEventForm.addEventListener('submit', handleCreateEvent);

// Student Event Listeners
studentLoginForm.addEventListener('submit', handleStudentLogin);
studentForgotForm.addEventListener('submit', handleStudentForgotPassword);
studentSignupForm.addEventListener('submit', handleStudentSignup);
studentForgotLink.addEventListener('click', (e) => {
    e.preventDefault();
    showPage('studentForgotPassword');
});
studentSignupLink.addEventListener('click', (e) => {
    e.preventDefault();
    showPage('studentSignup');
});
studentLoginLink.addEventListener('click', (e) => {
    e.preventDefault();
    showPage('studentLogin');
});
backFromStudentLogin.addEventListener('click', () => showPage('roleSelection'));
backFromStudentForgot.addEventListener('click', () => showPage('studentLogin'));
backFromStudentSignup.addEventListener('click', () => showPage('roleSelection'));

studentExploreBtn.addEventListener('click', () => showStudentSection('explore'));
studentRegisteredBtn.addEventListener('click', () => showStudentSection('registered'));
studentAttendanceRecordBtn.addEventListener('click', () => showStudentSection('attendance'));
studentLogoutBtn.addEventListener('click', handleLogout);

eventSearchInput.addEventListener('input', filterEvents);

resetSuccessBtn.addEventListener('click', () => {
    resetSuccessModal.classList.remove('show');
    if (eventManager.currentRole === 'faculty') {
        showPage('facultyLogin');
    } else {
        showPage('studentLogin');
    }
});

// Close modals
document.querySelectorAll('.close').forEach(closeBtn => {
    closeBtn.addEventListener('click', (e) => {
        e.target.closest('.modal').classList.remove('show');
    });
});

window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
    }
});

// Functions
function showPage(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

    switch (page) {
        case 'roleSelection':
            roleSelectionPage.classList.add('active');
            break;
        case 'facultyLogin':
            facultyLoginPage.classList.add('active');
            break;
        case 'facultyForgotPassword':
            facultyForgotPasswordPage.classList.add('active');
            break;
        case 'facultySignup':
            facultySignupPage.classList.add('active');
            break;
        case 'studentLogin':
            studentLoginPage.classList.add('active');
            break;
        case 'studentForgotPassword':
            studentForgotPasswordPage.classList.add('active');
            break;
        case 'studentSignup':
            studentSignupPage.classList.add('active');
            break;
        case 'facultyDashboard':
            facultyDashboardPage.classList.add('active');
            facultyName.textContent = eventManager.currentUser.username;
            facultyDept.textContent = eventManager.currentUser.department;
            showFacultySection('create');
            break;
        case 'studentDashboard':
            studentDashboardPage.classList.add('active');
            studentName.textContent = eventManager.currentUser.fullName;
            studentRoll.textContent = eventManager.currentUser.username;
            showStudentSection('explore');
            break;
    }
}

function showFacultySection(section) {
    facultyCreateSection.classList.remove('active');
    facultyManageSection.classList.remove('active');
    facultyAttendanceSection.classList.remove('active');

    facultyCreateBtn.classList.remove('active');
    facultyManageBtn.classList.remove('active');
    facultyAttendanceBtn.classList.remove('active');

    if (section === 'create') {
        facultyCreateSection.classList.add('active');
        facultyCreateBtn.classList.add('active');
    } else if (section === 'manage') {
        facultyManageSection.classList.add('active');
        facultyManageBtn.classList.add('active');
        loadFacultyEvents();
    } else if (section === 'attendance') {
        facultyAttendanceSection.classList.add('active');
        facultyAttendanceBtn.classList.add('active');
        loadFacultyAttendanceRecords();
    }
}

function showStudentSection(section) {
    studentExploreSection.classList.remove('active');
    studentRegisteredSection.classList.remove('active');
    studentAttendanceRecordSection.classList.remove('active');

    studentExploreBtn.classList.remove('active');
    studentRegisteredBtn.classList.remove('active');
    studentAttendanceRecordBtn.classList.remove('active');

    if (section === 'explore') {
        studentExploreSection.classList.add('active');
        studentExploreBtn.classList.add('active');
        loadAvailableEvents();
    } else if (section === 'registered') {
        studentRegisteredSection.classList.add('active');
        studentRegisteredBtn.classList.add('active');
        loadRegisteredEvents();
    } else if (section === 'attendance') {
        studentAttendanceRecordSection.classList.add('active');
        studentAttendanceRecordBtn.classList.add('active');
        loadStudentAttendanceRecords();
    }
}

function handleFacultyLogin(e) {
    e.preventDefault();

    const username = document.getElementById('facultyUsername').value;
    const password = document.getElementById('facultyPassword').value;

    const result = eventManager.loginFacultyUser(username, password);

    if (result.success) {
        facultyLoginForm.reset();
        showPage('facultyDashboard');
    } else {
        alert(result.message);
    }
}

function handleFacultyForgotPassword(e) {
    e.preventDefault();

    const usernameOrEmail = document.getElementById('facultyForgotUsername').value;
    const result = eventManager.resetFacultyPassword(usernameOrEmail);

    if (result.success) {
        showResetSuccessModal(`Password reset successful!\n\nTemporary Password: ${result.tempPassword}\n\nEmail: ${result.user.email}\n\nPlease use this temporary password to login and then change it.`);
        document.getElementById('facultyForgotForm').reset();
    } else {
        alert('Username or email not found!');
    }
}

function handleFacultySignup(e) {
    e.preventDefault();

    const username = document.getElementById('facultySignupUsername').value;
    const email = document.getElementById('facultySignupEmail').value;
    const department = document.getElementById('facultySignupDept').value;
    const password = document.getElementById('facultySignupPassword').value;
    const confirmPassword = document.getElementById('facultySignupConfirmPassword').value;

    if (password !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }

    const result = eventManager.registerFacultyUser(username, email, department, password);

    if (result.success) {
        alert(result.message);
        facultySignupForm.reset();
        showPage('facultyLogin');
    } else {
        alert(result.message);
    }
}

function handleStudentLogin(e) {
    e.preventDefault();

    const username = document.getElementById('studentUsername').value;
    const password = document.getElementById('studentPassword').value;

    const result = eventManager.loginStudentUser(username, password);

    if (result.success) {
        studentLoginForm.reset();
        showPage('studentDashboard');
    } else {
        alert(result.message);
    }
}

function handleStudentForgotPassword(e) {
    e.preventDefault();

    const usernameOrEmail = document.getElementById('studentForgotUsername').value;
    const result = eventManager.resetStudentPassword(usernameOrEmail);

    if (result.success) {
        showResetSuccessModal(`Password reset successful!\n\nTemporary Password: ${result.tempPassword}\n\nEmail: ${result.user.email}\n\nPlease use this temporary password to login and then change it.`);
        document.getElementById('studentForgotForm').reset();
    } else {
        alert('Username or email not found!');
    }
}

function handleStudentSignup(e) {
    e.preventDefault();

    const username = document.getElementById('studentSignupUsername').value;
    const email = document.getElementById('studentSignupEmail').value;
    const fullName = document.getElementById('studentSignupName').value;
    const department = document.getElementById('studentSignupDept').value;
    const password = document.getElementById('studentSignupPassword').value;
    const confirmPassword = document.getElementById('studentSignupConfirmPassword').value;

    if (password !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }

    const result = eventManager.registerStudentUser(username, email, fullName, department, password);

    if (result.success) {
        alert(result.message);
        studentSignupForm.reset();
        showPage('studentLogin');
    } else {
        alert(result.message);
    }
}

function handleLogout() {
    eventManager.logoutUser();
    facultyLoginForm.reset();
    facultyForgotForm.reset();
    facultySignupForm.reset();
    studentLoginForm.reset();}