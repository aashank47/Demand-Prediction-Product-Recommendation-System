const http  = require("http")
const https = require("https")

let passed = 0
let failed = 0

// ── Helper functions

function request(method, url, body = null) {
    return new Promise((resolve, reject) => {
        const urlObj  = new URL(url)
        const options = {
            hostname: urlObj.hostname,
            port:     urlObj.port,
            path:     urlObj.pathname + urlObj.search,
            method:   method,
            headers:  { "Content-Type": "application/json" }
        }

        const req = http.request(options, res => {
            let data = ""
            res.on("data", chunk => data += chunk)
            res.on("end", () => {
                try {
                    resolve({
                        status: res.statusCode,
                        body:   JSON.parse(data)
                    })
                } catch {
                    resolve({ status: res.statusCode, body: data })
                }
            })
        })

        req.on("error", reject)
        if (body) req.write(JSON.stringify(body))
        req.end()
    })
}

function test(name, condition, detail = "") {
    if (condition) {
        console.log(`  ✓ PASS — ${name}`)
        passed++
    } else {
        console.log(`  ✗ FAIL — ${name} ${detail}`)
        failed++
    }
}

function section(title) {
    console.log(`\n${"=".repeat(55)}`)
    console.log(`  ${title}`)
    console.log("=".repeat(55))
}

async function delay(ms) {
    return new Promise(r => setTimeout(r, ms))
}

// ── Tests 

