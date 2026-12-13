import { Book, CartItem, Order } from '../types/models';
import { formatCurrencyBRL } from '../utils/formatters';

interface AssistantReply {
  text: string;
  recommendedBookIds?: string[];
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function buildAssistantReply(
  userMessage: string,
  books: Book[],
  orders: Order[],
  cartItems: CartItem[],
  userName: string
): AssistantReply {
  const q = normalizeText(userMessage);
  const firstName = userName.split(' ')[0] || 'leitor';

  // 1. Dúvidas sobre pedidos
  if (
    q.includes('pedido') ||
    q.includes('compra') ||
    q.includes('entrega') ||
    q.includes('status') ||
    q.includes('rastreio')
  ) {
    if (orders.length === 0) {
      if (cartItems.length > 0) {
        const count = cartItems.reduce((acc, item) => acc + item.quantity, 0);
        return {
          text: `${firstName}, você ainda não finalizou nenhum pedido, mas tem ${count} ${count === 1 ? 'livro' : 'livros'} no carrinho aguardando pagamento. Posso te ajudar a escolher mais algum título ou você pode ir direto para o Carrinho para concluir!`,
        };
      }
      return {
        text: `${firstName}, ainda não encontramos pedidos finalizados na sua conta. Assim que você concluir uma compra via Cartão, Pix ou Gateway, o código da transação e o status aparecerão confirmados na hora!`,
      };
    }

    const latestOrder = orders[0];
    const itemsLabel = latestOrder.items
      .map((i) => `${i.quantity}x ${i.title}`)
      .join(', ');
    return {
      text: `Seu pedido mais recente é o #${latestOrder.id}, no valor de ${formatCurrencyBRL(
        latestOrder.totalAmount
      )} (${itemsLabel}). Status do pagamento: Aprovado (transação ${latestOrder.paymentId}). Livros físicos seguem com despacho em até 24h úteis e e-books ficam disponíveis imediatamente.`,
    };
  }

  // 2. Recomendações de programação / tecnologia
  if (
    q.includes('programacao') ||
    q.includes('codigo') ||
    q.includes('tecnologia') ||
    q.includes('software') ||
    q.includes('ux') ||
    q.includes('design') ||
    q.includes('algoritmo')
  ) {
    const techBooks = books.filter((b) => b.category === 'Tecnologia' && b.stock > 0);
    const picked = techBooks.slice(0, 3);
    if (picked.length === 0) {
      return {
        text: 'No momento nossos títulos de Tecnologia estão com estoque esgotado, mas estamos reabastecendo em breve!',
      };
    }
    const list = picked
      .map((b) => `• ${b.title} (${b.author}) — ${formatCurrencyBRL(b.price)}`)
      .join('\n');
    return {
      text: `Excelente escolha, ${firstName}! Para tecnologia e programação, recomendo estes títulos do nosso catálogo:\n\n${list}\n\nToque em qualquer card abaixo para ver a sinopse completa e adicionar ao carrinho.`,
      recommendedBookIds: picked.map((b) => b.id),
    };
  }

  // 3. Ficção / ficção curta / romance / literatura
  if (
    q.includes('ficcao') ||
    q.includes('curta') ||
    q.includes('romance') ||
    q.includes('literatura') ||
    q.includes('historia') ||
    q.includes('conto')
  ) {
    const fictionBooks = books.filter((b) => b.category === 'Ficção' && b.stock > 0);
    // Prioriza ficção curta se o usuário pedir "curta"
    const ordered = q.includes('curta')
      ? [...fictionBooks].sort((a, b) => {
          const aShort = normalizeText(a.description).includes('curta') ? 1 : 0;
          const bShort = normalizeText(b.description).includes('curta') ? 1 : 0;
          return bShort - aShort;
        })
      : fictionBooks;
    const picked = ordered.slice(0, 3);
    const list = picked
      .map((b) => `• ${b.title} (${b.author}) — ${formatCurrencyBRL(b.price)}`)
      .join('\n');
    return {
      text: `Se você busca uma boa leitura de ficção, separei estas obras especialmente para você:\n\n${list}\n\nDestaque especial para "O Último Trem para Lisboa" se quiser uma leitura rápida e envolvente!`,
      recommendedBookIds: picked.map((b) => b.id),
    };
  }

  // 4. Desenvolvimento Pessoal / hábitos / produtividade
  if (
    q.includes('desenvolvimento') ||
    q.includes('habito') ||
    q.includes('foco') ||
    q.includes('lideranca') ||
    q.includes('produtividade') ||
    q.includes('comunicacao')
  ) {
    const devBooks = books.filter(
      (b) => b.category === 'Desenvolvimento Pessoal' && b.stock > 0
    );
    const list = devBooks
      .map((b) => `• ${b.title} (${b.author}) — ${formatCurrencyBRL(b.price)}`)
      .join('\n');
    return {
      text: `Para evolução pessoal e profissional, temos excelentes opções disponíveis:\n\n${list}`,
      recommendedBookIds: devBooks.map((b) => b.id),
    };
  }

  // 5. Acadêmico / TCC / faculdade / estudo
  if (
    q.includes('academico') ||
    q.includes('tcc') ||
    q.includes('faculdade') ||
    q.includes('cientifica') ||
    q.includes('estudo')
  ) {
    const academicBooks = books.filter(
      (b) => b.category === 'Acadêmico' && b.stock > 0
    );
    const list = academicBooks
      .map((b) => `• ${b.title} (${b.author}) — ${formatCurrencyBRL(b.price)}`)
      .join('\n');
    return {
      text: `Para projetos acadêmicos, TCC e estudos universitários, recomendo:\n\n${list}`,
      recommendedBookIds: academicBooks.map((b) => b.id),
    };
  }

  // 6. Destaques / melhores / recomendação geral
  if (
    q.includes('destaque') ||
    q.includes('recomende') ||
    q.includes('sugira') ||
    q.includes('indicacao') ||
    q.includes('melhor')
  ) {
    const featured = books.filter((b) => b.isFeatured && b.stock > 0).slice(0, 3);
    const list = featured
      .map((b) => `• ${b.title} (${b.category}) — ${formatCurrencyBRL(b.price)}`)
      .join('\n');
    return {
      text: `Estes são os destaques mais procurados hoje na Lumen Livros:\n\n${list}\n\nSe preferir, me diga um tema (Tecnologia, Ficção, Desenvolvimento Pessoal ou Acadêmico) que eu filtro para você!`,
      recommendedBookIds: featured.map((b) => b.id),
    };
  }

  // 7. Pagamento / Pix / cartão / e-book
  if (
    q.includes('pagamento') ||
    q.includes('pix') ||
    q.includes('cartao') ||
    q.includes('ebook') ||
    q.includes('e-book') ||
    q.includes('fisico')
  ) {
    return {
      text: `Aceitamos Cartão de Crédito, Pix com confirmação instantânea e Gateway Integrado. Trabalhamos tanto com livros físicos (envio com rastreio) quanto e-books digitais (PDF/EPUB liberados logo após a aprovação).`,
    };
  }

  // 8. Busca por título ou autor mencionado na mensagem
  const matchedBooks = books.filter(
    (b) =>
      normalizeText(b.title).includes(q) ||
      normalizeText(b.author).includes(q) ||
      q.split(/\s+/).some((word) => word.length >= 4 && normalizeText(b.title).includes(word))
  );

  if (matchedBooks.length > 0) {
    const picked = matchedBooks.slice(0, 3);
    const list = picked
      .map(
        (b) =>
          `• ${b.title} — ${formatCurrencyBRL(b.price)} (${
            b.stock > 0 ? `${b.stock} em estoque` : 'Esgotado'
          })`
      )
      .join('\n');
    return {
      text: `Encontrei estes títulos relacionados à sua busca:\n\n${list}`,
      recommendedBookIds: picked.map((b) => b.id),
    };
  }

  // Resposta padrão cordial e contextualizada
  return {
    text: `Olá, ${firstName}! Sou o assistente literário da Lumen Livros. Posso recomendar livros de Tecnologia, Ficção, Desenvolvimento Pessoal ou Acadêmico, tirar dúvidas sobre pagamentos/e-books ou consultar o status do seu pedido. Como posso ajudar agora?`,
  };
}
