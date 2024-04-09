import { UserIcon } from '@heroicons/react/solid';

interface AvatarProps {
  src?: string | null;
  alt: string;
}

const Avatar = ({ src, alt }: AvatarProps) => {
  return src ? (
    <img
      loading="lazy"
      src={src}
      alt={alt}
      className="shrink-0 my-auto rounded-full aspect-square w-[38px]"
    />
  ) : (
    <UserIcon />
  );
};

export default Avatar;
