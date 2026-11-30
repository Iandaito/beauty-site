import "./Cart.css";
import {Link} from "react-router-dom";
import {useState} from "react"

const MAX_QUANTITY = 10;



function Cart({cart,setCart,products,favorites,setFavorites}){


const [selectedProduct, setSelectedProduct] = useState(null)




    const changeQuantity = (productId, amount)=>{

        const product = products.find(
            (product)=> product.id === productId);

        if(!product){
            return;
        }

        setCart(
            cart.map((item) =>
                item.id === productId
                    ?{
                        ...item,
                        quantity:Math.max(1,
                        Math.min(product.stock,
                        MAX_QUANTITY,item.quantity + amount
                        ))
                    
                    }
                    :item
        ));
    };

    const deleteCartItem = (productId) => {
    setCart(
        cart.filter((item) => item.id !== productId)
    );
};


const toggleFavorites = (productId)=>{
  if(favorites.includes(productId)){
   setFavorites(
    favorites.filter(id =>id !== productId)

   )
  }else{
    setFavorites([...favorites, productId])
  }

};


    // 商品情報がまだ読み込まれていないカートの中身は表示・計算から外す
    const cartItems = cart
        .map((item) => ({
            item,
            product: products.find((product) => product.id === item.id)
        }))
        .filter(({product}) => product);

        const total = cartItems.reduce((sum,{item,product}) =>{
            return sum + product.price*item.quantity;
        },0);

        const totalQuantity =cartItems.reduce((sum,{item})=>{
        return sum + item.quantity;
    },0);

    return(
        <div className="cart-page">

            <header className="cart-header">
                <Link
                    to ="/"
                    className="cart-back">
                        ← 買い物を続ける
                </Link>

                <div className="cart-ornament" aria-hidden="true">
                    <span className="cart-ornament-line"></span>
                    <span className="cart-ornament-flower">✿</span>
                    <span className="cart-ornament-line"></span>
                </div>
                <h1 className="cart-title">カート</h1>
                <p className="cart-title-reading">SHOPPING BAG</p>
            </header>


            {cartItems.length === 0 ? (

                <div className="cart-empty">
                    <p>カートに商品が入っていません。</p>
                    <Link to="/" className="cart-empty-link">
                        商品を見る
                    </Link>
                </div>

            ) : (

            <div className="cart-layout">

                <ul className="cart-list">
                {cartItems.map(({item, product})=>{

                    const isFavorite = favorites.includes(product.id);
                    const isDetailOpen = selectedProduct?.id === product.id;

               return(
                <li className="cart-item"
                     key={item.id}
                >
                    <div className="cart-item-image-wrap">
                        <img className="cart-item-image" src={product.image}  alt={product.name}/>
                        <button
                            className={`cart-fav-button ${isFavorite ? "active" : ""}`}
                            aria-label={isFavorite ? "お気に入りから外す" : "お気に入りに追加"}
                            onClick={()=>toggleFavorites(product.id)}>
                            {isFavorite ? "❤" : "♡"}
                        </button>
                    </div>

                    <div className="cart-item-body">
                        <div className="cart-item-head">
                            <div>
                                {product.category && (
                                    <p className="cart-item-category">{product.category}</p>
                                )}
                                <h2 className="cart-item-name">{product.name}</h2>
                                <p className="cart-item-price">{product.price.toLocaleString()}<span>円</span></p>
                            </div>

                            <button
                                className="cart-remove-button"
                                onClick={()=>deleteCartItem(item.id)}>
                                削除
                            </button>
                        </div>

                        <div className="cart-item-controls">
                            <div className="quantity-stepper" role="group" aria-label="数量">
                                <button
                                    aria-label="1つ減らす"
                                    onClick={()=>changeQuantity(item.id,-1)}
                                    disabled={item.quantity <= 1}>
                                    −
                                </button>
                                <span className="quantity-value">{item.quantity}</span>
                                <button
                                    aria-label="1つ増やす"
                                    onClick={()=>changeQuantity(item.id,1)}
                                    disabled={item.quantity >= Math.min(product.stock,MAX_QUANTITY)}>
                                    +
                                </button>
                            </div>

                            <p className={`cart-item-stock ${product.stock <= 3 ? "low" : ""}`}>
                                残り{product.stock}個
                            </p>

                            <p className="cart-item-subtotal">
                                {(product.price * item.quantity).toLocaleString()}<span>円</span>
                            </p>
                        </div>

                        <button
                            className="cart-detail-button"
                            aria-expanded={isDetailOpen}
                            onClick={()=>setSelectedProduct(isDetailOpen ? null: product)}>
                                {isDetailOpen ? "詳細を閉じる" : "詳細を見る"}
                        </button>

                        <div className={`cart-item-detail ${isDetailOpen ? "show" : ""}`}>
                            <p>{product.description}</p>
                        </div>
                    </div>
                </li>
               );
                })}
                </ul>


                <aside className="cart-summary">
                    <h2 className="cart-summary-title">ご注文内容</h2>

                    <div className="cart-summary-row">
                        <span>商品点数</span>
                        <span>{totalQuantity}点</span>
                    </div>

                    <div className="cart-summary-row cart-summary-total">
                        <span>小計<small>（税込）</small></span>
                        <span>{total.toLocaleString()}<small>円</small></span>
                    </div>

                    <Link
                        to ="/checkout"
                        className="checkout-button">
                            レジに進む
                    </Link>
                </aside>

            </div>
            )}
        </div>
    );
}

export default Cart;
