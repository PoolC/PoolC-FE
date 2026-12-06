import { FilterOutlined } from '@ant-design/icons';
import { Button, Empty, Modal, Popover, Select, Spin, Tooltip } from 'antd';
import { createStyles } from 'antd-style';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PageHeader } from '~/components/common/PageHeader/PageHeader';
import { PageContent } from '~/components/common/PageLayout/PageLayout';
import { WhiteBlock } from '~/styles/common/Block.styles';
import { useMessage } from '~/hooks/useMessage';
import * as gameAPI from '~/lib/api/gamification';
import { media } from '~/styles/responsive';
import PokemonPageLayout from '~/components/pokemon/PokemonPageLayout';
import { PokemonSectionTabs } from '~/components/pokemon/PokemonPageLayout';

type PokemonCard = { cardId: string; name: string; imageUrl?: string; rarity?: string; category?: string; ownedCount: number };
type PackResult = { cardPackBalance: number; cards: PokemonCard[] };
const getColumnCount = () => window.innerWidth < 768 ? 2 : window.innerWidth < 1200 ? 4 : 5;
const rarityGroups = [
  { value: 'BASIC', label: '기본', values: ['Common', 'Uncommon', 'One Diamond', 'Two Diamond'] },
  { value: 'RARE', label: '레어', values: ['Rare', 'Rare Holo', 'Rare Holo LV.X', 'Rare PRIME', 'Holo Rare', 'Holo Rare V', 'Holo Rare VMAX', 'Holo Rare VSTAR', 'Double rare', 'ACE SPEC Rare', 'Three Diamond', 'Four Diamond'] },
  { value: 'EPIC', label: '에픽', values: ['Ultra Rare', 'Illustration rare', 'Full Art Trainer', 'Amazing Rare', 'Radiant Rare', 'Shiny rare', 'Shiny rare V', 'Shiny rare VMAX', 'Shiny Ultra Rare', 'One Star', 'Two Star', 'One Shiny', 'Two Shiny'] },
  { value: 'LEGENDARY', label: '전설', values: ['Special illustration rare', 'Secret Rare', 'Hyper rare', 'Mega Hyper Rare', 'Crown', 'Three Star'] },
  { value: 'OTHER', label: '기타', values: ['Promo', 'None', 'Classic Collection', 'LEGEND', 'Pikachu Rare', 'Black White Rare', 'RGB Rare', 'Futuristic Rare', 'Mega Attack Rare'] },
];
const getRarityGroup = (rarity?: string) => rarityGroups.find((group) => group.values.includes(rarity ?? ''))?.value ?? 'OTHER';

