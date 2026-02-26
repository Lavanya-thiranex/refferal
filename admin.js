// REPLACE THIS WITH YOUR GOOGLE APPS SCRIPT WEB APP URL
const API_URL = "https://script.google.com/macros/s/AKfycbwgmfmZOjvzda_RU5mkNVhOLrA-Yqt7FXsRxrwnZtmpdLqjI5DUg6u_kH8EtwSqDrOvmw/exec";

// DOM Elements
const authView = document.getElementById('authView');
const dashboardView = document.getElementById('dashboardView');
const loginBtn = document.getElementById('loginBtn');
const passwordInput = document.getElementById('adminPassword');
const authError = document.getElementById('authError');
const tableBody = document.getElementById('tableBody');
const totalCount = document.getElementById('totalCount');
const refreshBtn = document.getElementById('refreshBtn');
const logoutBtn = document.getElementById('logoutBtn');
const loginText = loginBtn.querySelector('span');
let currentPassword = '';
let currentEmail = '';
let currentRole = '';
let currentRefCode = '';
// Check if already logged in via sessionStorage
if (sessionStorage.getItem('adminPassword')) {
    currentPassword = sessionStorage.getItem('adminPassword');
    currentEmail = sessionStorage.getItem('adminEmail') || '';
    loadDashboard();
}

loginBtn.addEventListener('click', () => {
    const pwd = passwordInput.value.trim();
    const email = document.getElementById('adminEmail').value.trim();
    if (!pwd) return;

    currentPassword = pwd;
    currentEmail = email;
    loadDashboard();
});

passwordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        loginBtn.click();
    }
});

refreshBtn.addEventListener('click', loadDashboard);

logoutBtn.addEventListener('click', () => {
    sessionStorage.removeItem('adminPassword');
    sessionStorage.removeItem('adminEmail');
    currentPassword = '';
    currentEmail = '';
    currentRefCode = '';
    passwordInput.value = '';
    document.getElementById('adminEmail').value = '';
    dashboardView.classList.add('hidden');
    authView.classList.remove('hidden');

    // Reset tabs
    document.getElementById('registrationsSection').classList.remove('hidden');
    document.getElementById('superAdminSettings').classList.add('hidden');
    const paymentReqSec = document.getElementById('paymentRequestsSection');
    if (paymentReqSec) paymentReqSec.classList.add('hidden');
    document.getElementById('viewRegistrationsBtn').className = 'submit-btn';
    document.getElementById('viewSettingsBtn').className = 'secondary-btn';
    const reqBtn = document.getElementById('viewPaymentRequestsBtn');
    if (reqBtn) reqBtn.className = 'secondary-btn';
    document.getElementById('dashboardTitle').textContent = 'Registrations Dashboard';
});

// Tab Toggles
document.getElementById('viewRegistrationsBtn')?.addEventListener('click', () => {
    document.getElementById('registrationsSection').classList.remove('hidden');
    document.getElementById('superAdminSettings').classList.add('hidden');
    document.getElementById('paymentRequestsSection')?.classList.add('hidden');
    document.getElementById('viewRegistrationsBtn').className = 'submit-btn';
    document.getElementById('viewRegistrationsBtn').style.padding = '0.6rem 1.5rem';
    document.getElementById('viewSettingsBtn').className = 'secondary-btn';
    document.getElementById('viewSettingsBtn').style.padding = '0.6rem 1.5rem';
    document.getElementById('viewPaymentRequestsBtn').className = 'secondary-btn';
    document.getElementById('viewPaymentRequestsBtn').style.padding = '0.6rem 1.5rem';
    document.getElementById('dashboardTitle').textContent = 'Registrations Dashboard';
});

document.getElementById('viewSettingsBtn')?.addEventListener('click', () => {
    document.getElementById('registrationsSection').classList.add('hidden');
    document.getElementById('superAdminSettings').classList.remove('hidden');
    document.getElementById('paymentRequestsSection')?.classList.add('hidden');
    document.getElementById('viewSettingsBtn').className = 'submit-btn';
    document.getElementById('viewSettingsBtn').style.padding = '0.6rem 1.5rem';
    document.getElementById('viewRegistrationsBtn').className = 'secondary-btn';
    document.getElementById('viewRegistrationsBtn').style.padding = '0.6rem 1.5rem';
    document.getElementById('viewPaymentRequestsBtn').className = 'secondary-btn';
    document.getElementById('viewPaymentRequestsBtn').style.padding = '0.6rem 1.5rem';
    document.getElementById('dashboardTitle').textContent = 'Admin Settings';
});

