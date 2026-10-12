import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App.jsx";


import "./pages/Cart.css";
import Cart from "./pages/Cart.jsx";
createRoot(document.getElementById("root")).render(
    <StrictMode>
            <BrowserRouter>
            <Routes>
                <Route
                    path="/"
                    element={<App />}
                />

                <Route
                    path="/cart"
                    element={<Cart />}
                />
            
            </Routes>
            </BrowserRouter>
    </StrictMode>
    );

