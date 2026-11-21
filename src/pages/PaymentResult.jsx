import {useEffect, useState} from "react";
import {stripePromise} from "../Stripe.js";
import {Link} from "react-router-dom"
import "./PaymentResult.css";


// 状態ごとの見出しと説明
const RESULT_TEXT = {
    loading: {
        title: "決済結果を確認しています",
        reading: "CHECKING",
        description: "このままお待ちください。"
    },
    succeeded: {
        title: "ご注文ありがとうございます",
        reading: "THANK YOU",
        description: "決済が完了しました。ご登録いただいたメールアドレスに注文確認メールをお送りします。"
    },
    processing: {
        title: "決済処理中です",
        reading: "PROCESSING",
        description: "決済の確認に時間がかかっています。完了するとメールでお知らせします。"
    },
    failed: {
        title: "決済が完了していません",
        reading: "NOT COMPLETED",
        description: "お手数ですが、カートからもう一度お手続きください。"
    }
};


function PaymentResult({setCart}){

    const [status, setStatus] = useState("loading");
    const [message, setMessage]=useState("");
    const [amount, setAmount] = useState(null);

    useEffect(()=>{

        const checkPayment  = async()=>{
            const stripe = await stripePromise;
        if(!stripe){
            setStatus("failed");
            setMessage("Stripeの読み込みに失敗しました")
            return;
        }
        const params = new URLSearchParams(window.location.search);

        const clientSecret = params.get(
            "payment_intent_client_secret"
        );

        if(!clientSecret){
            setStatus("failed");
            setMessage("決済情報が見つかりません");
            return;
        }

        const{paymentIntent}=
            await stripe.retrievePaymentIntent(clientSecret);

        if(!paymentIntent){
            setStatus("failed");
            setMessage("決済情報を取得できませんでした");
        return;
        }

        // 日本円は小数がないので amount がそのまま金額
        setAmount(paymentIntent.amount);

        if(paymentIntent.status==="succeeded"){
            setStatus("succeeded");
            setCart([]);
        }else if (paymentIntent.status ==="processing"){
            setStatus("processing");
        }else{
            setStatus("failed");
        }
    };
        checkPayment();
    },[setCart]);


    const text = RESULT_TEXT[status];

    return(
        <div className="result-page">
            <div className={`result-card ${status}`} aria-live="polite">

                <div className="result-icon" aria-hidden="true">
                    {status === "loading" && <span className="result-spinner"></span>}
                    {status === "processing" && <span className="result-spinner"></span>}
                    {status === "succeeded" && (
                        <svg viewBox="0 0 24 24" width="34" height="34">
                            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    )}
                    {status === "failed" && (
                        <svg viewBox="0 0 24 24" width="30" height="30">
                            <path d="M12 7v6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                            <circle cx="12" cy="16.8" r="1.1" fill="currentColor" />
                        </svg>
                    )}
                </div>

                <p className="result-reading">{text.reading}</p>
                <h1 className="result-title">{text.title}</h1>

                <p className="result-description">{text.description}</p>

                {message && (
                    <p className="result-message">{message}</p>
                )}

                {status === "succeeded" && amount !== null && (
                    <div className="result-amount">
                        <span>お支払い金額</span>
                        <strong>{amount.toLocaleString()}<small>円</small></strong>
                    </div>
                )}

                {status !== "loading" && (
                    <div className="result-actions">
                        {status === "failed" && (
                            <Link to="/cart" className="result-button primary">
                                カートに戻る
                            </Link>
                        )}
                        <Link
                            to="/"
                            className={`result-button ${status === "failed" ? "" : "primary"}`}>
                            商品ページへ戻る
                        </Link>
                    </div>
                )}

                {status === "succeeded" && (
                    <p className="result-note">
                        ご注文内容は、ご登録いただいたメールのリンクからご確認いただけます。
                    </p>
                )}
            </div>
        </div>
    );

}

export default PaymentResult;
