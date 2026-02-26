// =========================================================================
// THIRANEX INTERNSHIP REGISTRATION - GOOGLE SHEETS BACKEND
// =========================================================================
// 
// INSTRUCTIONS TO DEPLOY:
// 1. Open your Google Sheet.
// 2. Add columns in row 1: Timestamp | Name | Email | Phone | Domain
// 3. Go to Extensions > Apps Script.
// 4. Delete any code there and paste this entire file.
// 5. Change the ADMIN_PASSWORD and SUPER_ADMIN_PASSWORD below if you want.
// 6. Click Deploy > New deployment.
// 7. Select type: "Web app" (click the gear icon).
// 8. Description: "v2", Execute as: "Me", Who has access: "Anyone".
// 9. Click Deploy, authorize permissions.
// 10. Copy the Web app URL and paste it into app.js and admin.js where it says "YOUR_GOOGLE_SCRIPT_URL_HERE".
// =========================================================================

// Helper to get admins list from properties
function getAdmins() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let adminSheet = ss.getSheetByName('Admins');
  if (!adminSheet) {
    adminSheet = ss.insertSheet('Admins');
    adminSheet.appendRow(['Email', 'Password', 'Referral Code', 'Role']);
  } else {
    // Check if Role column exists
    const lastCol = adminSheet.getLastColumn();
    if (lastCol > 0) {
      const headers = adminSheet.getRange(1, 1, 1, lastCol).getValues()[0];
      if (headers.indexOf('Role') === -1) {
        adminSheet.getRange(1, headers.length + 1).setValue('Role');
      }
      if (headers.indexOf('UPI') === -1) {
        // Find existing headers length after potential Role addition
        const currentHeaders = adminSheet.getRange(1, 1, 1, adminSheet.getLastColumn()).getValues()[0];
        adminSheet.getRange(1, currentHeaders.length + 1).setValue('UPI');
      }
    }
  }
  const data = adminSheet.getDataRange().getValues();
  const admins = [];
  let hasSuper = false;
  
  // Find column indices
  const headers = data[0] || [];
  const roleIdx = headers.indexOf('Role') !== -1 ? headers.indexOf('Role') : 3;
  const upiIdx = headers.indexOf('UPI') !== -1 ? headers.indexOf('UPI') : 4;

  for(let i = 1; i < data.length; i++) {
    if(data[i][0]) {
      let r = data[i][roleIdx] ? data[i][roleIdx].toString() : 'admin';
      if (r === 'superadmin') hasSuper = true;
      admins.push({ 
          email: data[i][0].toString(), 
          password: data[i][1] ? data[i][1].toString() : '',
          refCode: data[i][2] ? data[i][2].toString() : '',
          role: r,
          upi: data[i][upiIdx] ? data[i][upiIdx].toString() : ''
      });
    }
  }
  if (!hasSuper) {
    admins.push({ email: 'superadmin', password: 'superadmin', refCode: 'MASTER', role: 'superadmin', upi: '' });
  }
  return admins;
}

// Helper to save admins list
function saveAdmins(adminsArr) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let adminSheet = ss.getSheetByName('Admins');
  if (!adminSheet) {
    adminSheet = ss.insertSheet('Admins');
    adminSheet.appendRow(['Email', 'Password', 'Referral Code', 'Role', 'UPI']);
  }
  
  const lastRow = adminSheet.getLastRow();
  const lastCol = adminSheet.getLastColumn();
  if (lastRow > 1) {
    adminSheet.getRange(2, 1, lastRow - 1, Math.max(lastCol, 5)).clearContent();
  }
  
  if (adminsArr.length > 0) {
    const dataToWrite = adminsArr.map(a => [a.email, a.password, a.refCode || '', a.role || 'admin', a.upi || '']);
    // Ensure we have 5 columns for setValues
    adminSheet.getRange(2, 1, dataToWrite.length, 5).setValues(dataToWrite);
  }
}

