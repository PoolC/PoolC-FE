import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { WifiOutlined } from '@ant-design/icons';
import { createStyles } from 'antd-style';
import { getOccupancy } from '~/lib/api/occupancy';

const useStyles = createStyles(({ css }) => ({
  block: css`
    width: 90%;
    margin: 0 auto 32px;
    padding: 24px 28px;
    box-sizing: border-box;
    border: 1px solid #d6eae4;
    border-radius: 16px;
    background: #f6fbf9;
  `,
  row: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 20px;
  `,
  title: css`
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0 0 8px;
    color: #245b4b;
    font-size: 18px;
    font-weight: 700;
  `,
  description: css`
    margin: 0;
    color: #58665f;
    font-size: 13px;
    line-height: 1.6;
    word-break: keep-all;
  `,
  reading: css`
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 6px;
    color: #245b4b;
    font-size: 14px;
    strong {
      font-size: 28px;
      line-height: 1.2;
      font-variant-numeric: tabular-nums;
    }
  `,
  updated: css`
    display: block;
    width: 100%;
    color: #58665f;
    font-size: 12px;
  `,
}));

export default function RoomOccupancy() {
  const { styles } = useStyles();
  const [now, setNow] = useState(Date.now);
  const { data, isPending, isError } = useQuery({
    queryKey: ['home.roomOccupancy'],
    queryFn: ({ signal }) => getOccupancy(signal),
    refetchInterval: 60_000,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: false,
  });

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const observedAt = data?.observedAt ? new Date(data.observedAt) : null;
  const age = observedAt ? now - observedAt.getTime() : Infinity;
  const isFresh = !isError && data?.status === 'ok' && data.countedDevices !== null && age >= -30_000 && age <= 180_000;
  const updatedTime = observedAt?.toLocaleTimeString('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false });

  return (
    <section className={styles.block} aria-labelledby="room-occupancy-title">
      <div className={styles.row}>
        <div>
          <h2 id="room-occupancy-title" className={styles.title}>
            <WifiOutlined aria-hidden="true" /> 동아리방 현황
          </h2>
          <p className={styles.description}>방문 전에 Wi-Fi 연결 수를 확인해 보세요. 기기 수는 실제 인원과 다를 수 있어요.</p>
        </div>
        <div className={styles.reading} role="status" aria-live="polite" aria-atomic="true">
          {isFresh ? (
            <>
              <span>Wi-Fi 연결</span>
              <strong>{data.countedDevices}</strong>
              <span>대</span>
            </>
          ) : (
            <span>{isPending ? '현황 확인 중…' : '현재 현황을 확인할 수 없어요'}</span>
          )}
          <span className={styles.updated}>{isFresh ? `${updatedTime} 기준 · 1분마다 갱신` : '잠시 후 자동으로 다시 확인해요'}</span>
        </div>
      </div>
    </section>
  );
}
