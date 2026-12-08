import { Avatar, Button, Drawer, Dropdown, MenuProps } from 'antd';
import { ArrowLeftOutlined, CloseOutlined, LogoutOutlined, MoreOutlined, SettingOutlined, UserOutlined } from '@ant-design/icons';
import { createStyles } from 'antd-style';
import { useLocation } from 'react-router-dom';
import { useState } from 'react';
import { isAuthorizedRole } from '../../../lib/utils/checkRole';
import ActionButton from '../../common/Buttons/ActionButton';
import LinkButton from '../../common/Buttons/LinkButton';
import { LeftHeaderMenu, MenuBlock, MobileAccountActionLink, MobileAccountActions, MobileAccountButton, MobileAccountIdentity, MobileAccountMeta, MobileAccountMore, MobileAccountSection, MobileAccountScreen, MobileAccountBackButton, MobileDrawerCloseButton, MobileDrawerContent, MobileDrawerHeader, MobileGuestActions, MobileGuestSignInLink, MobileGuestSignUpLink, MobileNavigationLink, MobileNavigationList, MobileSignOutButton, RightHeaderMenu } from './Menus.styles';
import { MENU } from '~/constants/menus';
import colors from '~/lib/styles/colors';
import Notification from '../Notification/Notification';
import { media } from '~/styles/responsive';

const useStyles = createStyles(({ css }) => ({
  menuInner: css`
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    gap: 8px;
  `,
  mobileDrawer: css`
    display: none;

    ${media.mobile} {
      display: block;

      .ant-drawer-content {
        background: #ffffff;
      }

      .ant-drawer-body {
        display: flex;
        min-height: 0;
        padding: 20px 20px 0;
      }

      .ant-drawer-content-wrapper {
        height: 100dvh !important;
        max-height: 100dvh;
      }
    }
  `,
}));

