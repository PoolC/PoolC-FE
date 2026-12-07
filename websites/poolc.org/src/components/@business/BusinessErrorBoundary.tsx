import React, { PropsWithChildren } from 'react';
import styled from '@emotion/styled';
import poolcIcon from '~/assets/images/poolc-icon.png';
import colors from '~/lib/styles/colors';
import { media } from '~/styles/responsive';

const ERROR_RELOAD_KEY = 'poolc.error-boundary.reload-attempted';

export default class BusinessErrorBoundary extends React.Component<
  PropsWithChildren,
  { hasError: boolean }
> {
  constructor(props: PropsWithChildren) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidMount() {
    if (!this.state.hasError) {
      try {
        window.sessionStorage.removeItem(ERROR_RELOAD_KEY);
      } catch {
        // Storage may be unavailable in restricted browser contexts.
      }
    }
  }

  componentDidCatch() {
    try {
      if (window.sessionStorage.getItem(ERROR_RELOAD_KEY) === '1') return;
      window.sessionStorage.setItem(ERROR_RELOAD_KEY, '1');
      window.location.reload();
    } catch {
      // Keep the error screen visible if the browser blocks storage or reload.
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorScreen role="alert" aria-live="assertive">
          <BrandLogo src={poolcIcon} alt="PoolC" />
          <ErrorTitle>페이지를 불러오지 못했어요</ErrorTitle>
          <ErrorHint>페이지를 새로고침하거나 잠시 후 다시 시도해 주세요.</ErrorHint>
        </ErrorScreen>
      );
    }

    return this.props.children;
  }
}

const ErrorScreen = styled.main`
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
`;

const BrandLogo = styled.img`
  display: block;
  width: clamp(104px, 14vw, 144px);
  height: auto;
  object-fit: contain;

  ${media.mobile} {
    width: 112px;
  }
`;

const ErrorTitle = styled.h1`
  color: ${colors.brown[1]};
  font-size: clamp(1.25rem, 3vw, 1.65rem);
  font-weight: 800;
  line-height: 1.4;
  word-break: keep-all;
`;

const ErrorHint = styled.p`
  color: ${colors.brown[0]};
  font-size: 0.95rem;
  line-height: 1.6;
  word-break: keep-all;
`;
