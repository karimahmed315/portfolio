/** A photoreal device composite (MacBook Pro 16, iPhone 16 Pro) with its screen already mapped in. */

export interface DeviceAsset {
  base: string;
  widths: readonly [number, number];
  width: number;
  height: number;
  alt: string;
}

export const DEVICES = {
  dataRooms: {
    base: '/devices/dr-mac',
    widths: [700, 1400],
    width: 1400,
    height: 1395,
    alt: '99 Data Rooms on a MacBook Pro: Share documents. Complete agreements. Keep work moving.',
  },
  dataRoomsPrototype: {
    base: '/devices/dr-proto-mac',
    widths: [700, 1400],
    width: 1400,
    height: 1395,
    alt: 'The first prototype of 99 Data Rooms on a MacBook Pro, 16 June 2026: Send the deck. Find out who actually read it.',
  },
  launch500: {
    base: '/devices/l500-mac',
    widths: [700, 1400],
    width: 1400,
    height: 1395,
    alt: 'Launch500 on a MacBook Pro: Discover ambition. Challenge conventions. Shape tomorrow.',
  },
  app: {
    base: '/devices/app-iphone',
    widths: [280, 560],
    width: 560,
    height: 1160,
    alt: '99 App UK on the App Store, on an iPhone: rated 5.0, free, designed for iPhone.',
  },
} as const satisfies Record<string, DeviceAsset>;

interface Props {
  asset: DeviceAsset;
  sizes: string;
  className?: string;
  priority?: boolean;
  /** Decorative twin of an image that already carries the description */
  hidden?: boolean;
}

export function DeviceImage({ asset, sizes, className, priority = false, hidden = false }: Props) {
  const [small, large] = asset.widths;
  return (
    <img
      className={className ? `devimg ${className}` : 'devimg'}
      src={`${asset.base}-${large}.webp`}
      srcSet={`${asset.base}-${small}.webp ${small}w, ${asset.base}-${large}.webp ${large}w`}
      sizes={sizes}
      width={asset.width}
      height={asset.height}
      alt={hidden ? '' : asset.alt}
      aria-hidden={hidden ? true : undefined}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      draggable={false}
    />
  );
}
