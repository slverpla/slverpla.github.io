import classNames from 'classnames';
import type { SVGProps } from 'react';

/**
 * The icons the Plantative app uses (Iconsax "linear", Ionicons and the app's own care icon),
 * so the website reads like the app.
 */

type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & {
  strokeWidth?: number | string;
};

const iconsax = (paths: string[], displayName: string) => {
  const Icon = ({ className, strokeWidth = 1.5, ...rest }: IconProps) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      {...rest}
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
  Icon.displayName = displayName;
  return Icon;
};

export const SearchStatusIcon = iconsax(
  [
    'M14 5h6M14 8h3M21 11.5c0 5.25-4.25 9.5-9.5 9.5S2 16.75 2 11.5 6.25 2 11.5 2M22 22l-2-2',
  ],
  'SearchStatusIcon',
);

export const SearchIcon = iconsax(
  ['M11.5 21a9.5 9.5 0 1 0 0-19 9.5 9.5 0 0 0 0 19ZM22 22l-2-2'],
  'SearchIcon',
);

export const AddSquareIcon = iconsax(
  [
    'M8 12h8M12 16V8M9 22h6c5 0 7-2 7-7V9c0-5-2-7-7-7H9C4 2 2 4 2 9v6c0 5 2 7 7 7Z',
  ],
  'AddSquareIcon',
);

export const UserIcon = iconsax(
  [
    'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM20.59 22c0-3.87-3.85-7-8.59-7s-8.59 3.13-8.59 7',
  ],
  'UserIcon',
);

export const LocationIcon = iconsax(
  [
    'M12 13.43a3.12 3.12 0 1 0 0-6.24 3.12 3.12 0 0 0 0 6.24Z',
    'M3.62 8.49c1.97-8.66 14.8-8.65 16.76.01 1.15 5.08-2.01 9.38-4.78 12.04a5.193 5.193 0 0 1-7.21 0c-2.76-2.66-5.92-6.97-4.77-12.05Z',
  ],
  'LocationIcon',
);

export const BoxTickIcon = iconsax(
  [
    'M23 17.91c.02.75-.18 1.46-.54 2.07-.2.36-.47.69-.77.96-.69.64-1.6 1.03-2.61 1.06-1.46.03-2.75-.72-3.46-1.87-.38-.59-.61-1.3-.62-2.05-.03-1.26.53-2.4 1.43-3.15.68-.56 1.54-.91 2.48-.93A4 4 0 0 1 23 17.91Z',
    'm17.44 18.03 1.01.96 2.09-2.02M3.17 7.44 12 12.55l8.77-5.08M12 21.61v-9.07',
    'M21.61 9.17v5.66c0 .05 0 .09-.01.14-.7-.61-1.6-.97-2.6-.97-.94 0-1.81.33-2.5.88A3.97 3.97 0 0 0 15 18c0 .75.21 1.46.58 2.06.09.16.2.31.32.45l-1.83 1.01c-1.14.64-3 .64-4.14 0l-5.34-2.96c-1.21-.67-2.2-2.35-2.2-3.73V9.17c0-1.38.99-3.06 2.2-3.73l5.34-2.96c1.14-.64 3-.64 4.14 0l5.34 2.96c1.21.67 2.2 2.35 2.2 3.73Z',
  ],
  'BoxTickIcon',
);

export const HeartIcon = iconsax(
  [
    'M12.62 20.81c-.34.12-.9.12-1.24 0C8.48 19.82 2 15.69 2 8.69 2 5.6 4.49 3.1 7.56 3.1c1.82 0 3.43.88 4.44 2.24a5.53 5.53 0 0 1 4.44-2.24C19.51 3.1 22 5.6 22 8.69c0 7-6.48 11.13-9.38 12.12Z',
  ],
  'HeartIcon',
);

export const ArrowLeftIcon = iconsax(
  ['M15 19.92L8.48 13.4c-.77-.77-.77-2.03 0-2.8L15 4.08'],
  'ArrowLeftIcon',
);

