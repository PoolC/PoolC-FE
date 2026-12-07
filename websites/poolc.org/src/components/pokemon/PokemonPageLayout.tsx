import { createStyles } from 'antd-style';
import { ReactNode } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { SectionTabs } from '~/components/common/SectionTabs/SectionTabs';
import { Block } from '~/styles/common/Block.styles';
import { MENU } from '~/constants/menus';

const sections = [
  { key: MENU.POKEMON_ACHIEVEMENTS, label: '퀘스트' },
  { key: MENU.POKEMON_COLLECTION, label: '도감' },
  { key: MENU.POKEMON_CARDS, label: '카드' },
];

export default function PokemonPageLayout({ children }: { children: ReactNode }) {
  return <Block>{children}</Block>;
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
}));