document.getElementById('viewPaymentRequestsBtn')?.addEventListener('click', () => {
    document.getElementById('registrationsSection').classList.add('hidden');
    document.getElementById('superAdminSettings').classList.add('hidden');
    document.getElementById('paymentRequestsSection').classList.remove('hidden');
    document.getElementById('viewPaymentRequestsBtn').className = 'submit-btn';
    document.getElementById('viewPaymentRequestsBtn').style.padding = '0.6rem 1.5rem';
    document.getElementById('viewRegistrationsBtn').className = 'secondary-btn';
    document.getElementById('viewRegistrationsBtn').style.padding = '0.6rem 1.5rem';
    document.getElementById('viewSettingsBtn').className = 'secondary-btn';
    document.getElementById('viewSettingsBtn').style.padding = '0.6rem 1.5rem';
    document.getElementById('dashboardTitle').textContent = 'Payment Requests';
});

async function loadDashboard() {
    loginText.textContent = 'Verifying...';
    loginBtn.disabled = true;
    authError.classList.add('hidden');
    refreshBtn.textContent = 'Refreshing...';

    try {
        if (API_URL === "YOUR_GOOGLE_SCRIPT_URL_HERE") {
            throw new Error("Please replace YOUR_GOOGLE_SCRIPT_URL_HERE with your Google Script URL in admin.js");
        }

        let pwdPayload = currentPassword;
        if (currentEmail) {
            pwdPayload = JSON.stringify({ email: currentEmail, pwd: currentPassword, isSuper: false });
        } else {
            pwdPayload = JSON.stringify({ pwd: currentPassword, isSuper: true });
        }

        const url = `${API_URL}?action=get_registrations&password=${encodeURIComponent(pwdPayload)}`;
        const response = await fetch(url);
        const result = await response.json();

        if (result.status === 'success') {
            sessionStorage.setItem('adminPassword', currentPassword);
            sessionStorage.setItem('adminEmail', currentEmail);
            currentRole = result.role;
            authView.classList.add('hidden');
            dashboardView.classList.remove('hidden');

            renderTable(result.data, result.upiMap);

            if (result.role !== 'superadmin' && result.upi) {
                const upiInput = document.getElementById('adminUpiInput');
                if (upiInput) upiInput.value = result.upi;
            }

            // Check super admin role
            const tabsSection = document.getElementById('superAdminTabs');
            const superAdminSettings = document.getElementById('superAdminSettings');
            if (result.role === 'superadmin') {
                tabsSection.classList.remove('hidden');
                // Ensure default view is Registration
                document.getElementById('registrationsSection').classList.remove('hidden');
                superAdminSettings.classList.add('hidden');
                document.getElementById('paymentRequestsSection')?.classList.add('hidden');

                loadSettings();
                loadAdmins();
            } else {
                tabsSection.classList.add('hidden');
                superAdminSettings.classList.add('hidden');
                document.getElementById('paymentRequestsSection')?.classList.add('hidden');
                document.getElementById('registrationsSection').classList.remove('hidden');
            }

            // Handle unique Referral codes layout
            const refSection = document.getElementById('referralSection');
            if (result.refCode) {
                currentRefCode = result.refCode;
                refSection.classList.remove('hidden');

                // Construct the link automatically based on current URL
                let baseUrl = window.location.href.split('?')[0].replace('admin.html', 'index.html');
                document.getElementById('referralLinkInput').value = `${baseUrl}?ref=${result.refCode}`;
            } else {
                refSection.classList.add('hidden');
            }

        } else {
            throw new Error(result.message || 'Unauthorized');
        }
    } catch (error) {
        authError.textContent = error.message;
        authError.classList.remove('hidden');
        sessionStorage.removeItem('adminPassword');
        sessionStorage.removeItem('adminEmail');
        dashboardView.classList.add('hidden');
        authView.classList.remove('hidden');
    } finally {
        loginText.textContent = 'Login';
        loginBtn.disabled = false;
        refreshBtn.textContent = 'Refresh Data';
    }
}

