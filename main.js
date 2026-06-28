let currentUser = null;

function openLoginModal(event) {
  if (event) event.preventDefault();
  document.getElementById('loginModal').style.display = 'flex';
  closeMenu();
}

function closeLoginModal() {
  document.getElementById('loginModal').style.display = 'none';
}

function openSignupModal(event) {
  if (event) event.preventDefault();
  document.getElementById('signupModal').style.display = 'flex';
  closeMenu();
}

function closeSignupModal() {
  document.getElementById('signupModal').style.display = 'none';
}

function switchToSignup(event) {
  event.preventDefault();
  closeLoginModal();
  openSignupModal();
}

function switchToLogin(event) {
  event.preventDefault();
  closeSignupModal();
  openLoginModal();
}

function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const users = JSON.parse(localStorage.getItem('novabancUsers')) || {};

  if (users[email] && users[email].password === password) {
    currentUser = { ...users[email] };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    closeLoginModal();
    showBankApp();
  } else {
    alert('Invalid email or password. Please try again.');
  }
}

function handleSignup(event) {
  event.preventDefault();
  const name     = document.getElementById('signupName').value;
  const email    = document.getElementById('signupEmail').value;
  const phone    = document.getElementById('signupPhone').value;
  const dob      = document.getElementById('signupDOB').value;
  const aadhaar  = document.getElementById('signupAadhaar').value;
  const pan      = document.getElementById('signupPAN').value;
  const password = document.getElementById('signupPassword').value;

  const users = JSON.parse(localStorage.getItem('novabancUsers')) || {};
  if (users[email]) { alert('An account with this email already exists.'); return; }

  users[email] = {
    name, email, phone, dob, aadhaar, pan, password,
    balance: 184320,
    accounts: [{ type: 'savings', number: '1234567890', balance: 184320, rate: 7.5 }],
    cards: [
      { type: 'debit',  number: '4821 •••• •••• 7403', status: 'active', expiry: '08/27' },
      { type: 'credit', number: '5421 •••• •••• 9876', status: 'active', expiry: '12/25', limit: 250000 }
    ],
    loans: [],
    transactions: [
      { type: 'debit',  description: 'Amazon Purchase', amount: 2450,  date: 'Today, 2:30 PM',  icon: '🛒' },
      { type: 'credit', description: 'Salary Credited', amount: 75000, date: 'Yesterday',        icon: '💼' },
      { type: 'debit',  description: 'Zomato Food Order', amount: 580, date: '2 days ago',       icon: '🍔' }
    ],
    billPayments: []
  };

  localStorage.setItem('novabancUsers', JSON.stringify(users));
  currentUser = { ...users[email] };
  localStorage.setItem('currentUser', JSON.stringify(currentUser));
  closeSignupModal();
  showBankApp();
}

function logout() {
  if (confirm('Are you sure you want to log out?')) {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showLandingPage();
  }
}

// ============================================
// PAGE DISPLAY MANAGEMENT
// ============================================

function showLandingPage() {
  document.getElementById('landingPage').style.display = 'block';
  document.getElementById('bankApp').style.display = 'none';
  document.body.style.overflow = 'auto';
}

function showBankApp() {
  document.getElementById('landingPage').style.display = 'none';
  document.getElementById('bankApp').style.display = 'flex';
  document.body.style.overflow = 'hidden';

  // Populate header
  document.getElementById('userNameDisplay').textContent = currentUser.name.split(' ')[0];
  document.getElementById('settingsEmail').textContent   = currentUser.email;
  document.getElementById('settingsPhone').textContent   = currentUser.phone || '+91 — not set';
  document.getElementById('totalBalance').textContent    = '₹' + currentUser.balance.toLocaleString('en-IN');

  renderTransactions();
  renderAccountsList();
  renderCardsList();
  renderLoansList();
  renderProfile();
  renderBillPayments();
  applyProfilePhoto();

  showAppSection('dashboard');
}

// ============================================
// APP NAVIGATION
// ============================================

