import { Toaster } from "react-hot-toast";
import AppRoutes from "./routes";
import { initSocket } from "./socket/socket";

// Initialize socket connection
initSocket();

function App() {
  return (
    <>
      <Toaster
        position='top-right'
        toastOptions={{
          style: {
            background: "#1f2937",
            color: "#fff",
            borderRadius: "12px",
          },
          success: {
            iconTheme: {
              primary: "#10b981",
              secondary: "#fff",
            },
          },
          error: {
            iconTheme: {
              primary: "#ef4444",
              secondary: "#fff",
            },
          },
        }}
      />
      <AppRoutes />
    </>
  );
}

export default App;
