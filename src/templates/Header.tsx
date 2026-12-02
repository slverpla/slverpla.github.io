import { useCallback, useState } from 'react';

import type { Language } from '../utils/translations';
import type { GateReason } from './home/homeTypes';
import { SignInGate } from './home/SignInGate';
import { SiteHeader } from './home/SiteHeader';

interface HeaderProps {
  language?: Language;
}

/** The home page's header without the search, for every other page. */
const Header = ({ language = 'en' }: HeaderProps) => {
  const [gate, setGate] = useState<GateReason | null>(null);
  const closeGate = useCallback(() => setGate(null), []);

  return (
    <>
      <SiteHeader language={language} onGate={setGate} />
      <SignInGate reason={gate} language={language} onClose={closeGate} />
    </>
  );
};

export { Header };
