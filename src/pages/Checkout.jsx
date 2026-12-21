import "./Checkout.css";
import {Link} from "react-router-dom"
import {useState} from "react"
import { stripePromise } from "../Stripe.js";
import {Elements} from "@stripe/react-stripe-js";
import StripePaymentForm from "./StripePaymentForm";
import { useCustomer } from "../auth/useCustomer";


// Stripe のカード入力欄をサイトの配色に合わせる
const stripeAppearance = {
    theme: "stripe",
    variables: {
        colorPrimary: "#c06f86",
        colorText: "#3a3236",
        colorTextSecondary: "#8a7f84",
        colorDanger: "#c0392b",
        borderRadius: "12px",
        fontFamily: "system-ui, 'Segoe UI', sans-serif"
    }
};


    function Checkout({cart,products}){

const [name,setName] = useState("");
const [mailaddress,setMailaddress] = useState("");
const [address,setAddress] =useState("");
const [phonenumber,setPhonenumber] = useState("");
const [clientSecret,setClientSecret] =useState("");
const [isLoading, setIsLoading] = useState(false);
const [errorMessage, setErrorMessage] = useState("");
const { customer } = useCustomer();
const [prefilled, setPrefilled] = useState(false);

// 会員情報が取れたら、空欄だけに入れる（先に入力された値は上書きしない）
if (customer && !prefilled) {
    setPrefilled(true);
    if (!name) setName(customer.name ?? "");
    if (!mailaddress) setMailaddress(customer.email ?? "");
    if (!address) setAddress(customer.address ?? "");
    if (!phonenumber) setPhonenumber(customer.phoneNumber ?? "");
}



const cartItems = cart
    .map((item) => ({
        item,
        product: products.find((product) => product.id === item.id)
    }))
    .filter(({product}) => product);

const total = cartItems.reduce((sum,{item,product})=>{
        return sum+product.price*item.quantity
    },0);

const totalQuantity = cartItems.reduce((sum,{item}) => sum + item.quantity, 0);

const createPayment = async (event) =>{

    event.preventDefault();

    if(isLoading) return;

    if(!name || !mailaddress || !address || !phonenumber){
        setErrorMessage("すべての項目を入力してください");
        return;
    }

    setIsLoading(true);
    setErrorMessage("");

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
            items: cartItems.map(({item}) =>({
                id:item.id,
                quantity: item.quantity
            })),
            email:mailaddress,
            address:address,
            name:name,
            phonenumber:phonenumber
        })
       }
    );
    if (!response.ok){
        if(response.status === 409){
            const data = await response.json();
            setErrorMessage(data.message);
            return;
        }
        if(response.status === 429){
            setErrorMessage("操作回数が多すぎます。しばらく経ってから再度ご利用ください");
            return;
        }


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
    setErrorMessage("お支払いの準備に失敗しました。時間をおいてもう一度お試しください。");
}finally{
    setIsLoading(false);
}
};


    // カートが空のとき
    if (cartItems.length === 0) {
        return (
            <div className="checkout-page">
                <header className="checkout-header">
                    <h1 className="checkout-title">ご購入手続き</h1>
                </header>
                <div className="checkout-empty">
                    <p>カートに商品が入っていません。</p>
                    <Link to="/" className="checkout-empty-link">商品を見る</Link>
                </div>
            </div>
        );
    }


    return(
        <div className="checkout-page">

            <header className="checkout-header">
                <Link to="/cart" className="checkout-back">
                    ← カートに戻る
                </Link>

                <div className="checkout-ornament" aria-hidden="true">
                    <span className="checkout-ornament-line"></span>
                    <span className="checkout-ornament-flower">✿</span>
                    <span className="checkout-ornament-line"></span>
                </div>
                <h1 className="checkout-title">ご購入手続き</h1>
                <p className="checkout-title-reading">CHECKOUT</p>

                {/* 今どの段階かを表示する */}
                <ol className="checkout-steps">
                    <li className="done">カート</li>
                    <li className={!clientSecret ? "current" : "done"}>お客様情報</li>
                    <li className={clientSecret ? "current" : ""}>お支払い</li>
                </ol>
            </header>


            <div className="checkout-layout">

                <div className="checkout-main">

                    <form className="checkout-section" onSubmit={createPayment}>
                        <h2 className="checkout-section-title">
                            <span className="checkout-section-number">1</span>
                            お客様情報
                        </h2>

                        <div className="checkout-fields">
                            <label className="checkout-field">
                                <span>氏名</span>
                                <input
                                    type="text"
                                    value={name}
                                    placeholder="山田 花子"
                                    autoComplete="name"
                                    required
                                    readOnly={Boolean(clientSecret)}
                                    onChange={(event)=>setName(event.target.value)}
                                />
                            </label>

                            <label className="checkout-field">
                                <span>メールアドレス</span>
                                <input
                                    type="email"
                                    value={mailaddress}
                                    placeholder="example@mail.com"
                                    autoComplete="email"
                                    required
                                    readOnly={Boolean(clientSecret)}
                                    onChange={(event)=>setMailaddress(event.target.value)}
                                />
                            </label>

                            <label className="checkout-field">
                                <span>電話番号</span>
                                <input
                                    type="tel"
                                    value={phonenumber}
                                    placeholder="090-1234-5678"
                                    autoComplete="tel"
                                    required
                                    readOnly={Boolean(clientSecret)}
                                    onChange={(event)=>setPhonenumber(event.target.value)}
                                />
                            </label>

                            <label className="checkout-field checkout-field-wide">
                                <span>お届け先住所</span>
                                <input
                                    type="text"
                                    value={address}
                                    placeholder="東京都〇〇区〇〇 1-2-3"
                                    autoComplete="street-address"
                                    required
                                    readOnly={Boolean(clientSecret)}
                                    onChange={(event)=>setAddress(event.target.value)}
                                />
                            </label>
                        </div>

                        {errorMessage && (
                            <p className="checkout-error" role="alert">{errorMessage}</p>
                        )}

                        {!clientSecret && (
                            <button
                                type="submit"
                                className="checkout-primary-button"
                                disabled={isLoading}
                            >{isLoading ? "処理中..." : "お支払いへ進む"}</button>
                        )}
                    </form>


                    {clientSecret && (
                        <section className="checkout-section checkout-payment">
                            <h2 className="checkout-section-title">
                                <span className="checkout-section-number">2</span>
                                お支払い
                            </h2>

                            <Elements
                                stripe={stripePromise}
                                options={{ clientSecret, appearance: stripeAppearance }}
                            >
                                <StripePaymentForm />
                            </Elements>
                        </section>
                    )}
                </div>


                <aside className="checkout-summary">
                    <h2 className="checkout-summary-title">ご注文内容</h2>

                    <ul className="checkout-items">
                        {cartItems.map(({item, product})=>(
                            <li className="checkout-item" key={item.id}>
                                <div className="checkout-item-image-wrap">
                                    <img className="checkout-item-image" src={product.image} alt={product.name}/>
                                    <span className="checkout-item-quantity">{item.quantity}</span>
                                </div>
                                <div className="checkout-item-info">
                                    <p className="checkout-item-name">{product.name}</p>
                                    <p className="checkout-item-unit">{product.price.toLocaleString()}円 × {item.quantity}</p>
                                </div>
                                <p className="checkout-item-subtotal">
                                    {(product.price * item.quantity).toLocaleString()}円
                                </p>
                            </li>
                        ))}
                    </ul>

                    <div className="checkout-summary-row">
                        <span>商品点数</span>
                        <span>{totalQuantity}点</span>
                    </div>

                    <div className="checkout-summary-row checkout-summary-total">
                        <span>合計<small>（税込）</small></span>
                        <span>{total.toLocaleString()}<small>円</small></span>
                    </div>
                </aside>

            </div>
        </div>
    );
}

export default Checkout;
