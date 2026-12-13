# Lumen Livros — E-commerce de Livraria Virtual (PI III • Faculdade Focus)

Aplicação web/mobile-first responsiva para venda de livros físicos e e-books nas categorias **Tecnologia**, **Ficção**, **Desenvolvimento Pessoal** e **Acadêmico**, estruturada conforme a documentação do **Projeto Interdisciplinar III (PI III)** e o modelo de dados **FlutterFlow.io + Firebase**.

## Telas Implementadas

1. **Tela 1 — Login e Cadastro (`AuthScreen`)**: alternância entre **Entrar** e **Criar Conta**, validação de campos, criação do documento inicial em `users/{userId}`, persistência de sessão e botão de preenchimento de conta demo.
2. **Tela 2 — Home / Catálogo de Livros (`CatalogScreen`)**: saudação ao leitor, atalhos para Carrinho (com badge), Atendimento IA e Avaliar App, busca instantânea por título/autor, filtros horizontais (`Todos`, `Tecnologia`, `Ficção`, `Desenvolvimento Pessoal`, `Acadêmico`), seção de destaques (`isFeatured == true`) e grade responsiva com 10 livros iniciais.
3. **Tela 3 — Detalhes do Livro (`BookDetailsScreen`)**: capa em destaque, categoria, preço formatado (BRL), indicador de estoque, sinopse completa, seletor de quantidade respeitando `stock` e CTA fixo na zona do polegar.
4. **Tela 4 — Carrinho de Compras (`CartScreen`)**: lista reativa da subcoleção `users/{userId}/cartItems`, controles `+`, `-` e remover item, subtotal por item, resumo financeiro e estado vazio.
5. **Tela 5 — Finalização da Compra e Pagamento Integrado (`CheckoutScreen`)**: seleção de método (`Cartão de Crédito`, `Pix`, `Gateway Integrado`), simulação de aprovação ou recusa para testes de usabilidade, gravação em `orders/{orderId}`, baixa de estoque em `books/{bookId}`, limpeza do carrinho e tela de **Pedido Confirmado**.
6. **Tela 6 — Atendimento / Chatbot / IA (`SupportChatScreen`)**: chat em tempo real persistido em `supportChats/{userId}/messages`, chips de sugestão rápida, indicador de `"digitando..."` e recomendações clicáveis conectadas ao catálogo e aos pedidos do usuário.
7. **Tela 7 — Avaliação da Qualidade do Aplicativo (`FeedbackScreen`)**: seletor interativo de 1 a 5 estrelas, comentário, salvamento em `appFeedback/{feedbackId}`, confirmação visual e lista de avaliações recentes.

## Modelagem Firebase Cloud Firestore

- `users/{userId}`: `name`, `email`, `createdAt`
  - `cartItems/{itemId}`: `bookId`, `title`, `price`, `coverUrl`, `quantity`
- `books/{bookId}`: `title`, `author`, `category`, `price`, `description`, `coverUrl`, `stock`, `isFeatured`
- `orders/{orderId}`: `userId`, `items`, `totalAmount`, `paymentStatus`, `paymentId`, `createdAt`
- `supportChats/{userId}`: `userId`, `updatedAt`
  - `messages/{messageId}`: `sender` (`"user" | "ai"`), `text`, `createdAt`
- `appFeedback/{feedbackId}`: `userId`, `userName`, `rating`, `comment`, `createdAt`

Regras de segurança prontas em [`firestore.rules`](./firestore.rules).

## Como Executar

```bash
npm install
npm run dev
```

### Modo Demonstração Local vs. Firebase Cloud Real
- **Sem `.env`:** o aplicativo funciona imediatamente no **Modo Demonstração Local**, espelhando 100% do schema do Firestore em `localStorage` com seed automático de 10 livros e conta demo (`leitor@lumenlivros.com.br` / `123456`).
- **Com Firebase real:** copie `.env.example` para `.env`, preencha as credenciais `VITE_FIREBASE_*` do seu projeto Firebase e habilite Authentication (E-mail/Senha) e Cloud Firestore.

## Deploy na Vercel

O projeto já está configurado com [`vercel.json`](./vercel.json), [`.vercelignore`](./.vercelignore), manifesto PWA e chunking otimizado no [`vite.config.ts`](./vite.config.ts):

1. **Via Vercel CLI:**
   ```bash
   npx vercel
   ```
   (ou `npx vercel --prod` para publicar em produção).
2. **Via GitHub + Painel da Vercel:**
   - Importe o repositório na Vercel (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
   - Opcionalmente, adicione as variáveis `VITE_FIREBASE_*` em **Settings → Environment Variables** caso queira conectar ao Firebase Cloud em produção (sem elas, sobe pronto no Modo Demonstração Local).

