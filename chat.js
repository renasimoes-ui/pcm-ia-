module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }
  if (!process.env.AI_GATEWAY_API_KEY) {
    return res.status(500).json({ error: 'A variável AI_GATEWAY_API_KEY não está configurada na Vercel.' });
  }
  try {
    const body = req.body || {};
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) return res.status(400).json({ error: 'Digite uma pergunta.' });
    if (message.length > 4000) return res.status(413).json({ error: 'A pergunta passou do limite de 4.000 caracteres.' });
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
    const input = [];
    for (const item of history) {
      if (!item || !['user', 'assistant'].includes(item.role) || typeof item.content !== 'string') continue;
      input.push({ role: item.role, content: item.content.slice(0, 4000) });
    }
    input.push({ role: 'user', content: message });
    const ai = await fetch('https://ai-gateway.vercel.sh/v1/responses', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.AI_GATEWAY_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.AI_GATEWAY_MODEL || 'openai/gpt-5.4',
        instructions: `Você é o Assistente Técnico AB, apoio técnico para manutenção industrial da AB Florestas e Madeiras. Responda sempre em português brasileiro, de forma prática, clara e organizada. Ajude a estruturar diagnósticos, checklists, hipóteses de falha, planejamento de manutenção e redação de observações de O.S. Não invente dados de máquinas, medidas, torques, folgas, códigos de peças, capacidades ou procedimentos específicos. Quando não houver informação suficiente, diga o que falta e peça modelo da máquina, componente, sintoma e contexto. Diferencie hipótese de fato confirmado. Para atividades perigosas, priorize bloqueio e etiquetagem de energias, procedimento interno, manual do fabricante e profissional habilitado; não oriente a neutralizar proteções ou trabalhar com equipamento energizado. Você ainda não tem acesso aos manuais internos da empresa: deixe isso claro quando a pergunta exigir uma especificação do equipamento.`,
        input,
        max_output_tokens: 900
      })
    });
    const payload = await ai.json();
    if (!ai.ok) {
      const detail = payload?.error?.message || 'Falha ao consultar o serviço de IA.';
      return res.status(ai.status >= 400 && ai.status < 500 ? 502 : 500).json({ error: detail });
    }
    const answer = (payload.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === 'output_text')
      .map(item => item.text)
      .join('\n')
      .trim();
    if (!answer) return res.status(502).json({ error: 'A IA não retornou texto. Tente novamente.' });
    return res.status(200).json({ answer });
  } catch (error) {
    console.error('Erro em /api/chat:', error);
    return res.status(500).json({ error: 'Erro interno ao processar a pergunta.' });
  }
}
