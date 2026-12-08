import { CheckCircleOutlined, CheckOutlined, GiftOutlined, WifiOutlined } from '@ant-design/icons';
import { Button, Progress, Spin } from 'antd';
import { createStyles } from 'antd-style';
import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '~/components/common/PageHeader/PageHeader';
import { PageContent } from '~/components/common/PageLayout/PageLayout';
import { WhiteBlock } from '~/styles/common/Block.styles';
import { useMessage } from '~/hooks/useMessage';
import * as gameAPI from '~/lib/api/gamification';
import cardPackImage from '~/assets/images/pokemon-card-back.jpg';
import pokeballImage from '~/assets/images/pokeball.png';
import { media } from '~/styles/responsive';
import PokemonPageLayout from '~/components/pokemon/PokemonPageLayout';
import { PokemonMobileActionButton, PokemonSectionTabs } from '~/components/pokemon/PokemonPageLayout';

type QuestType = 'DAILY' | 'SEASON' | 'PERMANENT';
type Quest = {
  key: string;
  type: QuestType;
  title: string;
  description: string;
  target: number;
  progress: number;
  rewardBallType: string;
  rewardType?: string;
  rewardAmount: number;
  rewardCardPackAmount?: number;
  claimed: boolean;
  claimableCount: number;
};

const questIcons = { attendance: CheckCircleOutlined, wifi: WifiOutlined };

const QUEST_TYPE_LABELS: Record<QuestType, string> = { DAILY: '일일', SEASON: '시즌', PERMANENT: '업적' };

