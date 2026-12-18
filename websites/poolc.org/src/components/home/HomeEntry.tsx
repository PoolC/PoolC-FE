import { createStyles } from 'antd-style';
import Carousel from '~/components/home/Carousel';
import RecentSeminars from '~/components/home/RecentSeminars';
import RecentProject from '~/components/home/RecentProject';
import { useAppSelector } from '~/hooks/useAppSelector';
import { PoolcControllerService, ProjectControllerService, queryKey, useAppSuspenseQueries, type GetActivitiesResponse } from '~/lib/api-v2';
import * as activityAPI from '~/lib/api/activity';
import ApplyBanner from '~/components/home/ApplyBanner';
import RoomOccupancy from '~/components/home/RoomOccupancy';

const RECENT_PROJECT_CATEGORIES = ['WEB_APP', 'GAME', 'OTHER'] as const;

const useStyles = createStyles(({ css }) => ({
  block: css`
    margin: auto;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    max-width: 1366px;
  `,
}));

export default function HomeEntry() {
  const { styles } = useStyles();

  const [{ data: poolcInfo }, { data: projectInfo }, { data: recentSeminars }] = useAppSuspenseQueries({
    queries: [
      {
        queryKey: queryKey.poolc.poolc,
        queryFn: PoolcControllerService.findPoolcUsingGet,
      },
      {
        queryKey: queryKey.project.all,
        queryFn: () => ProjectControllerService.findProjectsUsingGet({}),
      },
      {
        queryKey: ['home.recentSeminars'],
        queryFn: async () => {
          const response = await activityAPI.getActivities();
          return ((response.data.data ?? []) as GetActivitiesResponse[]).filter((activity) => activity.seminar).slice(0, 5);
        },
      },
    ],
  });

  const isLogin = useAppSelector((state) => state.auth.status.isLogin);
  const role = useAppSelector((state) => state.auth.user.role);

  const isHideApplyBanner =
    poolcInfo.isSubscriptionPeriod === null || (poolcInfo.isSubscriptionPeriod && poolcInfo.applyUri == null) || !poolcInfo.isSubscriptionPeriod || (isLogin && role !== 'UNACCEPTED');

  const recentProjects = RECENT_PROJECT_CATEGORIES.flatMap((category) => projectInfo.data.filter((project) => project.category === category).slice(0, 2));

  return (
    <div className={styles.block}>
      <Carousel />
      {Boolean(!isHideApplyBanner) && <ApplyBanner />}
      <RoomOccupancy />
      <RecentSeminars seminars={recentSeminars} />
      <RecentProject projects={recentProjects} />
    </div>
  );
}
