from flask import Flask, request, jsonify
from data_prep import load_and_prepare, normalize, denormalize, extract_gb
from linear_regression import (
    train, predict_multiple, mean_squared_error,
    mean_absolute_error, r_squared, train_test_split,
    build_feature_matrix
)
from recommender import (
    build_user_item_matrix, collaborative_recommend,
    build_product_features, content_based_recommend,
    get_popular_products
)

app = Flask(__name__)

print("Loading data...")
df = load_and_prepare()

print("\nTraining Multiple Linear Regression (Price, RAM, Month, Is_Laptop)...")
X, y, SCALERS = build_feature_matrix(df)
X_train, y_train, X_test, y_test = train_test_split(X, y)
WEIGHTS, BIAS = train(X_train, y_train, learning_rate=0.01, epochs=2000)

test_preds = [predict_multiple(X_test[i], WEIGHTS, BIAS)
              for i in range(len(X_test))]
TEST_MSE = mean_squared_error(y_test, test_preds)
TEST_MAE = mean_absolute_error(y_test, test_preds)
TEST_R2  = r_squared(y_test, test_preds)
print(f"Ready — MSE:{TEST_MSE:.4f} MAE:{TEST_MAE:.4f} R²:{TEST_R2:.4f}")

print("\nBuilding recommendation engine...")
matrix, customers, product_keys, c_idx, p_idx = \
    build_user_item_matrix(df)
p_vectors, p_details = build_product_features(df)
print(f"Ready. {len(customers)} customers, "
      f"{len(product_keys)} product types.\n")


def norm_val(v, key):
    mn, mx = SCALERS[key]
    d = mx - mn
    return max(0.0, min(1.0, (v - mn) / d if d != 0 else 0.5))


def generate_suggestions(qty, price, ram, is_laptop):
    product_type = "laptop" if is_laptop else "mobile phone"
    suggestions  = []

    if qty >= 8:
        suggestions.append({
            "type":    "success", "icon": "📈",
            "title":   "High Demand — Take Action Now",
            "message": f"Your {product_type} priced at Rs {price:,.0f} "
                       f"with {ram}GB RAM is predicted to sell {qty:.1f} "
                       f"units per transaction. This indicates strong "
                       f"customer demand. Increase your stock by 20-30% "
                       f"immediately to avoid running out."
        })
        suggestions.append({
            "type":    "info", "icon": "💡",
            "title":   "Pricing Opportunity",
            "message": f"At this demand level you have room to increase "
                       f"the price by 5-10% (to Rs "
                       f"{price * 1.07:,.0f}) without "
                       f"significantly reducing sales. This could boost "
                       f"your profit margin."
        })
    elif qty >= 5:
        suggestions.append({
            "type":    "warning", "icon": "📊",
            "title":   "Moderate Demand — Steady Performance",
            "message": f"Your {product_type} at Rs {price:,.0f} "
                       f"is predicted to sell {qty:.1f} units per "
                       f"transaction. This is healthy but not exceptional. "
                       f"Maintain current stock levels and monitor trends."
        })
        suggestions.append({
            "type":    "info", "icon": "🎯",
            "title":   "Boost Demand with Promotions",
            "message": f"A 5-8% discount (Rs "
                       f"{price * 0.93:,.0f}) or a "
                       f"bundle offer (e.g. free case or earphones) could "
                       f"push demand above 8 units and significantly "
                       f"increase your total revenue."
        })
    else:
        suggestions.append({
            "type":    "danger", "icon": "⚠️",
            "title":   "Low Demand — Immediate Action Required",
            "message": f"Only {qty:.1f} units predicted per transaction "
                       f"for this Rs {price:,.0f} {product_type}. "
                       f"Reduce your next restock order to avoid "
                       f"overstocking and unnecessary holding costs."
        })
        suggestions.append({
            "type":    "info", "icon": "💰",
            "title":   "Consider a Price Reduction",
            "message": f"Dropping the price by 10-15% to around Rs "
                       f"{price * 0.88:,.0f} could "
                       f"substantially boost demand. Customers in this "
                       f"segment are price-sensitive."
        })

    suggestions.append({
        "type":    "info", "icon": "🛒",
        "title":   "Recommended Safety Stock",
        "message": f"Based on the predicted {qty:.1f} units per "
                   f"transaction, keep a minimum safety stock of "
                   f"{max(2, int(qty * 1.2))} units at all times to "
                   f"meet demand without overstocking. Review stock "
                   f"levels every 2 weeks."
    })

    return suggestions


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "status":   "running",
        "model":    "Multiple Linear Regression (4 features, from scratch)",
        "features": ["Price", "RAM", "Month", "Is_Laptop"],
        "mse":      round(TEST_MSE, 6)
    })


