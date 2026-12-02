import { AnimatePresence } from 'framer-motion';
import type { GetStaticProps } from 'next';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

import Toast from '@/components/Toast';
import { HomePage } from '@/templates/home/HomePage';
import type { HomeSnapshot } from '@/utils/publicApi';
import { fetchHomeSnapshot } from '@/utils/publicApi';
import { translations } from '@/utils/translations';

const IndexNL = ({ snapshot }: { snapshot: HomeSnapshot }) => {
  const [showToast, setShowToast] = useState(false);
  const t = translations.nl;
  const router = useRouter();

  useEffect(() => {
    if (sessionStorage.getItem('showWantedCreatedToast') === 'true') {
      setShowToast(true);
      sessionStorage.removeItem('showWantedCreatedToast');
    }
  }, []);

  return (
    <>
      <AnimatePresence>
        {showToast && (
          <Toast
            show={showToast}
            message={t.marketplace.createAd.created}
            onClose={() => setShowToast(false)}
            buttonText={t.marketplace.createAd.viewInApp}
            onButtonClick={() => router.push('/nl/get-plantative/')}
          />
        )}
      </AnimatePresence>
      <HomePage language="nl" snapshot={snapshot} />
    </>
  );
};

export const getStaticProps: GetStaticProps = async () => ({
  props: { snapshot: await fetchHomeSnapshot() },
});

export default IndexNL;
