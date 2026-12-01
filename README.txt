ASSISTENTE TÉCNICO AB — VERCEL AI GATEWAY

ESTRUTURA:
- index.html
- api/chat.js

CONFIGURAÇÃO NA VERCEL:
1. Abra o projeto que publica esta cópia do PCM.
2. Em Settings > Environment Variables, confirme AI_GATEWAY_API_KEY com a chave criada em AI Gateway (vck_...).
3. Opcional: crie AI_GATEWAY_MODEL com o valor openai/gpt-5.4. Se não criar, esse será o modelo padrão.
4. Faça Redeploy para as variáveis entrarem em vigor.

COMO FUNCIONA:
- O navegador chama /api/chat no próprio projeto.
- A função api/chat.js envia a pergunta ao endpoint https://ai-gateway.vercel.sh/v1/responses.
- A chave fica somente no servidor da Vercel; nunca coloque a chave no HTML ou no GitHub.

IMPORTANTE:
- Esta versão deste ZIP faz conversa com o modelo pelo Vercel AI Gateway.
- O código recebido neste ZIP não contém ainda integração de busca nos manuais internos nem ferramenta de pesquisa na internet. Essas funções precisam ser implementadas e testadas separadamente antes de afirmar que estão ativas.
- O uso do modelo pode gerar cobrança/créditos no Vercel AI Gateway e no provedor/modelo selecionado. Confira limites e consumo no painel.
- Publique primeiro em projeto de teste separado. Não substitua a versão de produção do PCM antes de testar login, permissões e navegação.
