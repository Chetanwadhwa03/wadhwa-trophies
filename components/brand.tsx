import Image from 'next/image';
import { media } from '@/lib/media';

export function Brand() {
  return (
    <a className="brand" href="/" aria-label="Wadhwa Trophies home">
      <Image
        src={media('wadhwa-logo.png')}
        width={72}
        height={72}
        alt="Wadhwa Trophies — Premium Trophy Seller"
        priority
      />
    </a>
  );
}
