import "./Cart.css";
import {Link} from "react-router-dom";




function Cart({cart,setCart,products}){
    const changeQuantity = (productId, amount)=>{
        setCart(
            cart.map((item) =>
                item.id === productId
                    ?{
                        ...item,
                        quantity: Math.max(1, item.quantity + amount)
                    }
                    :item
        ))
    };

    const deleteCartItem = (productId) => {
    setCart(
        cart.filter((item) => item.id !== productId)
    );
};
    return(
        <div>
            <h1>
                カート一覧
            </h1>
            <div>
                <Link
                    to ="/"
                    className="link">
                        戻る
                </Link>
            </div>

            {cart.map((item)=>{
                const product =products.find(
                    (product)=> product.id === item.id
                );
           return(
            <div className="cart-list"
                 key={item.id}            
            >

                <p>{product.name}</p>
                <p>{product.price}円</p>
                <p>数量{item.quantity}</p>
                <button className="" onClick={()=>changeQuantity(item.id,1)}>
                    +
                </button>
                <button className="" onClick={()=>changeQuantity(item.id,-1)}>
                    -
                </button>
                <button className="" onClick={()=>deleteCartItem(item.id)}>
                    削除
                </button>
            </div>
           );
            })}
        </div>
         


    );
     
}

export default Cart;