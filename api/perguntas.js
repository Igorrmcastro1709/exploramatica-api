export default async function handler(req, res) {
// Permite chamadas do seu site (CORS)
res.setHeader(‘Access-Control-Allow-Origin’, ‘*’);
res.setHeader(‘Access-Control-Allow-Methods’, ‘POST, OPTIONS’);
res.setHeader(‘Access-Control-Allow-Headers’, ‘Content-Type’);

// Responde ao “preflight” do navegador
if (req.method === ‘OPTIONS’) return res.status(200).end();
if (req.method !== ‘POST’) return res.status(405).json({ error: ‘Método não permitido’ });

const { tema } = req.body;
if (!tema) return res.status(400).json({ error: ‘Tema não informado’ });

const temaNames = {
bio: ‘Biologia’,
cos: ‘Astronomia e Cosmos’,
rob: ‘Robótica e Tecnologia’,
fut: ‘Futuro e Sustentabilidade’
};

const nomeTema = temaNames[tema];
if (!nomeTema) return res.status(400).json({ error: ‘Tema inválido’ });

try {
const response = await fetch(‘https://api.anthropic.com/v1/messages’, {
method: ‘POST’,
headers: {
‘Content-Type’: ‘application/json’,
‘x-api-key’: process.env.ANTHROPIC_API_KEY, // ← chave fica AQUI, segura no servidor
‘anthropic-version’: ‘2023-06-01’
},
body: JSON.stringify({
model: ‘claude-haiku-4-5-20251001’, // modelo rápido e barato para perguntas
max_tokens: 1000,
messages: [{
role: ‘user’,
content: `Crie 5 perguntas de múltipla escolha sobre ${nomeTema} para crianças de 9 a 11 anos. As perguntas devem ser curiosas, educativas e variadas (não apenas matemática). Responda SOMENTE com um array JSON válido, sem texto antes ou depois, neste formato exato: [ {"p": "texto da pergunta", "o": ["opção A", "opção B", "opção C", "opção D"], "c": 0} ] onde "c" é o índice (0-3) da resposta correta. Gere 5 perguntas diferentes e interessantes.`
}]
})
});

```
if (!response.ok) {
  const err = await response.json();
  console.error('Erro Anthropic:', err);
  return res.status(500).json({ error: 'Erro ao chamar a API' });
}

const data = await response.json();
const text = data.content.map(b => b.text || '').join('');
const clean = text.replace(/```json|```/g, '').trim();
const perguntas = JSON.parse(clean);

return res.status(200).json({ perguntas });
```

} catch (err) {
console.error(‘Erro interno:’, err);
return res.status(500).json({ error: ‘Erro interno do servidor’ });
}
}
