const apiUrl = '/api/courses';
const courseGrid = document.getElementById('courseGrid');
const courseDetail = document.getElementById('courseDetail');
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.filter-btn');
const loginButton = document.getElementById('loginButton');
const loginPanel = document.getElementById('loginPanel');
const loginUsername = document.getElementById('loginUsername');
const loginSubmit = document.getElementById('loginSubmit');
const loginCancel = document.getElementById('loginCancel');
const loginStatus = document.getElementById('loginStatus');

let courses = [];
let selectedLevel = 'all';
let currentUser = null;
let selectedCourse = null;

async function fetchCourses() {
    try {
        const response = await fetch(apiUrl);
        courses = await response.json();
        renderCourses(courses);
    } catch (error) {
        courseGrid.innerHTML = '<p class="error-message">Unable to load courses. Please try again later.</p>';
        console.error(error);
    }
}

function renderCourses(list) {
    if (list.length === 0) {
        courseGrid.innerHTML = '<p class="error-message">No courses match your search. Try another keyword.</p>';
        return;
    }
    courseGrid.innerHTML = list.map(createCourseCard).join('');
}

function createCourseCard(course) {
    return `
        <article class="course-card" data-course-id="${course.id}" tabindex="0">
            <div class="course-top">
                <span class="badge">${course.level}</span>
                <span class="course-tag">${course.duration}</span>
            </div>
            <h3>${course.title}</h3>
            <p>${course.description}</p>
            <div class="course-meta">
                <span>${course.lessons.length} lessons</span>
                <strong>${course.price}</strong>
            </div>
            <div class="course-info">
                <button class="view-btn" type="button">Explore</button>
            </div>
        </article>
    `;
}

function setupCourseClicks() {
    courseGrid.addEventListener('click', event => {
        const card = event.target.closest('.course-card');
        if (!card) return;
        const courseId = card.dataset.courseId;
        if (!courseId) return;
        fetchCourseDetail(courseId);
        setActiveCard(courseId);
    });

    courseGrid.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        const card = event.target.closest('.course-card');
        if (!card) return;
        event.preventDefault();
        const courseId = card.dataset.courseId;
        if (!courseId) return;
        fetchCourseDetail(courseId);
        setActiveCard(courseId);
    });
}

function setActiveCard(courseId) {
    courseGrid.querySelectorAll('.course-card').forEach(card => {
        card.classList.toggle('active', card.dataset.courseId === courseId);
    });
}

async function fetchCourseDetail(courseId) {
    try {
        const response = await fetch(`${apiUrl}/${courseId}`);
        if (!response.ok) {
            throw new Error('Course not found');
        }
        const course = await response.json();
        selectedCourse = course;
        showCourseDetail(course);
    } catch (error) {
        courseDetail.innerHTML = '<h2>Course detail unavailable</h2><p>Try selecting another course.</p>';
        console.error(error);
    }
}

function showCourseDetail(course) {
    courseDetail.innerHTML = `
        <div class="course-detail-header">
            <div>
                <p class="eyebrow">${course.level} course</p>
                <h2>${course.title}</h2>
                <p>${course.description}</p>
            </div>
            <div class="course-detail-summary">
                <span class="summary-pill">${course.duration}</span>
                <span class="summary-pill">${course.lessons.length} lessons</span>
                <span class="summary-pill">${course.price}</span>
            </div>
        </div>
        <div class="detail-grid">
            <div class="detail-block">
                <h3>What you'll learn</h3>
                <ul class="details-list">
                    ${course.lessons.map(lesson => `<li>${lesson}</li>`).join('')}
                </ul>
            </div>
            <div class="detail-block">
                <h3>Why this course works</h3>
                <ul class="details-list">
                    <li>Interactive lessons built for real conversations.</li>
                    <li>Structured path from beginner to advanced proficiency.</li>
                    <li>Practice drills, quizzes, and real-world examples.</li>
                </ul>
            </div>
        </div>
        <div class="detail-actions">
            <button id="buyButton" class="primary-btn buy-btn" type="button">${currentUser ? 'Buy now' : 'Login to buy'}</button>
            <button id="wishlistButton" class="secondary-btn" type="button">Add to wishlist</button>
            <span id="purchaseStatus" class="purchase-message">${currentUser ? `Logged in as ${currentUser}.` : 'Sign in to unlock the purchase experience.'}</span>
        </div>
    `;

    const buyButton = document.getElementById('buyButton');
    if (buyButton) {
        buyButton.addEventListener('click', () => handleBuy(course));
    }

    const wishlistButton = document.getElementById('wishlistButton');
    if (wishlistButton) {
        wishlistButton.addEventListener('click', () => showToast(`Added “${course.title}” to your wishlist.`));
    }
}

function handleBuy(course) {
    if (!currentUser) {
        openLoginPanel();
        return;
    }
    showToast(`Purchased “${course.title}” successfully!`);
}

function applyFilters() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    const filtered = courses.filter(course => {
        const titleMatch = course.title.toLowerCase().includes(searchTerm);
        const descriptionMatch = course.description.toLowerCase().includes(searchTerm);
        const levelMatch = selectedLevel === 'all' || course.level === selectedLevel;
        return (titleMatch || descriptionMatch) && levelMatch;
    });
    renderCourses(filtered);
}

function setupFilters() {
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            selectedLevel = button.dataset.level;
            applyFilters();
        });
    });

    searchInput.addEventListener('input', applyFilters);
}

function openLoginPanel() {
    loginPanel.classList.remove('hidden');
    loginPanel.setAttribute('aria-hidden', 'false');
    loginUsername.value = '';
    loginUsername.focus();
}

function closeLoginPanel() {
    loginPanel.classList.add('hidden');
    loginPanel.setAttribute('aria-hidden', 'true');
}

function signIn() {
    const username = loginUsername.value.trim();
    if (!username) {
        showToast('Enter a username to continue.');
        return;
    }
    currentUser = username;
    updateLoginStatus();
    closeLoginPanel();
    showToast(`Welcome, ${currentUser}! You can now buy courses.`);
}

function updateLoginStatus() {
    loginButton.textContent = currentUser ? `Signed in as ${currentUser}` : 'Login';
    loginButton.classList.toggle('active', Boolean(currentUser));
    loginStatus.textContent = currentUser ? `Signed in as ${currentUser}` : 'Not signed in';

    const buyButton = document.getElementById('buyButton');
    const purchaseStatus = document.getElementById('purchaseStatus');
    if (buyButton) {
        buyButton.textContent = currentUser ? 'Buy now' : 'Login to buy';
    }
    if (purchaseStatus) {
        purchaseStatus.textContent = currentUser ? `Logged in as ${currentUser}.` : 'Sign in to unlock the purchase experience.';
    }
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3600);
}

function setupLogin() {
    loginButton.addEventListener('click', () => {
        if (!currentUser) {
            openLoginPanel();
            return;
        }
        showToast(`Already signed in as ${currentUser}`);
    });

    loginSubmit.addEventListener('click', signIn);
    loginCancel.addEventListener('click', closeLoginPanel);
    loginPanel.addEventListener('click', event => {
        if (event.target === loginPanel) {
            closeLoginPanel();
        }
    });
}

function showWelcomeToast() {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = 'Welcome! Choose a course and begin your Japanese journey.';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3600);
}

window.addEventListener('load', () => {
    setupFilters();
    setupCourseClicks();
    setupLogin();
    fetchCourses();
});