function showAppSection(sectionName, event) {
  if (event) event.preventDefault();

  document.querySelectorAll('.app-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));

  const section = document.getElementById(sectionName + '-section');
  if (section) section.classList.add('active');

  document.querySelectorAll('.nav-item').forEach(item => {
    if (item.dataset.section === sectionName) item.classList.add('active');
  });

  const sidebar = document.getElementById('appSidebar');
  if (sidebar.classList.contains('open')) toggleAppMenu();
}

function toggleAppMenu() {
  document.getElementById('appSidebar').classList.toggle('open');
}

function openNotifications() {
  alert('Notifications:\n\n✓ Account Created Successfully\n✓ Debit Card Activated\n✓ Welcome Bonus: ₹500 credited\n✓ Latest Offers Available');
}

// Profile dropdown toggle
function toggleProfileDropdown() {
  const dd = document.getElementById('profileDropdown');
  dd.classList.toggle('show');
}
document.addEventListener('click', function(e) {
  const btn = document.getElementById('profileIconBtn');
  const dd  = document.getElementById('profileDropdown');
  if (dd && btn && !btn.contains(e.target) && !dd.contains(e.target)) {
    dd.classList.remove('show');
  }
});

// ============================================
// RENDER FUNCTIONS
// ============================================

function renderTransactions() {
  const list = document.getElementById('transactionsList');
  if (!list) return;
  const txns = currentUser.transactions || [];
  if (txns.length === 0) {
    list.innerHTML = '<p style="color:var(--muted);text-align:center;padding:2rem;">No transactions yet</p>';
    return;
  }
  list.innerHTML = txns.slice(0, 10).map(t => `
    <div class="transaction-item">
      <div class="transaction-left">
        <div class="transaction-icon">${t.icon}</div>
        <div class="transaction-info">
          <h4>${t.description}</h4>
          <p>${t.date}</p>
        </div>
      </div>
      <div class="transaction-amount ${t.type}">
        ${t.type === 'debit' ? '-' : '+'}₹${t.amount.toLocaleString('en-IN')}
      </div>
    </div>`).join('');
}

function renderAccountsList() {
  const list = document.getElementById('accountsList');
  if (!list) return;
  const accounts = currentUser.accounts || [];
  if (accounts.length === 0) {
    list.innerHTML = '<p style="color:var(--muted);padding:1rem;">No accounts found. Open one below.</p>';
    return;
  }
  list.innerHTML = accounts.map((acc, i) => `
    <div class="account-item">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
        <div>
          <div style="font-size:0.75rem;opacity:0.8;text-transform:uppercase;letter-spacing:0.06em;">${acc.type} account</div>
          <div style="font-family:'DM Mono',monospace;font-size:0.95rem;margin-top:0.25rem;">••••&nbsp;${acc.number.slice(-4)}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:0.75rem;opacity:0.8;">Balance</div>
          <div style="font-size:1.3rem;font-weight:700;font-family:'DM Mono',monospace;">₹${acc.balance.toLocaleString('en-IN')}</div>
        </div>
      </div>
      ${acc.rate ? `<div style="font-size:0.8rem;opacity:0.8;">Interest Rate: ${acc.rate}% p.a.</div>` : ''}
      <div style="display:flex;gap:0.5rem;margin-top:1rem;">
        <button class="btn-card-action" onclick="alert('Account details for ••••${acc.number.slice(-4)}')">Details</button>
        <button class="btn-card-action" onclick="downloadAccountStatement(${i})">Statement</button>
      </div>
    </div>`).join('');
}

function renderCardsList() {
  const list = document.getElementById('cardsList');
  if (!list) return;
  const cards = currentUser.cards || [];
  if (cards.length === 0) {
    list.innerHTML = '<p style="color:var(--muted);padding:1rem;">No cards yet. Apply for one below.</p>';
    return;
  }
  list.innerHTML = cards.map((card, i) => `
    <div class="card-item">
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
          <div style="font-size:0.75rem;opacity:0.8;text-transform:uppercase;letter-spacing:0.06em;">${card.type} card</div>
          <span style="padding:0.2rem 0.6rem;border-radius:20px;font-size:0.7rem;font-weight:600;background:rgba(255,255,255,0.2);">${card.status}</span>
        </div>
        <div class="card-number">${card.number}</div>
        <div class="card-details">
          <span>Expires ${card.expiry}</span>
          ${card.limit ? `<span>Limit ₹${card.limit.toLocaleString('en-IN')}</span>` : ''}
        </div>
      </div>
      <div class="card-actions">
        <button class="btn-card-action" onclick="toggleCard(${i})">
          ${card.status === 'active' ? '🔒 Block' : '🔓 Unblock'}
        </button>
        <button class="btn-card-action" onclick="openChangePIN(${i})">Change PIN</button>
        <button class="btn-card-action" onclick="alert('Card limits: \\nPOS: ₹1,00,000/day\\nATM: ₹25,000/day')">Limits</button>
      </div>
    </div>`).join('');
}

function toggleCard(index) {
  currentUser.cards[index].status = currentUser.cards[index].status === 'active' ? 'blocked' : 'active';
  saveUser();
  renderCardsList();
}

function renderLoansList() {
  const list = document.getElementById('loansList');
  if (!list) return;
  const loans = currentUser.loans || [];
  if (loans.length === 0) {
    list.innerHTML = '<p style="color:var(--muted);padding:1rem;">No active loans. Apply below.</p>';
    return;
  }
  list.innerHTML = loans.map((loan, lIdx) => `
    <div class="loan-card">
      <div class="loan-header">
        <h4>${loan.purpose || 'Personal Loan'}</h4>
        <span class="badge">${loan.status}</span>
      </div>
      <div class="loan-details">
        <div class="detail-item"><span class="label">Loan Amount</span><span class="value">₹${loan.amount.toLocaleString('en-IN')}</span></div>
        <div class="detail-item"><span class="label">Outstanding</span><span class="value">₹${Math.round(loan.outstanding).toLocaleString('en-IN')}</span></div>
        <div class="detail-item"><span class="label">Monthly EMI</span><span class="value">₹${loan.emi.toLocaleString('en-IN')}</span></div>
        <div class="detail-item"><span class="label">Interest Rate</span><span class="value">${loan.rate}% p.a.</span></div>
        <div class="detail-item"><span class="label">Tenure</span><span class="value">${loan.tenure} months</span></div>
      </div>
      <div class="loan-actions">
        <button class="btn-small" onclick="openPayEMI(${lIdx})">Pay EMI</button>
        <button class="btn-small" onclick="downloadLoanStatement(${lIdx})">Statement</button>
      </div>
    </div>`).join('');
}

function renderProfile() {
  if (!currentUser) return;
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val || '—'; };
  set('profileName', currentUser.name);
  set('profileEmail', currentUser.email);
  set('profileFullName', currentUser.name);
  set('profileEmailValue', currentUser.email);
  set('profilePhone', currentUser.phone);
  set('profileDOB', currentUser.dob || '—');
  set('profileAadhaar', currentUser.aadhaar ? currentUser.aadhaar.slice(0,4) + ' •••• ••••' : '—');
  set('profilePAN', currentUser.pan || '—');
  set('profileAccountCount', (currentUser.accounts || []).length);
  set('profileCardCount', (currentUser.cards || []).length);
  set('profileLoanCount', (currentUser.loans || []).length);
}

