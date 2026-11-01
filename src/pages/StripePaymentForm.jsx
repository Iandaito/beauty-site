import {useState} from "react";

import {
    PaymentElement,
    useStripe,
    useElements
}from "@stripe/react-stripe-js";

function StripePaymentForm(){

    const stripe = useStripe();
    const elements = useElements();
    const [isSubmitting, setIsSubmitting] = useState(false); 
    const [errorMessage, setErrormessage] = useState();

    console.log("stripe:",stripe)
    console.log("elements:",elements)
    const handleSubmit = async(event)=>{
        event.preventDefault();  

            if(!stripe || !elements){
                return;
            }
            
            setIsSubmitting(true);
            setErrormessage("");

            try{
                const { error }= await stripe.confirmPayment({
                    elements,
                    confirmParams:{
                        return_url:`${window.location.origin}/payment-result`  
                                     }
                });

            if(error){
                setErrormessage(
                    error.message || "決済失敗しました"
                );
                    }
            }catch(error){
                setErrormessage(
                    error.message || "予期しないエラーが発生しました"
                );
            }finally{
                setIsSubmitting(false);
            }
    };

    return(
        <form onSubmit={handleSubmit}>
            <h2>クレジットカード情報</h2>
            
            <PaymentElement/>
                {errorMessage &&(
                    <p role="alert">{errorMessage}</p>
                )}

                <button
                    type="submit"
                    disabled={!stripe || !elements || isSubmitting}
                    >{isSubmitting ? "決済処理..." :"決済確定"}</button>
        </form>
    );
}

export default StripePaymentForm;