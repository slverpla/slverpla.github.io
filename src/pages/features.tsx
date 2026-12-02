import { Meta } from '@/layout/Meta';
import { Footer } from '@/templates/Footer';
import { Header } from '@/templates/Header';
import { VerticalFeatures } from '@/templates/VerticalFeatures';
import { translations } from '@/utils/translations';

const FeaturesPage = () => {
  const t = translations.en;
  return (
    <div className="text-gray-600 antialiased">
      <Meta
        title={t.seo.features.title}
        description={t.seo.features.description}
        canonical="https://plantative.com/features/"
      />
      <Header />
      <VerticalFeatures />
      <Footer />
    </div>
  );
};

export default FeaturesPage;