function isSuperAdmin(pwd) {
  const admins = getAdmins();
  return admins.some(a => a.role === 'superadmin' && a.password === pwd);
}
function doPost(e) {
  try {
    const action = e.parameter.action;
    
    if (action === 'register') {
      const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
      const timestamp = new Date().toISOString();
      const name = e.parameter.name || '';
      const email = e.parameter.email || '';
      const phone = e.parameter.phone || '';
      const domain = e.parameter.domain || '';
      const referrer = e.parameter.referrer || '';
      const status = e.parameter.status || 'Registered';
      
      // Timestamp, Name, Email, Phone, Domain, Referrer, Status, Intern ID, Fee
      sheet.appendRow([timestamp, name, email, phone, domain, referrer, status, '', '']);
      
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        message: 'Registration successful!'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    if (action === 'update_status') {
      if (!isSuperAdmin(e.parameter.password)) {
        return ContentService.createTextOutput(JSON.stringify({
          status: 'error',
          message: 'Unauthorized: Super Admin access required'
        })).setMimeType(ContentService.MimeType.JSON);
      }
      
      const rowIndex = parseInt(e.parameter.rowIndex, 10);
      const newStatus = e.parameter.status;
      const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
      // Column 7 is 'Status' (assuming Timestamp, Name, Email, Phone, Domain, Referrer, Status, Intern ID)
      sheet.getRange(rowIndex, 7).setValue(newStatus);
      
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        message: 'Status updated!'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    if (action === 'update_id') {
      if (!isSuperAdmin(e.parameter.password)) {
        return ContentService.createTextOutput(JSON.stringify({
          status: 'error',
          message: 'Unauthorized: Super Admin access required'
        })).setMimeType(ContentService.MimeType.JSON);
      }
      
      const rowIndex = parseInt(e.parameter.rowIndex, 10);
      const newId = e.parameter.intern_id;
      const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
      // Column 8 is 'Intern ID'
      sheet.getRange(rowIndex, 8).setValue(newId);
      
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        message: 'Intern ID updated!'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    if (action === 'update_fee') {
      if (!isSuperAdmin(e.parameter.password)) {
        return ContentService.createTextOutput(JSON.stringify({
          status: 'error',
          message: 'Unauthorized: Super Admin access required'
        })).setMimeType(ContentService.MimeType.JSON);
      }
      
      const rowIndex = parseInt(e.parameter.rowIndex, 10);
      const feeAmount = e.parameter.fee;
      const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
      // Column 9 is 'Fee'
      sheet.getRange(rowIndex, 9).setValue(feeAmount);
      
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        message: 'Fee updated!'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    if (action === 'request_payout') {
      const rowIndex = parseInt(e.parameter.rowIndex, 10);
      const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
      
      // Safety check: Ensure the status is currently 'Completed' or 'Referral amount added to wallet'
      const currentStatus = sheet.getRange(rowIndex, 7).getValue();
      if (currentStatus === 'Completed' || currentStatus === 'Referral amount added to wallet') {
        sheet.getRange(rowIndex, 7).setValue('Payout Requested');
        return ContentService.createTextOutput(JSON.stringify({
          status: 'success',
          message: 'Payout requested successfully!'
        })).setMimeType(ContentService.MimeType.JSON);
      } else {
         return ContentService.createTextOutput(JSON.stringify({
          status: 'error',
          message: 'Cannot request payout at this stage.'
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    
    if (action === 'update_settings') {
      if (!isSuperAdmin(e.parameter.password)) {
        return ContentService.createTextOutput(JSON.stringify({
          status: 'error',
          message: 'Unauthorized: Super Admin access required'
        })).setMimeType(ContentService.MimeType.JSON);
      }
      
      const props = PropertiesService.getScriptProperties();
      props.setProperty('domains', e.parameter.domains || '');
      
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        message: 'Settings updated successfully!'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    if (action === 'add_admin') {
      if (!isSuperAdmin(e.parameter.password)) {
        return ContentService.createTextOutput(JSON.stringify({
          status: 'error',
          message: 'Unauthorized'
        })).setMimeType(ContentService.MimeType.JSON);
      }
      const adminEmail = e.parameter.adminEmail;
      const adminPassword = e.parameter.adminPassword;
      if (!adminEmail || !adminPassword) {
         return ContentService.createTextOutput(JSON.stringify({
          status: 'error',
          message: 'Email and password required'
        })).setMimeType(ContentService.MimeType.JSON);
      }
      
      const admins = getAdmins();
      // check if email already exists
      const existing = admins.find(a => a.email === adminEmail);
      if (existing) {
        existing.password = adminPassword; // update password
      } else {
        // Generate a random 6-character referral code (e.g. REF-A1B2C3)
        const randomRef = 'REF-' + Math.random().toString(36).substring(2, 8).toUpperCase();
        admins.push({ email: adminEmail, password: adminPassword, refCode: randomRef });
      }
      saveAdmins(admins);
      
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        message: 'Admin added successfully!'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    if (action === 'delete_admin') {
      if (!isSuperAdmin(e.parameter.password)) {
        return ContentService.createTextOutput(JSON.stringify({
          status: 'error',
          message: 'Unauthorized'
        })).setMimeType(ContentService.MimeType.JSON);
      }
      const adminEmail = e.parameter.adminEmail;
      let admins = getAdmins();
      admins = admins.filter(a => a.email !== adminEmail);
      saveAdmins(admins);
      
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        message: 'Admin deleted effectively!'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    if (action === 'update_upi') {
      const pwd = e.parameter.password;
      let pwdObj;
      try {
        pwdObj = JSON.parse(pwd);
      } catch(e) {
        return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Invalid format' })).setMimeType(ContentService.MimeType.JSON);
      }
      const upi = e.parameter.upi || '';
      const admins = getAdmins();
      const existing = admins.find(a => a.email === pwdObj.email && a.password === pwdObj.pwd);
      if (existing) {
        existing.upi = upi;
        saveAdmins(admins);
        return ContentService.createTextOutput(JSON.stringify({
          status: 'success',
          message: 'UPI ID updated successfully!'
        })).setMimeType(ContentService.MimeType.JSON);
      } else {
        return ContentService.createTextOutput(JSON.stringify({
          status: 'error',
          message: 'Unauthorized'
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify({
        status: 'error',
        message: 'Invalid action'
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
        status: 'error',
        message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  try {
    const action = e.parameter.action;
    
    if (action === 'get_settings') {
      const props = PropertiesService.getScriptProperties();
      let domains = props.getProperty('domains');
      if (domains === null) {
        domains = "Web Development, Data Science, UI/UX Design, Digital Marketing";
        props.setProperty('domains', domains);
      }
      
      const domainsList = domains.split(',').map(d => d.trim()).filter(d => d);
      
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        data: {
          domains: domainsList,
          domainsString: domains
        }
      })).setMimeType(ContentService.MimeType.JSON);
    }
    if (action === 'get_admins') {
      if (!isSuperAdmin(e.parameter.password)) {
        return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Unauthorized' })).setMimeType(ContentService.MimeType.JSON);
      }
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        admins: getAdmins().map(a => ({ email: a.email, refCode: a.refCode })) // skipping passwords
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    if (action === 'get_registrations') {
      const pwd = e.parameter.password;
      const parsedPwd = pwd;
      const pwdObj = {}
      try {
         // See if they sent a JSON payload containing email/pass (it's stringified on frontend for pass variable)
         const passData = JSON.parse(pwd);
         if(passData.isSuper) {
             pwdObj.isSuper = true;
             pwdObj.pwd = passData.pwd;
         } else {
             pwdObj.email = passData.email;
             pwdObj.pwd = passData.pwd;
         }
      } catch(e) {
          // Fallback to legacy
          pwdObj.pwd = pwd;
          pwdObj.isSuper = true;
      }

      let role = '';
      let adminRefCode = '';
      const admins = getAdmins();

      if (pwdObj.isSuper) {
         const foundSuper = admins.find(a => a.role === 'superadmin' && a.password === pwdObj.pwd);
         if (foundSuper) role = 'superadmin';
      } else {
         const foundAdmin = admins.find(a => a.email === pwdObj.email && a.password === pwdObj.pwd);
         if (foundAdmin) {
             role = foundAdmin.role;
             adminRefCode = foundAdmin.refCode;
         } else if (pwd === 'admiX   n') { // legacy bypass
             role = 'admin';
         } else {
             return ContentService.createTextOutput(JSON.stringify({
               status: 'error',
               message: 'Unauthorized: Incorrect Credentials'
             })).setMimeType(ContentService.MimeType.JSON);
         }
      }

      if (!role && pwdObj.isSuper) {
          return ContentService.createTextOutput(JSON.stringify({
              status: 'error',
              message: 'Unauthorized: Incorrect Credentials'
          })).setMimeType(ContentService.MimeType.JSON);
      }
      
      const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
      const data = sheet.getDataRange().getValues();
      
      const headers = data[0] || [];
      const rows = data.slice(1);
      
      let registrations = rows.map((row, index) => {
        return {
          _rowIndex: index + 2,
          'Timestamp': row[0] !== undefined ? row[0] : '',
          'Name': row[1] !== undefined ? row[1] : '',
          'Email': row[2] !== undefined ? row[2] : '',
          'Phone': row[3] !== undefined ? row[3] : '',
          'Domain': row[4] !== undefined ? row[4] : '',
          'Referrer': row[5] !== undefined ? row[5] : '',
          'Status': row[6] !== undefined ? row[6] : 'Registered',
          'Intern ID': row[7] !== undefined ? row[7] : '',
          'Fee': row[8] !== undefined ? row[8] : ''
        };
      });

      if (role === 'admin' && adminRefCode) {
         registrations = registrations.filter(r => r['Referrer'] === adminRefCode);
      }
      
      const upiMap = {};
      admins.forEach(a => {
         if(a.refCode && a.upi) {
            upiMap[a.refCode] = a.upi;
         }
      });

      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        role: role,
        refCode: adminRefCode,
        upi: pwdObj.email ? (admins.find(a => a.email === pwdObj.email)?.upi || '') : '',
        upiMap: upiMap,
        data: registrations
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService.createTextOutput('Backend is running. Thiranex Registration API v2.').setMimeType(ContentService.MimeType.TEXT);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
        status: 'error',
        message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