function renderBillPayments() {
  const list = document.getElementById('billPaymentsList');
  if (!list) return;
  const bills = currentUser.billPayments || [];
  if (bills.length === 0) {
    list.innerHTML = '<p style="color:var(--muted);text-align:center;padding:2rem;">No recent bill payments</p>';
    return;
  }
  list.innerHTML = bills.slice(0, 8).map(b => `
    <div class="transaction-item">
      <div class="transaction-left">
        <div class="transaction-icon">${b.icon || '📄'}</div>
        <div class="transaction-info">
          <h4>${b.provider} (${b.category})</h4>
          <p>${b.date} · Ref: ${b.ref}</p>
        </div>
      </div>
      <div class="transaction-amount debit">-₹${b.amount.toLocaleString('en-IN')}</div>
    </div>`).join('');
}

// ============================================
// FORM HANDLERS
// ============================================

function handleOpenAccount(event) {
  event.preventDefault();
  const accountType = document.querySelector('input[name="accountType"]:checked').value;
  const newAccount = {
    type: accountType,
    number: Date.now().toString().slice(-10),
    balance: 0,
    rate: accountType === 'savings' ? 7.5 : accountType === 'fixed' ? 8.2 : 0
  };
  currentUser.accounts.push(newAccount);
  saveUser();
  renderAccountsList();
  alert(`✓ ${accountType.charAt(0).toUpperCase() + accountType.slice(1)} account opened!\nAccount Number: ****${newAccount.number.slice(-4)}`);
  event.target.reset();
  showAppSection('accounts');
}