function renderTable(data, upiMap = {}) {
    if (!data || data.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center">No registrations found</td></tr>';
        totalCount.textContent = '0';
        const ptb = document.getElementById('paymentTableBody');
        if (ptb) ptb.innerHTML = '<tr><td colspan="9" style="text-align:center">No payment requests found</td></tr>';
        return;
    }

    totalCount.textContent = data.length;
    tableBody.innerHTML = '';
    const paymentTableBody = document.getElementById('paymentTableBody');
    if (paymentTableBody) paymentTableBody.innerHTML = '';
    let hasPaymentRequests = false;

    let totalAvailable = 0;
    let totalEarned = 0;

    const reversedData = [...data].reverse();

    reversedData.forEach(row => {
        const tr = document.createElement('tr');

        const timestamp = row['Timestamp'] || '-';
        const name = row['Name'] || '-';
        const email = row['Email'] || '-';
        const phone = row['Phone'] || '-';
        const domain = row['Domain'] || '-';
        const referrer = row['Referrer'] || '-';
        const rawStatus = row['Status'] || 'Registered';
        const internId = row['Intern ID'] != null ? row['Intern ID'] : '';
        const feeAmount = row['Fee'] != null ? row['Fee'] : '';
        const rowIndex = row['_rowIndex'];

        // Format timestamp safely
        let dateObj = new Date(timestamp);
        let dateStr = isNaN(dateObj.getTime()) ? timestamp : dateObj.toLocaleString();

        let internIdHtml = '';
        if (currentRole === 'superadmin') {
            internIdHtml = `
                <input type="text" value="${internId}" placeholder="Enter ID" onblur="updateRowId(${rowIndex}, this.value, this)" style="width: 100px; padding: 4px; border-radius: 4px; border: 1px solid var(--border); background: rgba(255,255,255,0.9); font-family: inherit; font-size: 0.85rem; color: var(--text-main);">
            `;
        } else {
            internIdHtml = `<strong>${internId || '-'}</strong>`;
        }

        let statusHtml = `<span>${rawStatus}</span>`;
        if (currentRole === 'superadmin') {
            statusHtml = `
                <select onchange="updateRowStatus(${rowIndex}, this.value, this)" style="padding: 4px; border-radius: 4px; border: 1px solid var(--border); background: rgba(255,255,255,0.9); font-family: inherit; font-size: 0.85rem; cursor: pointer; color: var(--text-main);">
                    <option value="Registered" ${rawStatus === 'Registered' ? 'selected' : ''}>Registered</option>
                    <option value="ID Created" ${rawStatus === 'ID Created' ? 'selected' : ''}>ID Created</option>
                    <option value="Task done" ${rawStatus === 'Task done' ? 'selected' : ''}>Task done</option>
                    <option value="Payment Completed" ${rawStatus === 'Payment Completed' ? 'selected' : ''}>Payment Completed</option>
                    <option value="Completed" ${rawStatus === 'Completed' ? 'selected' : ''}>Completed</option>
                    <option value="Referral amount added to wallet" ${rawStatus === 'Referral amount added to wallet' ? 'selected' : ''}>Referral amount added to wallet</option>
                    <option value="Payout Requested" ${rawStatus === 'Payout Requested' ? 'selected' : ''}>Payout Requested</option>
                    <option value="Payout Processed" ${rawStatus === 'Payout Processed' ? 'selected' : ''}>Payout Processed</option>
                </select>
            `;
        } else {
            let requestBtnHtml = '';
            if (rawStatus === 'Completed' || rawStatus === 'Referral amount added to wallet') {
                requestBtnHtml = `<button onclick="requestPayout(${rowIndex}, this)" style="margin-left: 10px; padding: 4px 8px; border-radius: 4px; background: var(--primary); color: white; border: none; font-size: 0.8rem; cursor: pointer; font-family: inherit;">Request Payout</button>`;
            }

            let bgColor = 'transparent';
            let textColor = 'var(--text-main)';
            let borderColor = 'var(--border)';
            if (rawStatus === 'Payout Requested') {
                bgColor = 'rgba(245, 158, 11, 0.15)'; // Orange/Amber
                textColor = '#d97706';
                borderColor = 'rgba(245, 158, 11, 0.3)';
            } else if (rawStatus === 'Payout Processed') {
                bgColor = 'rgba(16, 185, 129, 0.15)'; // Green
                textColor = 'var(--success)';
                borderColor = 'rgba(16, 185, 129, 0.3)';
            } else if (rawStatus === 'Completed' || rawStatus === 'Referral amount added to wallet') {
                bgColor = 'rgba(37, 99, 235, 0.1)'; // Blue
                textColor = 'var(--primary)';
                borderColor = 'rgba(37, 99, 235, 0.2)';
            }

            statusHtml = `<span style="padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; background: ${bgColor}; color: ${textColor}; border: 1px solid ${borderColor}; font-weight: 600;">${rawStatus}</span>${requestBtnHtml}`;
        }

        let feeHtml = '';
        if (currentRole === 'superadmin') {
            feeHtml = `
                <input type="number" value="${feeAmount}" placeholder="Fee (₹)" onblur="updateRowFee(${rowIndex}, this.value, this)" style="width: 80px; padding: 4px; border-radius: 4px; border: 1px solid var(--border); background: rgba(255,255,255,0.9); font-family: inherit; font-size: 0.85rem; color: var(--text-main);">
            `;
        } else {
            const parsedFee = parseFloat(feeAmount) || 0;
            const comm = parsedFee * 0.20;
            if (comm > 0) {
                feeHtml = `<strong>₹${parsedFee}</strong> <br><small style="color: var(--success); font-weight: bold;">+₹${comm.toFixed(2)}</small>`;
                if (rawStatus === 'Completed' || rawStatus === 'Referral amount added to wallet') {
                    totalAvailable += comm;
                    totalEarned += comm;
                } else if (rawStatus === 'Payout Requested' || rawStatus === 'Payout Processed') {
                    totalEarned += comm;
                }
            } else {
                feeHtml = '-';
            }
        }

        let referrerHtml = `<strong>${referrer}</strong>`;
        let qrHtml = `<td>-</td>`;

        if (currentRole === 'superadmin') {
            const upi = upiMap[referrer] || '';
            if (upi) {
                referrerHtml += `<br><small style="color: var(--text-muted);">${upi}</small>`;
                const parsedFee = parseFloat(feeAmount) || 0;
                const comm = parsedFee * 0.20;
                if (comm > 0) {
                    const qrData = `upi://pay?pa=${encodeURIComponent(upi)}&pn=Referrer&am=${comm}&cu=INR`;
                    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(qrData)}`;
                    qrHtml = `<td><img src="${qrUrl}" alt="UPI QR" style="width: 80px; height: 80px; border-radius: 8px; border: 1px solid var(--border);"></td>`;
                } else {
                    qrHtml = `<td>No Payout</td>`;
                }
            } else {
                qrHtml = `<td>No UPI</td>`;
            }
        }

        tr.innerHTML = `
                <td>${dateStr}</td>
                <td><strong>${name}</strong></td>
                <td>${email}</td>
                <td>${phone}</td>
                <td><span style="background: rgba(37, 99, 235, 0.1); color: var(--primary); padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; border: 1px solid rgba(37, 99, 235, 0.2);">${domain}</span></td>
                <td>${referrerHtml}</td>
                <td>${internIdHtml}</td>
                <td>${feeHtml}</td>
                <td>${statusHtml}</td>
                `;

        tableBody.appendChild(tr);
        if (paymentTableBody && (rawStatus === 'Payout Requested' || rawStatus === 'Payout Processed')) {
            const ptr = document.createElement('tr');
            ptr.innerHTML = tr.innerHTML + (currentRole === 'superadmin' ? qrHtml : '');
            paymentTableBody.appendChild(ptr);
            hasPaymentRequests = true;
        }
    });

    if (paymentTableBody && !hasPaymentRequests) {
        paymentTableBody.innerHTML = `<tr><td colspan="${currentRole === 'superadmin' ? 10 : 9}" style="text-align:center">No payment requests found</td></tr>`;
    }

    if (currentRole === 'admin') {
        const walletAvail = document.getElementById('walletAvailable');
        const walletEarn = document.getElementById('walletEarned');
        if (walletAvail) walletAvail.textContent = '₹' + totalAvailable.toFixed(2);
        if (walletEarn) walletEarn.textContent = '₹' + totalEarned.toFixed(2);
    }
}

async function updateRowFee(rowIndex, newFee, inputElement) {
    const originalValue = inputElement.defaultValue;
    if (newFee === originalValue) return;

    inputElement.disabled = true;
    try {
        const data = new URLSearchParams();
        data.append('action', 'update_fee');
        data.append('password', currentPassword);
        data.append('rowIndex', rowIndex);
        data.append('fee', newFee);

        const response = await fetch(API_URL, {
            method: 'POST',
            body: data
        });

        const result = await response.json();
        if (result.status !== 'success') {
            throw new Error(result.message);
        }
        inputElement.defaultValue = newFee;
    } catch (error) {
        alert('Failed to update Fee: ' + error.message);
        inputElement.value = originalValue;
    } finally {
        inputElement.disabled = false;
    }
}

async function updateRowId(rowIndex, newId, inputElement) {
    const originalValue = inputElement.defaultValue;
    if (newId === originalValue) return;

    inputElement.disabled = true;
    try {
        const data = new URLSearchParams();
        data.append('action', 'update_id');
        data.append('password', currentPassword);
        data.append('rowIndex', rowIndex);
        data.append('intern_id', newId);

        const response = await fetch(API_URL, {
            method: 'POST',
            body: data
        });

        const result = await response.json();
        if (result.status !== 'success') {
            throw new Error(result.message);
        }
        inputElement.defaultValue = newId;
        inputElement.style.borderColor = 'var(--success)';
        setTimeout(() => inputElement.style.borderColor = 'var(--border)', 2000);
    } catch (error) {
        alert('Failed to update ID: ' + error.message);
        inputElement.value = originalValue;
    } finally {
        inputElement.disabled = false;
    }
}

async function updateRowStatus(rowIndex, status, selectElement) {
    selectElement.disabled = true;
    try {
        const data = new URLSearchParams();
        data.append('action', 'update_status');
        data.append('password', currentPassword);
        data.append('rowIndex', rowIndex);
        data.append('status', status);

        const response = await fetch(API_URL, {
            method: 'POST',
            body: data
        });

        const result = await response.json();
        if (result.status !== 'success') {
            throw new Error(result.message);
        }
    } catch (error) {
        alert('Failed to update status: ' + error.message);
    } finally {
        selectElement.disabled = false;
    }
}

async function requestPayout(rowIndex, btnElement) {
    btnElement.disabled = true;
    const originalText = btnElement.textContent;
    btnElement.textContent = 'Requesting...';
    try {
        const data = new URLSearchParams();
        data.append('action', 'request_payout');
        data.append('password', currentPassword);
        data.append('rowIndex', rowIndex);

        const response = await fetch(API_URL, {
            method: 'POST',
            body: data
        });

        const result = await response.json();
        if (result.status !== 'success') {
            throw new Error(result.message);
        }
        btnElement.textContent = 'Requested!';
        btnElement.style.background = 'var(--success)';
        setTimeout(() => loadDashboard(), 1000); // Reload table
    } catch (error) {
        alert('Failed to request payout: ' + error.message);
        btnElement.disabled = false;
        btnElement.textContent = originalText;
    }
}

async function loadSettings() {
    try {
        const response = await fetch(`${API_URL}?action=get_settings`);
        const result = await response.json();
        if (result.status === 'success') {
            document.getElementById('adminDomains').value = result.data.domainsString;
        }
    } catch (e) {
        console.error('Failed to load settings', e);
    }
}

document.getElementById('saveSettingsBtn')?.addEventListener('click', async () => {
    const btn = document.getElementById('saveSettingsBtn');
    const loader = btn.querySelector('.loader');
    const msg = document.getElementById('settingsMsg');
    const domains = document.getElementById('adminDomains').value;

    btn.disabled = true;
    loader.classList.remove('hidden');
    msg.classList.add('hidden');

    try {
        const data = new URLSearchParams();
        data.append('action', 'update_settings');
        data.append('password', currentPassword);
        data.append('domains', domains);

        const response = await fetch(API_URL, {
            method: 'POST',
            body: data
        });

        const result = await response.json();
        if (result.status === 'success') {
            msg.textContent = 'Settings saved successfully!';
            msg.className = 'status-message success';
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        msg.textContent = error.message;
        msg.className = 'status-message error';
    } finally {
        msg.classList.remove('hidden');
        btn.disabled = false;
        loader.classList.add('hidden');
        setTimeout(() => msg.classList.add('hidden'), 5000);
    }
});

async function loadAdmins() {
    try {
        const response = await fetch(`${API_URL}?action=get_admins&password=${encodeURIComponent(currentPassword)}`);
        const result = await response.json();
        const listDiv = document.getElementById('adminAccountsList');
        listDiv.innerHTML = '';
        if (result.status === 'success') {
            if (result.admins.length === 0) {
                listDiv.innerHTML = '<p style="color: var(--text-muted); font-size: 0.9rem;">No referrers added yet.</p>';
            }
            result.admins.forEach(admin => {
                const el = document.createElement('div');
                el.style.cssText = 'display: flex; justify-content: space-between; align-items: center; padding: 0.8rem; background: rgba(0,0,0,0.02); border: 1px solid var(--border); border-radius: 8px;';
                el.innerHTML = `
                <div style="display: flex; flex-direction: column; gap: 0.2rem;">
                    <span style="font-weight: 600; color: var(--text-main); font-size: 0.95rem;">${admin.email}</span>
                    <span style="font-size: 0.8rem; color: var(--text-muted); font-family: monospace;">Code: <strong style="color: var(--primary);">${admin.refCode || 'Generated on next login'}</strong></span>
                </div>
                <button onclick="deleteAdmin('${admin.email}', this)" style="background: var(--error); color: white; border: none; padding: 6px 14px; border-radius: 4px; cursor: pointer; font-size: 0.85rem;">Remove</button>
                `;
                listDiv.appendChild(el);
            });
        }
    } catch (e) {
        console.error('Failed to load admins', e);
    }
}

document.getElementById('addAdminBtn')?.addEventListener('click', async () => {
    const email = document.getElementById('newAdminEmail').value.trim();
    const pwd = document.getElementById('newAdminPassword').value.trim();
    if (!email || !pwd) {
        alert("Please enter both an email and a password.");
        return;
    }
    const btn = document.getElementById('addAdminBtn');
    btn.disabled = true;
    btn.textContent = 'Adding...';

    try {
        const data = new URLSearchParams();
        data.append('action', 'add_admin');
        data.append('password', currentPassword);
        data.append('adminEmail', email);
        data.append('adminPassword', pwd);

        const response = await fetch(API_URL, { method: 'POST', body: data });
        const result = await response.json();
        if (result.status === 'success') {
            document.getElementById('newAdminEmail').value = '';
            document.getElementById('newAdminPassword').value = '';
            loadAdmins();
        } else {
            alert(result.message);
        }
    } catch (e) {
        alert('Failed to add admin');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Add / Update Admin';
    }
});

async function deleteAdmin(email, btnEl) {
    if (!confirm(`Are you sure you want to remove access for ${email}?`)) return;
    btnEl.disabled = true;
    btnEl.textContent = 'Removing...';
    try {
        const data = new URLSearchParams();
        data.append('action', 'delete_admin');
        data.append('password', currentPassword);
        data.append('adminEmail', email);

        const response = await fetch(API_URL, { method: 'POST', body: data });
        const result = await response.json();
        if (result.status === 'success') {
            loadAdmins();
        } else {
            alert(result.message);
        }
    } catch (e) {
        alert('Failed to remove admin');
    } finally {
        btnEl.disabled = false;
        btnEl.textContent = 'Remove';
    }
}

document.getElementById('copyRefBtn')?.addEventListener('click', () => {
    const input = document.getElementById('referralLinkInput');
    input.select();
    input.setSelectionRange(0, 99999);
    try {
        navigator.clipboard.writeText(input.value);
        const btn = document.getElementById('copyRefBtn');
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        btn.style.background = 'var(--success)';
        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = 'var(--primary)';
        }, 2000);
    } catch (e) {
        alert("Failed to copy link. Please select and copy it manually.");
    }
});

document.getElementById('saveUpiBtn')?.addEventListener('click', async () => {
    const input = document.getElementById('adminUpiInput');
    const upi = input.value.trim();
    if (!upi) {
        alert("Please enter a valid UPI ID.");
        return;
    }
    const btn = document.getElementById('saveUpiBtn');
    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Saving...';

    try {
        let pwdPayload = JSON.stringify({ email: currentEmail, pwd: currentPassword, isSuper: false });

        const data = new URLSearchParams();
        data.append('action', 'update_upi');
        data.append('password', pwdPayload);
        data.append('upi', upi);

        const response = await fetch(API_URL, { method: 'POST', body: data });
        const result = await response.json();

        if (result.status === 'success') {
            btn.textContent = 'Saved!';
            btn.style.background = 'var(--success)';
            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.background = 'var(--primary)';
            }, 2000);
        } else {
            throw new Error(result.message);
        }
    } catch (e) {
        alert("Failed to save UPI ID: " + e.message);
        btn.textContent = originalText;
    } finally {
        btn.disabled = false;
    }
});
