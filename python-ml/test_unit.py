import math

# Helper

passed = 0
failed = 0

def test(name, condition):
    global passed, failed
    if condition:
        print(f"  ✓ PASS — {name}")
        passed += 1
    else:
        print(f"  ✗ FAIL — {name}")
        failed += 1

def section(title):
    print(f"\n{'='*55}")
    print(f"  {title}")
    print(f"{'='*55}")


# 1. DATA PREP FUNCTIONS
section("1. Data Preparation Functions")

from data_prep import normalize, denormalize, extract_gb, load_and_prepare

# normalize
values          = [10, 20, 30, 40, 50]
norm, mn, mx    = normalize(values)
test("normalize — min becomes 0.0",     abs(norm[0] - 0.0) < 0.0001)
test("normalize — max becomes 1.0",     abs(norm[-1] - 1.0) < 0.0001)
test("normalize — middle is 0.5",       abs(norm[2] - 0.5) < 0.0001)
test("normalize — returns correct min", mn == 10)
test("normalize — returns correct max", mx == 50)

# normalize with all same values
same, sm, sx = normalize([5, 5, 5])
test("normalize — all same values returns 0.5", same[0] == 0.5)

# denormalize
result = denormalize(0.5, 10, 50)
test("denormalize — 0.5 maps back to 30", abs(result - 30.0) < 0.0001)
result2 = denormalize(0.0, 10, 50)
test("denormalize — 0.0 maps back to min", abs(result2 - 10.0) < 0.0001)
result3 = denormalize(1.0, 10, 50)
test("denormalize — 1.0 maps back to max", abs(result3 - 50.0) < 0.0001)

# extract_gb
test("extract_gb — '8GB' returns 8",       extract_gb("8GB")   == 8)
test("extract_gb — '16GB' returns 16",     extract_gb("16GB")  == 16)
test("extract_gb — '256GB' returns 256",   extract_gb("256GB") == 256)
test("extract_gb — '1TB' returns 1024",    extract_gb("1TB")   == 1024)
test("extract_gb — '2TB' returns 2048",    extract_gb("2TB")   == 2048)
test("extract_gb — NaN returns 0",         extract_gb(None)    == 0)
test("extract_gb — empty returns 0",       extract_gb("")      == 0)

# load_and_prepare
df = load_and_prepare()
test("load_and_prepare — loads 10000 rows",     len(df) == 10000)
test("load_and_prepare — has Product column",   "Product" in df.columns)
test("load_and_prepare — has Brand column",     "Brand"   in df.columns)
test("load_and_prepare — has Model column",     "Model"   in df.columns)
test("load_and_prepare — has Price column",     "Price"   in df.columns)
test("load_and_prepare — has Quantity Sold",    "Quantity Sold" in df.columns)
test("load_and_prepare — has Full_Name column", "Full_Name" in df.columns)
test("load_and_prepare — has Month column",     "Month" in df.columns)
test("load_and_prepare — no null prices",
     df["Price"].isnull().sum() == 0)
test("load_and_prepare — no null quantities",
     df["Quantity Sold"].isnull().sum() == 0)
test("load_and_prepare — price min > 0",
     df["Price"].min() > 0)
test("load_and_prepare — qty between 1 and 10",
     df["Quantity Sold"].min() >= 1 and
     df["Quantity Sold"].max() <= 10)


# 2. LINEAR REGRESSION FUNCTIONS
section("2. Linear Regression Functions")

from linear_regression import (
    predict, train, mean_squared_error,
    mean_absolute_error, r_squared, train_test_split
)

# predict
test("predict — m=2 b=1 x=3 gives 7",
     abs(predict(3, 2, 1) - 7.0) < 0.0001)
test("predict — m=0 b=5 gives 5 (flat line)",
     abs(predict(10, 0, 5) - 5.0) < 0.0001)
test("predict — m=1 b=0 gives x (identity)",
     abs(predict(4.5, 1, 0) - 4.5) < 0.0001)
