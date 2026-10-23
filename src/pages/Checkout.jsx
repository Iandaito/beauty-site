import "./Checkout,css";
import {Link} from "react-router-dom"
import {useState} from "react" 



function Checkout(cart,setCart,products){
    return(
        <div>
            <h1>購入内容確認</h1>

        <Link to="/cart">
        🛒一覧へ戻る
        </Link>

        <div>

        </div>

        </div>


    );
}

export default Checkout;