import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { defaultRegion, regionByCode, saveRegion } from '../lib/regions.js';

const RegionContext = createContext(null);

export function RegionProvider({ children }) {
  const [region, setRegionState] = useState(() => defaultRegion());

  const setRegion = useCallback((code) => {
    setRegionState(code);
    saveRegion(code);
  }, []);

  const value = useMemo(
    () => ({ region, setRegion, regionInfo: regionByCode(region) }),
    [region, setRegion],
  );

  return <RegionContext.Provider value={value}>{children}</RegionContext.Provider>;
}

export function useRegion() {
  const context = useContext(RegionContext);
  if (!context) throw new Error('useRegion must be used inside RegionProvider');
  return context;
}
