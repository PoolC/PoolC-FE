import styled from '@emotion/styled';
import colors from '../../../lib/styles/colors';
import LinkButton from '../../common/Buttons/LinkButton';
import { media } from '../../../styles/responsive';

export const MenuBlock = styled.div`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  width: 100%;

  ${media.mobile} {
    display: none;
  }
`;

export const LeftHeaderMenu = styled.div`
  display: flex;
  flex: 2;
  align-items: center;
  justify-content: flex-start;
  & > .sign-in,
  & > .sign-out {
    margin-top: 0.45rem;
  }
  & > .right-menu {
    display: none;

    ${media.mobile} {
      display: flex;
    }
  }
  ${media.mobile} {
    flex-direction: column;
    align-items: stretch;
    justify-content: flex-start;
    width: 100%;

    & > a,
    & > button {
      box-sizing: border-box;
      width: 100%;
      margin: 2px 0;
      justify-content: center;
    }
  }
`;

export const RightHeaderMenu = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: flex-end;
  ${media.mobile} {
    display: none;
  }
`;

export const MobileDrawerHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 20px;
  border-bottom: 1px solid #edf3f1;
  color: ${colors.brown[1]};
  font-size: 1.25rem;
  font-weight: 800;
`;

export const MobileAccountBackButton = styled.button`
  display: inline-flex;
  min-width: 64px;
  min-height: 40px;
  align-items: center;
  justify-content: flex-start;
  gap: 6px;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${colors.brown[0]};
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;

  &:focus-visible { outline: 2px solid ${colors.mint[2]}; outline-offset: 2px; }
`;

export const MobileDrawerContent = styled.div`
  display: flex;
  width: 100%;
  min-height: 0;
  height: 100%;
  flex-direction: column;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-bottom: env(safe-area-inset-bottom, 0px);

  /* Safari's floating toolbar can overlap the visual viewport even when the
     device safe-area inset is zero. Keep this compensation WebKit-only. */
  @supports (-webkit-touch-callout: none) {
    padding-bottom: max(24px, env(safe-area-inset-bottom, 0px));
  }
`;

export const MobileDrawerCloseButton = styled.button`
  display: inline-flex;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: ${colors.brown[1]};
  font-size: 18px;
`;

export const MobileNavigationList = styled.nav`
  display: grid;
  gap: 4px;
  padding: 20px 0 0;
`;

export const MobileNavigationLink = styled(LinkButton)`
  position: relative;
  width: 100%;
  min-height: 48px;
  justify-content: flex-start;
  margin: 0;
  padding: 0 14px;
  border-radius: 6px;
  color: ${colors.brown[1]};
  font-size: 1rem;

  &[data-active='true'] {
    background: #f1fbf8;
    color: ${colors.mint[2]};
  }

  &[data-active='true']::before {
    position: absolute;
    left: 0;
    width: 3px;
    height: 24px;
    border-radius: 0 3px 3px 0;
    background: ${colors.mint[2]};
    content: '';
  }

  &:hover {
    transform: none;
  }
`;

export const MobileAccountSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: auto;
  padding: 16px 0 max(24px, env(safe-area-inset-bottom, 0px));
`;

export const MobileAccountScreen = styled.section`
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  gap: 20px;
  padding: 20px 0 max(24px, env(safe-area-inset-bottom, 0px));

  ${media.mobile} { gap: 16px; }
`;

export const MobileAccountIdentity = styled.div`
  display: flex;
  min-height: 76px;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: 1px solid #e5eeeb;
  border-radius: 10px;
  background: #f6fcfa;
  color: ${colors.brown[1]};

  strong { font-size: 1.08rem; }
`;

export const MobileAccountButton = styled.button`
  display: flex;
  width: 100%;
  min-height: 64px;
  align-items: center;
  text-align: left;
  gap: 12px;
  padding: 8px 4px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: ${colors.brown[1]};
  cursor: pointer;

  &:hover { background: #f6fcfa; }
  &:focus-visible { outline: 2px solid ${colors.mint[2]}; outline-offset: 2px; }
`;

export const MobileAccountMeta = styled.span`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;

  strong {
    overflow: hidden;
    font-size: 0.95rem;
    font-weight: 800;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

export const MobileAccountActions = styled.nav`
  display: grid;
  gap: 8px;
`;

export const MobileAccountMore = styled.span`
  margin-left: auto;
  color: ${colors.brown[0]};
  font-size: 20px;
`;

export const MobileAccountActionLink = styled(LinkButton)`
  display: flex;
  width: 100%;
  min-height: 56px;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
  margin: 0;
  padding: 0 16px;
  border: 1px solid #e5eeeb;
  border-radius: 8px;
  background: #ffffff;
  color: ${colors.brown[1]};
  font-size: 1rem;
  font-weight: 700;

  .anticon {
    color: ${colors.mint[2]};
    font-size: 18px;
  }

  &:hover {
    transform: none;
    border-color: #b7e7d7;
    background: #f6fcfa;
    color: ${colors.brown[1]};
  }

  &:focus-visible {
    outline: 2px solid ${colors.mint[2]};
    outline-offset: 2px;
  }
`;

export const MobileSignOutButton = styled.button`
  display: flex;
  width: 100%;
  min-height: 56px;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
  margin: 0;
  padding: 0 16px;
  border: 1px solid #f0e4e2;
  border-radius: 8px;
  background: #fffafa;
  color: #a84f48;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;

  .anticon { font-size: 18px; }

  &:hover { border-color: #e7c5c1; background: #fff4f2; }
  &:focus-visible { outline: 2px solid #c86b63; outline-offset: 2px; }
`;

export const MobileGuestActions = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  padding: 16px 0;
  border-bottom: 1px solid #edf3f1;
`;

export const MobileGuestSignUpLink = styled(LinkButton)`
  width: 100%;
  min-height: 44px;
  justify-content: center;
  margin: 0;
  border: 1px solid #d8d0c3;
  border-radius: 6px;
  color: ${colors.brown[1]};
  font-weight: 700;
`;

export const MobileGuestSignInLink = styled(LinkButton)`
  width: 100%;
  min-height: 44px;
  justify-content: center;
  margin: 0;
  border-radius: 6px;
  background: ${colors.mint[2]};
  color: #ffffff;
  font-weight: 700;

  &:hover {
    color: #ffffff;
  }
`;

export const SelectedLinkButton = styled(LinkButton)`
  color: ${colors.brown[1]};
`;