@app.route("/model/info", methods=["GET"])
def model_info():
    q_min, q_max = SCALERS["qty"]
    mae_real     = TEST_MAE * (q_max - q_min)
    accuracy     = max(0, round((1 - TEST_MAE) * 100, 2))
    return jsonify({
        "algorithm":     "Multiple Linear Regression + Gradient Descent (from scratch)",
        "features":      ["Price", "RAM (GB)", "Month", "Product Type"],
        "target":        "Quantity Sold",
        "trained_on":    len(X_train),
        "tested_on":     len(X_test),
        "test_mse":      round(TEST_MSE, 6),
        "test_mae":      round(TEST_MAE, 6),
        "test_mae_real": round(mae_real, 2),
        "r_squared":     round(TEST_R2, 6),
        "accuracy":      accuracy,
        "weights": {
            "price":      round(WEIGHTS[0], 6),
            "ram":        round(WEIGHTS[1], 6),
            "month":      round(WEIGHTS[2], 6),
            "is_laptop":  round(WEIGHTS[3], 6)
        },
        "bias":          round(BIAS, 6),
        "price_range":   {"min": SCALERS["price"][0],
                          "max": SCALERS["price"][1]},
        "qty_range":     {"min": SCALERS["qty"][0],
                          "max": SCALERS["qty"][1]}
    })


@app.route("/predict", methods=["POST"])
def predict_demand():
    data = request.get_json()
    if not data or "price" not in data:
        return jsonify({"error": "Send JSON with 'price' field"}), 400

    price     = float(data["price"])
    ram       = float(data.get("ram", 8))
    month     = int(data.get("month", 6))
    is_laptop = int(data.get("is_laptop", 0))

    if price < 0:
        return jsonify({"error": "Price cannot be negative"}), 400

    features = [
        norm_val(price,     "price"),
        norm_val(ram,       "ram"),
        norm_val(month,     "month"),
        float(is_laptop)
    ]

    q_norm = predict_multiple(features, WEIGHTS, BIAS)
    q_min, q_max = SCALERS["qty"]
    q_real = denormalize(q_norm, q_min, q_max)
    q_real = max(1.0, min(10.0, q_real))

    return jsonify({
        "price":              price,
        "ram":                ram,
        "month":              month,
        "is_laptop":          is_laptop,
        "predicted_quantity": round(q_real, 2),
        "model_mse":          round(TEST_MSE, 6),
        "model_r2":           round(TEST_R2, 6),
        "suggestions":        generate_suggestions(q_real, price,
                                                   ram, is_laptop)
    })


@app.route("/predict/batch", methods=["POST"])
def predict_batch():
    data = request.get_json()
    if not data or "prices" not in data:
        return jsonify({"error": "Send JSON with 'prices' list"}), 400

    ram       = float(data.get("ram", 8))
    month     = int(data.get("month", 6))
    is_laptop = int(data.get("is_laptop", 0))

    results = []
    for price in data["prices"]:
        price    = float(price)
        features = [
            norm_val(price, "price"),
            norm_val(ram,   "ram"),
            norm_val(month, "month"),
            float(is_laptop)
        ]
        q_norm = predict_multiple(features, WEIGHTS, BIAS)
        q_min, q_max = SCALERS["qty"]
        q_real = denormalize(q_norm, q_min, q_max)
        q_real = max(1.0, min(10.0, q_real))
        results.append({
            "price":              price,
            "predicted_quantity": round(q_real, 2)
        })

    return jsonify({"predictions": results})


@app.route("/recommend/user", methods=["POST"])
def recommend_for_user():
    data = request.get_json()
    if not data or "customer_name" not in data:
        return jsonify({"error": "Send JSON with 'customer_name'"}), 400
    recs = collaborative_recommend(
        data["customer_name"], df,
        matrix, customers, product_keys, c_idx, p_idx
    )
    if not recs:
        return jsonify({
            "error": "Customer not found or no recommendations.",
            "tip":   "Use GET /customers"
        }), 404
    return jsonify({
        "customer":        data["customer_name"],
        "algorithm":       "Collaborative Filtering (cosine similarity)",
        "recommendations": recs
    })


