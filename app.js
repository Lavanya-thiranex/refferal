// REPLACE THIS WITH YOUR GOOGLE APPS SCRIPT WEB APP URL
// e.g., "https://script.google.com/macros/s/AKfycb.../exec"
const API_URL = "https://script.google.com/macros/s/AKfycbwgmfmZOjvzda_RU5mkNVhOLrA-Yqt7FXsRxrwnZtmpdLqjI5DUg6u_kH8EtwSqDrOvmw/exec";

window.addEventListener('DOMContentLoaded', async () => {
    try {
        if (API_URL === "YOUR_GOOGLE_SCRIPT_URL_HERE") return;
        const response = await fetch(`${API_URL}?action=get_settings`);
        const result = await response.json();

        if (result.status === 'success') {
            const domainSelect = document.getElementById('domain');
            domainSelect.innerHTML = '<option value="" disabled selected>Select a domain</option>';
            result.data.domains.forEach(d => {
                const opt = document.createElement('option');
                opt.value = d;
                opt.textContent = d;
                domainSelect.appendChild(opt);
            });

        }
    } catch (e) {
        console.error("Could not load settings:", e);
        document.getElementById('domain').innerHTML = '<option value="" disabled selected>Error loading domains</option>';
    }

    // Prefill referral code from URL if it exists
    const urlParams = new URLSearchParams(window.location.search);
    const refCode = urlParams.get('ref');
    if (refCode) {
        const referrerInput = document.getElementById('referrer');
        if (referrerInput) {
            referrerInput.value = refCode;
            referrerInput.readOnly = true;
            referrerInput.style.background = 'rgba(0,0,0,0.05)';
            referrerInput.style.color = 'var(--primary)';
            referrerInput.style.fontWeight = 'bold';
        }
    }
});

document.getElementById('registrationForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('span');
    const loader = submitBtn.querySelector('.loader');
    const statusMsg = document.getElementById('statusMessage');

    const formData = new FormData(e.target);
    const data = new URLSearchParams();
    data.append('action', 'register');
    for (const [key, value] of formData.entries()) {
        data.append(key, value);
    }
    // Set a default status of Registered for new registrations
    data.append('status', 'Registered');

    submitBtn.disabled = true;
    btnText.textContent = 'Submitting...';
    loader.classList.remove('hidden');
    statusMsg.classList.add('hidden');

    try {
        if (API_URL === "YOUR_GOOGLE_SCRIPT_URL_HERE") {
            throw new Error("Please replace YOU_GOOGLE_SCRIPT_URL_HERE with your actual Google Script URL in app.js");
        }

        const response = await fetch(API_URL, {
            method: 'POST',
            body: data
        });

        const result = await response.json();

        if (result.status === 'success') {
            statusMsg.textContent = 'Registration successful! Welcome to Thiranex.';
            statusMsg.className = 'status-message success';
            statusMsg.classList.remove('hidden');
            e.target.reset();
        } else {
            throw new Error(result.message || 'Registration failed');
        }
    } catch (error) {
        statusMsg.textContent = error.message;
        statusMsg.className = 'status-message error';
        statusMsg.classList.remove('hidden');
    } finally {
        submitBtn.disabled = false;
        btnText.textContent = 'Submit Application';
        loader.classList.add('hidden');
    }
});
