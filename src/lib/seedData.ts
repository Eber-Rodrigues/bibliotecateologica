import { collection, getDocs, doc, writeBatch } from 'firebase/firestore';
import { db } from './firebase';
import { Category, Question, BibleReference, Source } from '../types';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const INITIAL_CATEGORIES: Array<{ id: string; name: string; order: number }> = [
  { id: 'cat-1', name: 'Teologia Própria (Deus, atributos)', order: 1 },
  { id: 'cat-2', name: 'Trindade', order: 2 },
  { id: 'cat-3', name: 'Cristologia (Pessoa e obra de Cristo)', order: 3 },
  { id: 'cat-4', name: 'Pneumatologia (Espírito Santo)', order: 4 },
  { id: 'cat-5', name: 'Revelação e Escritura (Bibliologia)', order: 5 },
  { id: 'cat-6', name: 'Criação e Providência', order: 6 },
  { id: 'cat-7', name: 'Antropologia Teológica e Pecado (Hamartiologia)', order: 7 },
  { id: 'cat-8', name: 'Soteriologia (Salvação, eleição, expiação)', order: 8 },
  { id: 'cat-9', name: 'Eclesiologia (Igreja, sacramentos, governo)', order: 9 },
  { id: 'cat-10', name: 'Escatologia (Últimas coisas)', order: 10 },
  { id: 'cat-11', name: 'Ética Cristã e Vida Moral', order: 11 },
  { id: 'cat-12', name: 'Teologia Bíblica (Antigo Testamento)', order: 12 },
  { id: 'cat-13', name: 'Teologia Bíblica (Novo Testamento)', order: 13 },
  { id: 'cat-14', name: 'Apologética e Filosofia da Religião', order: 14 },
  { id: 'cat-15', name: 'História da Igreja e Dogma', order: 15 },
  { id: 'cat-16', name: 'Teologia Prática e Pastoral', order: 16 },
  { id: 'cat-17', name: 'Espiritualidade e Oração', order: 17 },
  { id: 'cat-18', name: 'Missiologia e Evangelização', order: 18 },
  { id: 'cat-19', name: 'Geral / Outros Tópicos', order: 19 },
];

