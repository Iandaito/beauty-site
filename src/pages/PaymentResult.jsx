import {useEffect, useState} from "react";
import {stripePromise} from "../Stripe.js";
import {Link} from "react-router-dom"

function PaymentResult({setCart}){

    const [message, setMessage]=useState("決済結果を確認しています...");

    useEffect(()=>{

        const checkPayment  = async()=>{
            const stripe = await stripePromise;
        if(!stripe){
            setMessage("Stripeの読み込みに失敗しました")
            return;
        }
        const params = new URLSearchParams(window.location.search);

        const clientSecret = params.get(
            "payment_intent_client_secret"
        );

        console.log("clientSecret:",clientSecret)
        
        if(!clientSecret){
            setMessage("決済情報が見つかりません");
            return;
        }

        const{paymentIntent}=
            await stripe.retrievePaymentIntent(clientSecret);

            console.log("paymentIntent:",paymentIntent);
            console.log("status:",paymentIntent.status);

        if(!paymentIntent){
            setMessage("決済情報を取得できませんでした");
        return;            
        }

        if(paymentIntent.status==="succeeded"){
            setMessage("決済が完了しました");
            setCart([]);
        }else if (paymentIntent.status ==="processing"){
            setMessage("決済処理中です...")
        }else{
            setMessage("決済が完了していません");
        }
    };
        checkPayment();
    },[setCart]);

    return(
         <div>
            <p>{message}</p>

            <Link
            to="/">商品ページへ戻る
            </Link>

            <p>注文履歴に関しては登録いただいたメールもしくはホームページからご確認いただけます。</p>

         </div>


    );
    
}

export default PaymentResult;