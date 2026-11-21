import "./Checkout.css";
import {Link} from "react-router-dom"
import {useState} from "react" 
import { stripePromise } from "../Stripe.js";
import {Elements} from "@stripe/react-stripe-js";
import StripePaymentForm from "./StripePaymentForm";



    function Checkout({cart,products}){

const [name,setName] = useState("");
const [mailaddress,setMailaddress] = useState("");
const [address,setAddress] =useState("");
const [phonenumber,setPhonenumber] = useState("");
const [clientSecret,setClientSecret] =useState("");
const [isLoading, setIsLoading] = useState(false);



const total = cart.reduce((sum,item)=>{
    const product= products.find(
        (product)=> product.id === item.id);

        if(!product)return sum;
        return sum+product.price*item.quantity
    },0);

const createPayment = async () =>{

    if(isLoading) return;

    if(!name || !mailaddress || !address || !phonenumber){
        alert("すべての項目を入力してください");
        return;
    }

    setIsLoading(true);

    try{

        const csrfResponse =
      await fetch(
        "http://localhost:8080/api/csrf",
        {
          credentials: "include"
        }
      );


    if (!csrfResponse.ok) {
      throw new Error(
        "CSRFトークンを取得できませんでした"
      );
    }


    const csrf =
      await csrfResponse.json();


    const response = await fetch(
       "http://localhost:8080/api/payment/create",
       {
        method:"POST",
        credentials:"include",
        headers:{
            "Content-Type":"application/json",
            [csrf.headerName]:csrf.token
        },
        body: JSON.stringify({
            items: cart,
            email:mailaddress,
            address:address,
            name:name,
            phonenumber:phonenumber
        })
       }
    );
    if (!response.ok){
        const errorText = await response.text();

        console.error(
            "Error from Springboot:",
            errorText
                );

        throw new Error("決済の作成に失敗しました");
    }
    const data = await response.json();
    setClientSecret(data.clientSecret);
    console.log("決済情報を習得しました");
}catch(error){
    console.error("エラー：",error)
}finally{
    setIsLoading(false);
}
};


    return(
        <div>
            <h1>購入内容確認</h1>

        <Link to="/cart">
        🛒一覧へ戻る
        </Link>

        

        <div className="form-area">

            <p>Personal information</p>

            <input
                className="fullname"
                type="text"
                value={name}
                placeholder="氏名"
                onChange={(event)=>setName(event.target.value)}
            />

            <input
                className="mailaddress"
                type="email"
                value={mailaddress}
                placeholder="メールアドレス"
                onChange={(event)=>setMailaddress(event.target.value)}
            />

            <input
                className="phonenumber"
                value={phonenumber}
                type="tel"
                autoComplete="tel"
                placeholder="電話番号"
                onChange={(event)=>setPhonenumber(event.target.value)}
            />

            <input
                className="address"
                type="text"
                value={address}
                placeholder="住所"
                onChange={(event)=>setAddress(event.target.value)}

            />


        </div>

                    {cart.map((item)=>{
                const product =products.find(
                    (product)=> product.id === item.id
                );

                if(!product) return null;
                return(



        <div className="cartProduct-card"
                 key={item.id}            
            >
            <img className="product-image" src={product.image}  alt={product.name}/>
            <p>{product.name}</p>
            <p>{product.price}円</p>
            <p>×{item.quantity}</p>
            <p>残り{product.stock}個</p>
        </div>);})}

        <div className="totalcost">
            <p>合計金額：{total}円</p>
           
           {!clientSecret ?(
            <button 
            className="paybutton"
            onClick={createPayment}
            disabled={isLoading}
            >{isLoading ?"処理中...":"支払いへ進む"}</button>
           ) : (<Elements
                    stripe={stripePromise}
                    options={{ clientSecret}}
                ><StripePaymentForm /></Elements>
           )
        }
        </div>



        </div>


    );
}

export default Checkout;