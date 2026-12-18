import './App.css'
import { useState } from "react";

import { Link } from "react-router-dom";
import { useCustomer } from "./auth/useCustomer";

function App({cart,setCart, products,favorites,setFavorites}) {

const { customer } = useCustomer();
const [searchText, setSearchText] = useState("")
const [selectedCategory, setSelectedCategory] = useState("すべて")
const [sortType, setSortType ] = useState("標準")
const [selectedProduct, setSelectedProduct ] = useState(null)
const [isSearchOpen, setIsSearchOpen ] = useState(false)
const [showProducts, setShowProducts] = useState(false)


const normalize = (text) =>
  (text ?? "")
    .toLowerCase()
    .trim()
    .replace(/[ァ-ヶ]/g, (c) =>
      String.fromCharCode(c.charCodeAt(0) - 0x60)
    );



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
    const exists=cart.some(
      (item)=> item.id === productId
    );
      if(exists){
        setCart(
          cart.filter(
          (item)=> item.id !==productId
        )
      );
      }else{
        setCart([...cart,{
          id:productId,
          quantity:1
        }])
      }
};


return (
  <div className="app home">

    {/* ===== 上部のバー（検索・絞り込み・カート） ===== */}
    <div className="top-bar">
      <div className="top-search">
        <button
          className="search-toggle"
          aria-label="商品を検索"
          aria-expanded={isSearchOpen}
          onClick={() => setIsSearchOpen(!isSearchOpen)}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <line x1="16.5" y1="16.5" x2="21" y2="21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>

        <input
          className={`search-field ${isSearchOpen ? "open" : ""}`}
          type="text"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder='商品検索'/>
      </div>

      <div className="top-filters">
        <select
          className="filter-select"
          aria-label="カテゴリ"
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
          className="filter-select"
          aria-label="並び替え"
          value={sortType}
          onChange={(event)=> setSortType(event.target.value)}>
          <option value="標準">標準</option>
          <option value="安い順">安い順</option>
          <option value="高い順">高い順</option>
        </select>

        <Link
          to={customer ? "/mypage" : "/login"}
          className="cart-link">
          {customer ? "マイページ" : "ログイン"}
        </Link>

        <Link
          to="/cart"
          className="cart-link">
          カート
          {cart.length > 0 && (
            <span className="cart-count">{cart.length}</span>
          )}
        </Link>
      </div>
    </div>


    {/* ===== タイトル「木花」 ===== */}
    <header className="hero">
      <div className="hero-ornament" aria-hidden="true">
        <span className="hero-line"></span>
        <span className="hero-flower">✿</span>
        <span className="hero-line"></span>
      </div>
      <h1 className="title">木花</h1>
      <p className="title-reading">KONOHA</p>
      <p className="subtitle">美容について紹介するサイトです。</p>
    </header>


    <button
     className="products-toggle"
     aria-expanded={showProducts}
     onClick = {() => setShowProducts(!showProducts)}
    >{showProducts ? "商品を閉じる" : "商品を見る"}</button>


    {/* ===== 商品一覧 ===== */}
    <div className={`products-grid ${showProducts || searchText ? "show" : ""}`}>
         {products
    .filter((product) =>
            [product.name, product.category, ...(product.keywords ?? [])]
        .some((word) => normalize(word).includes(normalize(searchText)))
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

    .map(product => {
      const isInCart = cart.some((item)=>item.id === product.id);
      const isFavorite = favorites.includes(product.id);
      const isDetailOpen = selectedProduct?.id === product.id;

      return (
      <article className="item-card" key ={product.id}>
        <div className ="item-image-wrap">
          <img className="item-image" src={product.image} alt={product.name}/>
          <button
            className={`fav-button ${isFavorite ? "active" : ""}`}
            aria-label={isFavorite ? "お気に入りから外す" : "お気に入りに追加"}
            onClick ={() => toggleFavorites(product.id)}>
            {isFavorite ? "❤" : "♡"}
          </button>
        </div>

        <div className="item-body">
          {product.category && (
            <p className="item-category">{product.category}</p>
          )}
          <h3 className="item-name">{product.name}</h3>
          <p className="item-price">{product.price.toLocaleString()}<span>円</span></p>
          <p className="item-stock">残り{product.stock}個</p>

          <div className="item-actions">
            <button
              className="detail-button"
              aria-expanded={isDetailOpen}
              onClick={() =>setSelectedProduct(isDetailOpen ? null : product)}>
              {isDetailOpen ? "詳細を閉じる" : "詳細を見る"}
            </button>

            <button
              className={`add-cart-button ${isInCart ? "in-cart" : ""}`}
              onClick ={() => toggleCart(product.id)}>
              {isInCart ? "カートから外す" : "カートに入れる"}
            </button>
          </div>

          <div className ={`item-detail ${isDetailOpen ? "show" : ""}`}>
            <p>{product.description}</p>
          </div>
        </div>
      </article>
      );
    })}

  </div>

    <section className="contact-section">
      <h2>お問い合わせ先</h2>

      <p>
        商品やご注文についてのお問い合わせは、
        下記のメールアドレスまでお願いいたします。
      </p>

      <a href="mailto:konohasakuyahhime@gmail.com">
          konohasakuyahhime@gmail.com
      </a>

    </section>

  </div>
);
}
export default App;
