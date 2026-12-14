import Image, { type StaticImageData } from "next/image";

// Фото майстерні на задньому плані сторінки. Затемнене, щоб білий текст лишався читабельним.
export function PageBackground({ image, blur = false }: { image: StaticImageData; blur?: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <Image
        src={image}
        alt=""
        fill
        sizes="100vw"
        placeholder="blur"
        loading="eager"
        // Легке розмиття ховає низьку якість; збільшення прибирає світлі краї від blur.
        className={blur ? "scale-105 object-cover blur-[4px]" : "object-cover"}
      />
      <div className="absolute inset-0 bg-black/70" />
    </div>
  );
}
