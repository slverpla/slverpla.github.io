import { Meta } from '@/layout/Meta';
import { Footer } from '@/templates/Footer';
import { Header } from '@/templates/Header';
import { VerticalFeatures } from '@/templates/VerticalFeatures';
import { translations } from '@/utils/translations';

const FeaturesPage = () => {
  const t = translations.nl;
  return (
    <div className="text-gray-600 antialiased">
      <Meta
        title={t.seo.features.title}
        description={t.seo.features.description}
        canonical="https://plantative.com/nl/features/"
      />
      <Header language="nl" />
      <VerticalFeatures language="nl" />
      <Footer language="nl" />
    </div>
  );
};

export default FeaturesPage;
