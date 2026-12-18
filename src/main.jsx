import { StrictMode,useState,useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";


import App from "./App.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import PaymentResult from "./pages/PaymentResult";
import './index.css';
import OrderHistory from "./pages/OrderHistory.jsx";
import AdminProducts from "./pages/AdminProducts.jsx";

import lotionImage from "./assets/lotion.svg";
import serumImage from "./assets/serum.svg";
import emulsionImage from "./assets/emulsion.svg";
import AdminLogin from "./pages/AdminLogin.jsx";
import AdminLoginCode from "./pages/AdminLoginCode.jsx";
import Login from "./pages/account/Login.jsx";
import LoginCode from "./pages/account/LoginCode.jsx";
import Register from "./pages/account/Register.jsx";
import PasswordReset from "./pages/account/PasswordReset.jsx";
import MyPage from "./pages/account/MyPage.jsx";
import OrderDetail
  from "./pages/OrderDetail.jsx";

  const CART_KEY = "konoha-cart";

  function loadCart(){
    try{
      const saved =JSON.parse(localStorage.getItem(CART_KEY));
      if(!Array.isArray(saved))return [];

      return saved.filter((item)=>
        Number.isInteger(item?.id)&&
        Number.isInteger(item?.quantity)&&
        item.quantity >= 1 &&
        item.quantity <= 10
      );
    }catch{
      return[];
    }
  }

function Main(){
    const[cart,setCart]= useState(loadCart);
    const[favorites,setFavorites]=useState([]);
    const[products,setProducts]=useState([]);
 
    
    useEffect(()=>{
      try{
        localStorage.setItem(CART_KEY,JSON.stringify(cart));
      }catch(error){
        console.error("カートを保存できませんでした",error);
      }
    },[cart]);

      useEffect(()=>{
      fetch("http://localhost:8080/api/products")
        .then((response)=>{
          
          if(!response.ok){
            throw new Error("商品情報を取得できませんでした");
          }
          return response.json();
        })

        .then((data)=>{
          const productsWithImages=data.map((product)=>({
            ...product,

            image:
              product.id === 1 ? lotionImage:
              product.id === 2 ? serumImage:
              product.id === 3 ? emulsionImage:
              null,

            category:
              product.id === 1 ? "化粧水":
              product.id === 2 ? "美容液":
              product.id === 3 ? "乳液":
              null,

            description:
              product.id === 1 ? "普通の化粧水よりも肌のコンディションを整えることを重視した化粧水":
              product.id === 2 ? "普通の美容液よりも肌のコンディションを整えることを重視した美容液":
              product.id === 3 ? "普通の乳液よりも肌のコンディションを整えることを重視した乳液":
              null,

            keywords:
              product.id === 1 ? ["けしょうすい", "ローション", "lotion", "化粧品"]:
              product.id === 2 ? ["びようえき", "セラム", "serum", "エッセンス", "化粧品"]:
              product.id === 3 ? ["にゅうえき", "ミルク", "エマルジョン", "milk", "化粧品"]:
              []
              
          }));

          setProducts(productsWithImages);
          
        })

        .catch((error)=>{
          console.error("商品エラー：",error);
        });
    },[]);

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
                  element={<PaymentResult
                    setCart = {setCart}
                    />}
                  />

                <Route
                  path="/orders"
                  element={<OrderHistory/>}
                />
            
                <Route
                  path="/admin/products"
                  element={<AdminProducts />}
                  />
                <Route
                  path="/admin/login"
                  element={<AdminLogin/>}
                  />
                <Route path="/admin/login/code" element={<AdminLoginCode />} />

                <Route path="/login" element={<Login />} />
                <Route path="/login/code" element={<LoginCode />} />
                <Route path="/register" element={<Register />} />
                <Route path="/password-reset" element={<PasswordReset />} />
                <Route path="/mypage" element={<MyPage />} />

                <Route
                  path="/orders/:token"
                  element={<OrderDetail />}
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

export default Main;