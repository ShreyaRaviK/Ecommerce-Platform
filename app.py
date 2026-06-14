import os, time, hashlib, uuid
from flask import Flask, request, jsonify
from flask_socketio import SocketIO
from dotenv import load_dotenv
from firebase_admin import db
from db import users_ref, products_ref
from fsm import ProductFSM, OrderFSM
from flask_cors import CORS

# ------------------ SETUP ------------------
load_dotenv()
app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "dev")
socketio = SocketIO(app, cors_allowed_origins="*")

def now(): return int(time.time())

# ------------------ HELPERS ------------------
def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

def is_admin(user_id):
    user = users_ref.child(user_id).get()
    return user and user.get("role") == "admin"

# ------------------ AUTH ------------------
@app.route("/api/signup", methods=["POST"])
def signup():
    body = request.json
    email = body.get("email")
    password = body.get("password")
    name = body.get("name")
    role = body.get("role", "customer")

    if not email or not password or not name:
        return jsonify({"error": "missing_fields"}), 400

    all_users = users_ref.get() or {}
    for uid, u in all_users.items():
        if u["email"] == email:
            return jsonify({"error": "email_exists"}), 400

    user_id = str(uuid.uuid4())[:8]
    current_time = now()

    user_data = {
        "id": user_id,
        "name": name,
        "email": email,
        "password": hash_password(password),
        "role": role,
        "createdAt": current_time
    }
    users_ref.child(user_id).set(user_data)

    return jsonify({"ok": True, "user": {k:v for k,v in user_data.items() if k!="password"}})

@app.route("/api/signin", methods=["POST"])
def signin():
    body = request.json
    email = body.get("email")
    password = body.get("password")

    if not email or not password:
        return jsonify({"error": "missing_fields"}), 400

    all_users = users_ref.get() or {}
    for uid, u in all_users.items():
        if u["email"] == email and u["password"] == hash_password(password):
            return jsonify({"ok": True, "user": {k:v for k,v in u.items() if k!="password"}})

    return jsonify({"error": "invalid_credentials"}), 401

# ------------------ PRODUCTS ------------------
@app.route("/api/products", methods=["GET"])
def list_products():
    data = products_ref.get() or {}
    products = [{"id": k, **v} for k, v in data.items()]
    return jsonify(products)


@app.route("/api/products/<pid>", methods=["GET"])
def get_product(pid):
    product = products_ref.child(pid).get()
    if not product:
        return jsonify({"error": "product_not_found"}), 404
    return jsonify({"id": pid, **product})

@app.route("/api/admin/products", methods=["POST"])
def create_product():
    user_id = request.headers.get("X-User-ID")
    if not is_admin(user_id):
        return jsonify({"error": "unauthorized"}), 403

    body = request.json
    name = body.get("name")
    description = body.get("description")
    price = body.get("price")
    stock = body.get("stock")
    image = body.get("image", "https://via.placeholder.com/200?text=No+Image")

    if not all([name, description, price is not None, stock is not None]):
        return jsonify({"error": "missing_fields"}), 400

    try:
        price = float(price)
        stock = int(stock)
    except ValueError:
        return jsonify({"error": "invalid_number_format"}), 400

    product_id = f"p{str(uuid.uuid4())[:8]}"
    current_time = now()
    fsm = ProductFSM(stock)
    fsm.update_stock()

    product_data = {
        "id": product_id,
        "name": name,
        "description": description,
        "price": price,
        "stock": stock,
        "state": fsm.state,
        "image": image,
        "createdAt": current_time,
        "updatedAt": current_time
    }
    products_ref.child(product_id).set(product_data)
    socketio.emit("product_created", product_data)
    return jsonify(product_data), 201

@app.route("/api/admin/products/<pid>", methods=["PUT"])
def update_product_details(pid):
    user_id = request.headers.get("X-User-ID")
    if not is_admin(user_id):
        return jsonify({"error": "unauthorized"}), 403

    product = products_ref.child(pid).get()
    if not product:
        return jsonify({"error": "not_found"}), 404

    body = request.json
    if "name" in body: product["name"] = body["name"]
    if "description" in body: product["description"] = body["description"]
    if "price" in body: product["price"] = float(body["price"])
    if "stock" in body:
        new_stock = int(body["stock"])
        fsm = ProductFSM(new_stock)
        fsm.update_stock()
        product["stock"] = new_stock
        product["state"] = fsm.state

    product["updatedAt"] = now()
    products_ref.child(pid).update(product)
    socketio.emit("product_updated", {"id": pid, **product})
    return jsonify({"id": pid, **product})

@app.route("/api/products/<pid>/update_stock", methods=["POST"])
def update_stock(pid):
    user_id = request.headers.get("X-User-ID")
    if not is_admin(user_id):
        return jsonify({"error": "unauthorized"}), 403

    body = request.json
    product = products_ref.child(pid).get()
    if not product:
        return jsonify({"error":"not_found"}), 404

    stock = int(body.get("stock", 0))
    fsm = ProductFSM(stock)
    fsm.update_stock()

    product.update({
        "stock": stock,
        "state": fsm.state,
        "updatedAt": now()
    })
    products_ref.child(pid).update(product)
    socketio.emit("product_updated", {"id": pid, "state": fsm.state, "stock": stock})
    return jsonify({"id": pid, **product})

