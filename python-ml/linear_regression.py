# linear_regression.py
# Multiple Linear Regression — 4 features, built from scratch
# Features: Price, RAM (GB), Month, Is_Laptop

from data_prep import load_and_prepare, normalize, denormalize, extract_gb
import math


def mean(values):
    return sum(values) / len(values)


def predict_multiple(features, weights, bias):
    """
    Multiple Linear Regression prediction.
    predicted_qty = w1*price + w2*ram + w3*month + w4*is_laptop + bias
    """
    result = bias
    for i in range(len(features)):
        result += weights[i] * features[i]
    return result


# Keep single predict for backward compat
def predict(x, m, b):
    return m * x + b


def train(X, y, learning_rate=0.01, epochs=2000):
    """
    Gradient Descent for Multiple Linear Regression.
    X = list of feature vectors e.g. [[p1,r1,m1,l1], ...]
    y = list of target values
    """
    n          = len(X)
    n_features = len(X[0])
    weights    = [0.0] * n_features
    bias       = 0.0

    for epoch in range(epochs):
        predictions = [predict_multiple(X[i], weights, bias)
                       for i in range(n)]
        errors      = [predictions[i] - y[i] for i in range(n)]

        grad_w = []
        for j in range(n_features):
            grad = mean([errors[i] * X[i][j] for i in range(n)])
            grad_w.append(grad)
        grad_b = mean(errors)

        for j in range(n_features):
            weights[j] = weights[j] - learning_rate * grad_w[j]
        bias = bias - learning_rate * grad_b

        if epoch % 200 == 0:
            mse = mean_squared_error(y, predictions)
            print(f"  Epoch {epoch:4d} | MSE: {mse:.6f}")

    return weights, bias


def mean_squared_error(actual, predicted):
    n = len(actual)
    return sum((actual[i] - predicted[i]) ** 2
               for i in range(n)) / n


def mean_absolute_error(actual, predicted):
    n = len(actual)
    return sum(abs(actual[i] - predicted[i])
               for i in range(n)) / n


def r_squared(actual, predicted):
    mean_actual = mean(actual)
    ss_total    = sum((a - mean_actual) ** 2 for a in actual)
    ss_residual = sum((actual[i] - predicted[i]) ** 2
                      for i in range(len(actual)))
    if ss_total == 0:
        return 1.0
    return 1 - (ss_residual / ss_total)


def train_test_split(X, y, test_ratio=0.2):
    split   = int(len(X) * (1 - test_ratio))
    return X[:split], y[:split], X[split:], y[split:]


def build_feature_matrix(df, scalers=None):
    """
    Builds normalized feature matrix from dataframe.
    Returns X, y, and scalers dict for later denormalization.
    """
    prices    = df["Price"].tolist()
    rams      = [extract_gb(r) for r in df["RAM"].tolist()]
    months    = df["Month"].tolist()
    is_laptop = [1 if p == "Laptop" else 0
                 for p in df["Product"].tolist()]
    qty       = df["Quantity Sold"].tolist()

    if scalers is None:
        p_norm, p_min, p_max = normalize(prices)
        r_norm, r_min, r_max = normalize(rams)
        m_norm, m_min, m_max = normalize(months)
        q_norm, q_min, q_max = normalize(qty)
        scalers = {
            "price": (p_min, p_max),
            "ram":   (r_min, r_max),
            "month": (m_min, m_max),
            "qty":   (q_min, q_max)
        }
    else:
        def norm(v, mn, mx):
            d = mx - mn
            return (v - mn) / d if d != 0 else 0.5
        p_norm = [norm(v, *scalers["price"]) for v in prices]
        r_norm = [norm(v, *scalers["ram"])   for v in rams]
        m_norm = [norm(v, *scalers["month"]) for v in months]
        q_norm = [norm(v, *scalers["qty"])   for v in qty]

    X = [[p_norm[i], r_norm[i], m_norm[i], is_laptop[i]]
         for i in range(len(prices))]

    return X, q_norm, scalers


if __name__ == "__main__":
    df = load_and_prepare()
    print("\nBuilding feature matrix (Price, RAM, Month, Is_Laptop)...")
    X, y, scalers = build_feature_matrix(df)
    X_train, y_train, X_test, y_test = train_test_split(X, y)
    print(f"Training on {len(X_train)}, testing on {len(X_test)}\n")

    weights, bias = train(X_train, y_train,
                          learning_rate=0.01, epochs=2000)

    test_preds = [predict_multiple(X_test[i], weights, bias)
                  for i in range(len(X_test))]

    mse = mean_squared_error(y_test, test_preds)
    mae = mean_absolute_error(y_test, test_preds)
    r2  = r_squared(y_test, test_preds)

    print(f"\nTest MSE: {mse:.6f}")
    print(f"Test MAE: {mae:.6f}")
    print(f"R² Score: {r2:.6f}")
    print(f"Weights:  {[round(w, 4) for w in weights]}")
    print(f"Bias:     {round(bias, 4)}")

    q_min, q_max = scalers["qty"]
    print("\n--- Sample Predictions ---")
    test_cases = [
        (50000,  8,  6, 0, "Mid-price Phone 8GB"),
        (150000, 16, 12, 1, "High-price Laptop 16GB"),
        (20000,  4,  3, 0, "Budget Phone 4GB"),
        (100000, 12, 9, 1, "Mid Laptop 12GB"),
    ]
    for price, ram, month, isl, desc in test_cases:
        def n(v, key):
            mn, mx = scalers[key]
            d = mx - mn
            return (v - mn) / d if d != 0 else 0.5
        q_n = predict_multiple(
            [n(price,"price"), n(ram,"ram"),
             n(month,"month"), isl],
            weights, bias
        )
        q = denormalize(q_n, q_min, q_max)
        q = max(1.0, min(10.0, q))
        print(f"  {desc:35} → {q:.1f} units")