@app.route("/recommend/product", methods=["POST"])
def recommend_similar_products():
    data = request.get_json()
    if not data or "product_code" not in data:
        return jsonify({"error": "Send JSON with 'product_code'"}), 400
    similar = content_based_recommend(
        data["product_code"], p_vectors, p_details
    )
    if not similar:
        return jsonify({"error": "Product code not found."}), 404
    return jsonify({
        "product_code":     data["product_code"],
        "algorithm":        "Content-Based Filtering (cosine similarity)",
        "similar_products": similar
    })


@app.route("/recommend/by-name", methods=["POST"])
def recommend_by_name():
    data = request.get_json()
    if not data or "product_name" not in data:
        return jsonify({"error": "Send JSON with 'product_name'"}), 400

    search = data["product_name"].lower().strip()
    all_brands    = df["Brand"].str.lower().unique().tolist()
    is_brand_only = search in all_brands

    if is_brand_only:
        actual_brand = df[df["Brand"].str.lower() == search]["Brand"].iloc[0]

        brand_products = (
            df[df["Brand"].str.lower() == search]
            .groupby(["Brand", "Model", "Product", "RAM", "ROM"])
            ["Quantity Sold"].sum()
            .reset_index()
            .sort_values("Quantity Sold", ascending=False)
            .head(5)
        )

        results = []

        for _, row in brand_products.iterrows():
            # Find the price for this specific product
            product_rows = df[
                (df["Brand"] == row["Brand"]) &
                (df["Model"] == row["Model"]) &
                (df["Product"] == row["Product"])
            ]

            price = product_rows["Price"].iloc[0]

            results.append({
                "brand":      row["Brand"],
                "model":      row["Model"],
                "product":    row["Product"],
                "price":      float(price),
                "ram":        row["RAM"],
                "rom":        row["ROM"],
                "total_sold": int(row["Quantity Sold"])
            })

        return jsonify({
            "searched_for": data["product_name"],
            "search_type":  "brand",
            "brand":        actual_brand,
            "message":      f"Top selling {actual_brand} products",
            "results":      results
        })
    matched_code = None
    matched_info = None
    best_score   = 0

    for code, details in p_details.items():
        full_name  = details["full_name"].lower()
        model_only = details["model"].lower()
        score = 0
        if search == full_name:        score = 4
        elif full_name.startswith(search): score = 3
        elif search in full_name:      score = 2
        elif search in model_only:     score = 1
        if score > best_score:
            best_score   = score
            matched_code = code
            matched_info = details

    if matched_code:
        similar = content_based_recommend(
            matched_code, p_vectors, p_details
        )
        return jsonify({
            "searched_for":    data["product_name"],
            "search_type":     "model",
            "matched":         True,
            "matched_product": {
                "product_code": matched_code,
                "brand":        matched_info["brand"],
                "model":        matched_info["model"],
                "product":      matched_info["product"],
                "price":        matched_info["price"],
                "ram":          matched_info["ram"],
                "ssd":          matched_info.get("ssd")
            },
            "algorithm":        "Content-Based Filtering (cosine similarity)",
            "similar_products": similar
        })

    popular = get_popular_products(df, "all", top_n=5)
    return jsonify({
        "searched_for":     data["product_name"],
        "search_type":      "not_found",
        "matched":          False,
        "message":          f"No product found for "
                            f"'{data['product_name']}'. "
                            f"Showing most popular instead.",
        "popular":          popular
    }), 200


@app.route("/recommend/popular", methods=["GET"])
def popular_products():
    product_type = request.args.get("type", "all")
    top_n        = int(request.args.get("top_n", 5))
    popular      = get_popular_products(df, product_type, top_n)
    return jsonify({"type": product_type, "popular": popular})


@app.route("/customers", methods=["GET"])
def list_customers():
    return jsonify({
        "total":     len(customers),
        "customers": customers
    })


@app.route("/products", methods=["GET"])
def list_products():
    codes = list(p_vectors.keys())
    return jsonify({"total": len(codes), "products": codes})


if __name__ == "__main__":
    app.run(debug=True, port=5000)