export default function PokemonCardsPage() {
  const { styles } = useStyles();
  const message = useMessage();
  const [balance, setBalance] = useState(0);
  const [cards, setCards] = useState<PokemonCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [opening, setOpening] = useState(false);
  const [openedCards, setOpenedCards] = useState<PokemonCard[] | null>(null);
  const [ownedOnly, setOwnedOnly] = useState(false);
  const [selectedRarityGroup, setSelectedRarityGroup] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [columns, setColumns] = useState(getColumnCount);
  const gridRef = useRef<HTMLDivElement>(null);
  const [scrollMetrics, setScrollMetrics] = useState({ gridTop: 0, viewportHeight: 640 });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [balanceResponse, cardsResponse] = await Promise.all([gameAPI.getCardPackBalance(), gameAPI.getPokemonCards()]);
      setBalance(balanceResponse.data);
      setCards(cardsResponse.data);
    } catch {
      message.error('카드 도감을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => { load(); }, [load]);
  const updateScrollMetrics = useCallback(() => {
    setScrollMetrics({
      gridTop: gridRef.current?.getBoundingClientRect().top ?? 0,
      viewportHeight: window.innerHeight,
    });
  }, []);
  useEffect(() => {
    const updateColumns = () => setColumns(getColumnCount());
    window.addEventListener('resize', updateColumns);
    window.addEventListener('scroll', updateScrollMetrics, { passive: true });
    window.addEventListener('resize', updateScrollMetrics);
    updateScrollMetrics();
    return () => {
      window.removeEventListener('resize', updateColumns);
      window.removeEventListener('scroll', updateScrollMetrics);
      window.removeEventListener('resize', updateScrollMetrics);
    };
  }, [updateScrollMetrics]);
  const totalOwnedCardCount = useMemo(() => cards.filter((card) => card.ownedCount > 0).length, [cards]);
  const filteredCards = useMemo(() => cards.filter((card) => (
    (!ownedOnly || card.ownedCount > 0)
    && (selectedRarityGroup === 'ALL' || getRarityGroup(card.rarity) === selectedRarityGroup)
    && (selectedCategory === 'ALL' || card.category === selectedCategory)
  )), [cards, ownedOnly, selectedCategory, selectedRarityGroup]);
  useEffect(() => { updateScrollMetrics(); }, [loading, columns, cards.length, filteredCards.length, updateScrollMetrics]);
  const rowGap = columns === 2 ? 10 : 16;
  const rowHeight = columns === 2 ? 300 : 340;
  const totalRows = Math.ceil(filteredCards.length / columns);
  const firstVisibleRow = Math.max(0, Math.floor(Math.max(0, -scrollMetrics.gridTop) / rowHeight) - 2);
  const lastVisibleRow = Math.max(firstVisibleRow + 1, Math.min(totalRows, Math.ceil((scrollMetrics.viewportHeight - scrollMetrics.gridTop) / rowHeight) + 2));
  const visibleCards = useMemo(
    () => filteredCards.slice(firstVisibleRow * columns, lastVisibleRow * columns),
    [columns, filteredCards, firstVisibleRow, lastVisibleRow],
  );

  const resetScrollForFilter = () => window.scrollTo({ top: 0, behavior: 'auto' });
  const filterMenu = <div className={styles.filterPanel}>
    <label>카드 종류
      <Select aria-label="카드 종류 필터" value={selectedCategory} onChange={(value) => { setSelectedCategory(value); resetScrollForFilter(); }} options={[{ value: 'ALL', label: '모든 종류' }, { value: 'Pokemon', label: '포켓몬' }, { value: 'Trainer', label: '트레이너' }, { value: 'Energy', label: '에너지' }]} />
    </label>
    <label>등급
      <Select aria-label="카드 등급 필터" value={selectedRarityGroup} onChange={(value) => { setSelectedRarityGroup(value); resetScrollForFilter(); }} options={[{ value: 'ALL', label: '모든 등급' }, ...rarityGroups.map(({ value, label }) => ({ value, label }))]} />
    </label>
    {(selectedCategory !== 'ALL' || selectedRarityGroup !== 'ALL') && <Button type="link" onClick={() => { setSelectedCategory('ALL'); setSelectedRarityGroup('ALL'); resetScrollForFilter(); }}>초기화</Button>}
  </div>;
  const filterTrigger = <Popover trigger="click" placement="bottomRight" content={filterMenu}>
      <Tooltip title="카드 종류와 등급">
      <Button aria-label="카드 필터" icon={<FilterOutlined />} className={[styles.filterButton, selectedCategory !== 'ALL' || selectedRarityGroup !== 'ALL' ? styles.activeFilter : ''].filter(Boolean).join(' ')}>필터</Button>
    </Tooltip>
  </Popover>;

  const openPack = async () => {
    setOpening(true);
    try {
      const response = await gameAPI.openPokemonCardPack();
      const result = response.data as PackResult;
      setBalance(result.cardPackBalance);
      setOpenedCards(result.cards);
      const newlyOwnedIds = new Set(result.cards.map((card) => card.cardId));
      setCards((currentCards) => currentCards.map((card) => newlyOwnedIds.has(card.cardId) ? { ...card, ownedCount: 1 } : card));
    } catch (error: any) {
      message.error(error.response?.data?.message ?? '카드팩을 열지 못했습니다.');
    } finally {
      setOpening(false);
    }
  };

  return <PokemonPageLayout><WhiteBlock className={styles.whiteBlock}><PageContent className={styles.content}>
    <PageHeader
      className={styles.collectionHeader}
      title={<span className={styles.catalogTitle}><span>포켓몬</span><span className={styles.catalogMetrics}>{loading ? <span className={styles.catalogMetricSkeleton} aria-label="카드 수 불러오는 중" /> : <strong>{totalOwnedCardCount.toLocaleString()} / {cards.length.toLocaleString()}장</strong>}</span></span>}
      actions={<Button className={styles.headerActionButton} type="primary" loading={opening} disabled={balance < 1} onClick={openPack}>열기</Button>}
    />
    <PokemonSectionTabs />
    {!loading && cards.length > 0 && <div className={styles.filters}>
      <div className={styles.ownershipSwitch} role="group" aria-label="카드 표시">
        <button type="button" aria-pressed={!ownedOnly} className={!ownedOnly ? styles.ownershipButtonActive : styles.ownershipButton} onClick={() => { setOwnedOnly(false); resetScrollForFilter(); }}>전체 카드</button>
        <button type="button" aria-pressed={ownedOnly} className={ownedOnly ? styles.ownershipButtonActive : styles.ownershipButton} onClick={() => { setOwnedOnly(true); resetScrollForFilter(); }}>획득 목록</button>
      </div>
      {filterTrigger}
    </div>}
    {loading ? <div className={styles.loading}><Spin /></div> : cards.length === 0 ? <Empty description="카드 목록을 불러오지 못했습니다." /> : filteredCards.length === 0 ? <Empty description="조건에 맞는 카드가 없습니다." /> : <div className={styles.virtualCanvas} ref={gridRef} style={{ height: totalRows * rowHeight }}>
        <div className={styles.grid} style={{ top: firstVisibleRow * rowHeight, gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridAutoRows: `${rowHeight - rowGap}px`, gap: rowGap }}>
          {visibleCards.map((card) => {
            const owned = card.ownedCount > 0;
            return <article className={styles.card} key={card.cardId} aria-label={owned ? card.name : '미획득 카드'} style={{ height: rowHeight - rowGap }}>
              {owned ? card.imageUrl ? <img src={card.imageUrl} alt={card.name} loading="lazy" /> : <div className={styles.noImage}>이미지 없음</div> : <div className={styles.lockedFace} aria-hidden="true">?</div>}
              <strong>{owned ? card.name : '미획득 카드'}</strong>
              <span>{owned ? card.cardId : '???'}</span>
              {owned && card.ownedCount > 1 && <b>× {card.ownedCount}</b>}
            </article>;
          })}
        </div>
    </div>}
    <Modal title="카드팩 개봉 결과" open={openedCards !== null} onCancel={() => setOpenedCards(null)} footer={<Button type="primary" onClick={() => setOpenedCards(null)}>확인</Button>} width={760}>
      <div className={styles.openedGrid}>{openedCards?.map((card, index) => <article className={styles.card} key={`${card.cardId}-${index}`}>{card.imageUrl ? <img src={card.imageUrl} alt={card.name} /> : <div className={styles.noImage}>이미지 없음</div>}<strong>{card.name}</strong><span>{card.cardId}</span></article>)}</div>
    </Modal>
  </PageContent></WhiteBlock></PokemonPageLayout>;
}

const useStyles = createStyles(({ css }) => ({
  whiteBlock: css`box-sizing:border-box;padding:60px 0;align-items:center;`,
  content: css`max-width:1210px;`,
  collectionHeader: css`margin-bottom:18px;${media.mobile}{gap:12px;margin-bottom:14px;> div:first-of-type{gap:4px;}h2{font-size:1.75rem;}}`,
  catalogTitle: css`display:inline-flex;align-items:center;gap:18px;${media.mobile}{flex-direction:column;gap:4px;}`,
  catalogMetrics: css`display:inline-flex;align-items:center;color:#737c77;font-size:.82rem;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;> span{display:inline-flex;align-items:center;}strong{color:#249b78;font-size:.9rem;text-align:left;}${media.mobile}{strong{font-size:1rem;}}`,
  catalogMetricSkeleton: css`display:inline-flex;width:58px;height:18px;border-radius:4px;background:#e7efed;`,
  headerActionButton: css`&&{display:inline-flex;height:36px;min-height:36px;align-items:center;justify-content:center;padding:0 14px;border-radius:8px;font-size:.875rem;font-weight:700;}`,
  filters: css`display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 16px;padding:8px 10px;border:1px solid #e8eeeb;border-radius:10px;background:#f8faf9;`,
  ownershipSwitch: css`display:inline-flex;min-width:0;align-items:center;gap:3px;padding:3px;border-radius:8px;background:#edf2f0;`,
  ownershipButton: css`min-height:36px;padding:0 14px;border:1px solid transparent;border-radius:6px;background:transparent;color:#74685e;font-size:.82rem;font-weight:650;white-space:nowrap;cursor:pointer;&:hover{color:#3f604f;}&:focus-visible{outline:2px solid #49bf9e;outline-offset:1px;}${media.mobile}{padding:0 10px;font-size:.76rem;}`,
  ownershipButtonActive: css`min-height:36px;padding:0 14px;border:1px solid #e2e9e6;border-radius:6px;background:#fff;color:#258b70;font-size:.82rem;font-weight:800;white-space:nowrap;box-shadow:0 1px 3px rgba(43,72,59,.1);cursor:pointer;&:focus-visible{outline:2px solid #49bf9e;outline-offset:1px;}${media.mobile}{padding:0 10px;font-size:.76rem;}`,
  filterPanel: css`display:flex;width:200px;flex-direction:column;gap:12px;label{display:flex;flex-direction:column;gap:5px;color:#69716d;font-size:.78rem;font-weight:700;}.ant-btn{align-self:flex-start;padding:0;}`,
  filterButton: css`&&{display:inline-flex;min-width:88px;height:40px;align-items:center;justify-content:center;gap:7px;padding:0 13px;flex:none;border-radius:8px;color:#5e665f;font-size:.82rem;font-weight:700;}${media.mobile}{&&{min-width:76px;padding:0 10px;}}`,
  activeFilter: css`border-color:#49bf9e !important;color:#249b78 !important;`,
  virtualCanvas: css`position:relative;width:100%;`,
  grid: css`position:absolute;right:0;left:0;display:grid;align-items:stretch;`,
  openedGrid: css`display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;${media.mobile}{grid-template-columns:repeat(2,minmax(0,1fr));}`,
  card: css`position:relative;display:flex;min-width:0;flex-direction:column;align-items:center;gap:5px;padding:10px;border:1px solid #e5eeeb;border-radius:10px;background:#fff;text-align:center;img{width:100%;max-width:190px;aspect-ratio:245/337;object-fit:contain;}strong{max-width:100%;overflow:hidden;color:#453a30;font-size:.85rem;text-overflow:ellipsis;white-space:nowrap;}span{color:#88928d;font-size:.68rem;}b{position:absolute;top:8px;right:8px;padding:3px 7px;border-radius:20px;background:#258b70;color:#fff;font-size:.72rem;}`,
  noImage: css`display:grid;width:100%;max-width:190px;aspect-ratio:245/337;place-items:center;border-radius:8px;background:#f3f5f4;color:#929a96;font-size:.75rem;`,
  lockedFace: css`display:grid;width:100%;max-width:190px;aspect-ratio:245/337;place-items:center;border:1px solid #e5eeeb;border-radius:8px;background:radial-gradient(circle at center,#fff 0,#f3f7f5 72%);color:#91a49c;font-size:4.5rem;font-weight:800;`,
  loading: css`display:grid;min-height:200px;place-items:center;`,
}));
