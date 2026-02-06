// ===== EmailJS Configuration =====
// IMPORTANT: Replace these with your EmailJS credentials from https://www.emailjs.com
const EMAILJS_CONFIG = {
    publicKey: 'EVD5EKy794e8sH9Gx',      // Get from EmailJS Dashboard > Account > API Keys
    serviceId: 'service_s2b41oc',      // Get from EmailJS Dashboard > Email Services
    templateId: 'template_d21lh6h'     // Get from EmailJS Dashboard > Email Templates
};

// Initialize EmailJS
if (typeof emailjs !== 'undefined') {
    emailjs.init(EMAILJS_CONFIG.publicKey);
}

// ===== Booking Form Handling =====
const bookingForm = document.getElementById('bookingForm');
const successMessage = document.getElementById('successMessage');

if (bookingForm) {
    bookingForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        // Get form data
        const formData = {
            id: Date.now(),
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value || 'Not provided',
            company: document.getElementById('company').value || 'Not provided',
            service: document.getElementById('service').value,
            budget: document.getElementById('budget').value || 'Not specified',
            message: document.getElementById('message').value,
            timeline: document.getElementById('timeline').value || 'Flexible',
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        // Get existing bookings from localStorage
        let bookings = JSON.parse(localStorage.getItem('dotblack_bookings')) || [];

        // Add new booking
        bookings.push(formData);

        // Save to localStorage
        localStorage.setItem('dotblack_bookings', JSON.stringify(bookings));

        // Send email via EmailJS (if configured)
        if (typeof emailjs !== 'undefined' && EMAILJS_CONFIG.publicKey !== 'YOUR_PUBLIC_KEY') {
            try {
                await emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, {
                    from_name: formData.name,
                    from_email: formData.email,
                    phone: formData.phone,
                    company: formData.company,
                    service: formData.service,
                    budget: formData.budget,
                    message: formData.message,
                    timeline: formData.timeline
                });
                console.log('Email sent successfully!');
            } catch (error) {
                console.warn('EmailJS not configured or error occurred:', error);
            }
        }

        // Show success message
        bookingForm.style.display = 'none';
        successMessage.classList.add('show');

        console.log('Booking saved:', formData);
    });
}

// ===== Admin Login Handling =====
const adminLoginForm = document.getElementById('adminLoginForm');
const loginError = document.getElementById('loginError');

// Demo admin credentials (In production, use proper authentication!)
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'dotblack2024'
};

if (adminLoginForm) {
    adminLoginForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
            // Set admin session
            localStorage.setItem('dotblack_admin_session', 'true');
            localStorage.setItem('dotblack_admin_user', username);

            // Redirect to dashboard
            window.location.href = 'dashboard.html';
        } else {
            // Show error
            loginError.classList.add('show');
            loginError.textContent = 'Invalid username or password';
        }
    });
}

// ===== Dashboard Functions =====
function checkAdminSession() {
    const isAdmin = localStorage.getItem('dotblack_admin_session');
    if (!isAdmin && window.location.pathname.includes('dashboard')) {
        window.location.href = 'admin-login.html';
    }
}

function logout() {
    localStorage.removeItem('dotblack_admin_session');
    localStorage.removeItem('dotblack_admin_user');
    window.location.href = 'admin-login.html';
}

function loadBookings() {
    const bookings = JSON.parse(localStorage.getItem('dotblack_bookings')) || [];
    return bookings;
}

function deleteBooking(id) {
    if (confirm('Are you sure you want to delete this booking?')) {
        let bookings = loadBookings();
        bookings = bookings.filter(b => b.id !== id);
        localStorage.setItem('dotblack_bookings', JSON.stringify(bookings));
        renderBookingsTable();
        updateStats();
    }
}

function updateBookingStatus(id, status) {
    let bookings = loadBookings();
    const booking = bookings.find(b => b.id === id);
    if (booking) {
        booking.status = status;
        localStorage.setItem('dotblack_bookings', JSON.stringify(bookings));
        renderBookingsTable();
        updateStats();
    }
}

function renderBookingsTable() {
    const tableBody = document.getElementById('bookingsTableBody');
    if (!tableBody) return;

    const bookings = loadBookings().reverse(); // Latest first

    if (bookings.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    <div class="icon">📭</div>
                    <p>No bookings yet</p>
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = bookings.map(booking => `
        <tr>
            <td><strong>${booking.name}</strong><br><span style="color: rgba(255,255,255,0.5); font-size: 0.8rem;">${booking.email}</span></td>
            <td>${formatService(booking.service)}</td>
            <td>${booking.budget}</td>
            <td>${formatDate(booking.createdAt)}</td>
            <td><span class="status-badge ${booking.status}">${booking.status}</span></td>
            <td>
                <div class="action-btns">
                    <button class="action-btn view" onclick="viewBooking(${booking.id})">View</button>
                    <select onchange="updateBookingStatus(${booking.id}, this.value)" style="padding: 0.3rem; border-radius: 6px; background: rgba(0,0,0,0.4); border: 1px solid rgba(217,70,239,0.2); color: #fff; font-size: 0.75rem;">
                        <option value="pending" ${booking.status === 'pending' ? 'selected' : ''}>Pending</option>
                        <option value="confirmed" ${booking.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                        <option value="completed" ${booking.status === 'completed' ? 'selected' : ''}>Completed</option>
                    </select>
                    <button class="action-btn delete" onclick="deleteBooking(${booking.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function viewBooking(id) {
    const bookings = loadBookings();
    const booking = bookings.find(b => b.id === id);

    if (booking) {
        alert(`
📋 Booking Details

Name: ${booking.name}
Email: ${booking.email}
Phone: ${booking.phone}
Company: ${booking.company}

Service: ${formatService(booking.service)}
Budget: ${booking.budget}
Timeline: ${booking.timeline}

Message:
${booking.message}

Status: ${booking.status.toUpperCase()}
Submitted: ${formatDate(booking.createdAt)}
        `);
    }
}

function updateStats() {
    const bookings = loadBookings();

    const totalBookings = document.getElementById('totalBookings');
    const pendingCount = document.getElementById('pendingCount');
    const confirmedCount = document.getElementById('confirmedCount');
    const completedCount = document.getElementById('completedCount');

    if (totalBookings) totalBookings.textContent = bookings.length;
    if (pendingCount) pendingCount.textContent = bookings.filter(b => b.status === 'pending').length;
    if (confirmedCount) confirmedCount.textContent = bookings.filter(b => b.status === 'confirmed').length;
    if (completedCount) completedCount.textContent = bookings.filter(b => b.status === 'completed').length;
}

function formatService(service) {
    const serviceMap = {
        'short-starter': 'Starter Reels',
        'short-growth': 'Growth Reels',
        'short-pro': 'Pro Reels',
        'yt-starter': 'YT Starter',
        'yt-growth': 'YT Growth',
        'yt-pro': 'YT Pro',
        'design-lite': 'Design Lite',
        'design-growth': 'Design Growth',
        'design-combo': 'Design + Video',
        'custom': 'Custom Project'
    };
    return serviceMap[service] || service;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

// Initialize dashboard if on dashboard page
if (window.location.pathname.includes('dashboard')) {
    checkAdminSession();
    renderBookingsTable();
    updateStats();
}