function handleApplyCard(event) {
  event.preventDefault();
  const cardType = document.querySelector('input[name="cardType"]:checked').value;
  const num = Math.random().toString().slice(2,8);
  const newCard = {
    type: cardType,
    number: num.slice(0,4) + ' •••• •••• ' + num.slice(4),
    status: 'active',
    expiry: '12/27',
    ...(cardType === 'credit' ? { limit: 100000 } : {})
  };
  currentUser.cards.push(newCard);
  saveUser();
  renderCardsList();
  alert(`✓ ${cardType} card applied! Your card will be ready within 7–10 business days.`);
  event.target.reset();
  showAppSection('cards');
}

function handleTransfer(event) {
  event.preventDefault();
  const recipientName   = document.getElementById('recipientName').value;
  const amount          = parseFloat(document.getElementById('transferAmount').value);
  const transferMethod  = document.getElementById('transferMethod').value;
  const recipientAcc    = document.getElementById('recipientAccount').value;

  if (!amount || amount <= 0) { alert('Enter a valid amount.'); return; }
  if (amount > currentUser.balance) { alert('Insufficient balance.'); return; }

  currentUser.balance -= amount;
  const ref = 'TXN' + Math.random().toString(36).slice(2,8).toUpperCase();
  const txn = {
    type: 'debit', description: `Transfer to ${recipientName}`,
    amount, date: 'Today, ' + new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}), icon: '💸'
  };
  currentUser.transactions.unshift(txn);
  saveUser();

  document.getElementById('totalBalance').textContent = '₹' + currentUser.balance.toLocaleString('en-IN');
  renderTransactions();

  alert(`✓ Transfer Successful!\n\nRecipient: ${recipientName}\nAccount: ${recipientAcc}\nAmount: ₹${amount.toLocaleString('en-IN')}\nMethod: ${transferMethod}\nReference: ${ref}`);
  event.target.reset();
  showAppSection('dashboard');
}

function handleApplyLoan(event) {
  event.preventDefault();
  const loanAmount  = parseFloat(document.getElementById('loanAmount').value);
  const tenureVal   = document.getElementById('loanTenure').value; // e.g. "24"
  const purpose     = document.getElementById('loanPurpose').value;
  const months      = parseInt(tenureVal, 10);

  if (!months || isNaN(months)) { alert('Please select a valid tenure.'); return; }

  const monthlyRate = 10.5 / 100 / 12;
  const emi = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, months)) /
              (Math.pow(1 + monthlyRate, months) - 1);

  const newLoan = {
    amount: loanAmount, disbursed: loanAmount, outstanding: loanAmount * 0.97,
    emi: Math.round(emi), tenure: months, rate: 10.5, purpose, status: 'approved'
  };
  currentUser.loans.push(newLoan);
  saveUser();
  renderLoansList();
  renderProfile();

  alert(`✓ Loan Approved!\n\nAmount: ₹${loanAmount.toLocaleString('en-IN')}\nEMI: ₹${Math.round(emi).toLocaleString('en-IN')}/month\nTenure: ${months} months\nRate: 10.5% p.a.`);
  event.target.reset();
  showAppSection('loans');
}

