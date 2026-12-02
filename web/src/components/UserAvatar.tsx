import { isSafeAvatarSrc, nameInitials } from "@/lib/user-display";

type Props = {
  name: string;
  src?: string | null;
  size?: number;
};

export function UserAvatar({ name, src, size = 32 }: Props) {
  const safeSrc = isSafeAvatarSrc(src) ? src : null;
  const style = { width: size, height: size };

  if (safeSrc) {
    return (
      <img
        src={safeSrc}
        alt=""
        width={size}
        height={size}
        className="shrink-0 rounded-full object-cover"
        style={style}
      />
    );
  }

  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#2a2a2a] font-semibold uppercase text-white"
      style={{ ...style, fontSize: Math.max(10, Math.round(size * 0.38)) }}
    >
      {nameInitials(name)}
    </span>
  );
}
