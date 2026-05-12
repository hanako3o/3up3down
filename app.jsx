/* global React, ReactDOM, menuItems */

const { useState, useEffect, useRef, useMemo } = React;

// ─── i18n strings ────────────────────────────────────────────────
const T = {
  storeName: { zh: '山上山下', en: 'Yamanoue Yamashita', ja: '山上山下', ko: '산위산아래' },
  tagline: { zh: '深濃咖哩飯', en: 'Deep Rich Curry Rice', ja: '深濃カレーライス', ko: '진한 카레라이스' },
  slogan: {
    zh: ['嚴選辛香料', '先大火快炒', '再慢火細熬'],
    en: ['Select Spices', 'High-Heat Stir-Fry', 'Slow-Simmered'],
    ja: ['厳選スパイス', '強火で炒め', '弱火で煮込み'],
    ko: ['엄선 향신료', '센불 볶음', '약불 정성'],
  },
  addrLabel: { zh: '地址', en: 'Address', ja: '住所', ko: '주소' },
  telLabel: { zh: '電話', en: 'Phone', ja: '電話', ko: '전화' },
  address: {
    zh: '545 南投縣埔里鎮桃米里桃米路 33-1 號',
    en: 'No. 33-1, Taomi Rd., Taomi Village, Puli Township, Nantou County 545, Taiwan',
    ja: '台湾 南投県埔里鎮桃米里桃米路33-1号 (545)',
    ko: '대만 난터우현 푸리진 타오미리 타오미로 33-1번지 (545)',
  },
  phone: '0974-032-894',
  category: {
    set:     { zh: '定食',      en: 'Set Meals',           ja: '定食',           ko: '정식' },
    topping: { zh: '定食加料',  en: 'Toppings',            ja: 'トッピング',     ko: '토핑' },
    side:    { zh: '配菜加購',  en: 'Sides',               ja: 'サイド',         ko: '사이드' },
    snack:   { zh: '單點小食',  en: 'À la Carte',          ja: '一品料理',       ko: '단품' },
    drink:   { zh: '飲品',      en: 'Drinks',              ja: 'ドリンク',       ko: '음료' },
  },
  count: { zh: '項', en: 'items', ja: '品', ko: '품' },
  market: { zh: '時價', en: 'Market Price', ja: '時価', ko: '시가' },
  multiHint: { zh: '多種規格', en: 'options', ja: '複数規格', ko: '여러 옵션' },
  descLabel:  { zh: '說明', en: 'About',    ja: '説明',     ko: '설명' },
  noteLabel:  { zh: '備註', en: 'Notes',    ja: '備考',     ko: '비고' },
  priceLabel: { zh: '價格', en: 'Price',    ja: '価格',     ko: '가격' },
  tagsLabel:  { zh: '標記', en: 'Tags',     ja: 'タグ',     ko: '태그' },
  setIncl: {
    zh: '定食內含',
    en: 'Set Includes',
    ja: '定食内容',
    ko: '정식 구성',
  },
  setInclDesc: {
    zh: '咖哩配菜:馬鈴薯、紅蘿蔔、漬心蛋、炸南瓜、小黃瓜、番茄片;兩樣小菜;撒料:黃金蒜片、淋鮮奶油。',
    en: 'Curry sides: potato, carrot, marinated egg, fried pumpkin, cucumber, tomato. Two seasonal sides. Toppings: golden garlic chips & fresh cream drizzle.',
    ja: 'カレー副菜:じゃがいも、人参、味玉、揚げかぼちゃ、きゅうり、トマト。小鉢二品。仕上げ:黄金ガーリックチップ、生クリーム。',
    ko: '카레 사이드: 감자, 당근, 마리네이드 에그, 호박튀김, 오이, 토마토. 작은 반찬 2종. 토핑: 황금 마늘칩, 생크림.',
  },
  footTitle: { zh: '用餐須知', en: 'Dining Info', ja: 'ご利用案内', ko: '이용 안내' },
  footRules: {
    zh: [
      '內用可免費享 — 極嫩仙草 ・ 暖心增湯',
      '餐點現做,請耐心等候',
      '每人基本消費一份主餐',
      '未點主餐者低消 NT$150',
      '座位有限,感謝體諒',
      '身高未滿 120cm 兒童免基本消費',
      '連假期間加收清潔費 10%',
    ],
    en: [
      'Dine-in free: Grass Jelly · Warming Broth',
      'Cooked to order — thanks for your patience',
      'Minimum one main course per person',
      'NT$150 min. spend if not ordering a main',
      'Limited seating — thank you for understanding',
      'Children under 120cm exempt from minimum',
      '+10% service charge during long holidays',
    ],
    ja: [
      '店内利用無料:仙草ゼリー・温かいスープ',
      '注文後調理。お待ちいただきます',
      'お一人様メイン1品以上のご注文',
      'メイン未注文時は最低 NT$150',
      '席数に限りがございます',
      '身長120cm未満のお子様は最低料金免除',
      '連休期間はサービス料10%加算',
    ],
    ko: [
      '매장 무료 제공: 풀잎젤리 · 따뜻한 국물',
      '주문 후 조리, 양해 부탁드립니다',
      '1인 1메인 메뉴 주문 필수',
      '메인 미주문 시 최저 NT$150',
      '좌석 한정 — 양해 부탁드립니다',
      '키 120cm 미만 어린이 최저요금 면제',
      '연휴 기간 서비스료 10% 추가',
    ],
  },
};

