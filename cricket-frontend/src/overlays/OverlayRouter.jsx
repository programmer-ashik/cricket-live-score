import ClassicOverlay from "./classic/ClassicOverlay";
import LowerThird from "./lowerThird/LowerThird";
import WicketOverlay from "./wicket/WicketOverlay";
import FullscreenOverlay from "./fullscreen/FullscreenOverlay";
import MomentumOverlay from "./momentum/MomentumOverlay";

export default function OverlayRouter({ type }) {
  switch (type) {
    case "classic":
      return <ClassicOverlay />;

    case "lower":
      return <LowerThird />;

    case "wicket":
      return <WicketOverlay />;

    case "full":
      return <FullscreenOverlay />;

    case "momentum":
      return <MomentumOverlay />;

    default:
      return <ClassicOverlay />;
  }
}
