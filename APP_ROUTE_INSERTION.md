# Inserção cirúrgica em `src/App.jsx`

O arquivo `src/App.jsx` atual está comprimido em uma linha no raw público.  
Por segurança, não substitua o arquivo inteiro às cegas.

## 1. Adicionar imports

Logo após os imports das rotas existentes:

```js
import FintechLanding from "./routes/FintechLanding.jsx";
import FintechLeadWizard from "./routes/FintechLeadWizard.jsx";
import FintechConsole from "./routes/FintechConsole.jsx";
```

## 2. Adicionar rotas

Dentro do bloco `<Routes>`, adicionar:

```jsx
<Route path="/fintech" element={<FintechLanding />} />
<Route path="/fintech/onboarding" element={<FintechLeadWizard />} />
<Route path="/fintech/app" element={<FintechConsole />} />
```

## 3. Não alterar agora

Não alterar neste patch mínimo:

- `/`
- `/patroai`
- `/orkio`
- `/app`
- `/admin`
- `/billing`
- `/privacy`
- `/terms`
- `/cookies`

## 4. Teste de regressão

Depois da inserção:

```bash
npm run build
```

Depois testar manualmente:

- `/fintech`
- `/fintech/onboarding`
- `/fintech/app`
- `/app`
- `/auth`
