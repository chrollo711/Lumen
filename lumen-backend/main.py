from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, Any, List
import pandas as pd
import numpy as np
import io
import os
from datetime import datetime
from collections import defaultdict

app = FastAPI(title="CSV Upload API", description="API for uploading and analyzing CSV files")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Category mapping function
def categorize(description: str) -> str:
    """
    Categorize transaction based on description
    """
    if not isinstance(description, str):
        return "Other"
    
    desc_lower = description.lower()
    
    categories = {
        "Food & Dining": ["restaurant", "cafe", "starbucks", "mcdonald", "pizza", "food", "dining", "grubhub", "doordash", "uber eats", "chipotle", "kfc", "burger"],
        "Groceries": ["grocery", "walmart", "target", "whole foods", "kroger", "aldi", "trader joe", "safeway", "costco", "sam's club", "supermarket"],
        "Transportation": ["uber", "lyft", "taxi", "gas", "fuel", "shell", "exxon", "chevron", "parking", "toll", "public transit", "metro", "bus", "train"],
        "Shopping": ["amazon", "ebay", "etsy", "alibaba", "shop", "clothing", "zara", "nike", "adidas", "target", "walmart", "best buy", "macys"],
        "Entertainment": ["netflix", "hulu", "disney+", "spotify", "apple music", "youtube", "cinema", "movie", "theatre", "concert", "game", "xbox", "playstation", "steam"],
        "Bills & Utilities": ["electric", "water", "gas bill", "internet", "phone bill", "utility", "rent", "mortgage", "insurance"], 
        "Healthcare": ["pharmacy", "doctor", "hospital", "clinic", "dental", "vision", "cvs", "walgreens", "medication", "health"],
        "Travel": ["flight", "hotel", "airbnb", "booking", "expedia", "airline", "delta", "united", "american airlines", "marriott", "hilton"],
        "Income": ["salary", "payroll", "deposit", "transfer", "refund", "reimbursement", "bonus", "dividend"],
        "Subscriptions": ["subscription", "monthly", "annual fee", "membership", "premium", "slack", "zoom", "microsoft", "adobe"]
    }
    
    for category, keywords in categories.items():
        if any(keyword in desc_lower for keyword in keywords):
            return category
    
    return "Other"

