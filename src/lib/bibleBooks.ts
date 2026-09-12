import { BibleBookInfo } from '../types';

export const BIBLE_BOOKS: BibleBookInfo[] = [
  // Antigo Testamento (39)
  { name: 'Génesis', code: 'GEN', testament: 'AT' },
  { name: 'Êxodo', code: 'EXO', testament: 'AT' },
  { name: 'Levítico', code: 'LEV', testament: 'AT' },
  { name: 'Números', code: 'NUM', testament: 'AT' },
  { name: 'Deuteronómio', code: 'DEU', testament: 'AT' },
  { name: 'Josué', code: 'JOS', testament: 'AT' },
  { name: 'Juízes', code: 'JDG', testament: 'AT' },
  { name: 'Rute', code: 'RUT', testament: 'AT' },
  { name: '1 Samuel', code: '1SA', testament: 'AT' },
  { name: '2 Samuel', code: '2SA', testament: 'AT' },
  { name: '1 Reis', code: '1KI', testament: 'AT' },
  { name: '2 Reis', code: '2KI', testament: 'AT' },
  { name: '1 Crónicas', code: '1CH', testament: 'AT' },
  { name: '2 Crónicas', code: '2CH', testament: 'AT' },
  { name: 'Esdras', code: 'EZR', testament: 'AT' },
  { name: 'Neemias', code: 'NEH', testament: 'AT' },
  { name: 'Ester', code: 'EST', testament: 'AT' },
  { name: 'Jó', code: 'JOB', testament: 'AT' },
  { name: 'Salmos', code: 'PSA', testament: 'AT' },
  { name: 'Provérbios', code: 'PRO', testament: 'AT' },
  { name: 'Eclesiastes', code: 'ECC', testament: 'AT' },
  { name: 'Cântico dos Cânticos', code: 'SNG', testament: 'AT' },
  { name: 'Isaías', code: 'ISA', testament: 'AT' },
  { name: 'Jeremias', code: 'JER', testament: 'AT' },
  { name: 'Lamentações', code: 'LAM', testament: 'AT' },
  { name: 'Ezequiel', code: 'EZK', testament: 'AT' },
  { name: 'Daniel', code: 'DAN', testament: 'AT' },
  { name: 'Oséias', code: 'HOS', testament: 'AT' },
  { name: 'Joel', code: 'JOL', testament: 'AT' },
  { name: 'Amós', code: 'AMO', testament: 'AT' },
  { name: 'Obadias', code: 'OBA', testament: 'AT' },
  { name: 'Jonas', code: 'JON', testament: 'AT' },
  { name: 'Miqueias', code: 'MIC', testament: 'AT' },
  { name: 'Naum', code: 'NAM', testament: 'AT' },
  { name: 'Habacuque', code: 'HAB', testament: 'AT' },
  { name: 'Sofonias', code: 'ZEP', testament: 'AT' },
  { name: 'Ageu', code: 'HAG', testament: 'AT' },
  { name: 'Zacarias', code: 'ZEC', testament: 'AT' },
  { name: 'Malaquias', code: 'MAL', testament: 'AT' },

  // Novo Testamento (27)
  { name: 'Mateus', code: 'MAT', testament: 'NT' },
  { name: 'Marcos', code: 'MRK', testament: 'NT' },
  { name: 'Lucas', code: 'LUK', testament: 'NT' },
  { name: 'João', code: 'JHN', testament: 'NT' },
  { name: 'Atos', code: 'ACT', testament: 'NT' },
  { name: 'Romanos', code: 'ROM', testament: 'NT' },
  { name: '1 Coríntios', code: '1CO', testament: 'NT' },
  { name: '2 Coríntios', code: '2CO', testament: 'NT' },
  { name: 'Gálatas', code: 'GAL', testament: 'NT' },
  { name: 'Efésios', code: 'EPH', testament: 'NT' },
  { name: 'Filipenses', code: 'PHP', testament: 'NT' },
  { name: 'Colossenses', code: 'COL', testament: 'NT' },
  { name: '1 Tessalonicenses', code: '1TH', testament: 'NT' },
  { name: '2 Tessalonicenses', code: '2TH', testament: 'NT' },
  { name: '1 Timóteo', code: '1TI', testament: 'NT' },
  { name: '2 Timóteo', code: '2TI', testament: 'NT' },
  { name: 'Tito', code: 'TIT', testament: 'NT' },
  { name: 'Filemón', code: 'PHM', testament: 'NT' },
  { name: 'Hebreus', code: 'HEB', testament: 'NT' },
  { name: 'Tiago', code: 'JAS', testament: 'NT' },
  { name: '1 Pedro', code: '1PE', testament: 'NT' },
  { name: '2 Pedro', code: '2PE', testament: 'NT' },
  { name: '1 João', code: '1JN', testament: 'NT' },
  { name: '2 João', code: '2JN', testament: 'NT' },
  { name: '3 João', code: '3JN', testament: 'NT' },
  { name: 'Judas', code: 'JUD', testament: 'NT' },
  { name: 'Apocalipse', code: 'REV', testament: 'NT' },
];

export function getBookByCode(code: string): BibleBookInfo | undefined {
  return BIBLE_BOOKS.find((b) => b.code === code);
}

export function getBookByName(name: string): BibleBookInfo | undefined {
  return BIBLE_BOOKS.find((b) => b.name.toLowerCase() === name.toLowerCase());
}

/**
 * Builds the bible.com (YouVersion) URL for Almeida Revista e Atualizada (version 1608)
 * Pattern: https://www.bible.com/bible/1608/{bookCode}.{chapter}.{verseStart}.ARA
 * or if verseEnd is set & differs: {bookCode}.{chapter}.{verseStart}-{verseEnd}.ARA
 */
export function getBibleComUrl(
  bookCode: string,
  chapter: number,
  verseStart: number,
  verseEnd?: number
): string {
  let verseSegment = `${verseStart}`;
  if (verseEnd && verseEnd > verseStart) {
    verseSegment += `-${verseEnd}`;
  }
  return `https://www.bible.com/bible/1608/${bookCode}.${chapter}.${verseSegment}.ARA`;
}

export function formatBibleReference(
  book: string,
  chapter: number,
  verseStart: number,
  verseEnd?: number
): string {
  if (verseEnd && verseEnd > verseStart) {
    return `${book} ${chapter}:${verseStart}-${verseEnd}`;
  }
  return `${book} ${chapter}:${verseStart}`;
}
