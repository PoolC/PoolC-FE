import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { Global } from '@emotion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Carousel from '~/components/home/Carousel';
import RoomOccupancy from '~/components/home/RoomOccupancy';
import RecentSeminars from '~/components/home/RecentSeminars';
import { globalStyles } from '~/styles/globalStyles';
import { theme } from '~/styles/theme';

// Separate Vite HTML entry: not imported by the app or included in its build.
if (!import.meta.env.DEV) throw new Error('Development preview only');

const queryKey = ['home.roomOccupancy'];
const client = new QueryClient();
// Keep the real card, but disable its network requests in this isolated preview.
client.setQueryDefaults(queryKey, { enabled: false });

type Scenario = 'normal' | 'zero' | 'unknown' | 'stale';

function showSample(scenario: Scenario, count: number) {
  const sampleCount = scenario === 'zero' ? 0 : count;
  client.setQueryData(queryKey, {
    status: scenario === 'unknown' ? 'unknown' : 'ok',
    observedAt: scenario === 'unknown' ? null : new Date(Date.now() - (scenario === 'stale' ? 240_000 : 0)).toISOString(),
    countedDevices: scenario === 'unknown' ? null : sampleCount,
  });
}

showSample('normal', 9);

function Preview() {
  const [scenario, setScenario] = useState<Scenario>('normal');
  const [count, setCount] = useState(9);

  return (
    <>
      <aside style={{ padding: '20px', margin: '0 auto 24px', maxWidth: 1366, borderBottom: '1px solid #d6eae4', lineHeight: 1.6 }}>
        <h1 style={{ fontSize: 20 }}>동아리방 현황 · 개발 미리보기</h1>
        <p style={{ margin: '8px 0 16px' }}>샘플 데이터로 화면만 확인합니다. 운영·개발 API 요청은 보내지 않습니다.</p>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <label>
            표시 상태{' '}
            <select
              value={scenario}
              onChange={(event) => {
                const value = event.target.value as Scenario;
                setScenario(value);
                showSample(value, count);
              }}
            >
              <option value="normal">정상 수집</option>
              <option value="zero">연결 기기 0대</option>
              <option value="unknown">확인 불가</option>
              <option value="stale">3분이 지난 데이터</option>
            </select>
          </label>
          <label>
            샘플 기기 수{' '}
            <input
              type="number"
              min={0}
              max={999}
              value={count}
              disabled={scenario !== 'normal'}
              style={{ width: 80 }}
              onChange={(event) => {
                const value = Math.min(999, Math.max(0, Math.trunc(Number(event.target.value))));
                setCount(value);
                showSample(scenario, value);
              }}
            />
          </label>
          <button type="button" onClick={() => showSample(scenario, count)}>
            샘플 시각 갱신
          </button>
        </div>
      </aside>
      <main style={{ maxWidth: 1366, margin: 'auto' }}>
        <Carousel />
        <RoomOccupancy />
        <RecentSeminars seminars={[]} />
      </main>
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <ConfigProvider theme={theme}>
    <Global styles={globalStyles} />
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <Preview />
      </BrowserRouter>
    </QueryClientProvider>
  </ConfigProvider>,
);