test("predict — negative slope",
     predict(2, -1, 10) == 8.0)

# mean_squared_error
actual    = [3, 4, 5]
predicted = [3, 4, 5]
test("MSE — perfect prediction gives 0",
     mean_squared_error(actual, predicted) == 0.0)

actual    = [0, 0, 0]
predicted = [1, 1, 1]
test("MSE — off by 1 each gives 1.0",
     abs(mean_squared_error(actual, predicted) - 1.0) < 0.0001)

actual    = [0, 0]
predicted = [2, 4]
test("MSE — [2,4] error gives 10.0",
     abs(mean_squared_error(actual, predicted) - 10.0) < 0.0001)

# mean_absolute_error
actual    = [5, 5, 5]
predicted = [5, 5, 5]
test("MAE — perfect prediction gives 0",
     mean_absolute_error(actual, predicted) == 0.0)

actual    = [0, 0, 0]
predicted = [1, 2, 3]
test("MAE — [1,2,3] error gives 2.0",
     abs(mean_absolute_error(actual, predicted) - 2.0) < 0.0001)

# r_squared
actual    = [1, 2, 3, 4, 5]
predicted = [1, 2, 3, 4, 5]
test("R² — perfect prediction gives 1.0",
     abs(r_squared(actual, predicted) - 1.0) < 0.0001)

mean_val  = sum(actual) / len(actual)
predicted = [mean_val] * len(actual)
test("R² — predicting mean gives 0.0",
     abs(r_squared(actual, predicted) - 0.0) < 0.0001)

# train_test_split
x = list(range(100))
y = list(range(100))
xt, yt, xte, yte = train_test_split(x, y, test_ratio=0.2)
test("train_test_split — 80 training rows",  len(xt)  == 80)
test("train_test_split — 20 test rows",      len(xte) == 20)
test("train_test_split — no overlap",
     set(xt).isdisjoint(set(xte)))

# train — verify model learns (MSE should decrease)
x_simple  = [0.1, 0.3, 0.5, 0.7, 0.9]
y_simple  = [0.2, 0.4, 0.6, 0.8, 1.0]
m, b      = train(x_simple, y_simple,
                  learning_rate=0.1, epochs=2000)
pred_val  = predict(0.5, m, b)
test("train — model converges (pred near 0.6)",
     abs(pred_val - 0.6) < 0.1)
test("train — slope is positive",  m > 0)
test("train — final MSE near zero",
     mean_squared_error(y_simple,
         [predict(x, m, b) for x in x_simple]) < 0.01)


# 3. COSINE SIMILARITY FUNCTIONS
section("3. Cosine Similarity Functions")

from recommender import (
    dot_product, magnitude, cosine_similarity,
    build_user_item_matrix, build_product_features,
    content_based_recommend, get_popular_products
)

# dot_product
test("dot_product — [1,2]·[3,4] = 11",
     dot_product([1, 2], [3, 4]) == 11)
test("dot_product — [0,0]·[1,1] = 0",
     dot_product([0, 0], [1, 1]) == 0)
test("dot_product — [1,0,0]·[0,1,0] = 0",
     dot_product([1, 0, 0], [0, 1, 0]) == 0)
test("dot_product — [2,3]·[2,3] = 13",
     dot_product([2, 3], [2, 3]) == 13)

# magnitude
test("magnitude — [3,4] = 5.0",
     abs(magnitude([3, 4]) - 5.0) < 0.0001)
test("magnitude — [0,0,0] = 0.0",
     magnitude([0, 0, 0]) == 0.0)
test("magnitude — [1,0,0] = 1.0",
     abs(magnitude([1, 0, 0]) - 1.0) < 0.0001)
test("magnitude — [1,1,1,1] = 2.0",
     abs(magnitude([1, 1, 1, 1]) - 2.0) < 0.0001)

# cosine_similarity
test("cosine_similarity — identical vectors = 1.0",
     abs(cosine_similarity([1,2,3], [1,2,3]) - 1.0) < 0.0001)
