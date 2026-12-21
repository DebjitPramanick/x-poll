import { ROUTE_PERMISSIONS } from '@/constants';

export const getMatchedRoute = (pathname: string) => {
  const matchedRoutes = ROUTE_PERMISSIONS.filter(
    (item) =>
      pathname === item.pattern || pathname.startsWith(`${item.pattern}/`),
  ).sort((first, second) => second.pattern.length - first.pattern.length);

  return matchedRoutes[0];
};
