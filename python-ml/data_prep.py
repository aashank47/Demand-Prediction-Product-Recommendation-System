# data_prep.py
import pandas as pd


def load_and_prepare():
    df = pd.read_csv("data/ecommerce.csv")

    # Keep all useful columns including new Model column
    df = df[[
        "Product", "Brand", "Model", "Product Code",
        "Price", "Quantity Sold", "Inward Date",
        "Customer Name", "Region", "RAM", "ROM", "SSD",
        "Core Specification", "Processor Specification"
    ]]

    # Extract month from date
    df["Month"] = pd.to_datetime(df["Inward Date"]).dt.month

    # Extract numeric RAM (8GB → 8)
    df["RAM_GB"] = df["RAM"].apply(extract_gb)

    # Extract numeric ROM (256GB → 256)
    df["ROM_GB"] = df["ROM"].apply(extract_gb)

    # Extract numeric SSD (256GB → 256, NaN → 0)
    df["SSD_GB"] = df["SSD"].apply(lambda x: extract_gb(x) if pd.notna(x) else 0)

    # Binary: 1 = Laptop, 0 = Mobile Phone
    df["Is_Laptop"] = (df["Product"] == "Laptop").astype(int)

    # Clean up missing values
    df = df.dropna(subset=["Price", "Quantity Sold"])
    df["Price"]         = df["Price"].astype(float)
    df["Quantity Sold"] = df["Quantity Sold"].astype(float)

    # Create full product name for search
    df["Full_Name"] = df["Brand"] + " " + df["Model"]

    print(f"Dataset ready: {len(df)} rows")
    print(df[["Product", "Brand", "Model", "Price",
              "Quantity Sold", "RAM_GB"]].head(5))
    return df


def extract_gb(value):
    """Convert storage string to numeric GB. '8GB'→8, '1TB'→1024"""
    if pd.isna(value):
        return 0
    value = str(value).upper().strip()
    if "TB" in value:
        try:
            return int(float(value.replace("TB", "").strip())) * 1024
        except:
            return 0
    if "GB" in value:
        try:
            return int(float(value.replace("GB", "").strip()))
        except:
            return 0
    return 0


def normalize(values):
    min_val = min(values)
    max_val = max(values)
    diff    = max_val - min_val
    if diff == 0:
        return [0.5] * len(values), min_val, max_val
    normalized = [(v - min_val) / diff for v in values]
    return normalized, min_val, max_val


def denormalize(value, min_val, max_val):
    return value * (max_val - min_val) + min_val


if __name__ == "__main__":
    df = load_and_prepare()
    print(f"\nColumns: {df.columns.tolist()}")
    print(f"Shape:   {df.shape}")
    print(f"\nRAM distribution: {df['RAM_GB'].value_counts().head()}")
    print(f"Month range: {df['Month'].min()} - {df['Month'].max()}")