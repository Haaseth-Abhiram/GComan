import { useTranslation } from 'react-i18next';
import zylloTechIcon from '@/assets/zyllo-tech-icon.webp';

/**
 * Developer credit shown in the footer's bottom bar, under the Terms /
 * Privacy / Sitemap / Cookie Settings links.
 *
 * At rest: the Zyllo infinity mark + "Powered by Zyllo Tech".
 * On hover / keyboard focus: the logo grows and its orange and blue
 * colours flow around the infinity shape. prefers-reduced-motion turns off the movement.
 */
const PoweredByZylloTech = () => {
  const { t } = useTranslation();

  return (
    <a
      href="https://zyllotech.com/"
      target="_blank"
      rel="noopener"
      aria-label={t('footer.poweredByAria', 'Powered by Zyllo Tech (opens in a new tab)')}
      className="group inline-flex items-center gap-2 text-xs text-white/60 hover:text-white transition-colors relative z-50 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
    >
      <span>{t('footer.poweredBy', 'Powered by')}</span>
      <span className="relative flex items-center justify-center shrink-0 w-11 h-6 transition-[margin] duration-300 group-hover:mx-4 group-focus-visible:mx-4 motion-reduce:transition-none">
        <span className="relative block w-11 origin-center transition-[transform,filter] duration-500 ease-out group-hover:scale-[1.6] group-focus-visible:scale-[1.6] group-hover:[filter:drop-shadow(0_0_4px_rgba(255,138,61,.65))_drop-shadow(0_0_9px_rgba(90,169,255,.55))] group-focus-visible:[filter:drop-shadow(0_0_4px_rgba(255,138,61,.65))_drop-shadow(0_0_9px_rgba(90,169,255,.55))] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100">
          <img
            src={zylloTechIcon}
            alt=""
            width={117}
            height={64}
            loading="lazy"
            decoding="async"
            className="block w-11 h-auto"
          />
          {/* The logo's own orange and blue flow through the infinity shape: a
              moving orange/blue band, masked to the logo and blended in
              "color" mode so the logo's texture and shading stay. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 group-hover:animate-logo-colour-flow group-focus-visible:animate-logo-colour-flow motion-reduce:hidden"
            style={{
              backgroundImage: 'linear-gradient(90deg, #ff6a00 0%, #ffb347 12.5%, #ff6a00 20%, #2f80ff 30%, #7cc4ff 37.5%, #2f80ff 45%, #ff6a00 50%, #ffb347 62.5%, #ff6a00 70%, #2f80ff 80%, #7cc4ff 87.5%, #2f80ff 95%, #ff6a00 100%)',
              backgroundSize: '200% 100%',
              mixBlendMode: 'color',
              WebkitMaskImage: `url(${zylloTechIcon})`,
              maskImage: `url(${zylloTechIcon})`,
              WebkitMaskSize: '100% 100%',
              maskSize: '100% 100%',
            }}
          />
        </span>
      </span>
      <span className="font-semibold tracking-wide transition-[letter-spacing] duration-500 group-hover:tracking-wider">
        <span className="text-[#ff8a3d]">Zyllo</span>{' '}
        <span className="text-[#5aa9ff]">Tech</span>
      </span>
    </a>
  );
};

export default PoweredByZylloTech;