function handlePayBill(event) {
  event.preventDefault();
  const category = document.getElementById('billCategory').value;
  const provider = document.getElementById('billProvider').value;
  const refNum   = document.getElementById('billRefNumber').value;
  const amount   = parseFloat(document.getElementById('billAmount').value);

  if (!category) { alert('Please select a bill category.'); return; }
  if (amount > currentUser.balance) { alert('Insufficient balance.'); return; }

  currentUser.balance -= amount;
  const ref = 'BILL' + Math.random().toString(36).slice(2,8).toUpperCase();
  const iconMap = { electricity:'💡', water:'💧', broadband:'📡', mobile:'📱', insurance:'🛡️', education:'🎓' };

  const bill = {
    category, provider, refNum, amount, ref,
    icon: iconMap[category] || '📄',
    date: 'Today, ' + new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})
  };
  if (!currentUser.billPayments) currentUser.billPayments = [];
  currentUser.billPayments.unshift(bill);

  const txn = {
    type: 'debit', description: `${provider} Bill`,
    amount, date: bill.date, icon: bill.icon
  };
  currentUser.transactions.unshift(txn);
  saveUser();

  document.getElementById('totalBalance').textContent = '₹' + currentUser.balance.toLocaleString('en-IN');
  renderTransactions();
  renderBillPayments();

  alert(`✓ Bill Paid!\n\n${provider} (${category})\nAmount: ₹${amount.toLocaleString('en-IN')}\nReference: ${ref}`);
  event.target.reset();
}

function selectBillCategory(cat) {
  // Highlight active button
  document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
  event.currentTarget.classList.add('active');
  // Set the select dropdown to match
  const sel = document.getElementById('billCategory');
  if (sel) sel.value = cat;
}

// ============================================
// EDIT PROFILE MODAL
// ============================================

function openEditProfile() {
  document.getElementById('editName').value   = currentUser.name  || '';
  document.getElementById('editPhone').value  = currentUser.phone || '';
  document.getElementById('editEmail2').value = currentUser.email || '';
  document.getElementById('editProfileModal').style.display = 'flex';
}

function closeEditProfile() {
  document.getElementById('editProfileModal').style.display = 'none';
}

function handleEditProfile(event) {
  event.preventDefault();
  currentUser.name  = document.getElementById('editName').value;
  currentUser.phone = document.getElementById('editPhone').value;
  saveUser();
  renderProfile();
  document.getElementById('userNameDisplay').textContent = currentUser.name.split(' ')[0];
  document.getElementById('settingsPhone').textContent   = currentUser.phone;
  closeEditProfile();
  alert('✓ Profile updated successfully!');
}

// ============================================
// SETTINGS — EDIT EMAIL / PHONE / PASSWORD
// ============================================

function openEditField(field) {
  const modal = document.getElementById('editFieldModal');
  const title = document.getElementById('editFieldTitle');
  const input = document.getElementById('editFieldInput');
  const hint  = document.getElementById('editFieldHint');

  if (field === 'email') {
    title.textContent = 'Update Email Address';
    input.type = 'email';
    input.value = currentUser.email;
    input.dataset.field = 'email';
    hint.textContent = 'You will need to verify the new email address.';
  } else if (field === 'phone') {
    title.textContent = 'Update Phone Number';
    input.type = 'tel';
    input.value = currentUser.phone || '';
    input.dataset.field = 'phone';
    hint.textContent = 'An OTP will be sent to the new number for verification.';
  } else if (field === 'password') {
    title.textContent = 'Change Password';
    input.type = 'password';
    input.value = '';
    input.placeholder = 'Enter new password';
    input.dataset.field = 'password';
    hint.textContent = 'Use at least 8 characters with a mix of letters and numbers.';
  }
  modal.style.display = 'flex';
}

function closeEditField() {
  document.getElementById('editFieldModal').style.display = 'none';
}

