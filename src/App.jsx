import './App.css'
import { useState } from "react";
import lotionImage from "./assets/lotion.jpg";
import serumImage from "./assets/serum.jpg";
import latexImage from "./assets/latex.jpg";
import { Link } from "react-router-dom";

function App() {

const [searchText, setSearchText] = useState("")
const [selectedCategory, setSelectedCategory] = useState("すべて")
const [favorites, setFavorites] = useState([])
const [sortType, setSortType ] = useState("標準")
const [selectedProduct, setSelectedProduct ] = useState(null)
const [isSearchOpen, setIsSearchOpen ] = useState(false)
const [showProducts, setShowProducts] = useState(false)
const [cart,setCart] = useState([])



const products = [
  { id: 1, name: "化粧水", price: 1500, category: "化粧水", description: "普通の化粧水よりも肌のコンディションを整えることを重視した化粧水",
    image: lotionImage
  },
  { id: 2, name: "美容液", price: 3000, category: "美容液", description: "普通の化粧水よりも肌のコンディションを整えることを重視した化粧水",
    image: serumImage
  },
  { id: 3, name: "乳液", price: 2000, category: "乳液",description: "普通の化粧水よりも肌のコンディションを整えることを重視した化粧水",
    image: latexImage
  },
]

const toggleFavorites = (productId)=>{
  if(favorites.includes(productId)){
   setFavorites(
    favorites.filter(id =>id !== productId)
    
   )
  }else{
    setFavorites([...favorites, productId])
  }

}

const toggleCart =(productId)=>{
  if(cart.includes(productId)){
    setCart(
      cart.filter(id => id !== productId)
    )
  }else{
    setCart([...cart,productId])
  }
}

const changeQuantity = (productId,amount)=>{

    setCart(
      cart.map((item)=>
        item.id === productId
        ?{...item,
          quantity: Math.max(1,item.quantity +amount
         }
        : item
    )
    );
  };



return (
  <div className="app">
    <header className="hero">
      <h1 className="title">木花</h1>
      <p className="subtitle">美容について紹介するサイトです。</p>
    </header>


    <button
     className="products-button"
     onClick = {() => setShowProducts(!showProducts)} 
    >商品を見る</button>  



      <div className="search-area">
        <button 
        className="search-button"
        onClick={() => setIsSearchOpen(!isSearchOpen)}>
      🔍
      </button>
  

      <input 
      className={`search-input ${isSearchOpen ? "open" : ""}`}
      type="text"
      value={searchText}
      onChange={(event) => setSearchText(event.target.value)}
      placeholder='商品検索'/>


    <select
      className="selected-box"
      value={selectedCategory}
      onChange={(event) => setSelectedCategory(event.target.value)}
      >
    <option value ="すべて">すべて</option>
    <option value ="化粧水">化粧水</option>
    <option value ="美容液">美容液</option>
    <option value ="乳液">乳液</option>
    <option value ="お気に入り">お気に入り</option>
    
    </select>

    <select
      className="selected-box"
      value={sortType}
      onChange={(event)=> setSortType(event.target.value)}>
      <option value="標準">標準</option>
      <option value="安い順">安い順</option>
      <option value="高い順">高い順</option>

    </select>
    <Link 
      to="/cart"
      className="selected-box">
      🛒一覧
    
    </Link>
  </div>

   

  
      <div className={`product-list ${showProducts ? "show" : ""}`}>
         {products
    .filter((product) =>
      product.name.includes(searchText)
      &&
      (
        selectedCategory ==="すべて"
        ||
        (
          selectedCategory ==="お気に入り"
          &&
          favorites.includes(product.id)
        )

        ||
        product.category === selectedCategory
      ))

    .sort((a,b) =>{
      if (sortType === "安い順"){
        return a.price - b.price
      }
      
      if (sortType === "高い順"){
      return b.price - a.price
     }

      return 0
     
    })

    .map(product => (
     
      <div className="product-card" key ={product.id}>
       <div className ="image-area">
        <img className="product-image" src={product.image} alt={product.name}/>
        <button className="favorites-button" onClick ={() => toggleFavorites(product.id)}>{favorites.includes(product.id)? "❤":"♡"}</button>
        <button className="cart-button" onClick ={() => toggleCart(product.id)}
          >
          {cart.includes(product.id)? "🛒から外す":"🛒に入れる"}
          </button>
        </div>

        <p>{product.name}</p>
        <p>{product.price}円</p><button className=""{()=>changeQuantity(item.id,1)}>+</button>


        <button 
        onClick={() =>setSelectedProduct(selectedProduct?.id ===product.id ? null : product)}>詳細を見る</button>
       
        
          <div className ={`product-detail ${selectedProduct?.id === product.id ? "show" : ""}`}>

            <p>{product.description}</p>
          </div>
  
        
       
      </div>

    ))}


  </div>
     
  </div>
);
}
export default App;