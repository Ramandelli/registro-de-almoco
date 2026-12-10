# Registro de Almoço

Kiosque de registro de refeições de funcionários com **reconhecimento facial** e QR Code: o funcionário se identifica pela câmera e o registro é feito em segundos, sem tocar na tela.

## Funcionalidades

- **Reconhecimento facial rodando 100% no navegador**: extração de descritores faciais com face-api.js e comparação por distância — nenhuma imagem sai do equipamento
- **Cadastro de funcionários com amostras de rosto** e treinamento do descritor, tolerando diferença de iluminação e ângulo
- **Detecção de vida (anti-fraude)** para garantir que é uma pessoa real na frente da câmera
- **Fluxos alternativos por QR Code, código manual e visitante**, para o registro nunca travar quando a câmera falha
- **Painel administrativo** com filtros por período e funcionário, exclusão em cascata e cálculo automático de refeições
- **Exportação dos registros para Excel (xlsx)** com colunas formatadas

## Stack

| Camada | Tecnologias |
| --- | --- |
| Front-end | Vue 3, Vite, Vue Router |
| Backend | Firebase (Authentication + Firestore) |
| Facial | face-api.js (processado no navegador) |
| QR Code | html5-qrcode, qrcode |
| Planilhas | SheetJS (xlsx) |

## Como rodar

```sh
npm install
npm run dev      # servidor de desenvolvimento
npm run build    # build de produção
```

> É preciso ter um projeto Firebase configurado — as credenciais ficam em `src/firebase.js`.

## Estrutura

```
src/views/Register.vue       kiosque de registro (câmera e facial)
src/views/Admin.vue          painel administrativo
src/views/AdminLogin.vue     login do painel
src/components/              componentes da interface
src/utils/faceApi.js         extração e comparação de descritores faciais
src/utils/liveness.js        detecção de vida
src/utils/mealCalc.js        cálculo automático de refeições
```


## Credenciais

O repositório não inclui credenciais:

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com) (Authentication + Firestore)
2. Substitua os placeholders da configuração do Firebase em `src/firebase.js`:
   - `apiKey: "SUA_FIREBASE_API_KEY"` e os demais campos do `firebaseConfig`
3. Ao usar o script de demonstração `scripts/seed_planilha_demo.mjs`, troque também `SUA_FIREBASE_API_KEY` pelo valor do seu projeto
