const form = document.querySelector('form');
const list = document.querySelector('ul');
const template = document.querySelector('template');
const storageKey = 'pocket.expenses.v1';
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const money = cents => currency.format(cents / 100);
let expenses = [];
let canSave = true;

function warn() {
  const status = document.querySelector('#status');
  status.className = 'warning';
  status.textContent = 'Changes won’t be saved';
  canSave = false;
}

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
  if (Array.isArray(saved) && saved.every(item =>
    typeof item?.name === 'string' && typeof item.category === 'string' &&
    Number.isSafeInteger(item.cents) && item.cents > 0
  )) {
    expenses = saved;
  } else {
    warn();
  }
} catch {
  warn();
}

function update() {
  if (canSave) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(expenses));
    } catch {
      warn();
    }
  }
  render();
}

function render() {
  const total = expenses.reduce((sum, item) => sum + item.cents, 0);
  document.querySelector('#total').textContent = money(total);
  document.querySelector('#count').textContent =
    expenses.length + (expenses.length === 1 ? ' expense' : ' expenses');
  document.querySelector('#empty').hidden = expenses.length > 0;
  list.replaceChildren();

  expenses.forEach(({name, cents, category}, index) => {
    const row = template.content.firstElementChild.cloneNode(true);
    row.querySelector('b').textContent = name;
    row.querySelector('small').textContent = category;
    row.querySelector('strong').textContent = money(cents);
    const button = row.querySelector('button');
    button.setAttribute('aria-label', 'Delete ' + name);
    button.addEventListener('click', () => {
      expenses.splice(index, 1);
      update();
    });
    list.append(row);
  });
}

form.addEventListener('submit', event => {
  event.preventDefault();
  expenses.unshift({
    name: form.elements.name.value.trim(),
    cents: Math.round(form.elements.amount.valueAsNumber * 100),
    category: form.elements.category.value
  });
  update();
  form.reset();
  form.elements.name.focus();
});

render();
