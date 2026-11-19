// ShareBite front-end interactions. Form submissions are kept in this browser session only.
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
menuToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

const filterButtons = [...document.querySelectorAll('.filter-btn')];
const foodCards = [...document.querySelectorAll('.food-card')];
const listingCount = document.getElementById('listingCount');
function filterListings(filter) {
  let shown = 0;
  foodCards.forEach(card => {
    const visible = filter === 'all' || card.dataset.category === filter;
    card.hidden = !visible;
    if (visible) shown++;
  });
  listingCount.textContent = `${shown} listing${shown === 1 ? '' : 's'}`;
  filterButtons.forEach(button => button.classList.toggle('active', button.dataset.filter === filter));
}
filterButtons.forEach(button => button.addEventListener('click', () => filterListings(button.dataset.filter)));
document.getElementById('showAllBtn').addEventListener('click', () => {
  filterListings('all');
  document.getElementById('donations').scrollIntoView({behavior:'smooth'});
});

const toast = document.getElementById('toast');
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3600);
}
document.querySelectorAll('.claim-btn').forEach(button => {
  button.addEventListener('click', () => {
    showToast(`Pickup request noted for “${button.dataset.food}”. Connect a backend to notify the donor.`);
  });
});

const donationForm = document.getElementById('donationForm');
const formMessage = document.getElementById('formMessage');
donationForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!donationForm.reportValidity()) return;
  const data = new FormData(donationForm);
  const expiryDate = new Date(data.get('expiry'));
  if (Number.isNaN(expiryDate.getTime()) || expiryDate <= new Date()) {
    formMessage.textContent = 'Please choose a future pickup deadline.';
    formMessage.style.color = '#a34c32';
    return;
  }
  const item = {
    donor: data.get('donorName').trim(),
    food: data.get('foodName').trim(),
    quantity: data.get('quantity').trim(),
    category: data.get('category'),
    expiry: data.get('expiry'),
    pickup: data.get('pickup').trim(),
    notes: data.get('notes').trim()
  };
  // Demo behavior: retain submitted listings in memory only (not sent to a server).
  const saved = JSON.parse(sessionStorage.getItem('sharebiteListings') || '[]');
  saved.push(item);
  sessionStorage.setItem('sharebiteListings', JSON.stringify(saved));
  formMessage.style.color = '#3d7542';
  formMessage.textContent = `Thanks, ${item.donor}! Your demo listing has been recorded for this session.`;
  showToast('Donation details recorded in this browser session.');
  donationForm.reset();
});

// Illustrative project metrics; replace with live values when a backend is connected.
function countUp(id, target, suffix = '') {
  const element = document.getElementById(id);
  const start = performance.now();
  const duration = 900;
  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    element.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3))) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
countUp('foodStat', 248, '+');
countUp('donorStat', 36, '+');
countUp('pickupStat', 84, '+');
