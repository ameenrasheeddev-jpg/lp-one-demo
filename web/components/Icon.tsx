// Icon from the inline sprite (components/Sprite.tsx)
export default function Icon({ id, size, className }: { id: string; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} aria-hidden="true">
      <use href={"#" + id} />
    </svg>
  );
}

export const Arrow = ({ size = 17 }: { size?: number }) => <Icon id="ic-arrow" size={size} className="arrow" />;