# Function to perform comprehensive analysis
def analyze_transactions(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Perform comprehensive analysis on transaction data
    """
    try:
        # Ensure required columns exist
        required_columns = ['Description', 'Amount', 'Date']
        for col in required_columns:
            if col not in df.columns:
                raise HTTPException(status_code=400, detail=f"Missing required column: {col}")
        
        # Convert Date column to datetime if it's not already
        try:
            df['Date'] = pd.to_datetime(
                df['Date'],
                errors='coerce',
                dayfirst=True
            )

            df = df.dropna(subset=['Date'])
            print(df['Date'].head())
            dates_valid = True
        except Exception as e:
            print(f"Date conversion failed: {e}")
            dates_valid = False
        
        # Add Weekday column BEFORE creating expenses_df and income_df
        if dates_valid:
            df['Weekday'] = df['Date'].dt.day_name()
        
        # Add Category column
        df['Category'] = df['Description'].apply(categorize)
        
        # Separate income and expenses (now Weekday column is already in df)
        df['Type'] = df['Amount'].apply(lambda x: 'Income' if x > 0 else 'Expense' if x < 0 else 'Neutral')
        expenses_df = df[df['Amount'] < 0].copy()  # Now this has Weekday column
        income_df = df[df['Amount'] > 0].copy()    # Now this has Weekday column
        
        # Calculate totals
        total_income = float(income_df['Amount'].sum()) if not income_df.empty else 0
        total_expenses = float(abs(expenses_df['Amount'].sum())) if not expenses_df.empty else 0
        net_cashflow = total_income - total_expenses
        
        # Category analysis
        category_analysis = {}
        for category in df['Category'].unique():
            cat_expenses = expenses_df[expenses_df['Category'] == category]
            cat_income = income_df[income_df['Category'] == category]
            
            category_analysis[category] = {
                "total_expenses": float(abs(cat_expenses['Amount'].sum())) if not cat_expenses.empty else 0,
                "total_income": float(cat_income['Amount'].sum()) if not cat_income.empty else 0,
                "transaction_count": int(len(df[df['Category'] == category])),
                "expense_count": int(len(cat_expenses)),
                "income_count": int(len(cat_income)),
                "average_transaction": float(abs(df[df['Category'] == category]['Amount'].mean())) if not df[df['Category'] == category].empty else 0
            }
        
        # Monthly analysis
        monthly_analysis = {}
        weekday_spending = {}
        
        if dates_valid:
            try:
                df['Month'] = df['Date'].dt.to_period('M')
                
                for month in df['Month'].unique():
                    month_data = df[df['Month'] == month]
                    month_expenses = month_data[month_data['Amount'] < 0]
                    month_income = month_data[month_data['Amount'] > 0]
                    
                    monthly_analysis[str(month)] = {
                        "total_expenses": float(abs(month_expenses['Amount'].sum())) if not month_expenses.empty else 0,
                        "total_income": float(month_income['Amount'].sum()) if not month_income.empty else 0,
                        "net": float(month_income['Amount'].sum() - abs(month_expenses['Amount'].sum())) if not month_expenses.empty or not month_income.empty else 0,
                        "transaction_count": int(len(month_data)),
                        "top_category": str(month_expenses.groupby('Category')['Amount'].sum().abs().idxmax()) if not month_expenses.empty else "None",
                        "top_expense": float(abs(month_expenses['Amount'].min())) if not month_expenses.empty else 0
                    }
                
                # Weekday spending analysis - now expenses_df has Weekday column
                for weekday in ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']:
                    weekday_data = expenses_df[expenses_df['Weekday'] == weekday]
                    weekday_spending[weekday] = float(abs(weekday_data['Amount'].sum())) if not weekday_data.empty else 0
                    
            except Exception as e:
                print(f"Error in monthly/weekday analysis: {e}")
                import traceback
                traceback.print_exc()
        
        # Top expenses
        top_expenses = []
        if not expenses_df.empty:
            top_expenses_df = expenses_df.nsmallest(10, 'Amount')[['Date', 'Description', 'Amount', 'Category']]
            for _, row in top_expenses_df.iterrows():
                top_expenses.append({
                    "Date": str(row['Date']),
                    "Description": str(row['Description']),
                    "Amount": float(abs(row['Amount'])),
                    "Category": str(row['Category'])
                })
        
        # Top income sources
        top_income = []
        if not income_df.empty:
            top_income_df = income_df.nlargest(10, 'Amount')[['Date', 'Description', 'Amount', 'Category']]
            for _, row in top_income_df.iterrows():
                top_income.append({
                    "Date": str(row['Date']),
                    "Description": str(row['Description']),
                    "Amount": float(row['Amount']),
                    "Category": str(row['Category'])
                })
        
        # Daily average spending
        if dates_valid and len(df) > 1:
            date_range = (df['Date'].max() - df['Date'].min()).days
            daily_average = total_expenses / max(date_range, 1)
        else:
            daily_average = total_expenses / 30
        
        # Summary statistics
        summary = {
            "total_income": total_income,
            "total_expenses": total_expenses,
            "net_cashflow": net_cashflow,
            "total_transactions": int(len(df)),
            "income_transactions": int(len(income_df)),
            "expense_transactions": int(len(expenses_df)),
            "average_income": float(income_df['Amount'].mean()) if not income_df.empty else 0,
            "average_expense": float(abs(expenses_df['Amount'].mean())) if not expenses_df.empty else 0,
            "largest_income": float(income_df['Amount'].max()) if not income_df.empty else 0,
            "largest_expense": float(abs(expenses_df['Amount'].min())) if not expenses_df.empty else 0,
            "unique_categories": int(len(category_analysis)),
            "daily_average_spending": float(daily_average)
        }
        
        # Insights
        insights = []
        if net_cashflow > 0:
            insights.append(f"✅ Positive cashflow of ₹{net_cashflow:,.2f} - You're saving money!")
        else:
            insights.append(f"⚠️ Negative cashflow of ₹{net_cashflow:,.2f} - Review your expenses")
        
        if expenses_df.empty:
            insights.append("No expense transactions found in the data")
        else:
            top_category = expenses_df.groupby('Category')['Amount'].sum().abs().idxmax()
            top_category_amount = float(abs(expenses_df[expenses_df['Category'] == top_category]['Amount'].sum()))
            insights.append(f"💰 Highest spending category: {top_category} (₹{top_category_amount:,.2f})")
            
            if total_income > 0:
                savings_rate = (net_cashflow / total_income) * 100
                insights.append(f"📈 Savings rate: {savings_rate:.1f}%")
                if savings_rate < 20:
                    insights.append("💡 Tip: Aim to save at least 20% of your income")
        
        if monthly_analysis:
            monthly_expenses_list = [data['total_expenses'] for data in monthly_analysis.values()]
            avg_monthly = sum(monthly_expenses_list) / len(monthly_expenses_list)
            insights.append(f"📊 Average monthly spending: ₹{avg_monthly:,.2f}")

        # Convert Date to string for JSON serialization
        df['Date_str'] = df['Date'].astype(str)
        
        result = {
            "summary": summary,
            "category_analysis": category_analysis,
            "monthly_analysis": monthly_analysis if monthly_analysis else {"message": "No date information available for monthly analysis"},
            "top_expenses": top_expenses,
            "top_income_sources": top_income,
            "weekday_spending": weekday_spending if weekday_spending else {"message": "No date information available for weekday analysis"},
            "insights": insights,
            "data_preview": df.head(10)[['Date_str', 'Description', 'Amount', 'Category', 'Type']].rename(columns={'Date_str': 'Date'}).to_dict('records')
        }
        
        return result
        
    except Exception as e:
        print(f"Unexpected error in analyze_transactions: {str(e)}")
        import traceback
        traceback.print_exc()
        raise

@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):

    try:
        contents = await file.read()

        df = pd.read_csv(io.BytesIO(contents))

        # CLEAN DATA
        df['Amount'] = pd.to_numeric(df['Amount'], errors='coerce')
        df = df.dropna(subset=['Amount'])

        if df.empty:
            raise HTTPException(status_code=400, detail="No valid data found")

        # ANALYSIS
        analysis = analyze_transactions(df)

        summary = analysis["summary"]
        category_analysis = analysis["category_analysis"]
        monthly_analysis = analysis["monthly_analysis"]

        # TOP CATEGORY
        top_category = "None"

        if category_analysis:
            top_category = max(
                category_analysis.items(),
                key=lambda x: x[1]["total_expenses"]
            )[0]

        # TREND DATA
        trend = []

        if isinstance(monthly_analysis, dict):

            for month, data in monthly_analysis.items():

                if isinstance(data, dict):
                    trend.append({
                        "month": month,
                        "amount": data.get("total_expenses", 0)
                    })

        # CATEGORY CHART DATA
        categories = []

        for category, data in category_analysis.items():

            categories.append({
                "name": category,
                "value": data.get("total_expenses", 0)
            })

        # SAVINGS
        savings = max(summary["net_cashflow"], 0)

        return {
            "totalSpend": summary["total_expenses"],
            "savings": savings,
            "topCategory": top_category,
            "trend": trend,
            "categories": categories,

            # OPTIONAL EXTRA DATA
            "insights": analysis["insights"],
            "topExpenses": analysis["top_expenses"],
            "preview": analysis["data_preview"]
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@app.post("/upload-csv/")
async def upload_csv(file: UploadFile = File(...)):

    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files allowed")

    file_path = os.path.join(UPLOAD_DIR, file.filename)

    try:
        contents = await file.read()

        with open(file_path, "wb") as f:
            f.write(contents)

        df = pd.read_csv(io.BytesIO(contents))

        return {
            "message": "Upload successful",
            "filename": file.filename,
            "preview": df.head(5).to_dict("records"),
            "statistics": {
                "rows": len(df),
                "columns": list(df.columns)
            }
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@app.get("/analyze-csv/{filename}")
async def analyze_csv(filename: str):
    """
    Analyze an uploaded CSV file with comprehensive financial analysis
    """
    file_path = os.path.join(UPLOAD_DIR, filename)
    
    # Check if file exists
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    
    try:
        # Read the CSV file
        df = pd.read_csv(file_path)
        
        # Check if DataFrame is empty
        if df.empty:
            raise HTTPException(status_code=400, detail="CSV file is empty")
        
        # Validate required columns
        required_columns = ['Description', 'Amount', 'Date']
        missing_columns = [col for col in required_columns if col not in df.columns]
        if missing_columns:
            raise HTTPException(
                status_code=400, 
                detail=f"Missing required columns: {', '.join(missing_columns)}. Available columns: {', '.join(df.columns)}"
            )
        
        # Ensure Amount is numeric
        df['Amount'] = pd.to_numeric(df['Amount'], errors='coerce')
        
        # Remove rows with invalid amounts
        df = df.dropna(subset=['Amount'])
        
        if df.empty:
            raise HTTPException(status_code=400, detail="No valid transactions found after processing")
        
        # Perform analysis with try-catch to see exact error
        try:
            analysis_result = analyze_transactions(df)
        except Exception as e:
            print(f"Error in analyze_transactions: {str(e)}")
            import traceback
            traceback.print_exc()
            raise HTTPException(status_code=500, detail=f"Analysis error: {str(e)}")
        
        # Add file info
        analysis_result["file_info"] = {
            "filename": filename,
            "original_rows": len(df),
            "processed_rows": len(df),
            "analysis_time": datetime.now().isoformat()
        }
        
        print(f"Analysis completed for {filename}")
        print(f"Total transactions: {analysis_result['summary']['total_transactions']}")
        print(f"Total expenses: ₹{analysis_result['summary']['total_expenses']:,.2f}")
        
        return analysis_result
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error analyzing file: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error analyzing file: {str(e)}")


@app.get("/list-uploads/")
async def list_uploads():
    """
    List all uploaded files with analysis status
    """
    try:
        files = os.listdir(UPLOAD_DIR)
        file_list = []
        for file in files:
            file_path = os.path.join(UPLOAD_DIR, file)
            file_list.append({
                "filename": file,
                "size_bytes": os.path.getsize(file_path),
                "upload_time": datetime.fromtimestamp(os.path.getctime(file_path)).isoformat(),
                "can_analyze": file.endswith('.csv')
            })
        return {"uploads": file_list}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/delete-upload/{filename}")
async def delete_upload(filename: str):
    """
    Delete an uploaded file
    """
    file_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    
    try:
        os.remove(file_path)
        return {"message": f"File {filename} deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
async def root():
    return {"message": "Welcome to the Lumen API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)