// ─── tags meta ───────────────────────────────────────────────────
const TAG_META = {
  R:  { icon: '⭐',   color: 't-R',     labels: { zh: '本店推薦', en: 'Recommended',  ja: 'おすすめ',  ko: '추천' } },
  '1':{ icon: '🌶️',  color: 't-spicy', labels: { zh: '小辣',    en: 'Mild Spicy',    ja: '少し辛い', ko: '약간 매운' } },
  '2':{ icon: '🌶️🌶️',color: 't-spicy', labels: { zh: '中辣',    en: 'Medium Spicy',  ja: '中辛',     ko: '보통 매운' } },
  '3':{ icon: '🔥',   color: 't-spicy', labels: { zh: '大辣',    en: 'Very Spicy',    ja: '激辛',     ko: '매우 매운' } },
  P:  { icon: '🐷',   color: '',        labels: { zh: '含豬肉',   en: 'Pork',          ja: '豚肉入り', ko: '돼지고기' } },
  B:  { icon: '🐂',   color: '',        labels: { zh: '含牛肉',   en: 'Beef',          ja: '牛肉入り', ko: '소고기' } },
  L:  { icon: '🐑',   color: '',        labels: { zh: '含羊肉',   en: 'Lamb',          ja: 'ラム入り', ko: '양고기' } },
  V:  { icon: '🥬',   color: 't-V',     labels: { zh: '素食',    en: 'Vegetarian',    ja: 'ベジ',     ko: '채식' } },
  V5: { icon: '🧄',   color: 't-V5',    labels: { zh: '五辛素',  en: 'Plant + Allium',ja: '五葷あり',  ko: '오신채 채식' } },
  H:  { icon: '☪️',   color: 't-H',     labels: { zh: '清真認證', en: 'Halal',         ja: 'ハラール', ko: '할랄' } },
};

const CATEGORIES = ['set', 'topping', 'side', 'snack', 'drink'];

// ─── helpers ─────────────────────────────────────────────────────
function fmtPrice(p, lang, addonForce) {
  if (p.value === 'market') return T.market[lang];
  const sign = (p.addon || addonForce) ? '+' : '';
  return `${sign}NT$${p.value}`;
}

// ─── Fuji-style logo (SVG, simple geometric) ─────────────────────
function Logo() {
  return (
    <svg viewBox="0 0 200 200" width="124" height="124" aria-hidden="true">
      {/* outer circle */}
      <circle cx="100" cy="100" r="92" fill="none" stroke="#1F1A14" strokeWidth="3" />
      <circle cx="100" cy="100" r="85" fill="none" stroke="#1F1A14" strokeWidth="0.8" opacity="0.5" />

      {/* sun behind mountain */}
      <circle cx="135" cy="78" r="18" fill="#C97B43" opacity="0.45" />

      {/* mountain mass */}
      <path d="M 32 138 L 78 70 L 92 86 L 108 60 L 132 92 L 152 76 L 168 138 Z"
            fill="#1F1A14" />
      {/* snow caps */}
      <path d="M 70 84 L 78 70 L 88 80 L 84 90 L 78 84 Z" fill="#FAF6EF" />
      <path d="M 100 78 L 108 60 L 122 80 L 116 88 L 110 80 Z" fill="#FAF6EF" />
      <path d="M 142 92 L 152 76 L 162 100 L 154 102 Z" fill="#FAF6EF" />

      {/* waves */}
      <g stroke="#1F1A14" strokeWidth="2.5" fill="none" strokeLinecap="round">
        <path d="M 28 152 q 8 -6 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0" />
        <path d="M 28 162 q 8 -6 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0" opacity="0.7"/>
      </g>

      {/* top text mark */}
      <text x="100" y="26" textAnchor="middle" fontSize="9" fontWeight="800"
            fill="#1F1A14" letterSpacing="2" fontFamily="Inter, sans-serif">3S3S · TW</text>
    </svg>
  );
}

