from flask import Flask, request, jsonify
from data_prep import load_and_prepare, normalize, denormalize
from linear_regression import (
    train, predict, mean_squared_error,
    mean_absolute_error, r_squared, train_test_split
)
from recommender import (
    build_user_item_matrix, collaborative_recommend,
    build_product_features, content_based_recommend,
    get_popular_products
)

app = Flask(__name__)

print("Loading data...")
df = load_and_prepare()

print("\nTraining Linear Regression...")
prices   = df["Price"].tolist()
qty_sold = df["Quantity Sold"].tolist()

x_norm, X_MIN, X_MAX = normalize(prices)
y_norm, Y_MIN, Y_MAX = normalize(qty_sold)

x_train, y_train, x_test, y_test = train_test_split(x_norm, y_norm)
M, B = train(x_train, y_train, learning_rate=0.1, epochs=2000)

test_preds = [predict(x, M, B) for x in x_test]
TEST_MSE   = mean_squared_error(y_test, test_preds)
TEST_MAE   = mean_absolute_error(y_test, test_preds)
TEST_R2    = r_squared(y_test, test_preds)
print(f"Model ready. MSE:{TEST_MSE:.4f} MAE:{TEST_MAE:.4f} R²:{TEST_R2:.4f}")

print("\nBuilding recommendation engine...")
matrix, customers, product_keys, c_idx, p_idx = \
    build_user_item_matrix(df)
p_vectors, p_details = build_product_features(df)
print(f"Ready. {len(customers)} customers, "
      f"{len(product_keys)} product types.\n")


def generate_suggestions(qty, price):
    suggestions = []
    if qty >= 8:
        suggestions.append({
            "type": "success", "icon": "📈",
            "title": "High Demand",
            "message": f"Predicted {qty:.1f} units — strong demand. "
                       f"Consider increasing stock by 20-30%."
        })
        suggestions.append({
            "type": "info", "icon": "💡",
            "title": "Pricing Opportunity",
            "message": "High demand allows a 5-10% price increase "
                       "without significantly impacting sales."
        })
    elif qty >= 5:
        suggestions.append({
            "type": "warning", "icon": "📊",
            "title": "Moderate Demand",
            "message": f"Predicted {qty:.1f} units — steady demand. "
                       f"Maintain current stock levels."
        })
        suggestions.append({
            "type": "info", "icon": "🎯",
            "title": "Promotion Opportunity",
            "message": "A 5-8% discount or bundle offer could "
                       "push demand above 8 units."
        })
    else:
        suggestions.append({
            "type": "danger", "icon": "⚠️",
            "title": "Low Demand",
            "message": f"Predicted {qty:.1f} units — low demand. "
                       f"Reduce restock to avoid overstock losses."
        })
        suggestions.append({
            "type": "info", "icon": "💰",
            "title": "Price Adjustment",
            "message": "A price reduction of 10-15% may significantly "
                       "boost demand for this product."
        })
    suggestions.append({
        "type": "info", "icon": "🛒",
        "title": "Stock Recommendation",
        "message": f"Recommended safety stock: "
                   f"{max(2, int(qty))} units based on predicted demand."
    })
    return suggestions


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "status": "running",
        "model":  "Linear Regression (from scratch)",
        "mse":    round(TEST_MSE, 6)
    })


@app.route("/model/info", methods=["GET"])
def model_info():
    mae_real = TEST_MAE * (Y_MAX - Y_MIN)
    accuracy = max(0, round((1 - TEST_MAE) * 100, 2))
    return jsonify({
        "algorithm":     "Linear Regression + Gradient Descent (from scratch)",
        "features":      ["Price"],
        "target":        "Quantity Sold",
        "trained_on":    len(x_train),
        "tested_on":     len(x_test),
        "test_mse":      round(TEST_MSE, 6),
        "test_mae":      round(TEST_MAE, 6),
        "test_mae_real": round(mae_real, 2),
        "r_squared":     round(TEST_R2, 6),
        "accuracy":      accuracy,
        "slope_m":       round(M, 6),
        "intercept_b":   round(B, 6),
        "price_range":   {"min": X_MIN, "max": X_MAX},
        "qty_range":     {"min": Y_MIN, "max": Y_MAX}
    })


@app.route("/predict", methods=["POST"])
def predict_demand():
    data = request.get_json()
    if not data or "price" not in data:
        return jsonify({"error": "Send JSON with 'price' field"}), 400

    price = float(data["price"])
    if price < 0:
        return jsonify({"error": "Price cannot be negative"}), 400

    price_norm = (price - X_MIN) / (X_MAX - X_MIN)
    price_norm = max(0, min(1, price_norm))
    qty_norm   = predict(price_norm, M, B)
    qty_real   = denormalize(qty_norm, Y_MIN, Y_MAX)
    qty_real   = max(1.0, min(10.0, qty_real))

    return jsonify({
        "price":              price,
        "predicted_quantity": round(qty_real, 2),
        "model_mse":          round(TEST_MSE, 6),
        "model_r2":           round(TEST_R2, 6),
        "suggestions":        generate_suggestions(qty_real, price)
    })


@app.route("/predict/batch", methods=["POST"])
def predict_batch():
    data = request.get_json()
    if not data or "prices" not in data:
        return jsonify({"error": "Send JSON with 'prices' list"}), 400

    results = []
    for price in data["prices"]:
        price      = float(price)
        price_norm = (price - X_MIN) / (X_MAX - X_MIN)
        price_norm = max(0, min(1, price_norm))
        qty_norm   = predict(price_norm, M, B)
        qty_real   = denormalize(qty_norm, Y_MIN, Y_MAX)
        qty_real   = max(1.0, min(10.0, qty_real))
        results.append({
            "price":              price,
            "predicted_quantity": round(qty_real, 2)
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
            "tip":   "Use GET /customers to see available names"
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
        return jsonify({
            "error": "Product code not found.",
            "tip":   "Use GET /products to see available codes"
        }), 404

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

    # ── Step 1: Check if input is a brand name only ───────────────────────────
    # Get all unique brands from dataset
    all_brands = df["Brand"].str.lower().unique().tolist()

    # Check if the search exactly matches a brand name
    is_brand_only = search in all_brands

    if is_brand_only:
        # Return all products of that brand sorted by quantity sold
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
            results.append({
                "brand":      row["Brand"],
                "model":      row["Model"],
                "product":    row["Product"],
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

    # ── Step 2: Search for brand + model combination ──────────────────────────
    matched_code = None
    matched_info = None
    best_score   = 0

    for code, details in p_details.items():
        full_name  = details["full_name"].lower()
        model_only = details["model"].lower()

        score = 0
        if search == full_name:
            score = 4      # exact full name match
        elif full_name.startswith(search):
            score = 3      # starts with search
        elif search in full_name:
            score = 2      # search is part of full name
        elif search in model_only:
            score = 1      # search found in model name

        if score > best_score:
            best_score   = score
            matched_code = code
            matched_info = details

    if matched_code:
        # Found a specific product — run cosine similarity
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

    # ── Step 3: Nothing found — return popular products ───────────────────────
    popular = get_popular_products(df, "all", top_n=5)
    return jsonify({
        "searched_for": data["product_name"],
        "search_type":  "not_found",
        "matched":      False,
        "message":      f"No product found for '{data['product_name']}'. "
                        f"Showing top 5 most sold products instead.",
        "popular":      popular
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