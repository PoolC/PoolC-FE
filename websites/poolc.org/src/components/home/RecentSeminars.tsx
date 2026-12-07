import { PushpinTwoTone } from '@ant-design/icons';
import { MENU } from '~/constants/menus';
import { MainSeminarContents, SeminarContainerTitle, RecentSeminarBlock, RecentSeminarCardDate, RecentSeminarCardTitle, RecentSeminarItem, RecentSeminarList, StyledLink } from './RecentSeminars.styles';
import { dayjs } from '~/lib/utils/dayjs';
import type { GetActivitiesResponse } from '~/lib/api-v2';

const RecentSeminars = ({ seminars }: { seminars: GetActivitiesResponse[] }) => (
  <RecentSeminarBlock>
    <SeminarContainerTitle>
      <StyledLink to={`/${MENU.ACTIVITIES}`}>
        <PushpinTwoTone twoToneColor="#47be9b" aria-hidden="true" />
        Recent Seminars
      </StyledLink>
    </SeminarContainerTitle>
    <MainSeminarContents>
      <RecentSeminarList>
        {seminars.map((seminar) => (
          <RecentSeminarItem key={seminar.id}>
            <RecentSeminarCardTitle>
              <StyledLink to={`/${MENU.ACTIVITY}/${seminar.id}`}>{seminar.title}</StyledLink>
            </RecentSeminarCardTitle>
            <RecentSeminarCardDate>{seminar.startDate ? dayjs(seminar.startDate).format('YYYY. MM. DD') : ''}</RecentSeminarCardDate>
          </RecentSeminarItem>
        ))}
      </RecentSeminarList>
    </MainSeminarContents>
  </RecentSeminarBlock>
);

export default RecentSeminars;
