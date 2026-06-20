import { socket } from "../../services/socket";

class AnimationEngine {
  constructor() {
    this.listeners();
  }

  listeners() {
    socket.on("overlay:event", (event) => {
      switch (event.type) {
        case "WICKET":
          this.trigger("wicket");
          break;

        case "SIX":
          this.trigger("six");
          break;

        case "FOUR":
          this.trigger("four");
          break;

        default:
          break;
      }
    });
  }

  trigger(type) {
    window.dispatchEvent(
      new CustomEvent("overlay-animation", {
        detail: { type },
      }),
    );
  }
}

export default new AnimationEngine();