const Menus = ({
  menuVisible,
  isLogin,
  isAdmin,
  name,
  role,
  onToggleMenu,
  onLogout,
  dropDownItems,
  profileImageURL,
}: {
  menuVisible: boolean;
  isLogin: boolean;
  isAdmin: boolean;
  name: string;
  role: string | null;
  onToggleMenu: () => void;
  onLogout: () => void;
  dropDownItems: MenuProps['items'];
  profileImageURL: string;
}) => {
  const { styles } = useStyles();
  const location = useLocation();
  const [accountActionsOpen, setAccountActionsOpen] = useState(false);
  const closeMobileMenu = () => {
    setAccountActionsOpen(false);
    onToggleMenu();
  };
  const handleMobileLogout = () => {
    setAccountActionsOpen(false);
    onLogout();
  };

  const links: {
    to: string;
    visible: boolean;
    content: string;
  }[] = [
    {
      to: '/intro',
      visible: true,
      content: 'PoolC',
    },
    {
      to: '/members',
      visible: isLogin && isAuthorizedRole(role),
      content: 'Members',
    },
    {
      to: `/${MENU.PROJECTS}`,
      visible: true,
      content: 'Projects',
    },
    {
      to: `/${MENU.ACTIVITIES}`,
      visible: true,
      content: 'Seminars',
    },
    {
      to: `/${MENU.POKEMON}`,
      visible: isLogin && isAuthorizedRole(role),
      content: 'Pokemon',
    },
    {
      to: `/${MENU.BOOKS}`,
      visible: true,
      content: 'Books',
    },
    {
      to: `/${MENU.ROOM_RESERVATION}`,
      visible: isLogin,
      content: 'Room',
    },
    {
      to: `/${MENU.PKS}`,
      visible: isLogin && isAuthorizedRole(role),
      content: 'PKS',
    },
    {
      to: `/${MENU.APPLY}`,
      visible: !isLogin || (isLogin && !isAuthorizedRole(role)),
      content: 'Apply',
    },
  ];
  const isActiveLink = (to: string) => location.pathname === to || location.pathname.startsWith(`${to}/`);
  const visibleLinks = links.filter((link) => link.visible);
  return (
    <>
      <MenuBlock>
      <LeftHeaderMenu>
        {visibleLinks.map((link) => (
          <LinkButton
            to={link.to}
            key={link.content}
            style={{
              color: isActiveLink(link.to) ? colors.mint[2] : undefined,
            }}
          >
            {link.content}
          </LinkButton>
        ))}
        {!isLogin && (
          <LinkButton className="right-menu" to="/register">
            Sign Up
          </LinkButton>
        )}
        {!isLogin && (
          <ActionButton className="right-menu sign-in" to="/login">
            Sign In
          </ActionButton>
        )}
      </LeftHeaderMenu>
      <RightHeaderMenu>
        {isLogin && (
          <div className={styles.menuInner}>
            {/** Noti */}
            <Notification />
            <Dropdown menu={{ items: dropDownItems }}>
              <Button shape="circle" style={{ padding: 0, width: '40px', height: '40px' }}>
                <Avatar src={profileImageURL} size={36} />
              </Button>
            </Dropdown>
          </div>
        )}
        {!isLogin && (
          <LinkButton to="/register">
            Sign Up
          </LinkButton>
        )}
        {!isLogin && (
          <ActionButton to="/login">
            Sign In
          </ActionButton>
        )}
      </RightHeaderMenu>
      </MenuBlock>
      <Drawer
        className={styles.mobileDrawer}
        closable={false}
        destroyOnClose
        open={menuVisible}
        placement="right"
        width="86vw"
        onClose={closeMobileMenu}
      >
        <MobileDrawerContent>
          <MobileDrawerHeader>
            {accountActionsOpen ? <MobileAccountBackButton type="button" onClick={() => setAccountActionsOpen(false)}><ArrowLeftOutlined aria-hidden="true" /> 메뉴</MobileAccountBackButton> : <span>메뉴</span>}
            {accountActionsOpen && <span>계정</span>}
            <MobileDrawerCloseButton type="button" aria-label="메뉴 닫기" onClick={closeMobileMenu}>
              <CloseOutlined />
            </MobileDrawerCloseButton>
          </MobileDrawerHeader>
          {accountActionsOpen ? (
            <MobileAccountScreen>
              <MobileAccountIdentity>
                <Avatar src={profileImageURL} size={52} />
                <MobileAccountMeta><strong>{name}</strong></MobileAccountMeta>
              </MobileAccountIdentity>
              <MobileAccountActions aria-label="계정 메뉴">
                <MobileAccountActionLink to={`/${MENU.MY_PAGE}`} onClick={closeMobileMenu}>
                  <UserOutlined aria-hidden="true" />
                  <span>My Page</span>
                </MobileAccountActionLink>
                {isAdmin && <MobileAccountActionLink to={`/${MENU.ADMIN}`} onClick={closeMobileMenu}>
                  <SettingOutlined aria-hidden="true" />
                  <span>Admin</span>
                </MobileAccountActionLink>}
                <MobileSignOutButton type="button" onClick={handleMobileLogout}>
                  <LogoutOutlined aria-hidden="true" />
                  <span>Sign Out</span>
                </MobileSignOutButton>
              </MobileAccountActions>
            </MobileAccountScreen>
          ) : (
            <>
              {!isLogin && (
                <MobileGuestActions>
                  <MobileGuestSignInLink to={`/${MENU.SIGNIN}`} onClick={closeMobileMenu}>로그인</MobileGuestSignInLink>
                  <MobileGuestSignUpLink to={`/${MENU.SIGNUP}`} onClick={closeMobileMenu}>회원가입</MobileGuestSignUpLink>
                </MobileGuestActions>
              )}
              <MobileNavigationList aria-label="주요 메뉴">
                {visibleLinks.map((link) => (
                  <MobileNavigationLink
                    to={link.to}
                    key={link.content}
                    data-active={isActiveLink(link.to)}
                    onClick={closeMobileMenu}
                  >
                    {link.content}
                  </MobileNavigationLink>
                ))}
              </MobileNavigationList>
              {isLogin && (
                <MobileAccountSection aria-label="계정 메뉴">
                  <MobileAccountButton type="button" aria-label="계정 메뉴 열기" aria-expanded={false} onClick={() => setAccountActionsOpen(true)}>
                    <Avatar src={profileImageURL} size={40} />
                    <MobileAccountMeta><strong>{name}</strong></MobileAccountMeta>
                    <MobileAccountMore><MoreOutlined /></MobileAccountMore>
                  </MobileAccountButton>
                </MobileAccountSection>
              )}
            </>
          )}
        </MobileDrawerContent>
      </Drawer>
    </>
  );
};

export default Menus;
