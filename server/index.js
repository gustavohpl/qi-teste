rom 'express';
import path from 'path';
import dotenv from 'dotenv';
import Stripe from 'stripe';
import { fileURLToPath } from 'url';


dotenv.config();


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const PORT = process.env.PORT || 8080;


app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));


// Endpoint para criar sessão do Checkout
app.post('/api/create-checkout-session', async (req, res) => {
try {
const { score = 0, email = '' } = req.body || {};


const session = await stripe.checkout.sessions.create({
mode: 'payment',
payment_method_types: ['card'],
// Stripe escolhe métodos conforme o país; com BRL, cartões OK
line_items: [
{
price_data: {
currency: 'brl',
product_data: {
name: 'Resultado do Teste de QI + Certificado',
description: `Liberação do relatório do teste (pontuação: ${score}).`
},
unit_amount: 300 // R$ 3,00 em centavos
},
quantity: 1
}
],
customer_email: email || undefined,
metadata: { score: String(score) },
success_url: `${req.headers.origin}/success.html?session_id={CHECKOUT_SESSION_ID}`,
cancel_url: `${req.headers.origin}/cancel.html`
});


res.json({ id: session.id });
} catch (err) {
console.error('Stripe error:', err.message);
res.status(500).json({ error: 'Falha ao criar sessão de pagamento.' });
}
});


app.listen(PORT, () => {
console.log(`Servidor rodando em http://localhost:${PORT}`);