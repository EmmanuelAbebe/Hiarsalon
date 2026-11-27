import React from "react";
import Image, { type ImageProps } from "next/image";

type LogoProps = Omit<ImageProps, "src" | "alt"> & {
  logotype?: string;
  alt?: string;
};

const Logo = ({ logotype, alt = "Logo", ...imageProps }: LogoProps) => {
  return (
    <Image
      src={`/logo${logotype ? `-${logotype}` : ""}.png`}
      alt={alt}
      width={60}
      height={60}
      {...imageProps}
    />
  );
};

export default Logo;
