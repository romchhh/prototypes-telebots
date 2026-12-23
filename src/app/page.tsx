'use client'

import Link from 'next/link'
import { useState } from 'react'
import styles from './page.module.css'

const PROPOSALS = [
  {
    href: '/proposals/kupui-ofitsiine.html',
    title: 'Купуй Офіційне',
    desc: 'КП: Telegram-бот на коді, адмінпанель і канал',
    tag: 'КП',
  },
  {
    href: '/proposals/filo-estate.html',
    title: 'Filo Estate',
    desc: 'Комерційна пропозиція TeleBots × Filo Estate',
    tag: 'КП',
  },
]

const EMAILS = [
  {
    href: '/emails/preview.html',
    title: 'Eliminal — галерея прев’ю',
    desc: 'Усі листи з мініатюрами: Welcome, Cart, PP-01…09, R-01…06',
    tag: 'Preview',
  },
  {
    href: '/emails/index.html',
    title: 'Eliminal — список листів',
    desc: 'Компактний індекс усіх HTML-листів з прямими посиланнями',
    tag: 'Index',
  },
  {
    href: '/emails/welcome-3/welcome-3.html',
    title: 'Welcome 3',
    desc: 'Кишківник, Gastro + Verde, бандл',
    tag: 'Welcome',
  },
  {
    href: '/emails/bestsellers/bestsellers.html',
    title: 'Бестселери',
    desc: 'Gastro, Slim, Verde та Smart Choice 1+1=3',
    tag: 'Welcome 4',
  },
  {
    href: '/emails/welcome-5/welcome-5.html',
    title: 'Welcome 5',
    desc: 'Нагадування про −100 грн і промокод',
    tag: 'Welcome 5',
  },
  {
    href: '/emails/abandoned-cart/abandoned-cart.html',
    title: 'Покинутий кошик',
    desc: 'Нагадування про незавершене замовлення',
    tag: 'Cart',
  },
  {
    href: '/emails/abandoned-cart-return/abandoned-cart-return.html',
    title: 'Повернення до кошика',
    desc: 'Кошик збережено, доставка від 2000 грн',
    tag: 'Cart',
  },
  {
    href: '/emails/pp-01/pp-01.html',
    title: 'PP-серія (після покупки)',
    desc: 'PP-01…09 — Gel і Verde після доставки',
    tag: 'PP',
  },
  {
    href: '/emails/r-01/r-01.html',
    title: 'R-серія (replenishment)',
    desc: 'R-01…06 — повторні курси та поповнення',
    tag: 'R',
  },
]

