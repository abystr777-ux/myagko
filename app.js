const calculator = document.querySelector('#calculator');
const booking = document.querySelector('#booking');
const form = booking.querySelector('form');
const statusLine = booking.querySelector('.status');
const extra = calculator.querySelector('#extra');
const publicDemo = location.hostname.endsWith('.netlify.app');
if (publicDemo) {
  form.querySelector('.hint').textContent = 'Демонстрационная запись. Используйте тестовые данные. Заявка останется в этой вкладке.';
}
const selected = () => calculator.querySelector('[name=model]:checked');
form.querySelector('.choices').replaceWith(calculator.querySelector('.choices').cloneNode(true));

function updateOptions(dialog) {
  const model = dialog.querySelector('[name=model]:checked');
  const toggle = dialog.querySelector('.switch-row input');
  const hasSleeperOption = ['two', 'three', 'corner'].includes(model.value);
  toggle.disabled = !hasSleeperOption;
  toggle.closest('label').hidden = !hasSleeperOption;
  if (toggle.disabled) toggle.checked = false;
  if (dialog === calculator) {
    const total = Number(model.dataset.price) + (toggle.checked ? 800 : 0);
    calculator.querySelector('output').value = 'от ' + total.toLocaleString('ru-RU') + ' ₽';
  }
}
for (const dialog of [calculator, booking]) {
  dialog.addEventListener('change', () => updateOptions(dialog));
}
document.querySelectorAll('.calc').forEach(button => button.onclick = () => calculator.showModal());
document.querySelectorAll('.book').forEach(button => button.onclick = () => {
  if (calculator.open) {
    form.elements.model.value = selected().value;
    form.elements.sleeper.checked = extra.checked;
    calculator.close();
  }
  updateOptions(booking);
  form.hidden = false;
  statusLine.textContent = '';
  booking.showModal();
});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  const fields = form.elements;
  const phone = fields.phone.value.replace(/[^0-9]/g, '');
  if (phone.length < 7 || phone.length > 15 || !fields.name.value.trim()) {
    statusLine.textContent = 'Проверьте имя и номер телефона.';
    return;
  }
  const submit = form.querySelector('button');
  submit.disabled = true;
  statusLine.textContent = 'Сохраняем заявку…';
  try {
    if (publicDemo) {
      sessionStorage.setItem('demo-booking', JSON.stringify(Object.fromEntries(new FormData(form))));
      form.reset();
      form.hidden = true;
      statusLine.textContent = 'Демонстрационная заявка сохранена в этой вкладке.';
      return;
    }
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({name: fields.name.value.trim(), phone: fields.phone.value,
        model: fields.model.value, sleeper: fields.sleeper.checked, details: fields.details.value.trim()})
    });
    if (response.status !== 201) throw new Error();
    form.reset();
    form.hidden = true;
    statusLine.textContent = 'Демонстрационная заявка сохранена на этом компьютере.';
  } catch {
    statusLine.textContent = 'Заявка не сохранена. Проверьте, открыт ли сайт через локальный сервер, и попробуйте ещё раз.';
  } finally {
    submit.disabled = false;
  }
});