async function runTests() {
    const PYTHON = "http://localhost:5000"
    const NODE   = "http://localhost:4000"
    let   res, token, sampleCustomer, sampleCode

    // PYTHON FLASK API TESTS
    section("1. Python Flask — Health Check")
    res = await request("GET", `${PYTHON}/`)
    test("GET / — status 200",
         res.status === 200)
    test("GET / — has status field",
         res.body.status === "running")
    test("GET / — has mse field",
         typeof res.body.mse === "number")

    section("2. Python Flask — Model Info")
    res = await request("GET", `${PYTHON}/model/info`)
    test("GET /model/info — status 200",
         res.status === 200)
    test("GET /model/info — has algorithm",
         typeof res.body.algorithm === "string")
    test("GET /model/info — has test_mse",
         typeof res.body.test_mse === "number")
    test("GET /model/info — has test_mae",
         typeof res.body.test_mae === "number")
    test("GET /model/info — has r_squared",
         typeof res.body.r_squared === "number")
    test("GET /model/info — has accuracy",
         typeof res.body.accuracy === "number")
    test("GET /model/info — trained on 8000",
         res.body.trained_on === 8000)
    test("GET /model/info — tested on 2000",
         res.body.tested_on === 2000)
    test("GET /model/info — MSE between 0 and 1",
         res.body.test_mse >= 0 && res.body.test_mse <= 1)

    section("3. Python Flask — Demand Prediction")
    res = await request("POST", `${PYTHON}/predict`,
        { price: 75000 })
    test("POST /predict — status 200",
         res.status === 200)
    test("POST /predict — has predicted_quantity",
         typeof res.body.predicted_quantity === "number")
    test("POST /predict — quantity between 1 and 10",
         res.body.predicted_quantity >= 1 &&
         res.body.predicted_quantity <= 10)
    test("POST /predict — has suggestions array",
         Array.isArray(res.body.suggestions))
    test("POST /predict — at least 2 suggestions",
         res.body.suggestions.length >= 2)
    test("POST /predict — suggestions have title",
         res.body.suggestions.every(s => s.title))
    test("POST /predict — suggestions have message",
         res.body.suggestions.every(s => s.message))

    // Missing price
    res = await request("POST", `${PYTHON}/predict`, {})
    test("POST /predict — missing price returns 400",
         res.status === 400)

    // Batch prediction
    res = await request("POST", `${PYTHON}/predict/batch`,
        { prices: [10000, 50000, 100000, 150000, 200000] })
    test("POST /predict/batch — status 200",
         res.status === 200)
    test("POST /predict/batch — returns 5 predictions",
         res.body.predictions.length === 5)
    test("POST /predict/batch — all quantities 1-10",
         res.body.predictions.every(p =>
             p.predicted_quantity >= 1 &&
             p.predicted_quantity <= 10))

    section("4. Python Flask — Recommendations")

    // Get sample customer and product code first
    res = await request("GET", `${PYTHON}/customers`)
    test("GET /customers — status 200",
         res.status === 200)
    test("GET /customers — has customers array",
         Array.isArray(res.body.customers))
    test("GET /customers — total is 9000+",
         res.body.total > 9000)
    sampleCustomer = res.body.customers[5]

    res = await request("GET", `${PYTHON}/products`)
    test("GET /products — status 200",
         res.status === 200)
    test("GET /products — has products array",
         Array.isArray(res.body.products))
    sampleCode = res.body.products[0]

    // User recommendation
    res = await request("POST", `${PYTHON}/recommend/user`,
        { customer_name: sampleCustomer })
    test("POST /recommend/user — status 200",
         res.status === 200)
    test("POST /recommend/user — has recommendations",
         Array.isArray(res.body.recommendations))
    test("POST /recommend/user — has algorithm",
         typeof res.body.algorithm === "string")

    // Product recommendation
    res = await request("POST", `${PYTHON}/recommend/product`,
        { product_code: sampleCode })
    test("POST /recommend/product — status 200",
         res.status === 200)
    test("POST /recommend/product — has similar_products",
         Array.isArray(res.body.similar_products))
    test("POST /recommend/product — returns 5",
         res.body.similar_products.length === 5)
    test("POST /recommend/product — similarities 0-1",
         res.body.similar_products.every(p =>
             p.similarity >= 0 && p.similarity <= 1))

    // By name — brand only
    res = await request("POST", `${PYTHON}/recommend/by-name`,
        { product_name: "Lenovo" })
    test("POST /recommend/by-name (brand) — status 200",
         res.status === 200)
    test("POST /recommend/by-name (brand) — search_type is brand",
         res.body.search_type === "brand")
    test("POST /recommend/by-name (brand) — has results",
         Array.isArray(res.body.results))

    // By name — model
    res = await request("POST", `${PYTHON}/recommend/by-name`,
        { product_name: "Lenovo IdeaPad" })
    test("POST /recommend/by-name (model) — status 200",
         res.status === 200)
    test("POST /recommend/by-name (model) — search_type is model",
         res.body.search_type === "model")
    test("POST /recommend/by-name (model) — has similar_products",
         Array.isArray(res.body.similar_products))

    // By name — not found
    res = await request("POST", `${PYTHON}/recommend/by-name`,
        { product_name: "Nothing Phone 3" })
    test("POST /recommend/by-name (unknown) — status 200",
         res.status === 200)
    test("POST /recommend/by-name (unknown) — search_type not_found",
         res.body.search_type === "not_found")
    test("POST /recommend/by-name (unknown) — has popular",
         Array.isArray(res.body.popular))

    // Popular
    res = await request("GET", `${PYTHON}/recommend/popular`)
    test("GET /recommend/popular — status 200",
         res.status === 200)
    test("GET /recommend/popular — has popular array",
         Array.isArray(res.body.popular))

    // NODE.JS EXPRESS API TESTS
    section("5. Node.js — Auth Routes")

    // Register new user
    const testEmail = `test_${Date.now()}@test.com`
    res = await request("POST", `${NODE}/auth/register`, {
        name:     "Test User",
        email:    testEmail,
        password: "123456"
    })
    test("POST /auth/register — status 201",
         res.status === 201)
    test("POST /auth/register — has token",
         typeof res.body.token === "string")
    test("POST /auth/register — has user object",
         typeof res.body.user === "object")
    test("POST /auth/register — user has role",
         typeof res.body.user.role === "string")
    token = res.body.token

    // Login
    res = await request("POST", `${NODE}/auth/login`, {
        email:    testEmail,
        password: "123456"
    })
    test("POST /auth/login — status 200",
         res.status === 200)
    test("POST /auth/login — has token",
         typeof res.body.token === "string")
    test("POST /auth/login — message is Login successful",
         res.body.message === "Login successful")
    test("POST /auth/login — user has role",
         res.body.user?.role !== undefined)

    // Wrong password
    res = await request("POST", `${NODE}/auth/login`, {
        email:    testEmail,
        password: "wrongpass"
    })
    test("POST /auth/login — wrong password returns 400",
         res.status === 400)

    // Duplicate email
    res = await request("POST", `${NODE}/auth/register`, {
        name:     "Test User 2",
        email:    testEmail,
        password: "123456"
    })
    test("POST /auth/register — duplicate email returns 400",
         res.status === 400)

    section("6. Node.js — Product Routes")
    res = await request("GET", `${NODE}/products`)
    test("GET /products — status 200",
         res.status === 200)
    test("GET /products — has products array",
         Array.isArray(res.body.products))
    test("GET /products — has total",
         typeof res.body.total === "number")
    test("GET /products — total is 10000",
         res.body.total === 10000)
    test("GET /products — products have brand",
         res.body.products[0]?.brand !== undefined)
    test("GET /products — products have model",
         res.body.products[0]?.model !== undefined)
    test("GET /products — products have price",
         res.body.products[0]?.price !== undefined)

    res = await request("GET", `${NODE}/products/filter/laptops`)
    test("GET /products/filter/laptops — status 200",
         res.status === 200)
    test("GET /products/filter/laptops — all are Laptop",
         res.body.products.every(p => p.product === "Laptop"))

    res = await request("GET", `${NODE}/products/filter/phones`)
    test("GET /products/filter/phones — status 200",
         res.status === 200)
    test("GET /products/filter/phones — all are Mobile Phone",
         res.body.products.every(p => p.product === "Mobile Phone"))

    section("7. Node.js — Customer Routes")
    res = await request("GET", `${NODE}/customers`)
    test("GET /customers — status 200",
         res.status === 200)
    test("GET /customers — has customers array",
         Array.isArray(res.body.customers))
    test("GET /customers — total > 9000",
         res.body.total > 9000)

    section("8. Node.js — ML Routes (via Node)")
    res = await request("POST", `${NODE}/ml/predict`,
        { price: 75000 })
    test("POST /ml/predict — status 200",
         res.status === 200)
    test("POST /ml/predict — has predicted_quantity",
         typeof res.body.predicted_quantity === "number")
    test("POST /ml/predict — has suggestions",
         Array.isArray(res.body.suggestions))

    res = await request("POST", `${NODE}/ml/predict/batch`,
        { prices: [50000, 100000, 150000] })
    test("POST /ml/predict/batch — status 200",
         res.status === 200)
    test("POST /ml/predict/batch — returns 3 predictions",
         res.body.predictions?.length === 3)

    res = await request("POST", `${NODE}/ml/recommend/by-name`,
        { product_name: "Apple" })
    test("POST /ml/recommend/by-name (brand) — status 200",
         res.status === 200)
    test("POST /ml/recommend/by-name (brand) — search_type brand",
         res.body.search_type === "brand")

    res = await request("GET", `${NODE}/ml/model/info`)
    test("GET /ml/model/info — status 200",
         res.status === 200)
    test("GET /ml/model/info — has accuracy",
         typeof res.body.accuracy === "number")

    // SUMMARY
    console.log(`\n${"=".repeat(55)}`)
    console.log("  INTEGRATION TEST SUMMARY")
    console.log("=".repeat(55))
    console.log(`  Total:  ${passed + failed}`)
    console.log(`  Passed: ${passed}`)
    console.log(`  Failed: ${failed}`)
    console.log(`  Result: ${
        failed === 0
            ? "ALL TESTS PASSED ✓"
            : `${failed} TESTS FAILED ✗`
    }`)
    console.log("=".repeat(55) + "\n")
}

runTests().catch(console.error)