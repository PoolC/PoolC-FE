import React, { PropsWithChildren } from 'react';
import { createStyles } from 'antd-style';
import poolcIcon from '~/assets/images/poolc-icon.png';
import colors from '~/lib/styles/colors';
import { media } from '~/styles/responsive';

const ERROR_RELOAD_KEY = 'poolc.error-boundary.reload-attempted';

export default class BusinessErrorBoundary extends React.Component<
  PropsWithChildren,
  { hasError: boolean }
> {
  private reloadAttemptResetTimer?: number;

  constructor(props: PropsWithChildren) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidMount() {
    if (this.state.hasError) return;

    this.reloadAttemptResetTimer = window.setTimeout(() => {
      if (!this.state.hasError) this.clearReloadAttempt();
    }, 60_000);
  }

  componentDidUpdate() {
    if (this.state.hasError && this.reloadAttemptResetTimer !== undefined) {
      window.clearTimeout(this.reloadAttemptResetTimer);
      this.reloadAttemptResetTimer = undefined;
    }
  }

  componentWillUnmount() {
    if (this.reloadAttemptResetTimer !== undefined) {
      window.clearTimeout(this.reloadAttemptResetTimer);
      this.reloadAttemptResetTimer = undefined;
    }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('BusinessErrorBoundary caught a rendering error', error, info.componentStack);
    try {
      if (window.sessionStorage.getItem(ERROR_RELOAD_KEY) === '1') return;
      window.sessionStorage.setItem(ERROR_RELOAD_KEY, '1');
      window.location.reload();
    } catch {
      // Keep the error screen visible if the browser blocks storage or reload.
    }
  }

  private clearReloadAttempt() {
    try {
      window.sessionStorage.removeItem(ERROR_RELOAD_KEY);
    } catch {
      // Storage may be unavailable in restricted browser contexts.
    }
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback />;
    }

    return this.props.children;
  }
}

function ErrorFallback() {
  const { styles } = useStyles();

  return (
    <main className={styles.errorScreen} role="alert" aria-live="assertive">
      <img className={styles.brandLogo} src={poolcIcon} alt="PoolC" />
      <h1 className={styles.errorTitle}>페이지를 불러오지 못했어요</h1>
      <p className={styles.errorHint}>페이지를 새로고침하거나 잠시 후 다시 시도해 주세요.</p>
    </main>
  );
}

const useStyles = createStyles(({ css }) => ({
  errorScreen: css`
    display: flex;
    min-height: 100vh;
    min-height: 100dvh;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 24px;
    padding: 24px;
    background: ${colors.gray[0]};
    box-sizing: border-box;
    text-align: center;
  `,
  brandLogo: css`
    display: block;
    width: clamp(104px, 14vw, 144px);
    height: auto;
    object-fit: contain;

    ${media.mobile} {
      width: 112px;
    }
  `,
  errorTitle: css`
    margin: 0;
    color: ${colors.brown[1]};
    font-size: clamp(1.25rem, 3vw, 1.65rem);
    font-weight: 800;
    line-height: 1.4;
    word-break: keep-all;
  `,
  errorHint: css`
    margin: 0;
    color: ${colors.brown[0]};
    font-size: 0.95rem;
    line-height: 1.6;
    word-break: keep-all;
  `,
}));
