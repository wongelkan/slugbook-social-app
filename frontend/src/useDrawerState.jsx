import {useState, useCallback} from 'react';

/**
 * mobile drawer open state and toggle handler
 * @returns {{mobileOpen: boolean, onDrawerToggle: () => void}}
 *   state and handler
 */
export function useDrawerState() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const onDrawerToggle = useCallback(() => {
    setMobileOpen((prev) => !prev);
  }, []);
  return {mobileOpen, onDrawerToggle};
}

