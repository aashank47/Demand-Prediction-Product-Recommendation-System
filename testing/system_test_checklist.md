# System Test Checklist
## Demand Prediction & Product Recommendation System

### Pre-conditions
- [ ] Python Flask running on port 5000
- [ ] Node.js running on port 4000
- [ ] MongoDB connected
- [ ] React running on port 3000

---

## ST-01: User Registration
**Steps:**
1. Open localhost:3000
2. Click "Register"
3. Enter name, email, password
4. Click "Create Account"

**Expected:** Dashboard appears, user is logged in
**Pass/Fail:** ___

---

## ST-02: User Login
**Steps:**
1. Open localhost:3000
2. Enter registered email and password
3. Click "Sign In"

**Expected:** Dashboard loads with stats (10000, 9390, 8000, MSE)
**Pass/Fail:** ___

---

## ST-03: Login with wrong password
**Steps:**
1. Enter correct email, wrong password
2. Click "Sign In"

**Expected:** Error message "Invalid email or password"
**Pass/Fail:** ___

---

## ST-04: Demand Prediction — valid price
**Steps:**
1. Click "Demand Predictor"
2. Enter price 75000
3. Click "Predict"

**Expected:** Shows predicted quantity between 1-10, shows 3 suggestion cards
**Pass/Fail:** ___

---

## ST-05: Demand Prediction — high demand suggestions
**Steps:**
1. Enter a price that gives quantity >= 8

**Expected:** Green "High Demand" card appears with stock increase advice
**Pass/Fail:** ___

---

## ST-06: Demand Prediction — low demand suggestions
**Steps:**
1. Enter a price that gives quantity < 5

**Expected:** Red "Low Demand" card appears with price reduction advice
**Pass/Fail:** ___

---

## ST-07: Demand Chart
**Steps:**
1. On Demand Predictor page
2. Click "Load Chart"

**Expected:** Line chart appears showing demand vs price across range
**Pass/Fail:** ___

---

## ST-08: Product Recommender — brand search
**Steps:**
1. Click "Product Recommender"
2. Type "Lenovo"
3. Click "Search"

**Expected:** Shows top Lenovo products sorted by sales
**Pass/Fail:** ___

---

## ST-09: Product Recommender — model search
**Steps:**
1. Type "Lenovo IdeaPad"
2. Click "Search"

**Expected:** Shows matched product banner + 5 similar products with similarity %
**Pass/Fail:** ___

---

## ST-10: Product Recommender — unknown product
**Steps:**
1. Type "Nothing Phone 3"
2. Click "Search"

**Expected:** Shows "Product not found" message + top 5 popular products
**Pass/Fail:** ___

---

## ST-11: Product Recommender — autocomplete
**Steps:**
1. Click in search box
2. Type "Sam"

**Expected:** Dropdown shows Samsung products with price and RAM
**Pass/Fail:** ___

---

## ST-12: User Recommender — valid customer
**Steps:**
1. Click "User Recommender"
2. Type "Larry"
3. Select "Larry Smith" from dropdown
4. Click "Get Recommendations"

**Expected:** Shows 5 product recommendations with scores
**Pass/Fail:** ___

---

## ST-13: User Recommender — autocomplete
**Steps:**
1. Click in customer input
2. Type "Dan"

**Expected:** Dropdown shows customers with "Dan" in name
**Pass/Fail:** ___

---

## ST-14: Model Info page
**Steps:**
1. Click "Model Info"

**Expected:** Shows MSE, MAE, R², Accuracy, slope, intercept with descriptions
**Pass/Fail:** ___

---

## ST-15: Admin Panel — access control
**Steps:**
1. Login as regular user
2. Try to navigate to admin page

**Expected:** Admin tab not visible in navbar
**Pass/Fail:** ___

---

## ST-16: Admin Panel — login as admin
**Steps:**
1. Login with admin credentials
2. Click "Admin Panel"

**Expected:** Admin Panel tab visible, product table loads
**Pass/Fail:** ___

---

## ST-17: Admin Panel — add product
**Steps:**
1. Click "+ Add Product"
2. Fill all fields
3. Click "Add Product"

**Expected:** Success message, product appears in table
**Pass/Fail:** ___

---

## ST-18: Admin Panel — edit product
**Steps:**
1. Click "Edit" on any product
2. Change price
3. Click "Save Changes"

**Expected:** Success message, updated price shown in table
**Pass/Fail:** ___

---

## ST-19: Admin Panel — delete product
**Steps:**
1. Click "Delete" on any product
2. Confirm popup

**Expected:** Success message, product removed from table
**Pass/Fail:** ___

---

## ST-20: Sidebar navigation
**Steps:**
1. Click ☰ button
2. Click any nav link in sidebar

**Expected:** Sidebar opens, page changes, sidebar closes automatically
**Pass/Fail:** ___

---

## ST-21: Logout
**Steps:**
1. Click ☰ to open sidebar
2. Click "Sign Out"

**Expected:** Returns to login page, token removed from localStorage
**Pass/Fail:** ___

---

## Summary
| Test | Pass | Fail |
|------|------|------|
| ST-01 to ST-21 | ___ | ___ |

**Overall Result:** PASS / FAIL
**Tester:** ___________
**Date:** ___________