function handleEditField(event) {
  event.preventDefault();
  const input = document.getElementById('editFieldInput');
  const field = input.dataset.field;
  const val   = input.value.trim();
  if (!val) return;

  if (field === 'email') {
    // Update in users store too
    const users = JSON.parse(localStorage.getItem('novabancUsers')) || {};
    if (users[currentUser.email]) {
      users[val] = { ...users[currentUser.email], email: val };
      delete users[currentUser.email];
      localStorage.setItem('novabancUsers', JSON.stringify(users));
    }
    currentUser.email = val;
    document.getElementById('settingsEmail').textContent = val;
  } else if (field === 'phone') {
    currentUser.phone = val;
    document.getElementById('settingsPhone').textContent = val;
  } else if (field === 'password') {
    // Update password in users store
    const users = JSON.parse(localStorage.getItem('novabancUsers')) || {};
    if (users[currentUser.email]) { users[currentUser.email].password = val; }
    localStorage.setItem('novabancUsers', JSON.stringify(users));
  }

  saveUser();
  closeEditField();
  alert('✓ ' + (field === 'password' ? 'Password changed successfully!' : field.charAt(0).toUpperCase() + field.slice(1) + ' updated successfully!'));
}

// ============================================
// CHANGE PIN
// ============================================

function openChangePIN(cardIndex) {
  document.getElementById('changePinCardIndex').value = cardIndex;
  document.getElementById('pinStep1').style.display = 'block';
  document.getElementById('pinStep2').style.display = 'none';
  document.getElementById('currentPinInput').value = '';
  document.getElementById('newPinInput').value = '';
  document.getElementById('confirmPinInput').value = '';
  document.getElementById('pinErrorMsg').textContent = '';
  document.getElementById('changePinModal').style.display = 'flex';
}

function closeChangePIN() {
  document.getElementById('changePinModal').style.display = 'none';
}

function handleVerifyCurrentPin(event) {
  event.preventDefault();
  const current = document.getElementById('currentPinInput').value;
  const errEl = document.getElementById('pinErrorMsg');
  // Default PIN is 1234 if not set, or stored pin
  const cardIdx = parseInt(document.getElementById('changePinCardIndex').value);
  const card = currentUser.cards[cardIdx];
  const storedPin = card.pin || '1234';
  if (current !== storedPin) {
    errEl.textContent = 'Incorrect current PIN. Please try again.';
    return;
  }
  errEl.textContent = '';
  document.getElementById('pinStep1').style.display = 'none';
  document.getElementById('pinStep2').style.display = 'block';
}

function handleSetNewPin(event) {
  event.preventDefault();
  const newPin = document.getElementById('newPinInput').value;
  const confirmPin = document.getElementById('confirmPinInput').value;
  const errEl = document.getElementById('pinErrorMsg2');
  if (!/^\d{4}$/.test(newPin)) {
    errEl.textContent = 'PIN must be exactly 4 digits.';
    return;
  }
  if (newPin !== confirmPin) {
    errEl.textContent = 'PINs do not match. Please re-enter.';
    return;
  }
  const cardIdx = parseInt(document.getElementById('changePinCardIndex').value);
  currentUser.cards[cardIdx].pin = newPin;
  saveUser();
  closeChangePIN();
  alert('✓ Card PIN changed successfully!\n\nYour new PIN is now active. Please memorise it and do not share it with anyone.');
}

// ============================================
// PAY EMI
// ============================================

function openPayEMI(loanIndex) {
  const loan = currentUser.loans[loanIndex];
  if (!loan) return;
  document.getElementById('payEmiLoanIndex').value = loanIndex;
  document.getElementById('emiLoanTitle').textContent = loan.purpose || 'Personal Loan';
  document.getElementById('emiAmount').textContent = '₹' + loan.emi.toLocaleString('en-IN');
  document.getElementById('emiOutstanding').textContent = '₹' + Math.round(loan.outstanding).toLocaleString('en-IN');
  document.getElementById('emiFromAccount').innerHTML = (currentUser.accounts || []).map((a,i) =>
    `<option value="${i}">₹${a.balance.toLocaleString('en-IN')} — ${a.type.charAt(0).toUpperCase()+a.type.slice(1)} ••••${a.number.slice(-4)}</option>`
  ).join('');
  document.getElementById('emiErrorMsg').textContent = '';
  document.getElementById('payEmiModal').style.display = 'flex';
}

function closePayEMI() {
  document.getElementById('payEmiModal').style.display = 'none';
}

