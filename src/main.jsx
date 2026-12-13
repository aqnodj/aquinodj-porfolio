import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

const savedTheme = window.localStorage.getItem("portfolio-theme");
document.documentElement.dataset.theme = savedTheme === "light" ? "light" : "dark";

createRoot(document.getElementById("root")).render(<App />);
