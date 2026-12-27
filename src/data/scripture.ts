export interface ScriptureVerse {
  book: string;
  chapter: number;
  verse: number;
  text: string;
}

export interface ScriptureBookGroup {
  book: string;
  testament: 'Old Testament' | 'New Testament';
  chapters: number[];
}

export const SCRIPTURE_VERSES: ScriptureVerse[] = [
  // Genesis 1
  { book: 'Genesis', chapter: 1, verse: 1, text: 'In the beginning God created the heaven and the earth.' },
  { book: 'Genesis', chapter: 1, verse: 2, text: 'And the earth was without form, and void; and darkness was upon the face of the deep. And the Spirit of God moved upon the face of the waters.' },
  { book: 'Genesis', chapter: 1, verse: 3, text: 'And God said, Let there be light: and there was light.' },
  { book: 'Genesis', chapter: 1, verse: 4, text: 'And God saw the light, that it was good: and God divided the light from the darkness.' },
  // Psalms 23
  { book: 'Psalms', chapter: 23, verse: 1, text: 'The LORD is my shepherd; I shall not want.' },
  { book: 'Psalms', chapter: 23, verse: 2, text: 'He maketh me to lie down in green pastures: he leadeth me beside the still waters.' },
  { book: 'Psalms', chapter: 23, verse: 3, text: 'He restoreth my soul: he leadeth me in the paths of righteousness for his name’s sake.' },
  { book: 'Psalms', chapter: 23, verse: 4, text: 'Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me; thy rod and thy staff they comfort me.' },
  { book: 'Psalms', chapter: 23, verse: 5, text: 'Thou preparest a table before me in the presence of mine enemies: thou anointest my head with oil; my cup runneth over.' },
  { book: 'Psalms', chapter: 23, verse: 6, text: 'Surely goodness and mercy shall follow me all the days of my life: and I will dwell in the house of the LORD for ever.' },
  // Psalms 46
  { book: 'Psalms', chapter: 46, verse: 1, text: 'God is our refuge and strength, a very present help in trouble.' },
  { book: 'Psalms', chapter: 46, verse: 2, text: 'Therefore will not we fear, though the earth be removed, and though the mountains be carried into the midst of the sea;' },
  { book: 'Psalms', chapter: 46, verse: 10, text: 'Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.' },
  // Psalms 91
  { book: 'Psalms', chapter: 91, verse: 1, text: 'He that dwelleth in the secret place of the most High shall abide under the shadow of the Almighty.' },
  { book: 'Psalms', chapter: 91, verse: 2, text: 'I will say of the LORD, He is my refuge and my fortress: my God; in him will I trust.' },
  { book: 'Psalms', chapter: 91, verse: 4, text: 'He shall cover thee with his feathers, and under his wings shalt thou trust: his truth shall be thy shield and buckler.' },
  // Psalms 100
  { book: 'Psalms', chapter: 100, verse: 1, text: 'Make a joyful noise unto the LORD, all ye lands.' },
  { book: 'Psalms', chapter: 100, verse: 2, text: 'Serve the LORD with gladness: come before his presence with singing.' },
  { book: 'Psalms', chapter: 100, verse: 4, text: 'Enter into his gates with thanksgiving, and into his courts with praise: be thankful unto him, and bless his name.' },
  { book: 'Psalms', chapter: 100, verse: 5, text: 'For the LORD is good; his mercy is everlasting; and his truth endureth to all generations.' },
  // Psalms 121
  { book: 'Psalms', chapter: 121, verse: 1, text: 'I will lift up mine eyes unto the hills, from whence cometh my help.' },
  { book: 'Psalms', chapter: 121, verse: 2, text: 'My help cometh from the LORD, which made heaven and earth.' },
  // Proverbs 3
  { book: 'Proverbs', chapter: 3, verse: 5, text: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding.' },
  { book: 'Proverbs', chapter: 3, verse: 6, text: 'In all thy ways acknowledge him, and he shall direct thy paths.' },
  // Isaiah 40
  { book: 'Isaiah', chapter: 40, verse: 28, text: 'Hast thou not known? hast thou not heard, that the everlasting God, the LORD, the Creator of the ends of the earth, fainteth not, neither is weary?' },
  { book: 'Isaiah', chapter: 40, verse: 29, text: 'He giveth power to the faint; and to them that have no might he increaseth strength.' },
  { book: 'Isaiah', chapter: 40, verse: 31, text: 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.' },
  // Isaiah 41
  { book: 'Isaiah', chapter: 41, verse: 10, text: 'Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.' },
  // Jeremiah 29
  { book: 'Jeremiah', chapter: 29, verse: 11, text: 'For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.' },
  // Matthew 5
  { book: 'Matthew', chapter: 5, verse: 14, text: 'Ye are the light of the world. A city that is set on an hill cannot be hid.' },
  { book: 'Matthew', chapter: 5, verse: 16, text: 'Let your light so shine before men, that they may see your good works, and glorify your Father which is in heaven.' },
  // Matthew 6
  { book: 'Matthew', chapter: 6, verse: 33, text: 'But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.' },
  // Matthew 11
  { book: 'Matthew', chapter: 11, verse: 28, text: 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.' },
  { book: 'Matthew', chapter: 11, verse: 29, text: 'Take my yoke upon you, and learn of me; for I am meek and lowly in heart: and ye shall find rest unto your souls.' },
  { book: 'Matthew', chapter: 11, verse: 30, text: 'For my yoke is easy, and my burden is light.' },
  // Matthew 28
  { book: 'Matthew', chapter: 28, verse: 19, text: 'Go ye therefore, and teach all nations, baptizing them in the name of the Father, and of the Son, and of the Holy Ghost:' },
  { book: 'Matthew', chapter: 28, verse: 20, text: 'Teaching them to observe all things whatsoever I have commanded you: and, lo, I am with you alway, even unto the end of the world. Amen.' },
  // John 1
  { book: 'John', chapter: 1, verse: 1, text: 'In the beginning was the Word, and the Word was with God, and the Word was God.' },
  { book: 'John', chapter: 1, verse: 4, text: 'In him was life; and the life was the light of men.' },
  { book: 'John', chapter: 1, verse: 5, text: 'And the light shineth in darkness; and the darkness comprehended it not.' },
  // John 3
  { book: 'John', chapter: 3, verse: 16, text: 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.' },
  { book: 'John', chapter: 3, verse: 17, text: 'For God sent not his Son into the world to condemn the world; but that the world through him might be saved.' },
  // John 14
  { book: 'John', chapter: 14, verse: 6, text: 'Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me.' },
  { book: 'John', chapter: 14, verse: 27, text: 'Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid.' },
  // Romans 8
  { book: 'Romans', chapter: 8, verse: 1, text: 'There is therefore now no condemnation to them which are in Christ Jesus, who walk not after the flesh, but after the Spirit.' },
  { book: 'Romans', chapter: 8, verse: 28, text: 'And we know that all things work together for good to them that love God, to them who are the called according to his purpose.' },
  { book: 'Romans', chapter: 8, verse: 31, text: 'What shall we then say to these things? If God be for us, who can be against us?' },
  { book: 'Romans', chapter: 8, verse: 38, text: 'For I am persuaded, that neither death, nor life, nor angels, nor principalities, nor powers, nor things present, nor things to come,' },
  { book: 'Romans', chapter: 8, verse: 39, text: 'Nor height, nor depth, nor any other creature, shall be able to separate us from the love of God, which is in Christ Jesus our Lord.' },
  // Romans 12
  { book: 'Romans', chapter: 12, verse: 2, text: 'And be not conformed to this world: but be ye transformed by the renewing of your mind, that ye may prove what is that good, and acceptable, and perfect, will of God.' },
  // 1 Corinthians 13
  { book: '1 Corinthians', chapter: 13, verse: 4, text: 'Charity suffereth long, and is kind; charity envieth not; charity vaunteth not itself, is not puffed up,' },
  { book: '1 Corinthians', chapter: 13, verse: 7, text: 'Beareth all things, believeth all things, hopeth all things, endureth all things.' },
  { book: '1 Corinthians', chapter: 13, verse: 13, text: 'And now abideth faith, hope, charity, these three; but the greatest of these is charity.' },
  // 2 Corinthians 5
  { book: '2 Corinthians', chapter: 5, verse: 17, text: 'Therefore if any man be in Christ, he is a new creature: old things are passed away; behold, all things are become new.' },
  // Ephesians 2
  { book: 'Ephesians', chapter: 2, verse: 8, text: 'For by grace are ye saved through faith; and that not of yourselves: it is the gift of God:' },
  { book: 'Ephesians', chapter: 2, verse: 9, text: 'Not of works, lest any man should boast.' },
  { book: 'Ephesians', chapter: 2, verse: 10, text: 'For we are his workmanship, created in Christ Jesus unto good works, which God hath before ordained that we should walk in them.' },
  // Philippians 4
  { book: 'Philippians', chapter: 4, verse: 6, text: 'Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.' },
  { book: 'Philippians', chapter: 4, verse: 7, text: 'And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus.' },
  { book: 'Philippians', chapter: 4, verse: 13, text: 'I can do all things through Christ which strengtheneth me.' },
  // Hebrews 11
  { book: 'Hebrews', chapter: 11, verse: 1, text: 'Now faith is the substance of things hoped for, the evidence of things not seen.' },
  // Revelation 21
  { book: 'Revelation', chapter: 21, verse: 4, text: 'And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying, neither shall there be any more pain: for the former things are passed away.' },
];

export const SCRIPTURE_BOOKS: ScriptureBookGroup[] = [
  { book: 'Genesis', testament: 'Old Testament', chapters: [1] },
  { book: 'Psalms', testament: 'Old Testament', chapters: [23, 46, 91, 100, 121] },
  { book: 'Proverbs', testament: 'Old Testament', chapters: [3] },
  { book: 'Isaiah', testament: 'Old Testament', chapters: [40, 41] },
  { book: 'Jeremiah', testament: 'Old Testament', chapters: [29] },
  { book: 'Matthew', testament: 'New Testament', chapters: [5, 6, 11, 28] },
  { book: 'John', testament: 'New Testament', chapters: [1, 3, 14] },
  { book: 'Romans', testament: 'New Testament', chapters: [8, 12] },
  { book: '1 Corinthians', testament: 'New Testament', chapters: [13] },
  { book: '2 Corinthians', testament: 'New Testament', chapters: [5] },
  { book: 'Ephesians', testament: 'New Testament', chapters: [2] },
  { book: 'Philippians', testament: 'New Testament', chapters: [4] },
  { book: 'Hebrews', testament: 'New Testament', chapters: [11] },
  { book: 'Revelation', testament: 'New Testament', chapters: [21] },
];

export function searchScripture(query: string, book?: string, chapter?: number): ScriptureVerse[] {
  const q = query.trim().toLowerCase();
  return SCRIPTURE_VERSES.filter((v) => {
    if (book && v.book !== book) return false;
    if (chapter && v.chapter !== chapter) return false;
    if (!q) return true;
    const ref = `${v.book} ${v.chapter}:${v.verse}`.toLowerCase();
    return ref.includes(q) || v.text.toLowerCase().includes(q) || v.book.toLowerCase().includes(q);
  });
}

export function formatReference(verses: ScriptureVerse[]): string {
  if (verses.length === 0) return '';
  const first = verses[0];
  const last = verses[verses.length - 1];
  if (verses.length === 1) return `${first.book} ${first.chapter}:${first.verse}`;
  if (first.book === last.book && first.chapter === last.chapter) {
    return `${first.book} ${first.chapter}:${first.verse}-${last.verse}`;
  }
  return `${first.book} ${first.chapter}:${first.verse} – ${last.book} ${last.chapter}:${last.verse}`;
}
