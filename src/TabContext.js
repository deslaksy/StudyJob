import { createContext, useContext } from 'react';
import { useSharedValue } from 'react-native-reanimated';

const TabContext = createContext(null);

export function TabProvider({ children }) {
  const progress = useSharedValue(0);
  return (
    <TabContext.Provider value={{ progress }}>
      {children}
    </TabContext.Provider>
  );
}

export function useTabColor() {
  return useContext(TabContext);
}