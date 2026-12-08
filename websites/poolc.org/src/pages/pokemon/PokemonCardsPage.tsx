import { FilterOutlined, LockOutlined } from '@ant-design/icons';
import { Button, Empty, Modal, Pagination, Popover, Select, Spin, Tooltip } from 'antd';
import { createStyles } from 'antd-style';
import { useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { PageHeader } from '~/components/common/PageHeader/PageHeader';
import { PageContent } from '~/components/common/PageLayout/PageLayout';
import { WhiteBlock } from '~/styles/common/Block.styles';
import { MENU } from '~/constants/menus';
import { useMessage } from '~/hooks/useMessage';
import * as gameAPI from '~/lib/api/gamification';
import cardPackImage from '~/assets/images/pokemon-card-back.jpg';
import pokemonCardBackImage from '~/assets/images/pokemon-card-back.jpg';
import { media } from '~/styles/responsive';
import PokemonPageLayout from '~/components/pokemon/PokemonPageLayout';
import { PokemonMobileActionButton, PokemonSectionTabs } from '~/components/pokemon/PokemonPageLayout';

type PokemonCard = { cardId: string; name: string; imageUrl?: string; rarity?: string; category?: string; ownedCount: number };
type PackResult = { cardPackBalance: number; cards: PokemonCard[] };
type PackStage = 'IDLE' | 'LOADING' | 'REVEALING' | 'COMPLETE';
type CardPageResponse = { items: PokemonCard[]; total: number; catalogTotal: number; ownedTotal: number; offset: number; limit: number };
type CardFilters = { ownedOnly: boolean; rarityGroup: string; category: string };
const CARD_PAGE_SIZE = 50;
const rarityGroups = [
  { value: 'BASIC', label: '기본', values: ['Common', 'Uncommon', 'One Diamond', 'Two Diamond'] },
  { value: 'RARE', label: '레어', values: ['Rare', 'Rare Holo', 'Rare Holo LV.X', 'Rare PRIME', 'Holo Rare', 'Holo Rare V', 'Holo Rare VMAX', 'Holo Rare VSTAR', 'Double rare', 'ACE SPEC Rare', 'Three Diamond', 'Four Diamond'] },
  { value: 'EPIC', label: '에픽', values: ['Ultra Rare', 'Illustration rare', 'Full Art Trainer', 'Amazing Rare', 'Radiant Rare', 'Shiny rare', 'Shiny rare V', 'Shiny rare VMAX', 'Shiny Ultra Rare', 'One Star', 'Two Star', 'One Shiny', 'Two Shiny'] },
  { value: 'LEGENDARY', label: '전설', values: ['Special illustration rare', 'Secret Rare', 'Hyper rare', 'Mega Hyper Rare', 'Crown', 'Three Star'] },
  { value: 'OTHER', label: '기타', values: ['Promo', 'None', 'Classic Collection', 'LEGEND', 'Pikachu Rare', 'Black White Rare', 'RGB Rare', 'Futuristic Rare', 'Mega Attack Rare'] },
];

export default function PokemonCardsPage() {
  const { styles } = useStyles();
  const message = useMessage();
  const history = useHistory();
  const [balance, setBalance] = useState(0);
  const [dexAccess, setDexAccess] = useState<'CHECKING' | 'INCOMPLETE' | 'COMPLETE' | 'ERROR'>('CHECKING');
  const [dexProgress, setDexProgress] = useState({ owned: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [opening, setOpening] = useState(false);
  const [openedCards, setOpenedCards] = useState<PokemonCard[] | null>(null);
  const [packStage, setPackStage] = useState<PackStage>('IDLE');
  const [revealedCardCount, setRevealedCardCount] = useState(0);
  const [ownedOnly, setOwnedOnly] = useState(true);
  const [selectedRarityGroup, setSelectedRarityGroup] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [cards, setCards] = useState<PokemonCard[]>([]);
  const [totalCards, setTotalCards] = useState(0);
  const [catalogTotal, setCatalogTotal] = useState(0);
  const [ownedTotal, setOwnedTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const filters = useMemo<CardFilters>(() => ({ ownedOnly, rarityGroup: selectedRarityGroup, category: selectedCategory }), [ownedOnly, selectedCategory, selectedRarityGroup]);

  useEffect(() => {
    if (packStage !== 'REVEALING' || !openedCards) return undefined;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
    if (revealedCardCount >= openedCards.length) {
      const timer = window.setTimeout(() => setPackStage('COMPLETE'), reducedMotion ? 0 : 260);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(
      () => setRevealedCardCount((count) => count + 1),
      reducedMotion ? 30 : 170,
    );
    return () => window.clearTimeout(timer);
  }, [openedCards, packStage, revealedCardCount]);

  useEffect(() => {
    let active = true;
    gameAPI.getGameSummary().then((response) => {
      if (!active) return;
      const owned = response.data.normalCatalogCount ?? 0;
      const total = response.data.totalCatalogCount ?? 0;
      setDexProgress({ owned, total });
      setDexAccess(total > 0 && owned >= total ? 'COMPLETE' : 'INCOMPLETE');
    }).catch(() => {
      if (active) setDexAccess('ERROR');
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (dexAccess !== 'COMPLETE') return undefined;
    gameAPI.getCardPackBalance()
      .then((response) => setBalance(response.data))
      .catch(() => message.error('카드팩 정보를 불러오지 못했습니다.'));
    return undefined;
  }, [dexAccess, message]);

  useEffect(() => {
    if (dexAccess === 'CHECKING') {
      setLoading(true);
      return undefined;
    }
    if (dexAccess !== 'COMPLETE') {
      setLoading(false);
      return undefined;
    }
    let active = true;
    setLoading(true);
    gameAPI.getPokemonCards({ offset: (currentPage - 1) * CARD_PAGE_SIZE, limit: CARD_PAGE_SIZE, ...filters })
      .then((response) => {
        if (!active) return;
        const page = response.data as CardPageResponse;
        setCards(page.items);
        setTotalCards(page.total);
        setCatalogTotal(page.catalogTotal);
        setOwnedTotal(page.ownedTotal);
      })
      .catch(() => {
        if (active) message.error('카드 도감을 불러오지 못했습니다.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [currentPage, dexAccess, filters, message, refreshVersion]);

  const resetScrollForFilter = () => {
    setCurrentPage(1);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };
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
  const renderPagination = () => <Pagination
    className={styles.pagination}
    current={currentPage}
    pageSize={CARD_PAGE_SIZE}
    total={totalCards}
    showSizeChanger={false}
    showLessItems
    onChange={(page) => { setCurrentPage(page); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
  />;

  const openPack = async () => {
    setOpenedCards(null);
    setRevealedCardCount(0);
    setPackStage('LOADING');
    setOpening(true);
    try {
      const response = await gameAPI.openPokemonCardPack();
      const result = response.data as PackResult;
      setBalance(result.cardPackBalance);
      setOpenedCards(result.cards);
      setPackStage('REVEALING');
      const newlyOwnedIds = new Set(result.cards.map((card) => card.cardId));
      setOwnedTotal((current) => current + newlyOwnedIds.size);
      if (ownedOnly) {
        window.scrollTo({ top: 0, behavior: 'auto' });
        setCurrentPage(1);
        setRefreshVersion((version) => version + 1);
      } else {
        setRefreshVersion((version) => version + 1);
      }
    } catch (error: any) {
      setPackStage('IDLE');
      message.error(error.response?.data?.message ?? '카드팩을 열지 못했습니다.');
    } finally {
      setOpening(false);
    }
  };

  return <PokemonPageLayout><WhiteBlock className={styles.whiteBlock}><PageContent className={styles.content}>
    <PageHeader
      className={styles.collectionHeader}
      title={<span className={styles.catalogTitle}><span>포켓몬</span>{dexAccess === 'COMPLETE' && <span className={styles.catalogMetrics}>{loading ? <span className={styles.catalogMetricSkeleton} aria-label="카드 수 불러오는 중" /> : <strong>{ownedTotal.toLocaleString()} / {catalogTotal.toLocaleString()}장</strong>}</span>}</span>}
      actions={dexAccess === 'COMPLETE' ? <Button className={styles.headerActionButton} type="primary" loading={opening} disabled={balance < 1 || loading} onClick={openPack}>열기</Button> : undefined}
    />
    <PokemonSectionTabs />
    {dexAccess === 'COMPLETE' && <PokemonMobileActionButton loading={opening} disabled={balance < 1 || loading} onClick={openPack}>+ 카드팩 열기</PokemonMobileActionButton>}
    {dexAccess === 'COMPLETE' && !loading && catalogTotal > 0 && <div className={styles.filters}>
      <div className={styles.ownershipSwitch} role="group" aria-label="카드 표시">
        <button type="button" aria-pressed={!ownedOnly} className={!ownedOnly ? styles.ownershipButtonActive : styles.ownershipButton} onClick={() => { setOwnedOnly(false); resetScrollForFilter(); }}>전체 카드</button>
        <button type="button" aria-pressed={ownedOnly} className={ownedOnly ? styles.ownershipButtonActive : styles.ownershipButton} onClick={() => { setOwnedOnly(true); resetScrollForFilter(); }}>획득 목록</button>
      </div>
      {filterTrigger}
    </div>}
    {dexAccess === 'CHECKING' ? <div className={styles.loading}><Spin /></div> : dexAccess === 'ERROR' ? <Empty description="도감 완성 여부를 확인하지 못했습니다. 다시 시도해 주세요." /> : dexAccess === 'INCOMPLETE' ? (
      <section className={styles.lockedState}>
        <div className={styles.lockedIcon}><LockOutlined aria-hidden="true" /></div>
        <h2>카드 도감 잠금</h2>
        <p>포켓몬 도감을 모두 모으면 카드를 수집할 수 있어요.</p>
        <strong>{dexProgress.owned.toLocaleString()} / {dexProgress.total.toLocaleString()}종 수집</strong>
        <Button type="primary" onClick={() => history.push(`/${MENU.POKEMON}/${MENU.POKEMON_COLLECTION}`)}>도감 보러가기</Button>
      </section>
    ) : loading ? <div className={styles.loading}><Spin /></div> : catalogTotal === 0 ? <Empty description="카드 목록을 불러오지 못했습니다." /> : totalCards === 0 ? <Empty description="조건에 맞는 카드가 없습니다." /> : <>
      <div className={styles.grid}>
        {cards.map((card) => {
          const owned = card.ownedCount > 0;
          return <article className={styles.card} key={card.cardId} aria-label={owned ? card.name : '미획득 카드'}>
            {owned ? card.imageUrl ? <img src={card.imageUrl} alt={card.name} loading="lazy" /> : <div className={styles.noImage}>이미지 없음</div> : <div className={styles.lockedFace} aria-hidden="true" />}
            <strong>{owned ? card.name : '미획득 카드'}</strong>
            {owned && card.ownedCount > 1 && <b>× {card.ownedCount}</b>}
          </article>;
        })}
      </div>
      {totalCards > CARD_PAGE_SIZE && renderPagination()}
    </>}
    <Modal
      title={null}
      open={packStage !== 'IDLE'}
      onCancel={() => {
        if (packStage === 'COMPLETE') {
          setPackStage('IDLE');
          setOpenedCards(null);
        }
      }}
      closable={packStage === 'COMPLETE'}
      maskClosable={packStage === 'COMPLETE'}
      keyboard={packStage === 'COMPLETE'}
      footer={packStage !== 'IDLE' ? (
        <div className={styles.packModalFooter}>
          <span className={styles.packRemaining}>
            <img src={cardPackImage} alt="" aria-hidden="true" />
            <span>남은 카드팩 <strong>{balance}개</strong></span>
          </span>
          <div className={styles.packFooterActions}>
            <Button className={styles.packOpenAgainButton} icon={<img src={cardPackImage} alt="" aria-hidden="true" />} disabled={packStage !== 'COMPLETE' || balance < 1} onClick={openPack}>한 팩 더 열기</Button>
            <Button className={styles.packCloseButton} type="primary" disabled={packStage !== 'COMPLETE'} onClick={() => { setPackStage('IDLE'); setOpenedCards(null); }}>닫기</Button>
          </div>
        </div>
      ) : null}
      width={1060}
      className={styles.packModal}
    >
      {packStage === 'LOADING' && <div className={styles.packLoading}><Spin /></div>}
      {(packStage === 'REVEALING' || packStage === 'COMPLETE') && openedCards && <>
        <h2 className={styles.packSuccessTitle}>새 카드 획득!</h2>
        <div className={styles.revealGrid}>
          {openedCards.map((card, index) => {
            const revealed = index < revealedCardCount;
            return <article className={styles.revealCard} key={`${card.cardId}-${index}`}>
              <div className={`${styles.flipInner} ${revealed ? styles.flipInnerRevealed : ''}`}>
                <div className={styles.cardBack}>
                  <img src={pokemonCardBackImage} alt="" aria-hidden="true" />
                </div>
                <div className={styles.cardFront}>
                  {card.imageUrl && <img src={card.imageUrl} alt={card.name} loading="eager" decoding="async" fetchPriority="high" />}
                </div>
              </div>
            </article>;
          })}
        </div>
      </>}
    </Modal>
  </PageContent></WhiteBlock></PokemonPageLayout>;
}

const useStyles = createStyles(({ css }) => ({
  whiteBlock: css`box-sizing:border-box;padding:60px 0;align-items:center;`,
  content: css`max-width:1210px;${media.mobile}{padding-bottom:calc(76px + env(safe-area-inset-bottom, 0px));}`,
  collectionHeader: css`margin-bottom:18px;${media.mobile}{gap:12px;margin-bottom:14px;> div:first-of-type{gap:4px;}h2{font-size:1.75rem;}}`,
  catalogTitle: css`display:inline-flex;align-items:center;gap:18px;${media.mobile}{flex-direction:column;gap:4px;}`,
  catalogMetrics: css`display:inline-flex;align-items:center;color:#737c77;font-size:.82rem;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;> span{display:inline-flex;align-items:center;}strong{color:#249b78;font-size:.9rem;text-align:left;}${media.mobile}{strong{font-size:1rem;}}`,
  catalogMetricSkeleton: css`display:inline-flex;width:58px;height:18px;border-radius:4px;background:#e7efed;`,
  headerActionButton: css`&&{display:inline-flex;height:36px;min-height:36px;align-items:center;justify-content:center;padding:0 14px;border-radius:8px;font-size:.875rem;font-weight:700;}${media.mobile}{&&{display:none;}}`,
  filters: css`display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 16px;padding:8px 10px;border:1px solid #e8eeeb;border-radius:10px;background:#f8faf9;`,
  ownershipSwitch: css`display:inline-flex;min-width:0;align-items:center;gap:3px;padding:3px;border-radius:8px;background:#edf2f0;`,
  ownershipButton: css`min-height:36px;padding:0 14px;border:1px solid transparent;border-radius:6px;background:transparent;color:#74685e;font-size:.82rem;font-weight:650;white-space:nowrap;cursor:pointer;&:hover{color:#3f604f;}&:focus-visible{outline:2px solid #49bf9e;outline-offset:1px;}${media.mobile}{padding:0 10px;font-size:.76rem;}`,
  ownershipButtonActive: css`min-height:36px;padding:0 14px;border:1px solid #e2e9e6;border-radius:6px;background:#fff;color:#258b70;font-size:.82rem;font-weight:800;white-space:nowrap;box-shadow:0 1px 3px rgba(43,72,59,.1);cursor:pointer;&:focus-visible{outline:2px solid #49bf9e;outline-offset:1px;}${media.mobile}{padding:0 10px;font-size:.76rem;}`,
  filterPanel: css`display:flex;width:200px;flex-direction:column;gap:12px;label{display:flex;flex-direction:column;gap:5px;color:#69716d;font-size:.78rem;font-weight:700;}.ant-btn{align-self:flex-start;padding:0;}`,
  lockedState: css`display:flex;min-height:420px;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:32px 20px;border:1px solid #e3eee9;border-radius:12px;background:#f8fbfa;text-align:center;h2{margin:0;color:#4c3722;font-size:1.25rem;font-weight:800;}p{margin:0;color:#737c77;font-size:.9rem;}.ant-btn{margin-top:4px;}`,
  lockedIcon: css`display:grid;width:68px;height:68px;place-items:center;border-radius:50%;background:#e7f5f0;color:#48b99a;font-size:1.8rem;`,
  filterButton: css`&&{display:inline-flex;min-width:88px;height:40px;align-items:center;justify-content:center;gap:7px;padding:0 13px;flex:none;border-radius:8px;color:#5e665f;font-size:.82rem;font-weight:700;}${media.mobile}{&&{min-width:76px;padding:0 10px;}}`,
  activeFilter: css`border-color:#49bf9e !important;color:#249b78 !important;`,
  grid: css`display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px;align-items:stretch;${media.tablet}{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;}${media.mobile}{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}`,
  pagination: css`display:flex;justify-content:center;margin:24px 0 8px;${media.mobile}{.ant-pagination-options{display:none;}}`,
  packModal: css`
    && { max-width: calc(100vw - 32px); }
    .ant-modal { max-width: calc(100vw - 32px); }
    .ant-modal-content { overflow: hidden; border-radius: 16px; }
    .ant-modal-header { border-bottom-color: #e9efec; }
    .ant-modal-title { color: #4c3722; font-weight: 800; }
    ${media.mobile} {
      .ant-modal { max-width: calc(100vw - 16px); margin: 8px auto; }
      .ant-modal-body { padding: 12px; }
    }
  `,
  packLoading: css`
    display: flex;
    min-height: 260px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    color: #65736d;
    font-weight: 700;
  `,
  packModalFooter: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    gap: 8px;
    ${media.mobile} { flex-wrap: wrap; }
  `,
  packSuccessTitle: css`
    margin: 0 0 22px;
    color: #27866d;
    font-size: 1.15rem;
    font-weight: 800;
    line-height: 1.4;
    text-align: center;
  `,
  packRemaining: css`
    display: inline-flex;
    min-width: 0;
    align-items: center;
    gap: 6px;
    color: #6b7771;
    font-size: .82rem;
    white-space: nowrap;
    img { width: 20px; height: 20px; object-fit: contain; }
    strong { color: #248b70; font-weight: 800; }
  `,
  packFooterActions: css`
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    gap: 8px;
  `,
  packOpenAgainButton: css`
    && { height: 34px; padding: 0 12px; border-color: #d9d9d9; border-radius: 6px; color: #4c453d; font-weight: 650; }
    img { width: 18px; height: 18px; object-fit: contain; }
  `,
  packCloseButton: css`
    && { height: 34px; padding: 0 16px; border: 0; border-radius: 6px; background: #47be9b; box-shadow: none; font-weight: 700; }
    &&:hover { background: #35ad8a; }
  `,
  revealGrid: css`
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 14px;
    align-items: start;
    ${media.mobile} { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  `,
  revealCard: css`
    position: relative;
    width: 100%;
    min-width: 0;
    aspect-ratio: 245 / 337;
    perspective: 900px;
  `,
  flipInner: css`
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transform-style: preserve-3d;
    transition: transform .24s cubic-bezier(.2,.7,.2,1);
    @media (prefers-reduced-motion: reduce) { transition: none; }
  `,
  flipInnerRevealed: css`
    transform: rotateY(180deg);
  `,
  cardBack: css`
    position: absolute;
    inset: 0;
    overflow: hidden;
    backface-visibility: hidden;
    img { display: block; width: 100%; height: 100%; object-fit: contain; }
  `,
  cardFront: css`
    position: absolute;
    inset: 0;
    overflow: hidden;
    backface-visibility: hidden;
    transform: rotateY(180deg);
    img { display: block; width: 100%; height: 100%; object-fit: contain; }
  `,
  card: css`position:relative;display:flex;min-width:0;flex-direction:column;align-items:center;gap:5px;padding:10px;border:1px solid #e5eeeb;border-radius:10px;background:#fff;text-align:center;img{width:100%;max-width:190px;aspect-ratio:245/337;object-fit:contain;}strong{max-width:100%;overflow:hidden;color:#453a30;font-size:.85rem;text-overflow:ellipsis;white-space:nowrap;}b{position:absolute;top:8px;right:8px;padding:3px 7px;border-radius:20px;background:#258b70;color:#fff;font-size:.72rem;}`,
  noImage: css`display:grid;width:100%;max-width:190px;aspect-ratio:245/337;place-items:center;border-radius:8px;background:#f3f5f4;color:#929a96;font-size:.75rem;`,
  lockedFace: css`display:grid;width:100%;max-width:190px;aspect-ratio:245/337;place-items:center;border:1px solid #e5eeeb;border-radius:8px;background:radial-gradient(circle at center,#fff 0,#f3f7f5 72%);`,
  loading: css`display:grid;min-height:200px;place-items:center;`,
}));
