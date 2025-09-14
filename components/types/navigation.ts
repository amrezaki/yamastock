// types/navigation.ts
import { DrawerNavigationProp } from '@react-navigation/drawer';

export type RootDrawerParamList = {
  index: undefined;
  // Ajoute d'autres pages ici si tu veux
};

export type DrawerNav = DrawerNavigationProp<RootDrawerParamList>;