const PROTOTYPES = [
  {
    slug: 'stoplab',
    href: '/stoplab.html',
    title: 'Stoplab',
    desc: 'Brake systems — discs, pads, calipers, 3D hero (EN)',
    tag: 'Automotive',
  },
  {
    slug: 'ushop',
    href: '/store.html',
    title: 'U.SHOP',
    desc: 'Магазин одягу — головна, каталог і товар (UA)',
    tag: 'E-commerce',
  },
  {
    slug: 'logic-clothes',
    href: '/logic-clothes.html',
    title: 'Logic Clothes',
    desc: 'Жіночий одяг — головна, каталог і товар за прикладом U.SHOP (UA)',
    tag: 'E-commerce',
  },
  {
    slug: 'ave-maria',
    href: '/ave-maria.html',
    title: 'Ave Maria Beauty Lab',
    desc: 'Мультибрендова косметика — головна, каталог і товар (UA)',
    tag: 'E-commerce',
  },
  {
    slug: 'motohub',
    href: '/motohub.html',
    title: 'MOTOHUB',
    desc: 'Мотосалон: каталог мотоциклів, екіпірування і мастила (UA)',
    tag: 'E-commerce',
  },
  {
    slug: 'royal-academy',
    href: '/school.html',
    title: 'Royal Academy School',
    desc: 'Школа англійської — головна з напрямами (UA)',
    tag: 'Освіта',
  },
  {
    slug: 'portal',
    href: '/news.html',
    title: 'Портал',
    desc: 'Новинний портал — головна й сторінка статті (UA)',
    tag: 'Медіа',
  },
  {
    slug: '12feet',
    href: '/12feet.html',
    title: '12 FEET',
    desc: "Billiard Club & Gentlemen's Lounge — Bratislava (RU)",
    tag: 'HoReCa',
  },
  {
    slug: 'home-hub',
    href: '/home-hub.html',
    title: 'Home Hub',
    desc: 'Scandinavian interior doors — Bergen (EN)',
    tag: 'E-commerce',
  },
  {
    slug: 'hype-smm',
    href: '/hype-smm.html',
    title: 'HYPE SMM',
    desc: 'Full-cycle marketing agency — SMM, content, ads (EN)',
    tag: 'Маркетинг',
  },
  {
    slug: 'king-kong-lab',
    href: '/king-kong-lab.html',
    title: 'KING•KONG.Lab',
    desc: 'Сайти, боти, AI-агенти, SEO і реклама — worldwide (UA)',
    tag: 'Digital lab',
  },
  {
    slug: 'hub-studio',
    href: '/danapris.html',
    title: 'Hub Studio',
    desc: 'Interior doors — каталоговий layout, зелений акцент (EN)',
    tag: 'E-commerce',
  },
  {
    slug: 'home-hub-edition',
    href: '/home-hub-edition.html',
    title: 'Home Hub — Edition',
    desc: 'Двері — split hero, bento, конфігуратор (EN)',
    tag: 'E-commerce',
  },
  {
    slug: 'dente',
    title: 'Denté',
    desc: 'Stomatologia — landing page (PL)',
    tag: 'Клініка',
  },
  {
    slug: 'yustytsiya',
    title: 'Юстиція',
    desc: 'Професійний юрист у Києві — landing page (UA)',
    tag: 'Юриспруденція',
  },
  {
    slug: 'lexi',
    title: 'LEXI.education',
    desc: 'Школа іноземних мов для дітей — landing page (UA)',
    tag: 'Освіта',
  },
  {
    slug: 'proassistant',
    title: 'ProAssistant',
    desc: 'Професійна підготовка майбутніх лідерів — landing page (UA)',
    tag: 'Освіта',
  },
  {
    slug: 'usa-auto',
    title: 'USA Auto',
    desc: 'Авто з Америки під ключ — landing page (UA)',
    tag: 'Авто',
  },
  {
    slug: 'proyav',
    title: 'PROяв',
    desc: 'Масштабна подія у Тернополі — event page (UA)',
    tag: 'Подія',
  },
  {
    slug: 'lake-alpha',
    title: 'Lake Alpha',
    desc: 'HutJet — кастомний лендинг модульного будинку (UA)',
    tag: 'Нерухомість',
  },
  {
    slug: 'lake-alpha-dente',
    title: 'Lake Alpha v2',
    desc: 'HutJet — альтернатива на layout Denté (UA)',
    tag: 'Нерухомість',
  },
  {
    slug: 'sanvit-holding',
    title: 'Санвіт-Холдинг',
    desc: 'Повний цикл пакування для бізнесу — корпоративний B2B (UA)',
    tag: 'B2B',
  },
  {
    slug: 'filo-estate',
    title: 'Filo Estate',
    desc: 'Нерухомість в Анталії — filtered platform (RU/EN)',
    tag: 'Нерухомість',
  },
  {
    slug: 'cartel',
    title: 'Cartel',
    desc: 'Холдинг у Буковелі — ресторани, готелі, SPA (UA)',
    tag: 'HoReCa',
  },
  {
    slug: 'cartel-v2',
    title: 'Cartel v2',
    desc: 'Cartel — luxury hospitality лендінг, референс Paris Society (UA)',
    tag: 'HoReCa',
  },
  {
    slug: 'cartel-v3',
    href: '/cartel.html',
    title: 'Cartel v3',
    desc: 'CARTEL — static Lexend/Cormorant landing, brand photos (EN)',
    tag: 'HoReCa',
  },
  {
    slug: 'common-hospitality',
    title: 'Commons Hospitality',
    desc: 'Консалтинг і управління в HoReCa — landing page (UA)',
    tag: 'HoReCa',
  },
  {
    slug: 'oleh-reznichenko',
    title: 'OLEH REZNICHENKO',
    desc: 'Szef kuchni — portfolio i CV (PL)',
    tag: 'HoReCa',
  },
  {
    slug: 'dr-hladun',
    title: 'Dr. Taras Hladun',
    desc: 'Urologist — educational profile & consultation links (UA/PL/EN)',
    tag: 'Медицина',
  },
  {
    slug: 'west-auto',
    title: 'West Auto Shipping',
    desc: 'Пригін авто з США — landing page (UA)',
    tag: 'Авто',
  },
  {
    slug: 'kreona',
    title: 'Kreona Company',
    desc: 'Автомобілі з Європи — підбір, покупка, продаж (UA)',
    tag: 'Авто',
  },
  {
    slug: 'muaythai',
    title: 'Київська федерація муайтай',
    desc: 'Клуби, тренери, змагання та запис на пробне заняття (UA)',
    tag: 'Спорт',
  },
  {
    slug: 'emaro',
    title: 'Emaro Premium Auto Care',
    desc: 'Мобільний детейлінг у Варшаві (UA / PL)',
    tag: 'Авто',
  },
  {
    slug: 'lumina-clean',
    title: 'Lumina Cleaning Co.',
    desc: 'Клінінг у США — тип послуги, контакти та ZIP (EN)',
    tag: 'Сервіс',
  },
  {
    slug: 'litun',
    title: 'Ілля Літун',
    desc: 'Освітній бізнес — консалтинг, страт сесії, клуб (UA)',
    tag: 'Освіта',
  },
  {
    slug: 'differ-sport',
    title: 'Differ Sport',
    desc: 'Біговий клуб у Львові — тренування, підписка, цифрові продукти (UA)',
    tag: 'Спорт',
  },
  {
    slug: 'liquid-glass',
    title: 'Kreona · Liquid Glass',
    desc: 'Повний liquid glass UI — авто з Європи (UA)',
    tag: 'Авто',
  },
  {
    slug: 'nura',
    title: 'Nura',
    desc: 'Косметологічна клініка — landing page (UA)',
    tag: 'Клініка',
  },
  {
    slug: 'grand-cru',
    title: 'Grand Cru',
    desc: 'Bespoke Land Rover Defenders — landing page (EN)',
    tag: 'Авто',
  },
]

