import client from './client';

export const getGameSummary = () => client.get('/gamification/me/summary');
export const getCollection = () => client.get('/gamification/me/collection');
export const getDrawHistory = () => client.get('/gamification/me/draws');
export const getFeaturedCollectible = () => client.get('/gamification/me/featured');
export const updateFeaturedCollectible = ({ collectibleId, shiny }) => client.put('/gamification/me/featured', { collectibleId, shiny });
export const clearFeaturedCollectible = () => client.delete('/gamification/me/featured');
export const drawCollectible = ({ shiny = false } = {}) => client.post('/gamification/me/draws', { shiny });
export const exchangeMasterBall = () => client.post('/gamification/me/master-balls/exchange');
export const getAchievements = () => client.get('/gamification/me/achievements');
export const claimAchievement = (achievementKey) => client.post(`/gamification/me/achievements/${achievementKey}/claim`);
export const recordAchievementEvent = (achievementKey) => client.post(`/gamification/me/achievements/${achievementKey}/record`);
export const startCatalogSync = () => client.post('/gamification/admin/catalog/sync');
export const getLatestCatalogSync = () => client.get('/gamification/admin/catalog/sync/latest');
export const startCardImageSync = () => client.post('/gamification/admin/card-images/sync');
export const getLatestCardImageSync = () => client.get('/gamification/admin/card-images/sync/latest');
export const getAdminCatalog = () => client.get('/gamification/admin/catalog');
export const grantPokemon = ({ loginID, collectibleId, shiny, reason }) => client.post('/gamification/admin/pokemon-grants', { loginID, collectibleId, shiny, reason });
export const getPokemonGrantHistory = () => client.get('/gamification/admin/pokemon-grants');
export const grantBalls = ({ loginID, ballType, amount, reason }) => client.post('/gamification/admin/ball-grants', { loginID, ballType, amount, reason });
export const getBallGrantHistory = () => client.get('/gamification/admin/ball-grants');
export const getCardPackBalance = () => client.get('/gamification/me/card-packs');
export const getPokemonCards = ({ offset = 0, limit = 100, ownedOnly = false, rarityGroup = 'ALL', category = 'ALL' } = {}) => client.get('/gamification/me/cards', {
  params: { offset, limit, ownedOnly, rarityGroup, category },
});
export const openPokemonCardPack = () => client.post('/gamification/me/card-packs/open');