function handlePayEMI(event) {
  event.preventDefault();
  const loanIdx = parseInt(document.getElementById('payEmiLoanIndex').value);
  const accIdx  = parseInt(document.getElementById('emiFromAccount').value);
  const loan    = currentUser.loans[loanIdx];
  const acc     = currentUser.accounts[accIdx];
  const errEl   = document.getElementById('emiErrorMsg');

  if (!loan || !acc) return;
  if (acc.balance < loan.emi) {
    errEl.textContent = 'Insufficient balance in selected account.';
    return;
  }

  acc.balance     -= loan.emi;
  loan.outstanding = Math.max(0, loan.outstanding - loan.emi);
  currentUser.balance -= loan.emi;

  const ref = 'EMI' + Math.random().toString(36).slice(2,8).toUpperCase();
  currentUser.transactions.unshift({
    type: 'debit',
    description: `EMI — ${loan.purpose || 'Personal Loan'}`,
    amount: loan.emi,
    date: 'Today, ' + new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}),
    icon: '🏦'
  });

  saveUser();
  document.getElementById('totalBalance').textContent = '₹' + currentUser.balance.toLocaleString('en-IN');
  renderTransactions();
  renderLoansList();
  closePayEMI();
  alert(`✓ EMI Paid Successfully!\n\nAmount: ₹${loan.emi.toLocaleString('en-IN')}\nReference: ${ref}\nOutstanding Balance: ₹${Math.round(loan.outstanding).toLocaleString('en-IN')}`);
}

// ============================================
// DOWNLOAD LOAN STATEMENT
// ============================================

