import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const dbPath = path.resolve(DATA_DIR, 'tarix_ilm.db');
export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export interface FamousWork {
  title: string;
  subtitle: string;
  description: string;
}

export interface InfoFact {
  label: string;
  value: string;
}

export interface HistoricalFigureRow {
  id: string;
  slug: string;
  name: string;
  role_type: 'poet' | 'ruler';
  birth_year: string;
  death_year: string;
  years_display: string;
  state_name: string;
  reign_period: string;
  portrait_url: string;
  short_bio: string;
  life_content: string;
  works_or_activity_title: string;
  works_or_activity_content: string;
  famous_works_json: string;
  achievements_json: string;
  info_facts_json: string;
  sort_order: number;
  is_featured_home: number;
}

export interface GhazalRow {
  id: number;
  number: number;
  title: string;
  category: string;
  excerpt: string;
  full_text: string;
  commentary: string;
  author_id: string;
  created_at: string;
}

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      security_question TEXT NOT NULL,
      security_answer_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      is_active INTEGER NOT NULL DEFAULT 1,
      bio TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      passcode_hash TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS historical_figures (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      role_type TEXT NOT NULL DEFAULT 'ruler',
      birth_year TEXT NOT NULL,
      death_year TEXT NOT NULL,
      years_display TEXT NOT NULL,
      state_name TEXT NOT NULL,
      reign_period TEXT NOT NULL,
      portrait_url TEXT NOT NULL,
      short_bio TEXT NOT NULL,
      life_content TEXT NOT NULL,
      works_or_activity_title TEXT NOT NULL,
      works_or_activity_content TEXT NOT NULL,
      famous_works_json TEXT NOT NULL DEFAULT '[]',
      achievements_json TEXT NOT NULL DEFAULT '[]',
      info_facts_json TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_featured_home INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS ghazals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      number INTEGER NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      full_text TEXT NOT NULL,
      commentary TEXT NOT NULL DEFAULT '',
      author_id TEXT NOT NULL DEFAULT 'alisher-navoiy',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      item_type TEXT NOT NULL,
      item_id TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, item_type, item_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  seedInitialData();
}