test("cosine_similarity — orthogonal vectors = 0.0",
     abs(cosine_similarity([1,0], [0,1]) - 0.0) < 0.0001)
test("cosine_similarity — zero vector = 0.0",
     cosine_similarity([0,0,0], [1,2,3]) == 0.0)
test("cosine_similarity — result between 0 and 1",
     0.0 <= cosine_similarity([1,2,3], [4,5,6]) <= 1.0)
test("cosine_similarity — [1,1] and [2,2] = 1.0 (same direction)",
     abs(cosine_similarity([1,1], [2,2]) - 1.0) < 0.0001)


# 4. RECOMMENDER FUNCTIONS
section("4. Recommender Functions")

# build_user_item_matrix
matrix, customers, product_keys, c_idx, p_idx = \
    build_user_item_matrix(df)

test("user_item_matrix — customers list not empty",
     len(customers) > 0)
test("user_item_matrix — product keys not empty",
     len(product_keys) > 0)
test("user_item_matrix — matrix rows = customers",
     len(matrix) == len(customers))
test("user_item_matrix — matrix cols = product keys",
     len(matrix[0]) == len(product_keys))
test("user_item_matrix — customer index has all customers",
     len(c_idx) == len(customers))
test("user_item_matrix — all matrix values non-negative",
     all(v >= 0 for row in matrix for v in row))

# build_product_features
p_vectors, p_details = build_product_features(df)

test("product_features — vectors not empty",
     len(p_vectors) > 0)
test("product_features — details not empty",
     len(p_details) > 0)
test("product_features — same number of vectors and details",
     len(p_vectors) == len(p_details))
test("product_features — each vector has 6 features",
     all(len(v) == 6 for v in p_vectors.values()))
test("product_features — all values normalized 0 to 1",
     all(0.0 <= val <= 1.0
         for vec in p_vectors.values()
         for val in vec))
test("product_features — details have required keys",
     all("brand" in d and "model" in d and
         "price" in d and "ram" in d
         for d in p_details.values()))

# content_based_recommend
first_code = list(p_vectors.keys())[0]
recs       = content_based_recommend(
    first_code, p_vectors, p_details, top_n=5
)
test("content_based — returns list",
     isinstance(recs, list))
test("content_based — returns at most 5",
     len(recs) <= 5)
test("content_based — does not include target product",
     all(r["product_code"] != first_code for r in recs))
test("content_based — similarities between 0 and 1",
     all(0.0 <= r["similarity"] <= 1.0 for r in recs))
test("content_based — sorted descending by similarity",
     all(recs[i]["similarity"] >= recs[i+1]["similarity"]
         for i in range(len(recs)-1)))
test("content_based — invalid code returns empty list",
     content_based_recommend(
         "INVALID000", p_vectors, p_details) == [])

# get_popular_products
popular = get_popular_products(df, "all", top_n=5)
test("popular_products — returns 5 products",
     len(popular) == 5)
test("popular_products — each has brand",
     all("brand" in p for p in popular))
test("popular_products — each has model",
     all("model" in p for p in popular))
test("popular_products — each has total_sold",
     all("total_sold" in p for p in popular))
test("popular_products — sorted by total_sold descending",
     all(popular[i]["total_sold"] >= popular[i+1]["total_sold"]
         for i in range(len(popular)-1)))

popular_l = get_popular_products(df, "laptop", top_n=5)
test("popular_products — laptop filter works",
     all(p["product"] == "Laptop" for p in popular_l))

popular_p = get_popular_products(df, "phone", top_n=5)
test("popular_products — phone filter works",
     all(p["product"] == "Mobile Phone" for p in popular_p))


print(f"\n{'='*55}")
print(f"  TEST SUMMARY")
print(f"{'='*55}")
print(f"  Total:  {passed + failed}")
print(f"  Passed: {passed}")
print(f"  Failed: {failed}")
print(f"  Result: {'ALL TESTS PASSED ✓' if failed == 0 else f'{failed} TESTS FAILED ✗'}")
print(f"{'='*55}\n")