// ─── Item card ───────────────────────────────────────────────────
function Card({ item, lang, onOpen }) {
  const multi = item.price.length > 1;
  const first = item.price[0];
  return (
    <button className="card" onClick={() => onOpen(item)}>
      <div className="thumb">
        {item.image
          ? <img src={item.image} alt="" loading="lazy" />
          : <span>{item.emoji}</span>}
      </div>
      <div className="body">
        <div className="name">{item.names[lang]}</div>
        {item.note && item.note[lang]
          ? <div className="desc">{item.note[lang]}</div>
          : null}
        {item.tags.length > 0 && (
          <div className="tagrow">
            {item.tags.map(t => {
              const m = TAG_META[t]; if (!m) return null;
              return (
                <span key={t} className={`tag ${m.color}`}>
                  <span>{m.icon}</span>
                  <span>{m.labels[lang]}</span>
                </span>
              );
            })}
          </div>
        )}
        <div className="pricerow">
          {multi
            ? <>
                <span className="price">NT${Math.min(...item.price.filter(p=>typeof p.value==='number').map(p=>p.value))}</span>
                <span className="multi-hint">+ {T.multiHint[lang]}</span>
              </>
            : <span className={`price ${first.addon ? 'addon' : ''}`}>
                {fmtPrice(first, lang)}
              </span>
          }
        </div>
      </div>
    </button>
  );
}

