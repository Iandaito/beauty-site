import "./Cart.css";
import {Link} from "react-router-dom";

function Cart(){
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

        </div>
    )
}

export default Cart;