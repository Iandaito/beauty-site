import { StrictMode,useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";


import App from "./App.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import PaymentResult from "./pages/PaymentResult";
import './index.css';

import lotionImage from "./assets/lotion.jpg";
import serumImage from "./assets/serum.jpg";
import latexImage from "./assets/latex.jpg";


function Main(){
    const[cart,setCart]= useState([]);
    const[favorites,setFavorites]=useState([]);

    const products = [
    {
      id: 1,
      name: "化粧水",
      price: 1500,
      category: "化粧水",
      description: "普通の化粧水よりも肌のコンディションを整えることを重視した化粧水",
      image: lotionImage
    },
    {
      id: 2,
      name: "美容液",
      price: 3000,
      category: "美容液",
      description: "美容液の説明",
      image: serumImage
    },
    {
      id: 3,
      name: "乳液",
      price: 2000,
      category: "乳液",
      description: "乳液の説明",
      image: latexImage
    }



    
  ];

    return(
    
            <BrowserRouter>
            <Routes>
                <Route
                    path="/"
                    element={<App 
                      cart={cart}
                      setCart={setCart}
                      products={products}
                      favorites={favorites}
                      setFavorites={setFavorites}
                    />
                  }
                />

                <Route
                    path="/cart"
                    element={<Cart 
                      cart={cart}
                      setCart={setCart}
                      products={products}
                      favorites={favorites}
                      setFavorites={setFavorites}
                    />
                  }

                
                />
              

                <Route
                  path="/checkout"
                  element={<Checkout
                    cart={cart}
                    setCart={setCart}
                    products={products}
                  /> }

                  />
                  
                <Route
                  path="/payment-result"
                  element={<PaymentResult />}
                  />
            
            </Routes>
            </BrowserRouter>
    
    );
  }

  createRoot(document.getElementById("root")).render(
    <StrictMode>
        <Main />
    </StrictMode>
  );