// ─── Detail modal ────────────────────────────────────────────────
function Modal({ item, lang, onClose }) {
  const scrollLockRef = useRef(0);
  useEffect(() => {
    scrollLockRef.current = window.scrollY;
    document.body.style.overflow = 'hidden';
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  if (!item) return null;
  const showDesc = item.desc && item.desc[lang];
  const showNote = item.note && item.note[lang];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="grab"></div>
        <button className="modal-close" onClick={onClose} aria-label="close">✕</button>

        <div className="hero-img">
          {item.image ? <img src={item.image} alt="" /> : <span>{item.emoji}</span>}
        </div>

        <div className="modal-body">
          {item.tags.length > 0 && (
            <div className="m-tags">
              {item.tags.map(t => {
                const m = TAG_META[t]; if (!m) return null;
                return (
                  <span key={t} className={`tag ${m.color}`}>
                    <span>{m.icon}</span><span>{m.labels[lang]}</span>
                  </span>
                );
              })}
            </div>
          )}

          <h3 className="m-name">{item.names[lang]}</h3>

          <div className="pricelist">
            {item.price.map((p, i) => (
              <div className="row" key={i}>
                {p.label
                  ? <span className="label">{p.label[lang]}</span>
                  : <span className="single-label">{T.priceLabel[lang]}</span>}
                <span className={`val ${p.addon ? 'addon' : ''}`}>
                  {fmtPrice(p, lang)}
                </span>
              </div>
            ))}
          </div>

          {showDesc && (
            <>
              <div className="body-label">{T.descLabel[lang]}</div>
              <div className="desc-text">{item.desc[lang]}</div>
            </>
          )}

          {showNote && (
            <>
              <div className="body-label">{T.noteLabel[lang]}</div>
              <div className="note-box">{item.note[lang]}</div>
            </>
          )}

          {item.category === 'set' && (
            <>
              <div className="body-label">{T.setIncl[lang]}</div>
              <div className="note-box" style={{
                background: '#fff',
                borderLeft: '3px solid var(--border-strong)',
                color: 'var(--ink-soft)'
              }}>
                {T.setInclDesc[lang]}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Section ─────────────────────────────────────────────────────
function Section({ cat, items, lang, onOpen }) {
  return (
    <section className="section" id={`sec-${cat}`}>
      <div className="section-head">
        <h2>{T.category[cat][lang]}</h2>
        <span className="rule"></span>
        <span className="count">{items.length} {T.count[lang]}</span>
      </div>
      <div className="grid">
        {items.map(it => <Card key={it.id} item={it} lang={lang} onOpen={onOpen} />)}
      </div>
    </section>
  );
}

// ─── App ─────────────────────────────────────────────────────────
function App() {
  const [lang, setLang] = useState('zh');
  const [active, setActive] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeCat, setActiveCat] = useState('set');
  const tabRef = useRef(null);

  useEffect(() => {
    document.body.setAttribute('data-lang', lang);
    document.documentElement.lang = ({zh:'zh-Hant',en:'en',ja:'ja',ko:'ko'})[lang];
  }, [lang]);

  // header scroll state + scroll-spy
  useEffect(() => {
    const sections = CATEGORIES.map(c => document.getElementById(`sec-${c}`)).filter(Boolean);
    const onScroll = () => {
      setScrolled(window.scrollY > 200);
      // scroll spy
      const top = window.scrollY + 130;
      let cur = sections[0]?.id?.replace('sec-','') || 'set';
      for (const s of sections) {
        if (s.offsetTop <= top) cur = s.id.replace('sec-','');
      }
      setActiveCat(cur);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // scroll active tab into view when it changes
  useEffect(() => {
    const el = tabRef.current?.querySelector(`[data-cat="${activeCat}"]`);
    if (el && tabRef.current) {
      const left = el.offsetLeft - 60;
      tabRef.current.scrollTo({ left, behavior: 'smooth' });
    }
  }, [activeCat]);

  const grouped = useMemo(() => {
    const m = {};
    CATEGORIES.forEach(c => m[c] = []);
    menuItems.forEach(it => { if (m[it.category]) m[it.category].push(it); });
    return m;
  }, []);

  const onTab = (cat) => {
    const el = document.getElementById(`sec-${cat}`);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 102;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* sticky language bar */}
      <div className={`langbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="brand-tiny">
          <span className="dot"></span>
          <span>{T.storeName[lang]}</span>
        </div>
        <div className="lang-group" role="tablist">
          {[['zh','繁中'],['en','EN'],['ja','日本語'],['ko','한국어']].map(([k, label]) => (
            <button
              key={k}
              className={`lang-btn ${lang===k?'active':''}`}
              onClick={() => setLang(k)}
              role="tab"
              aria-selected={lang===k}
            >{label}</button>
          ))}
        </div>
      </div>

      {/* hero */}
      <header className="hero">
        <div className="logo-wrap"><Logo /></div>
        <h1>{T.storeName[lang]}</h1>
        <div className="tagline">{T.tagline[lang]}</div>
        <div className="slogan-strip">
          {T.slogan[lang].map((s, i) => (
            <React.Fragment key={i}>
              {i>0 && <span className="sep">·</span>}
              <span>{s}</span>
            </React.Fragment>
          ))}
        </div>

        <div className="meta">
          <div className="meta-row">
            <div className="ico">◎</div>
            <div>{T.address[lang]}</div>
          </div>
          <div className="meta-row">
            <div className="ico">☎</div>
            <div><a href={`tel:${T.phone.replace(/-/g,'')}`}>{T.phone}</a></div>
          </div>
        </div>
      </header>

      {/* sticky tab bar */}
      <nav className="tabs">
        <div className="tabs-scroll" ref={tabRef}>
          {CATEGORIES.map(c => (
            <button
              key={c}
              data-cat={c}
              className={`tab-btn ${activeCat===c?'active':''}`}
              onClick={() => onTab(c)}
            >{T.category[c][lang]}</button>
          ))}
        </div>
      </nav>

      {/* menu */}
      <main className="menu">
        {CATEGORIES.map(c => (
          <Section key={c} cat={c} items={grouped[c]} lang={lang} onOpen={setActive} />
        ))}
      </main>

      {/* foot */}
      <footer className="foot">
        <h3>{T.footTitle[lang]}</h3>
        <ul>
          {T.footRules[lang].map((r, i) => <li key={i}><span>{r}</span></li>)}
        </ul>
        <div className="ig">
          <span>IG</span>
          <span className="brand">@3S3S.TW</span>
        </div>
      </footer>

      {active && <Modal item={active} lang={lang} onClose={() => setActive(null)} />}
    </>
  );
}

ReactDOM.createRoot(document.getElementById('app')).render(<App />);