export const ArrowRightIcon = iconsax(
  ['M8.91 19.92l6.52-6.52c.77-.77.77-2.03 0-2.8L8.91 4.08'],
  'ArrowRightIcon',
);

export const FilterIcon = iconsax(
  [
    'M22 6.5h-6M6 6.5H2M10 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM22 17.5h-4M8 17.5H2M14 21a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z',
  ],
  'FilterIcon',
);

export const MenuIcon = iconsax(['M3 7h18M3 12h18M3 17h18'], 'MenuIcon');

export const CloseCircleIcon = iconsax(
  [
    'M12 22c5.5 0 10-4.5 10-10S17.5 2 12 2 2 6.5 2 12s4.5 10 10 10ZM9.17 14.83l5.66-5.66M14.83 14.83 9.17 9.17',
  ],
  'CloseCircleIcon',
);

export const CloseIcon = iconsax(['M6 6l12 12M18 6 6 18'], 'CloseIcon');

export const LockIcon = iconsax(
  [
    'M6 10V8c0-3.31 1-6 6-6s6 2.69 6 6v2M17 22H7c-4 0-5-1-5-5v-2c0-4 1-5 5-5h10c4 0 5 1 5 5v2c0 4-1 5-5 5Z',
    'M15.996 16h.01M11.995 16h.01M7.995 16h.008',
  ],
  'LockIcon',
);

/** Material "camera_enhance", the photo-search icon in the app's search bar. */
export const CameraEnhanceIcon = ({ className, ...rest }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden
    className={className}
    {...rest}
  >
    <path d="M9 3 7.17 5H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2h-3.17L15 3H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-1 1.25-2.75L16 13l-2.75-1.25L12 9l-1.25 2.75L8 13l2.75 1.25z" />
  </svg>
);

/** Ionicons "chatbubbles-outline", the app's Chats tab. */
export const ChatsIcon = ({ className, strokeWidth, ...rest }: IconProps) => (
  <svg
    viewBox="0 0 512 512"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeMiterlimit={10}
    strokeWidth={strokeWidth ? Number(strokeWidth) * 21 : 32}
    aria-hidden
    className={className}
    {...rest}
  >
    <path d="M431 320.6c-1-3.6 1.2-8.6 3.3-12.2a33.68 33.68 0 012.1-3.1A162 162 0 00464 215c.3-92.2-77.5-167-173.7-167-83.9 0-153.9 57.1-170.3 132.9a160.7 160.7 0 00-3.7 34.2c0 92.3 74.8 169.1 171 169.1 15.3 0 35.9-4.6 47.2-7.7s22.5-7.2 25.4-8.3a26.44 26.44 0 019.3-1.7 26 26 0 0110.1 2l56.7 20.1a13.52 13.52 0 003.9 1 8 8 0 008-8 12.85 12.85 0 00-.5-2.7z" />
    <path d="M66.46 232a146.23 146.23 0 006.39 152.67c2.31 3.49 3.61 6.19 3.21 8s-11.93 61.87-11.93 61.87a8 8 0 002.71 7.68A8.17 8.17 0 0072 464a7.26 7.26 0 002.91-.6l56.21-22a15.7 15.7 0 0112 .2c18.94 7.38 39.88 12 60.83 12A159.21 159.21 0 00284 432.11" />
  </svg>
);

/** The app's own care icon (a hand holding a sprout), drawn as a mask so it takes the text colour. */
export const CareIcon = ({ className }: IconProps) => (
  <span
    aria-hidden
    className={classNames('inline-block bg-current', className)}
    style={{
      WebkitMask: 'url(/assets/images/care.svg) center / contain no-repeat',
      mask: 'url(/assets/images/care.svg) center / contain no-repeat',
    }}
  />
);

export type AppIcon = (props: IconProps) => JSX.Element;
