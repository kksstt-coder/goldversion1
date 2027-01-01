import { useLayoutEffect, useRef, useState, type ComponentProps } from "react";

/** An <img> that shows a shimmer in its own box until the file really arrives (or fails). */
export function AppImage({ onLoad, onError, ...props }: ComponentProps<"img">) {
  const ref = useRef<HTMLImageElement>(null);
  const [state, setState] = useState<"loading" | "loaded" | "cached">("loading");

  // An image already in the browser cache, or finished before hydration, skips the fade.
  useLayoutEffect(() => {
    setState(ref.current?.complete ? "cached" : "loading");
  }, [props.src]);

  return (
    <img
      {...props}
      ref={ref}
      data-img={state}
      onLoad={(event) => {
        setState((current) => (current === "loading" ? "loaded" : current));
        onLoad?.(event);
      }}
      onError={(event) => {
        setState("cached");
        onError?.(event);
      }}
    />
  );
}
