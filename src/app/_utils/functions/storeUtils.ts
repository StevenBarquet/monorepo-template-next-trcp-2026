import { useAppInfoStore } from 'src/app/_store/appInfo/appInfo';

export const setGlobalState = (state: boolean): void =>
  useAppInfoStore.setState({ isLoadingGlobal: state });