export default function PokemonAchievementsPage() {
  const { styles } = useStyles();
  const message = useMessage();
  const [quests, setQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState<string | null>(null);
  const [claimingAll, setClaimingAll] = useState(false);
  const load = async () => {
    try {
      const achievementResponse = await gameAPI.getAchievements();
      setQuests(achievementResponse.data);
    } catch {
      message.error('퀘스트 정보를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const claim = async (questKey: string) => {
    setClaiming(questKey);
    try {
      await gameAPI.claimAchievement(questKey);
      message.success('퀘스트 보상을 받았습니다.');
      await load();
    } catch (error: any) {
      message.error(error.response?.data?.message ?? '보상을 받을 수 없습니다.');
    } finally {
      setClaiming(null);
    }
  };

  const claimableQuests = useMemo(() => quests.filter((quest) => quest.progress >= quest.target && !quest.claimed), [quests]);
  const claimAll = async () => {
    setClaimingAll(true);
    let claimedCount = 0;
    try {
      for (const quest of claimableQuests) {
        await gameAPI.claimAchievement(quest.key);
        claimedCount += 1;
      }
      message.success(`${claimedCount}개의 퀘스트 보상을 수령했습니다.`);
    } catch (error: any) {
      message.error(error.response?.data?.message ?? '일부 퀘스트 보상을 수령하지 못했습니다.');
    } finally {
      await load();
      setClaimingAll(false);
    }
  };

  const orderedQuests = useMemo(() => quests.slice().sort((a, b) => {
    const aComplete = a.progress >= a.target;
    const bComplete = b.progress >= b.target;
    const aStatusOrder = aComplete ? (a.claimed ? 2 : 0) : 1;
    const bStatusOrder = bComplete ? (b.claimed ? 2 : 0) : 1;
    if (aStatusOrder !== bStatusOrder) return aStatusOrder - bStatusOrder;
    const typeOrder: Record<QuestType, number> = { DAILY: 0, SEASON: 1, PERMANENT: 2 };
    if (typeOrder[a.type] !== typeOrder[b.type]) return typeOrder[a.type] - typeOrder[b.type];
    if (aStatusOrder === 1 && a.progress !== b.progress) return b.progress / b.target - a.progress / a.target;
    return a.title.localeCompare(b.title);
  }), [quests]);
  return (
    <PokemonPageLayout>
      <WhiteBlock className={styles.whiteBlock}>
        <PageContent className={styles.content}>
          <PageHeader title="포켓몬" actions={claimableQuests.length > 0 ? <Button className={styles.desktopClaimButton} type="primary" icon={<GiftOutlined />} loading={claimingAll} disabled={claiming !== null} onClick={claimAll}>모두 수령 ({claimableQuests.length})</Button> : undefined} />
          <PokemonSectionTabs />
          {loading ? <Spin /> : <QuestSection quests={orderedQuests} claiming={claiming} claimingAll={claimingAll} onClaim={claim} styles={styles} />}
          {claimableQuests.length > 0 && <PokemonMobileActionButton loading={claimingAll} disabled={claiming !== null || claimingAll} onClick={claimAll}>+ 모두 수령 ({claimableQuests.length})</PokemonMobileActionButton>}
        </PageContent>
      </WhiteBlock>
    </PokemonPageLayout>
  );
}

function QuestSection({ quests, claiming, claimingAll, onClaim, styles }: { quests: Quest[]; claiming: string | null; claimingAll: boolean; onClaim: (key: string) => void; styles: Record<string, string> }) {
  return <section className={styles.section}>
    <div className={styles.questList}>{quests.map((quest) => {
      const completed = quest.progress >= quest.target;
      const canClaim = completed && !quest.claimed;
      const isCompleted = completed && !canClaim;
      const percentage = Math.min(100, Math.round((quest.progress / quest.target) * 100));
      const QuestIcon = quest.key.includes('CLUB_WIFI') ? questIcons.wifi
        : questIcons.attendance;
      const progressLabel = `${Math.min(quest.progress, quest.target)} / ${quest.target}`;
      const isClubWifiQuest = quest.key === 'DAILY_CLUB_WIFI';
      return <article className={`${styles.quest} ${canClaim ? styles.claimable : ''} ${isCompleted ? styles.completed : ''}`} key={quest.key}>
        <div className={styles.questIcon}><QuestIcon /></div>
        <div className={styles.questBody}><div className={styles.questTitle}><h3>{quest.title}</h3><span className={`${styles.questType} ${styles[`questType${quest.type}`]}`}>{QUEST_TYPE_LABELS[quest.type]}</span></div>{isClubWifiQuest && !isCompleted && <p className={styles.clubWifiGuide}>동아리방 Wi-Fi “poolc_5g”에 연결한 뒤 VPN과 iCloud Private Relay를 해제하면 출석할 수 있어요.</p>}{!isCompleted && <div className={styles.questProgress}><Progress percent={percentage} showInfo={false} strokeColor={completed ? '#48b99a' : '#9bbab0'} trailColor="#e7efed" /><strong>{progressLabel}</strong></div>}</div>
        <div className={styles.questActions}>
          <div className={styles.questReward}>
            {quest.rewardCardPackAmount ? <strong><img className={styles.rewardCardPackIcon} src={cardPackImage} alt="카드팩" /> × {quest.rewardCardPackAmount}</strong> : null}
            <strong><img className={styles.rewardBallImage} src={pokeballImage} alt="포켓볼" /> × {quest.rewardAmount}</strong>
          </div>
          {isCompleted ? <span className={styles.completedBadge}><CheckOutlined /> 수령 완료</span> : canClaim && <Button className={styles.questClaimButton} type="primary" loading={claiming === quest.key} disabled={claimingAll} onClick={() => onClaim(quest.key)} icon={<CheckOutlined />}>수령</Button>}
        </div>
      </article>;
    })}</div>
  </section>;
}

const useStyles = createStyles(({ css }) => ({
  whiteBlock: css`box-sizing:border-box;padding:60px 0;align-items:center;`,
  content: css`max-width:1210px;${media.mobile}{padding-bottom:calc(76px + env(safe-area-inset-bottom, 0px));}`,
  desktopClaimButton: css`${media.mobile}{display:none;}`,
  dailySummary: css`padding:20px 24px; margin:0 0 24px; border:1px solid #d9ebe5; border-radius:8px; background:#f4fbf8;`,
  summaryHeading: css`display:flex; justify-content:space-between; gap:20px; h2{margin:0 0 4px; color:#4c3722; font-size:1.2rem;} p{margin:0; color:#747b77; font-size:.85rem;}`,
  resetInfo: css`display:flex; align-items:center; gap:6px; align-self:flex-start; color:#747b77; font-size:.78rem; white-space:nowrap;`,
  summaryProgress: css`display:flex; align-items:center; gap:16px; margin-top:22px; >div{display:flex; align-items:baseline; gap:5px; min-width:62px; color:#747b77; font-size:.75rem;} strong{color:#2b9c7d; font-size:1.1rem;} .ant-progress{flex:1;}`,
  section: css`margin:0 0 30px;`,
  sectionTitle: css`margin:0 0 10px; color:#4c3722; font-size:1rem; font-weight:700;`,
  questList: css`display:flex; flex-direction:column; gap:8px;`,
  quest: css`display:grid; grid-template-columns:42px minmax(0, 1fr) auto; align-items:center; gap:14px; min-height:76px; padding:12px 16px; border:1px solid #e5eeeb; border-radius:6px; background:#fff; transition:border-color .2s, background .2s; ${media.mobile}{grid-template-columns:40px minmax(0, 1fr);grid-template-rows:auto auto;align-items:start;gap:10px 12px;min-height:0;padding:12px;}`,
  claimable: css`border-color:#91d6c0; background:#fbfffd;`,
  completed: css`border-color:#d8e1de; background:#f5f7f6; .questIcon{background:#e7edeb; color:#7c8984;} .questTitle h3,.questReward strong{color:#69746f;}`,
  completedBadge: css`display:inline-flex; align-items:center; gap:4px; flex:none; color:#69746f; font-size:.75rem; font-weight:700; white-space:nowrap;`,
  questIcon: css`display:flex; align-items:center; justify-content:center; width:42px; height:42px; flex:none; border-radius:50%; background:#e7f5f0; color:#2b9c7d; font-size:1rem; ${media.mobile}{grid-column:1;grid-row:1;width:40px;height:40px;}`,
  questBody: css`min-width:0; ${media.mobile}{grid-column:2;grid-row:1;}`,
  questTitle: css`display:flex; align-items:center; gap:8px; h3{margin:0; color:#4c3722; font-size:1rem; font-weight:700; line-height:1.35; word-break:keep-all;}`,
  questType: css`padding:2px 8px;border:1px solid transparent;border-radius:999px;font-size:.65rem;font-weight:800;line-height:1.4;white-space:nowrap;letter-spacing:.01em;`,
  questTypeDAILY: css`border-color:#c5e8d9;background:#e8f6ef;color:#287d5d;`,
  questTypeSEASON: css`border-color:#dfd1f1;background:#f2ecfa;color:#7250a3;`,
  questTypePERMANENT: css`border-color:#f0d4b7;background:#fff2e4;color:#ad641f;`,
  clubWifiGuide: css`margin:5px 0 0; color:#747b77; font-size:.76rem; line-height:1.45; word-break:keep-all;`,
  questActions: css`display:flex; align-items:center; justify-content:flex-end; gap:24px; min-width:220px; ${media.mobile}{grid-column:1 / -1;grid-row:2;min-width:0;flex-direction:row;align-items:center;justify-content:space-between;gap:8px;padding-top:8px;border-top:1px solid #edf2f0;}`,
  questReward: css`display:flex; min-width:0; flex-direction:row; align-items:center; gap:10px; strong{display:flex; align-items:center; gap:5px; color:#4c3722; font-size:.78rem; white-space:nowrap;} ${media.mobile}{flex-wrap:wrap;gap:6px;strong{gap:4px;padding:4px 7px;border-radius:999px;background:#f4f8f6;font-size:.72rem;}}`,
  questClaimButton: css`${media.mobile}{display:none;}`,
  rewardBallIcon: css`font-size:1.2rem;color:#2b9c7d;${media.mobile}{font-size:1rem;}`,
  rewardBallImage: css`width:20px;height:20px;object-fit:contain;${media.mobile}{width:18px;height:18px;}`,
  rewardCardPackIcon: css`width:20px;height:20px;object-fit:contain;flex:none;${media.mobile}{width:18px;height:18px;}`,
  questProgress: css`display:flex; align-items:center; gap:10px; margin-top:8px; .ant-progress{max-width:210px; flex:1;} strong{color:#747b77; font-size:.72rem; white-space:nowrap;} ${media.mobile}{gap:6px;.ant-progress{min-width:0;max-width:none;}}`,
}));
