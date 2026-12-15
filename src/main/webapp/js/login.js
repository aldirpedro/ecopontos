document.getElementById('formLogin').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const email = document.getElementById('email').value.trim().toLowerCase();
  const password = document.getElementById('password').value;
  const msg = document.getElementById('msg');
  try {
    const u = await api('auth/login', { method: 'POST', body: { email, password } });
    guardarLogin(email, password, u);
    location.href = u.papel === 'PROFESSOR' ? 'professor.html' : 'delegado.html';
  } catch (e) {
    mensagem(msg, e.message, 'erro');
  }
});
