import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { Provider } from "./lib/store";
createRoot(document.getElementById("root")!).render(<Provider><App /></Provider>);