type Tab = 'prototypes' | 'emails' | 'proposals'

const TABS: { id: Tab; label: string }[] = [
  { id: 'prototypes', label: 'Прототипи' },
  { id: 'emails', label: 'Email' },
  { id: 'proposals', label: 'КП' },
]

export default function Home() {
  const [tab, setTab] = useState<Tab>('prototypes')

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <a href="https://telebots.site/uk" target="_blank" rel="noopener noreferrer" className={styles.brand}>
          telebots<span>.</span>
        </a>
        <a href="https://telebots.site/uk" target="_blank" rel="noopener noreferrer" className={styles.headerCta}>
          Замовити розробку
        </a>
      </header>

      <main className={styles.main}>
        <p className={styles.eyebrow}>Прототипи сайтів</p>
        <h1 className={styles.title}>
          Демо-проєкти<br /><em>TeleBots</em>
        </h1>
        <p className={styles.sub}>
          Інтерактивні прототипи, HTML-листи та КП для клієнтів.
          Оберіть розділ і відкрийте потрібний матеріал.
        </p>

        <div className={styles.tabs} role="tablist" aria-label="Розділи">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`${styles.tab} ${tab === t.id ? styles.tabActive : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'prototypes' && (
          <div className={styles.grid}>
            {PROTOTYPES.map((p) => {
              const content = (
                <>
                  <span className={styles.tag}>{p.tag}</span>
                  <h2 className={styles.cardTitle}>{p.title}</h2>
                  <p className={styles.cardDesc}>{p.desc}</p>
                  <span className={styles.cardLink}>
                    Переглянути
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 14 L14 2 M6 2 H14 V10"/>
                    </svg>
                  </span>
                </>
              )
              if ('href' in p && p.href) {
                return (
                  <a key={p.slug} href={p.href} className={styles.card}>
                    {content}
                  </a>
                )
              }
              return (
                <Link key={p.slug} href={`/${p.slug}`} className={styles.card}>
                  {content}
                </Link>
              )
            })}
          </div>
        )}

        {tab === 'emails' && (
          <section className={styles.emails}>
            <p className={styles.proposalsEyebrow}>HTML-листи</p>
            <h2 className={styles.proposalsTitle}>Email</h2>
            <p className={styles.proposalsSub}>
              Готові листи для перегляду в браузері за прямим посиланням.
            </p>
            <div className={styles.proposalsGrid}>
              {EMAILS.map((e) => (
                <a key={e.href} href={e.href} target="_blank" rel="noopener noreferrer" className={styles.emailCard}>
                  <span className={styles.proposalTag}>{e.tag}</span>
                  <h3 className={styles.proposalTitle}>{e.title}</h3>
                  <p className={styles.proposalDesc}>{e.desc}</p>
                  <span className={styles.cardLink}>
                    Відкрити лист
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 14 L14 2 M6 2 H14 V10"/>
                    </svg>
                  </span>
                </a>
              ))}
            </div>
          </section>
        )}

        {tab === 'proposals' && (
          <section className={styles.proposals}>
            <p className={styles.proposalsEyebrow}>Окремо</p>
            <h2 className={styles.proposalsTitle}>Комерційні пропозиції</h2>
            <p className={styles.proposalsSub}>
              Документи для клієнтів — не прототипи сайтів.
            </p>
            <div className={styles.proposalsGrid}>
              {PROPOSALS.map((p) => (
                <a key={p.href} href={p.href} className={styles.proposalCard}>
                  <span className={styles.proposalTag}>{p.tag}</span>
                  <h3 className={styles.proposalTitle}>{p.title}</h3>
                  <p className={styles.proposalDesc}>{p.desc}</p>
                  <span className={styles.cardLink}>
                    Відкрити
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 14 L14 2 M6 2 H14 V10"/>
                    </svg>
                  </span>
                </a>
              ))}
            </div>
          </section>
        )}

        <a href="https://telebots.site/uk" target="_blank" rel="noopener noreferrer" className={styles.siteLink}>
          telebots.site — розробка чат-ботів і сайтів під ключ
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 14 L14 2 M6 2 H14 V10"/>
          </svg>
        </a>
      </main>

      <footer className={styles.footer}>
        <span>© {new Date().getFullYear()} TeleBots</span>
        <a href="https://telebots.site/uk" target="_blank" rel="noopener noreferrer">telebots.site</a>
      </footer>
    </div>
  )
}
