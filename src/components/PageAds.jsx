import AdSlot from './AdSlot.jsx';

/**
 * Complete ad set for the smaller pages (about, legal, contact, 404):
 * 728x90, 300x250, native banner and the direct/smart-link card.
 */
export default function PageAds({ className = 'page-ad' }) {
  return (
    <>
      <AdSlot type="responsive" className={className} />
      <AdSlot type="banner" className={className} />
      <AdSlot type="native" className={className} />
      <AdSlot type="direct" className={className} />
    </>
  );
}