@app.route("/api/products/<pid>/restock", methods=["POST"])
def restock(pid):
    user_id = request.headers.get("X-User-ID")
    if not is_admin(user_id):
        return jsonify({"error": "unauthorized"}), 403

    product = products_ref.child(pid).get()
    if not product:
        return jsonify({"error":"not_found"}), 404

    fsm = ProductFSM(product["stock"])
    fsm.restock()
    product["state"] = fsm.state
    product["updatedAt"] = now()

    products_ref.child(pid).update(product)
    socketio.emit("product_updated", {"id": pid, "state": fsm.state})
    return jsonify({"id": pid, **product})

@app.route("/api/products/<pid>/discontinue", methods=["POST"])
def discontinue(pid):
    user_id = request.headers.get("X-User-ID")
    if not is_admin(user_id):
        return jsonify({"error": "unauthorized"}), 403

    product = products_ref.child(pid).get()
    if not product:
        return jsonify({"error":"not_found"}), 404

    fsm = ProductFSM(product["stock"])
    fsm.discontinue()
    product["state"] = fsm.state
    product["updatedAt"] = now()

    products_ref.child(pid).update(product)
    socketio.emit("product_updated", {"id": pid, "state": fsm.state})
    return jsonify({"id": pid, **product})

# ------------------ CART ------------------
@app.route("/api/cart/<user_id>", methods=["GET"])
def get_cart(user_id):
    cart_ref = db.reference(f"carts/{user_id}")
    cart = cart_ref.get() or {}
    detailed_cart_items = {}
    for product_id, item_data in cart.items():
        product_details = products_ref.child(product_id).get()
        if product_details:
            detailed_cart_items[product_id] = {
                **item_data,
                "name": product_details.get("name"),
                "description": product_details.get("description"),
                "price": product_details.get("price"),
                "max_stock": product_details.get("stock")
            }
        else:
            db.reference(f"carts/{user_id}/{product_id}").delete()
            socketio.emit("cart_updated", {"user_id": user_id, "cart": detailed_cart_items})
    return jsonify({"cart": detailed_cart_items})

@app.route("/api/cart/add", methods=["POST"])
def add_to_cart():
    body = request.json
    user_id = body.get("user_id")
    product_id = body.get("product_id")
    qty = int(body.get("qty", 1))

    if not user_id or not product_id:
        return jsonify({"error": "missing_fields"}), 400

    product = products_ref.child(product_id).get()
    if not product:
        return jsonify({"error": "product_not_found"}), 404

    cart_ref = db.reference(f"carts/{user_id}")
    current_cart = cart_ref.get() or {}
    current_cart_qty = current_cart.get(product_id, {}).get("qty", 0)

    available_stock_for_purchase = product["stock"] + current_cart_qty
    if available_stock_for_purchase < qty:
        return jsonify({"error": "not_enough_stock", "available": product["stock"]}), 400

    cart_ref.child(product_id).update({
        "product_id": product_id,
        "qty": qty
    })
    socketio.emit("cart_updated", {"user_id": user_id})
    return jsonify({"ok": True, "cart": current_cart})

# ------------------ ORDERS ------------------
@app.route("/api/orders", methods=["POST"])
def create_order():
    body = request.json
    user_id = body.get("user_id")
    product_id = body["product_id"]
    qty = int(body["qty"])

    if not user_id:
        return jsonify({"error": "user_id_missing"}), 400

    product = products_ref.child(product_id).get()
    if not product:
        return jsonify({"error":"product_not_found"}), 404
    if product["stock"] < qty:
        return jsonify({"error":"not_enough_stock"}), 400

    new_stock = product["stock"] - qty
    fsm = ProductFSM(new_stock)
    fsm.update_stock()
    product.update({"stock": new_stock, "state": fsm.state, "updatedAt": now()})
    products_ref.child(product_id).update(product)
    socketio.emit("product_updated", {"id": product_id, "stock": new_stock, "state": fsm.state})

    db.reference(f"carts/{user_id}/{product_id}").delete()
    socketio.emit("cart_updated", {"user_id": user_id})

    order_fsm = OrderFSM()
    order_id = f"o{int(time.time())}-{str(uuid.uuid4())[:4]}"
    current_time = now()
    delivery_eta = current_time + (1 * 60)

    order_data = {
        "id": order_id,
        "user_id": user_id,
        "product_id": product_id,
        "product_name": product["name"],
        "product_price": product["price"],
        "product_description": product["description"],
        "qty": qty,
        "state": "processing",
        "createdAt": current_time,
        "delivery_eta": delivery_eta
    }
    db.reference("orders").child(order_id).set(order_data)
    socketio.emit("order_created", order_data)
    return jsonify(order_data)

@app.route("/api/orders/<user_id>", methods=["GET"])
def get_user_orders(user_id):
    all_orders = db.reference("orders").get() or {}
    user_orders = [ {"id": oid, **odata} for oid, odata in all_orders.items() if odata.get("user_id") == user_id ]
    user_orders.sort(key=lambda x: x.get("createdAt", 0), reverse=True)
    return jsonify(user_orders)

@app.route("/api/admin/orders", methods=["GET"])
def get_all_orders():
    user_id = request.headers.get("X-User-ID")
    if not is_admin(user_id):
        return jsonify({"error": "unauthorized"}), 403

    all_orders_data = db.reference("orders").get() or {}
    orders_list = [{"id": k, **v} for k, v in all_orders_data.items()]
    orders_list.sort(key=lambda x: x.get("createdAt", 0), reverse=True)
    return jsonify(orders_list)

# ------------------ MAIN ------------------
if __name__ == "__main__":
    socketio.run(app, host="0.0.0.0", port=5000)