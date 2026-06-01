# Orkio → Fintech Frontend MVP

Modo operacional: PATCH_MINIMUM.

Este pacote cria uma vertical fintech isolada no frontend Orkio, sem alterar o backend como primeira ação.

## Arquivos novos

- `src/routes/FintechLanding.jsx`
- `src/routes/FintechLeadWizard.jsx`
- `src/routes/FintechConsole.jsx`
- `src/components/fintech/CreditPipeline.jsx`
- `src/components/fintech/AgentCard.jsx`
- `src/components/fintech/OperationSummary.jsx`
- `src/lib/fintechApi.js`

## Rotas a adicionar em `src/App.jsx`

Adicionar imports:

```js
import FintechLanding from "./routes/FintechLanding.jsx";
import FintechLeadWizard from "./routes/FintechLeadWizard.jsx";
import FintechConsole from "./routes/FintechConsole.jsx";
```

Adicionar routes dentro de `<Routes>`:

```jsx
<Route path="/fintech" element={<FintechLanding />} />
<Route path="/fintech/onboarding" element={<FintechLeadWizard />} />
<Route path="/fintech/app" element={<FintechConsole />} />
```

## Validação local

```bash
npm install
npm run build
npm run dev
```

Validar no navegador:

- `/fintech`
- `/fintech/onboarding`
- `/fintech/app`
- `/auth`
- `/app`

## Observação operacional

O MVP salva leads em `localStorage` e tenta sincronizar com o endpoint público já existente de lead empresarial.  
O console fintech tenta acionar `/api/chat/stream` via `chatStream` quando houver sessão autenticada.

Não considerar resolvido apenas pelo build. Validar fluxo real:

1. Abrir `/fintech`
2. Criar lead
3. Ir para `/fintech/app`
4. Ver lead no pipeline
5. Alterar status
6. Acionar agente com usuário autenticado
7. Observar resposta útil ou erro amigável
