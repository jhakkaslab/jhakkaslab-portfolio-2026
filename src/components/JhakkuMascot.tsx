import { siteConfig } from '../config/siteConfig';

interface JhakkuMascotProps {
  size?: 'hero' | 'avatar';
  className?: string;
}

export function JhakkuMascot({ size = 'hero', className = '' }: JhakkuMascotProps) {
  if (size === 'avatar') {
    return (
      <img
        src={siteConfig.assets.mascot}
        alt="Jhakku mascot"
        className={`h-full w-full select-none object-contain ${className}`}
        decoding="async"
      />
    );
  }

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <img
        src={siteConfig.assets.mascot}
        alt="Jhakku, the JHAKKAS LABS panda mascot"
        className="animate-mascot-float h-auto w-[114px] select-none object-contain min-[375px]:w-[132px] sm:w-[148px]"
        decoding="async"
        fetchPriority="high"
      />
    </div>
  );
}
