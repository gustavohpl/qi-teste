// Banco de perguntas simples (podemos refinar depois)
const options = document.getElementById('options');
const bar = document.getElementById('bar');
const prev = document.getElementById('prev');
const next = document.getElementById('next');


function render() {
const q = QUESTIONS[i];
title.textContent = `${i+1}/${QUESTIONS.length} — ${q.q}`;
options.innerHTML = '';
q.options.forEach((opt, idx) => {
const div = document.createElement('div');
div.className = 'option' + (answers[i] === idx ? ' active' : '');
div.textContent = opt;
div.onclick = () => { answers[i] = idx; LS.set('q_answers', answers); render(); };
options.appendChild(div);
});
bar.style.width = `${((i)/QUESTIONS.length)*100}%`;
prev.disabled = i === 0;
next.textContent = i === QUESTIONS.length - 1 ? 'Finalizar' : 'Próxima';
}


prev.onclick = () => { if (i>0) { i--; LS.set('q_index', i); render(); } };
next.onclick = () => {
if (answers[i] == null) { alert('Escolha uma opção.'); return; }
if (i < QUESTIONS.length - 1) { i++; LS.set('q_index', i); render(); }
else {
const score = answers.reduce((acc, a, idx) => acc + (a === QUESTIONS[idx].correctIndex ? 1 : 0), 0);
LS.set('q_score', score);
location.href = '/result.html';
}
};


render();
}


if (page === 'result.html') {
const score = LS.get('q_score', 0);
const total = QUESTIONS.length;
const pct = Math.round((score/total)*100);
const summary = document.getElementById('summary');
summary.textContent = `Você acertou ${score} de ${total} (${pct}%).`;


document.getElementById('pay').onclick = async () => {
const email = document.getElementById('email').value.trim();
try {
const r = await fetch('/api/create-checkout-session', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ score: pct, email })
});
const data = await r.json();
if (!data.id) throw new Error('Falha ao criar sessão.');
// Redirecionar para o Stripe Checkout
location.href = `https://checkout.stripe.com/c/pay/${data.id}`; // Stripe cuida do host correto
} catch (e) {
alert('Erro ao iniciar pagamento.');
console.error(e);
}
};
}