import { createStyles } from 'antd-style';
import { Button } from 'antd';
import { ReactNode } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { SectionTabs } from '~/components/common/SectionTabs/SectionTabs';
import { Block } from '~/styles/common/Block.styles';
import { MENU } from '~/constants/menus';
import { media } from '~/styles/responsive';

const sections = [
  { key: MENU.POKEMON_ACHIEVEMENTS, label: '퀘스트' },
  { key: MENU.POKEMON_COLLECTION, label: '도감' },
  { key: MENU.POKEMON_CARDS, label: '카드' },
];

export default function PokemonPageLayout({ children }: { children: ReactNode }) {
  return <Block>{children}</Block>;
}

export function PokemonMobileActionButton({
  children,
  disabled,
  loading,
  onClick,
}: {
  children: ReactNode;
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
}) {
  const { styles } = useStyles();

  return <Button className={styles.mobileActionButton} type="primary" disabled={disabled} loading={loading} onClick={onClick}>{children}</Button>;
}

export function PokemonSectionTabs() {
  const location = useLocation();
  const history = useHistory();
  const { styles } = useStyles();
  const isPokemonRoute = location.pathname.startsWith(`/${MENU.POKEMON}/`);

  // The collection page is also reused under My Page; keep that route's layout intact.
  if (!isPokemonRoute) return null;

  const activeKey = location.pathname.split('/')[2];
  return <SectionTabs
      className={styles.navigation}
      items={sections}
      activeKey={activeKey}
      onChange={(key) => history.push(`/${MENU.POKEMON}/${key}`)}
    />;
}

const useStyles = createStyles(({ css }) => ({
  navigation: css`width:100%;margin:0 0 8px;.ant-tabs-nav{margin-bottom:8px;}`,
  mobileActionButton: css`
    display: none;

    ${media.mobile} {
      && {
        position: fixed;
        right: 0;
        bottom: 0;
        left: 0;
        z-index: 20;
        display: inline-flex;
        width: 100%;
        min-height: calc(64px + env(safe-area-inset-bottom, 0px));
        align-items: center;
        justify-content: center;
        padding: 0 20px env(safe-area-inset-bottom, 0px);
        border: 0;
        border-radius: 0;
        background: #49bf9e;
        color: #fff;
        font-size: 1rem;
        font-weight: 800;
        box-shadow: none;
      }

      &&:hover:not(:disabled), &&:focus:not(:disabled) { background: #49bf9e !important; color: #fff !important; }

      &&:disabled, &&[disabled], &&.ant-btn-disabled {
        border-color: #dce2df !important;
        background: #e8ecea !important;
        color: #9aa39f !important;
        box-shadow: none !important;
        cursor: not-allowed;
      }
    }
  `,
}));
