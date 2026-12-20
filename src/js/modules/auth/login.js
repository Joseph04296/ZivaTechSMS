import '../../main.js';
import { DEMO_SCHOOL, DEMO_USERS } from '../../config/identity.js';
import { saveSession } from '../../utils/session.js';
import { authenticate, homeForRole } from '../../utils/user-store.js';

const form = document.getElementById('login-form');
const passwordInput = document.getElementById('password');
const toggleBtn = document.getElementById('toggle-password');
const errorEl = document.getElementById('login-error');
const eyeIcon = document.getElementById('eye-icon');
const emailInput = document.getElementById('email');
const demoSchoolName = document.getElementById('demo-school-name');

if (emailInput) emailInput.value = DEMO_USERS[0].email;
if (demoSchoolName) demoSchoolName.textContent = DEMO_SCHOOL.name;

const EYE_OPEN = '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/>';
const EYE_OFF = '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>';

toggleBtn?.addEventListener('click', () => {
  const isHidden = passwordInput.type === 'password';
  passwordInput.type = isHidden ? 'text' : 'password';
  toggleBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
  if (eyeIcon) eyeIcon.innerHTML = isHidden ? EYE_OFF : EYE_OPEN;
});

form?.addEventListener('submit', (e) => {
  e.preventDefault();
  errorEl.classList.add('hidden');

  const email = form.email.value.trim();
  const password = form.password.value;

  if (!email || !password) {
    errorEl.textContent = 'Please enter your email address and password.';
    errorEl.classList.remove('hidden');
    return;
  }

  const account = authenticate(email, password);
  if (!account) {
    errorEl.textContent = 'Invalid demo credentials or inactive account. Use an active account and password.';
    errorEl.classList.remove('hidden');
    return;
  }

  // Mock sign-in: store a simple session flag for demo purposes.
  saveSession({
    name: account.name,
    role: account.role,
    email: account.email,
    school: DEMO_SCHOOL.name,
    signedInAt: new Date().toISOString(),
  });

  window.location.href = account.home || homeForRole(account.role);
});