function seedInitialData(): void {
  const settingsCount = db.prepare('SELECT COUNT(*) as c FROM site_settings').get() as { c: number };
  if (settingsCount.c === 0) {
    const insertSetting = db.prepare('INSERT INTO site_settings (key, value) VALUES (?, ?)');
    const defaultSettings: Array<[string, string]> = [
      ['site_name', 'TARIX ILM'],
      ['site_tagline', 'O‘zbekiston va Markaziy Osiyo buyuk siymolari hamda mumtoz adabiyoti xazinasi'],
      ['home_section_title', 'Buyuk Mutafakkir'],
      ['rulers_section_title', 'Tarixiy Hukmdorlar'],
      ['ghazals_section_title', 'G‘azallar Xazinasi'],
      ['footer_note', 'TARIX ILM — Milliy tarix va adabiy meros akademiyasi'],
    ];
    for (const [k, v] of defaultSettings) {
      insertSetting.run(k, v);
    }
  }

  const figuresCount = db.prepare('SELECT COUNT(*) as c FROM historical_figures').get() as { c: number };
  if (figuresCount.c === 0) {
    const insertFigure = db.prepare(`
      INSERT INTO historical_figures (
        id, slug, name, role_type, birth_year, death_year, years_display,
        state_name, reign_period, portrait_url, short_bio, life_content,
        works_or_activity_title, works_or_activity_content,
        famous_works_json, achievements_json, info_facts_json, sort_order, is_featured_home
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const figures: Array<HistoricalFigureRow> = [
      {
        id: 'alisher-navoiy',
        slug: 'alisher-navoiy',
        name: 'Alisher Navoiy',
        role_type: 'poet',
        birth_year: '1441',
        death_year: '1501',
        years_display: '1441–1501',
        state_name: 'Temuriylar davlati (Xuroson)',
        reign_period: '1469–1501 (Vazir va ma’naviy rahnamo)',
        portrait_url: '/src/assets/images/alisher_navoiy_portrait_1795755705583.jpg',
        short_bio:
          'Buyuk o‘zbek shoiri, mutafakkir, davlat arbobi va turkiy adabiy til asoschisi. Hirotda ilm-fan, me’morchilik va madaniyat rivojiga beqiyos hissa qo‘shgan.',
        life_content:
          'Nizomiddin Mir Alisher Navoiy 1441-yil 9-fevralda Hirot shahrida tug‘ilgan. Yoshligidan Husayn Boyqaro bilan birga ta’lim olgan, Mashhad va Samarqand madrasalarida falsafa, mantiq, tarix va adabiyotdan chuqur bilim egallagan. 1469-yilda Husayn Boyqaro taxtga chiqqach, Navoiy muhrdor, bosh vazir va Astrobod hokimi lavozimlarida xizmat qilgan. U butun umrini adolat, obodonchilik, madrasa va shifoxonalar qurilishi hamda turkiy til va adabiyot ravnaqiga bag‘ishlagan.',
        works_or_activity_title: 'Asarlari',
        works_or_activity_content:
          'Alisher Navoiy turkiy (chig‘atoy) va fors tillarida 30 dan ortiq yirik badiiy, ilmiy va falsafiy asarlar yaratgan. Uning shoh asari bo‘lgan "Xamsa" turkiy tilda yozilgan birinchi besh doston majmuasidir. Shuningdek, "Xazoyin ul-maoniy" devonlar majmuasi, "Mahbub ul-qulub" axloqiy-falsafiy risolasi va "Muhokamat ul-lug‘atayn" tilshunoslik asari jahon adabiyoti xazinasidan munosib o‘rin olgan.',
        famous_works_json: JSON.stringify([
          {
            title: 'Xamsa',
            subtitle: '1483–1485 · Besh doston majmuasi',
            description:
              'Turkiy tilda yozilgan ilk "Xamsa": Hayrat ul-abror, Farhod va Shirin, Layli va Majnun, Sab’ai sayyor, Saddi Iskandariy dostonlaridan iborat.',
          },
          {
            title: 'Mahbub ul-qulub',
            subtitle: '1500 · Axloqiy-falsafiy asar',
            description:
              'Jamiyat qatlamlari, adolatli boshqaruv, halollik, komil inson fazilatlari va hayotiy hikmatlar haqidagi yakunlovchi nasriy shoh asar.',
          },
          {
            title: 'Navodir un-nahor',
            subtitle: 'Devon · Lirik meros',
            description:
              'Shoirning yetuklik davri g‘azallari, ruboiylari va falsafiy lirikasini jamlagan nodir she’riy to‘plam.',
          },
        ] satisfies FamousWork[]),
        achievements_json: JSON.stringify([
          'Turkiy tilda ilk mukammal "Xamsa" (51 ming misradan ortiq) yaratdi',
          'O‘zbek adabiy tilining nazariy va amaliy asoslarini "Muhokamat ul-lug‘atayn" asarida isbotladi',
          'Hirot va Xurosonda 300 dan ortiq madrasa, shifoxona, ko‘prik va rabotlar qurdirdi',
          'Kamoliddin Behzod, Jomiy, Xondamir kabi o‘nlab olim va san’atkorlarga homiylik qildi',
        ]),
        info_facts_json: JSON.stringify([
          { label: 'To‘liq ismi', value: 'Nizomiddin Mir Alisher Navoiy' },
          { label: 'Tavallud sanasi', value: '1441-yil 9-fevral, Hirot' },
          { label: 'Vafot sanasi', value: '1501-yil 3-yanvar, Hirot' },
          { label: 'Taxalluslari', value: 'Navoiy (turkiy), Foniy (forsiy)' },
          { label: 'Asosiy merosi', value: 'Xamsa, Xazoyin ul-maoniy, Mahbub ul-qulub' },
          { label: 'Davlat lavozimlari', value: 'Muhrdor, Bosh vazir (Amiri Kabir)' },
        ] satisfies InfoFact[]),
        sort_order: 1,
        is_featured_home: 1,
      },
      {
        id: 'amir-temur',
        slug: 'amir-temur',
        name: 'Amir Temur',
        role_type: 'ruler',
        birth_year: '1336',
        death_year: '1405',
        years_display: '1336–1405',
        state_name: 'Temuriylar davlati',
        reign_period: '1370–1405',
        portrait_url: '/src/assets/images/amir_temur_portrait_1795755706129.jpg',
        short_bio:
          'Buyuk sarkarda, davlat arbobi va Temuriylar saltanati asoschisi. Markazlashgan qudratli davlat barpo etib, Samarqandni ilm-fan va madaniyat markaziga aylantirgan.',
        life_content:
          'Amir Temur ibn Tarag‘ay 1336-yil 9-aprelda Kesh (hozirgi Shahrisabz) yaqinidagi Xo‘ja Ilg‘or qishlog‘ida barlos urug‘idan bo‘lgan Amir Tarag‘ay oilasida tug‘ilgan. 1370-yilda Balx qurultoyida Movarounnahr amiri deb e’lon qilingan. U tarqoq viloyatlarni birlashtirib, Hindistondan Anadolugacha cho‘zilgan qudratli saltanat tuzdi va Samarqandni saltanat poytaxtiga aylantirdi.',
        works_or_activity_title: 'Faoliyati',
        works_or_activity_content:
          'Amir Temur davlat boshqaruvida "Kuch — adolatdadir" tamoyiliga amal qilgan. "Temur tuzuklari"da bayon etilgan qonun-qoidalar, harbiy intizom, soliq tizimi va karvon yo‘llari xavfsizligi saltanat barqarorligini ta’minlagan. U Samarqand, Shahrisabz, Turkiston va Hirotda muhtasham me’moriy obidalar, bog‘lar va madrasalar bunyod ettirib, Temuriylar Renessansiga zamin yaratgan.',
        famous_works_json: JSON.stringify([]),
        achievements_json: JSON.stringify([
          '1370-yilda markazlashgan Temuriylar saltanatiga asos soldi',
          'Movarounnahrni mo‘g‘ullar zulmidan ozod qilib, Buyuk Ipak yo‘li savdosini tikladi',
          'Samarqandda Bibixonim masjidi, Go‘ri Amir va Shahrisabzda Oqsaroyni bunyod ettirdi',
          'Oltin O‘rda va Usmonlilar bilan yirik yurishlarda yuksak harbiy mahorat namoyon etdi',
          'Ilm-fan, hunarmandchilik va me’morchilik ahliga saltanat miqyosida homiylik qildi',
        ]),
        info_facts_json: JSON.stringify([
          { label: 'To‘liq ismi', value: 'Amir Temur ibn Amir Tarag‘ay (Sohibqiron)' },
          { label: 'Davlat', value: 'Temuriylar davlati' },
          { label: 'Hukmronlik davri', value: '1370–1405' },
          { label: 'Yashagan yillari', value: '1336–1405' },
          { label: 'Poytaxti', value: 'Samarqand' },
          { label: 'Mashhur shiori', value: 'Rosti rusti (Kuch — adolatdadir)' },
        ] satisfies InfoFact[]),
        sort_order: 2,
        is_featured_home: 0,
      },
      {
        id: 'shohrux-mirzo',
        slug: 'shohrux-mirzo',
        name: 'Shohrux Mirzo',
        role_type: 'ruler',
        birth_year: '1377',
        death_year: '1447',
        years_display: '1377–1447',
        state_name: 'Temuriylar davlati',
        reign_period: '1405–1447',
        portrait_url: '/src/assets/images/shohrux_mirzo_portrait_1795755704962.jpg',
        short_bio:
          'Amir Temurning kenja o‘g‘li, Temuriylar saltanatini 40 yildan ortiq barqaror boshqargan donishmand hukmdor va Hirot madaniy uyg‘onishi homiysi.',
        life_content:
          'Shohrux Mirzo 1377-yil 20-avgustda Samarqandda tug‘ilgan. Amir Temur vafotidan so‘ng yuzaga kelgan taxt kurashlarida g‘olib chiqib, Xuroson va Movarounnahrni birlashtirgan. Hirotni poytaxt qilib, o‘g‘li Mirzo Ulug‘bekni Samarqand hokimi etib tayinlagan. Rafiqasi Gavharshodbegim bilan birga ilm-fan va me’morchilikka katta e’tibor qaratgan.',
        works_or_activity_title: 'Faoliyati',
        works_or_activity_content:
          'Shohrux Mirzo hukmronligi davri Temuriylar davlatida tinchlik, diplomatik aloqalar va madaniy yuksalish davri sifatida tarixga kirgan. Xitoy (Min sulolasi), Hindiston, Misr va Usmonli davlatlari bilan elchilik munosabatlarini rivojlantirgan. Hirotda kitob san’ati, miniatyura va tarixnavislik (Hofiz Abru) maktablarini qo‘llab-quvvatlagan.',
        famous_works_json: JSON.stringify([]),
        achievements_json: JSON.stringify([
          'Temuriylar davlatining siyosiy birligini va tinchligini qirq yildan ziyod saqladi',
          'Hirotni Sharqning eng yirik ilmiy, adabiy va me’moriy markaziga aylantirdi',
          'Samarqandda Mirzo Ulug‘bekning ilmiy va davlat faoliyatini qo‘llab-quvvatladi',
          'Xitoy va Yaqin Sharq davlatlari bilan keng ko‘lamli diplomatik va savdo aloqalarini o‘rnatdi',
        ]),
        info_facts_json: JSON.stringify([
          { label: 'Davlat', value: 'Temuriylar davlati' },
          { label: 'Hukmronlik davri', value: '1405–1447' },
          { label: 'Yashagan yillari', value: '1377–1447' },
          { label: 'Poytaxti', value: 'Hirot' },
          { label: 'Otasi', value: 'Amir Temur' },
        ] satisfies InfoFact[]),
        sort_order: 3,
        is_featured_home: 0,
      },
      {
        id: 'mirzo-ulugbek',
        slug: 'mirzo-ulugbek',
        name: 'Mirzo Ulug‘bek',
        role_type: 'ruler',
        birth_year: '1394',
        death_year: '1449',
        years_display: '1394–1449',
        state_name: 'Temuriylar davlati (Movarounnahr)',
        reign_period: '1409–1449',
        portrait_url: '/src/assets/images/mirzo_ulugbek_portrait_1795755705827.jpg',
        short_bio:
          'Buyuk astronom, matematik, davlat arbobi va Samarqand ilmiy akademiyasi asoschisi. "Ziji jadidi Ko‘ragoniy" asari bilan jahon astronomiyasida inqilob qilgan.',
        life_content:
          'Muhammad Tarag‘ay (Mirzo Ulug‘bek) 1394-yil 22-martda Sultoniya shahrida Shohrux Mirzo oilasida tug‘ilgan. 1409-yilda atigi 15 yoshida Movarounnahr hukmdori etib tayinlangan va 40 yil davomida Samarqandni boshqargan. Qozizoda Rumiy, G‘iyosiddin Jamshid Koshiy va Ali Qushchi kabi allomalarni Samarqandga to‘plab, noyob ilmiy maktab yaratgan.',
        works_or_activity_title: 'Faoliyati',
        works_or_activity_content:
          'Mirzo Ulug‘bek 1417–1420-yillarda Registon maydonida mashhur Ulug‘bek madrasasini, 1424–1429-yillarda esa Ko‘hak tepaligida jahonga mashhur Ulug‘bek rasadxonasini qurdirgan. Rasadxonadagi ulkan sekstant yordamida 1018 ta yulduzning aniq koordinatalari aniqlangan va yil uzunligi zamonaviy o‘lchovdan atigi bir daqiqa farq bilan hisoblangan.',
        famous_works_json: JSON.stringify([]),
        achievements_json: JSON.stringify([
          '1018 ta yulduz jadvalini o‘z ichiga olgan "Ziji jadidi Ko‘ragoniy" asarini yaratdi',
          'Samarqandda jahonga mashhur Ulug‘bek rasadxonasini va madrasalar majmuasini barpo etdi',
          'Quyosh yilining davomiyligini 365 kun 6 soat 10 daqiqa 8 soniya etib o‘ta aniq hisobladi',
          'Buxoro va G‘ijduvonda madrasalar qurdirib, xalq maorifi va aniq fanlarni rivojlantirdi',
        ]),
        info_facts_json: JSON.stringify([
          { label: 'Asl ismi', value: 'Muhammad Tarag‘ay' },
          { label: 'Davlat', value: 'Temuriylar davlati (Movarounnahr)' },
          { label: 'Hukmronlik davri', value: '1409–1449' },
          { label: 'Yashagan yillari', value: '1394–1449' },
          { label: 'Shoh asari', value: 'Ziji jadidi Ko‘ragoniy' },
        ] satisfies InfoFact[]),
        sort_order: 4,
        is_featured_home: 0,
      },
      {
        id: 'husayn-boyqaro',
        slug: 'husayn-boyqaro',
        name: 'Husayn Boyqaro',
        role_type: 'ruler',
        birth_year: '1438',
        death_year: '1506',
        years_display: '1438–1506',
        state_name: 'Temuriylar davlati (Xuroson)',
        reign_period: '1469–1506',
        portrait_url: '/src/assets/images/husayn_boyqaro_portrait_1795755706120.jpg',
        short_bio:
          'Xurosonning so‘nggi yirik Temuriy hukmdori, iste’dodli shoir (Husayniy) va Alisher Navoiyning yaqin do‘sti hamda ilm-madaniyat homiysi.',
        life_content:
          'Sulton Husayn Mirzo Boyqaro 1438-yilda Hirotda tug‘ilgan. Yoshlik yillarida Alisher Navoiy bilan bir maktabda ta’lim olgan. 1469-yilda Hirot taxtini egallab, 37 yil davomida Xurosonni boshqargan. Uning saroyi Sharqning eng nufuzli shoirlari, rassomlari va musiqashunoslari yig‘ilgan madaniyat o‘chog‘i bo‘lgan.',
        works_or_activity_title: 'Faoliyati',
        works_or_activity_content:
          'Husayn Boyqaro "Husayniy" taxallusi bilan turkiy tilda go‘zal g‘azallar devoni yaratgan hamda "Risola" asarida Alisher Navoiyning ijodiy xizmatlarini yuksak baholagan. U Hirotda obodonchilik ishlarini kengaytirib, Alisher Navoiyni bosh vazir etib tayinlagan va turkiy adabiyot rivoji uchun barcha sharoitlarni yaratgan.',
        famous_works_json: JSON.stringify([]),
        achievements_json: JSON.stringify([
          'Hirotda Ikkinchi Temuriylar Renessansining eng gullagan davrini ta’minladi',
          'Alisher Navoiy bilan hamkorlikda turkiy adabiy til va davlat boshqaruvini yuksaltirdi',
          '"Husayniy" taxallusi bilan o‘zbek mumtoz she’riyatiga munosib devon qoldirdi',
          'Kamoliddin Behzod miniatyura maktabi va Hirot musavvirlik san’atiga homiylik qildi',
        ]),
        info_facts_json: JSON.stringify([
          { label: 'Taxallusi', value: 'Husayniy' },
          { label: 'Davlat', value: 'Temuriylar davlati (Xuroson)' },
          { label: 'Hukmronlik davri', value: '1469–1506' },
          { label: 'Yashagan yillari', value: '1438–1506' },
          { label: 'Poytaxti', value: 'Hirot' },
        ] satisfies InfoFact[]),
        sort_order: 5,
        is_featured_home: 0,
      },
      {
        id: 'jaloliddin-manguberdi',
        slug: 'jaloliddin-manguberdi',
        name: 'Jaloliddin Manguberdi',
        role_type: 'ruler',
        birth_year: '1199',
        death_year: '1231',
        years_display: '1199–1231',
        state_name: 'Xorazmshohlar davlati',
        reign_period: '1220–1231',
        portrait_url: '/src/assets/images/jaloliddin_manguberdi_portrait_1795755705492.jpg',
        short_bio:
          'Xorazmshohlarning so‘nggi hukmdori, mo‘g‘ul bosqiniga qarshi mardonavor kurashgan buyuk sarkarda va vatanparvarlik timsoli.',
        life_content:
          'Jaloliddin Manguberdi 1199-yilda Xorazmshoh Alouddin Muhammad oilasida tug‘ilgan. 1220-yilda otasi vafotidan so‘ng og‘ir siyosiy vaziyatda taxtga o‘tirgan va Chingizxon qo‘shinlariga qarshi 11 yil davomida tinimsiz kurash olib borgan. Parvon jangida mo‘g‘ullarga ilk yirik mag‘lubiyatni yetkazib, Sind daryosi bo‘yidagi jasorati bilan dushmanni ham hayratda qoldirgan.',
        works_or_activity_title: 'Faoliyati',
        works_or_activity_content:
          'Jaloliddin Manguberdi nafaqat Xorazm va Markaziy Osiyo, balki Hindiston, Eron, Ozarbayjon va Kavkaz hududlarida ham mo‘g‘ul bosqinchilariga qarshi mudofaa frontini tashkil etishga intilgan. Uning harbiy taktikasi va tengsiz shaxsiy jasorati tarixchi Nasaviyning "Siyrat as-sulton Jaloliddin" asarida batafsil yoritilgan.',
        famous_works_json: JSON.stringify([]),
        achievements_json: JSON.stringify([
          'Parvon jangida Chingizxonning yengilmas sanalgan qo‘shinini tor-mor etdi',
          'Sind daryosi jangida mislsiz jasorat ko‘rsatib, tarixda abadiy iz qoldirdi',
          '11 yil davomida mo‘g‘ul istilosiga qarshi Sharqda asosiy qarshilik harakatini boshqardi',
          'O‘zbekiston xalqi uchun vatanparvarlik, jasorat va erksevarlik ramziga aylandi',
        ]),
        info_facts_json: JSON.stringify([
          { label: 'Unvoni', value: 'Sulton Jaloliddin Xorazmshoh' },
          { label: 'Davlat', value: 'Xorazmshohlar davlati' },
          { label: 'Hukmronlik davri', value: '1220–1231' },
          { label: 'Yashagan yillari', value: '1199–1231' },
          { label: 'Mashhur jang', value: 'Parvon jangi va Sind daryosi jangi (1221)' },
        ] satisfies InfoFact[]),
        sort_order: 6,
        is_featured_home: 0,
      },
      {
        id: 'muhammad-shayboniyxon',
        slug: 'muhammad-shayboniyxon',
        name: 'Muhammad Shayboniyxon',
        role_type: 'ruler',
        birth_year: '1487',
        death_year: '1510',
        years_display: '1487–1510',
        state_name: 'Shayboniylar davlati',
        reign_period: '1500–1510',
        portrait_url: '/src/assets/images/shayboniyxon_portrait_1795755705567.jpg',
        short_bio:
          'Shayboniylar sulolasining asoschisi, Movarounnahr va Xurosonni birlashtirgan sarkarda, ma’rifatparvar hukmdor va iste’dodli shoir.',
        life_content:
          'Abulfath Muhammad Shayboniyxon Dashti Qipchoq va Turkiston hududlarida siyosiy maydonga chiqib, XVI asr boshlarida Movarounnahrda yangi markazlashgan Shayboniylar davlatini barpo etgan. Samarqand va Buxoroni o‘z saltanatining tayanch shaharlariga aylantirib, yagona ma’muriy va pul islohotlarini o‘tkazgan.',
        works_or_activity_title: 'Faoliyati',
        works_or_activity_content:
          'Shayboniyxon "Shayboniy" va "Shiboniy" taxalluslari bilan turkiy tilda she’rlar va "Bahr ul-xudo" diniy-falsafiy asarini yozgan. U Samarqandda madrasa qurdirib, olimlar va tarixchilar (Muhammad Solih, Fazlulloh ibn Ro‘zbexon) faoliyatiga homiylik qilgan hamda savdo va pul muomalasini tartibga solgan.',
        famous_works_json: JSON.stringify([]),
        achievements_json: JSON.stringify([
          'Movarounnahrda markazlashgan Shayboniylar davlatini barpo etdi',
          '1507-yilda pul islohoti o‘tkazib, mamlakatda ichki va tashqi savdoni jonlantirdi',
          'Samarqandda Shayboniyxon madrasasini bunyod ettirdi va ilm ahlini qo‘llab-quvvatladi',
          'Turkiy tilda boy she’riy devon va nasriy asarlar yaratdi',
        ]),
        info_facts_json: JSON.stringify([
          { label: 'Davlat', value: 'Shayboniylar davlati' },
          { label: 'Hukmronlik davri', value: '1500–1510' },
          { label: 'Yashagan yillari', value: '1487–1510' },
          { label: 'Poytaxti', value: 'Samarqand' },
          { label: 'Adabiy taxallusi', value: 'Shayboniy' },
        ] satisfies InfoFact[]),
        sort_order: 7,
        is_featured_home: 0,
      },
      {
        id: 'abdullaxon-ii',
        slug: 'abdullaxon-ii',
        name: 'Abdullaxon II',
        role_type: 'ruler',
        birth_year: '1603',
        death_year: '1641',
        years_display: '1603–1641',
        state_name: 'Buxoro xonligi',
        reign_period: '1583–1598 (Xonlik cho‘qqisi)',
        portrait_url: '/src/assets/images/abdullaxon_portrait_1795755705327.jpg',
        short_bio:
          'Buxoro xonligini qudratli markazlashgan davlatga aylantirgan bunyodkor hukmdor, yirik islohotchi va me’morchilik homiysi.',
        life_content:
          'Abdullaxon II o‘zbek davlatchiligi tarixida tarqoq mulklarni yagona hokimiyat ostiga birlashtirgan eng yirik hukmdorlardan biridir. U Buxoroni poytaxt etib, Toshkent, Samarqand, Balx, Badaxshon va Xorazmgacha bo‘lgan hududlarda markaziy boshqaruvni mustahkamlagan.',
        works_or_activity_title: 'Faoliyati',
        works_or_activity_content:
          'Abdullaxon II davrida ichki savdo, irrigatsiya, karvonsaroylar, sardobalar va ko‘priklar qurilishi misli ko‘rilmagan darajada rivojlandi. Buxoroda Abdullaxon madrasasi, Modarixon madrasasi, Chorbakr majmuasi va yuzlab tim-toqilar barpo etildi. U pul islohoti o‘tkazib, kumush tangalar qadrini barqarorlashtirdi.',
        famous_works_json: JSON.stringify([]),
        achievements_json: JSON.stringify([
          'Tarqoq xonlik hududlarini birlashtirib, qudratli Buxoro xonligini mustahkamladi',
          'Savdo yo‘llari bo‘ylab o‘nlab karvonsaroy, ko‘prik va sardobalar (Abdullaxon bandi) qurdirdi',
          'Buxoroda mashhur Qo‘shmadrasa va Chorbakr me’moriy ansambllarini bunyod ettirdi',
          'Pul va soliq islohotlari orqali hunarmandchilik va xalqaro savdoni yuksaltirdi',
        ]),
        info_facts_json: JSON.stringify([
          { label: 'Davlat', value: 'Buxoro xonligi' },
          { label: 'Yashagan yillari', value: '1603–1641' },
          { label: 'Poytaxti', value: 'Buxoro' },
          { label: 'Sulola', value: 'Shayboniylar' },
          { label: 'Mashhur obidalar', value: 'Abdullaxon madrasasi, Chorbakr, Timlar' },
        ] satisfies InfoFact[]),
        sort_order: 8,
        is_featured_home: 0,
      },
    ];

    for (const fig of figures) {
      insertFigure.run(
        fig.id,
        fig.slug,
        fig.name,
        fig.role_type,
        fig.birth_year,
        fig.death_year,
        fig.years_display,
        fig.state_name,
        fig.reign_period,
        fig.portrait_url,
        fig.short_bio,
        fig.life_content,
        fig.works_or_activity_title,
        fig.works_or_activity_content,
        fig.famous_works_json,
        fig.achievements_json,
        fig.info_facts_json,
        fig.sort_order,
        fig.is_featured_home
      );
    }
  }

  const ghazalsCount = db.prepare('SELECT COUNT(*) as c FROM ghazals').get() as { c: number };
  if (ghazalsCount.c === 0) {
    const insertGhazal = db.prepare(`
      INSERT INTO ghazals (number, title, category, excerpt, full_text, commentary, author_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const defaultGhazals = [
      {
        number: 1,
        title: 'Kecha kelgumdur debon...',
        category: 'Mashhur',
        excerpt: 'Kecha kelgumdur debon ul sarvi gulro‘ kelmadi,\nKo‘zlarimg‘a kecha tong otquncha uyqu kelmadi.',
        full_text:
          'Kecha kelgumdur debon ul sarvi gulro‘ kelmadi,\nKo‘zlarimg‘a kecha tong otquncha uyqu kelmadi.\n\nLahza-lahza chiqdim-u chektim yo‘lida intizor,\nKeldi jon og‘zimg‘a-yu, ul sho‘xi badxo‘ kelmadi.\n\nOrazidek oydin erkanda gar etti ehtiyot,\nRo‘zgorimdek ham o‘lg‘onda qorong‘u kelmadi.\n\nUl parivash hajridinkim yig‘ladim devonavor,\nKimsa bormukim anga ko‘rganda kulgu kelmadi.\n\nKo‘zlaringdin necha su kelgay deb o‘lturmang meni,\nKim bori qon erdi kelgan, bu kecha su kelmadi.\n\nTolibi sodiq topilmas, yo‘qsa kim qo‘ydi qadam,\nYo‘lg‘akim avval qadam ma’shuqi o‘tru kelmadi.\n\nEy Navoiy, boda birla xurram et ko‘nglung uyin,\nNe uchunkim boda kelgan uyga qayg‘u kelmadi.',
        commentary:
          'Alisher Navoiyning eng mashhur oshiqona g‘azallaridan biri. Intizorlik, sadoqat va ruhiy poklanish tuyg‘ulari yuksak badiiy san’at bilan kuylangan.',
      },
      {
        number: 2,
        title: 'Qaro ko‘zum, kelu mardumlug‘ emdi fan qilg‘il...',
        category: 'Mashhur',
        excerpt: 'Qaro ko‘zum, kelu mardumlug‘ emdi fan qilg‘il,\nKo‘zum qarosida mardum kibi vatan qilg‘il.',
        full_text:
          'Qaro ko‘zum, kelu mardumlug‘ emdi fan qilg‘il,\nKo‘zum qarosida mardum kibi vatan qilg‘il.\n\nYuzung guliga ko‘ngul ravzasin yasa gulshan,\nQading niholiga jon gulshanin chaman qilg‘il.\n\nTakovaringg‘a bag‘ir qonidin hino bog‘la,\nItingg‘a g‘amzada jon rishtasin rasan qilg‘il.\n\nFiroq tog‘ida topilsa tufrog‘im, ey charx,\nXamir etib yana ul tog‘da ko‘hkan qilg‘il.\n\nYuzung visolig‘a yetsun desang ko‘ngullarni,\nSochingni boshdin-ayoq chini purshikan qilg‘il.\n\nXazon sipohiga, ey bog‘bon, emas mone’,\nBu bog‘ tomida gar ignadin tikan qilg‘il.\n\nYuzida ter ko‘rub o‘lsam, ey rafiq, meni,\nGulob ila yuvu gul bargidin kafan qilg‘il.\n\nNavoiy anjumani shavq jon aro tuzsang,\nAning boshoqliq o‘qin sham’i anjuman qilg‘il.',
        commentary:
          'Navoiy ijodida "qaro ko‘z" va "mardum" (ko‘z qorachig‘i hamda insoniylik) so‘zlari iyhom san’ati orqali betakror ma’no qatlamlarini yaratgan.',
      },
      {
        number: 3,
        title: 'Kelmadi ul oy...',
        category: 'Mashhur',
        excerpt: 'Mehr ko‘p ko‘rguzdum, ammo mehribone topmadim,\nJon base qildim fido, oromijone topmadim.',
        full_text:
          'Mehr ko‘p ko‘rguzdum, ammo mehribone topmadim,\nJon base qildim fido, oromijone topmadim.\n\nG‘am bila jonimg‘a yettim, g‘amgusore ko‘rmadim,\nHajr ila dilxasta bo‘ldum, dilsitone topmadim.\n\nIshq aro yuz ming malomat o‘qig‘a bo‘ldum nishon,\nBir kamon abroda tuzlukdin nishone topmadim.\n\nKo‘nglum ichra sarv o‘qdur, g‘uncha paykon, gul yaro,\nDahr bog‘i ichra mundog‘ gulistone topmadim.\n\nHusn mulki ichra sendek shohi zolim ko‘rmadim,\nIshq ko‘yida o‘zumdek notavone topmadim.\n\nKo‘p o‘qudum Vomiqu Farhodu Majnun qissasin,\nO‘z ishimdek bul’ajabroq dostone topmadim.\n\nUl amon ichra emish, ey xush Navoiy topmasam,\nIshq aro jonimni olsang, gar amone topmadim.',
        commentary:
          'Insoniy mehr-oqibat, sadoqat va ruhiy yolg‘izlik falsafasini aks ettiruvchi chuqur lirik g‘azal.',
      },
      {
        number: 4,
        title: 'Hayrat ul-abror — Vatan va ilm madhi',
        category: 'Xamsa',
        excerpt: 'Boshni fido ayla ato qoshig‘a,\nJismni qil sadqa ano boshig‘a.',
        full_text:
          'Boshni fido ayla ato qoshig‘a,\nJismni qil sadqa ano boshig‘a.\n\nTun-kuningga aylagali nur fosh,\nBirisin oy angla, birisin quyosh.\n\nSo‘zlaridin chiqma adab birla tur,\nHar ne desalar, ani jon birla ko‘r.\n\nIlm, Navoiy, senga maqsud bil,\nXizmat ila davlati mahmud bil.',
        commentary:
          '"Xamsa"ning birinchi dostoni "Hayrat ul-abror"dan ota-onaga hurmat, odob va ilm qadri haqidagi hikmatli baytlar.',
      },
      {
        number: 5,
        title: 'Farhod va Shirin — Hunarmandlik va mardlik',
        category: 'Xamsa',
        excerpt: 'Hunarni asrabon netgumdur oxir,\nOlib tuproqqamu ketgumdur oxir.',
        full_text:
          'Hunarni asrabon netgumdur oxir,\nOlib tuproqqamu ketgumdur oxir.\n\nJahon boshdin-ayoq ham bo‘lsa g‘avg‘o,\nKishi el dardin etgay oshkoro.\n\nKishi bo‘lsa hunarmandu saxovat,\nTopar har yerda izzat ham saodat.\n\nErur Farhod ishq ichra fidoiy,\nVafoda sodiqu elga g‘izoiy.',
        commentary:
          '"Farhod va Shirin" dostonidan insonning hunar, ilm va fidoyiligini ulug‘lovchi mashhur satrlar.',
      },
      {
        number: 6,
        title: 'Saddi Iskandariy — Adolatli saltanat',
        category: 'Xamsa',
        excerpt: 'Shoh ul erurkim, riyozat chekib,\nAdl ila dahr ichra adolat ekib.',
        full_text:
          'Shoh ul erurkim, riyozat chekib,\nAdl ila dahr ichra adolat ekib.\n\nZulm o‘tini adl suyi birla o‘ch,\nEl g‘amini o‘z g‘aminga qil ko‘ch.\n\nMamlakat obod bo‘lur adldin,\nEl ko‘ngli ham shod bo‘lur adldin.\n\nOdil esang, nomi jahonda qolur,\nZolim esang, dahr o‘chini olur.',
        commentary:
          '"Xamsa"ning yakunlovchi dostoni "Saddi Iskandariy"dan adolatli davlat boshqaruvi va xalq farovonligi haqidagi falsafiy xulosa.',
      },
      {
        number: 7,
        title: 'Odam ersang demagil odami...',
        category: 'Mashhur',
        excerpt: 'Odam ersang demagil odami,\nOnikim yo‘q xalq g‘amidin g‘ami.',
        full_text:
          'Odam ersang demagil odami,\nOnikim yo‘q xalq g‘amidin g‘ami.\n\nElga shafqat aylagan erdur kishi,\nXalq g‘amini yegan erdur kishi.\n\nKimki jahon ahlida inson erur,\nBalki ne insonki, joni jon erur.\n\nYaxshiliq ayla, Navoiy, mudom,\nTo senga yaxshiliq o‘lg‘ay tamom.',
        commentary:
          'Insonparvarlik va xalq dardiga hamdard bo‘lish Navoiy dunyoqarashining bosh g‘oyasidir.',
      },
    ];

    for (const g of defaultGhazals) {
      insertGhazal.run(g.number, g.title, g.category, g.excerpt, g.full_text, g.commentary, 'alisher-navoiy');
    }
  }
}
