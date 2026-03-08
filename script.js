// Barber Schedule Management
let appointments = [];
let currentEditingId = null;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    setDefaultDate();
    generateTimeSlots();
    loadSchedule();
});

function setDefaultDate() {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    document.getElementById('dateInput').value = `${yyyy}-${mm}-${dd}`;
}

function generateTimeSlots() {
    const timeSelect = document.getElementById('clientTime');
    const times = [];
    
    // Morning: 8 AM - 12 PM
    for (let i = 8; i < 12; i++) {
        times.push(`${String(i).padStart(2, '0')}:00`);
        times.push(`${String(i).padStart(2, '0')}:30`);
    }
    
    // Afternoon: 1 PM - 5 PM
    for (let i = 13; i < 17; i++) {
        times.push(`${String(i).padStart(2, '0')}:00`);
        times.push(`${String(i).padStart(2, '0')}:30`);
    }
    
    times.forEach(time => {
        const option = document.createElement('option');
        option.value = time;
        option.textContent = formatTime(time);
        timeSelect.appendChild(option);
    });
}

function formatTime(time24) {
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
    return `${displayHour}:${minutes} ${ampm}`;
}

function addAppointment() {
    currentEditingId = null;
    document.getElementById('clientName').value = '';
    document.getElementById('clientTime').value = '08:00';
    document.getElementById('clientService').value = 'Haircut';
    document.getElementById('clientDuration').value = '30';
    document.getElementById('clientPhone').value = '';
    document.getElementById('modalTitle').textContent = 'Add Appointment';
    document.getElementById('modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('modal').classList.add('hidden');
}

function saveAppointment() {
    const name = document.getElementById('clientName').value.trim();
    const time = document.getElementById('clientTime').value;
    const service = document.getElementById('clientService').value;
    const duration = document.getElementById('clientDuration').value;
    const phone = document.getElementById('clientPhone').value.trim();
    const date = document.getElementById('dateInput').value;

    if (!name || !date) {
        alert('Please enter client name and select a date');
        return;
    }

    if (currentEditingId) {
        // Update existing appointment
        const appt = appointments.find(a => a.id === currentEditingId);
        if (appt) {
            appt.name = name;
            appt.time = time;
            appt.service = service;
            appt.duration = duration;
            appt.phone = phone;
            appt.date = date;
        }
    } else {
        // Create new appointment
        const appointment = {
            id: Date.now() + Math.random(),
            name,
            time,
            service,
            duration: parseInt(duration),
            phone,
            date,
            status: 'scheduled' // scheduled, completed, cancelled
        };
        appointments.push(appointment);
    }

    saveToLocalStorage();
    renderSchedule();
    closeModal();
}

function renderSchedule() {
    const date = document.getElementById('dateInput').value;
    const dayAppointments = appointments.filter(a => a.date === date).sort((a, b) => a.time.localeCompare(b.time));
    
    const morningSlots = document.getElementById('morningSlots');
    const afternoonSlots = document.getElementById('afternoonSlots');
    morningSlots.innerHTML = '';
    afternoonSlots.innerHTML = '';

    // Generate all time slots
    const allTimes = [];
    for (let i = 8; i < 12; i++) {
        allTimes.push(`${String(i).padStart(2, '0')}:00`);
        allTimes.push(`${String(i).padStart(2, '0')}:30`);
    }
    for (let i = 13; i < 17; i++) {
        allTimes.push(`${String(i).padStart(2, '0')}:00`);
        allTimes.push(`${String(i).padStart(2, '0')}:30`);
    }

    // Render morning slots
    allTimes.slice(0, 8).forEach(timeSlot => {
        const slot = document.createElement('div');
        slot.className = 'time-slot p-4 hover:bg-slate-50 transition';
        
        const timeLabel = document.createElement('div');
        timeLabel.className = 'text-sm font-semibold text-slate-600 mb-2';
        timeLabel.textContent = formatTime(timeSlot);
        slot.appendChild(timeLabel);

        const appointmentsAtTime = dayAppointments.filter(a => a.time === timeSlot);
        if (appointmentsAtTime.length > 0) {
            appointmentsAtTime.forEach(appt => {
                const apptEl = document.createElement('div');
                apptEl.className = `appointment ${appt.status}`;
                apptEl.innerHTML = `<strong>${appt.name}</strong><br><small>${appt.service}</small>`;
                apptEl.onclick = (e) => {
                    e.stopPropagation();
                    showAppointmentDetails(appt);
                };
                slot.appendChild(apptEl);
            });
        } else {
            const emptyEl = document.createElement('div');
            emptyEl.className = 'text-xs text-slate-400';
            emptyEl.textContent = 'Available';
            slot.appendChild(emptyEl);
        }

        morningSlots.appendChild(slot);
    });

    // Render afternoon slots
    allTimes.slice(8).forEach(timeSlot => {
        const slot = document.createElement('div');
        slot.className = 'time-slot p-4 hover:bg-slate-50 transition';
        
        const timeLabel = document.createElement('div');
        timeLabel.className = 'text-sm font-semibold text-slate-600 mb-2';
        timeLabel.textContent = formatTime(timeSlot);
        slot.appendChild(timeLabel);

        const appointmentsAtTime = dayAppointments.filter(a => a.time === timeSlot);
        if (appointmentsAtTime.length > 0) {
            appointmentsAtTime.forEach(appt => {
                const apptEl = document.createElement('div');
                apptEl.className = `appointment ${appt.status}`;
                apptEl.innerHTML = `<strong>${appt.name}</strong><br><small>${appt.service}</small>`;
                apptEl.onclick = (e) => {
                    e.stopPropagation();
                    showAppointmentDetails(appt);
                };
                slot.appendChild(apptEl);
            });
        } else {
            const emptyEl = document.createElement('div');
            emptyEl.className = 'text-xs text-slate-400';
            emptyEl.textContent = 'Available';
            slot.appendChild(emptyEl);
        }

        afternoonSlots.appendChild(slot);
    });

    updateStats();
}

function showAppointmentDetails(appointment) {
    currentEditingId = appointment.id;
    const details = document.getElementById('appointmentDetails');
    details.innerHTML = `
        <div><strong>Name:</strong> ${appointment.name}</div>
        <div><strong>Time:</strong> ${formatTime(appointment.time)}</div>
        <div><strong>Service:</strong> ${appointment.service}</div>
        <div><strong>Duration:</strong> ${appointment.duration} minutes</div>
        <div><strong>Phone:</strong> ${appointment.phone || 'N/A'}</div>
        <div><strong>Status:</strong> <span class="capitalize font-semibold">${appointment.status}</span></div>
    `;
    document.getElementById('detailsModal').classList.remove('hidden');
}

function closeDetailsModal() {
    document.getElementById('detailsModal').classList.add('hidden');
    currentEditingId = null;
}

function markComplete() {
    const appt = appointments.find(a => a.id === currentEditingId);
    if (appt) {
        appt.status = 'completed';
        saveToLocalStorage();
        renderSchedule();
        closeDetailsModal();
    }
}

function cancelAppointment() {
    const appt = appointments.find(a => a.id === currentEditingId);
    if (appt) {
        appt.status = 'cancelled';
        saveToLocalStorage();
        renderSchedule();
        closeDetailsModal();
    }
}

function updateStats() {
    const date = document.getElementById('dateInput').value;
    const dayAppointments = appointments.filter(a => a.date === date);
    
    const total = dayAppointments.length;
    const completed = dayAppointments.filter(a => a.status === 'completed').length;
    const scheduled = dayAppointments.filter(a => a.status === 'scheduled').length;
    const cancelled = dayAppointments.filter(a => a.status === 'cancelled').length;

    document.getElementById('totalCount').textContent = total;
    document.getElementById('completedCount').textContent = completed;
    document.getElementById('scheduledCount').textContent = scheduled;
    document.getElementById('cancelledCount').textContent = cancelled;
}

function clearAllAppointments() {
    if (confirm('Are you sure you want to clear all appointments for this day?')) {
        const date = document.getElementById('dateInput').value;
        appointments = appointments.filter(a => a.date !== date);
        saveToLocalStorage();
        renderSchedule();
    }
}

function saveToLocalStorage() {
    localStorage.setItem('barberAppointments', JSON.stringify(appointments));
}

function loadSchedule() {
    const stored = localStorage.getItem('barberAppointments');
    if (stored) {
        appointments = JSON.parse(stored);
    }
    renderSchedule();
}

// Refresh schedule when date changes
document.getElementById('dateInput')?.addEventListener('change', renderSchedule);