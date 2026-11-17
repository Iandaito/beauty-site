import "./Cart.css";
import {Link} from "react-router-dom";
import {useState} from "react"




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
                        quantity: 
                        Math.min(product.stock,
                        Math.max(1, item.quantity + amount)
                        )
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

    
        const total = cart.reduce((sum,item) =>{
            const product = products.find(
                (product) => product.id === item.id
            );
            return sum + product.price*item.quantity;
        },0);
            
        const totalQuantity =cart.reduce((sum,item)=>{
        return sum + item.quantity;
    },0);
    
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

            <h2>小計：{total}円</h2>
            <div>
                <Link
                    to ="/checkout"
                    className="checkoutlink">
                        レジに進む {totalQuantity}個の商品  (税込み)
 
                </Link>
            </div>

            {cart.map((item)=>{
                const product =products.find(
                    (product)=> product.id === item.id
                );
                
                

           return(
            <div className="cartProduct-card"
                 key={item.id}            
            >
                <div className="image-area">
                <img className="product-image" src={product.image}  alt={product.name}/>
                <button className="favorites-button" onClick={()=>toggleFavorites(product.id)}>{favorites.includes(product.id)? "❤":"♡"}</button>
                </div>
                <p>{product.name}</p>
                <p>{product.price}円</p>
                <p>残り{product.stock}個</p>
                
                <button 
                    onClick={()=>setSelectedProduct(selectedProduct?.id === product.id ? null: product)}>
                        詳細を見る
                </button>

                <div className={`product-detail ${selectedProduct?.id === product.id ? "show" : ""}`}>
                    <p>{product.description}</p>
                </div>

                <p>数量：{item.quantity}</p>
                <button className="" 
                onClick={()=>changeQuantity(item.id,1)}
                disabled={item.quantity >= product.stock}>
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