export async function seedDatabaseIfEmpty(): Promise<boolean> {
  try {
    const catSnapshot = await getDocs(collection(db, 'categories'));
    if (!catSnapshot.empty) {
      return false; // Already seeded
    }

    const batch = writeBatch(db);

    // Seed Categories
    for (const cat of INITIAL_CATEGORIES) {
      const categoryRef = doc(db, 'categories', cat.id);
      const categoryData: Category = {
        id: cat.id,
        name: cat.name,
        order: cat.order,
      };
      batch.set(categoryRef, categoryData);
    }

    // Seed Questions
    const questionsToSeed: Array<{
      id: string;
      title: string;
      categoryId: string;
      status: 'estudado' | 'em_progresso' | 'precisa_pesquisa';
      answer?: string;
      personalNotes?: string;
      isFavorite?: boolean;
    }> = [
      // Teologia Própria
      {
        id: 'q-1',
        title: 'Quais são os atributos de Deus?',
        categoryId: 'cat-1',
        status: 'estudado',
        answer: '<p>Os atributos de Deus são divididos habitualmente em duas categorias teológicas principais: <strong>incomunicáveis</strong> (atributos que pertencem unicamente a Deus) e <strong>comunicáveis</strong> (atributos que Deus reflete parcialmente na humanidade criada à Sua imagem).</p><h3>Atributos Incomunicáveis</h3><ul><li><strong>Asseidade / Autossuficiência:</strong> Deus tem vida em Si mesmo e não depende de nada criado.</li><li><strong>Imutabilidade:</strong> A Sua natureza, caráter e promessas permanecem inalteráveis.</li><li><strong>Omnipresença:</strong> Deus está plenamente presente em todos os lugares em todo o tempo.</li><li><strong>Omnisciência:</strong> Conhece perfeitamente todas as coisas reais e possíveis.</li><li><strong>Omnipotência:</strong> Possui todo o poder supremo e soberano.</li></ul><h3>Atributos Comunicáveis</h3><ul><li><strong>Santidade e Justiça:</strong> Pureza absoluta e conformidade moral perfeita.</li><li><strong>Amor e Misericórdia:</strong> Bondade ativa e graça imerecida para com as Suas criaturas.</li><li><strong>Sabedoria e Verdade:</strong> Conhecimento aplicado com perfeição e absoluta fidelidade.</li></ul>',
        personalNotes: '<p>Aprofundar a leitura do capítulo sobre Atributos de Deus na <em>Teologia Sistemática</em> de Wayne Grudem e Stephen Charnock.</p>',
        isFavorite: true,
      },
      {
        id: 'q-2',
        title: 'Deus pode mudar de ideia?',
        categoryId: 'cat-1',
        status: 'precisa_pesquisa',
      },
      {
        id: 'q-3',
        title: 'Como pode Deus ser onisciente e o ser humano ter livre-arbítrio?',
        categoryId: 'cat-1',
        status: 'precisa_pesquisa',
      },

      // Trindade
      {
        id: 'q-4',
        title: 'Como pode Deus ser um e três?',
        categoryId: 'cat-2',
        status: 'estudado',
        answer: '<p>A doutrina clássica da Trindade afirma que existe <strong>um único Deus verdadeiro em essência ou substância</strong>, que subsiste eternamente em <strong>três Pessoas distintas</strong>: o Pai, o Filho e o Espírito Santo.</p><p>A Bíblia revela claramente que:</p><ol><li>Há apenas um só Deus (Deuteronómio 6:4; 1 Timóteo 2:5).</li><li>O Pai é Deus, o Filho é Deus e o Espírito Santo é Deus.</li><li>O Pai não é o Filho, o Filho não é o Espírito, e o Espírito não é o Pai.</li></ol>',
        isFavorite: true,
      },
      {
        id: 'q-5',
        title: 'O Espírito Santo é Deus?',
        categoryId: 'cat-2',
        status: 'precisa_pesquisa',
      },
      {
        id: 'q-6',
        title: 'O que significa "três pessoas, um só Deus"?',
        categoryId: 'cat-2',
        status: 'precisa_pesquisa',
      },

      // Cristologia
      {
        id: 'q-7',
        title: 'Jesus é verdadeiro Deus e verdadeiro Homem?',
        categoryId: 'cat-3',
        status: 'em_progresso',
      },
      {
        id: 'q-8',
        title: 'O que significa a união hipostática?',
        categoryId: 'cat-3',
        status: 'precisa_pesquisa',
      },

      // Pneumatologia
      {
        id: 'q-9',
        title: 'Qual é o papel do Espírito Santo na santificação?',
        categoryId: 'cat-4',
        status: 'precisa_pesquisa',
      },

      // Bibliologia
      {
        id: 'q-10',
        title: 'O que significa a inerrância da Bíblia?',
        categoryId: 'cat-5',
        status: 'em_progresso',
      },

      // Criação
      {
        id: 'q-11',
        title: 'Como conciliar a criação divina com a ciência?',
        categoryId: 'cat-6',
        status: 'precisa_pesquisa',
      },

      // Antropologia
      {
        id: 'q-12',
        title: 'O que é a Imago Dei no ser humano?',
        categoryId: 'cat-7',
        status: 'precisa_pesquisa',
      },

      // Soteriologia
      {
        id: 'q-13',
        title: 'Qual é a diferença entre Justificação e Santificação?',
        categoryId: 'cat-8',
        status: 'em_progresso',
      },

      // Eclesiologia
      {
        id: 'q-14',
        title: 'Quais são as marcas de uma igreja verdadeira?',
        categoryId: 'cat-9',
        status: 'precisa_pesquisa',
      },

      // Escatologia
      {
        id: 'q-15',
        title: 'O que é o Milénio em Apocalipse 20?',
        categoryId: 'cat-10',
        status: 'precisa_pesquisa',
      },

      // Ética
      {
        id: 'q-16',
        title: 'Como o cristão deve relacionar-se com a cultura?',
        categoryId: 'cat-11',
        status: 'precisa_pesquisa',
      },

      // Teologia Bíblica AT
      {
        id: 'q-17',
        title: 'Como Cristo é prefigurado no Antigo Testamento?',
        categoryId: 'cat-12',
        status: 'precisa_pesquisa',
      },

      // Teologia Bíblica NT
      {
        id: 'q-18',
        title: 'O que é o Reino de Deus nos Evangelhos?',
        categoryId: 'cat-13',
        status: 'precisa_pesquisa',
      },

      // Apologética
      {
        id: 'q-19',
        title: 'Como responder ao problema do sofrimento e do mal?',
        categoryId: 'cat-14',
        status: 'precisa_pesquisa',
      },

      // História da Igreja
      {
        id: 'q-20',
        title: 'Quais foram os 5 Solas da Reforma Protestante?',
        categoryId: 'cat-15',
        status: 'estudado',
        answer: '<p>Os Cinco Solas são cinco frases em latim que resumem as convicções teológicas fundamentais da Reforma Protestante do século XVI:</p><ul><li><strong>Sola Scriptura</strong> (Somente a Escritura): A Bíblia é a única autoridade inerrante para a fé e prática.</li><li><strong>Sola Fide</strong> (Somente a Fé): A justificação é recebida unicamente pela fé, sem o mérito de obras humanas.</li><li><strong>Sola Gratia</strong> (Somente a Graça): A salvação é um presente imerecido concedido exclusivamente pela graça de Deus.</li><li><strong>Solus Christus</strong> (Somente Cristo): Jesus Cristo é o único Mediador entre Deus e a humanidade.</li><li><strong>Soli Deo Gloria</strong> (Glória somente a Deus): Toda a glória na salvação pertence unicamente a Deus.</li></ul>',
      },
      {
        id: 'q-21',
        title: 'O que definiu o Concílio de Nicósia (325 d.C.)?',
        categoryId: 'cat-15',
        status: 'precisa_pesquisa',
      },

      // Teologia Prática
      {
        id: 'q-22',
        title: 'Qual é o propósito da pregação expositiva?',
        categoryId: 'cat-16',
        status: 'precisa_pesquisa',
      },

      // Espiritualidade
      {
        id: 'q-23',
        title: 'O que significa orar segundo a vontade de Deus?',
        categoryId: 'cat-17',
        status: 'em_progresso',
      },

      // Missiologia
      {
        id: 'q-24',
        title: 'O que é a Grande Comissão de Mateus 28?',
        categoryId: 'cat-18',
        status: 'precisa_pesquisa',
      },

      // Geral
      {
        id: 'q-25',
        title: 'Qual é a importância da Teologia Sistemática?',
        categoryId: 'cat-19',
        status: 'em_progresso',
      },
    ];

    const now = new Date().toISOString();

    for (const q of questionsToSeed) {
      const questionRef = doc(db, 'questions', q.id);
      const questionData: Question = {
        id: q.id,
        title: q.title,
        slug: slugify(q.title),
        categoryId: q.categoryId,
        status: q.status,
        answer: q.answer || '',
        personalNotes: q.personalNotes || '',
        tagIds: [],
        linkedQuestionIds: q.id === 'q-1' ? ['q-4', 'q-2'] : [],
        isFavorite: q.isFavorite || false,
        createdAt: now,
        updatedAt: now,
      };
      batch.set(questionRef, questionData);
    }

    // Seed sample Bible references for question q-1
    const ref1: BibleReference = {
      id: 'bref-1',
      questionId: 'q-1',
      book: 'João',
      bookCode: 'JHN',
      chapter: 4,
      verseStart: 24,
      verseTextARA: 'Deus é Espírito, e importa que os que o adoram o adorem em espírito e em verdade.',
      note: 'Afirmação explícita da essência espiritual e autossuficiente de Deus.',
    };

    const ref2: BibleReference = {
      id: 'bref-2',
      questionId: 'q-1',
      book: '1 João',
      bookCode: '1JN',
      chapter: 4,
      verseStart: 8,
      verseTextARA: 'Aquele que não ama não conhece a Deus; porque Deus é amor.',
      note: 'Atributo comunicável supremo da natureza moral divina.',
    };

    const ref3: BibleReference = {
      id: 'bref-3',
      questionId: 'q-4',
      book: 'Mateus',
      bookCode: 'MAT',
      chapter: 28,
      verseStart: 19,
      verseTextARA: 'Portanto ide, fazei discípulos de todas as nações, batizando-os em nome do Pai, e do Filho, e do Espírito Santo.',
      note: 'Fórmula batismal do Trino Deus com o nome singular e três pessoas.',
    };

    batch.set(doc(db, 'bibleReferences', ref1.id), ref1);
    batch.set(doc(db, 'bibleReferences', ref2.id), ref2);
    batch.set(doc(db, 'bibleReferences', ref3.id), ref3);

    // Seed sample Sources
    const source1: Source = {
      id: 'src-1',
      title: 'Teologia Sistemática',
      author: 'Wayne Grudem',
      type: 'livro',
      notes: 'Referência clássica para estudos de atributos e doutrinas bíblicas.',
      linkedQuestionIds: ['q-1', 'q-4'],
    };

    const source2: Source = {
      id: 'src-2',
      title: 'A Existência e os Atributos de Deus',
      author: 'Stephen Charnock',
      type: 'livro',
      notes: 'Tratado puritano profundo sobre a natureza divina.',
      linkedQuestionIds: ['q-1'],
    };

    batch.set(doc(db, 'sources', source1.id), source1);
    batch.set(doc(db, 'sources', source2.id), source2);

    await batch.commit();
    console.log('Successfully seeded categories, questions, bible references, and sources!');
    return true;
  } catch (err) {
    console.error('Error seeding database:', err);
    return false;
  }
}
