import { Book } from '../types/models';

interface CoverSpec {
  bg1: string;
  bg2: string;
  accent: string;
  titleTop: string;
  titleBottom: string;
  author: string;
  tag: string;
  motif: 'grid' | 'orbit' | 'wave' | 'arch' | 'prism';
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function createEditorialCoverSvg(spec: CoverSpec): string {
  const motifSvg = (() => {
    switch (spec.motif) {
      case 'grid':
        return `
          <g opacity="0.22" stroke="${spec.accent}" stroke-width="1.2" fill="none">
            <rect x="42" y="135" width="156" height="156" rx="8" />
            <line x1="94" y1="135" x2="94" y2="291" />
            <line x1="146" y1="135" x2="146" y2="291" />
            <line x1="42" y1="187" x2="198" y2="187" />
            <line x1="42" y1="239" x2="198" y2="239" />
            <circle cx="146" cy="187" r="22" fill="${spec.accent}" fill-opacity="0.35" />
          </g>`;
      case 'orbit':
        return `
          <g opacity="0.28" stroke="${spec.accent}" stroke-width="1.5" fill="none">
            <circle cx="120" cy="212" r="68" />
            <circle cx="120" cy="212" r="42" stroke-dasharray="5 5" />
            <circle cx="168" cy="164" r="14" fill="${spec.accent}" fill-opacity="0.55" stroke="none" />
            <circle cx="80" cy="245" r="8" fill="#FFFFFF" fill-opacity="0.55" stroke="none" />
          </g>`;
      case 'wave':
        return `
          <g opacity="0.26" fill="none" stroke="${spec.accent}" stroke-width="2">
            <path d="M24 220 Q 72 165, 120 220 T 216 220" />
            <path d="M24 242 Q 72 187, 120 242 T 216 242" opacity="0.7" />
            <path d="M24 264 Q 72 209, 120 264 T 216 264" opacity="0.4" />
            <circle cx="120" cy="182" r="24" fill="${spec.accent}" fill-opacity="0.32" stroke="none" />
          </g>`;
      case 'arch':
        return `
          <g opacity="0.28">
            <path d="M58 290 L58 195 A62 62 0 0 1 182 195 L182 290 Z" fill="none" stroke="${spec.accent}" stroke-width="2" />
            <path d="M84 290 L84 205 A36 36 0 0 1 156 205 L156 290 Z" fill="${spec.accent}" fill-opacity="0.25" />
          </g>`;
      case 'prism':
        return `
          <g opacity="0.28">
            <polygon points="120,136 186,262 54,262" fill="none" stroke="${spec.accent}" stroke-width="2" />
            <polygon points="120,168 164,250 76,250" fill="${spec.accent}" fill-opacity="0.3" />
          </g>`;
    }
  })();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 340" width="240" height="340">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${spec.bg1}" />
        <stop offset="100%" stop-color="${spec.bg2}" />
      </linearGradient>
    </defs>
    <rect width="240" height="340" rx="10" fill="url(#g)" />
    <rect x="0" y="0" width="12" height="340" fill="#000000" opacity="0.16" />
    <rect x="12" y="0" width="2" height="340" fill="#FFFFFF" opacity="0.12" />
    ${motifSvg}
    <rect x="26" y="28" width="96" height="20" rx="10" fill="${spec.accent}" fill-opacity="0.22" />
    <text x="36" y="42" font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="700" letter-spacing="1.2" fill="${spec.accent}">${escapeXml(spec.tag.toUpperCase())}</text>
    <text x="26" y="84" font-family="Georgia, serif" font-size="22" font-weight="700" fill="#FFFFFF">${escapeXml(spec.titleTop)}</text>
    <text x="26" y="110" font-family="Georgia, serif" font-size="22" font-weight="700" fill="#FFFFFF">${escapeXml(spec.titleBottom)}</text>
    <line x1="26" y1="294" x2="214" y2="294" stroke="#FFFFFF" stroke-opacity="0.2" stroke-width="1" />
    <text x="26" y="314" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="500" fill="#FFFFFF" fill-opacity="0.88">${escapeXml(spec.author)}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const SEED_BOOKS: Book[] = [
  {
    id: 'book-01',
    title: 'Arquitetura Limpa na Prática',
    author: 'Lucas Andrade',
    category: 'Tecnologia',
    price: 79.9,
    description:
      'Edição Física + E-book PDF. Um guia direto ao ponto sobre modularização, separação de responsabilidades, Firebase escalável e padrões modernos para aplicações mobile e web de alta manutenção.',
    coverUrl: createEditorialCoverSvg({
      bg1: '#0F172A',
      bg2: '#1E293B',
      accent: '#38BDF8',
      titleTop: 'Arquitetura',
      titleBottom: 'Limpa',
      author: 'Lucas Andrade',
      tag: 'Tecnologia',
      motif: 'grid',
    }),
    stock: 14,
    isFeatured: true,
  },
  {
    id: 'book-02',
    title: 'Algoritmos e Estruturas Modernas',
    author: 'Mariana Costa',
    category: 'Tecnologia',
    price: 64.5,
    description:
      'E-book Interativo. Domine árvores, grafos, busca eficiente e programação dinâmica com exemplos práticos comentados passo a passo para entrevistas técnicas e projetos reais.',
    coverUrl: createEditorialCoverSvg({
      bg1: '#172554',
      bg2: '#312E81',
      accent: '#A5B4FC',
      titleTop: 'Algoritmos',
      titleBottom: 'Modernos',
      author: 'Mariana Costa',
      tag: 'Tecnologia',
      motif: 'prism',
    }),
    stock: 9,
    isFeatured: false,
  },
  {
    id: 'book-03',
    title: 'Design de Interfaces e UX Mobile',
    author: 'Rafael Nogueira',
    category: 'Tecnologia',
    price: 58.0,
    description:
      'Edição Física (Capa Flexível). Aprenda tipografia editorial, hierarquia visual, zona do polegar, microinterações e testes de usabilidade para produtos digitais centrados no leitor.',
    coverUrl: createEditorialCoverSvg({
      bg1: '#18181B',
      bg2: '#27272A',
      accent: '#F59E0B',
      titleTop: 'Design de',
      titleBottom: 'Interfaces UX',
      author: 'Rafael Nogueira',
      tag: 'Tecnologia',
      motif: 'grid',
    }),
    stock: 6,
    isFeatured: true,
  },
  {
    id: 'book-04',
    title: 'A Biblioteca das Horas Silenciosas',
    author: 'Clara Vasconcelos',
    category: 'Ficção',
    price: 49.9,
    description:
      'Edição Física (Capa Dura). Em uma cidade litorânea onde os relógios param ao entardecer, uma restauradora de manuscritos descobre cartas que conectam três gerações de leitores apaixonados.',
    coverUrl: createEditorialCoverSvg({
      bg1: '#3B0764',
      bg2: '#581C87',
      accent: '#FDE047',
      titleTop: 'Biblioteca das',
      titleBottom: 'Horas',
      author: 'Clara Vasconcelos',
      tag: 'Ficção',
      motif: 'orbit',
    }),
    stock: 18,
    isFeatured: true,
  },
  {
    id: 'book-05',
    title: 'O Último Trem para Lisboa',
    author: 'Henrique Tavares',
    category: 'Ficção',
    price: 36.9,
    description:
      'Ficção Curta (E-book + Pocket). Uma leitura envolvente de apenas 140 páginas sobre encontros inesperados, memória e recomeços durante uma viagem noturna pela Europa.',
    coverUrl: createEditorialCoverSvg({
      bg1: '#7C2D12',
      bg2: '#9A3412',
      accent: '#FDBA74',
      titleTop: 'Último Trem',
      titleBottom: 'para Lisboa',
      author: 'Henrique Tavares',
      tag: 'Ficção',
      motif: 'arch',
    }),
    stock: 11,
    isFeatured: false,
  },
  {
    id: 'book-06',
    title: 'Crônicas do Observatório Sul',
    author: 'Beatriz Almeida',
    category: 'Ficção',
    price: 44.0,
    description:
      'Edição Física. Contos curtos de ficção especulativa ambientados em um observatório astronômico no interior do Brasil, misturando lirismo, mistério e ciência.',
    coverUrl: createEditorialCoverSvg({
      bg1: '#064E3B',
      bg2: '#065F46',
      accent: '#6EE7B7',
      titleTop: 'Crônicas do',
      titleBottom: 'Observatório',
      author: 'Beatriz Almeida',
      tag: 'Ficção',
      motif: 'orbit',
    }),
    stock: 7,
    isFeatured: false,
  },
  {
    id: 'book-07',
    title: 'Hábitos de Foco Profundo',
    author: 'Dr. Eduardo Mendes',
    category: 'Desenvolvimento Pessoal',
    price: 42.9,
    description:
      'Edição Física + Guia Prático. Estratégias baseadas em ciência cognitiva para eliminar distrações digitais, construir rotinas de estudo consistentes e recuperar a concentração.',
    coverUrl: createEditorialCoverSvg({
      bg1: '#78350F',
      bg2: '#92400E',
      accent: '#FDE68A',
      titleTop: 'Hábitos de',
      titleBottom: 'Foco Profundo',
      author: 'Dr. Eduardo Mendes',
      tag: 'Desenv. Pessoal',
      motif: 'wave',
    }),
    stock: 15,
    isFeatured: true,
  },
  {
    id: 'book-08',
    title: 'Comunicação Clara & Liderança',
    author: 'Fernanda Pires',
    category: 'Desenvolvimento Pessoal',
    price: 39.5,
    description:
      'E-book EPUB/PDF. Técnicas práticas para conduzir conversas difíceis, apresentar projetos com segurança e colaborar melhor em equipes multidisciplinares.',
    coverUrl: createEditorialCoverSvg({
      bg1: '#881337',
      bg2: '#9F1239',
      accent: '#FDA4AF',
      titleTop: 'Comunicação',
      titleBottom: 'Clara',
      author: 'Fernanda Pires',
      tag: 'Desenv. Pessoal',
      motif: 'wave',
    }),
    stock: 20,
    isFeatured: false,
  },
  {
    id: 'book-09',
    title: 'Metodologia Científica e TCC',
    author: 'Prof.ª Helena Duarte',
    category: 'Acadêmico',
    price: 54.9,
    description:
      'Edição Física Atualizada (ABNT). Manual completo para elaboração de projetos interdisciplinares, revisão bibliográfica, coleta de dados e defesa acadêmica sem mistérios.',
    coverUrl: createEditorialCoverSvg({
      bg1: '#1E3A5F',
      bg2: '#0F2942',
      accent: '#93C5FD',
      titleTop: 'Metodologia',
      titleBottom: 'Científica',
      author: 'Prof.ª Helena Duarte',
      tag: 'Acadêmico',
      motif: 'arch',
    }),
    stock: 12,
    isFeatured: false,
  },
  {
    id: 'book-10',
    title: 'Engenharia de Software Aplicada',
    author: 'Prof. Ricardo Borges',
    category: 'Acadêmico',
    price: 89.0,
    description:
      'Edição Física Universitária. Levantamento de requisitos, modelagem de dados NoSQL, testes de usabilidade e ciclo completo de entrega de software para cursos de computação.',
    coverUrl: createEditorialCoverSvg({
      bg1: '#14532D',
      bg2: '#166534',
      accent: '#86EFAC',
      titleTop: 'Engenharia de',
      titleBottom: 'Software',
      author: 'Prof. Ricardo Borges',
      tag: 'Acadêmico',
      motif: 'prism',
    }),
    stock: 5,
    isFeatured: false,
  },
];
