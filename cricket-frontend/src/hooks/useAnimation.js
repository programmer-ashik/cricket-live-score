import { useEffect, useState } from "react";

export default function useAnimation() {
  const [animation, setAnimation] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      setAnimation(e.detail.type);

      setTimeout(() => {
        setAnimation(null);
      }, 2000);
    };

    window.addEventListener("overlay-animation", handler);

    return () => {
      window.removeEventListener("overlay-animation", handler);
    };
  }, []);

  return animation;
}