function downloadLoanStatement(loanIndex) {
  const loan = currentUser.loans[loanIndex];
  if (!loan) return;
  const lines = [
    'NovaBanc — Loan Statement',
    '='.repeat(40),
    `Customer Name   : ${currentUser.name}`,
    `Email           : ${currentUser.email}`,
    `Generated On    : ${new Date().toLocaleDateString('en-IN', {day:'2-digit',month:'long',year:'numeric'})}`,
    '',
    'LOAN DETAILS',
    '-'.repeat(40),
    `Purpose         : ${loan.purpose || 'Personal Loan'}`,
    `Loan Amount     : ₹${loan.amount.toLocaleString('en-IN')}`,
    `Disbursed Amount: ₹${loan.disbursed ? loan.disbursed.toLocaleString('en-IN') : loan.amount.toLocaleString('en-IN')}`,
    `Outstanding     : ₹${Math.round(loan.outstanding).toLocaleString('en-IN')}`,
    `Monthly EMI     : ₹${loan.emi.toLocaleString('en-IN')}`,
    `Interest Rate   : ${loan.rate}% p.a.`,
    `Tenure          : ${loan.tenure} months`,
    `Status          : ${loan.status}`,
    '',
    'RECENT EMI TRANSACTIONS',
    '-'.repeat(40),
    ...(currentUser.transactions || [])
      .filter(t => t.description && t.description.includes(loan.purpose || 'Personal Loan'))
      .slice(0, 10)
      .map(t => `${t.date.padEnd(25)} -₹${t.amount.toLocaleString('en-IN')}`),
    '',
    '-'.repeat(40),
    'This is a system-generated statement. No signature required.',
    'NovaBanc — Banking Built for You'
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `NovaBanc_LoanStatement_${(loan.purpose||'Loan').replace(/\s+/g,'_')}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ============================================
// DOWNLOAD ACCOUNT STATEMENT
// ============================================

function downloadAccountStatement(accIndex) {
  const acc = (currentUser.accounts || [])[accIndex];
  if (!acc) return;
  const txns = (currentUser.transactions || []).slice(0, 20);
  const lines = [
    'NovaBanc — Account Statement',
    '='.repeat(40),
    `Customer Name   : ${currentUser.name}`,
    `Email           : ${currentUser.email}`,
    `Account Type    : ${acc.type.charAt(0).toUpperCase() + acc.type.slice(1)}`,
    `Account Number  : ••••${acc.number.slice(-4)}`,
    `Current Balance : ₹${acc.balance.toLocaleString('en-IN')}`,
    `Generated On    : ${new Date().toLocaleDateString('en-IN', {day:'2-digit',month:'long',year:'numeric'})}`,
    '',
    'RECENT TRANSACTIONS',
    '-'.repeat(40),
    'Date                      Description                   Amount',
    '-'.repeat(70),
    ...txns.map(t =>
      `${t.date.slice(0,24).padEnd(26)}${t.description.slice(0,30).padEnd(32)}${t.type==='debit'?'-':'+'} ₹${t.amount.toLocaleString('en-IN')}`
    ),
    '',
    '-'.repeat(40),
    'This is a system-generated statement. No signature required.',
    'NovaBanc — Banking Built for You'
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `NovaBanc_Statement_${acc.type}_${acc.number.slice(-4)}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ============================================
// PROFILE PHOTO
// ============================================

function triggerProfilePhotoUpload() {
  document.getElementById('profilePhotoInput').click();
}

function handleProfilePhotoChange(input) {
  const file = input.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) { alert('Please select an image file.'); return; }
  const reader = new FileReader();
  reader.onload = function(e) {
    const dataUrl = e.target.result;
    currentUser.profilePhoto = dataUrl;
    saveUser();
    applyProfilePhoto();
  };
  reader.readAsDataURL(file);
}

function applyProfilePhoto() {
  const photo = currentUser.profilePhoto;
  const avatarEl = document.getElementById('profileAvatarEl');
  if (avatarEl) {
    if (photo) {
      avatarEl.innerHTML = `<img src="${photo}" alt="Profile" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
    } else {
      avatarEl.innerHTML = '👤';
    }
  }
}

// ============================================
// DELETE ACCOUNT
// ============================================

function deleteAccount() {
  const first = confirm('Are you sure you want to delete your NovaBanc account?\n\nThis will permanently erase all your data and cannot be undone.');
  if (!first) return;
  const second = confirm('Last confirmation: all accounts, cards, loans and transaction history will be deleted. Proceed?');
  if (!second) return;

  const users = JSON.parse(localStorage.getItem('novabancUsers')) || {};
  if (currentUser && users[currentUser.email]) {
    delete users[currentUser.email];
    localStorage.setItem('novabancUsers', JSON.stringify(users));
  }

  localStorage.removeItem('currentUser');
  currentUser = null;

  showLandingPage();
  alert("✓ Your account has been deleted. We're sorry to see you go.");
}

function saveUser() {
  localStorage.setItem('currentUser', JSON.stringify(currentUser));
  const users = JSON.parse(localStorage.getItem('novabancUsers')) || {};
  if (users[currentUser.email]) {
    users[currentUser.email] = { ...users[currentUser.email], ...currentUser };
    localStorage.setItem('novabancUsers', JSON.stringify(users));
  }
}

// ============================================
// MOBILE MENU
// ============================================

function toggleMenu() {
  document.getElementById('mobileMenu').classList.toggle('open');
}

function closeMenu() {
  const m = document.getElementById('mobileMenu');
  if (m) m.classList.remove('open');
}

// ============================================
// SMOOTH SCROLL
// ============================================

document.addEventListener('click', e => {
  const menu = document.getElementById('mobileMenu');
  const ham  = document.querySelector('.hamburger');
  if (menu && menu.classList.contains('open') && !menu.contains(e.target) && ham && !ham.contains(e.target)) {
    menu.classList.remove('open');
  }
});

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const el = document.querySelector(id);
      if (el && document.getElementById('landingPage').style.display !== 'none') {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => window.scrollBy(0, -68), 300);
      }
    });
  });
});

// ============================================
// MODALS — CLOSE ON OUTSIDE CLICK
// ============================================

window.addEventListener('click', e => {
  ['loginModal','signupModal','editProfileModal','editFieldModal','changePinModal','payEmiModal'].forEach(id => {
    const modal = document.getElementById(id);
    if (modal && e.target === modal) modal.style.display = 'none';
  });
});

// ============================================
// INITIALIZATION
// ============================================

window.addEventListener('DOMContentLoaded', () => {
  const savedUser = localStorage.getItem('currentUser');
  if (savedUser) {
    try {
      currentUser = JSON.parse(savedUser);
      showBankApp();
    } catch(err) {
      showLandingPage();
    }
  } else {
    showLandingPage();
  }
});