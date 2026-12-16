import { html, mount, useState } from "./react.js?v=2026.12.1";
import { useHashTab } from "./hooks.js?v=2026.12.1";
import { Lightbox } from "./lightbox.js?v=2026.12.1";
import { AnimatePresence } from "./motion.js?v=2026.12.1";
import { MERCH_ITEMS } from "./data/merch.js?v=2026.12.1";
import { ALL_TAGS, archiveYears, CURRENT_YEAR, filterByTag, latestFilledYear, toFullYear } from "./lib/archive.js?v=2026.12.1";
import {
  Button,
  Card,
  CardGrid,
  EmptyState,
  InstagramNote,
  PageCanvas,
  PageHeader,
  PRIMARY_BUTTON_CLASS,
  SectionHead,
  Tabs,
  TagFilter,
  YearSwitch,
} from "./components.js?v=2026.12.1";

const TAGS = ["T-shirts", "Hoodies", "Casacos", "Acessórios", "Kits"];
const ORDER_FORM_URL = "https://forms.gle/nFBugJa9wMMuVDAM6";
const TAB_COLLECTION = "colecao";
const TAB_ARCHIVE = "anteriores";

const collection = MERCH_ITEMS.filter((item) => item.available);
const pastItems = MERCH_ITEMS.filter((item) => !item.available);
const years = archiveYears(pastItems);
const defaultYear = latestFilledYear(pastItems, years);

const TABS = [
  { id: TAB_COLLECTION, label: `Coleção ${CURRENT_YEAR}`, count: collection.length },
  { id: TAB_ARCHIVE, label: "Edições anteriores", count: pastItems.length },
];

function MerchCard({ item, index, onOpen }) {
  return html`
    <${Card}
      square
      index=${index}
      title=${item.title}
      image=${item.image}
      backImage=${item.backImage}
      alt=${item.tag === "Kits" ? `Cartaz: ${item.title}` : item.title}
      meta=${item.year}
      badge=${item.price || item.tag}
      glow=${item.placeholder}
      onOpen=${() => onOpen(item)}
    />
  `;
}

function MerchPage() {
  const [tab, setTab] = useHashTab(TAB_COLLECTION, TAB_ARCHIVE);
  const [tag, setTag] = useState(ALL_TAGS);
  const [year, setYear] = useState(defaultYear);
  const [opened, setOpened] = useState(null);

  const isArchive = tab === TAB_ARCHIVE;
  const scope = isArchive ? pastItems.filter((item) => item.year === year) : collection;
  const { counts, activeTag, visible } = filterByTag(scope, tag);

  const openArchive = () => {
    setYear(defaultYear);
    setTab(TAB_ARCHIVE);
  };

  const emptyState = isArchive
    ? html`
        <${EmptyState}
          compact
          title=${`Ainda sem edições arquivadas em ${toFullYear(year)}`}
          description="Os artigos deste mandato aparecem aqui quando deixarem de estar à venda."
        />
      `
    : html`
        <${EmptyState}
          title=${`A coleção ${CURRENT_YEAR} ainda não abriu`}
          description="A nova coleção do núcleo está em preparação."
          action=${html`<${Button} onClick=${openArchive}>Ver edições anteriores<//>`}
          footnote=${html`<${InstagramNote} />`}
        />
      `;

  return html`
    <${PageCanvas}>
      <${PageHeader} title="Merch" />

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <${Tabs} label="Merch" tabs=${TABS} value=${tab} onChange=${setTab} />
        ${isArchive && html`<${YearSwitch} years=${years} value=${year} onChange=${setYear} />`}
        <div className="max-w-full sm:ml-auto">
          <${TagFilter} tags=${TAGS} value=${activeTag} onChange=${setTag} counts=${counts} />
        </div>
      </div>

      <section id=${`panel-${tab}`} role="tabpanel" aria-labelledby=${`tab-${tab}`} className="mt-9">
        <${SectionHead}
          title=${isArchive ? `Edição ${toFullYear(year)}` : `Coleção ${CURRENT_YEAR}`}
          count=${`${visible.length} ${visible.length === 1 ? "artigo" : "artigos"}`}
        />
        ${visible.length
          ? html`
              <${CardGrid} key=${`${tab}-${activeTag}-${year}`}>
                ${visible.map((item, i) => html`<${MerchCard} key=${item.id} item=${item} index=${i} onOpen=${setOpened} />`)}
              <//>
            `
          : emptyState}
        ${!isArchive &&
        html`
          <div className="hub-merch-cta">
            <a className=${PRIMARY_BUTTON_CLASS} href=${ORDER_FORM_URL} target="_blank" rel="noopener noreferrer">
              Encomendar <i className="bi bi-arrow-up-right" aria-hidden="true"></i>
            </a>
          </div>
        `}
      </section>

      <${AnimatePresence}>
        ${opened && html`<${Lightbox} key=${opened.id} item=${opened} onClose=${() => setOpened(null)} />`}
      <//>
    <//>
  `;
}

mount("hub-app", MerchPage);
